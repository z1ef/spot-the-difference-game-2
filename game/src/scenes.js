// Double Take scenes. Every scene is painted by one function from fixed
// parameters; the right-hand picture passes the set of active difference ids,
// the left passes an empty set. Seeded randomness is re-created per element
// group, so a branch never shifts another group's layout: the two pictures
// are pixel-identical except inside each difference's circle. Difference
// centres and radii were calibrated against a pixel-diff audit of both
// renders, so every ring lands on the change it names.

export const W = 800;
export const H = 600;

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath();
  c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function sky(c, top, bottom, split = H) {
  const g = c.createLinearGradient(0, 0, 0, split);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  c.fillStyle = g; c.fillRect(0, 0, W, split);
}
function cloud(c, x, y, s, fill = '#ffffff') {
  ell(c, x, y, 46 * s, 20 * s, fill);
  ell(c, x - 30 * s, y + 5 * s, 30 * s, 15 * s, fill);
  ell(c, x + 32 * s, y + 5 * s, 32 * s, 16 * s, fill);
  ell(c, x + 2 * s, y - 12 * s, 28 * s, 17 * s, fill);
}
function starShape(c, x, y, r, fill) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}
function crescent(c, x, y, r, fill, bg, flip = false) {
  circ(c, x, y, r, fill);
  circ(c, x + (flip ? -r * 0.45 : r * 0.45), y - r * 0.15, r * 0.82, bg);
}
function cat(c, x, y, s, body, patch = null) {
  ell(c, x, y, 34 * s, 20 * s, body); // body
  circ(c, x + 30 * s, y - 16 * s, 15 * s, body); // head
  tri(c, x + 20 * s, y - 26 * s, x + 26 * s, y - 38 * s, x + 30 * s, y - 24 * s, body);
  tri(c, x + 34 * s, y - 26 * s, x + 42 * s, y - 37 * s, x + 44 * s, y - 22 * s, body);
  c.beginPath(); // tail
  c.moveTo(x - 32 * s, y - 4 * s);
  c.quadraticCurveTo(x - 52 * s, y - 26 * s, x - 40 * s, y - 40 * s);
  c.strokeStyle = body; c.lineWidth = 7 * s; c.lineCap = 'round'; c.stroke();
  if (patch) ell(c, x - 4 * s, y - 6 * s, 13 * s, 9 * s, patch);
  circ(c, x + 35 * s, y - 18 * s, 2.2 * s, '#22304a');
  circ(c, x + 43 * s, y - 18 * s, 2.2 * s, '#22304a');
}
function tulip(c, x, y, s, petal) {
  line(c, x, y, x, y - 26 * s, '#2e7d4f', 3 * s);
  ell(c, x - 7 * s, y - 10 * s, 8 * s, 3.5 * s, '#3f9e63', -0.5);
  c.beginPath();
  c.moveTo(x - 8 * s, y - 40 * s);
  c.quadraticCurveTo(x - 8 * s, y - 22 * s, x, y - 22 * s);
  c.quadraticCurveTo(x + 8 * s, y - 22 * s, x + 8 * s, y - 40 * s);
  c.quadraticCurveTo(x + 4 * s, y - 33 * s, x, y - 40 * s);
  c.quadraticCurveTo(x - 4 * s, y - 33 * s, x - 8 * s, y - 40 * s);
  c.closePath(); c.fillStyle = petal; c.fill();
}

/* ---------------------------------------------------------- 1 · Garden */
function paintGarden(c, has, t) {
  sky(c, '#7ec8f7', '#dff4ff');
  // sun with rays
  const sx = 96, sy = 88;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + t * 0.05;
    line(c, sx + Math.cos(a) * 44, sy + Math.sin(a) * 44, sx + Math.cos(a) * 60, sy + Math.sin(a) * 60, '#f2b705', 5);
  }
  circ(c, sx, sy, 36, '#ffd93b'); circ(c, sx, sy, 30, '#ffe873');
  const drift = Math.sin(t * 0.3) * 6;
  cloud(c, 330 + drift, 80, 1);
  cloud(c, 648 - drift, 84, 1.05);
  if (has('cloud')) ell(c, 648 - drift, 58, 26, 18, '#ffffff'); // extra puff
  cloud(c, 500 + drift, 140, 0.7);
  // hills + lawn
  ell(c, 140, 470, 360, 150, '#8ed081');
  ell(c, 680, 490, 380, 160, '#79c46d');
  c.fillStyle = '#6fbf5f'; c.fillRect(0, 470, W, 130);
  // path
  c.beginPath(); c.moveTo(360, 600); c.quadraticCurveTo(400, 510, 430, 470); c.lineTo(500, 470);
  c.quadraticCurveTo(480, 530, 500, 600); c.closePath(); c.fillStyle = '#eed9a4'; c.fill();
  // fence
  c.fillStyle = '#c98d5a';
  for (let x = 520; x < 790; x += 34) c.fillRect(x, 392, 10, 62);
  c.fillRect(512, 406, 280, 9); c.fillRect(512, 428, 280, 9);
  // tree
  c.fillStyle = '#8a5a33'; rr(c, 188, 250, 26, 190, 10); c.fill();
  line(c, 200, 300, 150, 240, '#8a5a33', 13); line(c, 202, 290, 258, 228, '#8a5a33', 12);
  circ(c, 200, 190, 86, '#3f9e4d'); circ(c, 140, 225, 56, '#4cb05c');
  circ(c, 262, 222, 58, '#4cb05c'); circ(c, 202, 150, 62, '#57bb68');
  const apples = [[150, 200], [240, 170], [262, 240], [168, 262], [214, 216]];
  for (const [ax, ay] of apples) { circ(c, ax, ay, 10, '#e63946'); circ(c, ax - 3, ay - 3, 3, '#ffb3ba'); }
  if (!has('apple')) { circ(c, 196, 168, 11, '#e63946'); circ(c, 192, 164, 3.4, '#ffb3ba'); line(c, 196, 158, 200, 150, '#6b4423', 3); }
  // butterfly
  const bx = 566, by = 138 + Math.sin(t * 2) * 4;
  const wing = has('butterfly') ? '#7b61c9' : '#f4842c';
  ell(c, bx - 14, by - 8, 15, 10, wing, -0.6); ell(c, bx + 14, by - 8, 15, 10, wing, 0.6);
  ell(c, bx - 11, by + 8, 11, 7, wing, 0.5); ell(c, bx + 11, by + 8, 11, 7, wing, -0.5);
  ell(c, bx, by, 4, 13, '#22304a');
  // flower bed
  c.fillStyle = '#7a4a2b'; rr(c, 40, 478, 260, 66, 16); c.fill();
  const petals = ['#ef476f', '#ffd166', '#f78c6b', '#c77dff', '#ff8fab', '#ffd166', '#ef476f'];
  petals.forEach((p, i) => {
    if (has('flowers') && i === 2) return; // the missing tulip at (142,484)
    tulip(c, 70 + i * 36, 512, 1.15, p);
  });
  // watering can
  const canCol = has('can') ? '#2a9d8f' : '#e4572e';
  rr(c, 420, 430, 56, 44, 8); c.fillStyle = canCol; c.fill();
  tri(c, 420, 452, 388, 428, 424, 432, canCol);
  c.beginPath(); c.arc(448, 430, 20, Math.PI, 0); c.strokeStyle = canCol; c.lineWidth = 7; c.stroke();
  circ(c, 388, 428, 7, '#22304a');
  // grass tufts + daisies (seeded group)
  const g = rng(41);
  for (let i = 0; i < 46; i++) {
    const gx = g() * W, gy = 486 + g() * 104;
    line(c, gx, gy, gx - 3, gy - 9, '#4da653', 2.4); line(c, gx + 4, gy, gx + 7, gy - 8, '#4da653', 2.4);
  }
  const d = rng(42);
  for (let i = 0; i < 12; i++) {
    const dx = 330 + d() * 440, dy = 500 + d() * 84;
    for (let p = 0; p < 5; p++) ell(c, dx + Math.cos(p * 1.256) * 5, dy + Math.sin(p * 1.256) * 5, 4.4, 2.6, '#ffffff', p * 1.256);
    circ(c, dx, dy, 3, '#f2b705');
  }
}

/* ---------------------------------------------------------- 2 · Harbor */
function paintHarbor(c, has, t) {
  sky(c, '#ffd9a0', '#ffeecf', 330);
  circ(c, 120, 96, 34, '#ffb703'); circ(c, 120, 96, 27, '#ffd166');
  cloud(c, 300, 78, 0.9, '#fff3e0'); cloud(c, 520, 110, 0.75, '#fff3e0');
  // gulls
  const gull = (x, y, s) => {
    c.beginPath(); c.moveTo(x - 16 * s, y); c.quadraticCurveTo(x - 6 * s, y - 9 * s, x, y);
    c.quadraticCurveTo(x + 6 * s, y - 9 * s, x + 16 * s, y);
    c.strokeStyle = '#5a6b8c'; c.lineWidth = 3 * s; c.stroke();
  };
  if (!has('gull')) gull(180, 110, 1.3);
  gull(250, 86, 1); gull(420, 70, 0.85); gull(96, 160, 0.9);
  // sea
  const sg = c.createLinearGradient(0, 330, 0, H);
  sg.addColorStop(0, '#3aa6c9'); sg.addColorStop(1, '#1d6f9f');
  c.fillStyle = sg; c.fillRect(0, 330, W, H - 330);
  const wv = rng(7);
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const wx = wv() * W, wy = 350 + wv() * 220, wl = 18 + wv() * 30;
    const off = Math.sin(t * 1.2 + i) * 3;
    c.beginPath(); c.moveTo(wx + off, wy); c.quadraticCurveTo(wx + wl / 2 + off, wy - 5, wx + wl + off, wy); c.stroke();
  }
  // cottage (left)
  c.fillStyle = '#fff7e6'; c.fillRect(64, 300, 118, 86);
  tri(c, 52, 302, 194, 302, 123, 252, '#c1443c');
  c.fillStyle = '#8a5a33'; c.fillRect(112, 336, 24, 50);
  const winLit = has('window');
  rr(c, 78, 322, 26, 26, 3); c.fillStyle = winLit ? '#ffd93b' : '#9fc7d9'; c.fill();
  rr(c, 146, 322, 26, 26, 3); c.fillStyle = '#9fc7d9'; c.fill();
  c.fillStyle = '#6b7c8c'; c.fillRect(0, 386, 230, 14);
  // boat
  const bob = Math.sin(t * 1.4) * 3;
  c.save(); c.translate(0, bob);
  line(c, 330, 400, 330, 250, '#6b4423', 6);
  tri(c, 336, 258, 336, 392, 416, 392, '#ffffff');
  const stripe = has('sail') ? '#2a9d8f' : '#e4572e';
  tri(c, 336, 300, 336, 340, 388, 340, stripe);
  tri(c, 324, 270, 324, 392, 268, 392, '#ffe8c2');
  c.beginPath(); c.moveTo(248, 400); c.lineTo(428, 400); c.lineTo(398, 442); c.lineTo(278, 442); c.closePath();
  c.fillStyle = '#b5502a'; c.fill();
  c.fillStyle = '#8a3b1d'; c.fillRect(248, 400, 180, 10);
  circ(c, 300, 420, 8, '#ffd93b'); circ(c, 340, 420, 8, '#ffd93b'); circ(c, 380, 420, 8, '#ffd93b');
  c.restore();
  // buoy
  const buoyCol = has('buoy') ? '#ffd93b' : '#e63946';
  ell(c, 560, 486, 26, 8, 'rgba(255,255,255,.5)');
  tri(c, 540, 484, 580, 484, 560, 442, buoyCol);
  c.fillStyle = '#ffffff'; c.fillRect(548, 462, 24, 8);
  circ(c, 560, 440, 6, '#22304a');
  // lighthouse (right)
  c.fillStyle = '#8d99ae'; ell(c, 672, 420, 96, 30, '#8d99ae');
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(640, 420); c.lineTo(652, 210); c.lineTo(692, 210); c.lineTo(704, 420); c.closePath(); c.fill();
  c.fillStyle = '#e63946';
  c.beginPath(); c.moveTo(647, 330); c.lineTo(650, 270); c.lineTo(694, 270); c.lineTo(697, 330); c.closePath(); c.fill();
  c.fillRect(642, 196, 60, 16);
  if (!has('lamp')) { circ(c, 672, 176, 17, '#ffd93b'); ell(c, 620, 176, 44, 10, 'rgba(255,217,59,.35)'); }
  else circ(c, 672, 176, 17, '#5a6b8c');
  tri(c, 640, 196, 704, 196, 672, 156, '#22304a');
  line(c, 672, 156, 672, 128, '#22304a', 4);
  if (has('flag')) tri(c, 672, 128, 672, 146, 646, 137, '#2a9d8f');
  else tri(c, 672, 128, 672, 146, 698, 137, '#e4572e');
  rr(c, 660, 368, 24, 40, 8); c.fillStyle = '#22304a'; c.fill();
}

/* ------------------------------------------------------------ 3 · Café */
function paintCafe(c, has, t) {
  c.fillStyle = '#f7e3c3'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#eecfa3'; c.fillRect(0, 430, W, 170);
  c.strokeStyle = '#d9b47e'; c.lineWidth = 2;
  for (let x = 0; x < W; x += 80) line(c, x, 430, x - 30, 600, '#d9b47e', 2);
  // window (left)
  rr(c, 56, 70, 190, 210, 10); c.fillStyle = '#a8d8ea'; c.fill();
  circ(c, 110, 116, 20, '#ffd93b'); cloud(c, 190, 120, 0.55);
  ell(c, 150, 280, 110, 26, '#8ed081');
  c.strokeStyle = '#8a5a33'; c.lineWidth = 8; rr(c, 56, 70, 190, 210, 10); c.stroke();
  line(c, 151, 70, 151, 280, '#8a5a33', 6); line(c, 56, 175, 246, 175, '#8a5a33', 6);
  // hanging lamp (between window and menu board)
  line(c, 262, 0, 262, 120, '#22304a', 4);
  const lampOn = !has('lamp');
  tri(c, 226, 158, 298, 158, 262, 112, lampOn ? '#e4572e' : '#8d99ae');
  if (lampOn) { circ(c, 262, 162, 12, '#ffd93b'); ell(c, 262, 190, 46, 18, 'rgba(255,217,59,.3)'); }
  else circ(c, 262, 162, 10, '#5a6b8c');
  // menu board
  rr(c, 300, 66, 170, 120, 8); c.fillStyle = '#33513f'; c.fill();
  c.strokeStyle = '#8a5a33'; c.lineWidth = 6; rr(c, 300, 66, 170, 120, 8); c.stroke();
  c.fillStyle = '#ffffff'; c.font = 'bold 20px Georgia, serif'; c.textAlign = 'center';
  c.fillText('MENU', 385, 96);
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3;
  line(c, 322, 116, 430, 116, 'rgba(255,255,255,.8)', 3);
  line(c, 322, 136, 410, 136, 'rgba(255,255,255,.8)', 3);
  line(c, 322, 156, 438, 156, 'rgba(255,255,255,.8)', 3);
  if (has('menu')) starShape(c, 360, 120, 9, '#ffd93b'); else circ(c, 360, 120, 4, '#ffffff');
  // clock
  circ(c, 560, 92, 34, '#ffffff'); c.strokeStyle = '#22304a'; c.lineWidth = 5; c.beginPath(); c.arc(560, 92, 34, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; circ(c, 560 + Math.cos(a) * 27, 92 + Math.sin(a) * 27, 2, '#22304a'); }
  if (has('clock')) { line(c, 560, 92, 560, 68, '#22304a', 4); line(c, 560, 92, 578, 100, '#e4572e', 3); }
  else { line(c, 560, 92, 578, 80, '#22304a', 4); line(c, 560, 92, 548, 108, '#e4572e', 3); }
  circ(c, 560, 92, 4, '#22304a');
  // shelf with cups (right)
  c.fillStyle = '#8a5a33'; c.fillRect(620, 150, 140, 10);
  const cupCols = ['#e4572e', '#2a9d8f', '#f2b705', '#7b61c9'];
  cupCols.forEach((col, i) => { rr(c, 632 + i * 32, 126, 22, 24, 4); c.fillStyle = col; c.fill(); });
  // counter
  c.fillStyle = '#a9713f'; c.fillRect(300, 340, 340, 16);
  c.fillStyle = '#8a5a33'; c.fillRect(310, 356, 320, 110);
  c.fillStyle = '#754c28'; for (let x = 330; x < 620; x += 46) c.fillRect(x, 370, 30, 80);
  // coffee cup on counter
  rr(c, 412, 306, 36, 30, 5); c.fillStyle = '#ffffff'; c.fill();
  c.strokeStyle = '#22304a'; c.lineWidth = 3; rr(c, 412, 306, 36, 30, 5); c.stroke();
  c.beginPath(); c.arc(452, 321, 8, -1.2, 1.2); c.stroke();
  ell(c, 430, 308, 16, 4, '#6f4e37');
  if (!has('steam')) {
    c.strokeStyle = 'rgba(90,107,140,.75)'; c.lineWidth = 3.4;
    for (const off of [-8, 4]) {
      c.beginPath(); c.moveTo(430 + off, 296);
      c.quadraticCurveTo(424 + off + Math.sin(t * 2 + off) * 2, 282, 432 + off, 268); c.stroke();
    }
  }
  // cake dome
  ell(c, 530, 338, 40, 6, '#d9d9d9');
  c.beginPath(); c.arc(530, 338, 34, Math.PI, 0); c.fillStyle = 'rgba(200,230,240,.65)'; c.fill();
  rr(c, 508, 316, 44, 20, 4); c.fillStyle = '#f78c6b'; c.fill();
  circ(c, 530, 300, 5, '#e63946');
  // table + chair + cat (left)
  ell(c, 250, 478, 86, 14, 'rgba(34,48,74,.12)');
  c.fillStyle = '#8a5a33'; c.fillRect(240, 430, 14, 60);
  ell(c, 247, 428, 72, 14, '#a9713f');
  rr(c, 150, 372, 16, 78, 6); c.fillStyle = '#754c28'; c.fill();
  rr(c, 150, 442, 62, 12, 5); c.fillStyle = '#754c28'; c.fill();
  cat(c, 250, 420, 1.05, '#f4a259', has('catspot') ? null : '#8a5a33');
  // plant (right)
  rr(c, 654, 452, 52, 44, 6); c.fillStyle = '#c1443c'; c.fill();
  c.fillStyle = '#a53a34'; c.fillRect(654, 452, 52, 10);
  const leaf = (x, y, a, s) => ell(c, x, y, 26 * s, 9 * s, '#3f9e4d', a);
  leaf(668, 428, -0.7, 1); leaf(694, 426, 0.7, 1); leaf(680, 408, 0, 1.1);
  if (!has('plant')) leaf(706, 440, 1.1, 0.9);
  // rug
  ell(c, 480, 540, 190, 34, '#e8b4b8'); ell(c, 480, 540, 140, 24, '#f4d0d3');
}

/* ----------------------------------------------------- 4 · Night Market */
function paintMarket(c, has, t) {
  sky(c, '#1d2a52', '#3b4a7a', 430);
  // stars (seeded)
  const st = rng(99);
  for (let i = 0; i < 60; i++) {
    const sx = st() * W, sy = st() * 300, sr = 1 + st() * 2;
    circ(c, sx, sy, sr, 'rgba(255,255,255,.85)');
  }
  if (!has('star')) starShape(c, 640, 80, 11, '#ffd93b');
  crescent(c, 110, 90, 32, '#f6e7b4', '#26335e', has('moon'));
  // rooftops
  c.fillStyle = '#141f3d';
  c.fillRect(0, 330, 180, 120); c.fillRect(600, 320, 200, 130); c.fillRect(210, 360, 150, 90);
  tri(c, 0, 332, 180, 332, 90, 286, '#0f1830'); tri(c, 600, 322, 800, 322, 700, 272, '#0f1830');
  // string lights
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, 120); c.quadraticCurveTo(400, 210, 800, 110); c.stroke();
  const bulbCols = ['#ffd93b', '#ff8fab', '#7bf1d3', '#ffb703', '#c77dff'];
  for (let i = 0; i <= 14; i++) {
    const bx = i * 57, by = 120 + Math.sin((i / 14) * Math.PI) * 52 - (i / 14) * 8;
    circ(c, bx, by + 8, 5, bulbCols[i % 5]);
    ell(c, bx, by + 8, 11, 11, 'rgba(255,217,59,.18)');
  }
  // lanterns on a pole
  line(c, 200, 430, 200, 130, '#0f1830', 7);
  const lant = (x, y, col) => {
    line(c, 200, y - 26, x, y - 26, '#0f1830', 3);
    ell(c, x, y, 17, 22, col);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(x, y, 9, 22, 0, 0, Math.PI * 2); c.stroke();
    line(c, x, y + 22, x, y + 34, col, 3);
  };
  lant(200, 150, has('lantern') ? '#2a9d8f' : '#e63946');
  lant(168, 240, '#f2b705'); lant(232, 240, '#ff8fab');
  // stall
  c.fillStyle = '#5a3a22'; c.fillRect(290, 330, 220, 130);
  c.fillStyle = '#6f4a2c'; c.fillRect(290, 330, 220, 16);
  // awning with stripes
  const stripes = has('awning') ? 5 : 7;
  for (let i = 0; i < stripes; i++) {
    c.fillStyle = i % 2 ? '#f7e3c3' : '#e4572e';
    c.beginPath();
    const x0 = 272 + (i * 256) / stripes, x1 = 272 + ((i + 1) * 256) / stripes;
    c.moveTo(x0, 332); c.lineTo(x0 + 14, 288); c.lineTo(x1 + 14, 288); c.lineTo(x1, 332); c.closePath(); c.fill();
  }
  // goods on the stall
  const goods = ['#ffd93b', '#ff8fab', '#7bf1d3', '#ffb703', '#c77dff', '#f4842c'];
  goods.forEach((col, i) => { circ(c, 316 + i * 34, 366, 12, col); circ(c, 316 + i * 34, 354, 3, '#3f9e4d'); });
  rr(c, 306, 386, 188, 40, 6); c.fillStyle = '#4a2f1a'; c.fill();
  // sign with bulbs
  rr(c, 330, 186, 140, 44, 10); c.fillStyle = '#22304a'; c.fill();
  c.fillStyle = '#ffd93b'; c.font = 'bold 24px Georgia, serif'; c.textAlign = 'center';
  c.fillText('NIGHT', 400, 217);
  for (let i = 0; i < 7; i++) {
    const bx = 342 + i * 19.3;
    if (has('sign') && i === 3) circ(c, bx, 196, 4, '#5a6b8c');
    else circ(c, bx, 196, 4, '#ffd93b');
  }
  // balloon
  if (!has('balloon')) {
    ell(c, 560, 196, 24, 30, '#c77dff');
    tri(c, 554, 224, 566, 224, 560, 234, '#7b61c9');
    c.beginPath(); c.moveTo(560, 234); c.quadraticCurveTo(550, 270, 562, 306);
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.stroke();
  }
  // ground + cat silhouette
  c.fillStyle = '#24304f'; c.fillRect(0, 460, W, 140);
  ell(c, 400, 520, 320, 30, 'rgba(255,217,59,.08)');
  if (!has('cat')) cat(c, 690, 470, 0.95, '#0c1428');
  // crates
  rr(c, 96, 470, 54, 44, 4); c.fillStyle = '#6f4a2c'; c.fill();
  rr(c, 108, 432, 44, 40, 4); c.fillStyle = '#7d5636'; c.fill();
  circ(c, 122, 448, 8, '#e63946'); circ(c, 138, 448, 8, '#ffd93b');
}

/* ----------------------------------------------------- 5 · Snow Village */
function paintSnow(c, has, t) {
  sky(c, '#bfe3f5', '#eaf7ff', 400);
  circ(c, 700, 78, 30, '#ffd93b');
  cloud(c, 180, 70, 0.9); cloud(c, 460, 96, 0.7);
  // falling snow (seeded, same both sides)
  const sn = rng(5);
  for (let i = 0; i < 70; i++) circ(c, sn() * W, (sn() * H + t * 14) % H, 1.6 + sn() * 2.2, 'rgba(255,255,255,.9)');
  c.fillStyle = '#ffffff'; c.fillRect(0, 400, W, 200);
  ell(c, 200, 420, 300, 40, '#f2f9ff'); ell(c, 640, 430, 300, 44, '#f2f9ff');
  // house (left)
  c.fillStyle = '#c96f4a'; c.fillRect(120, 280, 180, 140);
  tri(c, 100, 282, 320, 282, 210, 196, '#8a4a2b');
  c.beginPath(); c.moveTo(108, 276); c.lineTo(210, 202); c.lineTo(312, 276); c.lineTo(296, 276); c.lineTo(210, 214); c.lineTo(124, 276); c.closePath(); c.fillStyle = '#ffffff'; c.fill();
  c.fillStyle = '#7a4a2b'; c.fillRect(238, 196, 22, 44);
  if (!has('smoke')) {
    ell(c, 250, 168, 13, 10, 'rgba(255,255,255,.95)');
    ell(c, 258, 146, 17, 13, 'rgba(255,255,255,.9)');
    ell(c, 250, 120, 21, 16, 'rgba(255,255,255,.85)');
  }
  rr(c, 192, 348, 36, 72, 8); c.fillStyle = '#5a3a22'; c.fill();
  circ(c, 220, 386, 3.4, '#ffd93b');
  const win = (x, y, lit) => { rr(c, x, y, 30, 34, 4); c.fillStyle = lit ? '#ffd93b' : '#7fa8c4'; c.fill(); line(c, x + 15, y, x + 15, y + 34, '#5a3a22', 3); };
  win(140, 312, !has('window')); win(250, 312, true);
  // wreath on door
  circ(c, 210, 330, 13, '#2e7d4f'); circ(c, 210, 330, 7, '#c96f4a');
  circ(c, 202, 324, 3, '#e63946'); circ(c, 218, 324, 3, '#e63946');
  // icicles under eaves
  [150, 190, 460].forEach((ix) => tri(c, ix, 286, ix + 12, 286, ix + 6, 314, '#cfeefb'));
  if (!has('icicle')) tri(c, 411, 290, 429, 290, 420, 332, '#cfeefb');
  // second house (right)
  c.fillStyle = '#7d9dbd'; c.fillRect(420, 300, 150, 120);
  tri(c, 404, 302, 586, 302, 495, 232, '#4a5f7d');
  c.beginPath(); c.moveTo(412, 296); c.lineTo(495, 240); c.lineTo(578, 296); c.lineTo(564, 296); c.lineTo(495, 250); c.lineTo(426, 296); c.closePath(); c.fillStyle = '#ffffff'; c.fill();
  win(446, 330, true); win(510, 330, true);
  rr(c, 478, 362, 34, 58, 7); c.fillStyle = '#33455f'; c.fill();
  // wreath bow (on right house door)
  circ(c, 495, 356, 11, '#2e7d4f'); circ(c, 495, 356, 5.5, '#7d9dbd');
  tri(c, 470, 330, 486, 338, 470, 344, has('bow') ? '#2a9d8f' : '#e63946');
  tri(c, 520, 330, 504, 338, 520, 344, has('bow') ? '#2a9d8f' : '#e63946');
  circ(c, 495, 337, 5, has('bow') ? '#2a9d8f' : '#e63946');
  // pine with star
  const pine = (x, y, s) => {
    c.fillStyle = '#6b4423'; c.fillRect(x - 6 * s, y - 10 * s, 12 * s, 20 * s);
    tri(c, x - 46 * s, y - 8 * s, x + 46 * s, y - 8 * s, x, y - 66 * s, '#2e7d4f');
    tri(c, x - 36 * s, y - 48 * s, x + 36 * s, y - 48 * s, x, y - 100 * s, '#35925c');
    tri(c, x - 25 * s, y - 82 * s, x + 25 * s, y - 82 * s, x, y - 126 * s, '#3fa869');
    ell(c, x, y - 118 * s, 20 * s, 6 * s, '#ffffff');
  };
  pine(680, 430, 1.5); pine(84, 452, 1.1);
  if (!has('star')) starShape(c, 680, 180, 15, '#ffd93b');
  circ(c, 652, 330, 5, '#e63946'); circ(c, 706, 360, 5, '#ffd93b'); circ(c, 668, 386, 5, '#7b61c9');
  // snowman
  circ(c, 560, 486, 36, '#ffffff'); circ(c, 560, 424, 26, '#ffffff'); circ(c, 560, 380, 19, '#ffffff');
  c.strokeStyle = '#d7e6f2'; c.lineWidth = 2;
  c.beginPath(); c.arc(560, 486, 36, 0, Math.PI * 2); c.stroke();
  const scarf = has('scarf') ? '#2a9d8f' : '#e63946';
  rr(c, 540, 392, 40, 12, 6); c.fillStyle = scarf; c.fill();
  rr(c, 566, 402, 12, 26, 5); c.fillStyle = scarf; c.fill();
  circ(c, 553, 376, 2.6, '#22304a'); circ(c, 567, 376, 2.6, '#22304a');
  tri(c, 560, 382, 560, 388, 578, 385, '#f4842c');
  line(c, 536, 420, 498, 396, '#6b4423', 5); line(c, 584, 420, 618, 400, '#6b4423', 5);
  circ(c, 560, 424, 3, '#22304a'); circ(c, 560, 440, 3, '#22304a');
  // footprints
  if (!has('prints')) {
    const fp = [[300, 512], [326, 496], [352, 510], [330, 478]];
    for (const [fx, fy] of fp) ell(c, fx, fy, 9, 5.5, '#d7e6f2', 0.5);
  }
  // lamp post
  line(c, 360, 470, 360, 380, '#33455f', 6);
  circ(c, 360, 368, 13, '#ffd93b'); ell(c, 360, 368, 24, 24, 'rgba(255,217,59,.25)');
  tri(c, 342, 362, 378, 362, 360, 342, '#33455f');
}

/* ----------------------------------------------------- 6 · Desert Oasis */
function paintDesert(c, has, t) {
  sky(c, '#ffd29d', '#fff0d6', 380);
  const sunR = has('sun') ? 26 : 36;
  circ(c, 660, 100, sunR + 12, 'rgba(255,183,3,.3)');
  circ(c, 660, 100, sunR, '#ffb703'); circ(c, 660, 100, sunR * 0.78, '#ffd166');
  if (!has('bird')) {
    c.beginPath(); c.moveTo(404, 122); c.quadraticCurveTo(414, 112, 420, 120);
    c.quadraticCurveTo(426, 112, 436, 122); c.strokeStyle = '#7a4a2b'; c.lineWidth = 3.4; c.stroke();
  }
  c.beginPath(); c.moveTo(500, 90); c.quadraticCurveTo(508, 82, 514, 89);
  c.quadraticCurveTo(520, 82, 528, 90); c.strokeStyle = '#7a4a2b'; c.lineWidth = 3; c.stroke();
  // dunes
  ell(c, 140, 470, 380, 140, '#f4c97e'); ell(c, 700, 500, 420, 160, '#eeb96a');
  c.fillStyle = '#f7d08a'; c.fillRect(0, 470, W, 130);
  const dr = rng(17);
  c.strokeStyle = 'rgba(180,120,40,.35)'; c.lineWidth = 2.4;
  for (let i = 0; i < 14; i++) {
    const dx = dr() * W, dy = 490 + dr() * 90;
    c.beginPath(); c.moveTo(dx, dy); c.quadraticCurveTo(dx + 22, dy - 6, dx + 44, dy); c.stroke();
  }
  // pond
  ell(c, 360, 502, 150, 38, '#57b8c9'); ell(c, 360, 496, 128, 30, '#7ccfdd');
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2.6;
  c.beginPath(); c.ellipse(310, 498, 26, 7, 0, 0, Math.PI * 2); c.stroke();
  if (!has('ripple')) { c.beginPath(); c.ellipse(360, 490, 20, 6, 0, 0, Math.PI * 2); c.stroke(); }
  c.beginPath(); c.ellipse(420, 504, 30, 8, 0, 0, Math.PI * 2); c.stroke();
  // palm
  c.beginPath(); c.moveTo(220, 480); c.quadraticCurveTo(206, 380, 224, 300);
  c.strokeStyle = '#8a5a33'; c.lineWidth = 16; c.lineCap = 'round'; c.stroke();
  const frond = (a, len) => {
    c.beginPath(); c.moveTo(224, 300);
    c.quadraticCurveTo(224 + Math.cos(a) * len * 0.6, 300 + Math.sin(a) * len * 0.6 - 26, 224 + Math.cos(a) * len, 300 + Math.sin(a) * len + 16);
    c.strokeStyle = '#3f9e4d'; c.lineWidth = 9; c.stroke();
  };
  frond(-2.6, 92); frond(-1.9, 100); frond(-1.2, 96); frond(-0.4, 92); frond(0.3, 78);
  if (!has('frond')) frond(-3.3, 84);
  circ(c, 214, 306, 9, '#6b4423'); circ(c, 234, 308, 9, '#6b4423');
  // camel
  ell(c, 480, 402, 62, 30, '#d9a05b');
  ell(c, 462, 378, 26, 18, '#d9a05b'); ell(c, 502, 378, 24, 17, '#d9a05b');
  const saddle = has('saddle') ? '#2a9d8f' : '#c1443c';
  rr(c, 456, 366, 52, 24, 7); c.fillStyle = saddle; c.fill();
  c.fillStyle = '#ffd93b'; c.fillRect(456, 382, 52, 5);
  c.beginPath(); c.moveTo(532, 392); c.quadraticCurveTo(566, 366, 572, 330);
  c.strokeStyle = '#d9a05b'; c.lineWidth = 15; c.stroke();
  ell(c, 580, 322, 17, 11, '#d9a05b', 0.4);
  circ(c, 586, 318, 2.6, '#22304a');
  line(c, 440, 424, 436, 478, '#c98d4a', 10); line(c, 470, 428, 468, 480, '#c98d4a', 10);
  line(c, 508, 428, 512, 480, '#c98d4a', 10); line(c, 528, 422, 534, 476, '#c98d4a', 10);
  // tent
  tri(c, 540, 440, 680, 440, 610, 340, '#e8dcc3');
  tri(c, 586, 440, 634, 440, 610, 384, '#5a3a22');
  c.strokeStyle = has('tent') ? '#2a9d8f' : '#c1443c'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(562, 410); c.lineTo(658, 410); c.stroke();
  line(c, 610, 340, 610, 318, '#5a3a22', 4);
  tri(c, 610, 318, 610, 332, 630, 325, '#e4572e');
  // cactus
  rr(c, 108, 400, 26, 84, 13); c.fillStyle = '#3f9e4d'; c.fill();
  rr(c, 84, 424, 14, 34, 7); c.fillStyle = '#3f9e4d'; c.fill();
  rr(c, 84, 444, 30, 12, 6); c.fillStyle = '#3f9e4d'; c.fill();
  rr(c, 142, 412, 14, 30, 7); c.fillStyle = '#3f9e4d'; c.fill();
  if (!has('flower')) { for (let p = 0; p < 6; p++) ell(c, 121 + Math.cos(p * 1.047) * 8, 394 + Math.sin(p * 1.047) * 8, 6, 4, '#ff8fab', p * 1.047); circ(c, 121, 394, 4, '#ffd93b'); }
  // rocks
  ell(c, 700, 512, 34, 16, has('rock') ? '#b08968' : '#8d99ae');
  ell(c, 742, 522, 22, 11, '#a3b1c4');
  ell(c, 92, 540, 26, 12, '#b08968');
}

/* ------------------------------------------------------- 7 · Library */
function paintLibrary(c, has, t) {
  c.fillStyle = '#4a3628'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#5d4433'; c.fillRect(0, 470, W, 130);
  c.strokeStyle = '#4a3628'; c.lineWidth = 2;
  for (let x = 0; x < W; x += 90) line(c, x, 470, x, 600, '#4a3628', 2);
  // bookcase (left)
  c.fillStyle = '#6f4a2c'; c.fillRect(60, 80, 250, 340);
  const shelf = (y, seed, special) => {
    c.fillStyle = '#54381f'; c.fillRect(60, y + 86, 250, 10);
    const r = rng(seed); let x = 72;
    const cols = ['#c1443c', '#2a9d8f', '#f2b705', '#7b61c9', '#e8dcc3', '#3a6ea5', '#e4572e'];
    let i = 0;
    while (x < 292) {
      const bw = 16 + r() * 12, bh = 58 + r() * 24;
      let col = cols[Math.floor(r() * cols.length)];
      if (special && i === 3) col = has('book') ? '#2a9d8f' : '#c1443c';
      rr(c, x, y + 86 - bh, bw, bh, 3); c.fillStyle = col; c.fill();
      c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x + 3, y + 92 - bh, bw - 6, 4);
      x += bw + 3; i++;
    }
  };
  shelf(84, 21, true); shelf(192, 22, false); shelf(300, 23, false);
  // picture frame (left wall, below case)
  rr(c, 84, 442, 92, 70, 4); c.fillStyle = '#a8d8ea'; c.fill();
  c.strokeStyle = '#c9a227'; c.lineWidth = 6; rr(c, 84, 442, 92, 70, 4); c.stroke();
  ell(c, 130, 506, 46, 12, '#8ed081');
  if (!has('frame')) circ(c, 108, 462, 10, '#ffd93b');
  cloud(c, 152, 462, 0.32);
  // clock (top center-right)
  circ(c, 520, 120, 30, '#f7e3c3'); c.strokeStyle = '#c9a227'; c.lineWidth = 5;
  c.beginPath(); c.arc(520, 120, 30, 0, Math.PI * 2); c.stroke();
  if (has('clock')) { line(c, 520, 120, 520, 98, '#22304a', 4); line(c, 520, 120, 536, 128, '#c1443c', 3); }
  else { line(c, 520, 120, 536, 108, '#22304a', 4); line(c, 520, 120, 508, 134, '#c1443c', 3); }
  circ(c, 520, 120, 3.6, '#22304a');
  // desk + candle + books
  c.fillStyle = '#6f4a2c'; c.fillRect(360, 330, 240, 14);
  c.fillRect(376, 344, 16, 110); c.fillRect(568, 344, 16, 110);
  rr(c, 470, 300, 66, 14, 3); c.fillStyle = '#3a6ea5'; c.fill();
  rr(c, 478, 286, 52, 14, 3); c.fillStyle = '#c1443c'; c.fill();
  rr(c, 420, 300, 16, 30, 3); c.fillStyle = '#f7e3c3'; c.fill();
  if (!has('candle')) {
    ell(c, 428, 288, 6, 11, '#ffd93b'); ell(c, 428, 292, 3, 6, '#f4842c');
    ell(c, 428, 280, 20, 16, 'rgba(255,217,59,.25)');
  } else line(c, 428, 300, 428, 292, '#22304a', 2.4);
  // globe
  line(c, 620, 380, 620, 340, '#54381f', 7);
  c.beginPath(); c.moveTo(592, 382); c.lineTo(648, 382); c.strokeStyle = '#54381f'; c.lineWidth = 7; c.stroke();
  circ(c, 620, 300, 38, '#7ccfdd');
  ell(c, 606, 288, 16, 10, '#3f9e4d', 0.4); ell(c, 634, 316, 13, 9, '#3f9e4d', -0.3);
  if (has('globe')) ell(c, 640, 284, 8, 6, '#3f9e4d', 0.2); else ell(c, 598, 318, 8, 6, '#3f9e4d', 0.2);
  c.strokeStyle = '#c9a227'; c.lineWidth = 3;
  c.beginPath(); c.ellipse(620, 300, 44, 14, -0.5, 0, Math.PI * 2); c.stroke();
  // armchair + lamp (right)
  rr(c, 660, 360, 96, 90, 16); c.fillStyle = '#7d3c4e'; c.fill();
  rr(c, 648, 404, 30, 56, 12); c.fillStyle = '#8d465c'; c.fill();
  rr(c, 738, 404, 30, 56, 12); c.fillStyle = '#8d465c'; c.fill();
  line(c, 560, 470, 560, 380, '#22304a', 5);
  tri(c, 528, 382, 592, 382, 560, 338, '#f2b705');
  if (has('shade')) { circ(c, 548, 366, 4, '#e4572e'); circ(c, 560, 356, 4, '#e4572e'); circ(c, 572, 366, 4, '#e4572e'); }
  ell(c, 560, 392, 30, 10, 'rgba(255,217,59,.3)');
  // rug + cat
  ell(c, 400, 530, 220, 40, '#7d3c4e'); ell(c, 400, 530, 170, 30, '#9c5468');
  if (!has('cat')) cat(c, 300, 478, 1.0, '#e8dcc3', '#8a5a33');
  // plant (right floor)
  rr(c, 676, 482, 48, 40, 6); c.fillStyle = '#c1443c'; c.fill();
  ell(c, 688, 460, 24, 8, '#3f9e4d', -0.7); ell(c, 714, 458, 24, 8, '#3f9e4d', 0.7);
  ell(c, 700, 442, 26, 9, '#35925c', 0);
  if (!has('plant')) ell(c, 726, 472, 20, 7, '#3f9e4d', 1.0);
  // window with night sky (top right)
  rr(c, 648, 66, 104, 120, 8); c.fillStyle = '#1d2a52'; c.fill();
  c.strokeStyle = '#54381f'; c.lineWidth = 6; rr(c, 648, 66, 104, 120, 8); c.stroke();
  circ(c, 724, 96, 13, '#f6e7b4'); circ(c, 730, 92, 11, '#1d2a52');
  const ws = rng(31);
  for (let i = 0; i < 12; i++) circ(c, 656 + ws() * 88, 74 + ws() * 104, 1.6, '#ffffff');
}

/* --------------------------------------------------- 8 · Observatory */
function paintObservatory(c, has, t) {
  sky(c, '#0d1531', '#26335e', 460);
  const st = rng(77);
  for (let i = 0; i < 110; i++) {
    const sx = st() * W, sy = st() * 420, sr = 0.8 + st() * 1.9;
    circ(c, sx, sy, sr, `rgba(255,255,255,${0.45 + st() * 0.55})`);
  }
  // nebula
  const neb = has('nebula') ? 'rgba(123,97,201,.4)' : 'rgba(42,157,143,.4)';
  ell(c, 430, 92, 74, 30, neb); ell(c, 470, 80, 44, 20, neb); ell(c, 396, 104, 36, 16, neb);
  // constellation
  const pts = [[150, 120], [200, 140], [248, 112], [296, 150], [340, 128]];
  c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2;
  c.beginPath(); pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.stroke();
  pts.forEach(([px, py], i) => { if (has('star') && i === 1) return; starShape(c, px, py, 7, '#ffffff'); });
  // moon with craters
  circ(c, 640, 110, 40, '#f6e7b4');
  circ(c, 624, 96, 8, '#e2cf96'); circ(c, 656, 128, 6, '#e2cf96');
  if (!has('crater')) circ(c, 640, 110, 9, '#e2cf96');
  // ringed planet
  circ(c, 330, 182, 24, '#f4a259');
  if (has('ring')) { c.strokeStyle = '#c77dff'; c.lineWidth = 4; c.beginPath(); c.ellipse(330, 182, 44, 11, 0.35, 0, Math.PI * 2); c.stroke(); }
  else { c.strokeStyle = '#f2b705'; c.lineWidth = 4; c.beginPath(); c.ellipse(330, 182, 44, 11, -0.25, 0, Math.PI * 2); c.stroke(); }
  ell(c, 322, 174, 8, 5, '#e88a3c', 0.4);
  // comet
  circ(c, 120, 262, 9, '#bfe9ff');
  const tailLen = has('comet') ? 34 : 74;
  c.beginPath(); c.moveTo(126, 256); c.lineTo(126 + tailLen, 232); c.lineTo(128, 268); c.closePath();
  c.fillStyle = 'rgba(140,210,255,.55)'; c.fill();
  // meteor
  if (!has('meteor')) {
    line(c, 700, 222, 660, 252, '#ffffff', 3.4);
    line(c, 700, 222, 668, 244, 'rgba(255,255,255,.5)', 2);
    circ(c, 702, 220, 3.4, '#ffffff');
  }
  // satellite
  rr(c, 248, 292, 24, 14, 3); c.fillStyle = '#a3b1c4'; c.fill();
  rr(c, 222, 294, 22, 10, 2); c.fillStyle = '#3a6ea5'; c.fill();
  rr(c, 276, 294, 22, 10, 2); c.fillStyle = '#3a6ea5'; c.fill();
  circ(c, 260, 299, 3.4, has('sat') ? '#5a6b8c' : '#ff5d5d');
  // ground
  c.fillStyle = '#141f3d'; c.fillRect(0, 460, W, 140);
  ell(c, 400, 480, 420, 36, '#1a2748');
  const rk = rng(13);
  for (let i = 0; i < 16; i++) ell(c, rk() * W, 500 + rk() * 84, 6 + rk() * 14, 4 + rk() * 6, '#232f52');
  // dome building
  c.fillStyle = '#8d99ae'; c.fillRect(500, 420, 170, 90);
  c.beginPath(); c.arc(585, 420, 86, Math.PI, 0); c.fillStyle = '#a3b1c4'; c.fill();
  if (has('dome')) { c.fillStyle = '#141f3d'; c.fillRect(572, 338, 26, 84); }
  else { c.fillStyle = '#8d99ae'; c.fillRect(572, 338, 26, 84); c.strokeStyle = '#5a6b8c'; c.lineWidth = 3; c.strokeRect(572, 338, 26, 84); }
  rr(c, 566, 462, 38, 48, 6); c.fillStyle = '#33455f'; c.fill();
  circ(c, 596, 488, 3, '#ffd93b');
  rr(c, 520, 452, 22, 22, 3); c.fillStyle = '#ffd93b'; c.fill();
  // telescope on tripod (left)
  const ang = has('scope') ? -0.28 : -0.62;
  c.save(); c.translate(400, 400); c.rotate(ang);
  rr(c, -14, -86, 28, 96, 8); c.fillStyle = '#e8dcc3'; c.fill();
  rr(c, -17, -96, 34, 16, 5); c.fillStyle = '#c1443c'; c.fill();
  rr(c, -8, 8, 16, 22, 4); c.fillStyle = '#8d99ae'; c.fill();
  c.restore();
  line(c, 400, 410, 362, 492, '#5a6b8c', 7); line(c, 400, 410, 438, 492, '#5a6b8c', 7); line(c, 400, 410, 400, 494, '#5a6b8c', 7);
  circ(c, 400, 404, 10, '#33455f');
  // astronomer silhouette
  circ(c, 300, 446, 13, '#0c1428');
  rr(c, 286, 458, 28, 44, 10); c.fillStyle = '#0c1428'; c.fill();
  line(c, 312, 470, 344, 446, '#0c1428', 8);
  // chart table
  c.fillStyle = '#33455f'; c.fillRect(120, 470, 90, 10);
  c.fillRect(132, 480, 8, 34); c.fillRect(190, 480, 8, 34);
  rr(c, 128, 452, 74, 18, 3); c.fillStyle = '#f7e3c3'; c.fill();
  circ(c, 146, 461, 3, '#c1443c'); circ(c, 168, 461, 3, '#3a6ea5'); circ(c, 188, 461, 3, '#2a9d8f');
}

/* ---------------------------------------------------------- 9 · Beach */
function paintBeach(c, has, t) {
  sky(c, '#5ec8f2', '#d8f6ff', 320);
  circ(c, 110, 88, 34, '#ffd93b'); circ(c, 110, 88, 27, '#ffe873');
  const drift = Math.sin(t * 0.25) * 5;
  cloud(c, 320 + drift, 76, 0.9);
  cloud(c, 660 - drift, 84, 1);
  if (has('cloud')) ell(c, 660 - drift, 58, 26, 18, '#ffffff');
  // kite
  const kx = 560, ky = 120 + Math.sin(t * 1.6) * 5;
  const kiteCol = has('kite') ? '#7b61c9' : '#e63946';
  tri(c, kx, ky - 26, kx + 20, ky, kx, ky + 30, kiteCol);
  tri(c, kx, ky - 26, kx - 20, ky, kx, ky + 30, has('kite') ? '#9d86e0' : '#ff8fab');
  c.beginPath(); c.moveTo(kx, ky + 30);
  c.quadraticCurveTo(kx - 14, ky + 62, kx + 4, ky + 92);
  c.strokeStyle = '#5a6b8c'; c.lineWidth = 2.4; c.stroke();
  // sea
  const sg = c.createLinearGradient(0, 300, 0, 430);
  sg.addColorStop(0, '#2fb3d8'); sg.addColorStop(1, '#7fd8e8');
  c.fillStyle = sg; c.fillRect(0, 300, W, 130);
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const wy = 322 + i * 24, off = Math.sin(t * 1.4 + i) * 6;
    c.beginPath();
    for (let x = 0; x <= W; x += 40) c.lineTo(x + off, wy + Math.sin(x / 40 + i) * 3);
    c.stroke();
  }
  // boat
  const bx = 150, by = 352 + Math.sin(t * 1.8) * 3;
  line(c, bx, by - 66, bx, by - 8, '#8a5a33', 5);
  tri(c, bx + 4, by - 64, bx + 4, by - 14, bx + 44, by - 14, '#ffffff');
  c.fillStyle = has('sail') ? '#2a9d8f' : '#e63946';
  c.fillRect(bx + 4, by - 40, 26, 9);
  tri(c, bx - 4, by - 58, bx - 4, by - 14, bx - 34, by - 14, '#ffe873');
  c.beginPath(); c.moveTo(bx - 52, by - 10); c.lineTo(bx + 56, by - 10);
  c.lineTo(bx + 38, by + 16); c.lineTo(bx - 36, by + 16); c.closePath();
  c.fillStyle = '#c1443c'; c.fill();
  // sand
  c.fillStyle = '#f7e3ac'; c.fillRect(0, 424, W, 176);
  ell(c, 200, 440, 300, 26, '#fbeec4'); ell(c, 620, 452, 280, 24, '#fbeec4');
  // umbrella
  const ux = 260;
  line(c, ux, 470, ux - 8, 392, '#8a5a33', 6);
  const umb = has('umbrella') ? '#2a9d8f' : '#ef476f';
  c.beginPath(); c.arc(ux - 10, 404, 62, Math.PI, 0); c.closePath();
  c.fillStyle = umb; c.fill();
  c.beginPath(); c.arc(ux - 10, 404, 62, Math.PI, 0);
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4; c.stroke();
  circ(c, ux - 10, 338, 6, '#ffd93b');
  // towel
  c.save(); c.translate(430, 516); c.rotate(-0.06);
  c.fillStyle = '#ffffff'; c.fillRect(-62, -20, 124, 40);
  c.fillStyle = '#3a6ea5'; c.fillRect(-62, -20, 124, 9); c.fillRect(-62, 11, 124, 9);
  c.restore();
  // bucket
  const bk = has('bucket') ? '#f2b705' : '#3a6ea5';
  c.beginPath(); c.moveTo(502, 488); c.lineTo(538, 488); c.lineTo(532, 522); c.lineTo(508, 522); c.closePath();
  c.fillStyle = bk; c.fill();
  c.beginPath(); c.arc(520, 488, 18, Math.PI, 0); c.strokeStyle = bk; c.lineWidth = 4; c.stroke();
  circ(c, 520, 482, 8, '#f7e3ac');
  // crab
  if (!has('crab')) {
    const cx = 650, cy = 492;
    ell(c, cx, cy, 24, 15, '#e4572e');
    circ(c, cx - 26, cy - 12, 9, '#e4572e'); circ(c, cx + 26, cy - 12, 9, '#e4572e');
    circ(c, cx - 8, cy - 16, 4, '#22304a'); circ(c, cx + 8, cy - 16, 4, '#22304a');
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++)
      line(c, cx + s * 20, cy + 6 + i * 4, cx + s * 36, cy + 12 + i * 5, '#c1443c', 3.4);
  }
  // starfish + shells (seeded)
  starShape(c, 120, 524, 16, '#f4842c'); circ(c, 120, 524, 4, '#ffd166');
  const sh = rng(71);
  for (let i = 0; i < 10; i++) {
    const sx2 = 40 + sh() * 720, sy2 = 470 + sh() * 110;
    ell(c, sx2, sy2, 7, 5, '#ffb3ba');
  }
}

/* ---------------------------------------------------------- 10 · Farm */
function paintFarm(c, has, t) {
  sky(c, '#8fd3f7', '#e6f7ff', 360);
  const sunR = has('sun') ? 22 : 32;
  circ(c, 700, 82, sunR, '#ffd93b'); circ(c, 700, 82, sunR - 6, '#ffe873');
  cloud(c, 160, 76, 0.9); cloud(c, 430, 60, 0.7);
  ell(c, 160, 420, 380, 120, '#9ed08a'); ell(c, 660, 430, 360, 130, '#8cc47a');
  c.fillStyle = '#7fb96e'; c.fillRect(0, 430, W, 170);
  // barn
  c.fillStyle = '#c1443c'; c.fillRect(90, 260, 210, 170);
  tri(c, 76, 262, 195, 196, 314, 262, '#8d2f28');
  c.fillStyle = '#ffffff'; c.fillRect(160, 340, 70, 90);
  line(c, 160, 340, 230, 430, '#c1443c', 7); line(c, 230, 340, 160, 430, '#c1443c', 7);
  c.fillStyle = has('window') ? '#ffd93b' : '#5a6b8c'; c.fillRect(180, 286, 30, 30);
  c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.strokeRect(180, 286, 30, 30);
  // silo
  c.fillStyle = '#b8c4d4'; c.fillRect(330, 230, 56, 200);
  c.beginPath(); c.arc(358, 230, 28, Math.PI, 0); c.fillStyle = '#8d99ae'; c.fill();
  // windmill
  const wx = 620, wy = 172;
  tri(c, wx - 26, 430, wx + 26, 430, wx, wy + 30, '#8a5a33');
  c.save(); c.translate(wx, wy); c.rotate(t * 0.35);
  for (let i = 0; i < 4; i++) {
    c.save(); c.rotate((i * Math.PI) / 2);
    c.fillStyle = has('windmill') && i === 0 ? '#e63946' : '#f7e3c3';
    c.fillRect(-7, -54, 14, 46); c.restore();
  }
  c.restore(); circ(c, wx, wy, 9, '#5a6b8c');
  // fence
  c.fillStyle = '#a9743f';
  for (let x = 20; x < 790; x += 44) c.fillRect(x, 424, 9, 44);
  c.fillRect(10, 436, 780, 8);
  // rooster on the fence
  if (!has('rooster')) {
    const rx = 540, ry = 410;
    ell(c, rx, ry, 16, 12, '#ffffff'); circ(c, rx + 14, ry - 10, 8, '#ffffff');
    circ(c, rx + 15, ry - 19, 5, '#e63946');
    tri(c, rx - 14, ry - 6, rx - 28, ry - 22, rx - 8, ry - 14, '#2a9d8f');
    tri(c, rx + 21, ry - 11, rx + 28, ry - 8, rx + 21, ry - 6, '#f2b705');
  }
  // cow
  const cx = 430, cy = 478;
  ell(c, cx, cy, 62, 34, '#ffffff');
  circ(c, cx + 66, cy - 14, 22, '#ffffff');
  ell(c, cx + 76, cy - 4, 12, 9, '#ffb3ba');
  circ(c, cx + 62, cy - 20, 3.4, '#22304a');
  ell(c, cx - 30, cy - 12, 18, 12, '#22304a');
  if (!has('cowspot')) ell(c, cx + 16, cy + 8, 15, 10, '#22304a');
  for (const lx of [-42, -16, 26, 48]) c.fillRect(cx + lx - 5, cy + 26, 10, 30);
  // pig
  ell(c, 250, 528, 34, 20, '#ffb3ba'); circ(c, 282, 518, 14, '#ffb3ba');
  ell(c, 290, 522, 7, 5.4, '#ff8fab'); circ(c, 280, 514, 2.6, '#22304a');
  // hay bales
  const bale = (x, y) => {
    circ(c, x, y, 24, '#f2c94c'); circ(c, x, y, 16, '#e8b93e'); circ(c, x, y, 8, '#f2c94c');
  };
  bale(140, 512);
  if (!has('hay')) bale(700, 508);
  // grass tufts (seeded)
  const g = rng(83);
  for (let i = 0; i < 34; i++) {
    const gx = g() * W, gy = 470 + g() * 120;
    line(c, gx, gy, gx - 3, gy - 9, '#5da653', 2.4);
  }
}

/* ---------------------------------------------------------- 11 · Rainy City */
function paintCity(c, has, t) {
  sky(c, '#3d4a6b', '#6b7fa8', 470);
  circ(c, 96, 74, 22, '#e8ecf5'); circ(c, 104, 68, 18, '#3d4a6b');
  // buildings
  const buildings = [
    { x: 30, w: 150, h: 330, col: '#2e3a57' },
    { x: 210, w: 170, h: 390, col: '#37466a' },
    { x: 410, w: 150, h: 300, col: '#2e3a57' },
    { x: 590, w: 180, h: 360, col: '#404f78' },
  ];
  const wr = rng(97);
  const litCells = new Set();
  for (let i = 0; i < 26; i++) litCells.add(Math.floor(wr() * 90));
  let cell = 0;
  for (const b of buildings) {
    c.fillStyle = b.col; c.fillRect(b.x, 470 - b.h, b.w, b.h);
    for (let wy = 470 - b.h + 22; wy < 448; wy += 34) {
      for (let wx = b.x + 16; wx < b.x + b.w - 20; wx += 32) {
        cell += 1;
        c.fillStyle = litCells.has(cell) ? '#ffd93b' : '#54648c';
        c.fillRect(wx, wy, 16, 20);
      }
    }
  }
  // the one window that changes (drawn over the grid at a fixed cell)
  c.fillStyle = has('window') ? '#ffd93b' : '#54648c';
  c.fillRect(142, 162, 16, 20);
  // neon star sign
  starShape(c, 430, 150, 24, has('sign') ? '#5ec8f2' : '#ff8fab');
  circ(c, 430, 150, 6, '#ffffff');
  // street
  c.fillStyle = '#39415a'; c.fillRect(0, 470, W, 130);
  c.fillStyle = '#e8ecf5';
  for (let x = 40; x < W; x += 90) c.fillRect(x, 532, 46, 8);
  // puddle
  ell(c, 150, 540, 52, 13, '#5ec8f2');
  if (!has('puddle')) {
    c.beginPath(); c.ellipse(150, 540, 30, 8, 0, 0, Math.PI * 2);
    c.strokeStyle = '#dff4ff'; c.lineWidth = 2.4; c.stroke();
    c.beginPath(); c.ellipse(150, 540, 16, 4.6, 0, 0, Math.PI * 2); c.stroke();
  }
  // bus
  const bx = 300, by = 452;
  rr(c, bx - 105, by - 52, 210, 84, 12); c.fillStyle = '#f2b705'; c.fill();
  c.fillStyle = '#22304a';
  for (let i = 0; i < 5; i++) c.fillRect(bx - 88 + i * 38, by - 40, 28, 24);
  c.fillStyle = '#e4572e'; c.fillRect(bx - 105, by + 2, 210, 12);
  rr(c, bx + 52, by - 12, 40, 22, 4); c.fillStyle = has('bus') ? '#2a9d8f' : '#ffffff'; c.fill();
  circ(c, bx + 72, by - 1, 6, '#22304a');
  circ(c, bx - 66, by + 34, 15, '#22304a'); circ(c, bx + 66, by + 34, 15, '#22304a');
  circ(c, bx - 66, by + 34, 6, '#e8ecf5'); circ(c, bx + 66, by + 34, 6, '#e8ecf5');
  // traffic light
  c.fillStyle = '#22304a'; c.fillRect(634, 300, 12, 170);
  rr(c, 620, 226, 40, 92, 10); c.fillStyle = '#22304a'; c.fill();
  circ(c, 640, 246, 11, has('light') ? '#e63946' : '#5a2b2b');
  circ(c, 640, 272, 11, '#6b5a2b');
  circ(c, 640, 298, 11, has('light') ? '#2b4a3a' : '#2ecc71');
  // pedestrian with umbrella
  const px = 520;
  c.beginPath(); c.arc(px, 442, 46, Math.PI, 0); c.closePath();
  c.fillStyle = has('umbrella') ? '#c77dff' : '#e63946'; c.fill();
  line(c, px, 442, px, 500, '#22304a', 5);
  circ(c, px, 462, 10, '#f7c59f');
  rr(c, px - 11, 472, 22, 34, 7); c.fillStyle = '#3a6ea5'; c.fill();
  line(c, px - 4, 506, px - 8, 534, '#22304a', 6); line(c, px + 5, 506, px + 11, 534, '#22304a', 6);
  // cat sheltering by the wall
  if (!has('cat')) cat(c, 720, 492, 0.8, '#f4842c');
  // rain (deterministic given t, identical on both sides)
  const rr2 = rng(113);
  c.strokeStyle = 'rgba(200,225,255,.55)'; c.lineWidth = 2;
  for (let i = 0; i < 70; i++) {
    const rx = rr2() * W, ry = (rr2() * H + t * 260) % H;
    c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 4, ry + 13); c.stroke();
  }
}

/* ---------------------------------------------------------- 12 · Coral Reef */
function paintReef(c, has, t) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1b8fb8'); g.addColorStop(1, '#0b4a73');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,255,255,.10)';
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.moveTo(90 + i * 180, 0); c.lineTo(150 + i * 180, 0);
    c.lineTo(230 + i * 180, 470); c.lineTo(150 + i * 180, 470);
    c.closePath(); c.fill();
  }
  // sand floor
  c.fillStyle = '#e8d49a'; c.fillRect(0, 520, W, 80);
  ell(c, 200, 528, 300, 20, '#f2e2b2'); ell(c, 620, 534, 280, 18, '#f2e2b2');
  // main fish
  const fx = 300, fy = 200 + Math.sin(t * 2) * 5;
  const fishCol = has('fish') ? '#c77dff' : '#f4842c';
  ell(c, fx, fy, 34, 18, fishCol);
  tri(c, fx - 30, fy, fx - 52, fy - 16, fx - 52, fy + 16, fishCol);
  circ(c, fx + 18, fy - 4, 4, '#22304a');
  c.beginPath(); c.arc(fx + 8, fy, 12, -1.1, 1.1);
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.stroke();
  // small fish (seeded, static layout)
  const sf = rng(127);
  for (let i = 0; i < 8; i++) {
    const sx = 60 + sf() * 680, sy = 70 + sf() * 300;
    if (Math.hypot(sx - fx, sy - fy) < 90) continue;
    ell(c, sx, sy, 13, 7, '#ffd166');
    tri(c, sx - 11, sy, sx - 20, sy - 7, sx - 20, sy + 7, '#ffd166');
  }
  // bubbles
  const bub = (x, y, r) => {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.stroke();
    circ(c, x - r * 0.3, y - r * 0.3, r * 0.24, 'rgba(255,255,255,.7)');
  };
  bub(424, 176, 9); bub(438, 152, 12); bub(428, 124, 8);
  if (has('bubbles')) { bub(452, 132, 10); bub(444, 104, 7); }
  // turtle
  if (!has('turtle')) {
    const tx = 560, ty = 300 + Math.sin(t * 1.3) * 4;
    ell(c, tx, ty, 46, 30, '#2a9d8f');
    ell(c, tx, ty, 34, 21, '#57bb8f');
    circ(c, tx + 52, ty - 6, 13, '#57bb8f');
    circ(c, tx + 57, ty - 10, 3, '#22304a');
    ell(c, tx - 30, ty + 24, 15, 7, '#2a9d8f', 0.6);
    ell(c, tx + 28, ty + 24, 15, 7, '#2a9d8f', -0.6);
    circ(c, tx - 8, ty - 6, 7, '#1d7a6e'); circ(c, tx + 12, ty + 6, 6, '#1d7a6e');
  }
  // coral
  const coralCol = has('coral') ? '#5ec8f2' : '#ff8fab';
  for (const [ox, oy, s] of [[140, 500, 1], [112, 512, 0.7], [172, 514, 0.8]]) {
    line(c, ox, oy, ox - 8 * s, oy - 44 * s, coralCol, 9 * s);
    line(c, ox, oy, ox + 12 * s, oy - 36 * s, coralCol, 8 * s);
    line(c, ox - 8 * s, oy - 44 * s, ox - 20 * s, oy - 62 * s, coralCol, 6 * s);
    circ(c, ox - 20 * s, oy - 62 * s, 5 * s, coralCol);
    circ(c, ox + 12 * s, oy - 36 * s, 5 * s, coralCol);
  }
  // clam with pearl
  ell(c, 240, 528, 30, 12, '#c77dff');
  c.beginPath(); c.ellipse(240, 520, 30, 13, 0, Math.PI, 0);
  c.fillStyle = '#9d86e0'; c.fill();
  if (!has('pearl')) { circ(c, 240, 516, 9, '#ffffff'); circ(c, 237, 513, 3, '#ffe9f3'); }
  // starfish
  starShape(c, 520, 548, 17, has('star') ? '#2a9d8f' : '#f4842c');
  circ(c, 520, 548, 4, '#ffd166');
  // treasure chest
  const chx = 680, chy = 512;
  c.fillStyle = '#8a5a33'; c.fillRect(chx - 38, chy - 16, 76, 34);
  if (has('chest')) {
    c.save(); c.translate(chx - 38, chy - 16); c.rotate(-0.9);
    c.fillStyle = '#a9743f'; c.fillRect(0, -18, 76, 18); c.restore();
    circ(c, chx - 12, chy - 18, 7, '#ffd93b'); circ(c, chx + 8, chy - 20, 8, '#ffd93b');
    circ(c, chx + 24, chy - 16, 6, '#ffd93b');
  } else {
    c.beginPath(); c.arc(chx, chy - 16, 38, Math.PI, 0); c.closePath();
    c.fillStyle = '#a9743f'; c.fill();
  }
  c.fillStyle = '#f2b705'; c.fillRect(chx - 7, chy - 14, 14, 16);
  // seaweed
  for (const wx of [60, 340, 620, 760]) {
    c.beginPath(); c.moveTo(wx, 540);
    c.quadraticCurveTo(wx - 12, 490, wx + 4, 448);
    c.strokeStyle = '#2e9e6b'; c.lineWidth = 7; c.stroke();
  }
}

export const LEVELS = [
  {
    id: 'garden', name: 'Sunny Garden', par: 90, paint: paintGarden,
    diffs: [
      { id: 'apple', x: 196, y: 168, r: 30, label: 'A red apple vanished from the tree' },
      { id: 'butterfly', x: 566, y: 138, r: 32, label: 'The butterfly changed colour' },
      { id: 'cloud', x: 648, y: 62, r: 34, label: 'An extra puff joined the cloud' },
      { id: 'flowers', x: 140, y: 484, r: 34, label: 'A tulip went missing from the bed' },
      { id: 'can', x: 436, y: 450, r: 52, label: 'The watering can turned teal' },
    ],
  },
  {
    id: 'beach', name: 'Beach Day', par: 120, paint: paintBeach,
    diffs: [
      { id: 'cloud', x: 660, y: 64, r: 34, label: 'An extra puff joined the cloud' },
      { id: 'kite', x: 560, y: 120, r: 34, label: 'The kite turned purple' },
      { id: 'sail', x: 150, y: 318, r: 36, label: 'The sail stripe changed colour' },
      { id: 'umbrella', x: 250, y: 390, r: 68, label: 'The beach umbrella turned teal' },
      { id: 'bucket', x: 520, y: 498, r: 34, label: 'The bucket turned yellow' },
      { id: 'crab', x: 650, y: 490, r: 38, label: 'The crab scuttled away' },
    ],
  },
  {
    id: 'harbor', name: 'Harbor Morning', par: 110, paint: paintHarbor,
    diffs: [
      { id: 'sail', x: 352, y: 320, r: 34, label: 'The sail stripe changed colour' },
      { id: 'lamp', x: 648, y: 172, r: 58, label: 'The lighthouse lamp went out' },
      { id: 'gull', x: 180, y: 110, r: 30, label: 'A seagull flew away' },
      { id: 'buoy', x: 560, y: 466, r: 30, label: 'The buoy turned yellow' },
      { id: 'window', x: 91, y: 335, r: 28, label: 'A cottage window lit up' },
      { id: 'flag', x: 672, y: 137, r: 28, label: 'The flag flipped and changed colour' },
    ],
  },
  {
    id: 'cafe', name: 'Cat Café Window', par: 120, paint: paintCafe,
    diffs: [
      { id: 'clock', x: 560, y: 92, r: 30, label: 'The café clock tells a different time' },
      { id: 'catspot', x: 246, y: 414, r: 32, label: 'The cat lost its patch' },
      { id: 'steam', x: 428, y: 292, r: 28, label: 'The coffee stopped steaming' },
      { id: 'lamp', x: 262, y: 152, r: 46, label: 'The hanging lamp went out' },
      { id: 'plant', x: 706, y: 444, r: 30, label: 'A plant leaf disappeared' },
      { id: 'menu', x: 360, y: 120, r: 28, label: 'A star appeared on the menu board' },
    ],
  },
  {
    id: 'farm', name: 'Cozy Farm', par: 130, paint: paintFarm,
    diffs: [
      { id: 'sun', x: 700, y: 82, r: 40, label: 'The sun shrank a little' },
      { id: 'window', x: 195, y: 301, r: 30, label: 'The barn window lit up' },
      { id: 'windmill', x: 620, y: 172, r: 58, label: 'A windmill blade turned red' },
      { id: 'rooster', x: 540, y: 406, r: 32, label: 'The rooster hopped off the fence' },
      { id: 'cowspot', x: 446, y: 486, r: 34, label: 'The cow lost a spot' },
      { id: 'hay', x: 700, y: 508, r: 38, label: 'A hay bale rolled away' },
    ],
  },
  {
    id: 'market', name: 'Night Market', par: 140, paint: paintMarket,
    diffs: [
      { id: 'lantern', x: 200, y: 150, r: 30, label: 'The big lantern changed colour' },
      { id: 'star', x: 640, y: 80, r: 26, label: 'A bright star went out' },
      { id: 'awning', x: 400, y: 310, r: 66, label: 'The awning lost two stripes' },
      { id: 'moon', x: 110, y: 90, r: 32, label: 'The crescent moon flipped' },
      { id: 'balloon', x: 560, y: 232, r: 50, label: 'The purple balloon floated away' },
      { id: 'sign', x: 400, y: 196, r: 28, label: 'A bulb on the sign went out' },
      { id: 'cat', x: 690, y: 466, r: 30, label: 'The market cat slipped away' },
    ],
  },
  {
    id: 'snow', name: 'Snowy Village', par: 150, paint: paintSnow,
    diffs: [
      { id: 'smoke', x: 252, y: 136, r: 42, label: 'The chimney smoke vanished' },
      { id: 'window', x: 155, y: 329, r: 28, label: 'A cottage window went dark' },
      { id: 'scarf', x: 562, y: 402, r: 34, label: 'The snowman swapped his scarf' },
      { id: 'star', x: 680, y: 180, r: 28, label: 'The pine lost its star' },
      { id: 'icicle', x: 420, y: 308, r: 28, label: 'An icicle melted away' },
      { id: 'prints', x: 328, y: 496, r: 32, label: 'The footprints were covered' },
      { id: 'bow', x: 495, y: 337, r: 26, label: 'The wreath bow changed colour' },
    ],
  },
  {
    id: 'desert', name: 'Desert Oasis', par: 170, paint: paintDesert,
    diffs: [
      { id: 'frond', x: 186, y: 294, r: 40, label: 'A palm frond is missing' },
      { id: 'saddle', x: 482, y: 378, r: 32, label: 'The camel saddle changed colour' },
      { id: 'sun', x: 660, y: 100, r: 48, label: 'The sun shrank a little' },
      { id: 'flower', x: 121, y: 396, r: 26, label: 'The cactus flower vanished' },
      { id: 'tent', x: 610, y: 406, r: 52, label: 'The tent stripe changed colour' },
      { id: 'ripple', x: 360, y: 490, r: 30, label: 'A pond ripple disappeared' },
      { id: 'bird', x: 420, y: 118, r: 26, label: 'A bird flew off' },
    ],
  },
  {
    id: 'library', name: 'Library Corner', par: 190, paint: paintLibrary,
    diffs: [
      { id: 'book', x: 156, y: 132, r: 30, label: 'A book spine changed colour' },
      { id: 'globe', x: 620, y: 300, r: 44, label: 'A continent drifted on the globe' },
      { id: 'candle', x: 428, y: 288, r: 24, label: 'The candle flame went out' },
      { id: 'cat', x: 296, y: 472, r: 48, label: 'The library cat wandered off' },
      { id: 'clock', x: 520, y: 120, r: 28, label: 'The wall clock changed time' },
      { id: 'plant', x: 724, y: 472, r: 28, label: 'A plant leaf is missing' },
      { id: 'frame', x: 110, y: 462, r: 28, label: 'The sun left the painting' },
    ],
  },
  {
    id: 'city', name: 'Rainy City', par: 150, paint: paintCity,
    diffs: [
      { id: 'window', x: 150, y: 172, r: 26, label: 'A tower window lit up' },
      { id: 'sign', x: 430, y: 150, r: 32, label: 'The neon star changed colour' },
      { id: 'light', x: 640, y: 272, r: 48, label: 'The traffic light turned red' },
      { id: 'bus', x: 372, y: 451, r: 32, label: 'The bus route sign changed colour' },
      { id: 'umbrella', x: 520, y: 430, r: 48, label: 'The umbrella turned purple' },
      { id: 'puddle', x: 150, y: 540, r: 36, label: 'The puddle ripples faded' },
      { id: 'cat', x: 722, y: 486, r: 42, label: 'The cat slipped away from the wall' },
    ],
  },
  {
    id: 'reef', name: 'Coral Reef', par: 160, paint: paintReef,
    diffs: [
      { id: 'fish', x: 294, y: 200, r: 50, label: 'The big fish turned purple' },
      { id: 'bubbles', x: 440, y: 132, r: 40, label: 'Extra bubbles rose up' },
      { id: 'turtle', x: 566, y: 300, r: 64, label: 'The turtle swam away' },
      { id: 'coral', x: 140, y: 468, r: 48, label: 'The coral turned blue' },
      { id: 'pearl', x: 240, y: 518, r: 32, label: 'The pearl vanished from the clam' },
      { id: 'star', x: 520, y: 548, r: 30, label: 'The starfish changed colour' },
      { id: 'chest', x: 676, y: 482, r: 60, label: 'The treasure chest opened' },
    ],
  },
  {
    id: 'observatory', name: 'Star Observatory', par: 220, paint: paintObservatory,
    diffs: [
      { id: 'star', x: 200, y: 140, r: 22, label: 'A constellation star went out' },
      { id: 'scope', x: 390, y: 362, r: 50, label: 'The telescope tilted' },
      { id: 'crater', x: 640, y: 110, r: 28, label: 'A moon crater vanished' },
      { id: 'ring', x: 330, y: 182, r: 46, label: 'The planet ring tilted and changed colour' },
      { id: 'comet', x: 158, y: 248, r: 42, label: 'The comet tail shrank' },
      { id: 'dome', x: 585, y: 380, r: 48, label: 'The dome slit opened' },
      { id: 'nebula', x: 430, y: 92, r: 60, label: 'The nebula changed hue' },
    ],
  },
];

// 5 + 6 + 6 + 6 + 6 + 7 + 7 + 7 + 7 + 7 + 7 + 7 = 78 planted differences
// across the twelve scenes, each scene holding five to seven changes.
export const TOTAL_DIFFS = LEVELS.reduce((n, l) => n + l.diffs.length, 0);
