from datetime import date, datetime
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain_core.messages import AIMessage

from inbox_pilot import api, classify, tools
from inbox_pilot.api import app, get_saved, get_today
from inbox_pilot.classify import EmailLabel
from inbox_pilot.events import read_events
from inbox_pilot.llm import get_llm
from inbox_pilot.store import save_results
from inbox_pilot.tools import EMAILS_PATH

TODAY = "2026-12-23"
KEY = "a-key-for-the-tests"


@pytest.fixture
def client(monkeypatch, tmp_path):
    # The real date changes every day, so the tests put a fixed one in its place
    app.dependency_overrides[get_today] = lambda: TODAY
    # The real file has real emails in it, so the tests use one in an empty folder
    monkeypatch.setattr(api, "SAVED_PATH", tmp_path / "saved.json")
    # A check of the tests may not end up in the real log either
    monkeypatch.setattr(api, "EVENTS_PATH", tmp_path / "events.jsonl")
    monkeypatch.setenv("API_KEY", KEY)  # not the real one from .env
    # Calls the app directly, no server has to run. It sends the key along, like the page and the phone do
    yield TestClient(app, headers={"X-API-Key": KEY})
    app.dependency_overrides.clear()


def test_home_says_which_day_it_is(client):
    response = client.get("/api/home")

    assert response.status_code == 200
    assert response.json()["today"] == TODAY


def test_home_has_an_empty_list_when_nothing_is_saved_yet(client):
    assert client.get("/api/home").json()["items"] == []


def test_home_lists_what_is_coming_up(client):
    # get_saved gives the emails of the last check, and what the model said about them
    emails = [
        {"id": "a", "from": "info@meetup.example", "date": "2026-12-20T09:00:00", "subject": "Rust Auckland", "body": ""},
        {"id": "b", "from": "sale@shop.example", "date": "2026-12-20T09:00:00", "subject": "Winter sale", "body": ""},
    ]
    labels = {
        "a": EmailLabel(category="meetup", key_date="2026-12-24"),
        "b": EmailLabel(category="deal", key_date="2026-12-22"),  # over: it ended the day before TODAY
    }
    app.dependency_overrides[get_saved] = lambda: {"emails": emails, "labels": labels}

    items = client.get("/api/home").json()["items"]

    assert [item["id"] for item in items] == ["a"]
    assert items[0]["title"] == "Rust Auckland"


def test_home_reads_what_was_saved(client, tmp_path):
    email = {"id": "a", "from": "info@meetup.example", "date": "2026-12-20T09:00:00", "subject": "Rust Auckland", "body": ""}
    label = EmailLabel(category="meetup", key_date="2026-12-24")
    save_results({"emails": [email], "labels": {"a": label}}, tmp_path / "saved.json")

    items = client.get("/api/home").json()["items"]

    assert [item["id"] for item in items] == ["a"]


def test_home_says_when_the_last_check_was(client):
    saved = {"emails": [], "labels": {}, "checked_at": "2026-12-23T08:00:00", "checked_count": 30}
    app.dependency_overrides[get_saved] = lambda: saved

    home = client.get("/api/home").json()

    assert home["checked_at"] == "2026-12-23T08:00:00"
    assert home["checked_count"] == 30


def test_home_before_the_first_check(client):
    home = client.get("/api/home").json()

    assert home["checked_at"] is None  # so the page can say that there was no check yet
    assert home["checked_count"] == 0


@pytest.fixture
def two_emails(client, tmp_path):
    # What an earlier check saved
    emails = [
        {"id": "a", "from": "sale@shop.example", "date": "2026-12-21T09:00:00", "subject": "Winter sale", "body": "Half price"},
        {"id": "b", "from": "info@meetup.example", "date": "2026-12-20T09:00:00", "subject": "Rust Auckland", "body": "See you on Monday"},
    ]
    labels = {
        "a": EmailLabel(category="deal", key_date="2026-12-31", amount="50% off"),
        "b": EmailLabel(category="meetup", key_date="2026-12-28", location="GridAKL"),
    }
    save_results({"emails": emails, "labels": labels}, tmp_path / "saved.json")
    return emails


def test_one_email_has_everything_from_the_email_itself(client, two_emails):
    answer = client.get("/api/emails/b").json()

    for key, value in two_emails[1].items():
        assert answer[key] == value


def test_one_email_has_what_the_model_found_too(client, two_emails):
    answer = client.get("/api/emails/b").json()

    assert answer["category"] == "meetup"
    assert answer["key_date"] == "2026-12-28"
    assert answer["signup_deadline"] is None
    assert answer["location"] == "GridAKL"
    assert answer["amount"] is None
    assert answer["title"] == "Rust Auckland"  # the subject for now, a short title comes later


def test_an_email_that_is_not_there_is_a_404(client, two_emails):
    assert client.get("/api/emails/a").status_code == 200
    assert client.get("/api/emails/nope").status_code == 404


class FakeLLM:
    """Says that every email is an event on 28 December. It counts how often it was asked"""

    def __init__(self):
        self.asked = 0

    def with_structured_output(self, schema, **kwargs):
        return self

    def invoke(self, messages):
        self.asked += 1
        return EmailLabel(category="meetup", key_date="2026-12-28")


@pytest.fixture
def llm(client):
    # There is one email in the inbox, and the model answers without the internet
    email = {"id": "a", "from": "info@meetup.example", "date": "2026-12-20T09:00:00", "subject": "Rust Auckland", "body": ""}
    fake = FakeLLM()
    app.dependency_overrides[api.get_inbox] = lambda: [email]
    app.dependency_overrides[get_llm] = lambda: fake
    return fake


def test_check_answers_with_the_new_list(client, llm):
    answer = client.post("/api/check").json()

    assert answer["today"] == TODAY
    assert [item["id"] for item in answer["items"]] == ["a"]


def test_check_saves_what_it_found(client, llm):
    client.post("/api/check")

    # The next time the page opens, it only has to read the file
    assert [item["id"] for item in client.get("/api/home").json()["items"]] == ["a"]


def test_a_second_check_does_not_ask_about_the_same_email_again(client, llm):
    client.post("/api/check")
    client.post("/api/check")

    assert llm.asked == 1


def test_check_keeps_when_it_was_and_how_many_emails_it_read(client, llm, tmp_path):
    app.dependency_overrides[api.get_now] = lambda: "2026-12-23T18:44:00"
    # Saved some weeks ago, so it is not in the inbox of this check, and does not count
    old = {"id": "old", "from": "sale@shop.example", "date": "2026-11-01T09:00:00", "subject": "Spring sale", "body": ""}
    save_results({"emails": [old], "labels": {"old": EmailLabel(category="other")}}, tmp_path / "saved.json")

    answer = client.post("/api/check").json()

    assert answer["checked_at"] == "2026-12-23T18:44:00"
    assert answer["checked_count"] == 1
    assert client.get("/api/home").json() == answer  # both are in the file too


def test_a_check_logs_when_it_starts_and_when_it_is_done(client, llm, tmp_path):
    client.post("/api/check")

    events = read_events(tmp_path / "events.jsonl")
    assert [event["name"] for event in events] == ["request_started", "request_finished"]
    assert events[0]["request_id"] == events[1]["request_id"]
    assert events[0]["prompt_version"] == classify.PROMPT_VERSION  # to compare, after you change the prompt


def test_every_check_has_a_request_id_of_its_own(client, llm, tmp_path):
    client.post("/api/check")
    client.post("/api/check")

    events = read_events(tmp_path / "events.jsonl")
    assert len(events) == 4
    assert len({event["request_id"] for event in events}) == 2


class FakeChatModel(GenericFakeChatModel):
    """A model from LangChain with made-up answers. A listener hears it like the real one (no internet)"""

    def with_structured_output(self, schema, **kwargs):
        return self | (lambda answer: schema.model_validate_json(answer.content))

    def bind_tools(self, tools, **kwargs):
        return self.bind(tools=tools)


def test_a_check_logs_every_time_it_asks_the_model(client, tmp_path):
    emails = [
        {"id": email_id, "from": "info@meetup.example", "date": "2026-12-20T09:00:00", "subject": "Rust Auckland", "body": ""}
        for email_id in ["a", "b", "c"]
    ]
    answers = [
        AIMessage(
            '{"category": "meetup", "key_date": "2026-12-28"}',
            response_metadata={"model_name": "qwen-test"},
            usage_metadata={"input_tokens": tokens, "output_tokens": 40, "total_tokens": tokens + 40, "input_token_details": {}},
        )
        for tokens in [700, 800, 900]
    ]
    app.dependency_overrides[api.get_inbox] = lambda: emails
    app.dependency_overrides[get_llm] = lambda: FakeChatModel(messages=iter(answers))

    client.post("/api/check")

    events = read_events(tmp_path / "events.jsonl")
    assert [event["name"] for event in events] == ["request_started", "llm_call", "llm_call", "llm_call", "request_finished"]
    assert sorted(event["input_tokens"] for event in events[1:4]) == [700, 800, 900]
    assert len({event["request_id"] for event in events}) == 1  # all of it belongs to the same check


def test_get_inbox_asks_gmail_for_the_last_30_days(monkeypatch):
    def fetch(service, n=30, q=None, skip=()):
        return [service, n, q]

    monkeypatch.setattr(api, "get_service", lambda: "gmail")
    monkeypatch.setattr(api, "fetch_recent_emails", fetch)

    nothing_saved = {"emails": [], "labels": {}}
    assert api.get_inbox(nothing_saved) == ["gmail", 100, "newer_than:30d"]  # 100 emails at most


def test_a_check_does_not_download_what_is_saved_already(client, two_emails, monkeypatch):
    # The real get_inbox runs here, only Gmail and the model are made up
    app.dependency_overrides[get_llm] = lambda: FakeLLM()
    skipped = []

    def fetch(service, n=30, q=None, skip=()):
        skipped.extend(skip)
        return []

    monkeypatch.setattr(api, "get_service", lambda: "gmail")
    monkeypatch.setattr(api, "fetch_recent_emails", fetch)

    client.post("/api/check")

    assert sorted(skipped) == ["a", "b"]


def test_a_check_counts_only_the_new_emails(client, two_emails, monkeypatch):
    # The page shows this number as "3 new", or as "nothing new" when it is 0
    app.dependency_overrides[get_llm] = lambda: FakeLLM()
    new = {"id": "c", "from": "info@meetup.example", "date": "2026-12-22T09:00:00", "subject": "Go Auckland", "body": ""}

    def fetch(service, n=30, q=None, skip=()):
        return [email for email in [new, *two_emails] if email["id"] not in skip]

    monkeypatch.setattr(api, "get_service", lambda: "gmail")
    monkeypatch.setattr(api, "fetch_recent_emails", fetch)

    assert client.post("/api/check").json()["checked_count"] == 1  # a and b are saved already
    assert client.post("/api/check").json()["checked_count"] == 0  # now c is too


def test_the_saved_file_stays_out_of_git():
    # It will have real emails in it, so it has to be the one that .gitignore names: data/saved.json
    assert api.SAVED_PATH == EMAILS_PATH.with_name("saved.json")


def test_get_today_gives_the_real_date():
    assert get_today() == date.today().isoformat()


def test_get_now_gives_the_real_time():
    before = datetime.now().replace(microsecond=0)

    now = api.get_now()

    assert len(now) == len("2026-12-23T18:44:00")  # the shape that the page expects, without parts of a second
    assert before <= datetime.fromisoformat(now) <= datetime.now()


class SearchingModel:
    """Looks for "rust" and then answers with what it found (no internet). It keeps everything it was told"""

    def __init__(self):
        self.tools = []
        self.told = []
        self.says = {"Hi": "Hello!"}  # what it answers right away, without a search

    def bind_tools(self, tools):
        self.tools = tools
        return self

    def invoke(self, messages, config=None):
        self.told.append(list(messages))
        if messages[-1].content in self.says:
            return AIMessage(self.says[messages[-1].content])
        if not self.tools:
            return AIMessage("Nobody told me how to search")
        if messages[-1].type == "tool":
            return AIMessage(f"I found: {messages[-1].content}")
        return AIMessage("", tool_calls=[{"name": "search_emails_tool", "args": {"query": "rust"}, "id": "call_1"}])


@pytest.fixture
def model(client, two_emails, monkeypatch):
    monkeypatch.setattr(tools, "_emails", None)  # puts back what the tool searches, after the test
    fake = SearchingModel()
    app.dependency_overrides[get_llm] = lambda: fake
    return fake


def ask(client, question, thread_id=None, email_id=None):
    # The same as what the page sends. Every chat has a thread_id of its own; without one this is a new chat
    return client.post("/api/ask", json={"question": question, "thread_id": thread_id or f"web-{uuid4()}", "email_id": email_id})


def test_ask_answers_from_the_saved_emails(client, model):
    answer = ask(client, "When is the meetup?").json()["answer"]

    assert "Rust Auckland" in answer


def test_ask_passes_your_question_on(client, model):
    ask(client, "When is the meetup?")

    assert model.told[0][-1].content == "When is the meetup?"


def test_ask_tells_the_model_which_day_it_is(client, model):
    ask(client, "What is on tomorrow?")

    first = model.told[0][0]
    assert first.type == "system"
    assert TODAY in first.content


def test_an_answer_has_the_shape_the_page_expects(client, model):
    assert ask(client, "Hi").json() == {"answer": "Hello!", "sources": []}


def test_an_answer_comes_with_the_emails_behind_it(client, model):
    # The id is there for the page, so it can open the email. Nobody wants to read it
    model.says["When is the meetup?"] = "The meetup is next week [[b]]."

    assert ask(client, "When is the meetup?").json() == {
        "answer": "The meetup is next week.",
        "sources": [{"id": "b", "category": "meetup", "subject": "Rust Auckland"}],
    }


def test_a_question_can_be_about_one_email(client, model):
    # On the page you open an email and ask about that one. The model gets all of it, and does not have to search
    ask(client, "When do we meet?", email_id="b")

    told = model.told[0][-1].content
    assert "When do we meet?" in told
    assert "See you on Monday" in told
    assert "Half price" not in told  # that is the other email


def test_a_question_about_an_email_that_is_gone(client, model, tmp_path):
    assert ask(client, "When do we meet?", email_id="gone").status_code == 404
    assert read_events(tmp_path / "events.jsonl") == []  # it never started, so there is nothing to put on the bill


def test_ask_without_a_question_is_refused(client, model):
    assert client.post("/api/ask", json={}).status_code == 422


def test_a_chat_remembers_what_was_said_before(client, model):
    ask(client, "Hi", "remembers")
    ask(client, "What did I say?", "remembers")

    said = [message.content for message in model.told[1] if message.type != "system"]
    assert said == ["Hi", "Hello!", "What did I say?"]


def test_a_new_chat_knows_nothing_of_the_other_one(client, model):
    ask(client, "Hi", "one chat")
    ask(client, "What did I say?", "another chat")

    said = [message.content for message in model.told[1] if message.type != "system"]
    assert said == ["What did I say?"]


def test_the_model_hears_the_rules_once_and_first(client, model):
    ask(client, "Hi", "rules")
    ask(client, "Hi", "rules")

    assert [message.type for message in model.told[1]] == ["system", "human", "ai", "human"]


def test_a_chat_left_open_overnight_knows_the_new_day(client, model):
    ask(client, "Hi", "overnight")
    app.dependency_overrides[get_today] = lambda: "2027-01-01"
    ask(client, "What is on today?", "overnight")

    assert "2027-01-01" in model.told[1][0].content


def test_a_question_logs_every_time_it_asks_the_model(client, model, tmp_path):
    # First the model wants to search, and then it answers. Both cost money
    search = {"name": "search_emails_tool", "args": {"query": "rust"}, "id": "call_1"}
    answers = [
        AIMessage(
            content,
            tool_calls=tool_calls,
            response_metadata={"model_name": "qwen-test"},
            usage_metadata={"input_tokens": tokens, "output_tokens": 40, "total_tokens": tokens + 40, "input_token_details": {}},
        )
        for content, tool_calls, tokens in [("", [search], 700), ("On Monday", [], 2600)]
    ]
    app.dependency_overrides[get_llm] = lambda: FakeChatModel(messages=iter(answers))

    assert ask(client, "When is the meetup?", "a chat").json()["answer"] == "On Monday"

    events = read_events(tmp_path / "events.jsonl")
    assert [event["name"] for event in events] == ["request_started", "llm_call", "llm_call", "request_finished"]
    assert [event["input_tokens"] for event in events[1:3]] == [700, 2600]
    assert len({event["request_id"] for event in events}) == 1  # all of it belongs to the same question
    assert events[0]["kind"] == "ask"  # so the bill can tell it from a check
    assert events[0]["thread_id"] == "a chat"  # so you can see how one chat gets more expensive
    assert "prompt_version" not in events[0]  # that is the prompt for sorting emails, not this one


def test_every_question_has_a_request_id_of_its_own(client, model, tmp_path):
    ask(client, "When is the meetup?")
    ask(client, "What is on tomorrow?")

    events = read_events(tmp_path / "events.jsonl")
    assert len(events) == 4
    assert len({event["request_id"] for event in events}) == 2


# Every endpoint there is, so a new one gets these tests by itself
ENDPOINTS = [
    (method, route.path.replace("{email_id}", "a"))
    for route in app.routes
    if route.path.startswith("/api/")
    for method in route.methods
]


@pytest.fixture
def stranger(client, two_emails, llm):
    # Somebody else on the Wi-Fi: they can reach the backend, but they do not have the key
    return TestClient(app, raise_server_exceptions=False)


@pytest.mark.parametrize("method, path", ENDPOINTS)
def test_nothing_comes_out_without_the_key(stranger, method, path):
    response = stranger.request(method, path)

    assert response.status_code == 401
    assert "shop.example" not in response.text


@pytest.mark.parametrize("method, path", ENDPOINTS)
def test_a_wrong_key_does_not_work_either(stranger, method, path):
    assert stranger.request(method, path, headers={"X-API-Key": "wrong"}).status_code == 401


def test_a_check_without_the_key_does_not_even_read_the_mail(stranger):
    read = []
    app.dependency_overrides[api.get_inbox] = lambda: read.append("gmail") or []

    stranger.post("/api/check")

    assert read == []


@pytest.mark.parametrize("in_env", [None, ""])
def test_nobody_gets_in_when_env_has_no_key(stranger, monkeypatch, in_env):
    # Forgot to fill in .env? Then the door has to stay shut, not open for everybody
    if in_env is None:
        monkeypatch.delenv("API_KEY")
    else:
        monkeypatch.setenv("API_KEY", in_env)

    assert stranger.get("/api/home").status_code != 200
    assert stranger.get("/api/home", headers={"X-API-Key": ""}).status_code != 200
