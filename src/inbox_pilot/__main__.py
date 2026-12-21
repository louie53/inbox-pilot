import os
from datetime import date

from langchain_core.messages import HumanMessage, SystemMessage
from langgraph.checkpoint.memory import InMemorySaver

from inbox_pilot.gmail_fetch import fetch_recent_emails, get_service
from inbox_pilot.graph import TOOLS, build_graph
from inbox_pilot.llm import get_llm
from inbox_pilot.tools import set_emails


def main() -> None:
    checkpointer = InMemorySaver()
    app = build_graph(get_llm().bind_tools(TOOLS), checkpointer)
    # 真千问 + 工具菜单：bind_tools 让模型知道有哪些工具可以调
    # 模型不知道今天几号；.env 里设了 TODAY 就用它（方便配合假邮件的日期）
    today = os.environ.get("TODAY") or date.today().isoformat()
    system = SystemMessage(
        f"你是用户的邮件助手。今天是 {today}。"
        "回答邮件相关的问题时，先用 search_emails_tool 查收件箱，不要编造邮件内容。"
    )
    first = True
    config = {"configurable": {"thread_id": "terminal"}}
    print("Inbox Pilot：问我邮件相关的问题，直接回车退出。")
    seen = 0
    if os.environ.get("EMAIL_SOURCE") == "gmail":
        print("正在从 Gmail 拉最近 30 封邮件…")
        set_emails(fetch_recent_emails(get_service()))
    while True:
        try:
            question = input("\n你：").strip()
        except (EOFError, KeyboardInterrupt):
            break
        if not question:
            break
        if first:
            first = False
            state = {"messages": [system, HumanMessage(question)]}
        else:
            state = {"messages": [HumanMessage(question)]}
        result = app.invoke(state, config)

        # 把模型中途调了哪些工具也打出来，方便看清 agent 循环
        for message in result["messages"][seen:]:
            for call in getattr(message, "tool_calls", None) or []:
                print(f"  （调用 {call['name']}：{call['args']}）")
        print("助手：" + result["messages"][-1].content)
        seen = len(result["messages"])


if __name__ == "__main__":
    main()
