from inbox_pilot.classify import classify_all


def add_new_emails(saved, emails, llm):
    labels = saved["labels"]
    need_check_email = []
    for email in emails:
        if email["id"] in labels: continue
        need_check_email.append(email)
    ask_labels = classify_all(need_check_email, llm)
    done_email = []
    for ch in need_check_email:
        if ch["id"] not in ask_labels: continue
        done_email.append(ch)
    return {
        "emails": done_email + saved["emails"],
        "labels": {**labels, **ask_labels},
    }
