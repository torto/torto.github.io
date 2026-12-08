(() => {
'use strict';

// ---------- Configuração (edite aqui) ----------
const PLAYER_NAME = 'Lisa';
const ME_NAME = 'Guilherme';

const PLAYER_STYLE = { skin: '#f1c9a5', hair: '#5a3520', hairStyle: 'long', shirt: '#f06a8d', pants: '#f1c9a5', shoe: '#5a3b3b', dress: true, bow: '#ffd43b' };
const ME_STYLE = { skin: '#c99a76', hair: '#3a2a20', hairStyle: 'short', shirt: '#2f63c9', pants: '#3b4a6b', shoe: '#2a2a2a', beard: '#3b2a22', glasses: true, cap: '#33383f', bouquet: true };

// Order = order along the path. Each person says they do NOT have the gift.
const NPCS = [
  { name: 'Grandma Rose', x: 12, y: 43, style: { skin: '#f0c8a0', hair: '#d8d8d8', hairStyle: 'bun', shirt: '#9a6bc7', pants: '#e8c9a0', shoe: '#4a3a3a', dress: true }, lines: [
    'Happy birthday, {n}! Guilherme asked me to give you a message today.',
    'He said: "You light up my days just by being you. Happy birthday, Lisa!"',
    'But careful: the gift is NOT with me. Guilherme hid it in a house far away from here. Follow the path and look for it!' ] },
  { name: 'Tim the Fisherman', x: 20, y: 38, style: { skin: '#d9a77c', hair: '#6b4a2a', hairStyle: 'short', shirt: '#3b8f8a', pants: '#5a4a3a', shoe: '#3a2a22', cap: '#e0b04a' }, lines: [
    'Congratulations, {n}! Guilherme left a message for you with me.',
    'He said: "Every moment I spend talking to you is the best part of my day. You deserve all the happiness in the world."',
    'I caught a lot today, but your gift was not in the net. Keep looking!' ] },
  { name: 'Dani the Baker', x: 30, y: 34, style: { skin: '#f3d0b0', hair: '#a8441f', hairStyle: 'long', shirt: '#ffffff', pants: '#f3d0b0', shoe: '#5a3b3b', dress: true, bow: '#e84d4d' }, lines: [
    'Happy birthday, {n}! Guilherme came by early and left a message for you.',
    'He said: "Your smile is the most beautiful thing I have ever seen. I am so glad you exist. Happy birthday!"',
    'The gift is not here at the bakery. Look further ahead, the path is still long!' ] },
  { name: 'Cal the Artist', x: 41, y: 26, style: { skin: '#b98260', hair: '#1f1a18', hairStyle: 'short', shirt: '#e07a2f', pants: '#3a3f5a', shoe: '#2a2a2a', cap: '#8a2f5a' }, lines: [
    'Congratulations, {n}! Guilherme asked me to pass along a message from him.',
    'He said: "Every time you smile, I forget what I was going to say. Thank you for being you. Happy birthday!"',
    'I do not have your gift, you know? Guilherme hid it somewhere even farther away. Keep walking!' ] },
  { name: 'Flora the Gardener', x: 30, y: 22, style: { skin: '#e8b890', hair: '#3a2a20', hairStyle: 'long', shirt: '#4fa85a', pants: '#e8b890', shoe: '#5a3b3b', dress: true, bow: '#ff6fb5' }, lines: [
    'Happy birthday, {n}! Guilherme left a message for you here in the garden.',
    'He said: "You make everything around me feel brighter. I hope this year is as wonderful as you are."',
    'Your gift is not in my garden, but I would say it is very colorful... Keep looking!' ] },
  { name: 'Ben the Mailman', x: 18, y: 14, style: { skin: '#d9a77c', hair: '#3a2a20', hairStyle: 'short', shirt: '#4a78c8', pants: '#2f3f6b', shoe: '#2a2a2a', cap: '#2f4f9a' }, lines: [
    'Congratulations, {n}! I delivered a letter today, and Guilherme asked me to read it to you.',
    'It says: "I think about your smile more than I would like to admit. Happy birthday to someone very special!"',
    'But your gift did not come by mail. Guilherme put it in the house farthest from where you were born. Head northeast!' ] },
  { name: 'Little Mel', x: 40, y: 8, style: { skin: '#f3d0b0', hair: '#e8b04a', hairStyle: 'long', shirt: '#ffd43b', pants: '#f3d0b0', shoe: '#c24a4a', dress: true, bow: '#4fc3f7' }, lines: [
    'Happy birthday, {n}! Guilherme told me to say something very special to you.',
    'He said: "Meeting you was one of the best things that happened to me. Happy birthday, Lisa!"',
    'I do not have the gift either. But it is close! Guilherme is waiting at the last house, right in the corner of the map!' ] },
];

// ---------- Constantes ----------
const T = 16, VW = 320, VH = 180, MW = 64, MH = 48;
const wrap = document.getElementById('wrap');
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

document.querySelectorAll('.nm').forEach(e => { e.textContent = PLAYER_NAME; });
document.title = 'Happy Birthday, ' + PLAYER_NAME + '!';

function resize() {
  const w = Math.min(window.innerWidth, window.innerHeight * 16 / 9);
  wrap.style.width = w + 'px';
  wrap.style.height = (w * 9 / 16) + 'px';
  wrap.style.setProperty('--u', (w / 320) + 'px');
}
window.addEventListener('resize', resize);
resize();

// ---------- Mapa ----------
let seed = 20251205;
function rnd() {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const GRASS = 0, PATH = 1, WATER = 2, SOIL = 3;
const ground = Array.from({ length: MH }, () => new Uint8Array(MW));
const solid = Array.from({ length: MH }, () => new Uint8Array(MW));

const HOUSES = [
  { x: 6, y: 36, w: 5, h: 4, roof: '#c0443a', wall: '#ecd199' },
  { x: 28, y: 36, w: 4, h: 4, roof: '#3f7fbf', wall: '#e8d0a0' },
  { x: 44, y: 26, w: 4, h: 4, roof: '#7a5bb5', wall: '#f0d9a8' },
  { x: 26, y: 12, w: 4, h: 4, roof: '#4a9a5a', wall: '#e6cf9c' },
  { x: 44, y: 13, w: 4, h: 4, roof: '#d0873a', wall: '#efd8a6' },
  { x: 54, y: 4, w: 5, h: 4, roof: '#e86fa8', wall: '#fff0d0' },
];
const START = { x: 8 * T + 8, y: 41 * T + 10 };
const ME = { name: ME_NAME, x: 56, y: 8, style: ME_STYLE, isMe: true };

const PATH_PTS = [[8, 41], [8, 44], [22, 44], [22, 32], [38, 32], [38, 20], [20, 20], [20, 9], [56, 9], [56, 8]];
for (let i = 0; i < PATH_PTS.length - 1; i++) {
  const [ax, ay] = PATH_PTS[i], [bx, by] = PATH_PTS[i + 1];
  const sx = Math.sign(bx - ax), sy = Math.sign(by - ay);
  let x = ax, y = ay;
  for (;;) {
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) ground[y + dy][x + dx] = PATH;
    if (x === bx && y === by) break;
    x += sx; y += sy;
  }
}

function pond(cx, cy, rx, ry) {
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) { ground[y][x] = WATER; solid[y][x] = 1; }
  }
}
pond(48, 38, 6, 4);
pond(8, 20, 5, 3);

for (let y = 36; y < 39; y++) for (let x = 12; x < 16; x++) ground[y][x] = SOIL;

HOUSES.forEach(h => { for (let y = h.y; y < h.y + h.h; y++) for (let x = h.x; x < h.x + h.w; x++) solid[y][x] = 1; });

function nearPathOrReserved(x, y) {
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) continue;
    if (ground[ny][nx] === PATH || ground[ny][nx] === SOIL) return true;
  }
  for (const h of HOUSES) if (x >= h.x - 2 && x < h.x + h.w + 2 && y >= h.y - 1 && y < h.y + h.h + 3) return true;
  for (const n of NPCS.concat([ME])) if (Math.abs(x - n.x) <= 2 && Math.abs(y - n.y) <= 2) return true;
  if (Math.abs(x - START.x / T) < 4 && Math.abs(y - START.y / T) < 4) return true;
  return false;
}

const trees = [];
for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
  if (ground[y][x] !== GRASS || solid[y][x]) continue;
  const edge = x < 2 || y < 2 || x >= MW - 2 || y >= MH - 2;
  if (!edge && nearPathOrReserved(x, y)) continue;
  let p = edge ? 0.95 : 0.05;
  if (!edge && Math.sin(x * 0.21 + y * 0.13) * Math.cos(y * 0.19) > 0.55) p = 0.3;
  if (edge && !(x < 1 || y < 1 || x >= MW - 1 || y >= MH - 1)) p = 0.85;
  if (rnd() < p) { solid[y][x] = 1; trees.push({ x, y, kind: rnd() < 0.2 ? 2 : (rnd() < 0.5 ? 0 : 1) }); }
}
// Borda externa sempre sólida
for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (x === 0 || y === 0 || x === MW - 1 || y === MH - 1) solid[y][x] = 1;

const FLOWER_COLS = ['#ff5a7a', '#ffd43b', '#b66cff', '#ff9a3c', '#ffffff', '#4fc3f7', '#ff6fb5'];
const flowers = [];
for (let y = 2; y < MH - 2; y++) for (let x = 2; x < MW - 2; x++) {
  if (ground[y][x] !== GRASS || solid[y][x]) continue;
  const farGarden = x >= 51 && x <= 61 && y >= 8 && y <= 13;
  if (rnd() < (farGarden ? 0.45 : 0.04)) flowers.push({ x: x * T + 3 + Math.floor(rnd() * 8), y: y * T + 4 + Math.floor(rnd() * 8), c: FLOWER_COLS[Math.floor(rnd() * FLOWER_COLS.length)] });
}

// ---------- Camada de chão pré-renderizada ----------
const groundLayer = document.createElement('canvas');
groundLayer.width = MW * T; groundLayer.height = MH * T;
(function buildGround() {
  const g = groundLayer.getContext('2d');
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const at = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH) ? GRASS : ground[y][x];
  const GRASS_COLS = ['#7bbf4a', '#74b844', '#80c451'];
  for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
    const px = tx * T, py = ty * T, t = ground[ty][tx];
    if (t === GRASS) {
      R(px, py, T, T, GRASS_COLS[Math.floor(rnd() * 3)]);
      for (let i = 0; i < 3; i++) if (rnd() < 0.5) { const gx = px + Math.floor(rnd() * 13), gy = py + Math.floor(rnd() * 13); R(gx, gy, 1, 2, '#5e9e3a'); R(gx + 2, gy + 1, 1, 1, '#5e9e3a'); }
    } else if (t === PATH) {
      R(px, py, T, T, '#d8b57a');
      for (let i = 0; i < 6; i++) R(px + Math.floor(rnd() * 15), py + Math.floor(rnd() * 15), 1, 1, rnd() < 0.5 ? '#c49c62' : '#e6c98f');
      if (at(tx, ty - 1) === GRASS) R(px, py, T, 1, '#b8935a');
      if (at(tx, ty + 1) === GRASS) R(px, py + 15, T, 1, '#b8935a');
      if (at(tx - 1, ty) === GRASS) R(px, py, 1, T, '#b8935a');
      if (at(tx + 1, ty) === GRASS) R(px + 15, py, 1, T, '#b8935a');
    } else if (t === WATER) {
      R(px, py, T, T, '#4d9fdc');
      for (let i = 0; i < 2; i++) R(px + Math.floor(rnd() * 10), py + Math.floor(rnd() * 14), 4, 1, '#8cc9f0');
      if (at(tx, ty - 1) !== WATER) R(px, py, T, 2, '#e8d59a');
      if (at(tx, ty + 1) !== WATER) R(px, py + 14, T, 2, '#e8d59a');
      if (at(tx - 1, ty) !== WATER) R(px, py, 2, T, '#e8d59a');
      if (at(tx + 1, ty) !== WATER) R(px + 14, py, 2, T, '#e8d59a');
    } else {
      R(px, py, T, T, '#8a5a3a');
      for (let r = 3; r < T; r += 4) R(px, py + r, T, 1, '#6f4529');
      R(px + 4, py + 1, 2, 2, '#5fb04a'); R(px + 10, py + 5, 2, 2, '#5fb04a'); R(px + 5, py + 9, 2, 2, '#5fb04a'); R(px + 11, py + 13, 2, 2, '#5fb04a');
    }
  }
  flowers.forEach(f => {
    R(f.x, f.y + 1, 1, 1, '#5e9e3a');
    R(f.x - 1, f.y, 3, 1, f.c); R(f.x, f.y - 1, 1, 3, f.c); R(f.x, f.y, 1, 1, '#ffe066');
  });
})();

// ---------- Desenho de sprites ----------
function darken(hex) {
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.floor(v * 0.7));
  return '#' + [f(n >> 16 & 255), f(n >> 8 & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join('');
}

function drawChar(c, x, y, dir, step, s) {
  const r = (dx, dy, w, h, col) => { c.fillStyle = col; c.fillRect(x + dx, y + dy, w, h); };
  const side = dir === 'left' || dir === 'right';
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + 3, y + 22, 10, 2);
  const l1 = step ? 4 : 5, l2 = step ? 5 : 4;
  r(5, 19, 3, l1, s.pants); r(8, 19, 3, l2, s.pants);
  r(5, 19 + l1 - 1, 3, 1, s.shoe); r(8, 19 + l2 - 1, 3, 1, s.shoe);
  r(4, 10, 8, 9, s.shirt);
  if (s.dress) r(3, 15, 10, 6, s.shirt);
  const a1 = step ? 1 : 0, a2 = step ? 0 : 1;
  if (side) { r(6, 11 + a1, 4, 6, darken(s.shirt)); r(6, 17 + a1, 4, 2, s.skin); }
  else { r(2, 11 + a1, 2, 6, s.shirt); r(12, 11 + a2, 2, 6, s.shirt); r(2, 17 + a1, 2, 2, s.skin); r(12, 17 + a2, 2, 2, s.skin); }
  r(4, 2, 8, 8, s.skin);

  const h = s.hair;
  if (s.hairStyle === 'long') {
    if (dir === 'down') { r(3, 1, 10, 4, h); r(3, 4, 2, 9, h); r(11, 4, 2, 9, h); }
    else if (dir === 'up') r(3, 1, 10, 12, h);
    else if (dir === 'left') { r(3, 1, 10, 4, h); r(8, 4, 5, 9, h); }
    else { r(3, 1, 10, 4, h); r(3, 4, 5, 9, h); }
  } else {
    if (dir === 'down') { r(3, 1, 10, 3, h); r(3, 3, 1, 3, h); r(12, 3, 1, 3, h); }
    else if (dir === 'up') r(3, 1, 10, 8, h);
    else if (dir === 'left') { r(3, 1, 10, 3, h); r(9, 3, 4, 5, h); }
    else { r(3, 1, 10, 3, h); r(3, 3, 4, 5, h); }
    if (s.hairStyle === 'bun') r(6, -1, 4, 3, h);
  }
  if (s.bow) r(dir === 'left' ? 4 : 10, 1, 3, 2, s.bow);

  if (dir !== 'up') {
    if (s.beard) {
      if (dir === 'down') { r(4, 7, 8, 4, s.beard); r(7, 8, 2, 1, '#8a4a44'); }
      else if (dir === 'left') r(4, 7, 5, 4, s.beard);
      else r(7, 7, 5, 4, s.beard);
    } else if (dir === 'down') r(7, 8, 2, 1, '#b5655a');
    if (s.glasses) {
      if (dir === 'down') { r(4, 4, 4, 3, '#222'); r(9, 4, 4, 3, '#222'); r(8, 5, 1, 1, '#222'); r(5, 5, 2, 1, '#cfe8f5'); r(10, 5, 2, 1, '#cfe8f5'); r(6, 5, 1, 1, '#222'); r(10, 5, 1, 1, '#222'); }
      else if (dir === 'left') { r(3, 4, 4, 3, '#222'); r(4, 5, 2, 1, '#cfe8f5'); r(4, 5, 1, 1, '#222'); }
      else { r(9, 4, 4, 3, '#222'); r(10, 5, 2, 1, '#cfe8f5'); r(11, 5, 1, 1, '#222'); }
    } else if (dir === 'down') { r(5, 5, 1, 2, '#2a1a14'); r(10, 5, 1, 2, '#2a1a14'); }
    else if (dir === 'left') r(4, 5, 1, 2, '#2a1a14');
    else r(11, 5, 1, 2, '#2a1a14');
  }
  if (s.cap) {
    const d = darken(s.cap);
    if (dir === 'down') { r(3, 1, 10, 3, s.cap); r(3, 3, 10, 1, d); }
    else if (dir === 'up') r(3, 1, 10, 4, s.cap);
    else if (dir === 'left') { r(3, 1, 10, 3, s.cap); r(1, 3, 5, 1, d); }
    else { r(3, 1, 10, 3, s.cap); r(10, 3, 5, 1, d); }
  }
  if (s.bouquet && dir !== 'up') {
    r(4, 13, 2, 2, '#ff5a7a'); r(6, 11, 2, 2, '#ffd43b'); r(8, 13, 2, 2, '#4fc3f7'); r(10, 12, 2, 2, '#b66cff'); r(7, 13, 2, 2, '#ff9a3c');
    r(6, 15, 4, 4, '#f7e7c6'); r(6, 17, 4, 1, '#ff6fb5');
  }
}

function drawBouquet(c, cx, cy, s) {
  const r = (dx, dy, w, h, col) => { c.fillStyle = col; c.fillRect(cx + dx * s, cy + dy * s, w * s, h * s); };
  r(-11, -1, 5, 3, '#3e9a43'); r(6, -1, 5, 3, '#3e9a43'); r(-3, -1, 6, 4, '#3e9a43');
  const wrapCols = ['#f7e7c6', '#f2d6a8'];
  for (let i = 0; i < 9; i++) r(-10 + i, 3 + i, 20 - 2 * i, 1, wrapCols[i % 2]);
  r(-6, 7, 12, 1, '#ff6fb5');
  [[-8, -2, '#ff5a7a'], [-4, -5, '#ffd43b'], [0, -7, '#b66cff'], [4, -5, '#ff6fb5'], [8, -2, '#4fc3f7'],
   [-5, 0, '#ff9a3c'], [0, -3, '#ffffff'], [5, 0, '#ff5a7a'], [-2, 2, '#4fc3f7'], [2, 2, '#ffd43b']].forEach(([dx, dy, col]) => {
    r(dx - 1, dy, 3, 1, col); r(dx, dy - 1, 1, 3, col); r(dx, dy, 1, 1, col === '#ffd43b' ? '#e08a1e' : '#ffe066');
  });
}

const TREE_COLS = [['#2f8a3a', '#3fa64a', '#236b2d'], ['#2a7a45', '#35935a', '#1d5a34'], ['#ec8fb0', '#f7b3cb', '#c9648a']];
function drawTree(c, t, ox, oy) {
  const px = t.x * T - ox, py = t.y * T - oy, [m, l, d] = TREE_COLS[t.kind];
  const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(px + x, py + y, w, h); };
  r(6, 4, 4, 12, '#6b4425'); r(6, 4, 1, 12, '#85582f');
  r(3, -14, 10, 2, m); r(1, -12, 14, 2, m); r(-1, -10, 18, 8, m);
  r(-1, -4, 18, 3, d); r(1, -1, 14, 2, d);
  r(3, -12, 4, 2, l); r(1, -8, 3, 2, l); r(9, -9, 3, 2, l);
}

function drawHouse(c, h, ox, oy) {
  const px = h.x * T - ox, py = h.y * T - oy, W = h.w * T, H = h.h * T;
  const r = (x, y, w, hh, col) => { c.fillStyle = col; c.fillRect(px + x, py + y, w, hh); };
  r(W - 14, -6, 8, 14, '#8a8a8a'); r(W - 14, -6, 8, 2, '#6a6a6a');
  for (let i = 0; i < 7; i++) { const inset = (6 - i) * 3; r(-4 + inset, i * 4, W + 8 - inset * 2, 4, i % 2 ? h.roof : darken(h.roof)); }
  r(-4, 24, W + 8, 4, darken(darken(h.roof)));
  r(0, 28, W, H - 28, h.wall);
  for (let y = 36; y < H - 4; y += 8) r(0, y, W, 1, 'rgba(120,80,40,.25)');
  r(0, H - 4, W, 4, '#8f8f8f');
  const dx = (W - 16) / 2;
  r(dx, H - 22, 16, 22, '#5a3b22'); r(dx + 2, H - 20, 12, 20, '#8a5530'); r(dx + 10, H - 10, 2, 2, '#ffd43b');
  [8, W - 20].forEach(wx => { r(wx, 36, 12, 12, '#5a3b22'); r(wx + 2, 38, 8, 8, '#9ad1f0'); r(wx + 5, 38, 2, 8, '#5a3b22'); r(wx + 2, 41, 8, 2, '#5a3b22'); });
  if (h === HOUSES[0]) { r(dx - 8, H - 8, 6, 4, '#c24a4a'); }
}

// ---------- Estado ----------
const player = { x: START.x, y: START.y, dir: 'down', moving: false, anim: 0 };
let state = 'title';
let talked = new Set();
let camX = 0, camY = 0;
let clock = 9 * 60, clockAcc = 0;
const keys = {};
let confetti = [];
let endStart = 0, endShown = false;

const el = id => document.getElementById(id);
const dialogEl = el('dialog'), dName = el('dName'), dText = el('dText'), portrait = el('portrait'), pctx = portrait.getContext('2d');
pctx.imageSmoothingEnabled = false;

// ---------- Diálogo ----------
let dlg = null;
function say(name, style, lines, done) {
  dlg = { lines, i: 0, chars: 0, done };
  dName.textContent = name;
  if (style) { portrait.classList.remove('hidden'); pctx.clearRect(0, 0, 16, 14); drawChar(pctx, 0, 1, 'down', 0, style); }
  else portrait.classList.add('hidden');
  dialogEl.classList.remove('hidden');
  state = 'dialog';
  dText.textContent = '';
}
function advance() {
  if (!dlg) return;
  const full = dlg.lines[dlg.i];
  if (dlg.chars < full.length) { dlg.chars = full.length; dText.textContent = full; return; }
  dlg.i++; dlg.chars = 0;
  if (dlg.i >= dlg.lines.length) {
    const done = dlg.done;
    dlg = null; dialogEl.classList.add('hidden');
    if (state === 'dialog') state = 'play';
    if (done) done();
  }
}
dialogEl.addEventListener('pointerdown', e => { e.preventDefault(); advance(); });

function nearestNpc() {
  let best = null, bd = 26;
  for (const n of NPCS.concat([ME])) {
    const d = Math.hypot(player.x - (n.x * T + 8), player.y - (n.y * T + 12));
    if (d < bd) { bd = d; best = n; }
  }
  return best;
}
const npcPos = n => ({ x: n.x * T + 8, y: n.y * T + 12 });

function interact() {
  const n = nearestNpc();
  if (!n) return;
  const p = npcPos(n);
  const dx = p.x - player.x, dy = p.y - player.y;
  player.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'left' : 'right') : (dy > 0 ? 'up' : 'down');
  if (n.isMe) {
    if (talked.size < NPCS.length) {
      say(ME.name, ME.style, ['Hey, ' + PLAYER_NAME + '! So good to see you here!', 'But it is not time yet. Go back and talk to everyone in the village: they want to wish you a happy birthday first!']);
    } else {
      say(ME.name, ME.style, [
        'You made it, ' + PLAYER_NAME + '! You met everyone and got all the way here to me!',
        'Happy birthday, Lisa! I picked the most colorful flowers I could find, because you bring color to my days.',
        'This bouquet is your gift. I hope it makes you smile, and I wish you a beautiful year and a full of joy to my future wife!',
      ], startEnding);
    }
    return;
  }
  talked.add(n.name);
  updateHud();
  say(n.name, n.style, n.lines.map(l => l.replace('{n}', PLAYER_NAME)));
}

function updateHud() { el('hudCount').textContent = 'Wishes: ' + talked.size + '/' + NPCS.length; }
function updateClock() {
  const h = Math.floor(clock / 60) % 24, m = clock % 60;
  el('hudClock').textContent = ((h % 12) || 12) + ':' + String(m).padStart(2, '0') + (h < 12 ? ' am' : ' pm');
}

const music = new Audio(encodeURI('The Goo Goo Dolls - Iris.mp3'));
music.loop = true; music.volume = 0.4;
const muteBtn = document.getElementById('muteBtn');
function setMuted(m) {
  music.muted = m;
  if (muteBtn) muteBtn.textContent = m ? '\u266A\u2715' : '\u266A';
}
if (muteBtn) muteBtn.addEventListener('click', () => setMuted(!music.muted));
window.addEventListener('keydown', e => { if (e.code === 'KeyM') setMuted(!music.muted); });

function startGame() {
  music.play().catch(() => {});
  el('title').classList.add('hidden');
  el('hud').classList.remove('hidden');
  el('touch').classList.remove('hidden');
  state = 'play';
  say('Narrator', null, [
    'Today is ' + PLAYER_NAME + '\'s birthday! She woke up in the house where she was born, and a special gift is waiting for her.',
    'They say it is in the house farthest from where she was born. The way is long, but many people along the path want to wish you a happy birthday!',
    'Use the arrow keys or WASD to walk and E, Space or Enter to talk.',
  ]);
}

function startEnding() {
  state = 'ending';
  endStart = performance.now() / 1000; endShown = false;
  el('hud').classList.add('hidden');
  el('touch').classList.add('hidden');
  confetti = Array.from({ length: 90 }, () => ({ x: Math.random() * VW, y: Math.random() * VH - VH, v: 20 + Math.random() * 40, c: FLOWER_COLS[Math.floor(Math.random() * FLOWER_COLS.length)], s: 1 + Math.floor(Math.random() * 2) }));
}

function reset() {
  talked = new Set(); player.x = START.x; player.y = START.y; player.dir = 'down';
  clock = 9 * 60; updateHud(); updateClock();
  el('ending').classList.add('hidden');
  el('title').classList.remove('hidden');
  state = 'title';
}

el('startBtn').addEventListener('click', startGame);
el('againBtn').addEventListener('click', reset);

// ---------- Entrada ----------
const MOVE_KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
window.addEventListener('keydown', e => {
  if (MOVE_KEYS[e.code]) { keys[MOVE_KEYS[e.code]] = true; e.preventDefault(); return; }
  if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    if (e.repeat) return;
    if (state === 'dialog') advance();
    else if (state === 'play') interact();
    else if (state === 'title') startGame();
  }
});
window.addEventListener('keyup', e => { if (MOVE_KEYS[e.code]) keys[MOVE_KEYS[e.code]] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

document.querySelectorAll('#dpad button').forEach(b => {
  const k = b.dataset.k;
  b.addEventListener('pointerdown', e => { e.preventDefault(); keys[k] = true; });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => { keys[k] = false; }));
});
el('actBtn').addEventListener('pointerdown', e => { e.preventDefault(); if (state === 'play') interact(); });

// ---------- Movimento ----------
function blocked(px, py) {
  const pts = [[px - 4, py - 5], [px + 4, py - 5], [px - 4, py], [px + 4, py]];
  for (const [x, y] of pts) {
    const tx = Math.floor(x / T), ty = Math.floor(y / T);
    if (tx < 0 || ty < 0 || tx >= MW || ty >= MH || solid[ty][tx]) return true;
  }
  for (const n of NPCS.concat([ME])) {
    const p = npcPos(n);
    if (px + 4 > p.x - 5 && px - 4 < p.x + 5 && py > p.y - 5 && py - 5 < p.y) return true;
  }
  return false;
}

function update(dt) {
  if (state === 'play') {
    let dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
    player.moving = dx !== 0 || dy !== 0;
    if (player.moving) {
      if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
      const sp = 70 * dt;
      if (!blocked(player.x + dx * sp, player.y)) player.x += dx * sp;
      if (!blocked(player.x, player.y + dy * sp)) player.y += dy * sp;
      if (Math.abs(dx) >= Math.abs(dy) && dx) player.dir = dx > 0 ? 'right' : 'left';
      else if (dy) player.dir = dy > 0 ? 'down' : 'up';
      player.anim += dt * 8;
    } else player.anim = 0;

    clockAcc += dt;
    if (clockAcc > 1.2 && clock < 23 * 60 + 50) { clockAcc = 0; clock += 10; updateClock(); }
  }
  if (dlg) {
    const full = dlg.lines[dlg.i];
    if (dlg.chars < full.length) { dlg.chars = Math.min(full.length, dlg.chars + dt * 45); dText.textContent = full.slice(0, Math.floor(dlg.chars)); }
  }
  if (state === 'ending') confetti.forEach(p => { p.y += p.v * dt; p.x += Math.sin(p.y * 0.05) * 0.3; if (p.y > VH) { p.y = -4; p.x = Math.random() * VW; } });

  camX = Math.max(0, Math.min(MW * T - VW, player.x - VW / 2));
  camY = Math.max(0, Math.min(MH * T - VH, player.y - VH / 2));
}

// ---------- Render ----------
function drawEnding(t) {
  const g = ctx.createLinearGradient(0, 0, 0, VH);
  g.addColorStop(0, '#6fbaf0'); g.addColorStop(1, '#ffe6b0');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  ctx.fillStyle = '#7bbf4a'; ctx.fillRect(0, 140, VW, 40);
  ctx.fillStyle = '#6aae3c'; ctx.fillRect(0, 140, VW, 2);
  const e = t - endStart;
  const lerp = (a, b, p) => a + (b - a) * Math.max(0, Math.min(1, p));
  const sprite = (x, y, dir, step, style) => { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(5, 5); drawChar(ctx, 0, 0, dir, step, style); ctx.restore(); };
  const done = e > 4.5;
  if (done && !endShown) { endShown = true; el('ending').classList.remove('hidden'); }
  const bob = done ? Math.round(Math.sin(t * 3)) : 0;

  if (e < 3) {
    sprite(70, 50, 'right', 0, PLAYER_STYLE);
    sprite(lerp(300, 170, e / 3), 50, 'left', Math.floor(e * 8) % 2, ME_STYLE);
  } else if (e < 4.5) {
    const p = (e - 3) / 1.5;
    sprite(70, 50, 'right', 0, PLAYER_STYLE);
    sprite(170, 50, 'left', 0, { ...ME_STYLE, bouquet: false });
    drawBouquet(ctx, Math.round(lerp(205, 112, p)), Math.round(lerp(118, 118, p) - Math.sin(Math.PI * p) * 25), lerp(1.5, 2, p));
  } else {
    sprite(70, 50 + bob, 'down', 0, PLAYER_STYLE);
    sprite(180, 50, 'left', 0, { ...ME_STYLE, bouquet: false });
    drawBouquet(ctx, 110, 115 + bob, 2);
    for (let i = 0; i < 8; i++) {
      const hy = 125 - ((e - 4.5) * 22 + i * 14) % 110, hx = 95 + i * 14 + Math.sin(e * 2 + i) * 4;
      ctx.fillStyle = i % 2 ? '#ff5a7a' : '#ff9ab8';
      [[0, 0, 2, 1], [3, 0, 2, 1], [-1, 1, 7, 2], [0, 3, 5, 1], [1, 4, 3, 1], [2, 5, 1, 1]].forEach(([dx, dy, w, h]) => ctx.fillRect(Math.round(hx + dx), Math.round(hy + dy), w, h));
    }
    confetti.forEach(p => { ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s + 1, p.s + 1); });
  }
}

function drawTitle(t) {
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const g = ctx.createLinearGradient(0, 0, 0, 115);
  g.addColorStop(0, '#0a1c5a'); g.addColorStop(0.35, '#1c5cb4'); g.addColorStop(0.75, '#2fa8d8'); g.addColorStop(1, '#5fe0c8');
  R(0, 0, VW, 130, '#000'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, 130);
  for (let i = 0; i < 40; i++) if (i % 3 || Math.sin(t * 2 + i) > 0.2) R((i * 97) % VW, (i * 53) % 40, 1, 1, i % 5 ? '#cfe3ff' : '#ffffff');

  const cloud = (x, y, k) => {
    x = Math.round(x);
    R(x, y + 8 * k, 44 * k, 10 * k, '#f4fbff'); R(x + 6 * k, y + 2 * k, 18 * k, 10 * k, '#ffffff');
    R(x + 20 * k, y, 18 * k, 12 * k, '#ffffff'); R(x + 30 * k, y + 6 * k, 14 * k, 8 * k, '#f4fbff'); R(x, y + 16 * k, 44 * k, 3 * k, '#bcd9ee');
  };
  cloud(-14 + Math.sin(t * 0.3) * 3, 62, 1); cloud(6 + Math.sin(t * 0.25 + 1) * 3, 80, 1);
  cloud(262 + Math.sin(t * 0.28) * 3, 58, 1); cloud(284 + Math.sin(t * 0.2 + 2) * 3, 78, 1);

  const tri = (x, f, p, a) => Math.abs((((x * f + p) % 2) + 2) % 2 - 1) * a;
  const back = x => 30 + tri(x, 0.012, 0.3, 28) + tri(x, 0.031, 1, 8);
  const mid = x => 18 + tri(x, 0.017, 1.1, 26) + tri(x, 0.043, 0.4, 6);
  const front = x => 8 + tri(x, 0.025, 0.6, 16);
  for (let x = 0; x < VW; x += 2) {
    const hb = back(x); R(x, Math.round(118 - hb), 2, Math.round(hb), '#3f93b8');
    const hm = mid(x); R(x, Math.round(118 - hm), 2, Math.round(hm), mid(x + 2) > hm ? '#35c070' : '#1f8f58'); R(x, Math.round(118 - hm), 2, 1, '#8fe8a0');
    const hf = front(x); R(x, Math.round(118 - hf), 2, Math.round(hf), front(x + 2) > hf ? '#4fd06a' : '#2fa650');
  }

  R(0, 112, VW, 24, '#58b83c');
  for (let i = 0; i < 50; i++) R((i * 53) % VW, 114 + (i * 7) % 20, 1, 2, '#3f9a2c');
  R(0, 128, VW, 52, '#e3a83e');
  for (let i = 0; i < 90; i++) R((i * 37) % VW, 130 + (i * 23) % 50, 2, 1, i % 2 ? '#cf9230' : '#f0c25a');
  for (let y = 140; y < 180; y += 2) { const w = Math.round((y - 140) * 1.4); R(0, y, w, 2, '#58b83c'); R(VW - w, y, w, 2, '#58b83c'); }

  [[0, 96], [224, 96]].forEach(([fx, fw]) => {
    R(fx, 114, fw, 3, '#a07840'); R(fx, 121, fw, 3, '#a07840');
    for (let x = fx; x < fx + fw; x += 12) { R(x, 108, 4, 20, '#8a6234'); R(x, 108, 4, 2, '#b08848'); }
  });
  drawTree(ctx, { x: 0, y: 7, kind: 0 }, 0, 0);
  drawTree(ctx, { x: 18, y: 7, kind: 1 }, 0, 0);

  drawHouse(ctx, { x: 7.5, y: 5, w: 5, h: 4, roof: '#c9573a', wall: '#a8885a' }, 0, 0);

  const peck = Math.round(Math.abs(Math.sin(t * 3)));
  R(96, 134, 8, 6, '#f3e6d0'); R(102, 131 + peck, 4, 5, '#f3e6d0'); R(102, 130 + peck, 2, 1, '#d33'); R(106, 133 + peck, 2, 1, '#f0a030'); R(97, 140, 1, 2, '#f0a030'); R(101, 140, 1, 2, '#f0a030');
  [104, 118].forEach(x => { R(x - 1, 151, 7, 2, '#a9742f'); R(x, 145, 5, 3, '#3fa84a'); R(x + 1, 148, 3, 3, '#d33a3a'); });
  const dx = Math.round(196 + Math.sin(t * 1.5) * 10), dy = 160 - Math.round(Math.abs(Math.sin(t * 6)) * 2);
  R(dx, dy + 3, 9, 5, '#d9a23c'); R(dx + 8, dy, 5, 5, '#e8b24a'); R(dx + 8, dy, 2, 3, '#8a5a1a'); R(dx + 12, dy + 2, 1, 1, '#222');
  R(dx + 1, dy + 8, 2, 2, '#b8832a'); R(dx + 6, dy + 8, 2, 2, '#b8832a'); R(dx - 2, dy + 1, 3, 2, '#d9a23c');

  const bob = Math.round(Math.sin(t * 3));
  const sprite = (x, y, dir, style) => { ctx.save(); ctx.translate(x, y); ctx.scale(2, 2); drawChar(ctx, 0, 0, dir, 0, style); ctx.restore(); };
  sprite(36, 116 + bob, 'right', PLAYER_STYLE);
  sprite(248, 116, 'left', ME_STYLE);
}

function render(t) {
  if (state === 'title') { drawTitle(t); return; }
  if (state === 'ending') { drawEnding(t); return; }
  const ox = Math.round(camX), oy = Math.round(camY);
  ctx.drawImage(groundLayer, ox, oy, VW, VH, 0, 0, VW, VH);

  const items = [];
  for (const tr of trees) {
    const px = tr.x * T - ox, py = tr.y * T - oy;
    if (px > -24 && px < VW + 8 && py > -8 && py < VH + 24) items.push({ y: tr.y * T + 16, f: () => drawTree(ctx, tr, ox, oy) });
  }
  for (const h of HOUSES) items.push({ y: (h.y + h.h) * T, f: () => drawHouse(ctx, h, ox, oy) });
  const near = state === 'play' ? nearestNpc() : null;
  for (const n of NPCS.concat([ME])) {
    const p = npcPos(n);
    items.push({ y: p.y + 12, f: () => {
      drawChar(ctx, Math.round(p.x - 8 - ox), Math.round(p.y + 12 - 24 - oy), n.dir || 'down', 0, n.style);
      if (n === near) {
        const bx = Math.round(p.x - 5 - ox), by = Math.round(p.y - 24 - oy - 2 + Math.sin(t * 6));
        ctx.fillStyle = '#4a2610'; ctx.fillRect(bx - 1, by - 1, 12, 12);
        ctx.fillStyle = '#fff3d0'; ctx.fillRect(bx, by, 10, 10);
        ctx.fillStyle = '#4a2610'; ctx.font = 'bold 8px monospace'; ctx.textBaseline = 'top'; ctx.fillText('E', bx + 2, by + 1);
      }
    } });
  }
  items.push({ y: player.y, f: () => drawChar(ctx, Math.round(player.x - 8 - ox), Math.round(player.y - 24 - oy), player.dir, Math.floor(player.anim) % 2, PLAYER_STYLE) });
  items.sort((a, b) => a.y - b.y).forEach(i => i.f());
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  update(dt);
  render(now / 1000);
  requestAnimationFrame(frame);
}
updateHud(); updateClock();
requestAnimationFrame(frame);
})();
