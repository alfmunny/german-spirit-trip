# 德国精神之旅 · 系统架构

> 版本 1 · 2026-12-23 · 本文件是 Claude Code 实现整个 APP 的依据。开发顺序见 [BUILD-PLAN.md](BUILD-PLAN.md)，仓库约定见 [../CLAUDE.md](../CLAUDE.md)。

## 1. 一句话架构

**iPad 上的离线优先 PWA（现有的 PixiJS 地图原型）+ 一个很小的 Node 服务器（SQLite 存数据、磁盘存照片、代理 Claude API）。** iPad 上的所有操作先存本地、立刻生效；有网时再和服务器同步。服务器挂了或路上没信号，APP 照样能玩。

```
┌──────────────────────── iPad (Safari / 主屏幕 PWA) ────────────────────────┐
│  地图引擎 PixiJS   故事播放器   卡片/答题/州徽册   日记页                   │
│        │                                                                  │
│  本地数据层 (IndexedDB)  ── outbox 队列 ──►  同步器 (有网时自动跑)          │
│  静态内容 (随 APP 打包: 地图、章节、题库、州徽)                              │
└───────────────────────────────┬───────────────────────────────────────────┘
                                │ HTTPS + Bearer token
┌───────────────────────────────▼───────────────────────────────────────────┐
│  服务器 (Fastify, Node 22)                                                  │
│   /api/auth /api/sync /api/photos /api/ask /api/tts /api/stt /api/diary    │
│   SQLite (data/app.db, WAL)      照片文件 (data/photos/YYYY/MM/<id>.jpg)     │
│   Claude API + ElevenLabs 语音 (密钥只在服务器)                             │
└───────────────────────────────────────────────────────────────────────────┘
```

前端继续用 GitHub Pages 托管（免费、静态、已经能离线）；服务器只提供 `/api`。这样 iPad 上已经装好的 PWA 不用换网址，本地数据也不会丢。

## 1.5 宗旨：哪里不懂点哪里，点了就能问 AI

这是贯穿整个 APP 的设计原则，所有页面都按它来做：

1. **孩子还不识字。** 屏幕上每一个文字和图标（地图上的州名、河名、城市、景点、字幕里的词、题目、选项、卡片标题）都能点。点了不是只显示文字，而是打开“问问小扫”面板。
2. **“问问小扫”面板**用大图标按钮，不需要会读字：
   - 🔊 **怎么读**：慢速念出中文和德文名字（德语发音最重要）
   - ❓ **这是什么**
   - 📜 **有什么故事 / 历史**
   - 🇩🇪 **德语怎么说 / 是什么意思**
   - 🎤 **我自己问**：按住说话，松开就问
   - **先说话，不打字**（用户 12/24）：demo 卡片上的“写下一个问题”打字框要全部换掉。每张卡片、每个面板的提问入口都是一个大的 🎤 按住说话按钮；录音原声保存，转出的文字给家长看、可改。打字只作为家长的选项（小的 ⌨️ 按钮），孩子不需要会写字。
3. **每次点击都把上下文带给 AI**：点的是什么（`feature_id`、名字、类型）、在哪一章、当前旁白哪一句、孩子是谁（年龄）、最近问过什么。孩子只说“这是什么？”，AI 也知道“这”是巴伐利亚。
4. **回答默认念出来**，屏幕上同时显示大字，中德双语。说话的是小扫这个角色，语气温和、句子短。
5. **所有问答自动存进笔记**，挂在对应的地点上（地图上出现一个小气泡），可以再加照片、再追问。日记从这些笔记里生成。
6. **没网时也有回答**：怎么读用预先生成的语音或系统语音；这是什么用打包进 APP 的资料；自己问的问题先存起来，有网后再回答并提醒孩子“小扫回答了你的问题”。

2 岁的孩子用同一个面板，只是按钮更少（只有 🔊 和 🎤）。

## 1.6 游戏结构：主线 + 主题 + 收集与成就

像主机游戏一样有三个维度，孩子可以从任何一个进入：

| 维度 | 孩子看到的 | 进度怎么算 |
| --- | --- | --- |
| **主线（按天）** | “旅行计划”页：一天一格，写着今天从哪到哪、住哪、可以去哪；地图上同步显示。每天完成当天任务就点亮一颗星；到大站（朋友家、魏玛）找回魔法书的一页 | 星星 x/12，书页 x/5 + 尾声 |
| **主题** | 发明、工业与力量、童话、科学、诗与音乐、自然地理（河流、山脉）。每个地点、题目、问答都打了主题标签，主题页把它们串起来 | 每个主题探索了多少 |
| **收集与成就** | “收集册”：书页、州徽（16）、河流山脉图鉴、打卡的景点、问答知识卡、故事卡；“成就”：如“第一次问小扫”“过了 5 条大河”“点亮 5 个州徽”“学会 10 个德语词” | 收集进度 x/总数、已解锁成就数 |

- 这里的“分数”只表示**收集和探索进度**，不按答对答错计分。答错照样讲解、帮孩子改对。
- 主线、每日计划、主题、成就规则**全部是可编辑的内容文件**，故事和行程还会再调整，改文件就行，不用改代码：
  - `src/content/trip.ts`：每天 `{date, title, from, to, stay, legIds, optionalStops, dayTask, chapter?}`
  - **地图是探索层，日程是计划层**（用户 12/23）：`geo.ts` 里所有有趣的地方（如瓦尔特堡、克雷默桥、古腾堡博物馆、微缩景观世界）都画在地图上，孩子随时可以点、可以问小扫，不管我们会不会真的开到。`optionalStops` 只决定某天路线附近“建议去”的高亮；真的去了才打卡。去不了的地方也能收进收藏页（“我听过的故事”）。星星和书页见第 2 节“什么都不强制”：家长随时可以放行。
  - `src/content/chapters/*.ts`：章节故事和书页
  - `src/content/themes.ts`：主题和对应的 feature/题目
  - `src/content/achievements.ts`：成就 `{id, name, icon, rule}`，`rule` 是声明式条件，例如 `{type: 'count', table: 'visits', where: {kind: 'river'}, gte: 5}`，由前端规则引擎根据本地数据计算
- 每日任务默认：到达当天目的地（点“我们到了”，或 iPhone 定位显示到了）+ 听完当天的故事段 + 至少问小扫一个问题。可以在 `trip.ts` 里按天改。
- 点亮星星、找回书页、解锁成就时有动画和小扫的语音庆祝。

## 1.7 主线玩法：拍照寻宝，找回书页（用户 12/23）

**故事**：歌德写过《魔法师的学徒》，里面那把会自己干活的魔法扫帚就是小扫。歌德的魔法书丢了五页，散落在德国各地。小扫请孩子帮忙，一站一站找回来，最后在魏玛的歌德-席勒像前把书还给歌德。

| 书页 | 哪里 | 哪天 | 线索（户外 / 博物馆） |
| --- | --- | --- | --- |
| ① 发明之页 | 斯图加特（路上乌尔姆）、美因茨 | 12/25–26 | 车上看：乌尔姆大教堂尖塔、斯图加特电视塔（拍到时席勒出场）；美因茨古腾堡博物馆（12/26）。席勒广场铜像是可选探索点，不下车也能完成。不去汽车博物馆 |
| 车上星星 | 莱茵河谷 B9 | 12/26 | 坐在车里找：莱茵河大弯、老鼠塔、河中城堡、罗蕾莱（德意志之角只在地图上探索） |
| ② 力量之页 | 多特蒙德 / 鲁尔区 | 12/27 | U 塔、关税同盟煤矿红井架；波鸿矿业博物馆 |
| ③ 童话之页 | 汉诺威、哈默尔恩 | 12/28–29 | 哈默尔恩地上的铜老鼠、动物园大象；新市政厅里的城市模型 |
| ④ 好奇之页 | 布伦瑞克 | 12/30–31 | 铜狮子、欧伦施皮格尔喷泉；phaeno 科学中心 |
| 路上星星 | 吕贝克 | 1/1 | 荷尔斯滕门 |
| ⑤ 诗之页 | 魏玛 | 1/2–3 | 歌德-席勒像、歌德花园小屋；席勒故居 |

**怎么玩**（像定向越野）：
1. 到了一站，小扫念一条线索（孩子不识字，所以线索是语音 + 大图标），例如“找到两条大河握手的地方”。
2. 孩子在现场找到它，自己拍一张照片。线索可以在户外，也可以在博物馆里。
   - **车上线索**（`kind: 'car'`）：开车经过时从车窗看到就算，不用下车。孩子或副驾可以拍照让 AI 认；拍不到（太快、天黑）时，家长点“看到了”也算。司机永远不碰 iPad。
3. 照片发到 `/api/quest/check`：Claude 看图，对照线索的 `lookFor` 判断 `yes / no / unsure`。`yes` 时小扫讲一个小故事、问一个问题；`no` 时温和地给提示（“再找找，它有两个大轮子哦”），不算错。
4. 线索点亮。一页的线索够了（**数量待定**，现在按 3 条找到 2 条），书页飞回来，照片自动贴进旅行书的那一页。

**规则**：
- 内容在 `src/content/quests.ts`：每条线索 `{id, chapter, place, kind: outdoor|museum, picture, clue, lookFor, found, date, checkOpen?, backup?, bonus?}`。改故事、换地点只改这个文件。
- 博物馆线索都要有一条户外 `backup`。`checkOpen` 写明要在我们那天核对的开放时间（12/25、12/26、1/1 是节假日）。
- 家长放行（见第 2 节，适用于所有内容）：任何时候家长长按 + 家长密码（或在 iPhone 上点）就能通过这条线索，或者换成备用线索；AI 拿不准、没信号、闭馆、没时间都可以。没信号时照片先存在本地，联网后补检查，但孩子当场就能看到线索点亮。
- 博物馆里小扫会提醒：不开闪光灯，只在允许拍照的地方拍。
- 照片判定只看“这是不是那个地方 / 那件东西”。照片里有人脸也没关系，但不做任何人脸识别，也不把照片拿去训练。照片和其他照片一样存到我们自己的服务器（第 7 节）。
- 每日星星：当天找到至少一条线索，或完成当天任务，就点亮。

## 1.8 故事里的人物：歌德和他的朋友们（用户 12/23）

孩子要对这些人有个印象：长什么样、做过什么、写过什么。人物在 `src/content/characters.ts`，**选角是建议，家里可以改**：

| 人物 | 在哪出场 | 在故事里做什么 |
| --- | --- | --- |
| 歌德 | 一路写信，魏玛见面 | 魔法书的主人。每找回一页就收到他一封信和下一条提示；1/3 在歌德-席勒像前把书还给他 |
| 席勒 | 斯图加特（12/25，车上拍到电视塔时出场）、魏玛 | 歌德最好的朋友，给第一条提示，最后和歌德一起迎接书回家 |
| 古腾堡 | 美因茨（12/26） | 告诉小扫：魔法书是印出来的 |
| 格林兄弟、威廉·布施 | 汉诺威一带 | 讲童话，帮找回“童话之页” |
| 莱辛 | 布伦瑞克 | 出“为什么”谜语、讲寓言，帮找回“好奇之页” |
| 托马斯·曼 | 吕贝克（1/1） | 把小扫送去魏玛 |
| 路德 | 只在探索层（瓦尔特堡、埃尔福特） | 点开能听他的故事 |

- **人物卡**：点人物（地图上、故事里、线索里都可以）打开人物卡：画像、一句话他是谁、生平小故事、代表作儿童版（`works[].retelling`，我们自己写的短版本，去掉吓人的情节，例如不讲《魔王》、不讲马克斯和莫里茨的结局）、“问问他”。生平和作品都能点“念给我听”。
- **问问他**：进入问答面板，`context` 带上人物。AI 用人物的口吻回答时，小扫先说“我们来玩个游戏，假装歌德在说话”，界面上标“游戏里的话”；编出来的话绝不当成真实引语显示。只有 `quotes` 里核对过、写了出处的才算原话。
- **收藏**：见过的人物进收藏页的“人物”栏；听过的作品、问过的问题都挂在人物下面，成为孩子的笔记。
- **画像**：用公有领域的油画（Wikimedia Commons）或我们自己画的卡通形象，放进内容管线；在那之前用 `icon` 占位。
- **版权**：歌德、席勒、格林、莱辛、布施的原作都是公有领域。托马斯·曼 1955 年去世，德文原作在欧盟从 2026 年起是公有领域，但译本不一定，所以只讲生平和我们自己写的简介。

## 1.9 和朋友（用户 12/23）

大多数晚上住在朋友家，所以行程里每一天都有一排可选的“👫 和朋友”小任务（`src/content/moments.ts`）：和朋友拍合照（打开相机，照片存到 `friends:<日期>`）、一起打牌或玩桌游、一起吃饭说“谢谢 / Danke”、给朋友讲今天的故事、互教一个词、画一幅画送给朋友。12/24 慕尼黑朋友家试玩夜另有“给朋友介绍小扫”“一起过平安夜”；住酒店的晚上（吕贝克、魏玛）换成给朋友打视频电话、写明信片。

- 孩子自己点就算，不用家长密码；再点一次取消。做了任何一个，当天的星也会亮（和线索一样，都不是必须的）。
- 小扫读出任务，做完夸一句。日记会写“今天和朋友打了牌”。
- 朋友的名字不进公开仓库；以后可以在 iPad 上给朋友起昵称，只存本地和自家服务器。
- 数据：本地 kv `moments`，服务器表 `moments`。

## 2. 约束和原则

- **什么都不强制，家长随时放行**（用户 12/23，最高优先级）：带孩子路上一定会出状况，所以任何一个点、线索、每日星星、一天、一页书，家长都能点一下就算通过，去没去过都行。没有任何一章会锁住下一章，故事随时可以往下走。
  - **怎么知道是大人**：长按 2 秒出现“家长放行”，再输入家里自己设的 **4 位家长密码**。输对一次，5 分钟内再放行不用重输。密码在设置里设，只存加盐哈希在 iPad 本地（IndexedDB），**离线也能用**；它和登录服务器的家庭口令是两回事。数字键盘打乱顺序显示，孩子看大人按也记不住。可以撤销。
  - **也可以在 iPhone 上放行**：iPhone 上的定位器页（第 8.6 节）有“家长”标签，列出今天的线索、星星和书页，点一下就放行，经服务器同步到 iPad（有网时几秒内到；没网就等连上）。不用从孩子手里拿 iPad。
  - 放行后小扫照样讲一段小故事、庆祝一下，孩子感觉是成功了。
  - 数据上如实记录：`method: 'parent'`，日记和旅行书里写“这次没去，小扫给我们讲了它的故事”，不假装去过。
  - 拍照、AI 认图、定位都只是“更好玩的方式”，不是条件。

| 约束 | 对架构的影响 |
| --- | --- |
| 路上信号差、经常没网 | 本地优先：所有写操作先进 IndexedDB，再排队同步；内容全部打包进 APP |
| 孩子的照片和数据是隐私 | 仓库是公开的：**任何孩子的数据都不进仓库**；服务器必须登录才能访问；照片不放公开 URL |
| 主要在 iPad 上玩，6 岁和 2 岁 | 大按钮、少文字、能朗读；没有分数，答错只讲解 |
| 12/24 出发，时间很紧 | 先保证孩子路上要用的部分能离线用；服务器、同步、AI 可以在路上晚上补 |
| 以后要做成真正的 App | 设备能力（相机、存储、朗读、定位）封装成接口，Capacitor 版只换实现 |

## 3. 代码结构

保留现在的前端在仓库根目录，新增 `server/` 和 `shared/`：

```
/                     前端 (Vite + TS + PixiJS)，部署到 GitHub Pages
  src/
    map/              地图引擎（已有）
    story/            小扫故事播放器 + 朗读（已有）
    content/          只读内容：geo.ts、legs.ts、types.ts（已有）→ 扩展 chapters/、questions/
    data/             map.json（构建脚本生成）
    db/               本地数据层：IndexedDB 表 + outbox（替换现在的 src/store.ts）
    sync/             同步器：push / pull / 照片上传
    ui/               问问小扫面板、旅行计划、卡片、答题、收集册、成就、主题、笔记、日记、设置（从 main.ts 拆出来）
    game/             进度与成就规则引擎（根据本地数据算星星、收集进度、成就）
    platform/         设备能力接口：camera、storage、speech、geo（web 实现；以后加 capacitor 实现）
shared/
  schema.ts           前后端共用的记录类型（zod schema）
server/
  package.json        独立的包：fastify、better-sqlite3、sharp、zod、@anthropic-ai/sdk、@elevenlabs/elevenlabs-js
  src/
    index.ts          启动、路由注册、CORS
    db.ts             打开 SQLite、跑迁移
    routes/           auth.ts、sync.ts、photos.ts、ask.ts、quest.ts、location.ts、tts.ts、stt.ts、diary.ts、export.ts
    ai/               prompts.ts、claude.ts、context.ts（把点击上下文拼成提示）
    voice/            provider.ts（TtsProvider/SttProvider 接口）、elevenlabs.ts、azure.ts（备选）
  db/
    schema.sql        表结构（见第 5 节，文件已在仓库）
  Dockerfile
  fly.toml
data/                 运行时数据目录（.gitignore，绝不提交）
```

## 4. 内容和用户数据分开

| | 内容（只读） | 用户数据（孩子生成的） |
| --- | --- | --- |
| 例子 | 地图、章节故事、旁白、87 道题、州徽说明、景点资料 | 打卡、照片、问答笔记（`qa`）、答题记录、点亮的州徽、日记 |
| 放在哪 | 仓库里的 TS/JSON，随 APP 打包 | iPad 的 IndexedDB + 服务器 SQLite |
| 怎么改 | 改代码、重新部署 | APP 里操作 |
| ID | 稳定的字符串，如 `city:weimar`、`q:ch1:04` | 客户端生成的 UUID v7 |

用户数据只通过 `feature_id` / `question_id` 引用内容，所以内容可以随时更新而不破坏数据。

## 5. 数据模型（SQLite）

完整 DDL 在 [server/db/schema.sql](../server/db/schema.sql)。要点：

- 所有用户数据表都有同样的同步字段：`id TEXT PRIMARY KEY`（UUID v7，客户端生成）、`child_id`、`device_id`、`created_at`、`updated_at`、`deleted_at`（软删除）、`server_seq`（服务器写入时递增，用于增量拉取）。
- 时间一律存 UTC 毫秒整数；日记按 `Europe/Berlin` 的本地日期分组。
- 只有一个家庭，不做多租户。

| 表 | 作用 | 关键字段 |
| --- | --- | --- |
| `children` | 两个孩子的资料 | name、birth_year、avatar |
| `devices` | 已登录的设备 | name、token_hash、last_seen_at |
| `visits` | 打卡 | feature_id、visited_at、lat、lon、note |
| `photos` | 照片记录（文件在磁盘） | feature_id、taken_at、file_path、thumb_path、sha256、width、height、uploaded |
| `qa` | 问 AI 的问题和回答（全部自动成为笔记） | feature_id、intent（pronounce / what / history / meaning / free）、question、question_audio_path、context_json、answer_zh、answer_de、status（queued / answered / failed） |
| `quiz_answers` | 答题记录（不打分） | question_id、chapter、choice、correct |
| `crests` | 州徽 | state_id、passed_at、lit_at |
| `pages` | 魔法书页 | chapter、found_at |
| `day_progress` | 主线每天的进度和星星 | date、arrived_at、story_done_at、star_at |
| `achievements` | 已解锁的成就 | achievement_id、unlocked_at |
| `diary_entries` | 每天一页日记 | date、title_zh、title_de、body_zh、body_de、cover_photo_id、generated_by |

`server_seq` 由一个全局计数器 `meta.seq` 提供，每次写入 `seq = seq + 1`，这样 `GET /api/sync/pull?since=N` 一条 SQL 就能拿到所有变化。

## 6. 本地数据层和同步

**iPad 本地用 IndexedDB，服务器用 SQLite。** 不在浏览器里跑 SQLite-WASM：Safari 上能做，但要处理 OPFS 和 worker，今晚不值得。两边表结构保持一致（同名同字段），以后做 Capacitor 版时可以换成设备上的 SQLite（`@capacitor-community/sqlite`），表结构照搬。

写入流程：

1. UI 调用 `db.put('visits', record)`：写本地表，同时往 `outbox` 塞一条 `{table, id, op}`。
2. 同步器在这些时候运行：APP 打开、回到前台、网络恢复（`online` 事件）、每 60 秒、用户点“立即同步”。
3. **push**：`POST /api/sync/push`，一次最多 200 条记录。服务器按 `id` upsert，`updated_at` 新的赢（last-write-wins）。重复提交是安全的（幂等）。
4. **pull**：`GET /api/sync/pull?since=<cursor>`，拿回 `server_seq > cursor` 的记录（比如另一台设备、AI 回答、生成的日记），写进本地表，更新 cursor。
5. **照片**分开传：记录先随 push 同步，文件之后用 `PUT /api/photos/:id`（请求体是 JPEG）上传，成功后把本地记录标记 `uploaded=1`。失败按 1、2、4…分钟退避重试。
6. 设置页有“暂停上传照片”开关（Safari 拿不到是否在用 Wi-Fi，只能手动控制流量）。

冲突很少（基本只有一台 iPad），last-write-wins 够用。删除用 `deleted_at`，不真删。

## 7. 照片

- iPad 端：用 `<input type="file" accept="image/*">` 选择或拍照，压到长边 1600 px 的 JPEG 存本地，另存 400 px 缩略图给地图和卡片。
- 服务器端：存 `data/photos/YYYY/MM/<id>.jpg`，用 sharp 生成 `<id>_thumb.webp`；**去掉 EXIF 里的 GPS** 再保存（位置已经在 `visits` 里，按需保存）。
- 访问：`GET /api/photos/:id?size=thumb|full`，需要 token，不做公开链接。
- 原图本来就在 iPad 相册里，APP 里的是工作副本；所以照片丢失的风险低，同步可以晚一点做。

## 8. AI 问答和日记（Claude API）

API 密钥只放在服务器的环境变量里，绝不进前端或仓库。

| 接口 | 做什么 | 模型设置 |
| --- | --- | --- |
| `POST /api/ask` | “问问小扫”面板的所有问题都走这里：带上 intent、点击上下文（见 1.5）、可选最多 3 张缩略图；用 SSE 流式返回中德双语回答，存进 `qa`，自动出现在笔记里 | `claude-opus-5-6`，`output_config.effort: "low"`，`client.messages.stream` |
| `POST /api/diary/:date/generate` | 收集当天的打卡、照片缩略图（最多 6 张）、问答、答题、州徽，生成一页双语日记（结构化输出 JSON），存进 `diary_entries` | `claude-opus-5-6`，`effort: "medium"` |

- 用 `@anthropic-ai/sdk` 的 `client.messages.create`，加上 `betas: ["server-side-fallback-2026-07-01"]` 和 `fallbacks: "default"`（被安全分类器拒绝时自动换模型）；处理 `stop_reason` 为 `refusal` 的情况。
- 系统提示要求：面向 6 岁孩子、短句、先中文后德文、温和、不吓人；不知道就说不知道；结合当前所在地点和章节故事。
- 没网时问题先存为 `status=queued`，有网后服务器回答，再通过 pull 回到 iPad。
- 隐私：发给 Claude 的只有缩略图和文字；Claude Opus 5.6 需要组织开启 30 天数据保留。日记是否附带照片由设置页开关控制，默认开。

## 8.5 声音：自然的朗读和语音提问

浏览器自带的语音（Web Speech API）听起来生硬、断断续续，只留作最后的备用。改成神经网络语音服务，**推荐 ElevenLabs**，一个账号同时解决“念出来”和“听懂孩子说话”：

| 用途 | 做法 | 服务 |
| --- | --- | --- |
| 故事旁白、题目、讲解（固定文字） | 构建时预先生成 MP3，按文字的 hash 命名；APP 里“下载离线语音包”按钮在 Wi-Fi 下存进 Cache Storage | ElevenLabs TTS（`eleven_multilingual_v2` 或 v3），给小扫选一个固定的童趣声音 |
| AI 的回答（实时文字） | 服务器拿到 Claude 的回答后调用 TTS，把音频流式回传；同一段文字的音频缓存在服务器磁盘 | ElevenLabs TTS（Flash 模型，延迟低） |
| 孩子按住说话提问 | iPad 用 `MediaRecorder` 录音，上传 `POST /api/stt`，服务器转文字 | ElevenLabs Scribe |
| 没网、服务挂了 | 回退到 iPad 自带语音 | Web Speech API |

- 密钥：需要一个单独的 ElevenLabs API key，和 Claude 的 key 一样只放服务器环境变量（`ELEVENLABS_API_KEY`）。前端只调用自己的 `/api/tts`、`/api/stt`。
- 费用（2026-12 官网价）：TTS 约 $0.08 / 1000 字符（Flash $0.04），Scribe 约 $0.20 / 小时。全部故事和题库中德双语约 5 万字符，预生成一次约 $4；路上每天 30 个问答也只是几美元。
- 备选：Azure AI Speech（每月 50 万字符免费，欧洲机房，中文/德文声音成熟，但听感不如 ElevenLabs 自然）。接口按 `TtsProvider` / `SttProvider` 封装，换服务只改服务器一个文件。
- 播放器改动：`speech.ts` 改成“先找本地缓存的 MP3 → 再请求 `/api/tts` → 最后系统语音”；旁白和小扫的飞行仍按“一句一段音频，播完进入下一句”同步，所以动画代码不用改。

## 8.6 车在哪：用 iPhone 定位，iPad 上小扫跟着走（用户 12/23）

家里的 iPad 是 Wi-Fi 版，**没有 GPS**。Wi-Fi 版 iPad 连着 iPhone 热点时，自己也拿不到 iPhone 的 GPS，只能靠周围的 Wi-Fi 猜位置，在高速上基本不准（12/24 试玩夜可以顺便试一下）。所以位置从 iPhone 来：

```
iPhone（副驾的手机，插电）            服务器                 iPad（连 iPhone 热点）
  打开 App 的“定位器”页  --POST /api/location-->  只存最新一条  <--GET 每 15 秒--  小扫沿路线移动
  watchPosition + 屏幕常亮                                              显示“已开 x 公里，还有 y 公里”
```

- **定位器页**：同一个 PWA 的 `#/tracker`，大按钮“开始定位”。`navigator.geolocation.watchPosition({enableHighAccuracy: true})`，每 30 秒或每 500 米发一次 `{lat, lon, accuracy, speed, at}`。用 Screen Wake Lock 让屏幕常亮。**网页只有开着、屏幕亮着时才能定位**，所以要插电、放在支架上；切到别的 App 或锁屏就停了，页面回到前台会自动继续。
- **iPad**：`src/game/location.ts` 每 15 秒拉一次最新位置，把点吸附到当天路线上（`legs` 的折线），算出已开和剩余公里，小扫飞到那里。经过线索点、州界、大河时可以提醒“快看窗外！”，正好配车上线索。
- **没信号或没定位**：按出发时间和平均车速沿路线估计位置，小扫显示成半透明；孩子或家长也可以点“我们刚过了 X”手动校准。有位置了再平滑地飞过去。
- **隐私**：服务器默认只保留**最新一条**位置（`location_latest`），不存轨迹。家长在设置里打开“保存今天的路线”后，才把点存进 `track_points`，给日记画路线用，可以一键删除。位置和其他数据一样只在我们自己的服务器上，只有带家庭令牌的设备能读。
- **以后**：做成 Capacitor 原生 App 后，iPhone 可以在后台定位，不用一直亮屏。

## 9. 登录和隐私

- 一个家庭口令（环境变量 `FAMILY_PASSCODE`）。设备第一次打开时输入口令，`POST /api/auth/pair` 返回一个随机 token（服务器只存 hash），iPad 存在 IndexedDB 里，之后每个请求带 `Authorization: Bearer <token>`。
- 不用 cookie：前端和 API 不同源，Safari 的跨站 cookie 限制会出问题。
- CORS 只允许 `https://alfmunny.github.io` 和本地开发地址。
- 设置页可以看到已登录设备，可以撤销。
- 没有口令时 APP 照样能用，只是不同步、不能问 AI。

## 10. 托管

推荐 **Fly.io**：一个小机器 + 一块持久卷（volume）挂在 `/data`，法兰克福机房，自动 HTTPS，`fly deploy` 一条命令。SQLite 和照片都在卷上。

| 方案 | 优点 | 缺点 |
| --- | --- | --- |
| **Fly.io + volume（推荐）** | 今晚就能上线；HTTPS 自动；路上随时能连 | 每月几美元；数据在云上 |
| 家里的电脑/NAS + Tailscale | 数据留在家里，免费 | 家里机器要一直开着；iPad 要装 Tailscale |
| Hetzner 小 VPS | 便宜、可控 | 要自己配 HTTPS、备份 |

备份：服务器每天用 SQLite 的 `.backup` 生成一份快照放在卷上，再加一个 `GET /api/export`（需要 token）把数据库 + 照片打成 zip 下载；回家后在电脑上存一份。

## 11. 前端模块和设备能力接口

```ts
// src/platform/index.ts —— Web 版现在实现，Capacitor 版以后实现同一接口
export interface Platform {
  pickPhoto(): Promise<Blob[]>;
  speak(text: string, lang: 'zh' | 'de'): Promise<void>;
  stopSpeaking(): void;
  currentPosition(): Promise<{ lat: number; lon: number } | null>;
  persistStorage(): Promise<boolean>;
}
```

`main.ts` 现在承担太多 UI，拆成 `ui/card.ts`、`ui/quiz.ts`、`ui/crests.ts`、`ui/diary.ts`、`ui/settings.ts`。不引入 React 之类的框架：现有 DOM 代码足够，少一层依赖，iPad 上更快。

## 12. 内容管线

- **章节**：`src/content/chapters/ch1.ts`…`ch6.ts`，每章 = 故事（中/德）+ 一个或多个 `Leg`（路线 + 旁白 cue）+ 题目 ID 列表 + 书页名。
- **题库**：从行程文档的“闯关题库”标签页转成 `src/content/questions/ch1.json`…，每题 `{id, chapter, prompt:{zh,de}, choices:[{zh,de}], answer, explain:{zh,de}, featureIds}`。
- **路线**：现在是手写的经纬度点；以后可以用 OSRM 在构建时算真实路线。
- **州徽图**：现在是颜色 + 符号占位，以后换成各州徽章的简化 SVG（`public/crests/<id>.svg`）。

## 13. 测试和发布

- `npm run build`（前端，含 `tsc`）和 `npm --prefix server test`（服务器，vitest）必须通过。
- 服务器测试至少覆盖：push 幂等、pull 增量、照片上传后可读、未登录被拒。
- 前端用 Playwright 跑一个冒烟测试：打开地图、点一个州、播放第①章几秒、打开州徽册，控制台没有报错。
- 路上只发布测试过的版本；PWA 自动更新，所以坏版本会马上影响 iPad。发布前在电脑浏览器里先过一遍。

## 14. 以后（不在今晚）

Capacitor iOS App、预生成的 AI 配音或爸妈录音、iPhone 后台定位（原生 App）、爸妈的内容编辑页、真实州徽美术、手绘风地图贴图、打印版旅行书 PDF。
