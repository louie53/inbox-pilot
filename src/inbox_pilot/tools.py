import json
from pathlib import Path

from langchain_core.tools import tool

EMAILS_PATH = Path(__file__).resolve().parents[2] / "data" / "emails.json"
_emails = None


def load_emails() -> list[dict]:
    return json.loads(EMAILS_PATH.read_text(encoding="utf-8"))


def search_emails(
        emails: list[dict],
        query: str = "",
        after: str | None = None,
        before: str | None = None,
        limit: int = 10,
) -> list[dict]:
    """按关键词 + 日期范围过滤邮件，按日期倒序返回。

    规则（和 TS 版 tools.ts 的 searchEmails 一致）：
    - query 按空格切成多个词，不区分大小写，匹配 from / subject / body，任一词命中即可；query 为空则不按关键词过滤
    - after / before 是 YYYY-MM-DD，含当天；比较的是邮件 date 的前 10 个字符
    - 按 date 倒序；limit 默认 10，最多 20，limit <= 0 当成默认 10
    """
    words = query.lower().split()
    matched = []
    for email in emails:
        day = email["date"][:10]
        if after and day < after:
            continue
        if before and day > before:
            continue
        text = f"{email['from']} {email['subject']} {email['body']}".lower()
        if words and not any(word in text for word in words):
            continue
        matched.append(email)
    if limit <= 0:
        limit = 10
    limit = min(limit, 20)
    return sorted(matched, key=lambda e: e["date"], reverse=True)[:limit]


@tool
def search_emails_tool(
        query: str = "",
        after: str | None = None,
        before: str | None = None,
        limit: int = 10,
) -> list[dict]:
    """按关键词和日期范围搜索用户的邮件，按日期从新到旧返回。

    query：关键词，多个词用空格分开，任一命中即可；留空表示不按关键词过滤。
    after / before：日期，格式 YYYY-MM-DD，含当天；不限就不传。
    limit：最多返回几封，默认 10，最多 20。
    """
    emails = _emails if _emails is not None else load_emails()
    return search_emails(emails, query=query, after=after, before=before, limit=limit)


def set_emails(emails):
    global _emails
    _emails = emails
