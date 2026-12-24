# 开发顺序 · Build plan

> 给 Claude Code 用：一次做一个里程碑，做完跑检查、提交，再开始下一个。架构见 [ARCHITECTURE.md](ARCHITECTURE.md)。
> 顺序原则：**先保证 12/24 出发时孩子在 iPad 上能玩、能离线**，再加服务器、AI、声音；每一步结束时 APP 都是能用的。

> **12/24 更新：今晚先按 [DEPLOY-V1.md](DEPLOY-V1.md) 做**（网页和 API 同一个 Fly.io 网址，第一版就能问 AI，语音先用 iPad 自带的）。下面的 M0–M3 以它为准。

## 进度和分工（12/24 凌晨更新）

两边同时做（细节见 CLAUDE.md 的 “Parallel work”）。**终端** = Yuanchen 在 Mac 上用 Claude Code，在自己的分支上；**线程** = 项目里的 Claude，在 `claude/project-thread-chxzxz` 上。

终端的顺序：现在 S1–S3（能问 AI，部署，在 iPad 上试）→ 白天出发前 S4–S5 → 日记和导出。今晚试玩必须能用：开篇、慕尼黑试玩夜、第①章。

| 里程碑 | 状态 | 谁做 |
| --- | --- | --- |
| DEPLOY-V1 S1–S5（服务器、问 AI、问问小扫面板、上传、备份） | 进行中 | 终端 |
| M0 合并 PR 1、iPad 加到主屏幕 | 等 S1–S3 部署后 | Yuanchen 手动 |
| M2.5 旅行计划页 | ✅ 已有（按天、每日任务、和朋友、家长放行） | — |
| M2.5 收集册 + 成就（含“我听过的故事”） | ✅ 已有（src/ui/collection.ts，18 个成就） | 线程 |
| M2.6 线索卡、家长放行、书页 | ✅ 已有（前端，家长放行） | — |
| M2.6 AI 认照片 `/api/quest/check` | **这一轮不做**（12/24 决定）：改成家长看照片，点“找到了 / 再找找”（✅ 已做，离线可用） | — |
| M2.7 人物卡 | ✅ 已有；8 位人物都有分章的一生，作品都有完整故事 | 线程 |
| M2.8 iPhone 定位 | **这一轮不做**（12/24 决定），以后再加 | — |
| M3 生成的好声音 | **以后再做**（第一版用设备声音；脚本已在 `scripts/tts/`） | — |
| M4 多设备同步 | **这一轮不做**（12/24 决定）：数据只在这台 iPad 上，服务器有备份 | — |
| M5 第②–⑤章路线、旁白、87 道题答题 | ✅ 已有（7 段路 + 尾声，src/ui/quiz.ts） | 线程 |
| M6 每日日记 + 网页版旅行本 | 未做；模板和样例已在 docs/diary-template/，iPad 把当天内容随请求发给服务器 | 终端（S5 之后） |
| 已经做好的额外部分 | ✅ 开篇动画、飞越德国、河流流向和树叶船、童话传说 15 个、家长页（回退、重播、选声音） | — |

## 今晚能做到哪里

一个晚上现实的目标是 M0 到 M3：iPad 上装好能离线玩的版本，服务器和数据库上线，“问问小扫”能用 AI 回答并念出来。M4 之后可以在路上朋友家的晚上继续做，每做完一个就部署一次。

| 里程碑 | 内容 | 估时 | 出发前必须 |
| --- | --- | --- | --- |
| M0 | 合并 PR 1，开 GitHub Pages，iPad 加到主屏幕 | 15 分钟 | 是 |
| M1 | 服务器骨架 + SQLite + 登录 + 部署到 Fly.io | 1 小时 | 是 |
| M2 | “问问小扫”面板 + `/api/ask`（Claude）+ 问答存笔记 | 1.5 小时 | 是 |
| M2.7 | 人物卡：歌德、席勒、古腾堡、格林兄弟、莱辛等，生平 + 儿童版作品 + 问问他 | 1 小时 | 尽量 |
| M2.8 | 车在哪：iPhone 定位器页 → 服务器 → iPad 上小扫跟着走 | 1 小时 | 尽量 |
| M3 | 自然语音：`/api/tts`、`/api/stt`、按住说话、旁白改用 ElevenLabs | 1.5 小时 | 尽量 |
| M4 | 本地数据层 + 同步（outbox、push/pull）+ 照片上传 | 2 小时 | 否，路上做 |
| M2.5 | 旅行计划页（按天点亮星星）+ 收集册 + 成就 | 1.5 小时 | 尽量 |
| M2.6 | 拍照寻宝：线索卡、拍照、AI 认地点、家长放行、书页飞回 | 1.5 小时 | 尽量（第一页在 12/25；没 AI 时先用家长放行） |
| M5 | 第②–⑤章路线和旁白 + 87 道题的答题流程 + 主题页 | 2–3 小时 | 否，可以每天做下一章 |
| M6 | 每日日记（AI 生成）+ 日记页 + 导出 | 1.5 小时 | 否 |
| M7 | 离线语音包、州徽真图、设置页、打磨 | 随时 | 否 |
| 以后 | Capacitor iOS App（iPhone 后台定位）、内容编辑页 | — | 否 |

## M0 · 让 iPad 先能玩（手动）

1. 合并 [PR 1](https://github.com/alfmunny/german-spirit-trip/pull/1)。
2. GitHub 仓库 Settings → Pages → Source 选 **GitHub Actions**，等 Actions 跑完。
3. iPad Safari 打开 `https://alfmunny.github.io/german-spirit-trip/` → 分享 → 添加到主屏幕。从主屏幕打开一次（缓存离线文件）。

## M1 · 服务器 + SQLite + 登录

给 Claude Code 的提示：

> 按 docs/ARCHITECTURE.md 第 3、5、9、10 节，在 `server/` 建一个 Fastify + TypeScript 服务（Node 22）。用 better-sqlite3 打开 `${DATA_DIR}/app.db`，启动时执行 `server/db/schema.sql`。实现 `POST /api/auth/pair`（校验 `FAMILY_PASSCODE`，返回随机 token，只存 sha256）、Bearer 认证中间件、`GET /api/health`。CORS 只允许 `https://alfmunny.github.io` 和 `http://localhost:5173`。加 vitest 测试：配对成功/失败、未登录访问被拒。写 Dockerfile 和 fly.toml（卷挂 `/data`，区域 fra）。

验收：`npm --prefix server test` 通过；`fly deploy` 后 `GET /api/health` 返回 ok。

需要你做：`fly launch`、`fly volumes create data --size 3 --region fra`、`fly secrets set FAMILY_PASSCODE=... ANTHROPIC_API_KEY=...`。**密钥只用 `fly secrets set` 设置，不写进任何文件、不发到聊天里。**

## M2 · 问问小扫（AI 核心）

> 按 ARCHITECTURE.md 第 1.5 和 8 节：前端新建 `src/ui/ask.ts`，地图上任何要素、卡片标题、字幕里的地名、题目和选项被点击时打开“问问小扫”面板（大图标按钮：🔊 怎么读、❓ 这是什么、📜 故事历史、🇩🇪 德语意思、🎤 我自己问；先做文字输入，M3 再换成语音）。点击时收集上下文（feature_id、名称、类型、当前章节和旁白句、孩子年龄、最近 5 个问题）。服务器 `POST /api/ask` 用 `@anthropic-ai/sdk` 的 `client.messages.stream` 调 `claude-opus-5-6`（`output_config.effort: "low"`，`betas: ["server-side-fallback-2026-07-01"]`，`fallbacks: "default"`），要求输出 JSON `{zh, de}`，面向 6 岁孩子、短句、温和；处理 `stop_reason === "refusal"`。回答流式显示并朗读，同时写入 `qa` 表，状态 answered。没网时写本地 `qa`（status queued），出现在笔记里显示“等小扫回来回答”。新建笔记页 `src/ui/notes.ts`：按地点列出所有问答，可以加照片。

验收：点“巴伐利亚”→ 这是什么 → 几秒内出现中德双语回答并朗读；笔记页能看到这条；断网时问题进入等待。

需要你做：在 Claude Console 拿 API key（或 `ant auth login`），只设置到服务器：`fly secrets set ANTHROPIC_API_KEY=...`。注意 Claude Opus 5.6 要求组织开启 30 天数据保留。

## M2.5 · 旅行计划、收集册、成就

> 按 ARCHITECTURE.md 第 1.6 节：新建 `src/content/trip.ts`（12/24–1/4 每天一条，先用 docs 里的草稿行程，标明可改）、`src/content/achievements.ts`（先做 10–15 个成就，声明式规则）、`src/game/progress.ts`（从本地数据计算每天的星星、书页、州徽、收集进度和成就，解锁时写 `day_progress` / `achievements` 并播放庆祝动画和语音）。UI：`src/ui/plan.ts` 旅行计划页（一天一格，今天高亮，点一天地图飞到当天路线，点“我们到了”）、`src/ui/collection.ts` 收集册（书页、州徽、河流山脉图鉴、景点、问答知识卡，每项显示 x/总数）、`src/ui/achievements.ts`。底部导航加“计划”“收集”。不出现按答对答错算的分数。

## M2.6 · 拍照寻宝（主线核心）

> 按 ARCHITECTURE.md 第 1.7 节和 `src/content/quests.ts` 做拍照寻宝。前端：`src/ui/quest.ts` 线索卡（大图标 + 小扫念线索，点任何字都能问小扫）、拍照按钮（`<input type=file accept=image/* capture=environment>`）、博物馆提醒“不开闪光灯”、找到后的点亮和书页飞回动画、家长放行（长按 2 秒 + 4 位家长密码，5 分钟内免重输，离线可用，可撤销；iPhone 定位器页的“家长”标签也能放行；适用于线索、每日星星、整天、整页，放行后照样有庆祝和小故事）。照片先进 IndexedDB 和 outbox，再调 `/api/quest/check`。服务器：`server/routes/quest.ts`，用 sharp 把照片缩到长边 1024 再发给 Claude（`claude-opus-5-6`，effort `low`，structured output `{verdict: 'yes'|'no'|'unsure', hint_zh, hint_de}`，开 server-side fallbacks，处理 `refusal` 当作 unsure），提示词只问“照片里是不是 lookFor 描述的地方或物品”，不描述人。写 `clue_finds` 表。`src/game/progress.ts` 里按 `PAGE_NEEDS` 判断书页是否找回。加 vitest：没信号时排队、家长放行、unsure 时给提示不扣任何东西。

**需要你做**：出发前把每条 `checkOpen` 的开放时间在官网上核对一遍；想换线索就直接改 `quests.ts`。

## M2.7 · 人物卡

> 按 ARCHITECTURE.md 第 1.8 节和 `src/content/characters.ts` 做人物卡 `src/ui/character.ts`：画像（先用 icon）、生平、代表作儿童版（每段都能念）、“问问他”（打开问答面板，context 带 `person:<id>`，服务器提示词要求以游戏口吻回答、不编造原话、不确定就说不知道）。故事和线索里出现人物时自动收进收藏页“人物”栏。歌德的信：每找回一页播放一封信（内容写在 chapters 里）。

**需要你做**：看一眼选角和儿童版故事，不合适的直接改 `characters.ts`。

## M2.8 · 车在哪（iPhone 定位）

> 按 ARCHITECTURE.md 第 8.6 节：`#/tracker` 定位器页（大按钮、watchPosition、Wake Lock、每 30 秒或 500 米 POST `/api/location`），`server/routes/location.ts`（写 `location_latest`，只有打开“保存今天的路线”时才写 `track_points`），iPad 端 `src/game/location.ts`（每 15 秒 GET，吸附到当天路线，算已开/剩余公里，移动小扫；没位置时按时间估计并半透明显示，“我们刚过了 X”手动校准）。当天路线折线先用 `trip.ts` 的城市和停靠点连线，之后可以换成真实道路折线。测试：吸附和公里计算、没位置时的估计。

**需要你做**：12/24 晚上在 iPhone 上打开定位器页，允许定位；试一下 iPad 连热点后小扫会不会动。

## M3 · 自然的声音

> 按 ARCHITECTURE.md 第 8.5 节：服务器加 `voice/provider.ts`（`TtsProvider`、`SttProvider` 接口）和 `voice/elevenlabs.ts`。`POST /api/tts {text, lang}` 返回 MP3（按 text+voice 的 sha256 缓存在 `${DATA_DIR}/tts/`），`POST /api/stt` 接收 `audio/webm` 或 `audio/mp4`，返回文字。前端 `src/story/speech.ts` 改为：本地 Cache Storage 里的 MP3 → `/api/tts` → Web Speech 备用；一句一段音频，`ended` 事件推进下一句（StoryPlayer 不用改）。“我自己问”改为按住录音（MediaRecorder），松开上传转文字再问。**同时删掉所有卡片上的“写下一个问题”打字框**（`main.ts` 的 `.qadd`、笔记页），换成大的 🎤 按住说话按钮；原声和转写都存进 `qa`，打字只留给家长（小的 ⌨️ 按钮）。写 `scripts/build-audio.mjs`：为所有章节旁白、题目和讲解预生成 MP3 到 `public/audio/<hash>.mp3`，并生成清单 `public/audio/manifest.json`。

验收：播放第①章，声音自然连贯；按住说“布谷鸟钟是什么”能得到回答；任何卡片上都不再需要打字才能提问。

需要你做：注册 ElevenLabs，选一个小扫的声音（中文和德文都能说的 multilingual 声音），`fly secrets set ELEVENLABS_API_KEY=... ELEVENLABS_VOICE_ID=...`。

## M4 · 本地数据层和同步

> 按 ARCHITECTURE.md 第 6、7 节：用 `src/db/` 取代 `src/store.ts`。IndexedDB 表与 `schema.sql` 同名同字段，加 `outbox` 和 `sync_state`。保留并迁移现有原型数据（visits、photos、myQuestions→qa、crests、pages）。实现 `src/sync/`：push（批量 200，幂等）、pull（`since` 游标）、照片 `PUT /api/photos/:id`（失败指数退避），触发时机：打开、回到前台、`online`、每 60 秒、手动。服务器实现对应路由，照片用 sharp 生成缩略图并去掉 EXIF GPS。测试：push 幂等、pull 增量、照片可读回。

## M5 · 全部章节和答题

> 把行程文档“闯关题库”标签页的题目转成 `src/content/questions/ch1.json`…`ch5.json`（字段见 ARCHITECTURE.md 第 12 节；正确答案打乱顺序显示）。补齐第②–⑤章和尾声的 `Leg`（路线点、旁白 cue、高亮 feature）。答题界面 `src/ui/quiz.ts`：先播故事，再一题一题出现，每题和每个选项都能点开“问问小扫”和朗读；答错时小扫讲解并帮孩子改对，不显示分数；一章做完获得书页，经过的州的州徽题做完就点亮州徽。

## M6 · 每日日记和旅行本导出

**日记（每天一篇）**：`POST /api/diary/:date/generate`。iPad 把当天的内容随请求发过来（这一轮没有多设备同步）：
去过的地方（打卡和家长放行的分开，放行的写“没去”）、当天的照片 id 和说明、孩子问小扫的问题和回答、孩子自己的录音和话、
和朋友的任务、答过的闯关题、点亮的州徽和找回的书页、当天听完的故事。服务器用结构化输出生成
`{title_zh, title_de, body_zh, body_de, highlights[]}`，存 `diary_entries`。effort `medium`，口吻是小扫写给孩子的，短句，不编没发生的事。
前端日记页按天翻，可以朗读，家长可以改文字、换照片、删掉某一条。

**旅行本导出（网页版“PPT”，家长要的）**：`GET /api/export/book.html` 返回**一个自带一切的 HTML 文件**，像幻灯片一样一页页翻，
照片直接嵌在文件里，没网也能打开，可以存到相册/文件、发给家人，浏览器里“打印”就是一页一张的 PDF。
另外保留 `GET /api/export`（zip：原图 + 录音 + JSON），给备份用。

- 模板：`docs/diary-template/diary-book.html`（样例数据是编的）。服务器只替换 `<script id="book-data">` 里的 JSON，其他不动。
- 版式（`layout`）：`cover` 封面、`map` 路线图、`hero` 一天的大图加日记、`grid` 照片墙（最多 5 张）、`qa` 我问小扫（对话气泡）、
  `quote` 孩子自己的话（可带录音）、`friends` 和朋友（拍立得）、`collect` 收集册（州徽、书页、成就）、`end` 结尾和数字。
- 每天默认生成：`hero`（日记 + 最好的一张照片）→ 照片多于 2 张加 `grid` → 有提问加 `qa`（挑 3 个）→ 有孩子录音或话加 `quote`
  → 有和朋友的任务加 `friends`。开头 `cover` + `map`，结尾 `collect` + `end`。家长可以在导出前勾掉某一页。
- 照片：导出时用 sharp 缩到长边 1600 px、JPEG 质量 80，转成 `data:` URL；录音转成 `data:audio/mp4`。整本控制在 50 MB 以内，
  超了就再缩照片。
- 数据形状（和样例一致）：`{title:{zh,de}, dates, route[], stops:[{name,x,y,left?}], pages:[{layout, date?, title?, body?, photo?, photos?, qa?, quote?, who?, audio?, items?, crests?, bookPages?, trophies?, stats?, text?}]}`。
  `stops` 的 x/y 是 0–100 的相对位置，用 `src/map` 的投影算。
- 不能提交任何生成出来的旅行本（仓库是公开的）。

## 每一步都要遵守

- 什么都不强制：任何点、线索、星星、天、书页都能被家长一键放行，任何章节都不锁下一章（ARCHITECTURE.md 第 2 节）。

- 孩子的数据、照片、密钥、`.env` 绝不提交（仓库是公开的）。
- 每个里程碑结束：`npm run build` 和 `npm --prefix server test` 通过，再提交。
- 路上部署前先在电脑浏览器里过一遍：打开地图、点一个州、播放一段、打开笔记。
