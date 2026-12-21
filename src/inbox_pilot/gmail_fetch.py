from inbox_pilot.gmail_auth import get_credentials
from googleapiclient.discovery import build


def get_service():
    credentials = get_credentials()
    return build('gmail', 'v1', credentials=credentials)


def list_recent(service, n=5):
    res = service.users().messages().list(userId="me", maxResults=n).execute()
    messages = res.get("messages", [])
    emails = list()
    for m in messages:
        m_id = m["id"]
        email = service.users().messages().get(userId="me", id=m_id, format="metadata",
                                               metadataHeaders=["From", "Subject", "Date"]).execute()
        emails.append(email)
    return emails
