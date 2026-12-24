# CLAUDE.md

Family road-trip game for kids (6 and 2) on iPad: an illustrated, clickable Germany map, a magic broom guide (小扫 / Besi) who tells the story along each route leg, quizzes, state crests, photos and an AI-written travel diary. Everything is bilingual Chinese + German.

- Architecture: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Build order and per-milestone prompts: [docs/BUILD-PLAN.md](docs/BUILD-PLAN.md)
- **Start here tonight:** [docs/DEPLOY-V1.md](docs/DEPLOY-V1.md) — one Fly.io app serves web + API + SQLite; AI questions first

## Parallel work (12/24, until merged)

Two sessions work at the same time. Stay in your lane so nobody overwrites the other:

- **Terminal (Claude Code on the Mac):** server and ask-AI, `docs/DEPLOY-V1.md` S1–S5. Work on your **own branch made from `claude/project-thread-chxzxz`**. Owns `server/`, `fly.toml`, `Dockerfile`, the ask panel (`src/ui/ask*`), `src/db/`, `src/sync/`, `src/api*`. Skip S3b and section 7 (no generated voices in v1). Do not edit story content.
- **Project thread (Claude on the web):** story and character content only, pushed in small commits to `claude/project-thread-chxzxz`. Owns `src/content/tales.ts`, `legends.ts`, `works.ts`, `lives.ts`, `characters.ts`, `legs.ts`, `questions.ts`, `quests.ts`, the story player `src/ui/talePlayer.ts`, the quiz `src/ui/quiz.ts`, and collection/achievements UI.
- Hook between the two: content screens fire `window.dispatchEvent(new CustomEvent('besi:ask', { detail: { featureId, kind, text: {zh, de} }, cancelable: true }))` when the child taps ❓. The ask panel should listen for it and call `preventDefault()` when it opens (otherwise the screen just reads the words aloud).
- Shared files (`src/main.ts`, `src/style.css`, `src/ui/extras.ts`): keep edits small; merge `claude/project-thread-chxzxz` into your branch often (`git fetch origin claude/project-thread-chxzxz && git merge FETCH_HEAD`).
- Voice in v1 = the device's own voices (female Premium/Enhanced preferred, picker on the parent page). No ElevenLabs key needed.

## Guiding principle

**"哪里不懂点哪里" — tap anything you don't understand and ask the AI.** The kids can't read yet. Every label, icon, subtitle word, quiz question and choice must be tappable and open the "问问小扫" ask panel (pronounce / what is it / history / meaning / ask by voice). Answers are read aloud and saved as notes automatically. Never build a screen that only works if you can read.

## Commands

```bash
npm install && npm run dev        # web app, http://localhost:5173/german-spirit-trip/
npm run build                     # tsc + vite build (PWA)
npm run map                       # regenerate src/data/map.json from Natural Earth
npm run map:europe                # regenerate src/data/europe.json (countries, rivers, lakes around Germany)
npm run roads                     # regenerate src/data/roads.json (motorway curves) from src/content/roads.ts
npm --prefix server install
npm --prefix server run dev       # API on http://localhost:8787
npm --prefix server test          # vitest
```

## Layout

- `src/map/` PixiJS map engine (projection, layers, hit testing, highlight, route)
- `src/story/` broom + narration player (one cue = one sentence = one audio clip)
- `src/games/` mini-games + points board. `hub.ts` = game hall and board, `points.ts` = who has how many (kv `games`), `kit.ts` = what a game gets (`GameDef.start(ctx)`); add a game file and list it in `GAMES`
- `src/ui/layers.ts` the one 图层 button (rivers, canals, motorways, mountains, places); other features add an entry with `addLayerAction`
- `src/content/` read-only content, ids like `state:by`, `river:donau`, `city:weimar`, `poi:ulmer-muenster`, `q:ch1:04`
- Neighbouring countries (🌍 邻国, layer key `europe`): texts in `src/content/europe.ts` (ids `country:at`, `capital:at`, `sea:schwarzes-meer`, plus rivers, mountains, peaks with `far: true`), shapes and river lines in `src/data/europe.json` from `npm run map:europe` (way points in `scripts/europe-rivers.json`), drawn by `MapView.drawEurope`. The plain land is always there; the layer adds colours, names and rivers. Below zoom 0.6 Germany is one country among others. `flowOf(id)` knows German and foreign rivers
- History film (⏳ 德国历史): story and actors in `src/content/history.ts`, player `src/ui/historyFilm.ts` (every frame is a pure function of step + seconds, so the time line can be dragged), drawn as a layer on the main map by `src/map/HistoryLayer.ts` (never a second map; right end of the time line = today; opened by the event `besi:history`; `MapView.setPast` thins out names meanwhile), figures `src/ui/historyFigures.ts`, map pieces `src/data/history.json` built by `npm run map:history` (simplified borders, for children only)
- Art film (🎨 艺术史, event `besi:arts`): the same player with other data. A film is a `Film` object (see `FILMS` in `src/ui/historyFilm.ts`); this one is `src/content/artHistory.ts` + figures `src/ui/artFigures.ts`. `lights` = a lamp that stays on in a town, `links` = an influence drawn as an arc, `tune` = music box after the sentence, `dark` = lamps out / child relights them. A new film = a new content file, an event in `src/main.ts` and an `addLayerAction`; do not copy the player. Its people have cards in `src/content/artists.ts` (`Character.arts` = actor id)
- Animals (🦊 动物, off at first; 🎬 动物短片, event `besi:animals`): map layer of kind `animal`, texts, places and home areas in `src/content/animals.ts` (areas are simplified), drawings `src/ui/animalFigures.ts` (own SVG, facing left), film `src/content/animalFilm.ts` told place by place instead of by year, on the history player. A new layer that starts hidden goes into `OFF_AT_FIRST` in `src/map/MapView.ts`
- `src/db/`, `src/sync/` local IndexedDB store + outbox sync (replaces `src/store.ts`)
- `src/ui/` DOM UI (ask panel, cards, quiz, crests, notes, diary, settings) — no UI framework
- `server/` Fastify + better-sqlite3 + sharp; `server/db/schema.sql` is the source of truth for user data

## Rules

- **Nothing is mandatory.** A parent can pass any point, clue, daily star, day or book page with a long press + 4-digit parent code (local, works offline, 5-min unlock; undoable) or from the iPhone tracker page, visited or not; no chapter ever locks the next. Passing still plays the broom's short story/celebration; data records `method: 'parent'` so the diary says "not visited" truthfully.

- **The repo is public.** Never commit children's data, photos, `.env`, API keys or the `data/` directory. Keys live only in server env (`fly secrets set`). The browser never sees an API key; it calls our own `/api/*`.
- Offline first: every user write goes to IndexedDB first, then the outbox. The app must stay usable with no network and no server.
- Learning, not scoring: wrong answers get a gentle explanation and the child is helped to the right answer. Never show points or "wrong" counts in quizzes, stories or clues. Points exist only in the mini-games (`src/games/`): they only go up, there is no losing and no time-out.
- All user-visible text is `{ zh, de }`. Speech: cached MP3 → `/api/tts` → Web Speech fallback.
- Claude: `@anthropic-ai/sdk`, model `claude-opus-5-6`, `output_config.effort` `low` for Q&A and `medium` for the diary, server-side fallbacks on, handle `stop_reason: "refusal"`. Prompts are kid-safe: short sentences, warm tone, no scary content, admit when unsure.
- Times are UTC milliseconds; diary days use Europe/Berlin.
- Before committing: `npm run build` and `npm --prefix server test` pass. Large touch targets (≥ 48 px) on every control.
