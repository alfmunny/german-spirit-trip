# 德国精神之旅 · German Spirit Journey

一个陪孩子一起玩的家庭公路旅行 App。我们开着 Multivan 环游德国（慕尼黑 → 斯图加特 → 鲁尔区 → 汉诺威 → 布伦瑞克 → 魏玛 → 慕尼黑），App 以一张儿童德国地图海报为中心：

- 🗺️ 地图上标出主线和很多可选停靠点，到了就打卡
- 🧩 按关卡推进的主线故事和答题（含地理），题目中德双语
- 📸 拍照、自动生成旅行日记
- 🤖 AI 问答，把孩子的问题整理成笔记，最后变成一本「旅行书」

首先做成 iPad 上的网页应用（PWA），之后用 Capacitor 打包成 iOS App。

---

A family road-trip companion app for kids. We're looping through Germany in a Multivan, and the app is built around an illustrated kids' map of Germany:

- 🗺️ Main route plus many optional stops on the map; check in when you get there
- 🧩 A guided storyline with level-by-level quizzes (including geography), bilingual Chinese / German
- 📸 Photos and an automatic travel diary
- 🤖 AI Q&A that turns the kids' questions into notes and, in the end, a "travel book"

iPad-first progressive web app, later packaged for iOS with Capacitor.

---

## 开发 · Development

```bash
npm install
npm run dev      # http://localhost:5173/german-spirit-trip/
npm run build    # production build in dist/ (PWA, works offline)
npm run map      # rebuild src/data/map.json from Natural Earth (downloads into data/raw/)
```

| 目录 | 内容 |
| --- | --- |
| `src/map/` | PixiJS 地图引擎：投影、图层、缩放、点击、高亮、路线 |
| `src/story/` | 小扫沿路线飞行 + 逐句旁白（iPad 自带中/德语音） |
| `src/content/` | 只读内容：州（含州徽）、城市、景点、山脉、河流、各章路段与旁白 |
| `src/store.ts` | iPad 本地存储（IndexedDB）：打卡、照片、自己的问题、州徽 |
| `scripts/build-map.mjs` | 从 Natural Earth 生成地图数据 |

部署：合并到 `main` 后，GitHub Actions 自动测试并部署到 Fly.io（`.github/workflows/deploy.yml`）。旁白录音不在仓库里：在 Mac 上生成后运行 `npm run audio:upload` 传到服务器的存储盘。

地图数据：[Natural Earth](https://www.naturalearthdata.com/)（公共领域）。
