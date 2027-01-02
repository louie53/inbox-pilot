"""How good is the search? The same questions for every way of searching, side by side

    uv run python -m inbox_pilot.evaluate_search

First one question about the made-up emails, small enough to check by hand. Then 8 questions about
the saved ones: the emails that were sorted as a meetup are the right answers to a question about
meetups, so nobody has to write the answers down. Nothing from the saved emails is printed, only the scores.
"""
from statistics import mean

from inbox_pilot.api import SAVED_PATH
from inbox_pilot.evaluate import precision_at_k, reciprocal_rank
from inbox_pilot.store import load_results
from inbox_pilot.tools import load_emails, search_emails

K = 10  # The model gets to see this many emails

# What somebody asks, and the kind of email that is a right answer
QUESTIONS = {
    "The same words as in the emails": [
        ("活动 event meetup", "meetup"),
        ("meetup workshop talk", "meetup"),
        ("打折 优惠 sale discount", "deal"),
        ("deal offer special", "deal"),
    ],
    "The same meaning in other words": [
        ("networking evening with developers", "meetup"),
        ("线下聚会 开发者", "meetup"),
        ("save money this week", "deal"),
        ("便宜 划算 省钱", "deal"),
    ],
}


def search_old(emails, query):
    """What the chat used before BM25: one word is enough, and the newest email comes first"""
    words = query.lower().split()
    found = []
    for email in sorted(emails, key=lambda email: email["date"], reverse=True):
        text = f"{email['from']} {email['subject']} {email['body']}".lower()
        if any(word in text for word in words):
            found.append(email["id"])
    return found[:K]


def search_now(emails, query):
    """What the chat uses today"""
    return [email["id"] for email in search_emails(emails, query=query, limit=K)]


WAYS = {"old": search_old, "now": search_now}

if __name__ == "__main__":
    print("running shoes off (made-up emails, only e02 is right)")
    print(f"{'':8}{'found':14}{'precision@3':>14}{'reciprocal rank':>18}")
    for name, search in WAYS.items():
        found = search(load_emails(), "running shoes off")
        precision = precision_at_k(found, {"e02"}, 3)
        print(f"{name:8}{' '.join(found):14}{precision:>14.2f}{reciprocal_rank(found, {'e02'}):>18.2f}")

    saved = load_results(SAVED_PATH)
    emails = sorted(saved["emails"], key=lambda email: email["date"], reverse=True)
    print(f"\n{len(emails)} saved emails\n")

    for group, questions in QUESTIONS.items():
        print(f"{group}\n{'':8}{f'precision@{K}':>14}{'reciprocal rank':>18}   {f'the first {K}':12}   right ones   question")
        for name, search in WAYS.items():
            precisions = []
            ranks = []
            for query, kind in questions:
                right = {email_id for email_id, label in saved["labels"].items() if label.category == kind}
                found = search(emails, query)
                precisions.append(precision_at_k(found, right, K))
                ranks.append(reciprocal_rank(found, right))
                # One mark for every email that came back, best first: ✓ is a right one
                marks = "".join("✓" if email_id in right else "." for email_id in found)
                # With only 3 right emails in all, precision@10 can never be more than 0.30
                hits = f"{marks.count('✓')} of {len(right)}"
                print(f"{name:8}{precisions[-1]:>14.2f}{ranks[-1]:>18.2f}   {marks:12}   {hits:10}   {query}")
            print(f"{'average':8}{mean(precisions):>14.2f}{mean(ranks):>18.2f}   (MRR)\n")
