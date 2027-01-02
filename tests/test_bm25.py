from inbox_pilot import bm25
from inbox_pilot.bm25 import tokenize


def test_english_is_cut_into_words():
    assert tokenize("Rust Meetup: Auckland, 17 Jan!") == ["rust", "meetup", "auckland", "17", "jan"]


def test_a_price_stays_in_one_piece():
    assert tokenize("Refund of $12.50, 30% off") == ["refund", "of", "12.50", "30%", "off"]


def test_different_endings_are_the_same_word():
    # A search for "event" should find the email that says "events"
    assert tokenize("events event") == ["event", "event"]
    # "parti" is not a real word. It only has to be the same for both
    assert tokenize("parties party") == ["parti", "parti"]


def test_chinese_is_cut_into_words():
    assert tokenize("圣诞特价") == ["圣诞", "特价"]


def test_a_word_inside_a_longer_one_is_found_too():
    # To jieba, 吃火锅 is one word. A search for 火锅 should still find it
    assert "火锅" in tokenize("周末一起吃火锅")


def test_chinese_and_english_side_by_side():
    assert tokenize("周四TypeScript聚会") == ["周四", "typescript", "聚会"]


def test_nothing_to_cut():
    assert tokenize("") == []
    assert tokenize("！？ ... $") == []


def doc(doc_id, text):
    return {"id": doc_id, "text": text}


def test_a_search_finds_only_the_emails_with_the_word():
    docs = [doc("a", "refund E1047"), doc("b", "refund")]
    assert bm25.bm25_search(docs, "E1047") == ["a"]


def test_a_rare_word_counts_for_more():
    # refund is in three emails, E1047 in only one. All of them are two words long
    docs = [
        doc("refund_1", "refund processed"),
        doc("refund_2", "refund policy"),
        doc("refund_3", "refund notice"),
        doc("invoice", "invoice E1047"),
        doc("meetup", "rust meetup"),
    ]
    assert bm25.bm25_search(docs, "refund E1047") == ["invoice", "refund_1", "refund_2", "refund_3"]


def test_two_words_that_match_beat_one():
    docs = [
        doc("one", "refund processed today"),
        doc("both", "E1047 refund processed"),
        doc("other", "rust meetup tonight"),
    ]
    assert bm25.bm25_search(docs, "E1047 refund") == ["both", "one"]


def test_a_short_email_beats_a_long_one():
    # Both of them say refund once
    docs = [
        doc("long", "refund for your order of eggs and milk"),
        doc("short", "refund processed"),
        doc("other", "rust meetup"),
    ]
    assert bm25.bm25_search(docs, "refund") == ["short", "long"]


def test_with_the_same_score_the_order_stays():
    docs = [doc("m_9", "refund processed"), doc("m_1", "refund processed"), doc("m_5", "rust meetup")]
    assert bm25.bm25_search(docs, "refund") == ["m_9", "m_1"]


def test_asking_for_a_word_twice_is_the_same_as_once():
    # rust is in fewer emails than event, so it counts for more
    docs = [
        doc("event_1", "event today"),
        doc("event_2", "event tonight"),
        doc("rust", "rust today"),
        doc("refund", "refund processed"),
        doc("invoice", "invoice paid"),
    ]
    assert bm25.bm25_search(docs, "event rust") == ["rust", "event_1", "event_2"]
    # After tokenize, "events event" is the same word two times
    assert bm25.bm25_search(docs, "events event rust") == ["rust", "event_1", "event_2"]


def test_chinese_and_english_in_one_question():
    docs = [doc("english", "TypeScript meetup on Monday"), doc("bill", "11 月电费账单"), doc("chinese", "周四线下活动")]
    assert sorted(bm25.bm25_search(docs, "活动 meetup")) == ["chinese", "english"]


def test_no_email_has_the_word():
    docs = [doc("a", "refund"), doc("b", "rust meetup")]
    assert bm25.bm25_search(docs, "zebra") == []


def test_nothing_to_search():
    # bm25s raises an error for all three
    assert bm25.bm25_search([], "refund") == []
    assert bm25.bm25_search([doc("a", "refund")], "?!") == []
    assert bm25.bm25_search([doc("a", "")], "refund") == []
