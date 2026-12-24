# inbox-pilot

个人邮件助手 agent（Python / LangGraph 版）：读我自己的邮件，提醒 meetup、开源活动、订阅续费、超市打折等。
TypeScript 版在 louie53/Mail-Agent（已定格为作品，只修 bug）；这里是它的 Python 重做，之后在这里继续加功能。
现在用 `data/emails.json` 里的假邮件，还没接真 Gmail、没有前端（之后做网页，Python 后端先行）。

## 这是学习项目
- 我在跟"每日 AI 编程小课"学 AI 应用开发，每学一个主题就往这个项目里加一点。目标是面试时能讲清楚每一行代码。
- 默认让我自己先写：先给思路、步骤和要写的测试；我卡住或明确要求时再给代码。给了代码要解释为什么这样写、有什么 trade-off。
- 新功能用 TDD：先写失败的测试（pytest，放 `tests/test_*.py`），再实现。
- 只改和当前任务相关的文件，不顺手重构；不许为了让测试通过去改测试，测试过不了就告诉我原因。
- 功能顺序在 `ROADMAP.md`（按小步拆，做完打勾）。
- 我用中文，回复用中文。

## 命令（用 uv 管理环境）
- `uv sync`：装依赖
- `uv run pytest`：跑测试
- `uv run python -m inbox_pilot`：运行（之后加入口）

## 约定
- API key 只放 `.env`（已在 `.gitignore`），不要写进代码、测试或日志。
- 只有 `src/inbox_pilot/llm.py`（之后建）接触模型 SDK，换模型只改它。
- 新功能先开分支（如 `feat/xxx`）再提 PR，CI 全绿才合进 `main`；推送、开 PR、合并之前先问我。
- 收尾：每做完一段，在 `PROGRESS.md` 末尾追加一行（日期 — 做了什么 — 下一步或遗留问题），然后提醒我 commit 并 push。
