import base64
from bs4 import BeautifulSoup
import re

INVISIBLE = "[\u00ad\u034f\u200b-\u200f\ufeff]"  # takes up room, but nobody can see it
SPACES = r"[^\S\n]+"  # any run of spaces, but not a line break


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
    text = clean_text(text)
    return text[:2000]


def clean_text(text):
    text = re.sub(INVISIBLE, "", text)
    text = re.sub(SPACES, " ", text)
    return text.strip()
