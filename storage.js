// Storage backend for the ABC game.
//
// Two modes, chosen automatically:
//   * DATABASE_URL is set  -> Postgres (e.g. Neon). Survives restarts & redeploys.
//   * DATABASE_URL not set  -> local JSON files in data/ (great for running on your
//                              own machine; no database needed).
//
// The rest of the app doesn't care which mode is active — it just calls
// loadLeaderboard / loadGames on startup and persistLeaderboard / persistGame /
// removeGame on changes. Writes are batched (debounced) so play stays snappy.

import fs from 'node:fs';

export const usingDb = !!process.env.DATABASE_URL;

let mode = 'file';
let pool = null;
let opts = null;

const dirtyLeaders = new Map(); // key -> leaderboard entry
const dirtyGames = new Map();   // id  -> serialized room
const removedGames = new Set(); // ids to delete
let flushTimer = null;

export async function initStorage(options) {
  opts = options;
  if (usingDb) {
    mode = 'db';
    const pg = (await import('pg')).default;
    pool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }, // Neon and most hosted PGs require SSL
      max: 5
    });
    pool.on('error', (err) => console.error('PG pool error:', err.message));
    await pool.query(`
      CREATE TABLE IF NOT EXISTS leaderboard (
        key         TEXT PRIMARY KEY,
        name        TEXT NOT NULL,
        total       INTEGER NOT NULL DEFAULT 0,
        by_category JSONB NOT NULL DEFAULT '{}'::jsonb
      )`);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS games (
        id         TEXT PRIMARY KEY,
        data       JSONB NOT NULL,
        updated_at BIGINT NOT NULL
      )`);
  } else {
    mode = 'file';
    fs.mkdirSync(opts.dataDir, { recursive: true });
  }
}

export async function loadLeaderboard() {
  if (mode === 'db') {
    const { rows } = await pool.query('SELECT key, name, total, by_category FROM leaderboard');
    const players = {};
    for (const r of rows) {
      players[r.key] = { name: r.name, total: Number(r.total), byCategory: r.by_category || {} };
    }
    return { players };
  }
  try { return JSON.parse(fs.readFileSync(opts.leaderboardFile, 'utf8')); }
  catch { return { players: {} }; }
}

export async function loadGames() {
  if (mode === 'db') {
    const { rows } = await pool.query('SELECT data FROM games ORDER BY updated_at DESC');
    return rows.map(r => r.data);
  }
  try { return JSON.parse(fs.readFileSync(opts.gamesFile, 'utf8')).games || []; }
  catch { return []; }
}

export function persistLeaderboard(key, entry) {
  dirtyLeaders.set(key, entry);
  scheduleFlush();
}

export function persistGame(serialized) {
  dirtyGames.set(serialized.id, serialized);
  removedGames.delete(serialized.id);
  scheduleFlush();
}

export function removeGame(id) {
  removedGames.add(id);
  dirtyGames.delete(id);
  scheduleFlush();
}

function scheduleFlush() {
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    flush().catch(err => console.error('Storage flush failed:', err.message));
  }, 400);
}

async function flush() {
  if (mode === 'db') {
    for (const [key, e] of dirtyLeaders) {
      await pool.query(
        `INSERT INTO leaderboard (key, name, total, by_category)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (key) DO UPDATE
           SET name = EXCLUDED.name,
               total = EXCLUDED.total,
               by_category = EXCLUDED.by_category`,
        [key, e.name, e.total, JSON.stringify(e.byCategory)]);
    }
    dirtyLeaders.clear();

    for (const [id, data] of dirtyGames) {
      await pool.query(
        `INSERT INTO games (id, data, updated_at)
         VALUES ($1, $2, $3)
         ON CONFLICT (id) DO UPDATE
           SET data = EXCLUDED.data,
               updated_at = EXCLUDED.updated_at`,
        [id, JSON.stringify(data), data.updatedAt || Date.now()]);
    }
    dirtyGames.clear();

    for (const id of removedGames) await pool.query('DELETE FROM games WHERE id = $1', [id]);
    removedGames.clear();
  } else {
    // File mode: rewrite the whole file from the live in-memory state.
    if (dirtyLeaders.size) {
      fs.writeFileSync(opts.leaderboardFile, JSON.stringify(opts.getLeaderboard(), null, 2));
      dirtyLeaders.clear();
    }
    if (dirtyGames.size || removedGames.size) {
      fs.writeFileSync(opts.gamesFile, JSON.stringify({ games: opts.getGames() }, null, 2));
      dirtyGames.clear();
      removedGames.clear();
    }
  }
}
