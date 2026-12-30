from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain_core.messages import AIMessage, HumanMessage
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END

from inbox_pilot.graph import build_graph, route_after_model, system_message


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


def test_graph_can_read_one_email():
    # The model asks for one email, and the graph has the tool to get it
    fake_model = GenericFakeChatModel(messages=iter([
        AIMessage(content="", tool_calls=[{"name": "read_email_tool", "args": {"email_id": "e01"}, "id": "call_1"}]),
        AIMessage(content="Here you are."),
    ]))

    result = build_graph(fake_model).invoke({"messages": [HumanMessage("What does that one say?")]})

    assert '"id": "e01"' in result["messages"][2].content


def test_graph_remembers_history_within_same_thread():
    # 假模型按顺序回答 答1、答2、答3；这次不调工具，只看"记不记得"
    fake_model = GenericFakeChatModel(messages=iter([AIMessage("答1"), AIMessage("答2"), AIMessage("答3")]))
    app = build_graph(fake_model, checkpointer=InMemorySaver())

    chat_a = {"configurable": {"thread_id": "a"}}  # thread_id = 对话编号
    chat_b = {"configurable": {"thread_id": "b"}}

    # 同一个对话 a 里问两句：第二次的结果里应该还留着第一轮
    app.invoke({"messages": [HumanMessage("问1")]}, chat_a)
    result = app.invoke({"messages": [HumanMessage("问2")]}, chat_a)
    assert [m.content for m in result["messages"]] == ["问1", "答1", "问2", "答2"]

    # 换一个对话 b：从头开始，看不到 a 的内容
    result = app.invoke({"messages": [HumanMessage("问3")]}, chat_b)
    assert [m.content for m in result["messages"]] == ["问3", "答3"]


def test_the_rules_ask_for_the_ids_of_the_emails():
    # sources.py looks for them. Without this rule every answer would come without its emails, and nothing would say so
    assert "[[" in system_message("2026-12-30").content
