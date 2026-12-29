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
