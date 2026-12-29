from inbox_pilot.cost import compute_cost

# Made-up prices for a million tokens, in millionths of a dollar: 3_000_000 is $3
PRICE = {"input": 3_000_000, "cache_read": 300_000, "output": 15_000_000}


def test_input_and_output_have_their_own_price():
    usage = {"input_tokens": 2_000, "cache_read_tokens": 0, "output_tokens": 800}

    # 2,000 x $3 / 1,000,000 = $0.006
    # 800 x $15 / 1,000,000 = $0.012
    assert compute_cost(usage, PRICE) == 18_000


def test_input_from_the_cache_is_cheaper():
    # input_tokens is all of the input. 18,000 of the 20,000 came from the cache
    usage = {"input_tokens": 20_000, "cache_read_tokens": 18_000, "output_tokens": 800}

    # 2,000 x $3 / 1,000,000 = $0.006
    # 18,000 x $0.30 / 1,000,000 = $0.0054
    # 800 x $15 / 1,000,000 = $0.012
    assert compute_cost(usage, PRICE) == 23_400


def test_nothing_used_costs_nothing():
    usage = {"input_tokens": 0, "cache_read_tokens": 0, "output_tokens": 0}

    assert compute_cost(usage, PRICE) == 0


def test_the_cost_is_a_whole_number():
    # For a computer 0.1 + 0.2 is not 0.3, so money is counted in whole numbers
    usage = {"input_tokens": 2_000, "cache_read_tokens": 0, "output_tokens": 800}

    assert type(compute_cost(usage, PRICE)) is int


def test_it_adds_everything_up_before_it_rounds():
    # 0.4 + 0.4 + 0.2 is one whole. Rounded one by one, all of it gets lost
    price = {"input": 400_000, "cache_read": 400_000, "output": 200_000}
    usage = {"input_tokens": 2, "cache_read_tokens": 1, "output_tokens": 1}

    assert compute_cost(usage, price) == 1
