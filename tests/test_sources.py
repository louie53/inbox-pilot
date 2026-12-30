import pytest

from inbox_pilot import sources
from inbox_pilot.classify import EmailLabel


@pytest.fixture
def saved():
    # What an earlier check saved: the emails, and what the model found in them
    return {
        "emails": [
            {"id": "mail_1", "from": "sale@shop.example", "date": "2026-12-21T09:00:00", "subject": "Winter sale", "body": "Half price"},
            {"id": "mail_2", "from": "info@meetup.example", "date": "2026-12-20T09:00:00", "subject": "Rust Auckland", "body": "See you on Monday"},
        ],
        "labels": {
            "mail_1": EmailLabel(category="deal", key_date="2026-12-31", amount="50% off"),
            "mail_2": EmailLabel(category="meetup", key_date="2026-12-28", location="GridAKL"),
        },
    }


def test_a_source_is_what_the_page_shows(saved):
    answer = "The Rust meetup is on Monday [[mail_2]]."

    assert sources.find_sources(answer, saved) == [{"id": "mail_2", "category": "meetup", "subject": "Rust Auckland"}]


def test_every_email_is_in_there_once(saved):
    answer = "Rust is on Monday [[mail_2]]. The sale ends on Thursday [[mail_1]]. Rust is free [[mail_2]]."

    assert sorted(source["id"] for source in sources.find_sources(answer, saved)) == ["mail_1", "mail_2"]


def test_an_id_the_model_made_up_is_left_out(saved):
    # The page would show a button that opens nothing
    assert sources.find_sources("There is a concert on Friday [[mail_9]].", saved) == []


def test_an_answer_without_emails_has_no_sources(saved):
    assert sources.find_sources("Hello!", saved) == []


def test_remove_ids_leaves_what_you_want_to_read():
    answer = "Rust is on Monday [[mail_2]]. The sale ends on Thursday [[mail_1]][[mail_9]]."

    assert sources.remove_ids(answer) == "Rust is on Monday. The sale ends on Thursday."


def test_remove_ids_keeps_every_line():
    answer = "Two things:\n- Rust, on Monday [[mail_2]]\n- the sale [[mail_1]]\n\n[[mail_2]]"

    assert sources.remove_ids(answer) == "Two things:\n- Rust, on Monday\n- the sale"
