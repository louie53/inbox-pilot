from datetime import date

from inbox_pilot.classify import classify_all
from inbox_pilot.gmail_fetch import fetch_recent_emails, get_service
from inbox_pilot.llm import get_llm

MEETUP_QUERY = "newer_than:30d {meetup event events webinar webinars workshop hackathon session}"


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


def upcoming_items(emails, labels, today):
    result = []
    for email in emails:
        label = labels.get(email["id"])
        if label is None: continue
        if label.category == "other": continue
        if label.key_date is None or label.key_date < today: continue
        mail = {
            "id": email["id"],
            "title": email["subject"],
            "category": label.category,
            "key_date": label.key_date,
            "signup_deadline": label.signup_deadline,
            "location": label.location,
            "amount": label.amount
        }
        result.append(mail)
    return sorted(result, key=lambda r: r["key_date"])


if __name__ == "__main__":
    service = get_service()
    llm = get_llm()
    today = date.today().isoformat()
    emails = fetch_recent_emails(service, 40, q=MEETUP_QUERY)
    print("搜到", len(emails), "封，正在分类，8 封一起问，大概半分钟")
    labels = classify_all(emails, llm)
    meet_ups = upcoming_meetups(emails, labels=labels, today=today)
    for m in meet_ups:
        print(m["date"], m["title"], m["location"])
    print("看了", len(emails), "封，有", len(meet_ups), "个活动")
