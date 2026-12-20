import os
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI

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
