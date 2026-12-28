from inbox_pilot.check import add_new_emails
from inbox_pilot.classify import EmailLabel

RUST = EmailLabel(category="meetup", key_date="2026-12-28")
SALE = EmailLabel(category="deal", key_date="2026-12-31")


def make_email(email_id, subject):
    return {"id": email_id, "from": "x@shop.example", "date": "2026-12-20T09:00:00", "subject": subject, "body": ""}


def ids(result):
    return sorted(email["id"] for email in result["emails"])


class FakeLLM:
    """Says RUST to an email about Rust, fails on "broken", says SALE to the rest. It remembers what it was asked"""

    def __init__(self):
        self.asked = []

    def with_structured_output(self, schema, **kwargs):
        return self

    def invoke(self, messages):
        text = messages[-1].content
        self.asked.append(text)
        if "broken" in text:
            raise ValueError("no answer")
        return RUST if "Rust" in text else SALE


def test_new_emails_get_a_label():
    emails = [make_email("a", "Rust Auckland"), make_email("b", "Winter sale")]

    result = add_new_emails({"emails": [], "labels": {}}, emails, FakeLLM())

    assert ids(result) == ["a", "b"]
    assert result["labels"] == {"a": RUST, "b": SALE}


def test_the_saved_ones_are_kept():
    saved = {"emails": [make_email("a", "Rust Auckland")], "labels": {"a": RUST}}

    result = add_new_emails(saved, [make_email("b", "Winter sale")], FakeLLM())

    assert ids(result) == ["a", "b"]
    assert result["labels"] == {"a": RUST, "b": SALE}


def test_the_model_is_only_asked_about_new_emails():
    # Gmail gives the last 30 days every time, so most of the emails are saved already
    old = make_email("a", "Rust Auckland")
    saved = {"emails": [old], "labels": {"a": RUST}}
    llm = FakeLLM()

    result = add_new_emails(saved, [old, make_email("b", "Winter sale")], llm)

    assert len(llm.asked) == 1
    assert "Winter sale" in llm.asked[0]
    assert ids(result) == ["a", "b"]  # and "a" is not in there twice


def test_an_email_the_model_failed_on_is_not_saved():
    # Next time it still counts as new, so the model gets another try
    emails = [make_email("a", "broken"), make_email("b", "Winter sale")]

    result = add_new_emails({"emails": [], "labels": {}}, emails, FakeLLM())

    assert ids(result) == ["b"]
    assert result["labels"] == {"b": SALE}
