# 进度记录

每次做完一段追加一行：日期 — 做了什么 — 下一步或遗留问题。

- 2026-12-19 — 新建仓库，搭 Python 骨架（uv、pytest、假邮件 data/emails.json 从 Mail-Agent 复制）— 下一步：ROADMAP 第 1 步，先 TDD 写 search_emails 纯函数
- 2026-12-19 — 第 1a 步开头：Claude 写好 search_emails 的 9 个测试和空函数（src/inbox_pilot/tools.py，现在 9 红 1 绿）— 下一步：自己实现 search_emails，全绿后做 1b（LangGraph 最小图）
- 2026-12-19 — 第 1a 步完成：实现 search_emails（关键词任一命中 + 日期两头含当天 + 按 date 倒序 + limit 下限 10、封顶 20），10 个测试全绿；日期筛选拆循环那段卡住时 Claude 给了代码并逐行讲过 — 下一步：1b，用 LangGraph 搭最小图；遗留：邮件 date 带时区时切 [:10] 会算错日期，第 2 步接 Gmail 时改用 datetime.fromisoformat + astimezone
