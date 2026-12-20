import os
from datetime import date

from langchain_core.messages import HumanMessage, SystemMessage

from inbox_pilot.graph import TOOLS, build_graph
from inbox_pilot.llm import get_llm


def main() -> None:
    # 真千问 + 工具菜单：bind_tools 让模型知道有哪些工具可以调
    app = build_graph(get_llm().bind_tools(TOOLS))

    # 模型不知道今天几号；.env 里设了 TODAY 就用它（方便配合假邮件的日期）
    today = os.environ.get("TODAY") or date.today().isoformat()
    system = SystemMessage(
        f"你是用户的邮件助手。今天是 {today}。"
        "回答邮件相关的问题时，先用 search_emails_tool 查收件箱，不要编造邮件内容。"
    )

    print("Inbox Pilot：问我邮件相关的问题，直接回车退出。")
    while True:
        try:
            question = input("\n你：").strip()
        except (EOFError, KeyboardInterrupt):
            break
        if not question:
            break

        result = app.invoke({"messages": [system, HumanMessage(question)]})

        # 把模型中途调了哪些工具也打出来，方便看清 agent 循环
        for message in result["messages"]:
            for call in getattr(message, "tool_calls", None) or []:
                print(f"  （调用 {call['name']}：{call['args']}）")
        print("助手：" + result["messages"][-1].content)


if __name__ == "__main__":
    main()
