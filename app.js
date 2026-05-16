// ═══════════════════════════════════════════
//  PLANT A PLAN — app.js
// ═══════════════════════════════════════════

const CATS = {
  work:     { l: 'Работа',   e: '💼' },
  personal: { l: 'Личное',   e: '💜' },
  home:     { l: 'Дом',      e: '🏠' },
  health:   { l: 'Здоровье', e: '💚' },
  study:    { l: 'Учёба',    e: '📚' },
};

// Flower placement slots (x/y as fraction of canvas, s = sprite width fraction)
// Arranged around the pond and path like in the reference image
const SLOTS = [
  { x: 0.06, y: 0.80, s: 0.17 },  // bottom-left corner
  { x: 0.15, y: 0.84, s: 0.15 },
  { x: 0.31, y: 0.82, s: 0.16 },  // bottom center / path
  { x: 0.43, y: 0.78, s: 0.15 },
  { x: 0.58, y: 0.80, s: 0.15 },  // bottom right
  { x: 0.68, y: 0.62, s: 0.14 },  // right side mid
  { x: 0.77, y: 0.67, s: 0.15 },
  { x: 0.82, y: 0.74, s: 0.13 },
  { x: 0.20, y: 0.67, s: 0.14 },  // left of pond
  { x: 0.10, y: 0.65, s: 0.13 },
  { x: 0.50, y: 0.88, s: 0.13 },  // very bottom
  { x: 0.37, y: 0.92, s: 0.12 },
];

// ── State ────────────────────────────────────
function load() {
  try { const r = localStorage.getItem('plantaplan'); if (r) return JSON.parse(r); } catch (e) {}
  return { tasks: [], flowers: [] };
}
function save() {
  try { localStorage.setItem('plantaplan', JSON.stringify(S)); } catch (e) {}
}
let S = load(), CF = 'all';

// ── Images ───────────────────────────────────
const IMG_BG   = new Image();
const IMG_ROSE = new Image();
const IMG_LAV  = new Image();

// Images live in the same folder as index.html
IMG_BG.src   = 'garden_bg.jpg';
IMG_ROSE.src = 'rose.png';
IMG_LAV.src  = 'lavender.png';

let loadedCount = 0;
function onLoad() { loadedCount++; if (loadedCount >= 3) render(); }
IMG_BG.onload = IMG_ROSE.onload = IMG_LAV.onload = onLoad;
IMG_BG.onerror = IMG_ROSE.onerror = IMG_LAV.onerror = onLoad;

// ── Actions ──────────────────────────────────
function addTask() {
  const ti = document.getElementById('ti');
  const ci = document.getElementById('ci');
  const n  = ti.value.trim();
  if (!n) return;
  S.tasks.push({ id: Date.now(), name: n, cat: ci.value, done: false });
  ti.value = '';
  save(); render();
}

document.getElementById('ti').addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask();
});

function toggle(id) {
  const t = S.tasks.find(x => x.id === id);
  if (!t || t.done) return;
  t.done = true;
  // alternate rose / lavender
  const type = S.flowers.length % 2 === 0 ? 'rose' : 'lav';
  S.flowers.push({ id: Date.now(), cat: t.cat, type });
  save(); render(); popAnim(type);
}

function del(id) {
  S.tasks = S.tasks.filter(x => x.id !== id);
  save(); render();
}

function filt(c, btn) {
  CF = c;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  render();
}

// ── Bloom pop ────────────────────────────────
function popAnim(type) {
  const el = document.createElement('div');
  el.className = 'pop';
  el.textContent = type === 'rose' ? '🌹' : '💜';
  el.style.left = (80 + Math.random() * (window.innerWidth - 200)) + 'px';
  el.style.top  = (window.innerHeight * 0.45) + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

// ── Render ───────────────────────────────────
function render() {
  document.getElementById('sc-t').textContent = S.tasks.length;
  document.getElementById('sc-d').textContent = S.tasks.filter(t => t.done).length;
  document.getElementById('sc-f').textContent = S.flowers.length;
  renderTasks();
  drawGarden();
}

function renderTasks() {
  const el   = document.getElementById('tasks');
  const list = CF === 'all' ? S.tasks : S.tasks.filter(t => t.cat === CF);
  if (!list.length) {
    el.innerHTML = '<div class="empty-hint">NO TASKS YET...<br>ADD ONE ABOVE!</div>';
    return;
  }
  const bycat = {};
  list.forEach(t => { if (!bycat[t.cat]) bycat[t.cat] = []; bycat[t.cat].push(t); });
  el.innerHTML = Object.entries(bycat).map(([cat, tasks]) => `
    <div class="cat-label">> ${CATS[cat].e} ${CATS[cat].l.toUpperCase()}</div>
    ${tasks.map(t => `
      <div class="task-item${t.done ? ' done' : ''}">
        <div class="chk${t.done ? ' on' : ''}" onclick="${t.done ? '' : ('toggle(' + t.id + ')')}">
          ${t.done ? '✓' : ''}
        </div>
        <div class="tname">${esc(t.name)}</div>
        <button class="bdel" onclick="del(${t.id})">✕</button>
      </div>`).join('')}
  `).join('');
}

// ── Canvas Garden ────────────────────────────
function drawGarden() {
  const canvas = document.getElementById('gc');
  const ctx    = canvas.getContext('2d');
  const W = 660, H = 420;
  ctx.clearRect(0, 0, W, H);
  ctx.imageSmoothingEnabled = false;

  // Background
  if (IMG_BG.complete && IMG_BG.naturalWidth > 0) {
    ctx.drawImage(IMG_BG, 0, 0, W, H);
  } else {
    ctx.fillStyle = '#0a1a0a'; ctx.fillRect(0, 0, W, H);
  }

  // Subtle vignette so flowers pop
  const vign = ctx.createRadialGradient(W/2, H/2, H*0.22, W/2, H/2, H*0.8);
  vign.addColorStop(0, 'rgba(0,0,0,0)');
  vign.addColorStop(1, 'rgba(0,0,0,0.30)');
  ctx.fillStyle = vign;
  ctx.fillRect(0, 0, W, H);

  // Empty-state hint
  if (S.flowers.length === 0) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 10px "Press Start 2P",monospace';
    ctx.fillStyle = 'rgba(160,230,120,0.75)';
    ctx.fillText('COMPLETE A TASK', W/2, H * 0.90);
    ctx.fillText('TO GROW A FLOWER!', W/2, H * 0.90 + 18);
  }

  // Draw flowers
  const roseOk = IMG_ROSE.complete && IMG_ROSE.naturalWidth > 0;
  const lavOk  = IMG_LAV.complete  && IMG_LAV.naturalWidth  > 0;

  S.flowers.forEach((fl, i) => {
    const slot = SLOTS[i % SLOTS.length];
    const img  = fl.type === 'rose' ? IMG_ROSE : IMG_LAV;
    const ok   = fl.type === 'rose' ? roseOk   : lavOk;
    if (!ok) return;

    const sw = W * slot.s;
    const sh = sw * (img.naturalHeight / img.naturalWidth);
    const sx = W * slot.x - sw / 2;
    const sy = H * slot.y - sh;

    // Drop shadow
    ctx.save();
    ctx.globalAlpha = 0.30;
    ctx.fillStyle   = '#000';
    ctx.beginPath();
    ctx.ellipse(sx + sw/2, H * slot.y + 3, sw * 0.36, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Remove black background from PNG sprites via offscreen canvas
    const tmp = document.createElement('canvas');
    tmp.width  = Math.ceil(sw);
    tmp.height = Math.ceil(sh);
    const tc = tmp.getContext('2d');
    tc.imageSmoothingEnabled = false;
    tc.drawImage(img, 0, 0, tmp.width, tmp.height);
    const id = tc.getImageData(0, 0, tmp.width, tmp.height);
    for (let p = 0; p < id.data.length; p += 4) {
      if (id.data[p] < 25 && id.data[p+1] < 25 && id.data[p+2] < 25)
        id.data[p+3] = 0;
    }
    tc.putImageData(id, 0, 0);
    ctx.drawImage(tmp, sx, sy, sw, sh);
  });
}

// ── Utils ────────────────────────────────────
function esc(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Init ─────────────────────────────────────
render();
