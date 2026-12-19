import json
from pathlib import Path

EMAILS_PATH = Path(__file__).resolve().parents[2] / "data" / "emails.json"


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
    raise NotImplementedError("TODO: 自己实现")
