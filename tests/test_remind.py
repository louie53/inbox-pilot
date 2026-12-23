from inbox_pilot.classify import EmailLabel
from inbox_pilot.remind import upcoming_meetups

# today 从参数传进去，不在函数里取当天日期，不然测试过几天就自己变红了
TODAY = "2026-12-23"


def make_email(email_id, subject, sent="2026-12-20T09:00:00"):
    return {"id": email_id, "from": "info@meetup.example", "date": sent, "subject": subject, "body": ""}


def meetup(key_date, location=None):
    return EmailLabel(category="meetup", key_date=key_date, location=location)


def titles(reminders):
    return [reminder["title"] for reminder in reminders]


def test_upcoming_meetups_gives_date_title_and_location():
    emails = [make_email("a", "Rust Auckland")]
    labels = {"a": meetup("2026-12-28", "GridAKL")}

    result = upcoming_meetups(emails, labels, TODAY)

    assert len(result) == 1
    assert result[0]["date"] == "2026-12-28"  # 活动日期，不是邮件的发送日期
    assert result[0]["title"] == "Rust Auckland"
    assert result[0]["location"] == "GridAKL"


def test_upcoming_meetups_skips_other_categories():
    emails = [make_email("a", "Rust Auckland"), make_email("b", "50% off everything")]
    labels = {"a": meetup("2026-12-28"), "b": EmailLabel(category="deal", key_date="2026-12-31")}

    assert titles(upcoming_meetups(emails, labels, TODAY)) == ["Rust Auckland"]


def test_upcoming_meetups_skips_an_event_that_is_over():
    emails = [make_email("a", "yesterday"), make_email("b", "tomorrow")]
    labels = {"a": meetup("2026-12-22"), "b": meetup("2026-12-24")}

    assert titles(upcoming_meetups(emails, labels, TODAY)) == ["tomorrow"]


def test_upcoming_meetups_keeps_an_event_happening_today():
    emails = [make_email("a", "tonight")]
    labels = {"a": meetup("2026-12-23")}

    assert titles(upcoming_meetups(emails, labels, TODAY)) == ["tonight"]


def test_upcoming_meetups_skips_an_event_without_a_date():
    # 没有日期就判断不了过没过，先跳过；也不能因为 None 崩掉
    emails = [make_email("a", "no date"), make_email("b", "has date")]
    labels = {"a": meetup(None), "b": meetup("2026-12-28")}

    assert titles(upcoming_meetups(emails, labels, TODAY)) == ["has date"]


def test_upcoming_meetups_keeps_an_event_without_a_location():
    # 不知道在哪也要提醒，location 就是 None
    emails = [make_email("a", "Rust Auckland")]
    labels = {"a": meetup("2026-12-28")}

    result = upcoming_meetups(emails, labels, TODAY)

    assert titles(result) == ["Rust Auckland"]
    assert result[0]["location"] is None


def test_upcoming_meetups_puts_the_soonest_event_first():
    # 按活动日期排，不是按邮件的发送日期
    emails = [
        make_email("a", "next year", sent="2026-12-20T09:00:00"),
        make_email("b", "tomorrow", sent="2026-12-18T09:00:00"),
        make_email("c", "next week", sent="2026-12-22T09:00:00"),
    ]
    labels = {"a": meetup("2027-01-15"), "b": meetup("2026-12-24"), "c": meetup("2026-12-30")}

    assert titles(upcoming_meetups(emails, labels, TODAY)) == ["tomorrow", "next week", "next year"]


def test_upcoming_meetups_skips_an_email_that_was_not_classified():
    # 分类时出错的那封没有答案：跳过它，别的照常提醒
    emails = [make_email("a", "failed"), make_email("b", "Rust Auckland")]
    labels = {"b": meetup("2026-12-28")}

    assert titles(upcoming_meetups(emails, labels, TODAY)) == ["Rust Auckland"]


def test_upcoming_meetups_is_empty_when_there_is_nothing_to_remind():
    assert upcoming_meetups([], {}, TODAY) == []
