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


def test_label_key_fields_are_optional():
    # 普通邮件没有这些信息：不给也不报错，默认就是 None
    label = EmailLabel(category="other")

    assert label.key_date is None
    assert label.location is None
    assert label.amount is None


def test_label_keeps_the_key_fields_the_model_gave():
    label = EmailLabel(category="meetup", key_date="2026-12-17", location="Auckland CBD", amount="免费")

    assert label.key_date == "2026-12-17"
    assert label.location == "Auckland CBD"
    assert label.amount == "免费"


@pytest.mark.parametrize("field", ["key_date", "location", "amount"])
def test_classify_email_explains_every_key_field_to_the_model(field):
    llm = FakeLLM(EmailLabel(category="meetup"))

    classify_email(EMAIL, llm)

    assert field in llm.sent


@pytest.mark.parametrize("bad_date", ["本周四", "17 Dec 2026", "2026-02-30"])
def test_label_turns_a_bad_key_date_into_none(bad_date):
    # 日期不能用就当没有，但分类结果要留着，不能整条报错
    label = EmailLabel(category="meetup", key_date=bad_date)

    assert label.key_date is None
    assert label.category == "meetup"


def test_label_accepts_an_explicit_none_key_date():
    # 模型常常会明确回一个 null，不能因此崩掉
    assert EmailLabel(category="other", key_date=None).key_date is None


def test_label_signup_deadline_is_optional():
    # 大多数活动不写报名截止：不给也不报错，默认就是 None
    assert EmailLabel(category="meetup", key_date="2027-01-14").signup_deadline is None


def test_label_keeps_the_signup_deadline_apart_from_the_event_date():
    # 活动在 1 月 14 日，报名 1 月 10 日截止：两个日期各放各的，不能混
    label = EmailLabel(category="meetup", key_date="2027-01-14", signup_deadline="2027-01-10")

    assert label.signup_deadline == "2027-01-10"
    assert label.key_date == "2027-01-14"


@pytest.mark.parametrize("bad_date", ["1 月 10 日前", "10 Jan 2027", "2027-02-30"])
def test_label_turns_a_bad_signup_deadline_into_none(bad_date):
    # 和 key_date 一个规矩：日期不能用就当没有，别的信息照留
    label = EmailLabel(category="meetup", key_date="2027-01-14", signup_deadline=bad_date)

    assert label.signup_deadline is None
    assert label.key_date == "2027-01-14"


def test_label_accepts_an_explicit_none_signup_deadline():
    # 模型常常会明确回一个 null，不能因此崩掉
    assert EmailLabel(category="meetup", signup_deadline=None).signup_deadline is None


def test_label_writes_a_date_without_dashes_the_usual_way():
    # Python reads "20261228" as a date too. But later on the dates are compared as text,
    # so they all have to look the same
    label = EmailLabel(category="meetup", key_date="20261228", signup_deadline="20261226")

    assert label.key_date == "2026-12-28"
    assert label.signup_deadline == "2026-12-26"


def test_classify_email_explains_the_signup_deadline_to_the_model():
    # 字段加了还不够，提示词里也要告诉模型这一项填什么
    llm = FakeLLM(EmailLabel(category="meetup"))

    classify_email(EMAIL, llm)

    assert "signup_deadline" in llm.sent
