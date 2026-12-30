from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain_core.messages import AIMessage

from inbox_pilot.cost import compute_cost
from inbox_pilot.events import read_events
from inbox_pilot.llm import UsageLogger


def make_answer(input_tokens, output_tokens, cache_read=None, tool_calls=()):
    """What the model says, and how many tokens it took. The real one sends the same"""
    return AIMessage(
        "50% off at the supermarket",
        tool_calls=list(tool_calls),
        response_metadata={"model_name": "qwen-test"},
        usage_metadata={
            "input_tokens": input_tokens,
            "output_tokens": output_tokens,
            "total_tokens": input_tokens + output_tokens,
            "input_token_details": {} if cache_read is None else {"cache_read": cache_read},
        },
    )


def ask(path, *answers):
    """Asks a made-up model once for every answer, while a UsageLogger listens (no internet)"""
    logger = UsageLogger(path, "r_1")
    logger.raise_error = True  # Show a mistake here. In the real app it is only a warning
    llm = GenericFakeChatModel(messages=iter(answers), callbacks=[logger])
    for _ in answers:
        llm.invoke("Subject: Winter sale")
    return read_events(path)


def test_every_answer_is_one_event(tmp_path):
    events = ask(tmp_path / "events.jsonl", make_answer(900, 40), make_answer(700, 30))

    assert [event["name"] for event in events] == ["llm_call", "llm_call"]
    assert [event["input_tokens"] for event in events] == [900, 700]
    assert [event["output_tokens"] for event in events] == [40, 30]


def test_an_event_says_which_request_and_which_model(tmp_path):
    [event] = ask(tmp_path / "events.jsonl", make_answer(900, 40))

    assert event["request_id"] == "r_1"  # one check asks many times, this ties them together
    assert event["model"] == "qwen-test"  # another model has another price


def test_an_event_says_how_much_came_from_the_cache(tmp_path):
    # When nothing came from the cache, the model leaves cache_read out
    events = ask(tmp_path / "events.jsonl", make_answer(900, 40, cache_read=512), make_answer(900, 40))

    assert [event["cache_read_tokens"] for event in events] == [512, 0]


def test_an_event_says_which_tools_the_model_asks_for(tmp_path):
    # This is how you see whether it searched, or read whole emails. When it answers, it asks for no tool
    read_two = [{"name": "read_email_tool", "args": {"email_id": email_id}, "id": email_id} for email_id in ["mail_1", "mail_2"]]
    search = [{"name": "search_emails_tool", "args": {"query": "dentist"}, "id": "call_3"}]

    events = ask(
        tmp_path / "events.jsonl",
        make_answer(900, 40, tool_calls=search),
        make_answer(1_200, 80, tool_calls=read_two),
        make_answer(2_000, 90),
    )

    assert [event["tools"] for event in events] == [["search_emails_tool"], ["read_email_tool", "read_email_tool"], []]
    # What it searches for says something about you, so only the names go into the log
    assert "dentist" not in str(events) and "mail_1" not in str(events)


def test_compute_cost_can_read_an_event(tmp_path):
    price = {"input": 3_000_000, "cache_read": 300_000, "output": 15_000_000}

    [event] = ask(tmp_path / "events.jsonl", make_answer(20_000, 800, cache_read=18_000))

    assert compute_cost(event, price) == 23_400


def test_no_text_of_an_email_ends_up_in_the_file(tmp_path):
    # Questions and answers are about real emails. Only names and numbers go into the log
    [event] = ask(tmp_path / "events.jsonl", make_answer(900, 40))

    assert "Winter sale" not in str(event)
    assert "supermarket" not in str(event)
