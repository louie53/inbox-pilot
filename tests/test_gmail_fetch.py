from inbox_pilot.gmail_fetch import fetch_recent_emails


# 假的 Gmail service：模仿 service.users().messages().list/get(...).execute() 这条链，不联网
class FakeRequest:
    def __init__(self, data):
        self.data = data

    def execute(self):
        return self.data


class FakeMessages:
    def list(self, userId, maxResults, **kwargs):
        ids = [{"id": "a", "threadId": "a"}, {"id": "b", "threadId": "b"}]
        return FakeRequest({"messages": ids[:maxResults]})

    def get(self, userId, id, **kwargs):
        return FakeRequest({
            "id": id,
            "internalDate": "1797274800000",
            "snippet": f"正文 {id}",
            "payload": {"headers": [{"name": "Subject", "value": f"标题 {id}"}]},
        })


class FakeUsers:
    def messages(self):
        return FakeMessages()


class FakeService:
    def users(self):
        return FakeUsers()


def test_fetch_recent_emails_converts_each_message_to_our_format():
    emails = fetch_recent_emails(FakeService(), n=2)

    assert [e["id"] for e in emails] == ["a", "b"]
    assert emails[0]["subject"] == "标题 a"
    assert emails[0]["body"] == "正文 a"
    # 和 emails.json 里的邮件是同样 5 个键，search_emails 才认得
    assert set(emails[0]) == {"id", "from", "date", "subject", "body"}


def test_fetch_recent_emails_passes_n_through():
    assert len(fetch_recent_emails(FakeService(), n=1)) == 1
