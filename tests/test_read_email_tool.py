import pytest

from inbox_pilot import tools

LONG_BODY = "We meet on Monday. " + "And so on. " * 160 + "Doors open at 17:45."


@pytest.fixture
def saved(monkeypatch):
    sender = "Rust Auckland <hello@rust-auckland.example>"
    emails = [
        {"id": "g1", "from": sender, "date": "2026-12-19T09:00:00", "subject": "See you there", "body": "Bring a friend!"},
        {"id": "g2", "from": sender, "date": "2026-12-20T09:00:00", "subject": "Rust meetup", "body": LONG_BODY},
    ]
    monkeypatch.setattr(tools, "_emails", emails)
    return emails


def test_reading_gives_the_whole_email(saved):
    # A search only shows the start, and what you want to know may be at the very end
    assert tools.read_email_tool.invoke({"email_id": "g2"}) == saved[1]


def test_the_model_hears_that_an_id_is_wrong(saved):
    # The model can get an id wrong. An error would break off the whole answer, so it gets a sentence back
    answer = tools.read_email_tool.invoke({"email_id": "g99"})

    assert "g99" in answer
