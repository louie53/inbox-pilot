from inbox_pilot.tools import load_emails, search_emails

# 用一小份自己造的邮件测规则，不依赖 data/emails.json 的内容
A = {"id": "a", "from": "deals@shop.example", "date": "2026-12-01T09:00:00", "subject": "Big SALE", "body": "30% off shoes"}
B = {"id": "b", "from": "news@meetup.example", "date": "2026-12-03T10:00:00", "subject": "TypeScript Meetup", "body": "周四晚上 6 点"}
C = {"id": "c", "from": "deals@shop.example", "date": "2026-12-05T08:30:00", "subject": "圣诞特价", "body": "全场 8 折 sale"}
MAILS = [A, B, C]  # 故意不按日期排，测试排序


def ids(emails):
    return [e["id"] for e in emails]


def test_no_query_returns_all_newest_first():
    assert ids(search_emails(MAILS)) == ["c", "b", "a"]


def test_query_matches_subject_body_and_from_case_insensitive():
    assert sorted(ids(search_emails(MAILS, query="sale"))) == ["a", "c"]  # a 的主题、c 的正文
    assert ids(search_emails(MAILS, query="MEETUP")) == ["b"]  # 发件人 + 主题
    assert ids(search_emails(MAILS, query="周四")) == ["b"]  # 中文


def test_multiple_terms_any_hit():
    assert ids(search_emails(MAILS, query="周四 圣诞")) == ["c", "b"]


def test_blank_query_means_no_keyword_filter():
    assert ids(search_emails(MAILS, query="   ")) == ["c", "b", "a"]


def test_date_range_is_inclusive_on_both_ends():
    assert ids(search_emails(MAILS, after="2026-12-03")) == ["c", "b"]
    assert ids(search_emails(MAILS, before="2026-12-03")) == ["b", "a"]
    assert ids(search_emails(MAILS, after="2026-12-03", before="2026-12-03")) == ["b"]


def test_limit_and_its_bounds():
    assert ids(search_emails(MAILS, limit=2)) == ["c", "b"]
    many = [{**A, "id": str(i), "date": f"2026-11-{i % 28 + 1:02d}T00:00:00"} for i in range(30)]
    assert len(search_emails(many, limit=100)) == 20  # 最多 20
    assert len(search_emails(many, limit=0)) == 10  # <=0 当默认 10
    assert len(search_emails(many)) == 10


def test_no_match_returns_empty_list():
    assert search_emails(MAILS, query="不存在的词") == []


def test_does_not_modify_input_order():
    search_emails(MAILS)
    assert ids(MAILS) == ["a", "b", "c"]


def test_works_on_real_fake_data():
    emails = load_emails()
    assert sorted(ids(search_emails(emails, query="urbanthreads"))) == ["e01", "e06"]


# With a query the best match comes first. Without one it is still the newest


def test_the_best_match_comes_first_and_not_the_newest():
    # Only e02 is about running shoes. e05 is newer, but all it has is the word off
    found = ids(search_emails(load_emails(), query="running shoes off"))

    assert found[0] == "e02"
    assert sorted(found) == ["e02", "e05", "e07"]


def test_the_newest_comes_first_when_two_match_equally_well():
    old = {**A, "id": "old"}
    new = {**A, "id": "new", "date": "2026-12-09T09:00:00"}

    assert ids(search_emails([old, new], query="shoes")) == ["new", "old"]


def test_word_endings_do_not_matter_but_a_piece_of_a_word_is_no_match():
    assert ids(search_emails(MAILS, query="meetups")) == ["b"]
    assert search_emails(MAILS, query="ale") == []  # a piece of sale


def test_the_limit_keeps_the_best_matches():
    assert ids(search_emails(load_emails(), query="running shoes off", limit=1)) == ["e02"]


def test_emails_outside_the_dates_do_not_use_up_the_limit():
    # Ten old ones match better, but the only one inside the dates still has to come back
    better = [{**A, "id": f"old{i}", "subject": "shoes shoes shoes"} for i in range(10)]
    wanted = {**C, "body": "shoes"}

    assert ids(search_emails([*better, wanted], query="shoes", after="2026-12-05")) == ["c"]
