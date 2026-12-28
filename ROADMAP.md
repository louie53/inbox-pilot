# Inbox Pilot 路线

从 Mail-Agent 的"阶段 3 · Python 版"接过来。每一步大约一两次就能做完；做完打勾，并在 PROGRESS.md 记一行。顺序可以改，改了就直接改这个文件。
形态：先 Python 后端（终端跑通），之后加网页前端（以后可做成 PWA）；不做原生手机 app。
12-25 改主意：手机 app 也做，用 React Native（Expo），放在 `mobile/`。先只有页面和假数据，不影响下面的顺序。

- [x] 0. 项目骨架：uv + pytest + 假邮件
- [x] 1. 骨架：LangGraph 的 agent + search_emails 工具调用，先接假邮件跑通
  - [x] 1a. search_emails 纯函数（TDD，对照 TS 版 tools.ts）
  - [x] 1b. 用 LangGraph 搭最小图：模型节点 ⇄ 工具节点，终端问一句答一句
  - [x] 1c. 多轮对话（checkpointer 记住历史）
- [x] 2. Gmail OAuth + 读邮件（自己写）
- [x] 3. 邮件分类：每封邮件 → meetup / 订阅续费 / 打折 / 其他 + 关键字段；structured output + 代码校验 + 单元测试
- [x] 4. 分类评测：约 30 封真实邮件标注，测分类准确率
- [ ] 5. 提醒逐个加（基于分类结果）：meetup → 订阅续费 → 打折
  - [x] 5a. meetup 提醒：搜近 30 天的邮件 → 分类 → 列出还没开始的活动
  - 12-23 改顺序：meetup 提醒串起来跑通后，先做第 11 步网页前端，其他的往后排
- [ ] 6. create_calendar_event 工具：建之前先问你要不要参加；401 先 refresh 再试，429 退避重试
- [ ] 7. 定时任务 + 消息队列：处理消息丢失 / 重复消费 / 积压
- [ ] 8. 长期记忆：偏好存起来，每次带进上下文
- [ ] 9. 三种查询，模型看问题选走哪条
  - [ ] 9a. RAG 检索历史邮件（查原话）：BM25 + 向量 + 融合，跟 TS 版手写的 rrf / bm25 对照
  - [ ] 9b. 数据库（算数）：把第 3 步抽出的订阅字段存进 Postgres，用 SQL 求和
  - [ ] 9c. LLM Wiki（看汇总）：先做一页订阅汇总，每笔记上出处邮件 ID
  - 12-24 改顺序：第 11 步网页前端做完后，先做第 9 步，按 9a → 9b → 9c
- [ ] 10. 多模型：Qwen 优先，403 AllocationQuota.FreeTierOnly 降级 DeepSeek
- [ ] 11. 网页前端（FastAPI + 网页聊天界面）
  - [x] 11a. 页面先用假数据搭好（`web/`）
  - [x] 11b. `GET /api/home` 先能回答：今天的日期 + 空清单
  - [x] 11c. 清单里有东西：活动、续费、打折都要，带上邮件 id 和报名截止
  - [x] 11d. `POST /api/check`：拉新邮件、分类、把结果存下来，`GET /api/home` 读存好的
    - [x] 存成文件，再读出来（`store.py`，文件是 `data/saved.json`，不进 git）
    - [x] `GET /api/home` 读存好的
    - [x] 拉邮件，只分类没见过的，跟存好的合在一起
    - [x] `POST /api/check` 把上面几样串起来
    - [x] 带上几点查的、看了几封
  - [x] 11e. 网页接上这两个接口
  - [ ] 11f. `GET /api/emails/{id}`：整封邮件，再让模型多抠几点、短标题、关键信息的原句
  - [ ] 11g. `POST /api/ask`：聊天，带上用到了哪几封邮件
  - [ ] 11h. 看满 30 天：现在一次最多拉 100 封，只够看最近几天。让 Gmail 先用关键词筛一遍（活动、续费、打折），再问模型；已经存过的不用再下载
- [ ] 12. 手机 app（`mobile/`，React Native + Expo），跟网页用同一个后端
  - [x] 12a. 页面先全搭好，用假数据：登录、晨报、日历、订阅、对话、设置、手机通知
  - [ ] 12b. 接第 11 步的 FastAPI。要哪些接口，都写在 `web/src/api.ts` 每个函数上面的 "Later:" 里
  - [ ] 12c. 打包成自己的 app（Expo Go 只能用来试）：通知用自己的名字和图标，晨报由后端推送，iPhone 上也试
