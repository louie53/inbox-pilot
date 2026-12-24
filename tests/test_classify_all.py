from inbox_pilot.classify import EmailLabel, classify_all

RUST = EmailLabel(category="meetup", key_date="2026-12-28", location="GridAKL")
SALE = EmailLabel(category="deal", key_date="2026-12-31", amount="50% off")


def make_email(email_id, subject):
    return {"id": email_id, "from": "x@example.com", "date": "2026-12-20T09:00:00", "subject": subject, "body": ""}


class InboxLLM:
    """假模型：标题里有 Rust 就答 RUST，有 broken 就报错，其他都答 SALE（不联网）"""

    def with_structured_output(self, schema, **kwargs):
        return self

    def invoke(self, messages):
        text = messages[-1].content
        if "broken" in text:
            raise ValueError("模型没按格式回答")
        return RUST if "Rust" in text else SALE


def test_classify_all_gives_the_whole_label_of_every_email_by_id():
    emails = [make_email("a", "Rust Auckland"), make_email("b", "50% off everything")]

    # 值是整个 EmailLabel，不只是类别：提醒还要用里面的日期和地点
    assert classify_all(emails, InboxLLM()) == {"a": RUST, "b": SALE}


def test_classify_all_goes_on_when_one_email_fails():
    emails = [make_email("a", "broken"), make_email("b", "Rust Auckland")]

    # 出错的那封没有答案，后面的照常做完
    assert classify_all(emails, InboxLLM()) == {"b": RUST}


def test_classify_all_does_not_reuse_the_previous_answer_for_a_failed_email():
    emails = [make_email("a", "Rust Auckland"), make_email("b", "broken")]

    # 这次出错的排在后面：不能把上一封的答案算到它头上
    assert classify_all(emails, InboxLLM()) == {"a": RUST}


def test_classify_all_says_which_email_failed(capsys):
    classify_all([make_email("a1b2", "broken")], InboxLLM())

    printed = capsys.readouterr().out
    assert "a1b2" in printed
    assert "模型没按格式回答" in printed
