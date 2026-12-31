from googleapiclient.discovery import build

from inbox_pilot.gmail_auth import get_credentials
from inbox_pilot.gmail_to_email import to_email


def get_service():
    credentials = get_credentials()
    return build('gmail', 'v1', credentials=credentials)


def list_recent(service, n=5, q=None, skip=()):
    res = service.users().messages().list(userId="me", maxResults=n, q=q).execute()
    messages = res.get("messages", [])
    emails = list()
    for m in messages:
        m_id = m["id"]
        if m_id in skip: continue
        email = service.users().messages().get(userId="me", id=m_id, format="full").execute()
        emails.append(email)
    return emails


def fetch_recent_emails(service, n=30, q: str = None, skip=()):
    emails = list_recent(service, n, q, skip)
    return [to_email(m) for m in emails]
