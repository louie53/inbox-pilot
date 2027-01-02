# Inbox Pilot

个人邮件助手 agent：读自己的邮件，提醒 meetup / 开源活动、订阅续费、超市打折。 Python + LangGraph 版；TypeScript
版见 [louie53/Mail-Agent](https://github.com/louie53/Mail-Agent)。

## 跑起来

```bash
uv sync
cp .env.example .env   # 填上千问的 DASHSCOPE_API_KEY，和自己生成的 API_KEY
```

| 做什么                           | 命令                                              |
|----------------------------------|---------------------------------------------------|
| 跑测试                           | `uv run pytest`                                   |
| 聊天（假邮件）                   | `TODAY=2026-12-06 uv run python -m inbox_pilot`   |
| 聊天（真 Gmail，只读）           | `EMAIL_SOURCE=gmail uv run python -m inbox_pilot` |
| 看接下来的活动（真 Gmail，只读） | `uv run python -m inbox_pilot.remind`             |
| 跑分类评测                       | `uv run python -m inbox_pilot.evaluate`           |
| 跑搜索评测（新旧搜法对比）       | `uv run python -m inbox_pilot.evaluate_search`    |
| 看每次检查、每句聊天花了多少钱   | `uv run python -m inbox_pilot.cost`               |

假邮件都是 2026 年 11、12 月的，所以「今天」也设成那时候，不然问「这周有什么打折」什么都找不到。

### 网页和手机 app

每样单独开一个终端：

| 开什么                 | 命令                                    | 然后                                      |
|------------------------|-----------------------------------------|-------------------------------------------|
| 后端（真 Gmail，只读） | `uv run uvicorn inbox_pilot.api:app`    | 先开着，网页要用它                        |
| 网页                   | `cd web && npm install && npm run dev`  | 打开 http://localhost:5173                |
| 手机 app（先是假数据） | `cd mobile && npm install && npm start` | 手机装 Expo Go 扫二维码，要在同一个 Wi-Fi |

手机上换成真邮件：

1. 后端改用 `uv run uvicorn inbox_pilot.api:app --host 0.0.0.0` 开，手机才连得到它。
2. `npm start` 开着，另开一个终端，在 `mobile/` 里运行 `npm run connect`，再用 Expo Go 扫它显示的码。手机会存下密钥，扫一次就行。

只在家里的 Wi-Fi 用：现在是 HTTP，没有加密。网页别加 `--host`，它会替所有人带上密钥。

看接口：后端开着的时候，打开 http://localhost:8000/docs 。点「Try it out」能直接试，`x-api-key` 那格填 `.env` 里的 `API_KEY`。

改代码：后端的命令后面加 `--reload`，存盘就自动重启，不加就要自己重开。网页和手机改完，分别在 `web/` 里跑 `npm run build`、在 `mobile/` 里跑 `npm run check` 查一遍，CI 只跑 Python 的测试。

真 Gmail 要先把 Google OAuth 的 `credentials.json` 放到项目根目录，第一次运行会弹浏览器授权。应用还在 Testing 状态时，授权 [7 天就过期](https://developers.google.com/identity/protocols/oauth2)：报 `RefreshError` 就删掉 `token.json`，再跑一次，重新授权。

## 分类评测

30 封真实邮件，千问答对 28 封（93.3%）。标准答案由 AI 先标，拿不准的我再确认。

- 邮件是按类别挑的，不是随机抽的，订阅类只有 1 封，所以分数不代表整个邮箱。
- 邮件和答案含隐私，只留在本机（`data/eval_*.json`），不在仓库里。

## 计划

见 [ROADMAP.md](ROADMAP.md)，进度见 [PROGRESS.md](PROGRESS.md)。
