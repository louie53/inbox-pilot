import json

from inbox_pilot import store
from inbox_pilot.classify import EmailLabel

EMAILS = [
    {"id": "a", "from": "info@meetup.example", "date": "2026-12-20T09:00:00", "subject": "Rust 聚会", "body": "周一见"},
    {"id": "b", "from": "sale@shop.example", "date": "2026-12-21T09:00:00", "subject": "Winter sale", "body": ""},
]
LABELS = {
    "a": EmailLabel(category="meetup", key_date="2026-12-28", signup_deadline="2026-12-26", location="GridAKL"),
    "b": EmailLabel(category="deal", key_date="2026-12-31", amount="50% off"),
}


# tmp_path is an empty folder that pytest makes for each test, so no real file is touched


def test_save_writes_a_json_file(tmp_path):
    path = tmp_path / "saved.json"

    store.save_results({"emails": EMAILS, "labels": LABELS}, path)

    written = json.loads(path.read_text(encoding="utf-8"))
    assert written["emails"] == EMAILS
    assert written["labels"]["a"]["category"] == "meetup"  # a plain dict now, not an EmailLabel


def test_load_gives_back_what_was_saved(tmp_path):
    path = tmp_path / "saved.json"

    store.save_results({"emails": EMAILS, "labels": LABELS}, path)

    assert store.load_results(path) == {"emails": EMAILS, "labels": LABELS}


def test_the_time_and_the_count_are_saved_too(tmp_path):
    # The page says when the last check was, and how many emails it read
    path = tmp_path / "saved.json"
    saved = {"emails": EMAILS, "labels": LABELS, "checked_at": "2026-12-28T18:44:00", "checked_count": 100}

    store.save_results(saved, path)

    assert store.load_results(path) == saved


def test_a_loaded_label_works_like_before(tmp_path):
    # A JSON file cannot hold an EmailLabel, so load_results has to make one again
    path = tmp_path / "saved.json"

    store.save_results({"emails": EMAILS, "labels": LABELS}, path)

    assert store.load_results(path)["labels"]["a"].category == "meetup"


def test_load_gives_nothing_when_nothing_was_saved_yet(tmp_path):
    # The very first time there is no file
    assert store.load_results(tmp_path / "saved.json") == {"emails": [], "labels": {}}


def test_save_replaces_what_was_there(tmp_path):
    path = tmp_path / "saved.json"

    store.save_results({"emails": EMAILS, "labels": LABELS}, path)
    store.save_results({"emails": [], "labels": {}}, path)

    assert store.load_results(path) == {"emails": [], "labels": {}}
