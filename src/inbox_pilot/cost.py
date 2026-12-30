from inbox_pilot.events import read_events, EVENTS_PATH

# What a million tokens cost, in millionths of a yuan: 10_000_000 is ¥10 and 500_000 is ¥0.5
# From the model's own page in the Bailian console (Beijing), 2026-12-30
PRICES = {
    "qwen4-max": {"input": 10_000_000, "cache_read": 500_000, "output": 30_000_000},
}


# usage = {"input_tokens": 20_000, "cache_read_tokens": 18_000, "output_tokens": 800}
# price = {"input": 3_000_000, "cache_read": 300_000, "output": 15_000_000}
def compute_cost(usage, price):
    fresh = usage["input_tokens"] - usage["cache_read_tokens"]
    total = (
            fresh * price["input"]
            + usage["cache_read_tokens"] * price["cache_read"]
            + usage["output_tokens"] * price["output"]
    )
    return total // 1_000_000


def check_cost(events, request_id, prices):
    total = 0
    for event in events:
        if event["request_id"] != request_id: continue
        if event["name"] != "llm_call": continue
        total += compute_cost(event, prices[event["model"]])
    return total


def main():
    events = read_events(EVENTS_PATH)
    total_cost = 0
    for event in events:
        if event["name"] == "request_started":
            request_id = event["request_id"]
            cost = check_cost(events, request_id, PRICES)
            total_cost += cost
            print(event["ts"][:16], event.get("kind", "check"), f"¥{cost / 1_000_000:.4f}")
    print(f"total cost ¥{total_cost / 1_000_000:.4f}")


if __name__ == "__main__":
    main()
