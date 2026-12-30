import json

from langchain_core.messages import SystemMessage
from langgraph.graph import MessagesState, END, START, StateGraph
from langgraph.prebuilt import ToolNode
from inbox_pilot.tools import search_emails_tool, read_email_tool

# 工具清单只写这一处：ToolNode（负责执行）和 bind_tools（给模型看）都用它
TOOLS = [search_emails_tool, read_email_tool]


def system_message(today):
    # What the model has to know before the first question. It cannot know by itself which day it is
    return SystemMessage(
        id="system",
        content=f"你是用户的邮件助手。今天是 {today}。"
                "回答邮件相关的问题时，先用 search_emails_tool 查收件箱。开头里找不到答案，就用 read_email_tool 读那一封的全文，不要编造邮件内容。"
                "每说到一封邮件，就在那句话后面写上它的 id，放在两层方括号里，比如 [[19a3f0c2b7d41e58]]。"
                "网页只显示普通文字，所以不要用 ** 和 # 这些 Markdown 符号。",
    )


def about_email(question, email):
    # The whole email goes along with the question, so the model does not have to look for it first
    return (
        "下面的问题问的是这一封邮件，内容都在这里，不用再搜：\n"
        f"{json.dumps(email, ensure_ascii=False)}\n\n"
        f"问题：{question}"
    )


def route_after_model(
        state: MessagesState,
) -> str:
    last_message = state["messages"][-1]
    if last_message.tool_calls:
        return "tools"
    else:
        return END


def build_graph(
        model,
        checkpointer=None
):
    def call_model(state):
        response = model.invoke(state["messages"])
        return {"messages": [response]}

    graph = StateGraph(MessagesState)
    graph.add_node("model", call_model)
    graph.add_node("tools", ToolNode(TOOLS))

    graph.add_edge(START, "model")
    graph.add_conditional_edges("model", route_after_model)
    graph.add_edge("tools", "model")
    return graph.compile(checkpointer=checkpointer)
