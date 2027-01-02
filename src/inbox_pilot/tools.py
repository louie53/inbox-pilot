import json
from pathlib import Path

from langchain_core.tools import tool

from inbox_pilot.bm25 import bm25_search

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
    """Search the emails by date first, then by words.

    - after / before: YYYY-MM-DD, both days included
    - With a query: the best match comes first (BM25), and an email without any of the words is left out
    - Without a query: every email in that time, the newest first
    - limit: 10 if nothing is given or if it is 0 or less, never more than 20
    """
    matched = []
    for email in emails:
        day = email["date"][:10]
        if after and day < after:
            continue
        if before and day > before:
            continue
        matched.append(email)
    if limit <= 0:
        limit = 10
    limit = min(limit, 20)
    matched = sorted(matched, key=lambda e: e["date"], reverse=True)
    if not query.strip(): return matched[:limit]
    docs = []
    by_id = {}
    for email in matched:
        text = f"{email['from']} {email['subject']} {email['body']}"
        docs.append({
            "id": email["id"],
            "text": text,
        })
        by_id[email["id"]] = email
    ids = bm25_search(docs, query)
    return [by_id[e_id] for e_id in ids[:limit]]


@tool
def search_emails_tool(
        query: str = "",
        after: str | None = None,
        before: str | None = None,
        limit: int = 10,
) -> list[dict]:
    """按关键词和日期范围搜索用户的邮件。有关键词时，最对得上的排在最前，不按日期排；没有关键词时，从新到旧。body 只给正文的前 200 个字，想看全文用 read_email_tool。

    query：关键词，多个词用空格分开，对上的词越多、越少见，排得越前；留空表示不按关键词过滤。
    只按字面找，中文词找不到英文邮件，所以中文和英文的说法都写上，比如 活动 event meetup。
    after / before：日期，格式 YYYY-MM-DD，含当天；不限就不传。只想看最近的，就用 after 限定日期。
    limit：最多返回几封，默认 10，最多 20。
    """
    emails = _emails if _emails is not None else load_emails()
    res = search_emails(emails, query=query, after=after, before=before, limit=limit)
    previews = []
    for email in res:
        preview = {
            **email,
            "body": email["body"][:200]
        }
        previews.append(preview)
    return previews


@tool
def read_email_tool(email_id: str) -> dict | str:
    """读一封邮件的全文。搜索结果里的 body 只有开头，开头里没有答案时，用这个工具读那一封。

    email_id：邮件的 id，从 search_emails_tool 的结果里拿。
    """
    emails = _emails if _emails is not None else load_emails()
    for email in emails:
        if email["id"] == email_id:
            return email
    return f"没有 id 是 {email_id} 的邮件，先用 search_emails_tool 查到正确的 id。"


def set_emails(emails):
    global _emails
    _emails = emails
