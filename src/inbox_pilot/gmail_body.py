import base64
from bs4 import BeautifulSoup


def find_part(part, mime_type):
    body = part.get("body", {})
    data = body.get("data")
    if data and mime_type == part.get("mimeType") and not part.get("filename"):
        return base64.urlsafe_b64decode(data).decode("utf-8", errors="replace")
    for sub in part.get("parts", []):
        found = find_part(sub, mime_type)
        if found: return found
    return ""


def extract_body(payload):
    html = find_part(payload, "text/html")  # 用 find_part 从 payload 里找 "text/html"
    text = BeautifulSoup(html, "html.parser").get_text(" ", strip=True)
    if not text:
        text = find_part(payload, "text/plain")
    return text[:2000]
