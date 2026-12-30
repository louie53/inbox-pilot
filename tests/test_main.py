from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain_core.messages import AIMessage

import inbox_pilot.__main__ as cli


class FakeLLM:
    """代替 get_llm() 的返回值：bind_tools 之后交出一个按剧本说话的假模型（不联网）"""

    def __init__(self, replies):
        self.replies = replies

    def bind_tools(self, tools):
        return GenericFakeChatModel(messages=iter(self.replies))


def test_main_answers_one_question_then_exits(monkeypatch, capsys):
    replies = [
        AIMessage(
            content="",
            tool_calls=[{"name": "search_emails_tool", "args": {"query": "urbanthreads"}, "id": "call_1"}],
        ),
        AIMessage(content="找到 2 封 UrbanThreads 的邮件。"),
    ]
    monkeypatch.setattr(cli, "get_llm", lambda: FakeLLM(replies))

    # 假装用户先问一句，再直接回车退出
    inputs = iter(["urbanthreads 给我发了什么？", ""])
    monkeypatch.setattr("builtins.input", lambda prompt="": next(inputs))

    cli.main()

    out = capsys.readouterr().out  # 拿到 main() 打印的所有内容
    assert "调用 search_emails_tool" in out
    assert "助手：找到 2 封 UrbanThreads 的邮件。" in out


def test_main_does_not_show_the_ids(monkeypatch, capsys):
    # The model writes them for the web page, which opens the email. Here you can only read
    monkeypatch.setattr(cli, "get_llm", lambda: FakeLLM([AIMessage("The sale ends on Thursday [[e01]].")]))
    inputs = iter(["When does the sale end?", ""])
    monkeypatch.setattr("builtins.input", lambda prompt="": next(inputs))

    cli.main()

    assert "The sale ends on Thursday.\n" in capsys.readouterr().out
