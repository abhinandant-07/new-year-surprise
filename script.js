const $ = id => document.getElementById(id);
const M = surpriseMessages, keys = Object.keys(M).filter(k => k !== 'welcome' && k !== 'finalMessage');
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[rnd(0, a.length) | 0];
const COLORS = ['#ff2fb3', '#20e6ff', '#ffd23f', '#9d5cff', '#4dff9a', '#ff6b3d'];

// ---------- typing effect ----------
const typing = new Map();
function type(el, text = '') {
  clearInterval(typing.get(el));
  const chars = window.Intl && Intl.Segmenter ? [...new Intl.Segmenter().segment(text)].map(s => s.segment) : [...text];
  let i = 0; el.textContent = '';
  typing.set(el, setInterval(() => {
    el.textContent += chars[i++] || ''; el.scrollTop = el.scrollHeight;
    if (i >= chars.length) clearInterval(typing.get(el));
  }, 40));
  el.onclick = () => { clearInterval(typing.get(el)); el.textContent = text; }; // tap to skip
}

function show(name) {
  document.querySelectorAll('section').forEach(s => s.classList.toggle('on', s.id === name));
  document.body.dataset.scene = name;
  const w = document.createElement('div'); w.className = 'wipe'; document.body.append(w); setTimeout(() => w.remove(), 900);
}

// ---------- music ----------
const bgm = $('bgm'); bgm.volume = .5;
const playMusic = () => bgm.play().catch(() => {});
$('play').onclick = () => bgm.paused ? playMusic() : bgm.pause();
bgm.onplay = () => { $('play').innerHTML = '<b class="note">♫</b> Pause'; $('play').classList.add('playing'); };
bgm.onpause = () => { $('play').textContent = '♫ Play'; $('play').classList.remove('playing'); };
$('mute').onclick = () => { bgm.muted = !bgm.muted; $('mute').textContent = bgm.muted ? '🔇' : '🔊'; };

// ---------- welcome and lock ----------
type($('hello'), M.welcome);
$('open').onclick = () => { playMusic(); show('lock'); crackers(5); };
let unlocking = false;
function unlock() {
  if (unlocking) return;
  if ($('pw').value.trim() !== '2603') {
    const door = document.querySelector('.door');
    door.classList.remove('shake'); void door.offsetWidth; door.classList.add('shake');
    $('err').textContent = 'Oopsie! The fairies say that’s not the code 🧚 Try again.';
    $('pw').value = ''; return;
  }
  unlocking = true; $('lk').classList.add('open'); $('err').textContent = 'The door is opening ✨';
  crackers(7);
  setTimeout(() => { show('main'); crackers(6); }, 1600);
}
$('unlock').onclick = unlock;
$('pw').onkeydown = e => { if (e.key === 'Enter') unlock(); };

// ---------- floating letters ----------
const SHAPES = ['♥', '★', '🦋', '●', '✿', '✦'], seen = new Set();
let current = 0;
const label = k => k.replace(/^letter/, '');
keys.forEach((k, i) => {
  const b = document.createElement('button');
  b.className = 'obj'; b.style.setProperty('--c', COLORS[i % 6]);
  b.style.animationDelay = -i * .9 + 's'; b.style.animationDuration = 4 + i % 3 + 's';
  b.innerHTML = `<i style="color:${COLORS[i % 6]}">${SHAPES[i % 6]}</i><span></span>`;
  b.lastChild.textContent = label(k); b.setAttribute('aria-label', 'Open letter ' + label(k));
  b.onclick = () => { if (!$('modal').classList.contains('on')) openLetter(i, b); };
  $('sky').append(b);
});
function openLetter(i, from) {
  current = i; clearTimeout(closeLetter.t);
  if (from) { from.classList.add('picked'); setTimeout(() => from.classList.remove('picked'), 800); burst(r0(from).x, r0(from).y, 30); }
  const card = $('card'), r = from && from.getBoundingClientRect();
  card.style.setProperty('--x', r ? r.x + r.width / 2 - innerWidth / 2 + 'px' : '60vw');
  card.style.setProperty('--y', r ? r.y + r.height / 2 - innerHeight / 2 + 'px' : '0px');
  $('modal').classList.remove('on'); void card.offsetWidth; // restart animations
  card.className = 'card v' + i % 4; $('modal').classList.add('on');
  $('ttl').textContent = 'Letter ' + label(keys[i]); $('msg').textContent = ''; clearInterval(typing.get($('msg')));
  clearTimeout(openLetter.t); openLetter.t = setTimeout(() => type($('msg'), M[keys[i]]), 2000);
  $('prev').disabled = !i; $('prev').style.opacity = i ? 1 : .4;
  $('next').textContent = i === keys.length - 1 ? 'Celebrate 🎆' : 'Next';
  seen.add(i); $('sky').children[i].classList.add('seen');
  $('toEnd').hidden = seen.size < keys.length;
  burst(innerWidth / 2, innerHeight / 2, 80); crackers(3, true); setTimeout(() => $('modal').classList.contains('on') && crackers(5, true), 1400);
}
const r0 = el => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
function closeLetter(instant) {
  clearTimeout(openLetter.t); clearInterval(typing.get($('msg')));
  if (!$('modal').classList.contains('on') || $('card').classList.contains('closing')) return;
  const done = () => $('modal').classList.remove('on');
  if (instant === true) return done();
  $('card').classList.add('closing'); burst(innerWidth / 2, innerHeight / 2, 50);
  closeLetter.t = setTimeout(done, 480);
}
$('close').onclick = () => closeLetter();
$('prev').onclick = () => current && openLetter(current - 1);
$('next').onclick = () => current < keys.length - 1 ? openLetter(current + 1) : celebrate();
addEventListener('keydown', e => { if (e.key === 'Escape') closeLetter();  });

// ---------- finale ----------
let party = false, elapsed = 0, wait = 0;
function celebrate() {
  closeLetter(true); show('end'); playMusic();
  party = true; elapsed = 0; wait = 0; sparks = []; rockets = [];
  $('stop').textContent = 'Stop fireworks';
  clearInterval(typing.get($('final'))); $('final').textContent = '';
  clearTimeout(celebrate.t); celebrate.t = setTimeout(() => { document.body.classList.remove('intro'); type($('final'), M.finalMessage); magic(); }, 3900);
  document.body.classList.add('intro'); gather();
  launchHeartBalloons();
  const intro = $('yearIntro');
  intro.classList.remove('play'); void intro.offsetWidth; intro.classList.add('play');
  crackers(14);
  setTimeout(() => { if (document.body.dataset.scene === 'end') { crackers(12); writeSky('2027'); } }, 1850);
}
$('toEnd').onclick = $('replay').onclick = celebrate;
$('stop').onclick = () => { party = !party; $('stop').textContent = party ? 'Stop fireworks' : 'Resume fireworks'; };
$('back').onclick = () => { clearTimeout(celebrate.t); document.body.classList.remove('intro'); $('yearIntro').classList.remove('play'); party = false; sparks = []; rockets = []; if(balloonTimer) clearInterval(balloonTimer); $('balloons').innerHTML=''; show('main'); };

// ---------- extra magic ----------
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const fl = document.createElement('div'); fl.id = 'flash'; document.body.append(fl);
let lastFlash = 0;
function flash() {
  if (calm || !party || !fl.animate || performance.now() - lastFlash < 3000) return;
  lastFlash = performance.now(); fl.animate([{ opacity: .18 }, { opacity: 0 }], 600);
}
function gather() { // particles fly into the centre
  if (calm) return;
  for (let i = 0; i < (small ? 160 : 320); i++) {
    const a = rnd(0, 7), d = rnd(.3, .6) * Math.max(W, H), x = W / 2 + Math.cos(a) * d, y = H / 2 + Math.sin(a) * d;
    spark(x, y, -Math.cos(a) * d * 1.3, -Math.sin(a) * d * 1.3, pick(['#ffe49a', ...COLORS]), rnd(1, 1.6), 0, 2);
  }
}
function magic() { // hearts, stars and confetti together
  for (let i = 0; i < (small ? 70 : 140); i++) {
    const h = document.createElement('i'), c = pick(COLORS);
    h.textContent = pick(['♥', '★', '✦', '▮', '●']);
    h.style.cssText = `position:fixed;left:${rnd(0, 97)}vw;top:-30px;z-index:1;pointer-events:none;color:${c};font-size:${rnd(10, 24)}px`;
    if (calm || !h.animate) return;
    document.body.append(h);
    h.animate([{ transform: 'none' }, { transform: `translate(${rnd(-80, 80)}px,108vh) rotate(${rnd(-720, 720)}deg)`, opacity: .3 }], { duration: rnd(3000, 6500), delay: rnd(0, 900), fill: 'both' }).onfinish = () => h.remove();
  }
}
document.addEventListener('visibilitychange', () => document.body.classList.toggle('hidden-tab', document.hidden));

// ---------- canvas ----------
const cv = $('fx'), g = cv.getContext('2d');
let W, H, sparks = [], rockets = [], stars = [], floaters = [], shoot = null, px = 0, py = 0;
const small = matchMedia('(max-width:700px)').matches, MAX = small ? 1500 : 3200;

// Floating heart balloons are created only for the finale.
let balloonTimer = null;
function launchHeartBalloons() {
  const layer = $('balloons');
  layer.innerHTML = ''; clearInterval(balloonTimer);
  const colors = [['#ff9ad0','#e5187a'],['#ff8a8a','#c80f2e'],['#dcb0ff','#7526c9'],['#fff0a8','#d98a00']];
  let n = 0;
  const add = (x = rnd(2, 90)) => {
    if (document.hidden || layer.children.length > (small ? 12 : 24)) return;
    const el = document.createElement('span'), [hi, lo] = pick(colors), id = 'hb' + n++, size = rnd(36, small ? 64 : 96);
    el.className = 'heart-balloon';
    el.style.cssText = `left:${x}%;--size:${size}px;--glow:${lo};--duration:${rnd(12, 20)}s;--delay:${rnd(0, 1)}s`;
    const deco = Math.random() < .3 ? '<g fill="#fff6c0"><circle cx="38" cy="45" r="2.5"/><circle cx="62" cy="38" r="3.5"/><circle cx="55" cy="60" r="2"/><text x="50" y="55" font-size="18" text-anchor="middle">✦</text></g>' : '';
    el.innerHTML = `<svg viewBox="0 0 100 240"><defs><radialGradient id="${id}" cx=".32" cy=".25" r=".85"><stop stop-color="${hi}"/><stop offset=".65" stop-color="${lo}"/><stop offset="1" stop-color="#3a0730"/></radialGradient></defs><path class="str" d="M50 88q-14 30 2 60t-4 80"/><path fill="url(#${id})" d="M50 88C18 66 3 48 3 29C3 13 15 4 28 4c10 0 18 6 22 15C54 10 62 4 72 4c13 0 25 9 25 25c0 19-15 37-47 59z"/><path d="M45 87h10l-5 8z" fill="${lo}"/><ellipse cx="24" cy="23" rx="11" ry="7" fill="#fff" opacity=".6" transform="rotate(-38 24 23)"/>${deco}</svg>`;
    el.onanimationend = e => { if (e.target === el) el.remove(); };
    layer.append(el);
  };
  for (let i = 0; i < (small ? 5 : 9); i++) add();
  let tick = 0;
  balloonTimer = setInterval(() => {
    if (document.body.dataset.scene !== 'end') return;
    if (++tick % 6) add(); else { const x = rnd(8, 75); add(x); add(x + 6); add(x + 12); }
  }, small ? 1800 : 1200);
}
function resize() {
  const d = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
  W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d;
  cv.style.width = W + 'px'; cv.style.height = H + 'px'; g.setTransform(d, 0, 0, d, 0, 0);
}
addEventListener('resize', resize); resize();
for (let i = 0; i < (small ? 90 : 180); i++) stars.push({ x: Math.random(), y: Math.random(), z: rnd(.3, 2), c: pick(['#fff', ...COLORS]) });
for (let i = 0; i < (small ? 10 : 18); i++) floaters.push({ x: Math.random(), y: Math.random(), s: rnd(.01, .04), t: rnd(0, 9), e: i < 4 ? '🦋' : pick(['✦', '♥', '◇', '●']), c: pick(COLORS) });

function spark(x, y, vx, vy, c, life = 1, grav = 60, size = 2) {
  if (sparks.length < MAX) sparks.push({ x, y, vx, vy, c, life, grav, size });
}
function burst(x, y, n) { for (let i = 0; i < n; i++) { const a = rnd(0, 7), v = rnd(30, 250); spark(x, y, Math.cos(a) * v, Math.sin(a) * v, pick(COLORS), rnd(.5, 1.2)); } }
function explode(x, y) {
  const shape = pick(['sphere','ring','heart','star','willow','double','palm','spiral','chrysanthemum','peony','glitter','rainbow']);
  const c = shape === 'willow' || shape === 'glitter' ? '#ffd23f' : pick(COLORS), c2 = pick(COLORS);
  const n = small ? 82 : 150, depth = rnd(.55, 1.15), power = rnd(135, small ? 215 : 315) * depth;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2; let vx = Math.cos(a), vy = Math.sin(a), k = 1, col = c;
    if (shape === 'sphere' || shape === 'willow' || shape === 'chrysanthemum') k = Math.sqrt(Math.random());
    if (shape === 'double' && i % 2) { k = .5; col = c2; }
    if (shape === 'star') k = .38 + .62 * Math.abs(Math.cos(a * 2.5));
    if (shape === 'heart') { vx = Math.sin(a) ** 3; vy = -(13 * Math.cos(a) - 5 * Math.cos(2*a) - 2 * Math.cos(3*a) - Math.cos(4*a)) / 16; }
    if (shape === 'palm') { const b = (i % 11) / 11 * Math.PI * 2; vx = Math.cos(b); vy = Math.sin(b); k = .25 + i/n; }
    if (shape === 'spiral') { vx = Math.cos(a*3); vy = Math.sin(a*3); k = .18 + i/n; }
    if (shape === 'peony') k = .55 + Math.random()*.45;
    if (shape === 'glitter') k = Math.random();
    if (shape === 'rainbow') col = `hsl(${i / n * 360} 100% 65%)`;
    const willow = shape === 'willow';
    spark(x,y,vx*k*power,vy*k*power,col,willow?rnd(2.4,3.5):rnd(1.25,2.1),willow?72:52,rnd(1.5,3.2)*depth);
    if (shape === 'glitter' && sparks.length) sparks[sparks.length-1].twinkle = true;
    if (i % 5 === 0 && sparks.length) sparks[sparks.length-1].pop = true;
    if (i % 3 === 0) spark(x,y,vx*k*power*.55,vy*k*power*.55,c2,rnd(.8,1.4),45,1.2);
  }
  spark(x,y,0,0,'#fff',.2,0,small?48:78);
  for(let j=0;j<(small?18:32);j++){const a=j/32*Math.PI*2; spark(x,y,Math.cos(a)*power*.55,Math.sin(a)*power*.55,'#fff1b8',rnd(.7,1.2),35,1.1);}
  flash();
  boom();
}

// quick crackers anywhere; edges=true keeps the letter readable
function crackers(n, edges) {
  for (let i = 0; i < n; i++) setTimeout(() => explode(
    edges ? pick([.06, .94]) * W : rnd(.1, .9) * W, rnd(.08, edges ? .92 : .6) * H), i * 170);
}

// cracker sound made in the browser (follows the mute button)
let ac, lastBoom = 0;
addEventListener('pointerdown', () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); });
function boom() {
  if (!ac || bgm.muted || ac.currentTime - lastBoom < .12) return;
  lastBoom = ac.currentTime;
  const b = ac.createBuffer(1, ac.sampleRate * .6, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.exp(-i / d.length * 9) + (Math.random() < .002 ? .6 : 0));
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
  src.buffer = b; f.type = 'lowpass'; f.frequency.value = rnd(900, 3000); v.gain.value = .25;
  src.connect(f); f.connect(v); v.connect(ac.destination); src.start();
}

// fireworks that spell a word
function writeSky(word) {
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = Math.min(W, 700) | 0; c.height = 110;
  x.font = `900 ${Math.min(90, c.width / 5)}px sans-serif`; x.textAlign = 'center'; x.fillText(word, c.width / 2, 85);
  const d = x.getImageData(0, 0, c.width, c.height).data, col = pick(COLORS);
  for (let j = 0; j < c.height; j += 4) for (let i = 0; i < c.width; i += 4)
    if (d[(j * c.width + i) * 4 + 3] > 128) spark((W - c.width) / 2 + i, H * .04 + j, 0, 0, col, rnd(2, 2.6), 3, 2.5);
  boom();
}
const launch = () => rockets.push({ x: rnd(.08, .92) * W, y: H, top: rnd(.1, .55) * H, c: pick(COLORS) });

addEventListener('pointermove', e => {
  px = e.clientX / W - .5; py = e.clientY / H - .5;
  for (let i = 0; i < 2; i++) spark(e.clientX, e.clientY, rnd(-30, 30), rnd(-30, 30), pick(COLORS), .5, 20);
});
addEventListener('pointerdown', e => burst(e.clientX, e.clientY, 25));

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, .1); last = now;
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  for (const s of stars) {
    g.globalAlpha = .3 + .5 * Math.abs(Math.sin(now / 900 * s.z + s.x * 20)); g.fillStyle = s.c;
    g.fillRect(s.x * W - px * s.z * 25, s.y * H - py * s.z * 25, s.z, s.z);
  }
  g.globalAlpha = .55; g.textAlign = 'center';
  for (const f of floaters) {
    f.y = (f.y - f.s * dt + 1) % 1; g.fillStyle = f.c; g.font = (f.e === '●' ? 30 : 18) + 'px serif';
    g.fillText(f.e, f.x * W + Math.sin(now / 1400 + f.t) * 40 - px * 40, f.y * H);
  }
  if (!shoot && Math.random() < dt / 2.5) shoot = { x: rnd(0, W), y: rnd(0, H / 2), l: 1 };
  if (shoot) {
    shoot.x += 600 * dt; shoot.y += 260 * dt; shoot.l -= dt;
    g.globalAlpha = Math.max(shoot.l, 0); g.strokeStyle = '#fff'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(shoot.x, shoot.y); g.lineTo(shoot.x - 90, shoot.y - 39); g.stroke();
    if (shoot.l <= 0) shoot = null;
  }
  if (party) {
    elapsed += dt; wait -= dt;
    if (wait <= 0) { launch(); if (Math.random() < .42) { launch(); if (Math.random() < .45) launch(); } wait = rnd(.22, .58); }
    // flower pots from the bottom corners
    for (const fx of [.08, .92]) for (let i = 0; i < (small ? 2 : 4); i++) spark(fx * W, H, rnd(-60, 60), -rnd(.4, .85) * H, pick(['#ffd23f', '#fff3a0', '#ff6b3d']), rnd(.6, 1.2), H * .6, 2);
    const t = elapsed % 14;
    if (t < dt && elapsed > 1) crackers(small ? 7 : 11); // grand volley
    if (t >= 10 && t - dt < 10) magic();
    if (t >= 6 && t - dt < 6) writeSky(pick(['2027', 'HAPPY NEW YEAR', 'NEETHU ❤']));
    if (Math.random() < dt * 14) spark(rnd(0, W), -5, rnd(-25, 25), rnd(40, 90), pick(COLORS), 6, 5, 5); // confetti
  }
  if (document.body.dataset.scene === 'end') {
    const left = Math.max(0, Math.ceil(120 - elapsed));
    $('prog').style.width = Math.min(100, elapsed / 1.2) + '%';
    $('clock').textContent = left ? `Celebration: ${left / 60 | 0}:${String(left % 60).padStart(2, '0')} to go` : 'Two magical minutes! The sky is still yours ✨';
  }
  rockets = rockets.filter(r => {
    r.y -= H * .8 * dt; spark(r.x + 1, r.y + 12, rnd(-12, 12), rnd(20, 70), '#ffd23f', rnd(.3, .6), 40, 1.5); g.globalAlpha = 1; g.fillStyle = r.c; g.fillRect(r.x, r.y, 3, 14);
    if (r.y > r.top) return true;
    explode(r.x, r.y); return false;
  });
  sparks = sparks.filter(p => {
    p.life -= dt;
    if (p.life <= 0) { if (p.pop) for (let i = 0; i < 4; i++) spark(p.x, p.y, rnd(-70, 70), rnd(-70, 70), pick(['#fff', '#ffd23f']), rnd(.2, .5), 30, 1.5); return false; }
    const ox = p.x, oy = p.y; p.vy += p.grav * dt; p.vx *= 1 - .7 * dt; p.vy *= 1 - .7 * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    g.globalAlpha = Math.min(1, p.life) * (p.twinkle && Math.random() < .4 ? .2 : 1); g.strokeStyle = p.c; g.lineWidth = p.size;
    g.beginPath(); g.moveTo(ox, oy); g.lineTo(p.x, p.y + 1); g.stroke(); return true;
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
crackers(4); // welcome crackers
