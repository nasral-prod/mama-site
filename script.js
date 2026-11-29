'use strict';
/* ===== ИЗМЕНИ ЭТО ПОД СЕБЯ — всё остальное трогать не нужно ===== */
const CONFIG = {
  mom: 'Мамочка',           // как ты её называешь
  son: 'Илья',              // подпись
  lead: 'Сегодня твой день. Я собрал для тебя маленький букет и несколько слов.',
  letter: [
    'Я часто забываю сказать это вслух, поэтому пишу: спасибо тебе. За заботу, за терпение и за то, что ты всегда на моей стороне.',
    'Всё хорошее во мне — от тебя. Ты учила меня быть добрым, честным и не сдаваться, даже когда трудно.',
    'Я очень тебя люблю и горжусь тем, что ты моя мама.'
  ],
  reasons: [
    'За заботу, которую чувствуешь даже на расстоянии',
    'За то, что веришь в меня сильнее, чем я сам',
    'За тёплые слова в нужную минуту',
    'За улыбку, рядом с которой всё становится проще',
    'За то, что ты просто есть'
  ],
  wishes: [
    'Крепкого здоровья и бодрых, солнечных дней.',
    'Спокойствия дома и радости в мелочах.',
    'Больше времени для себя и любимых дел.',
    'Чтобы всё добро, что ты дарила другим, вернулось к тебе вдвойне.'
  ],
  outro: 'Люблю тебя. Обнимаю крепко-крепко.'
};
/* ================================================================ */

const $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);       // можно так: ?mom=Мария
const mom = params.get('mom') || CONFIG.mom;

/* Текст */
$('lead').textContent = CONFIG.lead;
$('greeting').textContent = `Дорогая ${mom.toLowerCase() === 'мамочка' ? 'мамочка' : mom},`;
$('letterText').innerHTML = CONFIG.letter.map(t => `<p>${t}</p>`).join('');
$('sign').textContent = `Твой сын ${CONFIG.son}`;
$('outro').textContent = CONFIG.outro;
$('wishes').innerHTML = CONFIG.wishes.map(w => `<li>${w}</li>`).join('');

/* Цветок */
const NS = 'http://www.w3.org/2000/svg';
const flower = $('flower');
flower.innerHTML = `<defs>
  <linearGradient id="g1" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e0567f"/><stop offset="1" stop-color="#ffb3cb"/></linearGradient>
  <linearGradient id="g2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff7aa2"/><stop offset="1" stop-color="#ffd0b8"/></linearGradient>
  <radialGradient id="g3"><stop offset="0" stop-color="#fff1b8"/><stop offset="1" stop-color="#ffc45c"/></radialGradient></defs>`;
const petal = 'M100 100C66 74 70 22 100 6C130 22 134 74 100 100Z';
const layer = (n, scale, fill, off, base) => {
  for (let k = 0; k < n; k++) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', petal);
    p.setAttribute('fill', fill);
    p.setAttribute('opacity', '.96');
    p.setAttribute('stroke', 'rgba(29,15,43,.25)');
    p.setAttribute('stroke-width', '.8');
    p.setAttribute('class', 'p');
    p.style.setProperty('--a', `${k * 360 / n + off}deg`);
    p.style.setProperty('--i', base + k);
    p.setAttribute('transform-origin', '100 100');
    p.style.scale = scale;
    flower.appendChild(p);
  }
};
layer(10, 1, 'url(#g1)', 0, 0);
layer(8, .78, 'url(#g2)', 18, 5);
layer(6, .55, 'url(#g1)', 8, 9);
const core = document.createElementNS(NS, 'circle');
core.setAttribute('cx', 100); core.setAttribute('cy', 100); core.setAttribute('r', 17);
core.setAttribute('fill', 'url(#g3)'); core.setAttribute('class', 'core');
flower.appendChild(core);

/* Письмо */
const env = $('envelope'), body = $('letterBody');
env.addEventListener('click', () => {
  const open = body.classList.toggle('open');
  env.setAttribute('aria-expanded', open);
  if (open) { burst(24); setTimeout(() => body.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }), 300); }
});

/* Лепестки-причины */
const row = $('petalRow'), reasonEl = $('reason');
CONFIG.reasons.forEach((text, i) => {
  const b = document.createElement('button');
  b.className = 'petal'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', 'false');
  b.setAttribute('aria-label', `Причина ${i + 1}`);
  b.style.setProperty('--r', `${(i - (CONFIG.reasons.length - 1) / 2) * 9}deg`);
  b.textContent = i + 1;
  b.addEventListener('click', () => {
    row.querySelectorAll('.petal').forEach(x => x.setAttribute('aria-selected', 'false'));
    b.setAttribute('aria-selected', 'true');
    reasonEl.textContent = `«${text}»`;
    reasonEl.classList.remove('swap'); void reasonEl.offsetWidth; reasonEl.classList.add('swap');
  });
  row.appendChild(b);
});

/* Падающие лепестки (canvas) */
const cv = $('petals'), ctx = cv.getContext('2d');
let W, H, dpr, items = [];
const resize = () => {
  dpr = Math.min(devicePixelRatio || 1, 2);
  W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
};
addEventListener('resize', resize); resize();
const colors = ['#ff8fb1', '#ffb3cb', '#ffc09f', '#ff7aa2'];
function spawn(x, y, burstMode) {
  items.push({
    x: x ?? Math.random() * W, y: y ?? -20 * dpr,
    s: (7 + Math.random() * 9) * dpr, r: Math.random() * 6.28, vr: (Math.random() - .5) * .06,
    vx: burstMode ? (Math.random() - .5) * 9 * dpr : (Math.random() - .5) * .6 * dpr,
    vy: burstMode ? -(3 + Math.random() * 7) * dpr : (.6 + Math.random() * 1.1) * dpr,
    c: colors[Math.floor(Math.random() * colors.length)], t: Math.random() * 6.28, burst: burstMode
  });
}
function burst(n, x, y) { for (let i = 0; i < n; i++) spawn(x ?? W / 2, y ?? H / 2, true); }
function frame() {
  ctx.clearRect(0, 0, W, H);
  if (!reduce && items.length < 28 && Math.random() < .08) spawn();
  items = items.filter(p => p.y < H + 40 && p.x > -60 && p.x < W + 60);
  for (const p of items) {
    p.t += .02; p.r += p.vr;
    p.x += p.vx + Math.sin(p.t) * .5 * dpr; p.y += p.vy;
    if (p.burst) { p.vy += .18 * dpr; p.vx *= .985; }
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
    ctx.fillStyle = p.c; ctx.globalAlpha = .85;
    ctx.beginPath(); ctx.ellipse(0, 0, p.s * .5, p.s, 0, 0, 6.28); ctx.fill(); ctx.restore();
  }
  requestAnimationFrame(frame);
}
frame();

$('bloom').addEventListener('click', e => burst(26, e.clientX * dpr, e.clientY * dpr));
$('hug').addEventListener('click', () => { burst(60); $('hug').textContent = 'Обнял'; });
