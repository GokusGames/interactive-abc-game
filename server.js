// Interactive ABC Game - real-time multiplayer server.
// Single Node process: serves the static frontend over HTTP and syncs
// game state over WebSocket. Persistence goes through storage.js, which uses
// Postgres when DATABASE_URL is set and local JSON files otherwise.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import {
  initStorage, usingDb,
  loadLeaderboard as storageLoadLeaderboard,
  loadGames as storageLoadGames,
  persistLeaderboard, persistGame
} from './storage.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const LEADERBOARD_FILE = path.join(DATA_DIR, 'leaderboard.json');
const GAMES_FILE = path.join(DATA_DIR, 'games.json');

const CONFIG = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const PORT = process.env.PORT || CONFIG.port || 3000;

// ---------------------------------------------------------------------------
// Alphabets & letter modes
// ---------------------------------------------------------------------------
const EN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const HE = 'אבגדהוזחטיכלמנסעפצקרשת'.split('');
// Ъ, Ы and Ь never start a Russian word, so they're excluded like a real word game would.
const RU = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЭЮЯ'.split('');

const MIXED_CATEGORY_ID = 'mixed';
const REAL_CATEGORY_IDS = CONFIG.categories.map(c => c.id).filter(id => id !== MIXED_CATEGORY_ID);

// Picks the category actually in play for a NEW letter: a random real category
// when the room is set to "Mixed Categories", otherwise just the fixed setting.
function pickCategoryFor(room) {
  if (room.settings.category !== MIXED_CATEGORY_ID) return room.settings.category;
  return REAL_CATEGORY_IDS[Math.floor(Math.random() * REAL_CATEGORY_IDS.length)];
}

const LETTER_MODES = {
  'en-az':     { alphabet: EN, order: 'seq' },
  'en-za':     { alphabet: [...EN].reverse(), order: 'seq' },
  'en-random': { alphabet: EN, order: 'random' },
  'he-az':     { alphabet: HE, order: 'seq' },
  'he-za':     { alphabet: [...HE].reverse(), order: 'seq' },
  'he-random': { alphabet: HE, order: 'random' },
  'ru-az':     { alphabet: RU, order: 'seq' },
  'ru-za':     { alphabet: [...RU].reverse(), order: 'seq' },
  'ru-random': { alphabet: RU, order: 'random' }
};

// ---------------------------------------------------------------------------
// Persistent leaderboard (public, cumulative, survives reconnects/restarts)
// ---------------------------------------------------------------------------
let leaderboard = { players: {} }; // populated from storage on startup

function recordPoint(name, categoryId) {
  const key = name.trim().toLowerCase();
  if (!key) return;
  const entry = leaderboard.players[key] || { name: name.trim(), total: 0, byCategory: {} };
  entry.name = name.trim(); // keep latest capitalization
  entry.total += 1;
  entry.byCategory[categoryId] = (entry.byCategory[categoryId] || 0) + 1;
  leaderboard.players[key] = entry;
  persistLeaderboard(key, entry);
}

function leaderboardPayload() {
  const players = Object.values(leaderboard.players)
    .sort((a, b) => b.total - a.total)
    .slice(0, 100);
  return { players, categories: CONFIG.categories };
}

// ---------------------------------------------------------------------------
// Persistent games (finished & unfinished survive disconnects and restarts)
// ---------------------------------------------------------------------------
function serializeRoom(room) {
  return {
    id: room.id,
    hostId: room.hostId,
    coHosts: [...room.coHosts],
    settings: room.settings,
    phase: room.phase,
    turnOrder: room.turnOrder,
    currentIdx: room.currentIdx,
    currentLetter: room.currentLetter,
    usedLetters: room.usedLetters,
    letterPool: room.letterPool,
    failedThisLetter: [...room.failedThisLetter],
    unsolvedLetters: room.unsolvedLetters,
    currentCategory: room.currentCategory,
    lastResult: room.lastResult,
    createdAt: room.createdAt,
    updatedAt: room.updatedAt,
    players: [...room.players.values()].map(p => ({ id: p.id, name: p.name, score: p.score }))
  };
}

// Snapshot of every listable game, used by storage's file mode to rewrite the file.
function allSerializedGames() {
  return [...rooms.values()]
    .filter(isListable)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 200)
    .map(serializeRoom);
}

function reconstructRoom(g) {
  const room = {
    id: g.id,
    hostId: g.hostId,
    coHosts: new Set(g.coHosts || []),
    players: new Map(),
    settings: g.settings,
    // Any game that was mid-turn when the server stopped comes back paused.
    phase: (g.phase === 'answering' || g.phase === 'voting') ? 'paused' : g.phase,
    turnOrder: g.turnOrder || [],
    currentIdx: g.currentIdx || 0,
    currentLetter: g.currentLetter || null,
    usedLetters: g.usedLetters || [],
    letterPool: g.letterPool || [],
    currentAnswer: null,
    votes: {},
    failedThisLetter: new Set(g.failedThisLetter || []),
    unsolvedLetters: g.unsolvedLetters || [],
    currentCategory: g.currentCategory || null,
    lastResult: g.lastResult || null,
    timerEndsAt: null,
    timer: null,
    voteTimer: null,
    createdAt: g.createdAt || Date.now(),
    updatedAt: g.updatedAt || Date.now()
  };
  for (const p of (g.players || [])) {
    room.players.set(p.id, { id: p.id, name: p.name, score: p.score, connected: false, ws: null });
  }
  return room;
}

async function restoreGames() {
  const list = await storageLoadGames();
  for (const g of list) {
    const room = reconstructRoom(g);
    rooms.set(room.id, room);
  }
  console.log(`Loaded ${rooms.size} saved game(s).`);
}

function gamesListPayload() {
  const games = [...rooms.values()]
    .filter(isListable)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 50)
    .map(r => ({
      id: r.id,
      phase: r.phase,
      category: r.settings.category,
      letterMode: r.settings.letterMode,
      used: r.usedLetters.length,
      total: r.usedLetters.length + r.letterPool.length,
      updatedAt: r.updatedAt,
      players: [...r.players.values()]
        .sort((a, b) => b.score - a.score)
        .map(p => ({ name: p.name, score: p.score }))
    }));
  return { type: 'games', games };
}

// ---------------------------------------------------------------------------
// Rooms
// ---------------------------------------------------------------------------
/** @type {Map<string, Room>} */
const rooms = new Map();

function makeRoomId() {
  let id;
  do {
    id = crypto.randomBytes(3).toString('hex').toUpperCase(); // 6 hex chars
  } while (rooms.has(id));
  return id;
}

function createRoom(hostName) {
  const room = {
    id: makeRoomId(),
    hostId: null,
    coHosts: new Set(), // player ids with full host powers
    players: new Map(), // playerId -> { id, name, score, connected, ws }
    settings: {
      category: CONFIG.defaultSettings.category || CONFIG.categories[0].id,
      letterMode: CONFIG.defaultSettings.letterMode,
      turnSeconds: CONFIG.defaultSettings.turnSeconds
    },
    phase: 'lobby', // lobby | answering | voting | paused | ended
    turnOrder: [],
    currentIdx: 0,
    currentLetter: null,
    usedLetters: [],
    letterPool: [],
    currentAnswer: null,
    votes: {}, // voterId -> 'approve' | 'reject'
    failedThisLetter: new Set(), // player ids who already missed the current letter
    unsolvedLetters: [], // letters nobody managed to answer
    currentCategory: null, // the category actually in play for this letter (random pick when settings.category === 'mixed')
    lastResult: null, // { letter, name, answer, success }
    timerEndsAt: null,
    timer: null,
    voteTimer: null,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  rooms.set(room.id, room);
  return room;
}

// A game is worth persisting / listing once it has actually started.
function isListable(room) {
  return room.phase !== 'lobby';
}
function touch(room) { room.updatedAt = Date.now(); }

function clearTimers(room) {
  if (room.timer) { clearTimeout(room.timer); room.timer = null; }
  if (room.voteTimer) { clearTimeout(room.voteTimer); room.voteTimer = null; }
  room.timerEndsAt = null;
}

function connectedPlayers(room) {
  return [...room.players.values()].filter(p => p.connected);
}

// The primary host and any co-hosts share the same powers.
function canHost(room, playerId) {
  return playerId === room.hostId || room.coHosts.has(playerId);
}

// Hand the primary host role to someone present (prefer an existing co-host).
function reassignHost(room, joiningId) {
  const coHost = [...room.coHosts].map(id => room.players.get(id)).find(p => p && p.connected);
  const next = coHost || connectedPlayers(room)[0] || (joiningId && room.players.get(joiningId));
  if (next) { room.hostId = next.id; room.coHosts.delete(next.id); }
}

// True while the named host OR any co-host is actually connected. As long as
// this holds, nobody's "hostId" should ever be touched — a co-host already has
// full powers via canHost(), so a brief drop by the primary host (a heartbeat
// miss, a phone screen lock, a wifi blip) must not silently and permanently
// hand the room over to someone else.
function anyoneInControl(room) {
  const host = room.players.get(room.hostId);
  if (host && host.connected) return true;
  for (const id of room.coHosts) {
    const p = room.players.get(id);
    if (p && p.connected) return true;
  }
  return false;
}

function currentPlayer(room) {
  const id = room.turnOrder[room.currentIdx];
  return room.players.get(id) || null;
}

function eligibleVoters(room) {
  const cur = room.turnOrder[room.currentIdx];
  return connectedPlayers(room).filter(p => p.id !== cur);
}

function categoryName(id, lang) {
  const c = CONFIG.categories.find(c => c.id === id);
  return c ? (c[lang] || c.en) : id;
}

// ---------------------------------------------------------------------------
// State snapshot sent to clients
// ---------------------------------------------------------------------------
function snapshot(room) {
  const cur = currentPlayer(room);
  return {
    type: 'state',
    room: {
      id: room.id,
      hostId: room.hostId,
      coHosts: [...room.coHosts],
      phase: room.phase,
      settings: room.settings,
      players: [...room.players.values()].map(p => ({
        id: p.id, name: p.name, score: p.score, connected: p.connected
      })),
      currentPlayerId: cur ? cur.id : null,
      currentLetter: room.currentLetter,
      currentCategory: room.currentCategory,
      usedLetters: room.usedLetters,
      remaining: room.letterPool.length,
      totalLetters: room.usedLetters.length + room.letterPool.length,
      currentAnswer: room.phase === 'voting' ? room.currentAnswer : null,
      votes: Object.keys(room.votes).length,
      eligibleVoters: eligibleVoters(room).length,
      lastResult: room.lastResult,
      timerEndsAt: room.timerEndsAt,
      retryFailedCount: room.failedThisLetter.size,
      unsolvedLetters: room.unsolvedLetters
    }
  };
}

function broadcast(room) {
  const msg = JSON.stringify(snapshot(room));
  for (const p of room.players.values()) {
    if (p.connected && p.ws && p.ws.readyState === 1) {
      p.ws.send(msg);
    }
  }
  if (isListable(room)) { touch(room); persistGame(serializeRoom(room)); }
}

function send(ws, obj) {
  if (ws && ws.readyState === 1) ws.send(JSON.stringify(obj));
}

// ---------------------------------------------------------------------------
// Game flow
// ---------------------------------------------------------------------------
function startGame(room) {
  const mode = LETTER_MODES[room.settings.letterMode] || LETTER_MODES['en-az'];
  room.letterPool = [...mode.alphabet];
  room.usedLetters = [];
  room.currentLetter = null;
  room.lastResult = null;
  room.failedThisLetter = new Set();
  room.unsolvedLetters = [];
  room.currentCategory = null;
  // Reset per-game scores; snake through connected players.
  room.turnOrder = connectedPlayers(room).map(p => p.id);
  for (const p of room.players.values()) p.score = 0;
  room.currentIdx = 0;
  startTurn(room);
}

// Moves room.currentIdx forward to the next player who is connected and (if a
// failedSet is given) hasn't already missed the current letter. Returns false
// if nobody in the rotation qualifies.
function advanceToEligiblePlayer(room, failedSet) {
  if (room.turnOrder.length === 0) return false;
  let guard = room.turnOrder.length;
  while (guard-- > 0) {
    const pid = room.turnOrder[room.currentIdx];
    const p = room.players.get(pid);
    if (p && p.connected && (!failedSet || !failedSet.has(pid))) return true;
    room.currentIdx = (room.currentIdx + 1) % room.turnOrder.length;
  }
  return false;
}

function takeLetter(room) {
  const mode = LETTER_MODES[room.settings.letterMode] || LETTER_MODES['en-az'];
  if (room.letterPool.length === 0) return null;
  let letter;
  if (mode.order === 'random') {
    const i = Math.floor(Math.random() * room.letterPool.length);
    letter = room.letterPool.splice(i, 1)[0];
  } else {
    letter = room.letterPool.shift();
  }
  return letter;
}

// keepLetter=true re-presents the current letter to the next eligible player
// (a retry after someone missed it) instead of drawing a new one.
function startTurn(room, keepLetter = false) {
  clearTimers(room);
  room.currentAnswer = null;
  room.votes = {};

  // End if nobody is connected.
  if (connectedPlayers(room).length === 0) return endGame(room);

  const failedSet = keepLetter ? room.failedThisLetter : null;
  if (!advanceToEligiblePlayer(room, failedSet)) {
    // Nobody left who hasn't already missed this letter (shouldn't normally
    // happen since resolveTurn checks exhaustion first) — fall back to anyone connected.
    advanceToEligiblePlayer(room, null);
  }

  if (!keepLetter) {
    const letter = takeLetter(room);
    if (letter == null) return endGame(room);
    room.currentLetter = letter;
    room.usedLetters.push(letter);
    room.failedThisLetter = new Set();
    room.currentCategory = pickCategoryFor(room); // fresh pick per letter; retries keep it
  }

  room.phase = 'answering';
  room.timerEndsAt = Date.now() + room.settings.turnSeconds * 1000;
  room.timer = setTimeout(() => resolveTurn(room, false), room.settings.turnSeconds * 1000);
  broadcast(room);
}

function submitAnswer(room, playerId, text) {
  if (room.phase !== 'answering') return;
  const cur = room.turnOrder[room.currentIdx];
  if (playerId !== cur) return;
  clearTimers(room);
  room.currentAnswer = String(text || '').slice(0, 100);
  room.phase = 'voting';
  room.votes = {};
  // No timer while waiting for approval — voting resolves only once every
  // eligible voter has weighed in (or the host force-skips). If nobody is
  // eligible to vote, the answering player self-resolves (buttons shown).
  broadcast(room);
}

function castVote(room, voterId, value) {
  if (room.phase !== 'voting') return;
  const cur = room.turnOrder[room.currentIdx];
  if (voterId === cur) return; // current player can't vote (unless self-resolving)
  const voter = room.players.get(voterId);
  if (!voter || !voter.connected) return;
  if (value !== 'approve' && value !== 'reject') return;
  room.votes[voterId] = value;
  if (Object.keys(room.votes).length >= eligibleVoters(room).length) {
    tallyVotes(room);
  } else {
    broadcast(room);
  }
}

function tallyVotes(room) {
  if (room.phase !== 'voting') return;
  const values = Object.values(room.votes);
  const approve = values.filter(v => v === 'approve').length;
  const reject = values.filter(v => v === 'reject').length;
  const success = approve > 0 && approve >= reject;
  resolveTurn(room, success);
}

// Self-resolve when the answerer is the only connected player.
function selfResolve(room, playerId, success) {
  if (room.phase !== 'voting') return;
  const cur = room.turnOrder[room.currentIdx];
  if (playerId !== cur) return;
  if (eligibleVoters(room).length > 0) return;
  resolveTurn(room, !!success);
}

function hostSkip(room, playerId) {
  if (!canHost(room, playerId)) return;
  if (room.phase !== 'answering' && room.phase !== 'voting') return;
  resolveTurn(room, false);
}

// A host promotes/demotes another player to co-host (same powers).
function setCoHost(room, requesterId, targetId, value) {
  if (!canHost(room, requesterId)) return;      // only hosts can assign
  if (!room.players.has(targetId)) return;
  if (targetId === room.hostId) return;         // the primary host can't be toggled
  if (value) room.coHosts.add(targetId);
  else room.coHosts.delete(targetId);
  broadcast(room);
}

function resolveTurn(room, success) {
  clearTimers(room);
  const player = currentPlayer(room);

  if (!player) {
    room.currentIdx = (room.currentIdx + 1) % Math.max(room.turnOrder.length, 1);
    return startTurn(room);
  }

  room.lastResult = {
    letter: room.currentLetter,
    name: player.name,
    answer: room.currentAnswer,
    success
  };

  if (success) {
    player.score += 1;
    recordPoint(player.name, room.currentCategory || room.settings.category);
    room.currentIdx = (room.currentIdx + 1) % Math.max(room.turnOrder.length, 1);
    return startTurn(room); // draw a fresh letter
  }

  // Miss: this letter now goes to the next player instead of moving on,
  // unless everyone connected has already missed it.
  room.failedThisLetter.add(player.id);
  room.currentIdx = (room.currentIdx + 1) % Math.max(room.turnOrder.length, 1);

  const activeCount = connectedPlayers(room).length;
  const exhausted = activeCount === 0 || room.failedThisLetter.size >= activeCount;
  if (exhausted) {
    if (room.currentLetter && !room.unsolvedLetters.includes(room.currentLetter)) {
      room.unsolvedLetters.push(room.currentLetter);
    }
    room.failedThisLetter = new Set();
    startTurn(room); // draw a fresh letter
  } else {
    startTurn(room, true); // retry: same letter, next eligible player
  }
}

function endGame(room) {
  clearTimers(room);
  room.phase = 'ended';
  room.currentLetter = null;
  broadcast(room);
}

// Host finishes the game early (points already banked per turn).
function finishGame(room, playerId) {
  if (!canHost(room, playerId)) return;
  if (room.phase === 'ended') return;
  endGame(room);
}

// Host pauses to continue later — state is frozen and saved to disk.
function pauseGame(room, playerId) {
  if (!canHost(room, playerId)) return;
  if (room.phase !== 'answering' && room.phase !== 'voting') return;
  clearTimers(room);
  room.currentAnswer = null;
  room.votes = {};
  room.phase = 'paused';
  broadcast(room);
}

// Host resumes a paused game from the same letter / same player.
function resumeGame(room, playerId) {
  if (!canHost(room, playerId)) return;
  if (room.phase !== 'paused') return;
  if (connectedPlayers(room).length === 0) return;
  if (room.currentLetter) {
    // Re-enter the answering phase for the letter that was in play.
    clearTimers(room);
    room.currentAnswer = null;
    room.votes = {};
    // Make sure the turn points at someone who is here and hasn't already missed it.
    if (!advanceToEligiblePlayer(room, room.failedThisLetter)) {
      advanceToEligiblePlayer(room, null);
    }
    room.phase = 'answering';
    room.timerEndsAt = Date.now() + room.settings.turnSeconds * 1000;
    room.timer = setTimeout(() => resolveTurn(room, false), room.settings.turnSeconds * 1000);
    broadcast(room);
  } else {
    startTurn(room);
  }
}

// ---------------------------------------------------------------------------
// WebSocket handling
// ---------------------------------------------------------------------------
function handleMessage(ws, ctx, data) {
  let msg;
  try { msg = JSON.parse(data); } catch { return; }

  switch (msg.type) {
    case 'create': {
      // Creating a new room while already in one (e.g. from the Home overlay)
      // must leave the old room properly, not just silently abandon it.
      if (ctx.room) leaveRoom(ctx.room, ctx.playerId);
      const room = createRoom();
      const player = joinRoom(room, ws, ctx, msg.playerId, msg.name);
      room.hostId = player.id;
      if (msg.settings) applySettings(room, player.id, msg.settings);
      send(ws, { type: 'joined', roomId: room.id, playerId: player.id, hostId: room.hostId });
      broadcast(room);
      break;
    }
    case 'join': {
      const room = rooms.get((msg.roomId || '').toUpperCase());
      if (!room) return send(ws, { type: 'error', code: 'no_room', message: 'Room not found' });
      if (ctx.room && ctx.room.id !== room.id) leaveRoom(ctx.room, ctx.playerId);
      const player = joinRoom(room, ws, ctx, msg.playerId, msg.name);
      if (!room.hostId) room.hostId = player.id;
      send(ws, { type: 'joined', roomId: room.id, playerId: player.id, hostId: room.hostId });
      send(ws, { type: 'leaderboard', ...leaderboardPayload() });
      broadcast(room);
      // Spectators of finished games aren't in the broadcast roster.
      if (!room.players.has(player.id)) send(ws, snapshot(room));
      break;
    }
    case 'settings': {
      const room = ctx.room;
      if (room) { applySettings(room, ctx.playerId, msg.settings); broadcast(room); }
      break;
    }
    case 'start': {
      const room = ctx.room;
      if (room && canHost(room, ctx.playerId) && connectedPlayers(room).length >= 1) {
        startGame(room);
      }
      break;
    }
    case 'setCoHost':
      if (ctx.room) setCoHost(ctx.room, ctx.playerId, msg.targetId, !!msg.value);
      break;
    case 'answer':
      if (ctx.room) submitAnswer(ctx.room, ctx.playerId, msg.text);
      break;
    case 'vote':
      if (ctx.room) castVote(ctx.room, ctx.playerId, msg.value);
      break;
    case 'selfResolve':
      if (ctx.room) selfResolve(ctx.room, ctx.playerId, msg.success);
      break;
    case 'skip':
      if (ctx.room) hostSkip(ctx.room, ctx.playerId);
      break;
    case 'pause':
      if (ctx.room) pauseGame(ctx.room, ctx.playerId);
      break;
    case 'finish':
      if (ctx.room) finishGame(ctx.room, ctx.playerId);
      break;
    case 'resume':
      if (ctx.room) resumeGame(ctx.room, ctx.playerId);
      break;
    case 'games':
      send(ws, gamesListPayload());
      break;
    case 'restart': {
      const room = ctx.room;
      if (room && canHost(room, ctx.playerId)) {
        room.phase = 'lobby';
        room.lastResult = null;
        clearTimers(room);
        broadcast(room);
      }
      break;
    }
    case 'leaderboard':
      send(ws, { type: 'leaderboard', ...leaderboardPayload() });
      break;
  }
}

function applySettings(room, playerId, settings) {
  if (!canHost(room, playerId)) return;
  if (room.phase !== 'lobby') return;
  if (settings.category && CONFIG.categories.some(c => c.id === settings.category)) {
    room.settings.category = settings.category;
  }
  if (settings.letterMode && LETTER_MODES[settings.letterMode]) {
    room.settings.letterMode = settings.letterMode;
  }
  if (settings.turnSeconds) {
    const t = parseInt(settings.turnSeconds, 10);
    if (t >= 5 && t <= 120) room.settings.turnSeconds = t;
  }
}

function joinRoom(room, ws, ctx, playerId, name) {
  let player = playerId && room.players.get(playerId);
  if (player) {
    // Reconnect: reattach socket.
    if (player.ws && player.ws !== ws) try { player.ws.close(); } catch {}
    player.ws = ws;
    player.connected = true;
    if (name) player.name = String(name).slice(0, 24);
  } else {
    player = {
      id: playerId || crypto.randomBytes(8).toString('hex'),
      name: String(name || 'Player').slice(0, 24),
      score: 0,
      connected: true,
      ws
    };
    // A newcomer opening a finished game just spectates — don't touch its roster.
    if (room.phase === 'ended') {
      ctx.room = room;
      ctx.playerId = player.id;
      return player;
    }
    room.players.set(player.id, player);
    // If the game is already running, add the newcomer to the rotation.
    if (room.phase !== 'lobby' && !room.turnOrder.includes(player.id)) {
      room.turnOrder.push(player.id);
    }
  }
  // Only reassign if truly nobody with host powers is connected right now
  // (e.g. a game re-opened from the list after a restart). A host or co-host
  // who is merely mid-reconnect keeps their role.
  if (!anyoneInControl(room)) reassignHost(room, player.id);
  ctx.room = room;
  ctx.playerId = player.id;
  return player;
}

// Marks a player as gone from a room — used both for a real socket close
// (handleDisconnect) and when the SAME connection moves to a different room
// (creating or joining elsewhere), so the old room never keeps showing them
// as "connected" once they've moved on.
function leaveRoom(room, playerId) {
  const player = room.players.get(playerId);
  if (!player) return;
  player.connected = false;
  player.ws = null;

  // Only reassign if that leaves NOBODY with host powers connected.
  if (!anyoneInControl(room)) reassignHost(room);

  // If the leaving player was mid-turn, auto-skip to keep the game moving.
  const cur = room.turnOrder[room.currentIdx];
  if ((room.phase === 'answering' || room.phase === 'voting') && cur === player.id) {
    resolveTurn(room, false);
  } else if (room.phase === 'voting') {
    // Their pending vote may have been the last one outstanding.
    if (Object.keys(room.votes).length >= eligibleVoters(room).length && eligibleVoters(room).length > 0) {
      tallyVotes(room);
    } else {
      broadcast(room);
    }
  } else {
    broadcast(room);
  }

  // Discard rooms that never started and are now empty. Games that have started
  // are kept (in memory and on disk) so they stay in the games list and can be
  // resumed later.
  if (connectedPlayers(room).length === 0 && !isListable(room)) {
    setTimeout(() => {
      if (connectedPlayers(room).length === 0 && !isListable(room)) {
        clearTimers(room);
        rooms.delete(room.id);
      }
    }, 5 * 60 * 1000);
  }
}

function handleDisconnect(ctx) {
  if (!ctx.room) return;
  leaveRoom(ctx.room, ctx.playerId);
}

// ---------------------------------------------------------------------------
// HTTP static server
// ---------------------------------------------------------------------------
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  if (req.url === '/config') {
    res.writeHead(200, { 'Content-Type': MIME['.json'] });
    res.end(JSON.stringify({
      categories: CONFIG.categories,
      defaultSettings: CONFIG.defaultSettings,
      letterModes: Object.keys(LETTER_MODES)
    }));
    return;
  }

  let urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  const filePath = path.join(PUBLIC_DIR, path.normalize(urlPath));
  if (!filePath.startsWith(PUBLIC_DIR)) { res.writeHead(403); res.end(); return; }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      // SPA-style fallback so shared /room links load index.html.
      fs.readFile(path.join(PUBLIC_DIR, 'index.html'), (e2, html) => {
        if (e2) { res.writeHead(404); res.end('Not found'); return; }
        res.writeHead(200, { 'Content-Type': MIME['.html'] });
        res.end(html);
      });
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
    res.end(content);
  });
});

const wss = new WebSocketServer({ server });
wss.on('connection', (ws) => {
  const ctx = { room: null, playerId: null };
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  ws.on('message', (data) => {
    try { handleMessage(ws, ctx, data); }
    catch (err) { console.error('message error', err); }
  });
  ws.on('close', () => handleDisconnect(ctx));
  ws.on('error', () => {});
});

// Heartbeat: drop dead sockets so disconnects are detected promptly.
const heartbeat = setInterval(() => {
  wss.clients.forEach((ws) => {
    if (ws.isAlive === false) return ws.terminate();
    ws.isAlive = false;
    try { ws.ping(); } catch {}
  });
}, 30000);
wss.on('close', () => clearInterval(heartbeat));

async function main() {
  await initStorage({
    dataDir: DATA_DIR,
    leaderboardFile: LEADERBOARD_FILE,
    gamesFile: GAMES_FILE,
    getLeaderboard: () => leaderboard,
    getGames: () => allSerializedGames()
  });
  leaderboard = await storageLoadLeaderboard();
  await restoreGames();
  console.log(`Storage: ${usingDb ? 'Postgres (DATABASE_URL)' : 'local JSON files'}`);
  server.listen(PORT, () => {
    console.log(`ABC game running on http://localhost:${PORT}`);
  });
}

main().catch(err => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
