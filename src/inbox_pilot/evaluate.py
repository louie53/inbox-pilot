from inbox_pilot.classify import classify_email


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
            print(email, error)
    return predictions
