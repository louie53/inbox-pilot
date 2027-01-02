from inbox_pilot import evaluate
from inbox_pilot.classify import EmailLabel
from inbox_pilot.evaluate import accuracy, predict

# labels 是标准答案，predictions 是模型的回答，都是 {邮件 id: 类别}
LABELS = {"a": "meetup", "b": "deal", "c": "other", "d": "other"}


def test_accuracy_is_one_when_every_answer_is_right():
    assert accuracy(LABELS, dict(LABELS)) == 1.0


def test_accuracy_is_the_share_of_right_answers():
    predictions = {"a": "meetup", "b": "other", "c": "other", "d": "other"}

    assert accuracy(LABELS, predictions) == 0.75


def test_accuracy_matches_answers_by_id_not_by_order():
    predictions = {"d": "other", "c": "other", "b": "deal", "a": "meetup"}

    assert accuracy(LABELS, predictions) == 1.0


def test_accuracy_counts_a_missing_answer_as_wrong():
    # 模型报错的那封没有答案：算答错，不能崩，也不能从总数里去掉
    predictions = {"a": "meetup", "b": "deal", "c": "other"}

    assert accuracy(LABELS, predictions) == 0.75


def make_email(email_id, subject):
    return {"id": email_id, "from": "x@example.com", "date": "2026-12-15T08:00:00", "subject": subject, "body": ""}


class ExamLLM:
    """假模型：标题里有 meetup 就答 meetup，有 broken 就报错，其他都答 other"""

    def with_structured_output(self, schema, **kwargs):
        return self

    def invoke(self, messages):
        text = messages[-1].content
        if "broken" in text:
            raise ValueError("模型没按格式回答")
        return EmailLabel(category="meetup" if "meetup" in text else "other")


def test_predict_returns_the_category_of_every_email_by_id():
    emails = [make_email("a", "meetup on Thursday"), make_email("b", "your parcel")]

    # 值是类别的字符串，不是整个 EmailLabel，这样才能直接交给 accuracy
    assert predict(emails, ExamLLM()) == {"a": "meetup", "b": "other"}


def test_predict_goes_on_when_one_email_fails():
    emails = [make_email("a", "broken"), make_email("b", "meetup on Thursday")]

    # 出错的那封没有答案，后面的照常做完
    assert predict(emails, ExamLLM()) == {"b": "meetup"}


def test_predict_says_which_email_failed(capsys):
    # capsys 是 pytest 自带的，用来拿到 print 出来的内容
    predict([make_email("a1b2", "broken")], ExamLLM())

    printed = capsys.readouterr().out
    assert "a1b2" in printed
    assert "模型没按格式回答" in printed


# How good is a search? ranked_ids is what it gave, the best one first. relevant_ids are all the right answers


def test_precision_is_the_share_of_right_ones():
    assert evaluate.precision_at_k(["a", "b", "c", "d"], {"a", "c"}, k=4) == 2 / 4


def test_precision_only_looks_at_the_first_k():
    # c and d are right as well, but they come too late
    assert evaluate.precision_at_k(["a", "b", "c", "d"], {"a", "c", "d"}, k=2) == 1 / 2


def test_precision_when_fewer_than_k_came_back():
    # Still divided by k: an empty place counts as a wrong one
    assert evaluate.precision_at_k(["a", "b"], {"a", "b", "c"}, k=10) == 2 / 10


def test_precision_is_zero_when_nothing_came_back():
    assert evaluate.precision_at_k([], {"a"}, k=10) == 0


def test_reciprocal_rank_is_higher_when_the_right_one_comes_earlier():
    assert evaluate.reciprocal_rank(["a", "b", "c", "d"], {"a"}) == 1
    assert evaluate.reciprocal_rank(["b", "a", "c", "d"], {"a"}) == 1 / 2
    assert evaluate.reciprocal_rank(["b", "c", "d", "a"], {"a"}) == 1 / 4


def test_reciprocal_rank_only_counts_the_first_right_one():
    assert evaluate.reciprocal_rank(["b", "a", "c"], {"a", "c"}) == 1 / 2


def test_reciprocal_rank_is_zero_without_a_right_one():
    assert evaluate.reciprocal_rank(["b", "c"], {"a"}) == 0
    assert evaluate.reciprocal_rank([], {"a"}) == 0
