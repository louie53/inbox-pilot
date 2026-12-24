import base64
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

import pytest

from inbox_pilot.gmail_to_email import to_email

# 测试里固定用新西兰时区，结果不随电脑所在的时区变
NZ = ZoneInfo("Pacific/Auckland")


def ms(year, month, day, hour, minute, second):
    """UTC 时间 → Gmail 的 internalDate（毫秒数，类型是字符串）。
    注意：Python 的月份从 1 开始（12 就是 12 月），JS 的 Date.UTC 从 0 开始。"""
    dt = datetime(year, month, day, hour, minute, second, tzinfo=timezone.utc)
    return str(int(dt.timestamp() * 1000))


def test_converts_a_normal_email():
    message = {
        "id": "m1",
        "internalDate": ms(2026, 12, 14, 19, 0, 0),  # UTC 12-14 19:00 = 新西兰 12-15 08:00
        "snippet": "Join us for TypeScript Meetup this Thursday",
        "payload": {
            "headers": [
                {"name": "From", "value": "Auckland JS <events@meetup.example>"},
                {"name": "Subject", "value": "TypeScript Meetup 本周四"},
            ]
        },
    }

    assert to_email(message, tz=NZ) == {
        "id": "m1",
        "from": "Auckland JS <events@meetup.example>",
        "date": "2026-12-15T08:00:00",
        "subject": "TypeScript Meetup 本周四",
        "body": "Join us for TypeScript Meetup this Thursday",
    }


def test_date_comes_from_internal_date_not_the_date_header():
    message = {
        "id": "m2",
        "internalDate": ms(2026, 12, 14, 19, 0, 0),
        # 发件方写的 Date 头可能是错的，这里故意写一个不一样的时间
        "payload": {"headers": [{"name": "Date", "value": "Mon, 1 Jan 2024 00:00:00 +0000"}]},
    }

    assert to_email(message, tz=NZ)["date"] == "2026-12-15T08:00:00"


def test_date_crosses_midnight_into_local_day():
    # UTC 还是 12-14，新西兰已经是 12-15：search_emails 切 [:10] 拿到的是本地日期
    message = {"id": "m3", "internalDate": ms(2026, 12, 14, 19, 0, 0)}

    assert to_email(message, tz=NZ)["date"] == "2026-12-15T08:00:00"


def test_date_pads_single_digits_with_zero():
    message = {"id": "m4", "internalDate": ms(2026, 1, 4, 14, 4, 5)}

    assert to_email(message, tz=NZ)["date"] == "2026-01-05T03:04:05"


def test_date_handles_nz_winter_time():
    # 新西兰冬天是 +12、夏天是 +13，不能写死 +13
    message = {"id": "m5", "internalDate": ms(2026, 7, 1, 0, 0, 0)}

    assert to_email(message, tz=NZ)["date"] == "2026-07-01T12:00:00"


def test_header_names_are_case_insensitive():
    message = {
        "id": "m6",
        "internalDate": ms(2026, 12, 14, 19, 0, 0),
        "payload": {
            "headers": [
                {"name": "from", "value": "shop@deals.example"},
                {"name": "SUBJECT", "value": "圣诞特价"},
            ]
        },
    }

    email = to_email(message, tz=NZ)
    assert email["from"] == "shop@deals.example"
    assert email["subject"] == "圣诞特价"


def test_missing_subject_and_snippet_become_empty_strings():
    message = {
        "id": "m7",
        "internalDate": ms(2026, 12, 14, 19, 0, 0),
        "payload": {"headers": [{"name": "From", "value": "someone@example.com"}]},
    }

    email = to_email(message, tz=NZ)
    assert email["from"] == "someone@example.com"
    assert email["subject"] == ""
    assert email["body"] == ""


def test_no_payload_at_all():
    message = {"id": "m8", "internalDate": ms(2026, 12, 14, 19, 0, 0), "snippet": "hi"}

    email = to_email(message, tz=NZ)
    assert email["from"] == ""
    assert email["subject"] == ""
    assert email["body"] == "hi"


def test_missing_id_or_internal_date_raises():
    # 没有 id 或时间，这封邮件就没法用，直接报错比悄悄放进去强
    with pytest.raises(ValueError):
        to_email({"internalDate": ms(2026, 12, 14, 19, 0, 0)}, tz=NZ)
    with pytest.raises(ValueError):
        to_email({"id": "m9"}, tz=NZ)


def test_body_is_the_whole_mail_when_gmail_gives_it():
    html = "<p>Rust Auckland invites you to a new event</p><p>Thu, Jan 8, 2027 · 6:00 PM</p>"
    message = {
        "id": "m10",
        "internalDate": ms(2026, 12, 14, 19, 0, 0),
        "snippet": "Rust Auckland invites you to a new event",
        "payload": {
            "mimeType": "text/html",
            "filename": "",
            "headers": [{"name": "Subject", "value": "Just scheduled"}],
            "body": {"data": base64.urlsafe_b64encode(html.encode("utf-8")).decode("ascii")},
        },
    }

    # 活动日期只在正文里，摘要里没有
    assert "Jan 8, 2027" in to_email(message, tz=NZ)["body"]
