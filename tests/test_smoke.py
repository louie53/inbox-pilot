import json
from pathlib import Path


def test_fake_emails_load():
    data = json.loads((Path(__file__).parent.parent / "data" / "emails.json").read_text(encoding="utf-8"))
    assert len(data) == 15
    assert {"id", "from", "date", "subject", "body"} <= set(data[0])
