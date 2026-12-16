// Double Take — game logic. Two canvases render the same scene painter; the
// right one activates every planted difference. Clicks are tested against
// the difference list, so a ring always lands exactly on a painted change.

import { LEVELS, TOTAL_DIFFS, W, H } from './scenes.js';

const $ = (id) => document.getElementById(id);
const leftCanvas = $('canvas-left');
const rightCanvas = $('canvas-right');
const lctx = leftCanvas.getContext('2d');
const rctx = rightCanvas.getContext('2d');

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const FROZEN = SHOT !== null;

const state = {
  levelIndex: 0,
  found: new Set(),
  score: 0,
  totalScore: 0,
  streak: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  elapsed: 0,
  penalty: 0,
  playing: false,
  paused: false,
  complete: false,
  hintPulse: null, // {diff, until}
  cursor: { side: 'right', x: 400, y: 300, visible: false },
  misses: [], // {side,x,y,until}
  popups: [], // {side,x,y,text,color,born}
  bursts: [], // {x,y,vx,vy,born,color}
  totalTime: 0,
  totalMistakes: 0,
  totalHints: 0,
  best: 0,
  confetti: [],
  sound: true,
  unlocked: 1,
  stars: {},
};

try {
  const saved = JSON.parse(localStorage.getItem('double-take') || '{}');
  if (saved.unlocked) state.unlocked = Math.min(saved.unlocked, LEVELS.length);
  if (saved.stars) state.stars = saved.stars;
  if (saved.sound === false) state.sound = false;
  if (saved.best) state.best = saved.best;
} catch { /* fresh start */ }

function save() {
  try {
    localStorage.setItem('double-take', JSON.stringify({
      unlocked: state.unlocked, stars: state.stars, sound: state.sound, best: state.best,
    }));
  } catch { /* storage unavailable */ }
}

const level = () => LEVELS[state.levelIndex];
const activeSet = () => new Set(level().diffs.map((d) => d.id));

/* ------------------------------------------------------------------ audio */
let audioCtx = null;
function tone(freq, dur = 0.12, type = 'sine', gain = 0.08, when = 0) {
  if (!state.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audioCtx.currentTime + when;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  } catch { /* audio unavailable */ }
}
const sfx = {
  find: () => { tone(660, 0.1); tone(880, 0.14, 'sine', 0.08, 0.07); },
  miss: () => tone(160, 0.16, 'square', 0.05),
  hint: () => tone(520, 0.1, 'triangle', 0.07),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 'triangle', 0.09, i * 0.09)),
};

/* ----------------------------------------------------------------- render */
function drawScene(ctx, side, t) {
  ctx.clearRect(0, 0, W, H);
  level().paint(ctx, side === 'right' ? (id) => activeSet().has(id) : () => false, t);
}

function drawRing(ctx, x, y, r, color, width = 4) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.6; ctx.stroke();
}

function drawBadge(ctx, x, y) {
  ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#2a9d8f'; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 5, y); ctx.lineTo(x - 1.5, y + 4); ctx.lineTo(x + 5.5, y - 4);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke();
}

function render(now) {
  const t = FROZEN ? 2.4 : now / 1000;
  for (const [ctx, side] of [[lctx, 'left'], [rctx, 'right']]) {
    drawScene(ctx, side, t);
    // found rings on both pictures
    for (const d of level().diffs) {
      if (!state.found.has(d.id)) continue;
      drawRing(ctx, d.x, d.y, Math.max(d.r, 22), '#2a9d8f', 4.5);
      drawBadge(ctx, d.x + Math.max(d.r, 22) * 0.72, d.y - Math.max(d.r, 22) * 0.72);
    }
    // hint pulse
    if (state.hintPulse && now < state.hintPulse.until) {
      const d = state.hintPulse.diff;
      const phase = (now % 700) / 700;
      drawRing(ctx, d.x, d.y, 26 + phase * 26, `rgba(242,183,5,${1 - phase})`, 5);
      drawRing(ctx, d.x, d.y, 24, '#f2b705', 3.4);
    }
    // recent misses (red X)
    for (const m of state.misses) {
      if (m.side !== side || now > m.until) continue;
      const s = 11;
      ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(m.x - s, m.y - s); ctx.lineTo(m.x + s, m.y + s);
      ctx.moveTo(m.x + s, m.y - s); ctx.lineTo(m.x - s, m.y + s);
      ctx.stroke();
    }
    // keyboard cursor
    if (state.cursor.visible && state.cursor.side === side && state.playing && !state.complete) {
      drawRing(ctx, state.cursor.x, state.cursor.y, 24, '#f2b705', 3.6);
      ctx.beginPath(); ctx.arc(state.cursor.x, state.cursor.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#f2b705'; ctx.fill();
    }
    // find bursts (sparkles around a fresh ring)
    for (const b of state.bursts) {
      const age = FROZEN ? 0.28 : (now - b.born) / 1000;
      if (age > 0.6) continue;
      ctx.globalAlpha = 1 - age / 0.6;
      circ2(ctx, b.x + b.vx * age, b.y + b.vy * age + 60 * age * age, 3.4, b.color);
      ctx.globalAlpha = 1;
    }
    // floating score popups
    for (const p of state.popups) {
      if (p.side !== side) continue;
      const age = FROZEN ? 0.4 : (now - p.born) / 1000;
      if (age > 1.1) continue;
      ctx.globalAlpha = 1 - age / 1.1;
      ctx.font = '800 26px "Avenir Next", "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,.9)';
      const py = p.y - 34 - age * 46;
      ctx.strokeText(p.text, p.x, py);
      ctx.fillStyle = p.color; ctx.fillText(p.text, p.x, py);
      ctx.globalAlpha = 1;
    }
    // confetti
    for (const p of state.confetti) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.color; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
  }
}

function circ2(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}

function addPopup(side, x, y, text, color) {
  state.popups.push({ side, x, y, text, color, born: performance.now() });
}

function addBurst(x, y) {
  const colors = ['#2a9d8f', '#f2b705', '#ff8fab', '#57bb68'];
  const born = performance.now();
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + (i % 3) * 0.2;
    const sp = 60 + (i % 4) * 26;
    state.bursts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, born, color: colors[i % 4] });
  }
}

function shakeCanvas(side) {
  const wrap = (side === 'left' ? leftCanvas : rightCanvas).parentElement;
  wrap.classList.remove('shake');
  void wrap.offsetWidth; // restart the animation
  wrap.classList.add('shake');
}

/* -------------------------------------------------------------------- HUD */
function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function toast(msg, bad = false) {
  const el = $('toast');
  el.textContent = msg;
  el.className = bad ? 'toast bad' : 'toast';
}

function updateHud() {
  const lv = level();
  $('stat-level').textContent = `${state.levelIndex + 1} · ${lv.name}`;
  $('stat-found').textContent = `${state.found.size} / ${lv.diffs.length}`;
  $('stat-score').textContent = String(state.complete ? state.totalScore : state.totalScore + state.score);
  const clock = state.elapsed + state.penalty;
  const timeEl = $('stat-time');
  timeEl.textContent = fmtTime(clock);
  timeEl.className = clock > lv.par ? 'over-par' : clock > lv.par - 20 ? 'near-par' : '';
  $('stat-par').textContent = fmtTime(lv.par);
  const pips = $('pips');
  pips.innerHTML = '';
  lv.diffs.forEach((d) => {
    const s = document.createElement('span');
    s.className = state.found.has(d.id) ? 'pip on' : 'pip';
    pips.appendChild(s);
  });
  $('stat-streak').textContent = `×${state.streak}`;
  $('stat-mistakes').textContent = String(state.mistakes);
  $('hint-count').textContent = String(state.hintsLeft);
  $('btn-hint').disabled = state.hintsLeft <= 0 || !state.playing || state.complete;
  $('btn-pause').textContent = state.paused ? 'Resume' : 'Pause';
  $('progress').style.width = `${(state.found.size / lv.diffs.length) * 100}%`;
  const list = $('found-items');
  list.innerHTML = '';
  if (state.found.size === 0) {
    list.innerHTML = '<li class="empty">Nothing yet — click a spot that looks different.</li>';
  } else {
    for (const d of lv.diffs) {
      if (!state.found.has(d.id)) continue;
      const li = document.createElement('li');
      li.textContent = d.label;
      list.appendChild(li);
    }
  }
  renderLevelButtons();
}

function renderLevelButtons() {
  const wrap = $('level-buttons');
  wrap.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'level-btn';
    b.textContent = String(i + 1);
    b.title = lv.name + (state.stars[lv.id] ? ` · ${'★'.repeat(state.stars[lv.id])}` : '');
    if (i === state.levelIndex) b.classList.add('current');
    if (state.stars[lv.id]) b.classList.add('done');
    b.disabled = i >= state.unlocked && !SHOT;
    b.addEventListener('click', () => startLevel(i));
    wrap.appendChild(b);
  });
}

/* ----------------------------------------------------------------- overlay */
function showOverlay({ kicker, title, body, primary, secondary = null, stars = 0, lines = null, instructions = false }) {
  $('overlay-kicker').textContent = kicker;
  $('overlay-title').textContent = title;
  $('overlay-body').textContent = body;
  const box = $('overlay-lines');
  if (lines && lines.length) {
    box.hidden = false;
    box.innerHTML = '';
    for (const [k, v] of lines) {
      const row = document.createElement('div');
      row.className = 'line-row';
      const ks = document.createElement('span'); ks.textContent = k;
      const vs = document.createElement('strong'); vs.textContent = v;
      row.append(ks, vs);
      box.appendChild(row);
    }
  } else box.hidden = true;
  $('overlay-instructions').hidden = !instructions;
  $('overlay-stars').innerHTML = stars
    ? '★★★'.slice(0, stars) + `<span class="off">${'★★★'.slice(stars)}</span>`
    : '';
  $('btn-primary').textContent = primary;
  const sec = $('btn-secondary');
  if (secondary) { sec.hidden = false; sec.textContent = secondary; } else sec.hidden = true;
  $('overlay').hidden = false;
}
function hideOverlay() { $('overlay').hidden = true; }

/* ------------------------------------------------------------------- flow */
function startLevel(i) {
  state.levelIndex = i;
  state.found = new Set();
  state.score = 0;
  state.streak = 0;
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.elapsed = 0;
  state.penalty = 0;
  state.playing = true;
  state.paused = false;
  state.complete = false;
  state.hintPulse = null;
  state.misses = [];
  state.popups = [];
  state.bursts = [];
  state.confetti = [];
  $('stage').classList.remove('paused');
  state.cursor = { side: 'right', x: 400, y: 300, visible: false };
  hideOverlay();
  toast(`${level().name}: find ${level().diffs.length} differences. Par ${fmtTime(level().par)}.`);
  updateHud();
}

function spawnConfetti() {
  const colors = ['#e4572e', '#2a9d8f', '#f2b705', '#c77dff', '#ff8fab'];
  let seed = 1234 + state.levelIndex * 77;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  state.confetti = Array.from({ length: 90 }, () => ({
    x: rnd() * W, y: -20 - rnd() * 160, vy: 90 + rnd() * 130, vx: -26 + rnd() * 52,
    w: 6 + rnd() * 7, h: 4 + rnd() * 6, rot: rnd() * 6.28, vr: -3 + rnd() * 6,
    color: colors[Math.floor(rnd() * colors.length)],
  }));
}

function completeLevel() {
  state.complete = true;
  state.playing = false;
  const lv = level();
  const timeUsed = state.elapsed + state.penalty;
  const bonus = Math.max(0, Math.round(lv.par - timeUsed)) * 5;
  state.score += bonus;
  state.totalScore += state.score;
  let stars = 1;
  if (state.mistakes <= 2 && state.hintsUsed === 0) stars = 3;
  else if (state.mistakes <= 5 && state.hintsUsed <= 1) stars = 2;
  if (timeUsed > lv.par * 1.8 && stars > 1) stars -= 1;
  state.stars[lv.id] = Math.max(state.stars[lv.id] || 0, stars);
  state.unlocked = Math.min(LEVELS.length, Math.max(state.unlocked, state.levelIndex + 2));
  state.totalTime += timeUsed;
  state.totalMistakes += state.mistakes;
  state.totalHints += state.hintsUsed;
  const last = state.levelIndex === LEVELS.length - 1;
  if (last && state.totalScore > state.best) state.best = state.totalScore;
  save();
  spawnConfetti();
  sfx.win();
  const totalStars = Object.values(state.stars).reduce((a, b) => a + b, 0);
  const lines = last
    ? [
        ['Differences found', `${TOTAL_DIFFS} / ${TOTAL_DIFFS}`],
        ['Total time', fmtTime(state.totalTime)],
        ['Mistakes', String(state.totalMistakes)],
        ['Hints used', String(state.totalHints)],
        ['Stars', `${totalStars} / ${LEVELS.length * 3}`],
        ['Final score', String(state.totalScore)],
        ['Best score', String(state.best)],
      ]
    : [
        ['Differences', `${lv.diffs.length} / ${lv.diffs.length}`],
        ['Time', `${fmtTime(timeUsed)} · par ${fmtTime(lv.par)}`],
        ['Time bonus', `+${bonus}`],
        ['Mistakes', String(state.mistakes)],
        ['Hints used', String(state.hintsUsed)],
        ['Scene score', String(state.score)],
        ['Total score', String(state.totalScore)],
      ];
  showOverlay({
    kicker: last ? 'All twelve scenes complete' : 'Scene complete',
    title: last ? 'Sharp eyes, champion!' : `${lv.name} solved!`,
    body: last
      ? 'Every planted change across all twelve scenes, found. Here is the full run:'
      : 'Clean sweep — every difference ringed. Here is how the scene went:',
    primary: last ? 'Play again' : 'Next scene',
    secondary: 'Replay scene',
    stars,
    lines,
  });
  updateHud();
}

function markAt(side, x, y) {
  if (!state.playing || state.paused || state.complete) return;
  const now = performance.now();
  const hit = level().diffs.find(
    (d) => !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= Math.max(d.r, 24),
  );
  if (hit) {
    state.found.add(hit.id);
    state.streak += 1;
    const gain = 100 + (state.streak - 1) * 15;
    state.score += gain;
    state.hintPulse = null;
    sfx.find();
    addPopup(side, hit.x, hit.y, `+${gain}`, '#1d7a6e');
    addBurst(hit.x, hit.y);
    const left = level().diffs.length - state.found.size;
    toast(`Found: ${hit.label} (+${gain})${left ? ` · ${left} to go` : ''}`);
    if (state.found.size === level().diffs.length) { updateHud(); completeLevel(); return; }
  } else {
    const already = level().diffs.some(
      (d) => state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= Math.max(d.r, 24),
    );
    if (already) { toast('Already found that one.'); return; }
    // near miss: just outside a ring — gentler penalty, and a nudge
    const warm = level().diffs.some(
      (d) => !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= Math.max(d.r, 24) + 34,
    );
    state.mistakes += 1;
    state.streak = 0;
    state.misses.push({ side, x, y, until: now + 650 });
    shakeCanvas(side);
    sfx.miss();
    if (warm) {
      state.score = Math.max(0, state.score - 10);
      addPopup(side, x, y, '−10 warm!', '#d98a00');
      toast('Warm — a difference is very close to that spot. −10 pts.', true);
    } else {
      state.score = Math.max(0, state.score - 30);
      state.penalty += 3;
      addPopup(side, x, y, '−30', '#e4572e');
      toast('Not a difference — −30 pts, +3s.', true);
    }
  }
  updateHud();
}

function useHint() {
  if (!state.playing || state.paused || state.complete || state.hintsLeft <= 0) return;
  const remaining = level().diffs.filter((d) => !state.found.has(d.id));
  if (!remaining.length) return;
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 60);
  state.hintPulse = { diff: pick, until: performance.now() + 2600 };
  sfx.hint();
  const zone = `${pick.y < H / 2 ? 'top' : 'bottom'}-${pick.x < W / 2 ? 'left' : 'right'}`;
  addPopup('right', pick.x, pick.y, '−60', '#d98a00');
  toast(`Hint: watch the pulsing ring in the ${zone} area (−60 pts).`);
  updateHud();
}

/* ------------------------------------------------------------------ input */
function canvasPoint(canvas, ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * W,
    y: ((ev.clientY - rect.top) / rect.height) * H,
  };
}
for (const [canvas, side] of [[leftCanvas, 'left'], [rightCanvas, 'right']]) {
  canvas.addEventListener('pointerdown', (ev) => {
    const p = canvasPoint(canvas, ev);
    state.cursor.side = side;
    markAt(side, p.x, p.y);
  });
}

const stage = $('stage');
stage.addEventListener('keydown', (ev) => {
  const step = ev.shiftKey ? 6 : 18;
  const c = state.cursor;
  if (ev.key.startsWith('Arrow')) {
    ev.preventDefault();
    c.visible = true;
    if (ev.key === 'ArrowLeft') c.x = Math.max(10, c.x - step);
    if (ev.key === 'ArrowRight') c.x = Math.min(W - 10, c.x + step);
    if (ev.key === 'ArrowUp') c.y = Math.max(10, c.y - step);
    if (ev.key === 'ArrowDown') c.y = Math.min(H - 10, c.y + step);
  } else if (ev.key === 'Tab') {
    ev.preventDefault();
    c.visible = true;
    c.side = c.side === 'left' ? 'right' : 'left';
  } else if (ev.key === 'Enter' || ev.key === ' ') {
    ev.preventDefault();
    c.visible = true;
    markAt(c.side, c.x, c.y);
  } else if (ev.key.toLowerCase() === 'h') useHint();
  else if (ev.key.toLowerCase() === 'p') togglePause();
});

function togglePause() {
  if (!state.playing || state.complete) return;
  state.paused = !state.paused;
  $('stage').classList.toggle('paused', state.paused);
  toast(state.paused ? 'Paused — the pictures are hidden until you resume.' : 'Resumed.');
  updateHud();
}

$('btn-hint').addEventListener('click', useHint);
$('btn-pause').addEventListener('click', togglePause);
$('btn-restart').addEventListener('click', () => startLevel(state.levelIndex));
$('btn-how').addEventListener('click', () => { $('howto').hidden = false; });
$('btn-how-close').addEventListener('click', () => { $('howto').hidden = true; });
$('btn-sound').addEventListener('click', () => {
  state.sound = !state.sound;
  $('btn-sound').textContent = state.sound ? 'Sound: on' : 'Sound: off';
  $('btn-sound').setAttribute('aria-pressed', String(state.sound));
  save();
});
$('btn-primary').addEventListener('click', () => {
  if (state.complete) {
    if (state.levelIndex === LEVELS.length - 1) {
      state.totalScore = 0; state.totalTime = 0; state.totalMistakes = 0; state.totalHints = 0;
      startLevel(0);
    }
    else startLevel(state.levelIndex + 1);
  } else startLevel(state.levelIndex);
});
$('btn-secondary').addEventListener('click', () => startLevel(state.levelIndex));

/* -------------------------------------------------------------------- loop */
let lastTick = performance.now();
function loop(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (state.playing && !state.paused && !FROZEN) {
    state.elapsed += dt;
    if (Math.floor(state.elapsed * 4) !== Math.floor((state.elapsed - dt) * 4)) updateHud();
  }
  if (state.confetti.length) {
    for (const p of state.confetti) {
      p.y += p.vy * dt; p.x += p.vx * dt; p.rot += p.vr * dt;
      if (p.y > H + 24) p.y = -24;
    }
  }
  state.misses = state.misses.filter((m) => now < m.until + 100);
  if (!FROZEN) {
    state.popups = state.popups.filter((p) => now - p.born < 1200);
    state.bursts = state.bursts.filter((b) => now - b.born < 700);
  }
  render(now);
  requestAnimationFrame(loop);
}

/* ------------------------------------------------------- screenshot modes */
function applyShot() {
  if (!SHOT) return;
  hideOverlay();
  if (SHOT === 'play') {
    startLevel(0);
    state.found.add('apple'); state.found.add('can');
    state.score = 215; state.streak = 2; state.elapsed = 47;
    addPopup('right', 436, 450, '+115', '#1d7a6e');
    addBurst(436, 450);
  } else if (SHOT === 'found') {
    startLevel(3);
    state.found.add('clock'); state.found.add('lamp'); state.found.add('menu');
    state.score = 330; state.streak = 3; state.elapsed = 64;
    state.hintPulse = { diff: level().diffs.find((d) => d.id === 'catspot'), until: performance.now() + 60000 };
    state.hintsLeft = 2; state.hintsUsed = 1;
    addPopup('right', 560, 92, '+130', '#1d7a6e');
    addBurst(560, 92);
  } else if (SHOT === 'beach') {
    startLevel(1);
    state.found.add('umbrella'); state.found.add('sail'); state.found.add('kite');
    state.score = 345; state.streak = 3; state.elapsed = 52;
    addPopup('right', 250, 400, '+130', '#1d7a6e');
    addBurst(250, 400);
  } else if (SHOT === 'win') {
    startLevel(0);
    for (const d of level().diffs) state.found.add(d.id);
    state.elapsed = 63; state.score = 500; state.streak = 5;
    completeLevel();
    for (const p of state.confetti) p.y = (p.y + 260) % H;
  }
  updateHud();
}

/* ------------------------------------------------------------- test hooks */
// Pixel audit: renders both sides clean at t=0 and reports, per difference,
// how many pixels changed inside its circle, plus changed pixels outside
// every circle. Used by the maker's play-test to prove rings match paint.
function auditLevel(i) {
  const lv = LEVELS[i];
  const ids = new Set(lv.diffs.map((d) => d.id));
  const mk = (side) => {
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    lv.paint(ctx, side === 'right' ? (id) => ids.has(id) : () => false, 0);
    return ctx.getImageData(0, 0, W, H).data;
  };
  const a = mk('left'), b = mk('right');
  const perDiff = lv.diffs.map((d) => ({ id: d.id, changed: 0, cx: 0, cy: 0 }));
  let outside = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const o = (y * W + x) * 4;
      if (a[o] === b[o] && a[o + 1] === b[o + 1] && a[o + 2] === b[o + 2]) continue;
      let inside = false;
      lv.diffs.forEach((d, di) => {
        if (Math.hypot(d.x - x, d.y - y) <= Math.max(d.r, 24)) {
          inside = true;
          perDiff[di].changed += 1; perDiff[di].cx += x; perDiff[di].cy += y;
        }
      });
      if (!inside) outside += 1;
    }
  }
  for (const p of perDiff) if (p.changed) { p.cx = Math.round(p.cx / p.changed); p.cy = Math.round(p.cy / p.changed); }
  return { level: lv.id, perDiff, outside };
}

window.__game = { LEVELS, state, startLevel, markAt, auditLevel, TOTAL_DIFFS };

/* -------------------------------------------------------------------- boot */
$('btn-sound').textContent = state.sound ? 'Sound: on' : 'Sound: off';
showOverlay({
  kicker: 'A spot-the-difference game',
  title: 'Double Take',
  body: `Two pictures, ${TOTAL_DIFFS} sneaky changes across twelve scenes. Find them all, chain streaks, and beat the par time.`,
  primary: 'Play',
  instructions: true,
});
applyShot();
updateHud();
requestAnimationFrame(loop);
