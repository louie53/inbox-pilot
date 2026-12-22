import pytest
from pydantic import ValidationError

from inbox_pilot.classify import EmailLabel, classify_email


# parametrize：同一个测试换 4 个值各跑一遍，等于写了 4 个测试
@pytest.mark.parametrize("category", ["meetup", "subscription", "deal", "other"])
def test_label_accepts_the_four_categories(category):
    assert EmailLabel(category=category).category == category


def test_label_rejects_unknown_category():
    # 模型自己编了一个类别：直接报错，不能悄悄放进来
    with pytest.raises(ValidationError):
        EmailLabel(category="spam")


def test_label_requires_category():
    with pytest.raises(ValidationError):
        EmailLabel()


EMAIL = {
    "id": "m1",
    "from": "Auckland JS <events@meetup.example>",
    "date": "2026-12-15T08:00:00",
    "subject": "TypeScript Meetup 本周四",
    "body": "晚上 7 点，Auckland CBD，欢迎参加",
}


class FakeLLM:
    """代替 get_llm() 的返回值：记下收到了什么，然后交出事先准备好的答案（不联网）"""

    def __init__(self, answer):
        self.answer = answer

    def with_structured_output(self, schema, **kwargs):
        self.schema = schema
        return self

    def invoke(self, messages):
        self.sent = str(messages)
        return self.answer


def test_classify_email_returns_the_label_from_the_model():
    llm = FakeLLM(EmailLabel(category="meetup"))

    assert classify_email(EMAIL, llm) == EmailLabel(category="meetup")
    assert llm.schema is EmailLabel  # 要求模型按 EmailLabel 的格式回答


def test_classify_email_sends_the_whole_email_to_the_model():
    llm = FakeLLM(EmailLabel(category="meetup"))

    classify_email(EMAIL, llm)

    for key in ["from", "date", "subject", "body"]:
        assert EMAIL[key] in llm.sent


def test_classify_email_explains_every_category_to_the_model():
    llm = FakeLLM(EmailLabel(category="meetup"))

    classify_email(EMAIL, llm)

    for category in ["meetup", "subscription", "deal", "other"]:
        assert category in llm.sent
