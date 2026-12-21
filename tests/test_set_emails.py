from inbox_pilot import tools

GMAIL_EMAIL = {
    "id": "g1",
    "from": "Google <no-reply@accounts.google.com>",
    "date": "2026-12-21T15:43:18",
    "subject": "Security alert",
    "body": "Inbox Pilot was granted access to your Google Account",
}


def test_set_emails_replaces_what_the_tool_searches(monkeypatch):
    # 先登记 _emails 原来的值，测完 monkeypatch 自动改回去，不影响别的测试
    monkeypatch.setattr(tools, "_emails", None)

    tools.set_emails([GMAIL_EMAIL])

    result = tools.search_emails_tool.invoke({"query": "security"})
    assert [e["id"] for e in result] == ["g1"]
    # urbanthreads 只在假邮件里，换成真邮件后就搜不到了
    assert tools.search_emails_tool.invoke({"query": "urbanthreads"}) == []


def test_empty_inbox_does_not_fall_back_to_fake_emails(monkeypatch):
    monkeypatch.setattr(tools, "_emails", None)

    # 收件箱真是空的：应该搜不到，而不是又跑去搜假邮件
    tools.set_emails([])

    assert tools.search_emails_tool.invoke({"query": "urbanthreads"}) == []
