from datetime import datetime, tzinfo

from inbox_pilot.gmail_body import extract_body


def to_email(message: dict, tz: tzinfo | None = None) -> dict:
    """把 Gmail API 返回的一封邮件（list_recent 拿到的字典）转成 emails.json 的格式。

    规则：
    - id：原样拿；缺 id 或 internalDate 就 raise ValueError
    - from / subject：从 payload.headers 里按名字找，名字不区分大小写；找不到用 ""
    - date：用 internalDate（毫秒字符串）转成 tz 时区的本地时间，格式 YYYY-MM-DDTHH:MM:SS；
      tz 不传就用电脑自己的时区
    - body：先用正文，没有就用 snippet，再没有就用 ""
    """
    if not message.get("id") or not message.get("internalDate"):
        raise ValueError("缺 id 或 internalDate")
    date_int = datetime.fromtimestamp(int(message.get("internalDate")) / 1000, tz=tz).strftime("%Y-%m-%dT%H:%M:%S")
    return {
        "id": message.get("id"),
        "date": date_int,
        "from": get_headers(message, "from"),
        "subject": get_headers(message, "subject"),
        "body": extract_body(message.get("payload", {})) or message.get("snippet", ""),
    }


def get_headers(message: dict, name: str) -> dict:
    headers = message.get("payload", {}).get("headers", [])

    for h in headers:
        if h["name"].lower() == name.lower():
            return h["value"]
    return ""
