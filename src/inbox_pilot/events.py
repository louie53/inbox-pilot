import json
from datetime import datetime
from pathlib import Path
from uuid import uuid4

EVENTS_PATH = Path(__file__).resolve().parents[2] / "data" / "events.jsonl"


def log_event(path, name, request_id, **props):
    event = {
        "event_id": str(uuid4()),
        "ts": datetime.now().astimezone().isoformat(),
        "name": name,
        "request_id": request_id,
        **props,
    }
    with path.open("a", encoding="utf-8") as file:
        file.write(json.dumps(event) + "\n")


def read_events(path):
    if not path.exists(): return []
    events = {}
    with path.open(encoding="utf-8") as file:
        for line in file:
            event = json.loads(line)
            events[event["event_id"]] = event
    return list(events.values())
