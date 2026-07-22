# 🔤 Interactive ABC Game

A real-time multiplayer "categories through the alphabet" game. Pick a category,
go through the letters, type an answer on your turn, and the other players vote
whether it counts. Live sync over **WebSockets** — no polling. Works on mobile
and desktop. English by default, with Hebrew (RTL) and Russian options.

---

## Features

- **Unlimited players** per room. Create a game, share the link, everyone joins the same live room.
- **Live sync**: current turn, letter, scores and timer update instantly for everyone (WebSocket).
- **Turn flow**: the player in turn types an answer → the other players vote **✓ Correct** or **✗ Skip/Fail** → point is awarded and the game moves to the next letter/player. **No timer while waiting for approval** — voting only resolves once every eligible voter has weighed in (or the host force-skips); nobody gets auto-rejected by a clock.
- **Retry on a miss**: if the current player is voted wrong (or times out), the letter isn't wasted — it passes to the **next player** to try. Only once every connected player has missed a letter does it move on, and that letter is recorded as **unsolved** (shown on the results screen at the end). There's no cap on misses/skips — a game only ends when the full letter set has been used, everyone disconnects, or the host clicks Finish.
- **64 categories**, including a **Mixed Categories** mode that picks a random category for every new letter (the same letter's retries all stay on the category it started with).
- **Letter modes**: `A→Z`/`Z→A` (English), `א→ת`/`ת→א` (Hebrew), `А→Я`/`Я→А` (Russian, 30 letters — Ъ, Ы, Ь excluded since no word starts with them), plus **random** for each alphabet (a used letter never comes back).
- **Languages**: English, Hebrew (RTL), and Russian — switchable anytime from the top bar, applies to the whole UI plus all 64 category names.
- **Per-turn timer** (default 15s, configurable 5–60s) for the *answering* player only. Time runs out → counts as a miss (see retry above).
- **Co-hosts**: the host can grant any other player full host powers with one click (a "+ co-host" button next to their name in the lobby) — they get the same settings screen and the same start/pause/resume/skip/finish controls.
- **Live lobby**: every change — category, letter order, timer, who's a co-host — updates instantly on everyone's screen, no refresh needed. Non-host players see a read-only summary of the current picks; the moment someone is made co-host, their screen switches live to the full editable settings panel.
- **Pause & continue later / Finish**: the host can **pause** a game (it's saved and can be resumed from the exact same letter, player and scores) or **finish** it early.
- **Games list**: a browsable list of every game — finished and unfinished. Open a finished game to review its result, or continue an unfinished one from where it stopped. Games survive disconnects **and full server restarts** (saved to `data/games.json`).
- **"Home" never disconnects you**: clicking Home from inside a room switches to a local overview — your room code, a live player list, a **Back to Room** button — while you stay connected in the background (the game keeps running for everyone else exactly as before). From there you can also **+ Create New Room** if you want to start something else, with a confirmation first since that does leave the current room.
- **Persistent public leaderboard** — cumulative scores per player, overall and per category, surviving disconnects and reconnects. In Mixed Categories mode, points are credited to whichever real category was actually played, not to "Mixed" itself.
- **Reconnect handling**: a dropped WebSocket (network blip, phone lock, backgrounded tab) auto-reconnects and re-announces itself, so a brief drop never looks like someone left. Host/co-host status is only ever handed to someone else if literally nobody with host powers is still connected — a momentary blip on the host's side can't silently bump a co-host into their seat.
- **Editable config file** — categories, default timer and default letter order all live in `config.json`.
- **Minimal**: one Node process, one dependency (`ws`), vanilla-JS frontend.

---

## Run locally

Requires **Node.js 18+**.

```bash
npm install
npm start
```

Open <http://localhost:3000>. To play multiplayer on your LAN, others on the same
network open `http://<your-computer-ip>:3000`. Create a game, hit **Copy invite
link**, and share it.

---

## How to play

1. Enter a nickname and click **Create Game** (or paste a room code / open an invite link to **Join**).
2. In the lobby, the host picks a **category**, **letter order** and **timer**, then **Start Game**.
3. On your turn, type a word starting with the shown letter and **Submit**.
4. The other players see your answer and vote **Correct** or **Skip/Fail** (majority wins). If you're the only one connected, you confirm it yourself.
5. A point is awarded on "Correct". Play advances to the next letter and next player until the alphabet runs out.
6. Final scores are shown, and every point is added to the global **Leaderboard** (top-right button).

**Pausing / finishing:** during a game the host has **Pause · continue later** and **Finish game** buttons. Paused and finished games both appear under the **Games** button (top bar). Click **Continue** on a paused game to resume from the same spot, or **Review** on a finished game to see its result. Anyone can open the Games list, and any player who was in the game can rejoin it.

---

## Configuration — `config.json`

Edit and restart the server. No code changes needed.

```jsonc
{
  "defaultSettings": {
    "letterMode": "en-az",   // en-az | en-za | en-random | he-az | he-za | he-random
    "turnSeconds": 15,        // default per-turn timer
    "language": "en"
  },
  "voteSeconds": 20,          // how long voters have before votes are tallied
  "port": 3000,
  "categories": [
    { "id": "singers", "en": "Singers", "he": "זמרים" }
    // add as many as you like — each needs a unique id and en/he labels
  ]
}
```

Add a category by appending an object with a unique `id` and English/Hebrew labels.

---

## Deploy (simple)

The app is a small Node server, so it needs a host that runs Node processes and
keeps a WebSocket open — **not** a static host (Netlify/Vercel/GitHub Pages won't
run the backend). The easiest free option is **Render**.

### Option A — Render.com + Neon Postgres (recommended, fully free, data survives)

1. Push this folder to a **GitHub** repo.
2. On <https://render.com> → **New → Web Service** → connect the repo.
3. Settings:
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - Render sets the `PORT` env var automatically; the server already reads `process.env.PORT`.
4. Click **Create Web Service**. In ~1 minute you get a public URL like
   `https://your-app.onrender.com` — share that. WebSockets work over `https`/`wss` out of the box.

**Make scores & games permanent (free) with Neon Postgres:**

Render's free filesystem is ephemeral — without a database, `data/` resets whenever
the service sleeps or redeploys. Point the app at a free Postgres instead:

1. Create a free database at <https://neon.tech> → new project (pick a region near your
   Render region). Neon creates a database automatically.
2. Copy the **connection string** it gives you — it looks like:
   `postgresql://user:password@ep-xxx-123.us-east-2.aws.neon.tech/dbname?sslmode=require`
3. In Render → your Web Service → **Environment** → **Add Environment Variable**:
   - **Key**: `DATABASE_URL`
   - **Value**: the Neon connection string
   Save — Render redeploys automatically.

That's it. On boot the app **creates its tables automatically** and logs
`Storage: Postgres (DATABASE_URL)`. Leaderboard and saved/paused games now persist
across sleeps, redeploys, and restarts. (No `DATABASE_URL` = local JSON-file mode,
which is what running on your own machine uses.)

### Option B — Railway / Fly.io / any VPS

Same idea: run `npm install` then `npm start`, expose the port, and make sure the
platform allows WebSocket connections (nearly all do). On a VPS you'd typically put
Nginx in front and proxy both HTTP and the WebSocket upgrade to port 3000.

### Option C — Quick share without deploying

Run `npm start` locally and expose it with a tunnel:

```bash
npx localtunnel --port 3000
# or: ngrok http 3000
```

Share the printed URL. Good for a quick game night; not meant for permanent hosting.

---

## Project structure

```
Interactive ABC game/
├─ server.js         # HTTP static server + WebSocket game engine
├─ storage.js        # persistence: Postgres if DATABASE_URL is set, else JSON files
├─ config.json       # categories & default settings (edit me)
├─ package.json
├─ data/             # used only in local file mode (auto-created)
│  ├─ leaderboard.json   # cumulative public scores
│  └─ games.json         # saved games (finished & unfinished)
└─ public/
   ├─ index.html
   ├─ style.css
   └─ app.js         # client: UI, i18n (en/he), WebSocket sync
```

## Storage modes

| `DATABASE_URL` | Mode | Where data lives | Survives restart? |
|---|---|---|---|
| **not set** | Local files | `data/*.json` on the machine | Yes, on your own disk |
| **set** | Postgres | Your database (e.g. Neon) | Yes, anywhere |

The app auto-detects on startup and creates the Postgres tables (`leaderboard`,
`games`) itself — no manual SQL needed.
