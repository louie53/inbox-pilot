from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain_core.messages import AIMessage, HumanMessage
from langgraph.graph import END

from inbox_pilot.graph import build_graph, route_after_model


def test_route_to_tools_when_model_calls_a_tool():
    # 模型的回复里带 tool_calls：它想调工具 → 下一步去工具节点
    msg = AIMessage(
        content="",
        tool_calls=[{"name": "search_emails_tool", "args": {"query": "sale"}, "id": "call_1"}],
    )
    assert route_after_model({"messages": [msg]}) == "tools"


def test_route_to_end_when_model_answers_directly():
    # 模型直接回答、没调工具 → 结束
    msg = AIMessage(content="你好！")
    assert route_after_model({"messages": [msg]}) == END


def test_graph_calls_tool_then_answers():
    # 假模型：不联网，按顺序吐出事先写好的两条回复
    # 第 1 条：要调 search_emails_tool；第 2 条：看完结果直接回答
    fake_model = GenericFakeChatModel(messages=iter([
        AIMessage(
            content="",
            tool_calls=[{"name": "search_emails_tool", "args": {"query": "urbanthreads"}, "id": "call_1"}],
        ),
        AIMessage(content="找到 2 封 UrbanThreads 的邮件。"),
    ]))

    app = build_graph(fake_model)
    result = app.invoke({"messages": [HumanMessage("urbanthreads 给我发了什么？")]})
    messages = result["messages"]

    # 走了一圈：你的问题 → 模型要调工具 → 工具结果 → 模型回答
    assert [type(m).__name__ for m in messages] == ["HumanMessage", "AIMessage", "ToolMessage", "AIMessage"]
    assert "e01" in messages[2].content  # 工具真的去搜了假邮件
    assert messages[-1].content == "找到 2 封 UrbanThreads 的邮件。"
