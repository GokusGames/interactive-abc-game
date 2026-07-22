# 🔤 Interactive ABC Game

A real-time multiplayer "categories through the alphabet" game. Pick a category,
go through the letters, type an answer on your turn, and the other players vote
whether it counts. Live sync over **WebSockets** — no polling. Works on mobile
and desktop. English by default, with a Hebrew (RTL) option.

---

## Features

- **Unlimited players** per room. Create a game, share the link, everyone joins the same live room.
- **Live sync**: current turn, letter, scores and timer update instantly for everyone (WebSocket).
- **Turn flow**: the player in turn types an answer → the other players vote **✓ Correct** or **✗ Skip/Fail** → point is awarded and the game moves to the next letter/player.
- **Letter modes**: `A→Z`, `Z→A`, `א→ת`, `ת→א`, and **random** (a used letter never comes back).
- **Per-turn timer** (default 15s, configurable 5–60s). Time runs out → turn is skipped.
- **Pause & continue later / Finish**: the host can **pause** a game (it's saved and can be resumed from the exact same letter, player and scores) or **finish** it early.
- **Games list**: a browsable list of every game — finished and unfinished. Open a finished game to review its result, or continue an unfinished one from where it stopped. Games survive disconnects **and full server restarts** (saved to `data/games.json`).
- **Persistent public leaderboard** — cumulative scores per player, overall and per category, surviving disconnects and reconnects.
- **Reconnect handling**: refresh or drop your connection and you rejoin your seat automatically. A player who disconnects mid-turn is auto-skipped so the game never stalls. If the original host is gone when a saved game is re-opened, control passes to whoever is present.
- **Editable config file** — categories, default timer, default letter order and vote time all live in `config.json`.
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

### Option A — Render.com (recommended, free)

1. Push this folder to a **GitHub** repo (or use Render's "deploy from local" via CLI).
2. On <https://render.com> → **New → Web Service** → connect the repo.
3. Settings:
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - Render sets the `PORT` env var automatically; the server already reads `process.env.PORT`.
4. Click **Create Web Service**. In ~1 minute you get a public URL like
   `https://your-app.onrender.com` — share that. WebSockets work over `https`/`wss` out of the box.

> **Persistence note:** free instances use an ephemeral filesystem, so the `data/`
> folder (`leaderboard.json` **and** the saved `games.json`) resets when the service
> restarts/redeploys. The app itself reloads saved games on startup, so to keep
> leaderboard history and resumable games permanently, add a Render **Persistent Disk**
> mounted at the project's `data/` folder (Render → your service → *Disks* → mount path
> `/opt/render/project/src/data`).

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
├─ config.json       # categories & default settings (edit me)
├─ package.json
├─ data/
│  ├─ leaderboard.json   # auto-created; cumulative public scores
│  └─ games.json         # auto-created; saved games (finished & unfinished)
└─ public/
   ├─ index.html
   ├─ style.css
   └─ app.js         # client: UI, i18n (en/he), WebSocket sync
```
