import json

import pytest

from inbox_pilot import cost
from inbox_pilot.cost import check_cost

# Made-up prices, so these tests stay green when the real ones change
PRICES = {
    "big": {"input": 3_000_000, "cache_read": 300_000, "output": 15_000_000},
    "small": {"input": 1_000_000, "cache_read": 100_000, "output": 2_000_000},
}


def make_call(request_id, model="big", cache_read_tokens=0):
    """One line of the log: the model was asked once. Without the cache it costs 18,000 (big) or 3,600 (small)"""
    return {
        "name": "llm_call",
        "request_id": request_id,
        "model": model,
        "input_tokens": 2_000,
        "cache_read_tokens": cache_read_tokens,
        "output_tokens": 800,
    }


def test_all_calls_of_one_check_are_added_up():
    # In the second one 1,000 of the 2,000 came from the cache: 3,000 + 300 + 12,000
    events = [make_call("r_1"), make_call("r_1", cache_read_tokens=1_000)]

    assert check_cost(events, "r_1", PRICES) == 18_000 + 15_300


def test_other_checks_do_not_count():
    events = [make_call("r_1"), make_call("r_2"), make_call("r_2")]

    assert check_cost(events, "r_1", PRICES) == 18_000


def test_the_start_and_the_end_cost_nothing():
    # These two are in the log as well, but there are no tokens in them
    events = [
        {"name": "request_started", "request_id": "r_1", "prompt_version": "v1"},
        make_call("r_1"),
        {"name": "request_finished", "request_id": "r_1"},
    ]

    assert check_cost(events, "r_1", PRICES) == 18_000


def test_every_model_has_its_own_price():
    events = [make_call("r_1", model="big"), make_call("r_1", model="small")]

    assert check_cost(events, "r_1", PRICES) == 18_000 + 3_600


def test_a_check_without_new_emails_is_free():
    events = [
        {"name": "request_started", "request_id": "r_1", "prompt_version": "v1"},
        {"name": "request_finished", "request_id": "r_1"},
    ]

    assert check_cost(events, "r_1", PRICES) == 0


def test_a_model_without_a_price_is_an_error():
    # Better than a cost that is too low without anybody noticing
    with pytest.raises(KeyError):
        check_cost([make_call("r_1", model="new")], "r_1", PRICES)


def test_main_prints_what_every_check_and_every_question_cost(monkeypatch, tmp_path, capsys):
    events = [
        {"name": "request_started", "request_id": "r_1", "ts": "2026-12-29T23:33:16+13:00"},
        {**make_call("r_1"), "ts": "2026-12-29T23:33:20+13:00"},
        {**make_call("r_1"), "ts": "2026-12-29T23:33:21+13:00"},
        {"name": "request_finished", "request_id": "r_1", "ts": "2026-12-29T23:33:22+13:00"},
        # Nothing new, so it cost nothing
        {"name": "request_started", "request_id": "r_2", "ts": "2026-12-30T08:00:01+13:00"},
        {"name": "request_finished", "request_id": "r_2", "ts": "2026-12-30T08:00:02+13:00"},
        # A question in the chat. It broke halfway, but it did cost money
        {"name": "request_started", "request_id": "r_3", "ts": "2026-12-30T09:15:01+13:00", "kind": "ask"},
        {**make_call("r_3"), "ts": "2026-12-30T09:15:05+13:00"},
    ]
    lines = [json.dumps({"event_id": f"ev_{number}", **event}) for number, event in enumerate(events)]
    (tmp_path / "events.jsonl").write_text("\n".join(lines), encoding="utf-8")
    monkeypatch.setattr(cost, "EVENTS_PATH", tmp_path / "events.jsonl")
    monkeypatch.setattr(cost, "PRICES", PRICES)

    cost.main()

    *checks, total = capsys.readouterr().out.splitlines()
    assert len(checks) == 3  # one line for each
    for line, day, time, kind, price in zip(
        checks,
        ["2026-12-29", "2026-12-30", "2026-12-30"],
        ["23:33", "08:00", "09:15"],
        ["check", "check", "ask"],  # a check does not say what it is, and the old ones never will
        ["¥0.0360", "¥0.0000", "¥0.0180"],
    ):
        assert day in line and time in line and kind in line and price in line
    assert "0.054" in total  # and at the end all of them together
