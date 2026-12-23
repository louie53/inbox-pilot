def upcoming_meetups(emails, labels, today):
    result = []
    for email in emails:
        label = labels.get(email["id"])
        if label is None: continue
        if label.category != "meetup": continue
        if label.key_date is None or label.key_date < today: continue
        mail = {
            "date": label.key_date,
            "title": email["subject"],
            "location": label.location,
        }
        result.append(mail)
    return sorted(result, key=lambda r: r["date"])
