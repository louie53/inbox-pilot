# 进度记录

每次做完一段追加一行：日期 — 做了什么 — 下一步或遗留问题。

- 2026-12-19 — 新建仓库，搭 Python 骨架（uv、pytest、假邮件 data/emails.json 从 Mail-Agent 复制）— 下一步：ROADMAP 第 1 步，先 TDD 写 search_emails 纯函数
- 2026-12-19 — 第 1a 步开头：Claude 写好 search_emails 的 9 个测试和空函数（src/inbox_pilot/tools.py，现在 9 红 1 绿）— 下一步：自己实现 search_emails，全绿后做 1b（LangGraph 最小图）
- 2026-12-19 — 第 1a 步完成：实现 search_emails（关键词任一命中 + 日期两头含当天 + 按 date 倒序 + limit 下限 10、封顶 20），10 个测试全绿；日期筛选拆循环那段卡住时 Claude 给了代码并逐行讲过 — 下一步：1b，用 LangGraph 搭最小图；遗留：邮件 date 带时区时切 [:10] 会算错日期，第 2 步接 Gmail 时改用 datetime.fromisoformat + astimezone
- 2026-12-20 — 第 1b 步完成：@tool 包装 search_emails_tool（Claude 写）；llm.py 用 ChatOpenAI 连千问，key / 专属接口地址 / 模型名都从 .env 读（自己写）；graph.py 的 route_after_model 和 build_graph（自己写，模型从参数传入，测试用假模型 GenericFakeChatModel 走完整一圈）；__main__.py 终端入口 + bind_tools + 系统提示带今天日期（Claude 写）；15 个测试全绿，真千问问"urbanthreads 给我发了什么"能调工具并正确回答 — 下一步：1c 多轮对话（checkpointer）；遗留：__main__ 没写单元测试，只靠真跑验证；对照 TS 版还差"搜不到时给模型的提示"和每个参数的单独说明；想把 build_graph 删掉默写一遍练手
- 2026-12-20 — 第 1c 步完成，第 1 步整体打勾：build_graph 多收 checkpointer 参数（默认 None，旧测试不用改），compile 时传进去（自己写，之前先半开卷默写了一遍 build_graph）；__main__ 用 InMemorySaver + 固定 thread_id "terminal"，每次只发新问题，系统提示只在第一轮发，用 seen 只打印这一轮新增的工具调用（自己写，Claude 给步骤）；补了 test_main 和"同一对话记得上一轮、换对话不串"的测试（Claude 写）；17 个测试全绿，真千问先问 urbanthreads、再问"第一封的活动什么时候结束"能接上 — 下一步：第 2 步 Gmail OAuth + 读邮件；遗留：InMemorySaver 程序一关就丢，thread_id 写死，以后换数据库存档要给每段对话生成唯一编号（uuid）；历史整段发给模型，越聊 token 越多，以后要截断或摘要；对照 TS 版还差"搜不到时给模型的提示"
