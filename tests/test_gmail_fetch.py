import base64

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


# 像真 Gmail 一样：format 是 full（也是默认值）才给正文，metadata 只给邮件头和摘要
class FakeMessagesWithBody(FakeMessages):
    def get(self, userId, id, format="full", **kwargs):
        message = super().get(userId, id).execute()
        if format == "full":
            data = base64.urlsafe_b64encode(f"整封邮件 {id}".encode("utf-8")).decode("ascii")
            message["payload"].update({"mimeType": "text/plain", "filename": "", "body": {"data": data}})
        return FakeRequest(message)


class FakeServiceWithBody:
    def users(self):
        return self

    def messages(self):
        return FakeMessagesWithBody()


def test_fetch_recent_emails_reads_the_whole_mail_not_just_the_snippet():
    emails = fetch_recent_emails(FakeServiceWithBody(), n=1)

    assert emails[0]["body"] == "整封邮件 a"


# 记下 list 收到的搜索条件，看它有没有真的传到 Gmail
class RecordingMessages(FakeMessages):
    q = "还没调用过 list"

    def __init__(self):
        self.downloaded = []  # the ids that get was called with

    def list(self, userId, maxResults, q=None, **kwargs):
        self.q = q
        return super().list(userId, maxResults)

    def get(self, userId, id, **kwargs):
        self.downloaded.append(id)
        return super().get(userId, id, **kwargs)


class RecordingService:
    def __init__(self):
        self.recording = RecordingMessages()

    def users(self):
        return self

    def messages(self):
        return self.recording


def test_fetch_recent_emails_passes_the_search_to_gmail():
    service = RecordingService()

    emails = fetch_recent_emails(service, n=2, q="newer_than:30d meetup")

    assert service.recording.q == "newer_than:30d meetup"
    assert [e["id"] for e in emails] == ["a", "b"]


def test_fetch_recent_emails_gets_every_mail_when_there_is_no_search():
    # 聊天那边不传 q，照旧拉最近的全部邮件
    service = RecordingService()

    fetch_recent_emails(service, n=2)

    assert not service.recording.q


def test_fetch_recent_emails_does_not_download_a_saved_email_again():
    # list only gives the ids, that is quick. Every get downloads a whole email, that is the slow part
    service = RecordingService()

    emails = fetch_recent_emails(service, n=2, skip={"a"})

    assert service.recording.downloaded == ["b"]
    assert [e["id"] for e in emails] == ["b"]


def test_fetch_recent_emails_downloads_all_of_them_without_skip():
    service = RecordingService()

    emails = fetch_recent_emails(service, n=2)

    assert service.recording.downloaded == ["a", "b"]
    assert [e["id"] for e in emails] == ["a", "b"]
