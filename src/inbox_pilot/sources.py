# Which emails is an answer about? The model writes the id of each one behind what it says: "Rust is on Monday [[19a3...]]"
# It can also write an id that does not exist, so only the emails we really have count
import re

MARK = r" *\[\[.*?\]\]"  # [[ and ]] with anything in between, and the spaces before it


def find_sources(answer, saved):
    sources = []
    for email in saved["emails"]:
        if email["id"] in answer:
            email_id = email["id"]
            source = {
                "id": email["id"],
                "category": saved["labels"][email_id].category,
                "subject": email["subject"],
            }
            sources.append(source)
    return sources


def remove_ids(answer):
    return re.sub(MARK, "", answer).strip()
