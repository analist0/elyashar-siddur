/* סידור כוונות אלישר · מנוע הכוונות
   One engine places and animates every kavana in the flat views:
   - placement: above the word, over the line already read, a fixed band at
     the top, or in the gap between lines; never pushes text.
   - timing: starts `lead` words before the word, fades one word after it.
   - levels: full (particles on one canvas), light (CSS/WAAPI), quiet (fade).
   - effects: נשמת האות, משיכה מגנטית, גל רוחני, אש לבנה, שלושת האבות,
     עומק תלת־ממדי, plus the legacy motions 0..12 for saved kavanot.
   An effect is a definition {a,b,type,picks,text,tone,path,time,delay,fx}:
   the same objects the studio writes and the legacy store keeps. */
(() => {
  'use strict';
  const P = window.nextPrefs, lib = window.kavLib;
  const $ = s => document.querySelector(s);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || !!window.reducedA?.();
  const FX_NAMES = { soul: 'נשמת האות', magnet: 'משיכה מגנטית', wave: 'גל רוחני', fire: 'אש לבנה', fathers: 'שלושת האבות', depth: 'עומק תלת־ממדי' };

  /* ----------------------------------------------------------- level */
  let measured = null;
  function deviceGuess() {
    const cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
    return cores <= 4 && mem <= 2 ? 'light' : 'full';
  }
  function measureFps() {
    // Frame rate in the first seconds; the level drops silently if it is low.
    let n = 0, t0 = 0;
    const step = t => { if (!t0) t0 = t; n++; if (t - t0 < 2500) requestAnimationFrame(step); else { const fps = n * 1000 / (t - t0); measured = fps < 24 ? 'quiet' : fps < 42 ? 'light' : 'full'; document.documentElement.dataset.fps = Math.round(fps); } };
    requestAnimationFrame(step);
  }
  const ORDER = ['quiet', 'light', 'full'];
  function level() {
    if (reduced()) return 'quiet';
    const pref = P.get('fx');
    if (pref !== 'auto') return pref;
    const g = deviceGuess(), m = measured || 'full';
    return ORDER[Math.min(ORDER.indexOf(g), ORDER.indexOf(m))];
  }

  /* ----------------------------------------------------------- lookup */
  const memo = new Map();
  function forget() { memo.clear(); }
  function levels() {
    const form = P.get('form');
    if (form === 'mekubalim') return ['sod', 'remez', 'names'];
    return P.get('levels') || [];
  }
  const DIVINE = new Set(['ה', 'אדני', 'אלהינו', 'אלהי', 'ואלהי', 'אלהים']);
  function kavAt(p, j) {
    const key = p + ':' + j + ':' + levels().join(',');
    if (memo.has(key)) return memo.get(key);
    let out = null;
    const lv = levels(), items = window.siddur?.items;
    if (items && items[p] && !lv.includes('none')) {
      const r = window.kavAt?.(p, j) || {};
      const sod = lib.SOD.find(s => s.i === p && s.a <= j && j <= s.b && s.approvedBy);
      const def = window.kavDefaults ? window.kavDefaults(j) : { a: j, b: j };
      const simple = (text, level, tone, src) => ({ ...def, a: j, b: j, type: 'free', text, out: text, tone: tone || '#ffe3a0', level, source: src, glyphs: null });
      if (lv.includes('mine') && r.mine && !window.nextLock?.locked) out = { ...r.mine, level: 'mine', source: { label: r.mine.rav ? 'מקור: ' + r.mine.rav : 'כוונה אישית', note: 'נכתבה באפליקציה' } };
      else if (lv.includes('sod') && sod) out = { ...simple(sod.text, 'sod', '#d1baff', sod.source), a: sod.a, b: sod.b };
      else if (lv.includes('remez') && r.remez) out = { ...r.remez, level: 'remez', source: lib.SOURCES[lib.bare(r.remez.out)] || { label: 'צירוף אותיות', check: true } };
      else if (lv.includes('names') && DIVINE.has(r.word) && r.meaning) out = simple(r.meaning, 'names', '#ffe08a', lib.SOURCES.names);
      else if (lv.includes('pshat') && (r.pshat || r.meaning)) out = r.pshat ? { ...r.pshat, level: 'pshat', source: lib.SOURCES.pshat } : simple(r.meaning, 'pshat', null, lib.SOURCES.pshat);
      else if (lv.includes('lev') && j === 0 && items[p][2]) out = simple(items[p][2], 'lev', '#bfe9dc', lib.SOURCES.lev);
      if (out && (out.a == null)) { out.a = j; out.b = j; }
      if (out && !out.out) out.out = out.text || '';
      if (out && !out.out) out = null;
    }
    memo.set(key, out);
    return out;
  }
  // The kavana to show at word k: the current one, or one starting within
  // `lead` words, kept until one word after its range.
  function pick(p, k, n) {
    const lead = +P.get('lead') || 0;
    for (let j = Math.max(0, k - 1); j <= Math.min(n - 1, k + lead); j++) {
      const d = kavAt(p, j);
      if (!d) continue;
      if (d.a - lead <= k && k <= d.b + 1) return d;
    }
    return null;
  }

  /* ----------------------------------------------------------- surfaces */
  let host = null;            // provider of words for the active flat view
  const views = new Set(['classic', 'light', 'mekubalim', 'access', 'scroll', 'solo', 'flatbook']);
  function active() {
    if (!document.documentElement.classList.contains('nx')) return false;
    if (!document.getElementById('hall')?.hidden) return false;
    if (!document.getElementById('reader')?.hidden || !document.getElementById('lens')?.hidden) return false;
    return views.has(P.get('form')) || P.get('form') === 'book';
  }
  function defaultHost() {
    return {
      container: () => document.querySelector('#right article'),
      word: (p, j) => window.siddur?.p === p ? window.siddur.words?.[j] : null,
      count: () => window.siddur?.words?.length || 0
    };
  }
  window.setKavHost = h => { host = h; };
  const H = () => host || defaultHost();

  let layer, topBand, live, canvas, ctx, particles = [], pAnim = 0;
  function ensure() {
    if (layer) return;
    layer = el('div', 'nx-kav-layer'); layer.setAttribute('aria-hidden', 'true');
    topBand = el('div', 'nx-kav-top'); topBand.setAttribute('aria-hidden', 'true');
    live = el('div', 'sr-only'); live.id = 'nx-live'; live.setAttribute('aria-live', 'polite');
    canvas = el('canvas', 'nx-fx-canvas'); canvas.setAttribute('aria-hidden', 'true');
    document.body.append(topBand, live, canvas);
    ctx = canvas.getContext('2d');
    addEventListener('resize', sizeCanvas); sizeCanvas();
  }
  function sizeCanvas() {
    if (!canvas) return;
    const d = Math.min(2, devicePixelRatio || 1);
    canvas.width = innerWidth * d; canvas.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  }

  /* ----------------------------------------------------------- present */
  let shownKey = '', endAt = 0, current = null;
  function clear(immediate) {
    current = null; shownKey = '';
    for (const n of [layer, topBand]) if (n) {
      for (const c of [...n.children]) {
        if (immediate || reduced()) c.remove();
        else { c.classList.add('out'); setTimeout(() => c.remove(), 420); }
      }
    }
    document.querySelectorAll('.nx-flight').forEach(n => n.remove());
    document.querySelectorAll('.nx-lit').forEach(n => n.classList.remove('nx-lit', 'nx-wave'));
  }
  function frameFor(d) {
    const f = el('div', 'nx-kav');
    f.dataset.level = d.level || 'mine';
    f.dataset.theme = d.design ?? d.base ?? '';
    const body = el('div', 'nx-kav-text');
    const parts = d.glyphs && d.glyphs.length ? d.glyphs : Array.from(new Intl.Segmenter('he', { granularity: 'grapheme' }).segment(d.out)).map(g => ({ t: g.segment, color: d.tone }));
    parts.forEach((g, n) => {
      const s = el('span', null, g.t === ' ' ? '\u00a0' : (window.nameView ? window.nameView(g.t) : g.t));
      s.style.color = g.color || d.tone || '';
      const sz = d.styles?.[n]?.size; if (sz) s.style.fontSize = sz / (d.size || 30) + 'em';
      body.append(s);
    });
    if (d.size && d.type !== 'chars') body.style.fontSize = Math.max(.8, Math.min(1.5, d.size / 28)) + 'em';
    f.append(body);
    // Layers: several kavanot at once, each with its own delay.
    if (Array.isArray(d.layers)) for (const L of d.layers) {
      if (!L || !L.text) continue;
      const row = el('div', 'nx-kav-text nx-kav-sub', L.text);
      row.style.color = L.tone || d.tone || ''; row.dataset.delay = L.delay || 0; row.dataset.time = L.time || .8;
      f.append(row);
    }
    if (d.source && P.get('mode') === 'study') {
      const b = el('button', 'nx-src', 'מקור');
      b.title = d.source.label; b.setAttribute('aria-label', 'מקור: ' + d.source.label);
      b.onclick = e => { e.stopPropagation(); window.nextUI?.showSource(d); };
      f.append(b);
    }
    if (d.level === 'mine' && P.get('mode') !== 'prayer') f.title = 'כוונה אישית';
    f.onclick = () => { if (P.get('mode') !== 'prayer') window.nextUI?.editKavana(d); };
    return f;
  }
  function geometry(wordEl, cont) {
    const cb = cont.getBoundingClientRect(), wb = wordEl.getBoundingClientRect();
    const lh = parseFloat(getComputedStyle(cont).lineHeight) || wb.height * 1.6;
    return { cb, wb, lh, x: wb.left - cb.left + wb.width / 2, top: wb.top - cb.top, bottom: wb.bottom - cb.top };
  }
  function place(f, d, wordEl) {
    const cont = H().container();
    let where = P.get('place');
    if (!cont || !wordEl) where = 'top';
    if (where === 'top') { topBand.append(f); return f; }
    if (layer.parentNode !== cont) cont.append(layer);
    const g = geometry(wordEl, cont);
    layer.append(f);
    f.classList.add('at-' + where);
    if (where === 'word') {
      const w = f.offsetWidth, max = g.cb.width;
      f.style.left = Math.max(0, Math.min(max - w, g.x - w / 2)) + 'px';
      f.style.top = (g.top - f.offsetHeight - 4) + 'px';
    } else if (where === 'line') {
      // A translucent band over the line already read; on the first line it
      // moves to the fixed band so it never covers the title.
      const top = g.top - g.lh;
      if (top < -4) { f.remove(); f.classList.remove('at-line'); topBand.append(f); return f; }
      f.style.top = top + (g.lh - Math.min(g.lh, f.offsetHeight)) / 2 + 'px';
      f.style.minHeight = Math.min(g.lh, 999) + 'px';
    } else if (where === 'gap') {
      f.style.top = g.bottom + 'px';
      f.style.left = Math.max(0, Math.min(g.cb.width - f.offsetWidth, g.x - f.offsetWidth / 2)) + 'px';
    }
    return f;
  }

  /* ----------------------------------------------------------- effects */
  function chooseFx(d, p) {
    if (d.fx) return d.fx;
    if (p === 78 && ['אברהם', 'יצחק', 'יעקב'].includes(lib.bare(window.siddur.items[78][1].trim().split(/\s+/)[d.a]))) return 'fathers';
    if (P.get('form') === 'flatbook' || P.get('form') === 'book') return 'depth';
    if (d.type === 'chars') return d.path === 12 || level() === 'full' ? 'magnet' : 'soul';
    if (d.level === 'lev') return 'fire';
    return 'soul';
  }
  function letterPoint(wordEl, letter) {
    if (!wordEl) return null;
    let b = wordEl.getBoundingClientRect();
    if (letter >= 0 && wordEl.firstChild) {
      const gs = Array.from(new Intl.Segmenter('he', { granularity: 'grapheme' }).segment(wordEl.textContent)).filter(g => /[א-ת]/.test(g.segment));
      const g = gs[letter];
      if (g) { const r = document.createRange(); try { r.setStart(wordEl.firstChild, g.index); r.setEnd(wordEl.firstChild, g.index + g.segment.length); b = r.getBoundingClientRect(); } catch {} }
    }
    return [b.left + b.width / 2, b.top + b.height / 2];
  }
  const BEND = (path, t, j, n) => { const a = j % 2 ? 1 : -1, s = Math.sin(t * Math.PI); return ([0, 48 * a, 30 * Math.sin(t * 2 * Math.PI + j), 0, 32 * Math.sin(t * 3 * Math.PI + j), 58 * a, 0, 12, 0, 0, 0, (j - n / 2) * 7, 0][path] || 0) * s; };
  function fly(d, f, p, lvl, fx) {
    const spans = [...f.querySelectorAll('.nx-kav-text span')].filter(s => s.textContent.trim());
    const time = 1000 * (d.time || 1.1), delay0 = 1000 * (d.delay || 0);
    let longest = 0;
    spans.forEach((s, j) => {
      const n = d.type === 'chars' ? d.a + j : d.a, letter = d.type === 'chars' ? (d.picks?.[j] ?? 0) : -1;
      const src = letterPoint(H().word(p, n), letter) || letterPoint(H().word(p, d.a), -1);
      if (!src) return;
      const r = s.getBoundingClientRect(), tx = r.left + r.width / 2, ty = r.top + r.height / 2;
      const c = s.cloneNode(true); c.className = 'nx-flight'; c.style.left = tx + 'px'; c.style.top = ty + 'px';
      c.style.font = getComputedStyle(s).font; c.style.color = getComputedStyle(s).color;
      document.body.append(c);
      const sx = src[0] - tx, sy = src[1] - ty, path = d.styles?.[j]?.path ?? d.path ?? 0;
      const frames = Array.from({ length: 31 }, (_, v) => {
        const t = v / 30; let x, y, sc = .6 + .4 * t, rot = 0;
        if (fx === 'magnet') { const m = t * t * (3 - 2 * t); x = sx * (1 - m) + Math.sin(t * Math.PI) * (j - spans.length / 2) * -14; y = sy * (1 - m) - 18 * Math.sin(t * Math.PI); sc = .7 + .3 * m + .25 * Math.sin(t * Math.PI); }
        else if (d.route && window.routeAt) { [x, y] = window.routeAt(d.route, t, sx, sy); }
        else { x = sx * (1 - t) + BEND(path, t, j, spans.length); y = sy * (1 - t) - 20 * Math.sin(t * Math.PI); if (path === 4) rot = 285 * Math.sin(t * Math.PI); if (path === 6) sc += .4 * Math.sin(t * Math.PI); }
        const z = fx === 'depth' ? ' translateZ(' + (-220 * (1 - t)) + 'px)' : '';
        return { transform: 'translate(-50%,-50%) perspective(500px) translate3d(' + x + 'px,' + y + 'px,0)' + z + ' rotateY(' + rot + 'deg) scale(' + sc + ')', opacity: Math.min(1, .25 + t * 4), filter: fx === 'depth' ? 'drop-shadow(0 ' + (10 * (1 - t)) + 'px ' + (12 * (1 - t)) + 'px #000a)' : 'none' };
      });
      const stagger = (fx === 'magnet' ? 120 : Math.min(340, time * .24)) * j / Math.max(1, spans.length);
      const timing = { duration: time, delay: delay0 + stagger, fill: 'both', easing: 'cubic-bezier(.23,.72,.3,1)' };
      c.animate(frames, timing).onfinish = () => c.remove();
      s.animate([{ opacity: 0 }, { opacity: 0, offset: .92 }, { opacity: 1 }], timing);
      longest = Math.max(longest, timing.delay + time);
      if (lvl === 'full') trail(c, timing, s.style.color || d.tone);
    });
    return longest;
  }

  // One particle canvas; at most one particle effect at a time, capped.
  const MAXP = 260;
  function spawn(x, y, color, n, opt = {}) {
    if (particles.length > MAXP) return;
    for (let i = 0; i < n && particles.length < MAXP; i++) {
      const a = Math.random() * Math.PI * 2, v = (opt.speed || 1) * (.3 + Math.random() * 1.4);
      particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (opt.rise || 0), life: 1, decay: .012 + Math.random() * .02, r: .8 + Math.random() * 1.8, color, tx: opt.tx, ty: opt.ty });
    }
    if (!pAnim) pAnim = requestAnimationFrame(tickParticles);
  }
  function tickParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter(q => q.life > 0);
    for (const q of particles) {
      if (q.tx != null) { q.x += (q.tx - q.x) * .085; q.y += (q.ty - q.y) * .085; } else { q.x += q.vx; q.y += q.vy; q.vy += .01; }
      q.life -= q.decay;
      ctx.globalAlpha = Math.max(0, q.life); ctx.fillStyle = q.color; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    pAnim = particles.length ? requestAnimationFrame(tickParticles) : 0;
  }
  function trail(node, timing, color) {
    const t0 = performance.now() + timing.delay, end = t0 + timing.duration;
    const step = now => { if (!node.isConnected || now > end) return; if (now >= t0) { const b = node.getBoundingClientRect(); spawn(b.left + b.width / 2, b.top + b.height / 2, color || '#ffe3a0', 2, { speed: .5 }); } requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function glowWords(p, a, b, wave) {
    for (let j = a; j <= b; j++) {
      const w = H().word(p, j); if (!w) continue;
      w.classList.add('nx-lit'); if (wave) { w.style.setProperty('--nx-i', j - a); w.classList.add('nx-wave'); }
    }
  }
  // אש לבנה: the letters gather from particles of light and settle.
  function whiteFire(f) {
    const r = f.querySelector('.nx-kav-text').getBoundingClientRect();
    for (let i = 0; i < 120; i++) spawn(r.left + Math.random() * r.width, r.top - 40 + Math.random() * (r.height + 80), '#fffaf0', 1, { tx: r.left + Math.random() * r.width, ty: r.top + r.height / 2 + (Math.random() - .5) * r.height * .6 });
    f.querySelector('.nx-kav-text').animate([{ opacity: 0, filter: 'blur(6px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 1200, easing: 'ease-out' });
    return 1200;
  }
  // שלושת האבות: Abraham white light spreading, Isaac red light gathering,
  // Jacob green light connecting; at Jacob the three lines appear briefly.
  // Colours are a changeable template, not a ruling.
  const FATHERS = { 'אברהם': ['#fffdf2', 'spread'], 'יצחק': ['#ff7376', 'gather'], 'יעקב': ['#70f2ae', 'join'] };
  function fathers(p, d, f) {
    const w = H().word(p, d.a), name = lib.bare(w?.textContent || '');
    const [color, kind] = FATHERS[name] || ['#ffe3a0', 'spread'];
    const pt = letterPoint(w, -1); if (!pt) return 900;
    const ring = el('div', 'nx-ring ' + kind); ring.style.left = pt[0] + 'px'; ring.style.top = pt[1] + 'px'; ring.style.setProperty('--c', color);
    document.body.append(ring); setTimeout(() => ring.remove(), 1800);
    if (level() === 'full') spawn(pt[0], pt[1], color, kind === 'gather' ? 0 : 70, { speed: kind === 'spread' ? 2.2 : 1 });
    if (kind === 'gather' && level() === 'full') for (let i = 0; i < 60; i++) { const a = Math.random() * 7, r = 90 + Math.random() * 60; spawn(pt[0] + Math.cos(a) * r, pt[1] + Math.sin(a) * r, color, 1, { tx: pt[0], ty: pt[1] }); }
    if (kind === 'join') {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'nx-lines'); svg.setAttribute('viewBox', '0 0 120 160');
      svg.innerHTML = '<g fill="none" stroke-width="3" stroke-linecap="round"><path stroke="#fffdf2" d="M20 10V150"/><path stroke="#ff7376" d="M100 10V150"/><path stroke="#70f2ae" d="M60 10V150"/><path stroke="#70f2ae" stroke-width="1.5" d="M20 45H100M20 80H100M20 115H100"/></g>';
      svg.style.left = pt[0] + 'px'; svg.style.top = pt[1] + 'px';
      document.body.append(svg); setTimeout(() => svg.remove(), 2200);
    }
    return 1400;
  }

  /* ----------------------------------------------------------- main */
  function present(sample = null, force = false) {
    if (!active()) { if (layer || topBand) clear(true); return false; }
    ensure();
    const s = window.siddur, p = s.p, k = s.k, n = H().count() || s.words?.length || 0;
    if (sample) forget();
    const d = sample ? { ...sample, out: sample.out || window.studioX?.output(sample) || sample.text, glyphs: window.studioX?.glyphs(sample), level: 'mine' } : pick(p, k, n);
    if (!d || !d.out) { if (current) clear(); return true; }
    const key = [p, d.a, d.b, d.out, P.get('place'), P.get('mode')].join('|');
    if (!force && key === shownKey) return true;
    clear(true); shownKey = key; current = d;
    const f = frameFor(d), wordEl = H().word(p, d.a);
    place(f, d, wordEl);
    const lvl = level(), fx = chooseFx(d, p);
    f.dataset.fx = fx;
    let dur = 450;
    if (lvl === 'quiet') f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' });
    else {
      if (fx === 'fire') dur = whiteFire(f);
      else if (fx === 'fathers') { dur = fathers(p, d, f); f.animate([{ opacity: 0 }, { opacity: 0, offset: .4 }, { opacity: 1 }], { duration: dur }); }
      else if (fx === 'wave') { glowWords(p, Math.max(0, d.a - 3), d.b, true); dur = fly(d, f, p, lvl, 'soul'); }
      else dur = fly(d, f, p, lvl, fx);
      if (fx === 'soul' || fx === 'magnet') glowWords(p, d.a, d.b, false);
    }
    let layersEnd = 0;
    f.querySelectorAll('.nx-kav-sub').forEach(r => {
      const dl = 1000 * +r.dataset.delay, tm = 1000 * +r.dataset.time; layersEnd = Math.max(layersEnd, dl + tm);
      r.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: lvl === 'quiet' ? 300 : tm, delay: lvl === 'quiet' ? 0 : dl, fill: 'backwards', easing: 'ease-out' });
    });
    endAt = performance.now() + Math.max(dur, layersEnd) + 1000 * (d.hold ?? .55);
    announce(d, s);
    return true;
  }
  function announce(d, s) {
    if (!live) return;
    const word = s.words?.[s.k]?.textContent || '';
    live.textContent = (P.get('mode') === 'prayer' && !window.siddur.running) || !window.siddur.running ? word + ' · ' + d.out : '';
  }
  function hold() {
    if (P.get('mode') === 'prayer' && !P.get('waitInPrayer')) return 0;
    return Math.max(0, endAt - performance.now());
  }
  window.waitFx = () => !(P.get('mode') === 'prayer' && !P.get('waitInPrayer'));
  window.routeAt = (route, t, sx, sy) => {
    // A free path drawn in the studio: points relative to the target, 0..1.
    if (!route || route.length < 2) return [sx * (1 - t), sy * (1 - t)];
    const f = t * (route.length - 1), i = Math.min(route.length - 2, Math.floor(f)), u = f - i;
    const a = route[i], b = route[i + 1];
    const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
    return [sx * (1 - t) + x * Math.sin(t * Math.PI) * 120, sy * (1 - t) + y * Math.sin(t * Math.PI) * 120];
  };

  window.kavEngine = { present, hold, level, forget, clear, kavAt, pick, FX_NAMES, preview: (d, target) => previewIn(d, target), spawn };
  addEventListener('siddur:render', () => { forget(); clear(true); });
  addEventListener('prefs:change', e => { if (['place', 'levels', 'form', 'mode', 'name'].includes(e.detail.k)) { forget(); if (active()) present(null, true); } });
  addEventListener('scroll', () => { if (current && P.get('place') !== 'top' && P.get('place') !== 'word') return; }, { passive: true });
  addEventListener('resize', () => { if (current && active()) present(null, true); });
  addEventListener('load', measureFps);

  // Small preview used by the reading-form cards and the studio.
  function previewIn(d, target) {
    target.replaceChildren();
    const f = frameFor({ ...d, out: d.out || d.text });
    f.classList.add('preview'); target.append(f);
    if (level() !== 'quiet') f.querySelectorAll('.nx-kav-text span').forEach((s, j) => s.animate([{ opacity: 0, transform: 'translateY(10px) scale(.7)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: j * 70, easing: 'cubic-bezier(.2,.76,.25,1)', fill: 'backwards' }));
  }
})();
