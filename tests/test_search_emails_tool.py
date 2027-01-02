import pytest

from inbox_pilot import tools
from inbox_pilot.tools import search_emails_tool

LONG_BODY = "We meet on Monday at 18:00. " + "And so on. " * 160 + "Please ring the bell."


def test_tool_loads_emails_by_itself():
    result = search_emails_tool.invoke({"query": "urbanthreads"})
    assert sorted(e["id"] for e in result) == ["e01", "e06"]


@pytest.fixture
def saved(monkeypatch):
    sender = "Rust Auckland <hello@rust-auckland.example>"
    emails = [
        {"id": "g1", "from": sender, "date": "2026-12-20T09:00:00", "subject": "Rust meetup", "body": LONG_BODY},
        {"id": "g2", "from": sender, "date": "2026-12-19T09:00:00", "subject": "Rust meetup", "body": "See you there!"},
    ]
    monkeypatch.setattr(tools, "_emails", emails)
    return emails


def test_a_search_gives_only_the_start_of_every_email(saved):
    # The model costs money for every word it reads, and most real emails are long
    # Put in order by id, because this is not about which one comes first
    found = sorted(search_emails_tool.invoke({"query": "meetup"}), key=lambda email: email["id"])

    assert [email["id"] for email in found] == ["g1", "g2"]
    assert found[0]["body"] == LONG_BODY[:200]
    assert found[1] == saved[1]  # this one is short already
    assert found[0].keys() == saved[0].keys()  # only the body changed
    assert found[0]["subject"] == "Rust meetup"


def test_a_search_still_looks_through_the_whole_email(saved):
    found = search_emails_tool.invoke({"query": "bell"})  # the very last word

    assert [email["id"] for email in found] == ["g1"]


def test_a_search_does_not_cut_the_saved_emails(saved):
    search_emails_tool.invoke({"query": "meetup"})

    assert saved[0]["body"] == LONG_BODY
