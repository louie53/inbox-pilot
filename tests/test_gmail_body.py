import base64

from inbox_pilot import gmail_body
from inbox_pilot.gmail_body import extract_body, find_part

# Newsletters fill up the preview line in your inbox with these. Nobody can see them, but the model pays for every one
PADDING = "\u034f \u200c\u00a0\ufeff\u200b " * 60


def encode(data):
    """Gmail 给的正文是 base64url 编码过的字符串"""
    return base64.urlsafe_b64encode(data).decode("ascii")


def leaf(mime_type, text, filename=""):
    """装着内容的一段。真 Gmail 给普通正文也带 filename，是空字符串"""
    return {"mimeType": mime_type, "filename": filename, "body": {"data": encode(text.encode("utf-8"))}}


def box(mime_type, *parts):
    """multipart/*：自己没有内容，里面还装着别的段"""
    return {"mimeType": mime_type, "filename": "", "body": {"size": 0}, "parts": list(parts)}


def test_find_part_decodes_the_text():
    text = "周四晚上 7 点见 🎉 Auckland CBD ~~~???>>>"
    part = leaf("text/plain", text)
    # 这段编码后带 - 或 _，才分得清用的是 base64url 还是普通 base64
    assert "-" in part["body"]["data"] or "_" in part["body"]["data"]

    assert find_part(part, "text/plain") == text


def test_find_part_picks_the_type_we_ask_for():
    mail = box("multipart/alternative", leaf("text/plain", "View online."), leaf("text/html", "<p>Jan 8</p>"))

    assert find_part(mail, "text/html") == "<p>Jan 8</p>"
    assert find_part(mail, "text/plain") == "View online."


def test_find_part_looks_inside_nested_boxes():
    # 真邮件常常一层套一层：mixed → alternative → related → html
    mail = box(
        "multipart/mixed",
        box(
            "multipart/alternative",
            leaf("text/plain", "View online."),
            box("multipart/related", leaf("image/png", "PNG", filename="logo.png"), leaf("text/html", "<p>Jan 8</p>")),
        ),
    )

    assert find_part(mail, "text/html") == "<p>Jan 8</p>"


def test_find_part_is_empty_when_there_is_no_such_part():
    mail = box("multipart/mixed", leaf("image/png", "PNG", filename="flyer.png"))

    assert find_part(mail, "text/html") == ""
    # 有这一段但里面没内容，或者干脆什么都没有：也不能崩
    assert find_part({"mimeType": "text/html", "filename": "", "body": {"size": 0}}, "text/html") == ""
    assert find_part({}, "text/html") == ""


def test_find_part_skips_attachments():
    # 附件也可能是 text/plain，但它有文件名，不是正文
    mail = box(
        "multipart/mixed",
        leaf("text/plain", "attachment", filename="notes.txt"),
        leaf("text/plain", "the real body"),
    )

    assert find_part(mail, "text/plain") == "the real body"


def test_find_part_does_not_crash_on_text_that_is_not_utf8():
    # 万一正文不是合法的 UTF-8：JS 会自动换成 �，Python 默认直接报错。不能让一封坏邮件拖垮整批
    part = {"mimeType": "text/plain", "filename": "", "body": {"data": encode("café".encode("latin-1"))}}

    assert find_part(part, "text/plain") == "caf\ufffd"


def test_extract_body_turns_html_into_text():
    mail = leaf("text/html", "<h1>Build Your <b>Brand</b></h1><p>Thu, Jan 8, 2027</p><p>Online event</p>")

    # 标签没了，字也不能粘在一起（BrandThu 就不对了）；中间用空格还是换行都行
    assert extract_body(mail).split() == "Build Your Brand Thu, Jan 8, 2027 Online event".split()


def test_extract_body_keeps_only_what_a_person_can_see():
    mail = leaf(
        "text/html",
        "<style>.btn { color: red; }</style><script>track()</script>"
        "<p>Jan 8 <a href='https://clicks.example.com/?upn=xxxx'>RSVP</a></p>",
    )

    assert extract_body(mail).split() == ["Jan", "8", "RSVP"]


def test_extract_body_uses_html_first():
    # 真 Meetup 邮件就是这样：纯文本只有一句没用的话，内容全在 HTML 里
    mail = box(
        "multipart/alternative",
        leaf("text/plain", "View this email in your browser."),
        leaf("text/html", "<p>Jan 8</p>"),
    )

    assert extract_body(mail).split() == ["Jan", "8"]


def test_extract_body_falls_back_to_plain_text():
    assert extract_body(leaf("text/plain", "See you on Jan 8")) == "See you on Jan 8"

    # HTML 里只有一张图，没有字：也改用纯文本
    mail = box(
        "multipart/alternative",
        leaf("text/plain", "See you on Jan 8"),
        leaf("text/html", "<img src='flyer.png'>"),
    )
    assert extract_body(mail) == "See you on Jan 8"


def test_extract_body_keeps_at_most_2000_characters():
    # 太长的邮件又慢又费 token，留开头 2000 个字；HTML 和纯文本都要截
    assert extract_body(leaf("text/html", "<p>" + "a" * 5000 + "</p>")) == "a" * 2000
    assert extract_body(leaf("text/plain", "a" * 5000)) == "a" * 2000


def test_clean_text_takes_out_what_nobody_can_see():
    # \u00ad is a place where a long word may be split. The word itself has to stay in one piece
    assert gmail_body.clean_text("Rust meet\u00adup" + PADDING + "Monday at 18:00") == "Rust meetup Monday at 18:00"


def test_clean_text_leaves_no_gap_at_the_start():
    assert gmail_body.clean_text(PADDING + "Rust meetup") == "Rust meetup"


def test_clean_text_keeps_every_line_and_every_letter():
    text = "Kia ora, Māori café 🎉\n你好\nSee you on Monday"
    assert gmail_body.clean_text(text) == text


def test_extract_body_cleans_before_it_cuts():
    # The other way round, the 2000 characters are used up before the first real word
    mail = leaf("text/html", f"<p>{PADDING * 10}</p><p>Jan 8</p>")

    assert extract_body(mail) == "Jan 8"


def test_extract_body_is_empty_when_there_is_no_text():
    assert extract_body({}) == ""
