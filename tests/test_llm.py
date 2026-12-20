from inbox_pilot.llm import get_llm


def test_get_llm_reads_config_from_env(monkeypatch):
    # 用假的 key / 地址 / 模型名：不碰真 key，也不联网
    monkeypatch.setenv("DASHSCOPE_API_KEY", "fake-key")
    monkeypatch.setenv("DASHSCOPE_BASE_URL", "https://example.test/compatible-mode/v1")
    monkeypatch.setenv("QWEN_MODEL", "qwen-test")

    llm = get_llm()

    assert llm.model_name == "qwen-test"
    assert llm.openai_api_base == "https://example.test/compatible-mode/v1"
