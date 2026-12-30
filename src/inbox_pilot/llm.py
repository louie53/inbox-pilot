import os
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.callbacks import BaseCallbackHandler
from inbox_pilot.events import log_event

load_dotenv()


def get_llm() -> ChatOpenAI:
    api_key = os.environ["DASHSCOPE_API_KEY"]
    base_url = os.environ["DASHSCOPE_BASE_URL"]
    model = os.environ["QWEN_MODEL"]
    return ChatOpenAI(
        api_key=api_key,
        base_url=base_url,
        model=model,
    )


class UsageLogger(BaseCallbackHandler):
    def __init__(self, path, request_id):
        self.path = path
        self.request_id = request_id

    def on_llm_end(self, response, **kwargs):
        message = response.generations[0][0].message
        usage = message.usage_metadata
        log_event(
            self.path, "llm_call", self.request_id,
            model=message.response_metadata["model_name"],
            input_tokens=usage["input_tokens"],
            cache_read_tokens=usage["input_token_details"].get("cache_read", 0),
            output_tokens=usage["output_tokens"],
            tools=[call["name"] for call in message.tool_calls]
        )
