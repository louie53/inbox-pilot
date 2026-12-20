from inbox_pilot.tools import search_emails_tool


def test_tool_loads_emails_by_itself():
    result = search_emails_tool.invoke({"query": "urbanthreads"})
    assert [e["id"] for e in result] == ["e01", "e06"]
