import json

from inbox_pilot.classify import EmailLabel


def save_results(saved, path):
    # 1. Turn every label into a plain dict
    labels = {}
    for email_id, label in saved["labels"].items():
        labels[email_id] = label.model_dump()

    # 2. Put the emails and the new labels together
    data = {**saved, "labels": labels}

    # 3. Turn it into text and write it to the file
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def load_results(path):
    if not path.exists(): return {"emails": [], "labels": {}}
    data = json.loads(path.read_text(encoding="utf-8"))
    for email_id, label in data["labels"].items():
        data["labels"][email_id] = EmailLabel(**label)
    return data
