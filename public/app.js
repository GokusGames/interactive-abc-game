// Interactive ABC Game - frontend client.
'use strict';

// ---------------------------------------------------------------------------
// i18n
// ---------------------------------------------------------------------------
const I18N = {
  en: {
    title: '🔤 ABC Game',
    leaderboard: 'Leaderboard',
    your_room: 'Your Room',
    back_to_room: 'Back to Room',
    create_new_room: '+ Create New Room',
    confirm_leave_room: 'This will leave your current room. Create a new one anyway?',
    welcome: 'Interactive ABC Game',
    tagline: 'Pick a category, race through the alphabet, score points with friends.',
    your_name: 'Your name',
    create_game: 'Create Game',
    join_game: 'Join Game',
    joining_room: 'Joining room',
    or: 'or',
    join: 'Join',
    room_code: 'Room code',
    copy_link: 'Copy invite link',
    players: 'Players',
    settings: 'Game settings',
    category: 'Category',
    letter_mode: 'Letter order',
    turn_timer: 'Turn timer',
    seconds_short: 's',
    start_game: 'Start Game',
    waiting_host: 'Waiting for the host to start…',
    submit: 'Submit',
    approve: '✓ Correct',
    reject: '✗ Skip / Fail',
    scoreboard: 'Scoreboard',
    host_skip: 'Skip turn',
    game_over: 'Game Over',
    play_again: 'Play Again',
    home: 'Home',
    waiting_restart: 'Waiting for the host…',
    games: 'Games',
    games_played: 'Games',
    games_hint: 'Open a finished game to review it, or continue an unfinished one from where it stopped.',
    pause_game: 'Pause · continue later',
    finish_game: 'Finish game',
    game_paused: 'Game Paused',
    paused_note: 'The game is saved. Resume any time from the same spot.',
    resume: 'Resume Game',
    waiting_resume: 'Waiting for the host to resume…',
    status_finished: 'Finished',
    status_paused: 'Paused',
    status_active: 'In progress',
    continue_game: 'Continue',
    review_game: 'Review',
    no_games: 'No games yet. Create one to get started!',
    players_n: '%d players',
    cohost: 'co-host',
    make_cohost: '+ co-host',
    remove_cohost: '− co-host',
    retry_note: 'This letter was missed — %d/%d have tried it',
    unsolved_letters: 'Letters nobody got',
    global_leaderboard: 'Global Leaderboard',
    filter_category: 'Filter by category',
    overall: 'Overall',
    host: 'host',
    your_turn: 'Your turn! Type a word for the letter',
    turn_of: "It's %s's turn",
    waiting_answer: 'Waiting for %s to answer…',
    vote_prompt: 'Did %s answer correctly?',
    your_answer_voted: 'Others are voting on your answer…',
    votes_in: '%d / %d votes in',
    self_resolve: 'No other players to vote — mark it yourself:',
    correct: 'Correct!',
    skipped: 'Skipped',
    winner_is: 'Winner: ',
    tie: "It's a tie!",
    copied: 'Link copied!',
    name_required: 'Please enter your name',
    connecting: 'Connecting…',
    reconnecting: 'Reconnecting…',
    disconnected: 'Disconnected',
    room_not_found: 'Room not found',
    points: 'pts',
    letters_left: 'letters left',
    letter_modes: {
      'en-az': 'A → Z', 'en-za': 'Z → A', 'en-random': 'Random (A–Z)',
      'he-az': 'א → ת', 'he-za': 'ת → א', 'he-random': 'Random (א–ת)',
      'ru-az': 'А → Я', 'ru-za': 'Я → А', 'ru-random': 'Random (А–Я)'
    }
  },
  he: {
    title: '🔤 משחק א״ב',
    leaderboard: 'טבלת שיאים',
    your_room: 'החדר שלך',
    back_to_room: 'חזרה לחדר',
    create_new_room: '+ פתח חדר חדש',
    confirm_leave_room: 'פעולה זו תוציא אותך מהחדר הנוכחי. לפתוח חדר חדש בכל זאת?',
    welcome: 'משחק א״ב אינטראקטיבי',
    tagline: 'בחרו קטגוריה, רוצו על האותיות, וצברו נקודות עם חברים.',
    your_name: 'השם שלך',
    create_game: 'צור משחק',
    join_game: 'הצטרף למשחק',
    joining_room: 'מצטרף לחדר',
    or: 'או',
    join: 'הצטרף',
    room_code: 'קוד חדר',
    copy_link: 'העתק קישור הזמנה',
    players: 'שחקנים',
    settings: 'הגדרות משחק',
    category: 'קטגוריה',
    letter_mode: 'סדר אותיות',
    turn_timer: 'טיימר לתור',
    seconds_short: ' שנ׳',
    start_game: 'התחל משחק',
    waiting_host: 'ממתין למנחה שיתחיל…',
    submit: 'שלח',
    approve: '✓ נכון',
    reject: '✗ דלג / נכשל',
    scoreboard: 'טבלת ניקוד',
    host_skip: 'דלג על התור',
    game_over: 'המשחק נגמר',
    play_again: 'שחק שוב',
    home: 'דף הבית',
    waiting_restart: 'ממתין למנחה…',
    games: 'משחקים',
    games_played: 'משחקים',
    games_hint: 'פתחו משחק שהסתיים כדי לצפות בו, או המשיכו משחק לא גמור מהנקודה שבה עצר.',
    pause_game: 'השהה · המשך אחר כך',
    finish_game: 'סיים משחק',
    game_paused: 'המשחק מושהה',
    paused_note: 'המשחק נשמר. אפשר להמשיך בכל רגע מאותה נקודה.',
    resume: 'המשך משחק',
    waiting_resume: 'ממתין למנחה שימשיך…',
    status_finished: 'הסתיים',
    status_paused: 'מושהה',
    status_active: 'בתהליך',
    continue_game: 'המשך',
    review_game: 'צפייה',
    no_games: 'אין עדיין משחקים. צרו אחד כדי להתחיל!',
    players_n: '%d שחקנים',
    cohost: 'מנחה-משנה',
    make_cohost: '+ מנחה',
    remove_cohost: '− מנחה',
    retry_note: 'האות הזו פוספסה — %d/%d כבר ניסו',
    unsolved_letters: 'אותיות שאף אחד לא פתר',
    global_leaderboard: 'טבלת שיאים כללית',
    filter_category: 'סינון לפי קטגוריה',
    overall: 'כללי',
    host: 'מנחה',
    your_turn: 'תורך! כתוב מילה לאות',
    turn_of: 'תורו של %s',
    waiting_answer: 'ממתינים ש-%s יענה…',
    vote_prompt: 'האם %s ענה נכון?',
    your_answer_voted: 'השאר מצביעים על התשובה שלך…',
    votes_in: '%d / %d הצביעו',
    self_resolve: 'אין שחקנים אחרים להצבעה — סמן בעצמך:',
    correct: 'נכון!',
    skipped: 'דילוג',
    winner_is: 'המנצח: ',
    tie: 'תיקו!',
    copied: 'הקישור הועתק!',
    name_required: 'נא להזין שם',
    connecting: 'מתחבר…',
    reconnecting: 'מתחבר מחדש…',
    disconnected: 'מנותק',
    room_not_found: 'החדר לא נמצא',
    points: 'נק׳',
    letters_left: 'אותיות נותרו',
    letter_modes: {
      'en-az': 'A → Z', 'en-za': 'Z → A', 'en-random': 'רנדומלי (A–Z)',
      'he-az': 'א → ת', 'he-za': 'ת → א', 'he-random': 'רנדומלי (א–ת)',
      'ru-az': 'А → Я', 'ru-za': 'Я → А', 'ru-random': 'רנדומלי (А–Я)'
    }
  },
  ru: {
    title: '🔤 Игра Алфавит',
    leaderboard: 'Таблица лидеров',
    your_room: 'Ваша комната',
    back_to_room: 'Вернуться в комнату',
    create_new_room: '+ Создать новую комнату',
    confirm_leave_room: 'Вы покинете текущую комнату. Всё равно создать новую?',
    welcome: 'Интерактивная игра "Алфавит"',
    tagline: 'Выберите категорию, пройдите весь алфавит и зарабатывайте очки с друзьями.',
    your_name: 'Ваше имя',
    create_game: 'Создать игру',
    join_game: 'Присоединиться',
    joining_room: 'Вход в комнату',
    or: 'или',
    join: 'Войти',
    room_code: 'Код комнаты',
    copy_link: 'Скопировать ссылку',
    players: 'Игроки',
    settings: 'Настройки игры',
    category: 'Категория',
    letter_mode: 'Порядок букв',
    turn_timer: 'Таймер хода',
    seconds_short: ' сек',
    start_game: 'Начать игру',
    waiting_host: 'Ожидание начала от ведущего…',
    submit: 'Отправить',
    approve: '✓ Верно',
    reject: '✗ Пропустить / Неверно',
    scoreboard: 'Таблица очков',
    host_skip: 'Пропустить ход',
    game_over: 'Игра окончена',
    play_again: 'Играть снова',
    home: 'На главную',
    waiting_restart: 'Ожидание ведущего…',
    games: 'Игры',
    games_played: 'Игры',
    games_hint: 'Откройте завершённую игру, чтобы посмотреть результат, или продолжите незавершённую с того места, где остановились.',
    pause_game: 'Пауза · продолжить позже',
    finish_game: 'Завершить игру',
    game_paused: 'Игра на паузе',
    paused_note: 'Игра сохранена. Продолжить можно в любой момент с того же места.',
    resume: 'Продолжить игру',
    waiting_resume: 'Ожидание ведущего, чтобы продолжить…',
    status_finished: 'Завершена',
    status_paused: 'На паузе',
    status_active: 'В процессе',
    continue_game: 'Продолжить',
    review_game: 'Просмотр',
    no_games: 'Пока нет игр. Создайте первую!',
    players_n: '%d игроков',
    cohost: 'со-ведущий',
    make_cohost: '+ со-ведущий',
    remove_cohost: '− со-ведущий',
    retry_note: 'Эту букву пропустили — %d/%d уже пробовали',
    unsolved_letters: 'Буквы, которые никто не отгадал',
    global_leaderboard: 'Общая таблица лидеров',
    filter_category: 'Фильтр по категории',
    overall: 'Все категории',
    host: 'ведущий',
    your_turn: 'Ваш ход! Введите слово на букву',
    turn_of: 'Ход игрока %s',
    waiting_answer: 'Ожидание ответа от %s…',
    vote_prompt: 'Правильно ли ответил(а) %s?',
    your_answer_voted: 'Остальные голосуют за ваш ответ…',
    votes_in: '%d / %d проголосовали',
    self_resolve: 'Нет других игроков для голосования — отметьте сами:',
    correct: 'Верно!',
    skipped: 'Пропущено',
    winner_is: 'Победитель: ',
    tie: 'Ничья!',
    copied: 'Ссылка скопирована!',
    name_required: 'Пожалуйста, введите имя',
    connecting: 'Подключение…',
    reconnecting: 'Переподключение…',
    disconnected: 'Отключено',
    room_not_found: 'Комната не найдена',
    points: 'очк.',
    letters_left: 'букв осталось',
    letter_modes: {
      'en-az': 'A → Z', 'en-za': 'Z → A', 'en-random': 'Случайно (A–Z)',
      'he-az': 'א → ת', 'he-za': 'ת → א', 'he-random': 'Случайно (א–ת)',
      'ru-az': 'А → Я', 'ru-za': 'Я → А', 'ru-random': 'Случайно (А–Я)'
    }
  }
};

let lang = localStorage.getItem('abc_lang') || 'en';
function t(key) { return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key; }
function fmt(str, ...args) { let i = 0; return str.replace(/%[sd]/g, () => args[i++]); }

function applyI18n() {
  document.documentElement.lang = lang;
  document.body.classList.toggle('rtl', lang === 'he');
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
}

// ---------------------------------------------------------------------------
// Identity & state
// ---------------------------------------------------------------------------
const $ = (id) => document.getElementById(id);
let playerId = localStorage.getItem('abc_playerId');
if (!playerId) {
  playerId = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2));
  localStorage.setItem('abc_playerId', playerId);
}
let myName = localStorage.getItem('abc_name') || '';
let config = null;
let state = null;      // latest room snapshot
let ws = null;
let wsReady = false;
let pendingJoin = null; // { mode:'create'|'join', roomId }
let myRoomId = null; // set once we're in a room, used to auto-rejoin after a drop
let homeOverlay = false; // viewing "Home" while still connected to a room
let hasVoted = false;
let lastPhaseKey = '';

const params = new URLSearchParams(location.search);
const urlRoom = (params.get('room') || '').toUpperCase();

// ---------------------------------------------------------------------------
// WebSocket
// ---------------------------------------------------------------------------
function connect() {
  const proto = location.protocol === 'https:' ? 'wss' : 'ws';
  ws = new WebSocket(`${proto}://${location.host}`);
  ws.onopen = () => {
    wsReady = true;
    if (pendingJoin) {
      doJoin(pendingJoin);
    } else if (myRoomId) {
      // Raw WebSocket reconnect after a drop (network blip, phone lock, etc).
      // Re-announce ourselves so the server marks us connected again — without
      // this, a brief disconnect could look permanent and hand off host powers.
      sendWs({ type: 'join', roomId: myRoomId, playerId, name: myName });
    }
  };
  ws.onmessage = (ev) => {
    let msg; try { msg = JSON.parse(ev.data); } catch { return; }
    handleServer(msg);
  };
  ws.onclose = () => {
    wsReady = false;
    if (state) { toast(t('reconnecting')); setTimeout(connect, 1500); }
  };
  ws.onerror = () => {};
}

function sendWs(obj) {
  if (ws && ws.readyState === 1) ws.send(JSON.stringify(obj));
}

function doJoin(info) {
  if (!wsReady) { pendingJoin = info; return; }
  pendingJoin = null;
  if (info.mode === 'create') {
    sendWs({ type: 'create', playerId, name: myName, settings: info.settings });
  } else {
    sendWs({ type: 'join', roomId: info.roomId, playerId, name: myName });
  }
}

function handleServer(msg) {
  switch (msg.type) {
    case 'joined':
      myRoomId = msg.roomId;
      history.replaceState(null, '', `?room=${msg.roomId}`);
      break;
    case 'state':
      state = msg.room;
      render();
      break;
    case 'leaderboard':
      renderLeaderboard(msg);
      break;
    case 'games':
      renderGames(msg.games);
      break;
    case 'error':
      if (msg.code === 'no_room') toast(t('room_not_found'));
      else toast(msg.message || 'Error');
      break;
  }
}

// ---------------------------------------------------------------------------
// Screens
// ---------------------------------------------------------------------------
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  $(id).classList.add('active');
}

function render() {
  $('home-btn-top').classList.toggle('hidden', !state);

  if (!state) {
    $('home-inroom').classList.add('hidden');
    $('home-fresh').classList.remove('hidden');
    showScreen('screen-home');
    return;
  }

  if (homeOverlay) {
    renderHomeInRoom();
    showScreen('screen-home');
    return;
  }

  switch (state.phase) {
    case 'lobby': renderLobby(); showScreen('screen-lobby'); break;
    case 'answering':
    case 'voting': renderGame(); showScreen('screen-game'); break;
    case 'paused': renderPaused(); showScreen('screen-paused'); break;
    case 'ended': renderEnd(); showScreen('screen-end'); break;
  }
}

// "Home" while still connected to a room — lets you see who's around and
// jump back in, or deliberately start a different room, without ever
// disconnecting from this one in the background.
function renderHomeInRoom() {
  $('home-fresh').classList.add('hidden');
  $('home-inroom').classList.remove('hidden');
  $('home-room-code').textContent = state.id;
  const list = $('home-players');
  list.innerHTML = '';
  for (const p of state.players) list.appendChild(playerLi(p, true));
}

function isHost() {
  return state && (state.hostId === playerId || (state.coHosts || []).includes(playerId));
}
function isCoHost(id) { return state && (state.coHosts || []).includes(id); }
function catLabel(id) {
  const c = config && config.categories.find(c => c.id === id);
  return c ? (c[lang] || c.en) : id;
}

// ----- Lobby -----
function renderLobby() {
  $('lobby-code').textContent = state.id;
  const list = $('lobby-players');
  list.innerHTML = '';
  for (const p of state.players) list.appendChild(playerLi(p, true));

  const host = isHost();
  $('host-settings').classList.toggle('hidden', !host);
  $('settings-summary').classList.toggle('hidden', host);
  $('waiting-host').classList.toggle('hidden', host);

  if (host) {
    syncSettingsControls();
  } else {
    syncSettingsSummary();
  }
}

// Read-only view for non-hosts: updates live whenever the host/co-host
// changes settings, so nobody needs to refresh to see the current picks.
function syncSettingsSummary() {
  $('summary-category').textContent = catLabel(state.settings.category);
  $('summary-lettermode').textContent = t('letter_modes')[state.settings.letterMode] || state.settings.letterMode;
  $('summary-timer').textContent = state.settings.turnSeconds + t('seconds_short');
}

function syncSettingsControls() {
  const cat = $('set-category');
  if (cat.value !== state.settings.category) cat.value = state.settings.category;
  const lm = $('set-lettermode');
  if (lm.value !== state.settings.letterMode) lm.value = state.settings.letterMode;
  $('set-timer').value = state.settings.turnSeconds;
  $('timer-val').textContent = state.settings.turnSeconds;
}

function playerLi(p, controls) {
  const li = document.createElement('li');
  if (p.id === playerId) li.classList.add('me');
  if (state.currentPlayerId === p.id && state.phase !== 'lobby') li.classList.add('turn');
  if (!p.connected) li.classList.add('off');

  const name = document.createElement('span');
  name.className = 'pname';
  name.innerHTML = `<span>${escapeHtml(p.name)}</span>`;
  if (p.id === state.hostId) {
    const b = document.createElement('span');
    b.className = 'badge-host'; b.textContent = t('host');
    name.appendChild(b);
  } else if (isCoHost(p.id)) {
    const b = document.createElement('span');
    b.className = 'badge-cohost'; b.textContent = t('cohost');
    name.appendChild(b);
  }

  const right = document.createElement('span');
  right.className = 'pright';

  // Hosts get a co-host toggle next to every other player (lobby only).
  if (controls && isHost() && p.id !== state.hostId && p.id !== playerId) {
    const co = isCoHost(p.id);
    const btn = document.createElement('button');
    btn.className = 'ghost cohost-btn' + (co ? ' active' : '');
    btn.textContent = co ? t('remove_cohost') : t('make_cohost');
    btn.addEventListener('click', () => sendWs({ type: 'setCoHost', targetId: p.id, value: !co }));
    right.appendChild(btn);
  }

  const score = document.createElement('span');
  score.className = 'score-pill';
  score.textContent = p.score;
  right.appendChild(score);

  li.appendChild(name);
  li.appendChild(right);
  return li;
}

// ----- Game -----
let timerInterval = null;
function renderGame() {
  $('current-letter').textContent = state.currentLetter || '?';
  $('game-category').textContent = catLabel(state.currentCategory || state.settings.category);
  $('mixed-badge').classList.toggle('hidden', state.settings.category !== 'mixed');
  $('letter-progress').textContent =
    `${state.usedLetters.length}/${state.totalLetters} · ${state.remaining} ${t('letters_left')}`;

  const retryNote = $('retry-note');
  const connectedCount = state.players.filter(p => p.connected).length;
  if (state.retryFailedCount > 0 && connectedCount > 0) {
    retryNote.textContent = fmt(t('retry_note'), state.retryFailedCount, connectedCount);
    retryNote.classList.remove('hidden');
  } else {
    retryNote.classList.add('hidden');
  }

  const me = state.currentPlayerId === playerId;
  const curPlayer = state.players.find(p => p.id === state.currentPlayerId);
  const curName = curPlayer ? curPlayer.name : '';

  // Reset per-phase vote flag when the turn/letter/phase changes.
  const phaseKey = `${state.phase}|${state.currentPlayerId}|${state.currentLetter}`;
  if (phaseKey !== lastPhaseKey) { hasVoted = false; lastPhaseKey = phaseKey; }

  const banner = $('turn-banner');
  const answerBox = $('answer-box');
  const voteBox = $('vote-box');
  answerBox.classList.add('hidden');
  voteBox.classList.add('hidden');

  if (state.phase === 'answering') {
    if (me) {
      banner.innerHTML = `${t('your_turn')} <span class="hl">${escapeHtml(state.currentLetter)}</span>`;
      answerBox.classList.remove('hidden');
      const inp = $('answer-input');
      inp.placeholder = state.currentLetter + '…';
      if (document.activeElement !== inp) { inp.value = ''; inp.focus(); }
    } else {
      banner.innerHTML = fmt(t('waiting_answer'), `<span class="hl">${escapeHtml(curName)}</span>`);
    }
  } else if (state.phase === 'voting') {
    voteBox.classList.remove('hidden');
    $('answer-letter').textContent = state.currentLetter + ' · ';
    $('answer-text').textContent = state.currentAnswer || '…';
    const actions = $('vote-actions');
    const waiting = $('vote-waiting');
    const count = $('vote-count');
    count.textContent = state.eligibleVoters > 0
      ? fmt(t('votes_in'), state.votes, state.eligibleVoters) : '';

    if (me) {
      // Answerer's view.
      if (state.eligibleVoters === 0) {
        banner.textContent = '';
        waiting.classList.remove('hidden');
        waiting.textContent = t('self_resolve');
        actions.classList.remove('hidden');
        setVoteMode('self');
      } else {
        banner.textContent = '';
        waiting.classList.remove('hidden');
        waiting.textContent = t('your_answer_voted');
        actions.classList.add('hidden');
      }
    } else {
      banner.innerHTML = fmt(t('vote_prompt'), `<span class="hl">${escapeHtml(curName)}</span>`);
      waiting.classList.add('hidden');
      if (hasVoted) {
        actions.classList.add('hidden');
      } else {
        actions.classList.remove('hidden');
        setVoteMode('vote');
      }
    }
  }

  // Result flash
  const flash = $('result-flash');
  if (state.lastResult) {
    flash.classList.remove('hidden', 'ok', 'no');
    flash.classList.add(state.lastResult.success ? 'ok' : 'no');
    const label = state.lastResult.success ? t('correct') : t('skipped');
    flash.textContent = `${state.lastResult.letter} · ${state.lastResult.name} — ${label}`;
  } else {
    flash.classList.add('hidden');
  }

  // Scoreboard
  const scores = $('game-scores');
  scores.innerHTML = '';
  [...state.players].sort((a, b) => b.score - a.score).forEach(p => scores.appendChild(playerLi(p)));

  $('host-controls').classList.toggle('hidden', !isHost());

  updateTimer();
}

// ----- Paused -----
function renderPaused() {
  $('paused-letter').textContent = state.currentLetter || '⏸';
  $('paused-category').textContent = catLabel(state.currentCategory || state.settings.category);
  $('paused-progress').textContent =
    `${state.usedLetters.length}/${state.totalLetters} · ${state.remaining} ${t('letters_left')}`;
  const list = $('paused-scores');
  list.innerHTML = '';
  [...state.players].sort((a, b) => b.score - a.score).forEach(p => list.appendChild(playerLi(p)));
  $('resume-btn').classList.toggle('hidden', !isHost());
  $('waiting-resume').classList.toggle('hidden', isHost());
}

let voteMode = null;
function setVoteMode(mode) { voteMode = mode; }

function updateTimer() {
  if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
  const ring = $('timer-ring');
  const num = $('timer-num');
  if (!state || !state.timerEndsAt) { num.textContent = '–'; ring.classList.remove('warn'); return; }
  const tick = () => {
    const left = Math.max(0, Math.ceil((state.timerEndsAt - Date.now()) / 1000));
    num.textContent = left;
    ring.classList.toggle('warn', left <= 5);
    if (left <= 0 && timerInterval) { clearInterval(timerInterval); timerInterval = null; }
  };
  tick();
  timerInterval = setInterval(tick, 250);
}

// ----- End -----
function renderEnd() {
  const sorted = [...state.players].sort((a, b) => b.score - a.score);
  const top = sorted[0];
  const winnerLine = $('winner-line');
  if (top && (sorted.length < 2 || sorted[1].score < top.score)) {
    winnerLine.innerHTML = `${t('winner_is')}<span class="name">${escapeHtml(top.name)}</span> (${top.score} ${t('points')})`;
  } else {
    winnerLine.textContent = t('tie');
  }
  const list = $('final-scores');
  list.innerHTML = '';
  sorted.forEach(p => list.appendChild(playerLi(p)));

  const unsolvedBox = $('unsolved-box');
  const unsolved = state.unsolvedLetters || [];
  if (unsolved.length > 0) {
    const wrap = $('unsolved-letters');
    wrap.innerHTML = '';
    for (const letter of unsolved) {
      const chip = document.createElement('span');
      chip.className = 'unsolved-chip';
      chip.textContent = letter;
      wrap.appendChild(chip);
    }
    unsolvedBox.classList.remove('hidden');
  } else {
    unsolvedBox.classList.add('hidden');
  }

  $('playagain-btn').classList.toggle('hidden', !isHost());
  $('waiting-restart').classList.toggle('hidden', isHost());
}

// ---------------------------------------------------------------------------
// Leaderboard
// ---------------------------------------------------------------------------
let lbData = null;
function renderLeaderboard(msg) {
  lbData = msg;
  const sel = $('lb-category');
  if (sel.options.length <= 1) {
    // "Mixed Categories" never accumulates points under its own id — points
    // always land under whichever real category was actually played.
    for (const c of msg.categories.filter(c => c.id !== 'mixed')) {
      const o = document.createElement('option');
      o.value = c.id; o.textContent = c[lang] || c.en;
      sel.appendChild(o);
    }
  }
  drawLeaderboard();
}

function drawLeaderboard() {
  if (!lbData) return;
  const cat = $('lb-category').value;
  const list = $('lb-list');
  list.innerHTML = '';
  let rows = lbData.players.map(p => ({
    name: p.name,
    score: cat === '__all__' ? p.total : (p.byCategory[cat] || 0)
  })).filter(r => r.score > 0).sort((a, b) => b.score - a.score).slice(0, 50);
  if (rows.length === 0) {
    const li = document.createElement('li');
    li.textContent = '—';
    list.appendChild(li);
    return;
  }
  for (const r of rows) {
    const li = document.createElement('li');
    li.innerHTML = `<span class="lb-name">${escapeHtml(r.name)}</span><span class="lb-score">${r.score} ${t('points')}</span>`;
    list.appendChild(li);
  }
}

// ---------------------------------------------------------------------------
// Games list (finished + unfinished)
// ---------------------------------------------------------------------------
function renderGames(games) {
  const list = $('games-list');
  list.innerHTML = '';
  if (!games || games.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty-note';
    li.textContent = t('no_games');
    list.appendChild(li);
    return;
  }
  for (const g of games) {
    const finished = g.phase === 'ended';
    const paused = g.phase === 'paused';
    const statusKey = finished ? 'finished' : paused ? 'paused' : 'active';
    const statusLabel = finished ? t('status_finished') : paused ? t('status_paused') : t('status_active');
    const names = g.players.map(p => `${escapeHtml(p.name)} ${p.score}`).join(' · ');

    const li = document.createElement('li');
    const info = document.createElement('div');
    info.className = 'game-info';
    info.innerHTML =
      `<div class="game-title">${escapeHtml(catLabel(g.category))}` +
      `<span class="status-badge ${statusKey}">${statusLabel}</span></div>` +
      `<div class="game-sub">${g.used}/${g.total} · ${fmt(t('players_n'), g.players.length)}</div>` +
      `<div class="game-sub">${names || '—'}</div>`;

    const btn = document.createElement('button');
    btn.className = finished ? 'ghost' : 'primary';
    btn.textContent = finished ? t('review_game') : t('continue_game');
    btn.addEventListener('click', () => enterGame(g.id));

    li.appendChild(info);
    li.appendChild(btn);
    list.appendChild(li);
  }
}

function enterGame(roomId) {
  if (!requireName()) return;
  $('games-modal').classList.add('hidden');
  doJoin({ mode: 'join', roomId });
}

// ---------------------------------------------------------------------------
// UI wiring
// ---------------------------------------------------------------------------
function toast(text) {
  const el = $('toast');
  el.textContent = text; el.classList.remove('hidden');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add('hidden'), 2200);
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function collectSettings() {
  return {
    category: $('set-category').value,
    letterMode: $('set-lettermode').value,
    turnSeconds: parseInt($('set-timer').value, 10)
  };
}

function initSettingControls() {
  const cat = $('set-category');
  cat.innerHTML = '';
  for (const c of config.categories) {
    const o = document.createElement('option');
    o.value = c.id; o.textContent = c[lang] || c.en;
    cat.appendChild(o);
  }
  const lm = $('set-lettermode');
  lm.innerHTML = '';
  for (const m of config.letterModes) {
    const o = document.createElement('option');
    o.value = m; o.textContent = t('letter_modes')[m] || m;
    lm.appendChild(o);
  }
  lm.value = config.defaultSettings.letterMode;
  $('set-timer').value = config.defaultSettings.turnSeconds;
  $('timer-val').textContent = config.defaultSettings.turnSeconds;
}

function pushSettings() {
  if (!isHost()) return;
  sendWs({ type: 'settings', settings: collectSettings() });
}

function wireEvents() {
  $('name-input').value = myName;
  $('name-input').addEventListener('input', e => {
    myName = e.target.value.trim();
    localStorage.setItem('abc_name', myName);
  });

  $('lang-select').value = lang;
  $('lang-select').addEventListener('change', e => {
    lang = e.target.value;
    localStorage.setItem('abc_lang', lang);
    applyI18n();
    if (config) reLabelSettings();
    if (state) render();
    if (lbData) drawLeaderboard();
  });

  $('create-btn').addEventListener('click', () => {
    if (!requireName()) return;
    doJoin({ mode: 'create', settings: collectSettings() });
  });
  $('join-btn').addEventListener('click', () => {
    if (!requireName()) return;
    doJoin({ mode: 'join', roomId: urlRoom });
  });
  $('join-code-btn').addEventListener('click', () => {
    if (!requireName()) return;
    const code = $('join-code-input').value.trim().toUpperCase();
    if (code) doJoin({ mode: 'join', roomId: code });
  });

  // Host settings live-sync.
  ['set-category', 'set-lettermode'].forEach(id =>
    $(id).addEventListener('change', pushSettings));
  $('set-timer').addEventListener('input', e => { $('timer-val').textContent = e.target.value; });
  $('set-timer').addEventListener('change', pushSettings);

  $('start-btn').addEventListener('click', () => sendWs({ type: 'start' }));

  $('copy-link').addEventListener('click', copyInviteLink);
  $('home-copy-link').addEventListener('click', copyInviteLink);

  $('answer-submit').addEventListener('click', submitAnswer);
  $('answer-input').addEventListener('keydown', e => { if (e.key === 'Enter') submitAnswer(); });

  $('vote-approve').addEventListener('click', () => voteClick('approve'));
  $('vote-reject').addEventListener('click', () => voteClick('reject'));
  $('host-skip-btn').addEventListener('click', () => sendWs({ type: 'skip' }));
  $('pause-btn').addEventListener('click', () => sendWs({ type: 'pause' }));
  $('finish-btn').addEventListener('click', () => sendWs({ type: 'finish' }));
  $('resume-btn').addEventListener('click', () => sendWs({ type: 'resume' }));
  $('paused-home-btn').addEventListener('click', goHome);

  $('playagain-btn').addEventListener('click', () => sendWs({ type: 'restart' }));
  $('home-btn').addEventListener('click', goHome);
  $('home-btn-top').addEventListener('click', goHome);
  $('back-to-room-btn').addEventListener('click', () => { homeOverlay = false; render(); });
  $('new-room-btn').addEventListener('click', () => {
    if (!confirm(t('confirm_leave_room'))) return;
    homeOverlay = false;
    doJoin({ mode: 'create' });
  });

  $('lb-btn').addEventListener('click', () => {
    sendWs({ type: 'leaderboard' });
    fetchLeaderboardFallback();
    $('lb-modal').classList.remove('hidden');
  });
  $('lb-close').addEventListener('click', () => $('lb-modal').classList.add('hidden'));
  $('lb-modal').addEventListener('click', e => { if (e.target.id === 'lb-modal') $('lb-modal').classList.add('hidden'); });
  $('lb-category').addEventListener('change', drawLeaderboard);

  $('games-btn').addEventListener('click', () => {
    sendWs({ type: 'games' });
    $('games-modal').classList.remove('hidden');
  });
  $('games-close').addEventListener('click', () => $('games-modal').classList.add('hidden'));
  $('games-modal').addEventListener('click', e => { if (e.target.id === 'games-modal') $('games-modal').classList.add('hidden'); });
}

function submitAnswer() {
  const val = $('answer-input').value.trim();
  if (!val) return;
  sendWs({ type: 'answer', text: val });
}

function voteClick(value) {
  if (voteMode === 'self') {
    sendWs({ type: 'selfResolve', success: value === 'approve' });
  } else {
    hasVoted = true;
    $('vote-actions').classList.add('hidden');
    sendWs({ type: 'vote', value });
  }
}

function requireName() {
  if (!myName) { toast(t('name_required')); $('name-input').focus(); return false; }
  return true;
}

// "Home" never disconnects you from a room you're already in — it just
// switches the local view. The WebSocket (and the room) stay exactly as they were.
function goHome() {
  if (state) { homeOverlay = true; render(); }
}

function copyInviteLink() {
  if (!state) return;
  const link = `${location.origin}?room=${state.id}`;
  navigator.clipboard.writeText(link).then(() => toast(t('copied')),
    () => { prompt('Link:', link); });
}

function reLabelSettings() {
  // Re-render option labels for the new language while keeping selections.
  const cat = $('set-category'); const catVal = cat.value;
  const lm = $('set-lettermode'); const lmVal = lm.value;
  initSettingControls();
  cat.value = catVal || cat.value;
  lm.value = lmVal || lm.value;
}

// Leaderboard also available without joining a room (public page load).
function fetchLeaderboardFallback() {
  if (ws && ws.readyState === 1) return; // socket path already used
}

// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------
async function boot() {
  applyI18n();
  try {
    config = await (await fetch('/config')).json();
  } catch {
    config = { categories: [], defaultSettings: { letterMode: 'en-az', turnSeconds: 15 }, letterModes: ['en-az'] };
  }
  initSettingControls();
  wireEvents();

  if (urlRoom) {
    $('join-hint').classList.remove('hidden');
    $('join-room-code').textContent = urlRoom;
    $('create-btn').classList.add('hidden');
    $('join-btn').classList.remove('hidden');
  }

  connect();
}
boot();
