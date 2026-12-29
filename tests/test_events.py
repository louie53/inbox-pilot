import json
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta

from inbox_pilot import events


def read_lines(path):
    # What is really in the file: every line is one event
    return [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines()]


# log_event


def test_an_event_becomes_one_line_in_the_file(tmp_path):
    path = tmp_path / "events.jsonl"

    events.log_event(path, "llm_call", "r_1", model="qwen-plus", input_tokens=700)

    [event] = read_lines(path)
    assert event["name"] == "llm_call"
    assert event["request_id"] == "r_1"
    assert event["model"] == "qwen-plus"
    assert event["input_tokens"] == 700


def test_a_new_event_goes_to_the_end_and_the_old_ones_stay(tmp_path):
    path = tmp_path / "events.jsonl"

    events.log_event(path, "request_started", "r_1")
    events.log_event(path, "llm_call", "r_1")
    events.log_event(path, "request_finished", "r_1")

    names = [event["name"] for event in read_lines(path)]
    assert names == ["request_started", "llm_call", "request_finished"]


def test_every_event_gets_its_own_id(tmp_path):
    path = tmp_path / "events.jsonl"

    # Two calls that look exactly the same are still two calls
    events.log_event(path, "llm_call", "r_1", input_tokens=700)
    events.log_event(path, "llm_call", "r_1", input_tokens=700)

    first, second = read_lines(path)
    assert first["event_id"] != second["event_id"]


def test_every_event_says_when_it_happened(tmp_path):
    path = tmp_path / "events.jsonl"

    events.log_event(path, "llm_call", "r_1")

    [event] = read_lines(path)
    happened = datetime.fromisoformat(event["ts"]).astimezone()
    assert abs(datetime.now().astimezone() - happened) < timedelta(seconds=5)


def test_nothing_gets_lost_when_eight_write_at_once(tmp_path):
    # Eight emails are classified at the same time, so their events come in together
    path = tmp_path / "events.jsonl"

    with ThreadPoolExecutor(8) as pool:
        for n in range(200):
            pool.submit(events.log_event, path, "llm_call", "r_1", n=n)

    assert sorted(event["n"] for event in read_lines(path)) == list(range(200))


# read_events


def test_read_events_gives_every_event_back(tmp_path):
    path = tmp_path / "events.jsonl"
    events.log_event(path, "request_started", "r_1")
    events.log_event(path, "llm_call", "r_1", input_tokens=700)

    assert events.read_events(path) == read_lines(path)


def test_an_event_that_is_there_twice_only_counts_once(tmp_path):
    # Something that is sent again after an error can end up in the file twice
    path = tmp_path / "events.jsonl"
    path.write_text(
        '{"event_id": "ev_1", "name": "llm_call"}\n'
        '{"event_id": "ev_2", "name": "llm_call"}\n'
        '{"event_id": "ev_1", "name": "llm_call"}\n',
        encoding="utf-8",
    )

    assert [event["event_id"] for event in events.read_events(path)] == ["ev_1", "ev_2"]


def test_there_are_no_events_when_there_is_no_file_yet(tmp_path):
    assert events.read_events(tmp_path / "events.jsonl") == []
