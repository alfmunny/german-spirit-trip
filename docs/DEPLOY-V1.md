# 第一版上线：最简部署方案（12/24）

目标：一个能装在 iPad 主屏幕上的网页 App，**第一版就能问 AI**。只有一台小服务器，只用你自己的 Claude API key，不需要别的账号或 key。

> 这份是 `ARCHITECTURE.md` 和 `BUILD-PLAN.md` 的“今晚精简版”。和它们不一样的地方以这里为准：
> 网页和 API 放在**同一个网址**（Fly.io），不再分 GitHub Pages + API 两个地方。
> **声音（12/24 晚再改）**：第一版**只用设备自带的声音**（下载 Premium / Enhanced 的女声，家长页可以选），为了快速迭代。ElevenLabs（S3b 和第 7 节）是**以后可选**的，现在不做，也不需要它的 key。

> **这一轮不做（12/24 决定）**：iPhone 定位（BUILD-PLAN M2.8）和多设备同步（M4）。照片、录音和问答只存在这台 iPad 上，服务器只做备份；日记由 iPad 把当天内容随请求发给服务器生成。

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
| 听孩子说话 | iPad 自带的语音识别 / 键盘上的 🎤 听写 | Claude 的 key 不能把声音转成文字 |
| 念固定的内容 | **提前生成的 ElevenLabs 音频**，一句一个文件（第 7 节） | 声音自然；生成一次，路上不花钱，没网也能放 |
| 念 AI 的回答 | 服务器 `/api/tts` → ElevenLabs Flash（实时） | 每次回答都不一样，只能现做；没网或超额时用 iPad 自带声音 |
| 兜底 | iPad 自带的声音（Web Speech） | 任何一句没有音频文件时自动用它，App 不会卡住 |

## 3. 安全（网站在公网上）

1. **API key 只在服务器上**：用 `fly secrets set` 放进去。不要写进代码、不要提交到 GitHub（仓库是公开的），**也不要发到聊天里**。
2. **家庭密码**：打开 App 要先输一次家庭密码，服务器发一个令牌存在 iPad 上。所有 `/api/*` 都要带令牌，否则拒绝。密码不能跳过；输对一次后没网也能打开。同一个网络 10 分钟内输错 8 次（所有网络一共 60 次）就暂停。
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

### S3b · （以后可选，第一版跳过）AI 回答用 ElevenLabs 念

> `POST /api/tts {text, lang}`：用环境变量 `ELEVENLABS_API_KEY` 调 ElevenLabs（模型 `eleven_flash_v2_5`，`output_format=mp3_44100_64`，声音用 `public/audio/manifest.json` 里选好的那个），把 MP3 流式返回，同时按 `sha256(lang|text)` 缓存在 `/data/tts/`。只给登录的设备用，每天字数上限 `DAILY_TTS_CHARS`（建议 4000），超过就返回 429。前端 `src/story/speech.ts` 的顺序是：预先生成的音频 → `/api/tts`（只用于 AI 回答）→ iPad 自带声音。注意 `speak()` 已经保证同一时间只有一个声音：新的开始时旧的会立刻停，并返回 `false`。

### S4 · 照片和录音上传（约 40 分钟）

> `POST /api/photos`（multipart）：照片用 `sharp` 转成最长边 2000 的 JPEG + 400 的缩略图，存 `/data/photos/<id>.jpg`；录音原样存 `/data/audio/<id>.<ext>`。SQLite 的 `photos` 表只存 id、文件名、`kind`（photo / audio / drawing）、feature_id、时间。前端仍然先存 IndexedDB，有网时后台上传（简单的 outbox：失败就下次再试）。

**S4 也要能删除（用户 12/24）：** 每张照片、每段录音、每幅画、每个提问都能删。

> `DELETE /api/photos/:id`（照片、录音、画都走这一个）和 `DELETE /api/questions/:id`：删 SQLite 里的那一行，也删 `/data/` 下的文件和缩略图。
>
> 前端在 iPad 上删除时会发 `window` 事件 `besi:deleted`，`detail = { kind: 'photo'|'voice'|'drawing'|'question', id?, featureId?, key?, at, time? }`（见 `src/ui/confirmDelete.ts`）。sync 层收到后：
> - 已经上传的：把“删除”放进 outbox，有网时调用上面的 DELETE；没网时先记下来，有网了再删，删除也要能重试。
> - 还没上传的：直接从 outbox 里拿掉，不再上传。
>
> 问小扫面板（`src/ui/ask*`）和笔记列表里，每条提问也要有 🗑️，删之前先确认（可以直接用 `confirmDelete()`），回答和录音一起删。删掉的提问、照片不写进日记，也不放进旅行书导出。
> 删除线索照片**不会**收回已经拿到的星星和书页。

### S5 · 备份（约 20 分钟）

> `POST /api/admin/backup`（需要令牌）：用 better-sqlite3 的 `db.backup()` 写到 `/data/backups/YYYY-MM-DD.db`，只留最近 7 份。服务器启动后每天 03:00（Europe/Berlin）自动做一次。

之后再按 `BUILD-PLAN.md` 做：同步、日记、答题、ElevenLabs 好听的声音等。

## 5. 你手动做的事

1. **注册 Fly.io**（需要信用卡），装命令行：`brew install flyctl`，然后 `fly auth login`。
2. **准备 Claude API key**：在 [Claude Console](https://platform.claude.com/) 建一个新 key，最好专门给这个 App 用。建议在 Console 里给这个工作区也设一个每月花费上限，双保险。
3. **第一次部署**（在仓库根目录）：
   ```bash
   export FLY_APP=<你起的名字>                    # 就是网址 <名字>.fly.dev；公开仓库里不写名字，每个新终端窗口都要先设
   fly apps create "$FLY_APP"                    # 不用 fly launch：fly.toml 已经写好了
   fly volumes create data --region fra --size 1 --yes
   # 输入时不显示，也不会留在终端历史里：
   read -rs "KEY?Claude API key: "; echo; read -rs "PW?家庭密码（至少 8 位）: "; echo
   printf 'ANTHROPIC_API_KEY=%s\nFAMILY_PASSWORD=%s\nDAILY_AI_BUDGET_USD=2\n' "$KEY" "$PW" | fly secrets import --stage; unset KEY PW
   fly deploy --ha=false
   ```
   以后每次改完：`fly deploy`。看日志：`fly logs`。
4. **装到 iPad 上**：用 Safari 打开 `https://<名字>.fly.dev`，输入家庭密码，点分享 → “添加到主屏幕”。以后从主屏幕图标打开。**之后不要换网址**。
5. **iPad 设置**：
   - 设置 → 辅助功能 → 朗读内容 → 声音：下载“中文（普通话）”和“德语”的**高级 / 增强**声音。这是兜底用的：哪一句没有生成好的音频时，用它念。
   - 连着 Wi-Fi 打开家长页（长按播放按钮），点“⬇️ 下载全部声音”，路上没网也能听。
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

## 7. （以后可选）好听的声音：提前生成

> 第一版不做。代码已经准备好：没有音频文件时 App 自动用设备的声音，所以这一节什么时候做都行。

固定的内容（开篇、飞越德国、章节旁白、地点卡片、童话传说、人物、线索）一句生成一个 MP3，文件名是“语言 + 句子”的哈希。改了一句话，只会重新生成那一句。App 先放音频，没有就用 iPad 自带声音，所以**生成一部分也能用**。

1. 注册 [ElevenLabs](https://elevenlabs.io/pricing)，先选 **Starter** 套餐（6 美元/月，第一个月 1 美元，每月 75,000 积分），不够再升级到 Creator（22 美元/月，第一个月 11 美元，每月 275,000 积分）。旅行结束后可以取消。在设置里建一个 API key。
2. 在终端里（仓库根目录）：
   ```bash
   export ELEVENLABS_API_KEY=...                    # 只在终端里，别提交，别发到聊天里
   npm run tts -- --dry                             # 看有多少字
   npm run tts -- --voices                          # 列出可用的声音
   npm run tts -- --sample 声音1,声音2,声音3          # 每个声音念 3 句样本
   # 小扫是女孩子的声音：样本挑 2–3 个年轻女声（--voices 列表里看 gender / age / description）。
   # 歌德等人物以后可以用成年男声单独生成。
   npm run dev                                      # 打开 /german-spirit-trip/audio/samples/ 听，选一个
   npm run tts -- --zh 选好的声音 --de 选好的声音 --groups intro,tour,leg,cards   # 先生成最重要的
   npm run tts -- --zh 选好的声音 --de 选好的声音 --langs zh                     # 再把中文全部生成
   fly deploy                                       # 音频跟着部署上去
   ```
   以后改了文字，再跑一次同样的命令就只补新的句子；加 `--prune` 会删掉没用的旧文件。
3. 音频放在 `public/audio/`，**不进 Git**（仓库是公开的，而且文件大），`fly deploy` 会把它一起带上去。换电脑时重新生成即可。

**现在有多少字（12/24 统计）**：一共 1,519 句、约 65,000 字，其中中文约 18,400 字，德文约 46,700 字（德文字母多，所以字数大）。

| 部分 | 中文 | 德文 |
|---|---|---|
| 开篇 | 291 | 804 |
| 飞越德国 | 1,014 | 2,655 |
| 章节旁白 | 380 | 951 |
| 地点 / 州 / 河的卡片 | 2,961 | 8,226 |
| 童话 | 2,152 | 6,033 |
| 作品故事 | 1,984 | 5,160 |
| 传说 | 5,659 | 14,539 |
| 人物 | 2,202 | 4,069 |
| 寻宝线索 | 1,639 | 3,860 |
| 和朋友 | 124 | 404 |

**积分估算**（`eleven_multilingual_v2` 约 1 积分 / 字，Flash 约 0.5，以官网为准）：
- 先生成：全部中文（约 18,400）+ 德文的开篇、飞越德国、章节、卡片（约 12,600）≈ **31,000 积分**。
- AI 回答实时念（Flash）：每个回答约 80 个中文字 ≈ 40 积分；每天 50 个，12 天 ≈ **24,000 积分**。
- 以后还要写的作品长故事（浮士德等，每个 5–10 分钟）大约再加 25,000 字。
- 先生成的部分加上路上的回答约 55,000，**Starter（75,000 / 月）够用**。想把全部德文长故事也生成（固定内容共约 65,000，加回答约 89,000），就要 **Creator（275,000 / 月）**，或者下个月 Starter 的积分刷新后再补。按量价格：Multilingual v2 / v3 / v4 每 1,000 字 0.08 美元，Flash 0.04 美元。（来源：elevenlabs.io/pricing/api，2026-12 查看）

## 8. 每月大概多少钱

- Fly.io：一台小机器 + 1 GB 卷，每月几美元（以价格页为准）。
- Claude：按用量，有每天上限。按每天 2 美元上限，最多约 60 美元一个月；实际一般远少于这个。
- ElevenLabs（以后可选，第一版不需要）：Starter 一个月（第一个月 1 美元，之后 6 美元；全部德文也要就选 Creator，第一个月 11 美元），旅行完可以取消；已经生成的音频文件留着继续用。
