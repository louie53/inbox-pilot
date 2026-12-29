# Inbox Pilot

个人邮件助手 agent：读自己的邮件，提醒 meetup / 开源活动、订阅续费、超市打折。
Python + LangGraph 版；TypeScript 版见 [louie53/Mail-Agent](https://github.com/louie53/Mail-Agent)。

## 跑起来
```bash
uv sync
cp .env.example .env   # 填上千问的 DASHSCOPE_API_KEY，和自己生成的 API_KEY
```

| 做什么 | 命令 |
|---|---|
| 跑测试 | `uv run pytest` |
| 聊天（假邮件） | `uv run python -m inbox_pilot` |
| 聊天（真 Gmail，只读） | `EMAIL_SOURCE=gmail uv run python -m inbox_pilot` |
| 看接下来的活动（真 Gmail，只读） | `uv run python -m inbox_pilot.remind` |
| 跑分类评测 | `uv run python -m inbox_pilot.evaluate` |

### 网页和手机 app
每样单独开一个终端：

| 开什么 | 命令 | 然后 |
|---|---|---|
| 后端（真 Gmail，只读） | `uv run uvicorn inbox_pilot.api:app` | 先开着，网页要用它 |
| 网页 | `cd web && npm install && npm run dev` | 打开 http://localhost:5173 |
| 手机 app（还是假数据，不用开后端） | `cd mobile && npm install && npm start` | 手机装 Expo Go 扫二维码，要在同一个 Wi-Fi |

看接口：后端开着的时候，打开 http://localhost:8000/docs 。点「Try it out」能直接试，`x-api-key` 那格填 `.env` 里的 `API_KEY`。

真 Gmail 要先把 Google OAuth 的 `credentials.json` 放到项目根目录，第一次运行会弹浏览器授权。

## 分类评测
30 封真实邮件，千问答对 28 封（93.3%）。标准答案由 AI 先标，拿不准的我再确认。

- 邮件是按类别挑的，不是随机抽的，订阅类只有 1 封，所以分数不代表整个邮箱。
- 邮件和答案含隐私，只留在本机（`data/eval_*.json`），不在仓库里。

## 计划
见 [ROADMAP.md](ROADMAP.md)，进度见 [PROGRESS.md](PROGRESS.md)。
