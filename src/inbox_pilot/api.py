import os
from datetime import date, datetime
from pathlib import Path

from fastapi import FastAPI, Depends, HTTPException, Header

from inbox_pilot.check import add_new_emails
from inbox_pilot.gmail_fetch import fetch_recent_emails, get_service
from inbox_pilot.remind import upcoming_items
from inbox_pilot.sources import find_sources, remove_ids
from inbox_pilot.store import load_results, save_results
from uuid import uuid4
from inbox_pilot.classify import PROMPT_VERSION
from inbox_pilot.events import EVENTS_PATH, log_event
from inbox_pilot.llm import UsageLogger, get_llm

from langchain_core.messages import HumanMessage
from pydantic import BaseModel
from inbox_pilot.graph import TOOLS, build_graph, system_message, about_email
from inbox_pilot.tools import set_emails
from langgraph.checkpoint.memory import InMemorySaver

SAVED_PATH = Path(__file__).resolve().parents[2] / "data" / "saved.json"
checkpointer = InMemorySaver()


class Question(BaseModel):
    question: str
    thread_id: str
    email_id: str | None = None


def check_key(x_api_key: str | None = Header(default=None)):
    key = os.environ.get("API_KEY")
    if not key or x_api_key != key:
        raise HTTPException(401, detail="API key required")


app = FastAPI(dependencies=[Depends(check_key)])


def get_today() -> str:
    return date.today().isoformat()


def get_now():
    return datetime.now().isoformat(timespec="seconds")


def get_saved():
    return load_results(SAVED_PATH)


def get_inbox(saved=Depends(get_saved)):
    service = get_service()
    return fetch_recent_emails(service, 100, "newer_than:30d", saved["labels"])


@app.get("/api/home")
def get_home(today: str = Depends(get_today), saved=Depends(get_saved)):
    return {
        "today": today,
        "items": upcoming_items(saved["emails"], saved["labels"], today),
        "checked_at": saved.get("checked_at"),
        "checked_count": saved.get("checked_count", 0),
    }


@app.post("/api/check")
def check_inbox(
        today=Depends(get_today),
        saved=Depends(get_saved),
        emails=Depends(get_inbox),
        llm=Depends(get_llm),
        now=Depends(get_now),
):
    request_id = str(uuid4())
    llm.callbacks = [UsageLogger(EVENTS_PATH, request_id)]
    log_event(EVENTS_PATH, "request_started", request_id, prompt_version=PROMPT_VERSION)
    saved = add_new_emails(saved, emails, llm)
    saved["checked_at"] = now
    saved["checked_count"] = len(emails)
    save_results(saved, SAVED_PATH)
    log_event(EVENTS_PATH, "request_finished", request_id)
    return get_home(today, saved)


@app.get("/api/emails/{email_id}")
def get_email(email_id: str, saved=Depends(get_saved)):
    for email in saved["emails"]:
        if email["id"] == email_id:
            return {
                **email,
                **saved["labels"][email_id].model_dump(),
                "title": email["subject"]
            }
    raise HTTPException(status_code=404, detail="Email not found")


@app.post("/api/ask")
def ask(
        body: Question,
        today=Depends(get_today),
        saved=Depends(get_saved),
        llm=Depends(get_llm),
):
    question = body.question
    if body.email_id is not None:
        email = get_email(email_id=body.email_id, saved=saved)
        question = about_email(question, email)
    request_id = str(uuid4())
    log_event(EVENTS_PATH, "request_started", request_id, kind="ask", thread_id=body.thread_id)
    config = {
        "callbacks": [UsageLogger(EVENTS_PATH, request_id)],
        "configurable": {"thread_id": body.thread_id}
    }
    set_emails(saved["emails"])
    app = build_graph(llm.bind_tools(TOOLS), checkpointer)
    system = system_message(today)
    state = {"messages": [system, HumanMessage(question)]}
    result = app.invoke(state, config)
    answer = result["messages"][-1].content
    log_event(EVENTS_PATH, "request_finished", request_id, thread_id=body.thread_id)
    return {
        "answer": remove_ids(answer),
        "sources": find_sources(answer, saved),
    }
