from datetime import date

import pytest
from fastapi.testclient import TestClient

from inbox_pilot.api import app, get_saved, get_today
from inbox_pilot.classify import EmailLabel

TODAY = "2026-12-23"


@pytest.fixture
def client():
    # The real date changes every day, so the tests put a fixed one in its place
    app.dependency_overrides[get_today] = lambda: TODAY
    yield TestClient(app)  # calls the app directly, no server has to run
    app.dependency_overrides.clear()


def test_home_says_which_day_it_is(client):
    response = client.get("/api/home")

    assert response.status_code == 200
    assert response.json()["today"] == TODAY


def test_home_has_an_empty_list_for_now(client):
    assert client.get("/api/home").json()["items"] == []


def test_home_lists_what_is_coming_up(client):
    # get_saved gives the emails of the last check, and what the model said about them
    emails = [
        {"id": "a", "from": "info@meetup.example", "date": "2026-12-20T09:00:00", "subject": "Rust Auckland", "body": ""},
        {"id": "b", "from": "sale@shop.example", "date": "2026-12-20T09:00:00", "subject": "Winter sale", "body": ""},
    ]
    labels = {
        "a": EmailLabel(category="meetup", key_date="2026-12-24"),
        "b": EmailLabel(category="deal", key_date="2026-12-22"),  # over: it ended the day before TODAY
    }
    app.dependency_overrides[get_saved] = lambda: {"emails": emails, "labels": labels}

    items = client.get("/api/home").json()["items"]

    assert [item["id"] for item in items] == ["a"]
    assert items[0]["title"] == "Rust Auckland"


def test_get_today_gives_the_real_date():
    assert get_today() == date.today().isoformat()
