# 第一版上线：最简部署方案（12/24）

目标：一个能装在 iPad 主屏幕上的网页 App，**第一版就能问 AI**。只有一台小服务器，只用你自己的 Claude API key，不需要别的账号或 key。

> 这份是 `ARCHITECTURE.md` 和 `BUILD-PLAN.md` 的“今晚精简版”。和它们不一样的地方以这里为准：
> 网页和 API 放在**同一个网址**（Fly.io），不再分 GitHub Pages + API 两个地方；语音第一版用 iPad 自带的，ElevenLabs 以后再加。

---

## 1. 长什么样

```
iPad（主屏幕上的网页 App）
   │  https://<你的名字>.fly.dev    ← 网页、API 同一个网址
   ▼
Fly.io 上的一台小机器（法兰克福 fra）
   ├─ Fastify（TypeScript）
   │    ├─ /            → 网页（vite build 出来的 dist/）
   │    ├─ /api/login   → 家庭密码 → 令牌
   │    ├─ /api/ask     → Claude 回答（key 只在这里）
   │    ├─ /api/photos  → 照片、录音上传
   │    └─ /api/sync    → 本地数据同步（第二步再做）
   └─ /data（持久卷，1 GB）
        ├─ app.db        SQLite（server/db/schema.sql）
        ├─ photos/       照片文件
        ├─ audio/        孩子的录音
        └─ backups/      每天的数据库备份
```

- **照片和录音是文件**，SQLite 只记文件名、地点、时间这些（按你说的）。
- **同一个网址**的好处：不用处理跨域；iPad 的本地数据（IndexedDB）跟着这个网址走，以后别再换网址，否则 iPad 上的本地数据会“看不见”。
- **离线照样能玩**：地图、故事、行程、拍照都先存在 iPad 本地，有网时再传上去。只有“问 AI”需要网。

## 2. 为什么这样选

| 问题 | 选择 | 原因 |
|---|---|---|
| 后端放哪 | **Fly.io**，一台 shared-cpu-1x 小机器 + 1 GB 卷 | 一条命令部署，自动 HTTPS，法兰克福离我们近；SQLite 和照片都在卷上。费用每月几美元，以 [Fly.io 价格页](https://fly.io/docs/about/pricing/) 为准 |
| 后端语言 | TypeScript + Fastify + better-sqlite3 + zod | 和前端同一种语言，Claude Code 写起来最顺 |
| AI | Claude API，模型 `claude-opus-5-6` | 你已有 key。问答用 `effort: "low"`，快又便宜 |
| 听孩子说话 | iPad 自带的语音识别 / 键盘上的 🎤 听写 | Claude 的 key 不能把声音转成文字；第一版不加第二个 key |
| 念给孩子听 | iPad 自带的声音（Web Speech） | 免费、离线也能用；先在 iPad 里下载“高级”中文和德文声音（见第 5 步） |

## 3. 安全（网站在公网上）

1. **API key 只在服务器上**：用 `fly secrets set` 放进去。不要写进代码、不要提交到 GitHub（仓库是公开的），**也不要发到聊天里**。
2. **家庭密码**：打开 App 要先输一次家庭密码，服务器发一个令牌存在 iPad 上。所有 `/api/*` 都要带令牌，否则拒绝。
3. **每天的 AI 花费上限**：服务器把每次调用的 token 记进 SQLite，按价格算钱，超过 `DAILY_AI_BUDGET_USD`（建议 2 美元）当天就不再调 Claude，小扫说“今天问了好多问题啦，明天再问吧”。
   - 价格按 [Claude 价格](https://platform.claude.com/docs/en/about-claude/pricing)：Opus 5.6 输入 $4 / 百万 token，输出 $20 / 百万 token。一个问题大约 1,500 输入 + 300 输出 token，约 1 美分，2 美元大约能问 150 个问题。
4. **限速**：每个令牌每分钟最多 10 个问题（防止孩子狂按）。
5. 孩子的照片、录音、数据库都只在 `/data`，`.gitignore` 里排除 `data/`、`.env`。

## 4. 你在终端里让 Claude Code 做的事（按顺序）

每一步做完都能用，做完一步就可以 `fly deploy` 一次。

### S1 · 服务器骨架 + 网页 + 家庭密码（约 40 分钟）

> 在 `server/` 建 Fastify + TypeScript 项目（`better-sqlite3`、`zod`、`@fastify/static`、`@fastify/multipart`、`@anthropic-ai/sdk`）。启动时打开 `${DATA_DIR}/app.db`，执行 `server/db/schema.sql`，开 WAL。用 `@fastify/static` 提供根目录的 `dist/`（`BASE_PATH=/ vite build` 的结果），其他路径回退到 `index.html`。`POST /api/login {password}` 和环境变量 `FAMILY_PASSWORD` 比较（定时比较），成功就发一个随机令牌（只存 sha256 到 `devices` 表）；所有 `/api/*`（除了 login 和 health）要 `Authorization: Bearer`。`GET /api/health` 返回 ok。写 `Dockerfile`（先 build 前端再 build 服务器，最终镜像 node:22-slim）和 `fly.toml`（`primary_region = "fra"`，卷挂在 `/data`，`DATA_DIR=/data`，`min_machines_running = 1`，`auto_stop_machines = "off"`）。前端加一个只出现一次的家庭密码页，令牌存在 IndexedDB。vitest 测试 login 和 401。

### S2 · 问 AI（约 1 小时，最重要）

> `POST /api/ask {question, context}`：context 是孩子点的东西（feature id、名称、类型、当前章节、旁白句子、孩子年龄、最近 5 个问题）。用 `@anthropic-ai/sdk`：模型 `claude-opus-5-6`，`output_config: { effort: "low" }`，`betas: ["server-side-fallback-2026-07-01"]`，`fallbacks: "default"`，`max_tokens: 800`，流式（`client.beta.messages.stream`，用 SSE 传给前端）。系统提示固定不变（放在最前面，加 `cache_control` 省钱）：面向 6 岁和 2 岁孩子，短句，温暖，不讲可怕的东西，不知道就说不知道，先中文后德文，输出 JSON `{zh, de}`。处理 `stop_reason === "refusal"`（小扫说“这个问题我们问问爸爸妈妈吧”）。每次调用后把 `usage` 的 token 和算出来的美元写进表 `ai_usage`（schema 里已有）；当天（Europe/Berlin）超过 `DAILY_AI_BUDGET_USD` 就直接返回友好提示，不调 Claude。每个令牌每分钟最多 10 次。问答写进 `qa` 表，前端也存一份本地，自动出现在笔记里。没网时存成“等小扫回来回答”，有网再问。

### S3 · “问问小扫”面板 + 说话提问（约 1 小时）

> 新建 `src/ui/ask.ts`：地图上任何东西、卡片上任何一句话，长按或点 🎤 都能打开面板。按钮：🔊 怎么读、❓ 这是什么、📜 故事、🇩🇪 德语怎么说、🎤 我自己问。“我自己问”按这个顺序：
> 1. 如果有 `webkitSpeechRecognition`，按住说话、松开识别（`lang` 跟随中文/德文开关）。启动时先测试它能不能用。
> 2. 不能用时（在主屏幕 App 模式下可能不能用，见下面“要先在 iPad 上试”），显示一个大输入框并自动弹出键盘，提示“点键盘上的 🎤 说话”（iPad 键盘听写在任何输入框都能用）。
> 3. 不管哪种方式，都用 `MediaRecorder` 同时录下孩子的原声，存进本地和 `/api/photos`（类型 audio），放进日记。
>
> 回答一边流式显示，一边用 iPad 自带声音读出来（按句子切开读）。删掉卡片上原来的“写下一个问题”打字框；打字只给家长（小的 ⌨️）。

### S4 · 照片和录音上传（约 40 分钟）

> `POST /api/photos`（multipart）：照片用 `sharp` 转成最长边 2000 的 JPEG + 400 的缩略图，存 `/data/photos/<id>.jpg`；录音原样存 `/data/audio/<id>.<ext>`。SQLite 的 `photos` 表只存 id、文件名、`kind`（photo / audio / drawing）、feature_id、时间。前端仍然先存 IndexedDB，有网时后台上传（简单的 outbox：失败就下次再试）。

### S5 · 备份（约 20 分钟）

> `POST /api/admin/backup`（需要令牌）：用 better-sqlite3 的 `db.backup()` 写到 `/data/backups/YYYY-MM-DD.db`，只留最近 7 份。服务器启动后每天 03:00（Europe/Berlin）自动做一次。

之后再按 `BUILD-PLAN.md` 做：同步、日记、答题、ElevenLabs 好听的声音等。

## 5. 你手动做的事

1. **注册 Fly.io**（需要信用卡），装命令行：`brew install flyctl`，然后 `fly auth login`。
2. **准备 Claude API key**：在 [Claude Console](https://platform.claude.com/) 建一个新 key，最好专门给这个 App 用。建议在 Console 里给这个工作区也设一个每月花费上限，双保险。
3. **第一次部署**（在仓库根目录）：
   ```bash
   fly launch --no-deploy --region fra          # 选一个 app 名字，它就是网址 <名字>.fly.dev
   fly volumes create data --region fra --size 1
   fly secrets set ANTHROPIC_API_KEY=...  FAMILY_PASSWORD=...  DAILY_AI_BUDGET_USD=2
   fly deploy
   ```
   以后每次改完：`fly deploy`。看日志：`fly logs`。
4. **装到 iPad 上**：用 Safari 打开 `https://<名字>.fly.dev`，输入家庭密码，点分享 → “添加到主屏幕”。以后从主屏幕图标打开。**之后不要换网址**。
5. **iPad 设置**：
   - 设置 → 辅助功能 → 朗读内容 → 声音：下载“中文（普通话）”和“德语”的**高级 / 增强**声音，念得会自然很多，而且离线也能用。
   - 设置 → 通用 → 键盘：打开“启用听写”（键盘上的 🎤 才会出现）。
   - 第一次说话、拍照时，允许麦克风和相机。
6. **备份到自己电脑**（出发前一次，路上每隔几天一次）：
   ```bash
   fly ssh sftp get /data/backups/$(date +%F).db ./backup-$(date +%F).db
   ```
   照片也想拷下来时：`fly ssh console` 进去打包 `/data/photos` 再 `sftp get`。

## 6. 要先在 iPad 上试的事

- **主屏幕 App 里能不能直接说话识别**：iPad 的 Safari 支持 `webkitSpeechRecognition`，但有报告说在“添加到主屏幕”的 App 模式下会报错或不可用（见 [Apple 开发者论坛](https://developer.apple.com/forums/thread/748048)、[WebKit bug 225298](https://bugs.webkit.org/show_bug.cgi?id=225298)、[What PWA Can Do Today](https://whatpwacando.today/speech-recognition)），而且要开着 Siri。S3 的做法是两种都支持：能用就直接说，不能用就自动换成键盘听写，孩子都只要按 🎤 说话。部署后第一件事：在主屏幕 App 里试一次，再在 Safari 里试一次。
- **念的声音**：下载了高级声音后，在 App 里点“朗读”听一下中文和德文。

## 7. 每月大概多少钱

- Fly.io：一台小机器 + 1 GB 卷，每月几美元（以价格页为准）。
- Claude：按用量，有每天上限。按每天 2 美元上限，最多约 60 美元一个月；实际一般远少于这个。
