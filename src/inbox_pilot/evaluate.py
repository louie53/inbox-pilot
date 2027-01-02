import json
from pathlib import Path

from inbox_pilot.classify import classify_email
from inbox_pilot.llm import get_llm


def accuracy(labels, predictions):
    correct = 0
    for email_id in labels:
        if labels.get(email_id) == predictions.get(email_id):
            correct += 1
    return correct / len(labels)


def predict(emails, llm):
    predictions = dict()
    for email in emails:
        try:
            predictions[email["id"]] = classify_email(email, llm).category
        except Exception as error:
            print(email["id"], error)
    return predictions


def precision_at_k(ranked_ids, relevant_ids, k):
    count = 0
    for ranked_id in ranked_ids[:k]:
        if ranked_id in relevant_ids:
            count += 1
    return count / k


def reciprocal_rank(ranked_ids, relevant_ids):
    for rank, email_id in enumerate(ranked_ids, start=1):
        if email_id in relevant_ids:
            return 1 / rank
    return 0


if __name__ == "__main__":
    EMAILS = Path(__file__).resolve().parents[2] / "data" / "eval_emails.json"
    LABELS = Path(__file__).resolve().parents[2] / "data" / "eval_labels.json"

    emails = json.loads(EMAILS.read_text(encoding="utf-8"))
    labels = json.loads(LABELS.read_text(encoding="utf-8"))
    predictions = predict(emails, get_llm())
    score = accuracy(labels, predictions)
    print('accuracy', score)
    for email in emails:
        if labels[email["id"]] != predictions.get(email["id"]):
            print("标题", email["subject"], "标准答案", labels[email["id"]], "千问答案", predictions.get(email["id"]), )
