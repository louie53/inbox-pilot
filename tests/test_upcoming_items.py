from inbox_pilot.classify import EmailLabel
from inbox_pilot.remind import upcoming_items

TODAY = "2026-12-23"


def make_email(email_id, subject="Hello"):
    return {
        "id": email_id,
        "from": "hello@shop.example",
        "date": "2026-12-20T09:00:00",
        "subject": subject,
        "body": "",
    }


def deal(key_date):
    return EmailLabel(category="deal", key_date=key_date)


def ids(items):
    return [item["id"] for item in items]


def test_upcoming_items_has_what_the_page_needs():
    # The names are the same as in Item (web/src/types.ts)
    emails = [make_email("a", "Rust Auckland")]
    labels = {
        "a": EmailLabel(
            category="meetup",
            key_date="2026-12-28",
            signup_deadline="2026-12-26",
            location="GridAKL",
        )
    }

    items = upcoming_items(emails, labels, TODAY)

    assert len(items) == 1
    assert items[0]["id"] == "a"  # the page asks for the whole email with it
    assert items[0]["category"] == "meetup"
    assert items[0]["title"] == "Rust Auckland"
    assert items[0]["key_date"] == "2026-12-28"  # not the day the email arrived
    assert items[0]["signup_deadline"] == "2026-12-26"
    assert items[0]["location"] == "GridAKL"
    assert items[0]["amount"] is None  # an event has no amount, but the key is there


def test_upcoming_items_keeps_renewals_and_deals_too():
    emails = [make_email("a"), make_email("b"), make_email("c")]
    labels = {
        "a": EmailLabel(category="meetup", key_date="2026-12-24"),
        "b": EmailLabel(category="subscription", key_date="2026-12-25", amount="$17.99"),
        "c": EmailLabel(category="deal", key_date="2026-12-26", amount="50% off"),
    }

    items = upcoming_items(emails, labels, TODAY)

    assert [item["category"] for item in items] == ["meetup", "subscription", "deal"]
    assert [item["amount"] for item in items] == [None, "$17.99", "50% off"]


def test_upcoming_items_leaves_out_other_emails():
    # A bill or a parcel can have a date too, but it does not belong in the list
    emails = [make_email("a"), make_email("b")]
    labels = {"a": EmailLabel(category="other", key_date="2026-12-28"), "b": deal("2026-12-28")}

    assert ids(upcoming_items(emails, labels, TODAY)) == ["b"]


def test_upcoming_items_leaves_out_what_is_over():
    # The last day of a deal still counts
    emails = [make_email("yesterday"), make_email("today"), make_email("tomorrow")]
    labels = {
        "yesterday": deal("2026-12-22"),
        "today": deal("2026-12-23"),
        "tomorrow": deal("2026-12-24"),
    }

    assert ids(upcoming_items(emails, labels, TODAY)) == ["today", "tomorrow"]


def test_upcoming_items_skips_an_email_without_a_date():
    emails = [make_email("no date"), make_email("has a date")]
    labels = {"no date": deal(None), "has a date": deal("2026-12-28")}

    assert ids(upcoming_items(emails, labels, TODAY)) == ["has a date"]


def test_upcoming_items_skips_an_email_that_was_not_classified():
    # The model failed on it, so it has no label. The others still show up
    emails = [make_email("failed"), make_email("good")]
    labels = {"good": deal("2026-12-28")}

    assert ids(upcoming_items(emails, labels, TODAY)) == ["good"]


def test_upcoming_items_puts_the_earliest_first():
    emails = [make_email("next year"), make_email("tomorrow"), make_email("next week")]
    labels = {
        "next year": deal("2027-01-15"),
        "tomorrow": EmailLabel(category="meetup", key_date="2026-12-24"),
        "next week": deal("2026-12-30"),
    }

    assert ids(upcoming_items(emails, labels, TODAY)) == ["tomorrow", "next week", "next year"]


def test_upcoming_items_is_empty_when_there_are_no_emails():
    assert upcoming_items([], {}, TODAY) == []
