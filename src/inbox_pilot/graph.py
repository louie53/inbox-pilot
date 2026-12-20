from langgraph.graph import MessagesState, END, START, StateGraph
from langgraph.prebuilt import ToolNode
from inbox_pilot.tools import search_emails_tool

# 工具清单只写这一处：ToolNode（负责执行）和 bind_tools（给模型看）都用它
TOOLS = [search_emails_tool]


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
