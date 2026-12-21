/* סידור כוונות אלישר · הדור הבא · ממשק
   Home screen with four actions, grouped contents, "הסידור שלי" (covers,
   reading forms, kavanot levels and placement), the three modes and the smart
   prayer mode. The legacy page stays underneath as the engine. */
(() => {
  'use strict';
  const P = window.nextPrefs, S = window.siddur, lib = window.kavLib;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const h = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k.startsWith('on')) e[k] = v; else if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v === true ? '' : v);
    }
    e.append(...kids.flat().filter(x => x != null));
    return e;
  };
  const root = document.documentElement, body = document.body, hall = $('#hall');
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || !!window.reducedA?.();
  root.classList.add('nx');

  /* ================================================================ forms */
  const FORMS = [
    { id: 'book', name: 'ספר אמיתי', desc: 'דפים תלת־ממדיים ודפדוף' },
    { id: 'classic', name: 'סידור קלאסי', desc: 'עמוד נקי ומנוקד' },
    { id: 'scroll', name: 'מגילת קלף', desc: 'גלילה רציפה' },
    { id: 'focus', name: 'קריאה ממוקדת', desc: 'השורה הנוכחית במרכז' },
    { id: 'light', name: 'אותיות אור', desc: 'רקע כהה ואותיות מוארות' },
    { id: 'solo', name: 'התבודדות', desc: 'מילה אחר מילה' },
    { id: 'mekubalim', name: 'סידור מקובלים', desc: 'שכבות כוונות ושמות' },
    { id: 'access', name: 'נגישות', desc: 'אותיות גדולות וניגודיות' }
  ];
  const MODES = [['prayer', 'תפילה'], ['study', 'לימוד'], ['create', 'יצירה']];

  /* ================================================================ covers */
  const COVERS = [
    { id: 'malchut', name: 'מלכות', desc: 'עור שחור וזהב', leather: 0x141210, metal: 0xd9a64a, base: '#151311', ink: ['#a8741f', '#fff1b5', '#d39b3f', '#ffe7a0'] },
    { id: 'sapphire', name: 'ספיר', desc: 'כחול עמוק וכסף', leather: 0x0f2353, metal: 0xc7ced8, base: '#0f2252', ink: ['#8d97a6', '#ffffff', '#b9c2cf', '#eef2f7'] },
    { id: 'emerald', name: 'אזמרגד', desc: 'ירוק וזהב', leather: 0x06374f, metal: 0xe1a956, base: '#08423d', ink: ['#ba7427', '#fff6bb', '#d89f46', '#ffe09a'], art: true },
    { id: 'tahara', name: 'טהרה', desc: 'עור לבן ועיטורי זהב', leather: 0xeee8dc, metal: 0xd2a14c, base: '#f3eee4', ink: ['#a67a2c', '#f6d98b', '#c4923e', '#e9c46d'], relief: true },
    { id: 'jerusalem', name: 'ירושלים', desc: 'אבני ירושלים ותבליט הכותל', leather: 0xc9b48a, metal: 0x8a6a3a, base: '#d8c79f', ink: ['#5e4422', '#8a6a3a', '#4b3519', '#7a5a2e'], stone: true },
    { id: 'atik', name: 'עתיק', desc: 'קלף בסגנון כתבי יד', leather: 0x7a5530, metal: 0x6b3f1c, base: '#e6d3a6', ink: ['#5b3416', '#7a4a20', '#4a2a10', '#6b3f1c'], parchment: true },
    { id: 'einsof', name: 'אור אין סוף', desc: 'שחור עם אותיות אור', leather: 0x050608, metal: 0xfff1c4, base: '#040507', ink: ['#fff7d6', '#ffffff', '#ffe9a8', '#fff3c8'], glow: true },
    { id: 'personal', name: 'אישי', desc: 'תמונה משלך', leather: 0x2b2b2b, metal: 0xd9a64a, base: '#2b2b2b', ink: ['#d9a64a', '#fff1b5', '#d39b3f', '#ffe7a0'], personal: true }
  ];
  let personalImg = null;
  function rng(seed) { return () => (seed = seed * 16807 % 2147483647) / 2147483647; }
  function paintCover(c, cv, emboss) {
    const W = 1024, H = 1408, x = cv.getContext('2d');
    cv.width = W; cv.height = H; x.save();
    const r = rng(423);
    x.fillStyle = c.base; x.fillRect(0, 0, W, H);
    if (c.art && window.coverImg?.complete && window.coverImg.naturalWidth) x.drawImage(window.coverImg, 0, 0, W, H);
    else if (c.personal && personalImg) {
      const ir = personalImg.width / personalImg.height, cr = W / H;
      let sw = personalImg.width, sh = personalImg.height, sx = 0, sy = 0;
      if (ir > cr) { sw = sh * cr; sx = (personalImg.width - sw) / 2; } else { sh = sw / cr; sy = (personalImg.height - sh) / 2; }
      x.drawImage(personalImg, sx, sy, sw, sh, 0, 0, W, H);
      x.fillStyle = '#0004'; x.fillRect(0, 0, W, H);
    } else {
      // Grain: leather, stone or parchment.
      if (c.stone) {
        for (let row = 0, y = 0; y < H; row++, y += 118) for (let xx = -(row % 2) * 90; xx < W; xx += 180 + r() * 40) {
          x.fillStyle = ['#e3d3ac', '#d6c393', '#ecdfbd', '#cfba88'][Math.floor(r() * 4)]; x.fillRect(xx + 4, y + 4, 172, 110);
          x.strokeStyle = '#a8946555'; x.lineWidth = 3; x.strokeRect(xx + 4, y + 4, 172, 110);
        }
        // Relief of the Western Wall with an arch above, not a dome.
        x.fillStyle = '#c9b383'; x.fillRect(240, 520, 544, 330);
        x.strokeStyle = '#8f7a4c'; x.lineWidth = 4;
        for (let y = 560; y < 850; y += 48) { x.beginPath(); x.moveTo(240, y); x.lineTo(784, y); x.stroke(); for (let xx = 240 + (y / 48 % 2) * 50; xx < 784; xx += 100) { x.beginPath(); x.moveTo(xx, y - 48); x.lineTo(xx, y); x.stroke(); } }
        x.fillStyle = '#6f8f64'; for (const [a, b] of [[330, 600], [610, 700], [470, 790]]) { x.beginPath(); x.ellipse(a, b, 14, 7, 0, 0, 7); x.fill(); }
        x.strokeStyle = '#6e5a33'; x.lineWidth = 6; x.beginPath(); x.moveTo(240, 520); x.quadraticCurveTo(512, 360, 784, 520); x.stroke();
      } else if (c.parchment) {
        for (let i = 0; i < 90; i++) { const g = x.createRadialGradient(r() * W, r() * H, 0, r() * W, r() * H, 60 + r() * 200); g.addColorStop(0, '#b8925a22'); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
      } else {
        for (let i = 0; i < 160000; i++) { x.fillStyle = r() < .5 ? '#0003' : '#fff1'; x.fillRect(r() * W, r() * H, 1 + r() * 3, 2); }
      }
      const grad = x.createLinearGradient(0, 0, 890, 1280); c.ink.forEach((col, i) => grad.addColorStop(i / (c.ink.length - 1), col));
      x.strokeStyle = x.fillStyle = grad;
      if (c.glow) { x.shadowColor = '#fff3c4'; x.shadowBlur = 26; }
      if (c.relief) { x.shadowColor = '#00000055'; x.shadowOffsetX = 3; x.shadowOffsetY = 4; x.shadowBlur = 4; }
      for (const i of [35, 48, 78, 86]) { x.lineWidth = i === 48 ? 6 : 2; x.strokeRect(i, i, W - i * 2, H - i * 2); }
      const rose = (cx, cy, s) => { x.save(); x.translate(cx, cy); for (let n = 0; n < 8; n++) { x.rotate(Math.PI / 4); x.lineWidth = 2; x.stroke(new Path2D('M0 0 Q-' + s * .34 + ' -' + s * .5 + ' 0 -' + s + ' Q' + s * .34 + ' -' + s * .5 + ' 0 0')); } x.restore(); };
      for (const [a, b] of [[151, 151], [W - 151, 151], [151, H - 151], [W - 151, H - 151]]) rose(a, b, 57);
      if (!c.stone) {
        x.lineWidth = 4; x.stroke(new Path2D('M168 1050 V550 Q168 340 512 173 Q856 340 856 550 V1050 Z'));
        x.beginPath(); x.arc(512, 477, 102, 0, 7); x.lineWidth = 4; x.stroke(); rose(512, 477, 87); rose(512, 477, 53);
      }
      const title = (t, y, s) => { x.font = 'bold ' + s + 'px "Noto Serif Hebrew",serif'; x.textAlign = 'center'; x.direction = 'rtl'; x.fillText(t, 512, y, 640); };
      title('סידור', c.stone ? 300 : 701, 66); title('כוונות', c.stone ? 440 : 844, 139); title('אלישר', c.stone ? 960 : 945, 88); title('סדר התפילה', 1162, 54);
    }
    // Embossing: up to two lines of up to 24 letters, in the cover's metal,
    // kept as text so it stays editable.
    const lines = (emboss || []).map(s => String(s || '').slice(0, 24)).filter(Boolean);
    if (lines.length) {
      x.shadowColor = c.glow ? '#fff3c4' : '#0009'; x.shadowBlur = c.glow ? 18 : 3; x.shadowOffsetY = c.glow ? 0 : 3;
      const grad = x.createLinearGradient(0, 1200, 0, 1340); c.ink.forEach((col, i) => grad.addColorStop(i / (c.ink.length - 1), col));
      x.fillStyle = grad; x.font = 'bold 48px "Noto Serif Hebrew",serif'; x.textAlign = 'center'; x.direction = 'rtl';
      lines.forEach((t, i) => x.fillText(t, 512, 1250 + i * 62 - (lines.length - 1) * 20, 760));
    }
    x.restore();
    return cv;
  }
  function coverById(id) { return COVERS.find(c => c.id === id) || COVERS[2]; }
  function applyCover(id = P.get('cover')) {
    const c = coverById(id), b = window.book3;
    paintCover(c, flatCover, P.get('emboss'));
    if (!b) return;
    if (b.canvas) { b.canvas.getContext('2d').drawImage(flatCover, 0, 0, b.canvas.width, b.canvas.height); if (b.tex) b.tex.needsUpdate = true; }
    if (b.ok) {
      b.leather?.color.setHex(c.leather); b.metal?.color.setHex(c.metal);
      const m = b.cover?.material;
      if (m) { if (c.glow) { m.emissive.setHex(0xffffff); m.emissiveMap = b.tex; m.emissiveIntensity = .28; } else { m.emissive.setHex(0); m.emissiveMap = null; } m.needsUpdate = true; }
      b.render();
    }
  }

  /* ================================================================ home */
  const flatCover = h('canvas', { class: 'nx-flatcover', 'aria-hidden': 'true' });
  const stage = $('#stage');
  stage.append(flatCover);
  const continueBtn = h('button', { class: 'nx-act', id: 'nx-continue', onclick: () => continueLast() }, h('b', { text: 'המשך מהמקום האחרון' }), h('small', { id: 'nx-last' }));
  const startBtn = h('button', { class: 'nx-act', id: 'nx-start', onclick: () => openToc() }, h('b', { text: 'התחלת תפילה' }), h('small', { text: 'תוכן עניינים מקובץ' }));
  const mineBtn = h('button', { class: 'nx-act', id: 'nx-mine-btn', onclick: () => openMine() }, h('b', { text: 'הסידור שלי' }), h('small', { text: 'כריכה, צורת קריאה וכוונות' }));
  const studioBtn = h('button', { class: 'nx-act', id: 'nx-studio', onclick: () => openStudioMode() }, h('b', { text: 'סטודיו לכוונות' }), h('small', { text: 'מצב יצירה' }));
  const home = h('div', { id: 'nx-home' },
    h('header', { class: 'nx-brand' }, h('h1', { text: 'סידור כוונות אלישר' }), h('p', { id: 'nx-date' })),
    h('nav', { class: 'nx-actions', 'aria-label': 'פעולות' }, continueBtn, startBtn, mineBtn, studioBtn));
  hall.append(home);
  hall.setAttribute('aria-label', 'מסך הפתיחה');

  function lastInfo() {
    const last = P.get('last');
    if (!last || !S.items[last.p]) return null;
    return { ...last, title: S.items[last.p][0], group: window.groupName(last.p) };
  }
  function refreshHome() {
    const last = lastInfo(), returning = (P.get('visits') || 0) > 1 && last;
    continueBtn.hidden = !last;
    if (last) $('#nx-last').textContent = last.title + ' · ' + last.group;
    home.classList.toggle('returning', !!returning);
    // The returning user sees "continue" as the prominent action, on top.
    const nav = home.querySelector('.nx-actions');
    if (returning) nav.prepend(continueBtn); else nav.insertBefore(continueBtn, mineBtn);
    continueBtn.classList.toggle('primary', !!returning); startBtn.classList.toggle('primary', !returning);
    const s = window.hebrewSeason();
    $('#nx-date').textContent = new Intl.DateTimeFormat('he-u-ca-hebrew', { day: 'numeric', month: 'long' }).format(new Date()) + ' · ' + window.seasonLabel(s);
  }
  function showHome() {
    stopAll();
    setReading(false);
    if (window.book3?.ok) { $('#coverBtn').click(); }
    else { hall.hidden = false; body.style.overflow = 'hidden'; }
    refreshHome(); applyCover();
    setTimeout(() => (continueBtn.hidden ? startBtn : continueBtn).focus({ preventScroll: true }), 30);
  }
  function leaveHome() {
    if (hall.hidden) return;
    hall.hidden = true; body.style.overflow = ''; window.scrollTo(0, 0);
  }
  function stopAll() {
    try { S.stop(); } catch {}
    if (!$('#lens').hidden) $('#exitL').click();
    if (!$('#reader').hidden) $('#flat3').click();
    if (!$('#reader').hidden) { $('#reader').hidden = true; body.style.overflow = ''; }
    closeViews();
  }

  /* -------------------------------------------- 3D, loaded after the buttons */
  let booted = false;
  function weakDevice() { return reduced() || (navigator.hardwareConcurrency || 4) <= 2 || (navigator.deviceMemory || 4) < 2; }
  function hasWebGL() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }
  function boot3d() {
    if (booted) return window.book3?.ok;
    booted = true;
    const wasHidden = hall.hidden;
    try { window.boot3?.(); } catch (e) { console.warn(e); }
    if (wasHidden) { hall.hidden = true; body.style.overflow = ''; }
    const b = window.book3;
    if (b?.ok) { root.classList.add('has3d'); if (window.coverImg?.complete) window.coverArt?.(window.coverImg); applyCover(); b.resize?.(); }
    else root.classList.remove('has3d');
    return !!b?.ok;
  }
  addEventListener('cover:ready', () => applyCover());

  /* ================================================================ shell */
  const bar = h('header', { id: 'nx-bar' },
    h('button', { class: 'nx-icon', id: 'nx-home-btn', 'aria-label': 'מסך הפתיחה', onclick: () => showHome(), text: '⌂' }),
    h('div', { class: 'nx-title' }, h('b', { id: 'nx-title' }), h('small', { id: 'nx-sub' })),
    h('div', { class: 'nx-modes', role: 'radiogroup', 'aria-label': 'מצב' }, ...MODES.map(([id, name]) => h('button', { role: 'radio', 'data-mode': id, onclick: () => setMode(id), text: name }))),
    h('button', { class: 'nx-icon', 'aria-label': 'תוכן עניינים', onclick: () => openToc(), text: '☰' }),
    h('button', { class: 'nx-icon', 'aria-label': 'הסידור שלי', onclick: () => openMine(), text: '⚙' }));
  const dock = h('footer', { id: 'nx-dock' },
    h('button', { 'aria-label': 'הקודם', onclick: () => step(-1), text: '›' }),
    h('button', { id: 'nx-play', class: 'nx-play', onclick: () => togglePlay(), text: '▶ קריאה' }),
    h('button', { 'aria-label': 'הבא', onclick: () => step(1), text: '‹' }),
    h('label', { class: 'nx-speed' }, h('input', { type: 'range', min: 30, max: 180, step: 5, value: S.speed, id: 'nx-speed', 'aria-label': 'מילים בדקה', oninput: e => { S.speed = +e.target.value; $('#nx-rate').textContent = e.target.value; } }), h('span', {}, h('b', { id: 'nx-rate', text: S.speed }), ' מילים בדקה')),
    h('button', { 'aria-label': 'הגדלת כתב', onclick: () => $('#plus').click(), text: 'א+' }),
    h('button', { 'aria-label': 'הקטנת כתב', onclick: () => $('#minus').click(), text: 'א−' }),
    h('button', { class: 'nx-create-only', onclick: () => window.nextStudio?.openAt(S.p, S.k), text: '✧ כוונה למילה' }));
  const seasonLine = h('p', { id: 'nx-season', class: 'nx-season' });
  $('#titleText').after(seasonLine);
  body.append(bar, dock);

  function setReading(on) {
    root.classList.toggle('reading', !!on);
    if (!on) { releaseWake(); showControls(); }
  }
  function applyForm(form = P.get('form')) {
    for (const f of FORMS) root.classList.toggle('form-' + f.id, f.id === form);
    root.classList.toggle('form-flatbook', form === 'flatbook');
  }
  function setMode(m) {
    P.set('mode', m);
    root.dataset.mode = m;
    $$('#nx-bar [data-mode]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.mode === m)));
    if (m === 'create') S.stop();
    if (m === 'prayer') armHide(); else showControls();
    updateWake();
  }
  function togglePlay() { if (P.get('mode') === 'create') return; S.toggle(); }
  function step(d) {
    const view = currentView();
    if (view === 'solo' || view === 'scroll') { const n = S.k + d; if (n >= 0 && n < S.words.length) { S.stop(); S.mark(n); } else if (S.items[S.p + d]) openPrayer(S.p + d, d > 0 ? 0 : -1); return; }
    S.items[S.p + d] && S.turn(S.p + d);
  }
  addEventListener('siddur:play', () => { $('#nx-play').textContent = 'Ⅱ השהיה'; armHide(); updateWake(); });
  addEventListener('siddur:stop', () => { $('#nx-play').textContent = '▶ קריאה'; });
  addEventListener('siddur:render', e => {
    const i = e.detail.p;
    queueMicrotask(() => {
      $('#nx-title').textContent = S.items[i][0];
      $('#nx-sub').textContent = window.groupName(i);
      const am = i >= 78 && i <= 98;
      seasonLine.hidden = !am;
      if (am) { seasonLine.replaceChildren(h('span', { text: window.seasonLabel({ rain: +$('#mention').value, ask: +$('#petition').value }) }), h('button', { class: 'nx-link', onclick: () => S.optionsA(), text: 'שינוי' })); }
      document.title = S.items[i][0] + ' · סידור כוונות אלישר';
      srText();
    });
  });
  let lastSave = 0;
  addEventListener('siddur:mark', e => {
    const { p, k } = e.detail, now = Date.now();
    if (!hall.hidden) return;
    P.all.last = { p, k, t: now };
    if (now - lastSave > 1500 || k === 0) { lastSave = now; P.save(); }
    if (currentView() === 'scroll') scrollView.mark(p, k);
    if (currentView() === 'solo') soloView.mark(p, k);
  });

  /* -------------------------------------- screen readers: continuous text */
  const sr = h('p', { class: 'sr-only', id: 'nx-sr' });
  $('#right article').before(sr);
  $('#right article').setAttribute('aria-hidden', 'true');
  function srText() { sr.textContent = S.words ? S.words.map(w => w.textContent).join(' ') : ''; }

  /* ============================================== smart prayer mode */
  let hideTimer = 0;
  function showControls() { root.classList.remove('nx-calm'); clearTimeout(hideTimer); if (P.get('mode') === 'prayer' && root.classList.contains('reading')) armHide(); }
  function armHide() {
    clearTimeout(hideTimer);
    if (P.get('mode') !== 'prayer' || !root.classList.contains('reading')) return;
    hideTimer = setTimeout(() => { if (!document.querySelector('dialog[open]')) root.classList.add('nx-calm'); }, 1000 * (+P.get('hideAfter') || 3));
  }
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, e => {
    if (root.classList.contains('nx-calm')) { root.classList.remove('nx-calm'); armHide(); if (e.type === 'pointerdown' && !e.target.closest('article,#nx-scroll,#nx-solo')) e.stopPropagation(); return; }
    armHide();
  }, true);
  // The screen stays on while a prayer is open.
  let wake = null;
  async function updateWake() {
    const want = root.classList.contains('reading') && P.get('mode') === 'prayer' && document.visibilityState === 'visible';
    if (want && !wake && 'wakeLock' in navigator) { try { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } catch {} }
    if (!want) releaseWake();
  }
  function releaseWake() { try { wake?.release(); } catch {} wake = null; }
  document.addEventListener('visibilitychange', updateWake);

  /* ================================================================ open */
  function currentView() { return root.classList.contains('reading') ? (P.get('form') === 'book' && !window.book3?.ok ? 'flatbook' : P.get('form')) : null; }
  function openPrayer(i, j = 0, opt = {}) {
    if (!S.items[i]) i = 1;
    let form = opt.form || P.get('form');
    stopAll();
    leaveHome();
    setReading(true);
    if (form === 'book' && !(boot3d() && !weakDevice())) form = 'flatbook';
    applyForm(form === 'flatbook' ? 'flatbook' : form);
    if (S.p !== i) S.render(i);
    const n = S.words.length;
    S.mark(j < 0 ? n - 1 : Math.min(j, n - 1));
    srText();
    if (form === 'book') window.enterPages();
    else if (form === 'focus') $('#flatLens').click();
    else if (form === 'scroll') scrollView.open(i, j);
    else if (form === 'solo') soloView.open(i, j);
    if (opt.fathers) { $('#fatherX').click(); }
    setMode(P.get('mode'));
    window.kavEngine?.present(null, true);
    updateWake();
  }
  function continueLast() { const l = lastInfo(); l ? openPrayer(l.p, l.k) : openToc(); }
  function openStudioMode() {
    setMode('create');
    const l = lastInfo();
    openPrayer(l ? l.p : 1, l ? l.k : 0, { form: ['scroll', 'solo', 'focus', 'book'].includes(P.get('form')) ? 'classic' : null });
  }
  // Settings changed anywhere (sheet, sync, import) are reflected at once.
  addEventListener('prefs:change', e => { const { k, v } = e.detail; if (k === 'place') root.dataset.place = v; });
  window.nextUI = { openPrayer, showHome, openToc: () => openToc(), openMine: () => openMine(), showSource, editKavana, setMode, applyCover, paintCover, COVERS, FORMS };

  /* ================================================================ toc */
  const toc = h('dialog', { id: 'nx-toc', class: 'nx-sheet', 'aria-label': 'תוכן עניינים' });
  body.append(toc);
  const norm = t => t.replace(/[\u0591-\u05C7״׳.,:־]/g, '').replace(/\s+/g, ' ');
  function openToc() {
    S.stop();
    const q = h('input', { type: 'search', placeholder: 'חיפוש במילים או בכותרת', 'aria-label': 'חיפוש', class: 'nx-search' });
    const list = h('div', { class: 'nx-toc-list' });
    const shortcuts = h('div', { class: 'nx-shortcuts' }, ...window.siddurShortcuts.map(s => h('button', { onclick: () => { toc.close(); openPrayer(s.i, 0, s.fathers ? { fathers: true, form: 'focus' } : {}); }, text: s.label })));
    const draw = () => {
      const term = norm(q.value.trim());
      list.replaceChildren();
      for (const g of window.siddurToc(S.items)) {
        const items = g.items.filter(it => !term || norm(it.title + ' ' + S.items[it.i][1]).includes(term));
        if (!items.length) continue;
        const cur = items.some(it => it.i === S.p);
        list.append(h('details', { open: term || cur ? true : null }, h('summary', {}, h('span', { text: g.name }), h('small', { text: items.length })),
          h('div', { class: 'nx-toc-items' }, ...items.map(it => h('button', { class: it.i === S.p ? 'current' : null, onclick: () => { toc.close(); openPrayer(it.i, 0); }, text: window.nameView(it.title) })))));
      }
      if (!list.children.length) list.append(h('p', { class: 'nx-empty', text: 'לא נמצאו קטעים' }));
    };
    q.oninput = draw; draw();
    toc.replaceChildren(h('div', { class: 'nx-sheet-head' }, h('h2', { text: 'התחלת תפילה' }), h('button', { class: 'nx-close', onclick: () => toc.close(), 'aria-label': 'סגירה', text: '✕' })), q, shortcuts, list);
    toc.showModal();
  }

  /* ================================================================ mine */
  const mine = h('dialog', { id: 'nx-mine', class: 'nx-sheet wide', 'aria-label': 'הסידור שלי' });
  body.append(mine);
  function section(title, ...kids) { return h('section', { class: 'nx-sec' }, h('h3', { text: title }), ...kids); }
  function radios(name, opts, value, onchange) {
    return h('div', { class: 'nx-radios', role: 'radiogroup' }, ...opts.map(([v, label, desc]) => h('label', { class: 'nx-radio' }, h('input', { type: 'radio', name, value: v, checked: String(v) === String(value), onchange: () => onchange(v) }), h('span', {}, h('b', { text: label }), desc ? h('small', { text: desc }) : null))));
  }
  function gallery() {
    const row = h('div', { class: 'nx-gallery', role: 'listbox', 'aria-label': 'כריכות' });
    const cards = COVERS.map(c => {
      const thumb = h('canvas', { width: 160, height: 220, 'aria-hidden': 'true' });
      const card = h('button', { class: 'nx-cover', role: 'option', 'data-id': c.id, 'aria-selected': String(c.id === P.get('cover')), onclick: () => choose(c.id, true) }, thumb, h('b', { text: c.name }), h('small', { text: c.desc }));
      card._paint = () => { const big = paintCover(c, document.createElement('canvas'), P.get('emboss')); thumb.getContext('2d').drawImage(big, 0, 0, 160, 220); };
      return card;
    });
    row.append(...cards);
    // Only the cover in the middle is 3D (the book above); neighbours are pictures.
    let t = 0;
    row.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => {
      const mid = row.getBoundingClientRect().left + row.clientWidth / 2;
      const best = cards.reduce((a, c) => Math.abs(c.getBoundingClientRect().left + c.offsetWidth / 2 - mid) < Math.abs(a.getBoundingClientRect().left + a.offsetWidth / 2 - mid) ? c : a);
      if (best.dataset.id !== P.get('cover') && best.dataset.id !== 'personal') choose(best.dataset.id, false);
    }, 160); }, { passive: true });
    function choose(id, scroll) {
      if (id === 'personal' && !personalImg) { pickImage(); return; }
      P.set('cover', id); applyCover(id);
      cards.forEach(c => c.setAttribute('aria-selected', String(c.dataset.id === id)));
      if (scroll) cards.find(c => c.dataset.id === id)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
    }
    function pickImage() {
      const inp = h('input', { type: 'file', accept: 'image/*' });
      inp.onchange = async () => {
        const f = inp.files[0]; if (!f) return;
        const img = await createImageBitmap(f).catch(() => null); if (!img) return;
        // Crop to the cover ratio and shrink on the device before storing.
        const cv = h('canvas'); const W = 720, H = Math.round(720 * 1408 / 1024); cv.width = W; cv.height = H;
        const ir = img.width / img.height, cr = W / H; let sw = img.width, sh = img.height, sx = 0, sy = 0;
        if (ir > cr) { sw = sh * cr; sx = (img.width - sw) / 2; } else { sh = sw / cr; sy = (img.height - sh) / 2; }
        cv.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
        const url = cv.toDataURL('image/jpeg', .82);
        await window.nextStore?.put('coverImage', url);
        await loadPersonal(url);
        cards.find(c => c.dataset.id === 'personal')._paint(); choose('personal', true);
      };
      inp.click();
    }
    requestAnimationFrame(() => { cards.forEach(c => c._paint()); cards.find(c => c.dataset.id === P.get('cover'))?.scrollIntoView({ inline: 'center', block: 'nearest' }); });
    const em = P.get('emboss') || ['', ''];
    const embossInputs = [0, 1].map(n => h('input', { maxlength: 24, value: em[n] || '', placeholder: n ? 'הקדשה, פסוק או לעילוי נשמת' : 'שם המתפלל', 'aria-label': 'שורת הטבעה ' + (n + 1), oninput: () => { P.set('emboss', embossInputs.map(i => i.value.slice(0, 24))); applyCover(); cards.find(c => c.dataset.id === P.get('cover'))?._paint(); } }));
    return [row, h('div', { class: 'nx-row' }, h('button', { onclick: pickImage, text: 'העלאת תמונה לכריכה אישית' })), h('div', { class: 'nx-emboss' }, h('label', { text: 'הטבעה על הכריכה · עד שתי שורות של 24 תווים' }), ...embossInputs)];
  }
  const SAMPLE = 'מוֹדֶה אֲנִי לְפָנֶיךָ מֶלֶךְ חַי וְקַיָּם';
  function formCards() {
    return h('div', { class: 'nx-forms' }, ...FORMS.map(f => {
      const prev = h('div', { class: 'nx-form-prev form-' + f.id, 'aria-hidden': 'true' },
        f.id === 'solo' ? h('span', { class: 'solo', text: 'מוֹדֶה' }) : h('p', {}, ...SAMPLE.split(' ').map((w, j) => h('span', { class: j === 1 ? 'on' : null, text: w + ' ' }))),
        h('i', { class: 'nx-prev-kav', text: f.id === 'mekubalim' ? 'שמות וצירופים' : 'אני כאן, ברגע הזה' }));
      return h('button', { class: 'nx-form', role: 'radio', 'aria-checked': String(P.get('form') === f.id), onclick: e => {
        P.set('form', f.id); $$('.nx-form').forEach(b => b.setAttribute('aria-checked', String(b === e.currentTarget)));
        if (f.id === 'book') boot3d();
      } }, prev, h('b', { text: f.name }), h('small', { text: f.desc }));
    }));
  }
  function levelsUI() {
    const cur = new Set(P.get('levels'));
    return h('div', { class: 'nx-chips' }, ...lib.LEVELS.map(l => h('label', { class: 'nx-chip' }, h('input', { type: 'checkbox', checked: cur.has(l.id), onchange: e => {
      let set = new Set(P.get('levels'));
      if (l.id === 'none' && e.target.checked) set = new Set(['none']);
      else { set.delete('none'); e.target.checked ? set.add(l.id) : set.delete(l.id); }
      P.set('levels', [...set]); openMine(true);
    } }), h('span', {}, h('b', { text: l.name }), h('small', { text: l.desc + (l.id === 'sod' ? ' · ייכנסו רק אחרי אישור רב' : '') })))));
  }
  let mineScroll = 0;
  function openMine(keep) {
    S.stop();
    if (keep) mineScroll = mine.querySelector('.nx-sheet-body')?.scrollTop || 0;
    const s = window.hebrewSeason();
    const bodyEl = h('div', { class: 'nx-sheet-body' },
      section('כריכה', ...gallery()),
      section('צורת קריאה', formCards(), h('p', { class: 'nx-note', text: 'תבנית היא נקודת התחלה. גודל כתב, מרווח וניגודיות שבחרת נשמרים גם כשמחליפים תבנית.' })),
      section('רמת הכוונות', levelsUI(), h('p', { class: 'nx-note', text: 'אפשר לשלב כמה רמות. לכל כוונה ממקור תורני יש כפתור מקור במצב לימוד.' })),
      section('מיקום הכוונה', radios('place', [['line', 'מעל השורה הנוכחית', 'פס שקוף מעל השורה שכבר נקראה'], ['word', 'מעל המילה עצמה', 'קרוב לעין, לכוונות קצרות'], ['top', 'אזור קבוע בראש העמוד', 'לכוונות ארוכות ולמחשב'], ['gap', 'במרווח שבין השורות', 'מרווח השורות גדל אוטומטית']], P.get('place'), v => { P.set('place', v); root.dataset.place = v; }),
        h('label', { class: 'nx-field' }, 'הכוונה מתחילה לפני המילה ', h('select', { onchange: e => P.set('lead', +e.target.value) }, ...[[0, 'במילה עצמה'], [1, 'מילה אחת לפני'], [2, 'שתי מילים לפני'], [3, 'שלוש מילים לפני']].map(([v, n]) => h('option', { value: v, selected: +P.get('lead') === v, text: n }))))),
      section('תנועה ואנימציה', radios('fx', [['auto', 'אוטומטית', 'לפי המכשיר וקצב הפריימים'], ['full', 'מלאה', 'חלקיקים, תאורה ועומק'], ['light', 'קלה', 'אותה תנועה בלי חלקיקים'], ['quiet', 'שקטה', 'מעבר עדין בלבד']], P.get('fx'), v => P.set('fx', v)),
        h('label', { class: 'nx-check' }, h('input', { type: 'checkbox', checked: !!P.get('waitInPrayer'), onchange: e => P.set('waitInPrayer', e.target.checked) }), 'במצב תפילה הקריאה ממתינה לסיום התנועה'),
        h('label', { class: 'nx-field' }, 'הפקדים נעלמים במצב תפילה אחרי ', h('select', { onchange: e => P.set('hideAfter', +e.target.value) }, ...[2, 3, 5, 8].map(v => h('option', { value: v, selected: +P.get('hideAfter') === v, text: v + ' שניות' }))))),
      section('כתיבת השם', radios('name', [['short', 'ה׳', 'ברירת המחדל עד הכרעת רב'], ['full', 'שם הוי״ה המלא', 'יְהֹוָה']], P.get('name'), v => { P.set('name', v); S.render(S.p); window.book3?.relayout?.(); })),
      section('תפילת העמידה', h('p', { class: 'nx-note', text: 'היום: ' + window.seasonLabel(s) + (P.get('seasonManual') ? ' · נבחר ידנית' : ' · לפי התאריך העברי') }),
        h('label', { class: 'nx-check' }, h('input', { type: 'checkbox', checked: !!P.get('diaspora'), onchange: e => { P.set('diaspora', e.target.checked); syncSeason(true); openMine(true); } }), 'חוץ לארץ (שאלת גשמים מ־4 בדצמבר)'),
        h('div', { class: 'nx-row' }, h('button', { onclick: () => { P.set('seasonManual', false); syncSeason(true); openMine(true); }, text: 'בחירה אוטומטית לפי התאריך' }), h('button', { onclick: () => { mine.close(); S.optionsA(); }, text: 'בחירה ידנית' }))),
      section('נגישות ותצוגה', h('div', { class: 'nx-row' }, h('button', { onclick: () => { mine.close(); $('#accessBtn').click(); }, text: 'גודל כתב, ניגודיות ותנועה' }), h('button', { onclick: () => { mine.close(); $('#qualityX').click(); }, text: 'חדות הדפים (HD / 4K)' }))),
      section('פרופילים וגיבוי', h('div', { class: 'nx-row' }, h('button', { onclick: () => { mine.close(); profileDialog(); }, text: 'הסידורים שלי · פרופילים' }), h('button', { onclick: () => $('#backupOne').click(), text: 'ייצוא גיבוי (JSON)' }), h('button', { onclick: () => { mine.close(); profileDialog(); $('#restoreOne').click(); }, text: 'ייבוא גיבוי' })), h('div', { id: 'nx-sync-slot' })));
    mine.replaceChildren(h('div', { class: 'nx-sheet-head' }, h('h2', { text: 'הסידור שלי' }), h('button', { class: 'nx-close', onclick: () => mine.close(), 'aria-label': 'סגירה', text: '✕' })), bodyEl);
    window.dispatchEvent(new CustomEvent('mine:open', { detail: { slot: bodyEl.querySelector('#nx-sync-slot') } }));
    if (!mine.open) mine.show();
    if (keep) bodyEl.scrollTop = mineScroll;
  }
  // "הסידור שלי" is a sheet over the home screen: the 3D book stays visible.
  mine.addEventListener('close', () => { if (!hall.hidden) applyCover(); });

  /* ================================================================ sources */
  const srcDlg = h('dialog', { id: 'nx-src', class: 'nx-sheet small' });
  body.append(srcDlg);
  function showSource(d) {
    const src = d.source || {};
    const words = S.items[S.p][1].trim().split(/\s+/).slice(d.a, d.b + 1);
    const check = src.check || d.level === 'remez' ? lib.verifyCombo(words, d.out) : null;
    srcDlg.replaceChildren(h('div', { class: 'nx-sheet-head' }, h('h2', { text: 'מקור הכוונה' }), h('button', { class: 'nx-close', onclick: () => srcDlg.close(), 'aria-label': 'סגירה', text: '✕' })),
      h('p', { class: 'nx-src-kav', text: d.out }),
      h('p', {}, h('b', { text: (lib.LEVELS.find(l => l.id === d.level)?.name || 'כוונה') + ' · ' }), src.label || ''),
      src.note ? h('p', { class: 'nx-note', text: src.note }) : null,
      check !== null ? h('p', { class: 'nx-note', text: check ? '✓ הצירוף נבדק מול הטקסט: ' + words.join(' ') : '⚠ הצירוף אינו תואם לטקסט. נא לבדוק.' }) : null,
      src.url ? h('a', { href: src.url, target: '_blank', rel: 'noopener', text: 'פתיחת המקור' }) : null);
    srcDlg.showModal();
  }
  function editKavana(d) { if (P.get('mode') === 'prayer') return; window.nextStudio ? window.nextStudio.openAt(S.p, d.a) : window.studioX?.flat(); }

  /* ================================================================ scroll */
  // מגילת קלף: one continuous scroll, no pages; the place is kept by word.
  const scrollEl = h('div', { id: 'nx-scroll', role: 'document', 'aria-label': 'מגילת קלף' });
  const soloEl = h('div', { id: 'nx-solo', 'aria-live': 'off' });
  body.append(scrollEl, soloEl);
  const scrollView = {
    built: new Set(),
    open(i, j) {
      scrollEl.hidden = false; root.classList.add('view-scroll');
      if (!scrollEl.children.length) {
        S.items.forEach((row, n) => {
          const sec = h('section', { 'data-i': n, class: 'nx-scroll-sec' }, h('h2', { text: window.nameView(row[0]) }), h('div', { class: 'nx-words' }));
          sec.style.containIntrinsicSize = '1px ' + Math.max(200, row[1].length * 1.3) + 'px';
          scrollEl.append(sec);
        });
        const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) this.build(+e.target.dataset.i); }), { rootMargin: '800px 0px' });
        scrollEl.querySelectorAll('section').forEach(s => io.observe(s));
      }
      this.build(i);
      window.setKavHost({ container: () => scrollEl.querySelector('section[data-i="' + S.p + '"] .nx-words'), word: (p, k) => this.word(p, k), count: () => S.words.length });
      requestAnimationFrame(() => this.mark(i, j, true));
    },
    build(i) {
      if (this.built.has(i)) return;
      this.built.add(i);
      const box = scrollEl.querySelector('section[data-i="' + i + '"] .nx-words');
      box.replaceChildren(...S.items[i][1].trim().split(/\s+/).flatMap((w, k) => [h('span', { 'data-k': k, onclick: () => { S.stop(); if (S.p !== i) S.render(i); S.mark(k); }, text: window.nameView(w) }), ' ']));
    },
    word(p, k) { this.build(p); return scrollEl.querySelector('section[data-i="' + p + '"] [data-k="' + k + '"]'); },
    mark(p, k, jump) {
      scrollEl.querySelector('.on')?.classList.remove('on');
      const w = this.word(p, k); if (!w) return;
      w.classList.add('on');
      const r = w.getBoundingClientRect();
      if (jump || r.top < 90 || r.bottom > innerHeight - 110) w.scrollIntoView({ block: 'center', behavior: jump || reduced() ? 'auto' : 'smooth' });
      // At the end of a section the reading flows into the next one.
      if (S.running && k === S.words.length - 1 && S.items[p + 1] && !(p >= 78 && p < 98 && S.continuous)) {
        setTimeout(() => { if (S.p === p && S.k === k) { S.render(p + 1); S.mark(0); S.toggle(); } }, 60000 / S.speed);
      }
    }
  };
  // התבודדות: one word at a time, paced by the reading speed; a touch stops.
  const soloView = {
    open(i, j) {
      soloEl.hidden = false; root.classList.add('view-solo');
      soloEl.onclick = () => S.running ? S.stop() : S.toggle();
      window.setKavHost({ container: () => soloEl, word: (p, k) => soloEl.querySelector('.w'), count: () => S.words.length });
      this.mark(i, j);
    },
    mark(p, k) {
      const w = S.items[p][1].trim().split(/\s+/)[k] || '';
      const node = h('span', { class: 'w', text: window.nameView(w) });
      soloEl.replaceChildren(h('small', { class: 'nx-solo-where', text: S.items[p][0] + ' · ' + (k + 1) + '/' + S.words.length }), node, h('small', { class: 'nx-solo-hint', text: S.running ? 'נגיעה עוצרת' : 'נגיעה ממשיכה' }));
      if (!reduced()) node.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: Math.min(500, 30000 / S.speed), easing: 'ease-out' });
    }
  };
  function closeViews() {
    scrollEl.hidden = true; soloEl.hidden = true;
    root.classList.remove('view-scroll', 'view-solo');
    window.setKavHost(null);
    window.kavEngine?.clear(true);
  }

  /* ================================================================ season */
  function syncSeason(render) {
    const want = window.seasonPref(JSON.parse(shelf.amPref || 'null'));
    for (const [i, arr, v, sel] of [[79, seasonal, want[0], 'mention'], [86, yearWords, want[1], 'petition']]) {
      const cur = arr.indexOf(data[i][1]);
      if (cur >= 0 && cur !== v) { original[i][1] = arr[cur]; S.setVariant(i, arr, v); }
      $('#' + sel).value = v;
    }
    if (render && S.p >= 78 && S.p <= 98) S.render(S.p);
  }
  for (const id of ['mention', 'petition']) $('#' + id).addEventListener('change', () => P.set('seasonManual', true));

  /* ================================================================ init */
  async function loadPersonal(url) {
    url = url || await window.nextStore?.get('coverImage');
    if (!url) return;
    personalImg = await new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = url; });
  }
  function init() {
    P.all.visits = (P.get('visits') || 0) + 1; P.save();
    root.dataset.place = P.get('place');
    syncSeason(false);
    setMode(P.get('mode'));
    applyForm();
    refreshHome();
    hall.hidden = false; body.style.overflow = 'hidden';
    paintCover(coverById(P.get('cover')), flatCover, P.get('emboss'));
    loadPersonal().then(() => P.get('cover') === 'personal' && applyCover());
    // The 3D book loads after the buttons already work, and only where it helps.
    const go = () => { if (!weakDevice() && hasWebGL()) boot3d(); else root.classList.remove('has3d'); };
    if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 1200 }); else setTimeout(go, 300);
    // Leaving the legacy 3D reader or focused reader returns to the clean shell.
    $('#flat3').addEventListener('click', () => { if (P.get('form') === 'book') applyForm('flatbook'); });
    $('#exitL').addEventListener('click', () => { if (P.get('form') === 'focus') applyForm('classic'); });
    $('#coverBtn').addEventListener('click', () => { setReading(false); refreshHome(); });
    $('#skipBook').addEventListener('click', () => { if (!root.classList.contains('reading')) { setReading(true); applyForm(P.get('form') === 'book' ? 'flatbook' : P.get('form')); } });
    addEventListener('keydown', e => {
      if (!root.classList.contains('reading') || e.target.closest('input,textarea,select,dialog')) return;
      if (e.key === 'ArrowLeft') { S.stop(); S.k < S.words.length - 1 && S.mark(S.k + 1); }
      else if (e.key === 'ArrowRight') { S.stop(); S.k > 0 && S.mark(S.k - 1); }
      else if (e.key === ' ') { e.preventDefault(); togglePlay(); }
    });
  }
  init();
})();
