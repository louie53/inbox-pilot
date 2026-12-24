import threading
import time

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


class WaitForOthersLLM(InboxLLM):
    """假模型：要有 3 封同时在问才肯回答。一封一封问的话，第 1 封等不到别人，2 秒后就报错"""

    def __init__(self):
        self.three_at_once = threading.Barrier(3)

    def invoke(self, messages):
        self.three_at_once.wait(timeout=2)
        return super().invoke(messages)


def test_classify_all_asks_about_several_emails_at_the_same_time():
    emails = [make_email("a", "Rust Auckland"), make_email("b", "50% off everything"), make_email("c", "Rust night")]

    assert classify_all(emails, WaitForOthersLLM()) == {"a": RUST, "b": SALE, "c": RUST}


class CountingLLM(InboxLLM):
    """假模型：记下最多有几封同时在问"""

    def __init__(self):
        self.lock = threading.Lock()
        self.now = 0
        self.most = 0

    def invoke(self, messages):
        with self.lock:
            self.now += 1
            self.most = max(self.most, self.now)
        time.sleep(0.01)
        with self.lock:
            self.now -= 1
        return super().invoke(messages)


def test_classify_all_does_not_ask_about_too_many_at_once():
    # 40 封一起问，模型那边会嫌太多、报 429，所以最多 10 封
    emails = [make_email(str(i), "50% off everything") for i in range(40)]
    llm = CountingLLM()

    assert len(classify_all(emails, llm)) == 40
    assert llm.most <= 10
