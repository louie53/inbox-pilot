from datetime import date

import pytest
from fastapi.testclient import TestClient

from inbox_pilot.api import app, get_today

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


def test_get_today_gives_the_real_date():
    assert get_today() == date.today().isoformat()
