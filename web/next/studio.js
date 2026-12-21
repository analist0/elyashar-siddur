/* סידור כוונות אלישר · הסטודיו המקצועי
   A long press on a word, in create mode, opens the editor with five tabs:
   תוכן | אותיות | עיצוב | תנועה | תזמון. It always opens on "תוכן": the word,
   the kavana text and a save button. The other tabs reorganise the legacy
   atelier controls and add a free motion path, a timeline with layers, an
   effect choice, undo/redo, templates and library import/export.
   Everything is saved in the format the engine reads. */
(() => {
  'use strict';
  const P = window.nextPrefs, S = window.siddur;
  const $ = s => document.querySelector(s);
  const box = $('#atelier');
  const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (v == null || v === false) continue; if (k.startsWith('on')) e[k] = v; else if (k === 'text') e.textContent = v; else e.setAttribute(k, v === true ? '' : v); } e.append(...kids.flat().filter(x => x != null)); return e; };
  const X = () => window.studioX;
  const TABS = [['content', 'תוכן'], ['letters', 'אותיות'], ['design', 'עיצוב'], ['motion', 'תנועה'], ['timing', 'תזמון']];
  let built = false, panels = {}, history = [], future = [], snapTimer = 0, restoring = false;

  function lab(id) { return document.getElementById(id)?.closest('label') || document.getElementById(id); }
  function build() {
    if (built) return; built = true;
    box.classList.add('nx-studio');
    const tabs = h('div', { class: 'nx-tabs', role: 'tablist' }, ...TABS.map(([id, name]) => h('button', { role: 'tab', 'data-tab': id, 'aria-selected': 'false', onclick: () => show(id), text: name })));
    for (const [id] of TABS) panels[id] = h('div', { class: 'nx-panel', role: 'tabpanel', 'data-panel': id, hidden: true });
    const head = box.querySelector('section');
    const undo = h('button', { class: 'nx-undo', 'aria-label': 'ביטול פעולה', title: 'ביטול', onclick: () => undoRedo(-1), text: '↶' });
    const redo = h('button', { class: 'nx-undo', 'aria-label': 'שחזור פעולה', title: 'שחזור', onclick: () => undoRedo(1), text: '↷' });
    head.insertBefore(h('span', { class: 'nx-undo-wrap' }, undo, redo), head.lastElementChild);
    head.after(tabs);

    // תוכן: the word, the kavana text, save. Source note tucked away.
    const intro = box.querySelector('p');
    panels.content.append(lab('wordX'), $('#literalX'), $('#resultX'),
      h('details', { class: 'nx-more' }, h('summary', { text: 'מקור או מסורת (לא חובה)' }), lab('ravNote')));
    intro.remove();
    // אותיות: type, letters picked per word, per-letter styling, scope.
    panels.letters.append(lab('typeX'), $('#lettersX'), $('#detailsX'), $('#scopeX'),
      h('p', { class: 'nx-hint', text: 'בחרו "בחירת אותיות" כדי להרכיב צירוף מאותיות של כמה מילים. לכל אות אפשר לקבוע ניקוד, צבע וגודל.' }));
    // עיצוב: themes, size, colour by trait, presets, templates.
    const gallery = $('#gallery');
    panels.design.append($('#presets'), gallery, lab('riseSize'), lab('traitX'), lab('toneX'), templatesUI());
    if (gallery) gallery.open = true;
    // תנועה: motion, effect, free path.
    const fxSel = h('select', { id: 'nx-fx', onchange: e => { const d = X().draft; if (e.target.value) d.fx = e.target.value; else delete d.fx; snap(); } },
      h('option', { value: '', text: 'לפי סוג הכוונה' }), ...Object.entries(window.kavEngine.FX_NAMES).map(([v, n]) => h('option', { value: v, text: n })));
    panels.motion.append(lab('pathX'), h('label', {}, 'אפקט', fxSel), pathUI());
    // תזמון: time, delay, hold, timeline with layers.
    panels.timing.append(h('div', { class: 'cols' }, lab('timeX'), lab('delayX')), lab('riseHold'), timelineUI());
    // Leftover empty column wrappers.
    box.querySelectorAll('.cols').forEach(c => { if (!c.children.length) c.remove(); });
    tabs.after(...Object.values(panels));
    box.querySelector('#actionsX').prepend(h('button', { id: 'nx-lib', onclick: () => libMenu(), text: 'ספריות' }));
    // Undo history: a snapshot of the draft after every change.
    box.addEventListener('input', snapSoon); box.addEventListener('change', snapSoon);
    box.addEventListener('click', e => { if (e.target.closest('#chips,#glyphList,#stylesG,#motionG,#swatches,#presets,#clearLetter')) snapSoon(); });
    box.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undoRedo(e.shiftKey ? 1 : -1); } });
  }
  function show(id) {
    for (const [t] of TABS) { panels[t].hidden = t !== id; box.querySelector('[data-tab="' + t + '"]').setAttribute('aria-selected', String(t === id)); }
    if (id === 'timing') drawTimeline();
    if (id === 'motion') drawPath();
  }

  /* --------------------------------------------------------- undo / redo */
  function snapSoon() { if (restoring) return; clearTimeout(snapTimer); snapTimer = setTimeout(snap, 220); }
  function snap() {
    const d = X()?.draft; if (!d) return;
    const s = JSON.stringify(d);
    if (history.at(-1) === s) return;
    history.push(s); if (history.length > 80) history.shift(); future = [];
    drawTimeline();
  }
  function undoRedo(dir) {
    if (dir < 0 && history.length > 1) future.push(history.pop());
    else if (dir > 0 && future.length) history.push(future.pop());
    else return;
    restoring = true;
    const d = JSON.parse(history.at(-1));
    X().fill(d); syncExtras(d);
    restoring = false; drawTimeline(); drawPath();
  }
  function syncExtras(d) { const f = $('#nx-fx'); if (f) f.value = d.fx || ''; }

  /* --------------------------------------------------------- free path */
  let pathCv;
  function pathUI() {
    pathCv = h('canvas', { width: 600, height: 280, class: 'nx-pathpad', 'aria-label': 'ציור מסלול תנועה באצבע' });
    let pts = null;
    pathCv.onpointerdown = e => { pathCv.setPointerCapture(e.pointerId); pts = []; add(e); };
    pathCv.onpointermove = e => { if (pts) add(e); };
    pathCv.onpointerup = () => { if (!pts) return; if (pts.length > 3) { // simplify to ~24 points
        const step = Math.max(1, Math.floor(pts.length / 24)); X().draft.route = pts.filter((_, i) => i % step === 0).concat([pts.at(-1)]); snap(); }
      pts = null; drawPath(); };
    function add(e) { const r = pathCv.getBoundingClientRect(); pts.push([+((e.clientX - r.left) / r.width * 2 - 1).toFixed(3), +((e.clientY - r.top) / r.height * 2 - 1).toFixed(3)]); drawPath(pts); }
    return h('div', { class: 'nx-pathbox' }, h('p', { class: 'nx-hint', text: 'מסלול חופשי: ציירו באצבע את דרכן של האותיות מהמילה אל הכוונה.' }), pathCv,
      h('div', { class: 'nx-row' }, h('button', { onclick: () => { delete X().draft.route; snap(); drawPath(); }, text: 'מחיקת המסלול' }), h('button', { onclick: () => $('#testX').click(), text: 'תצוגה מקדימה' })));
  }
  function drawPath(live) {
    if (!pathCv) return;
    const c = pathCv.getContext('2d'), W = pathCv.width, H = pathCv.height, pts = live || X()?.draft?.route;
    c.clearRect(0, 0, W, H); c.fillStyle = '#03151c'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#ffffff14'; for (let x = 0; x < W; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    if (!pts || pts.length < 2) { c.fillStyle = '#c4ded8'; c.font = '22px system-ui'; c.textAlign = 'center'; c.fillText('ציירו כאן', W / 2, H / 2); return; }
    c.strokeStyle = '#ffd27a'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath();
    pts.forEach(([x, y], i) => { const px = (x + 1) / 2 * W, py = (y + 1) / 2 * H; i ? c.lineTo(px, py) : c.moveTo(px, py); }); c.stroke();
    const [sx, sy] = pts[0]; c.fillStyle = '#70f2ae'; c.beginPath(); c.arc((sx + 1) / 2 * W, (sy + 1) / 2 * H, 8, 0, 7); c.fill();
  }

  /* --------------------------------------------------------- timeline + layers */
  let tl;
  function timelineUI() {
    tl = h('div', { class: 'nx-timeline', 'aria-label': 'ציר זמן' });
    return h('div', {}, h('h4', { text: 'ציר זמן ושכבות' }), h('p', { class: 'nx-hint', text: 'גררו פס כדי לשנות השהיה; גררו את קצהו כדי לשנות משך. שכבה היא כוונה נוספת שמופיעה יחד עם הראשית.' }), tl,
      h('div', { class: 'nx-row' }, h('button', { onclick: addLayer, text: '＋ שכבה' })));
  }
  function addLayer() {
    const d = X().draft; (d.layers ??= []).push({ text: '', tone: '#bfe9dc', delay: (d.delay || 0) + .4, time: .8 });
    snap(); drawTimeline();
  }
  const SCALE = 4; // seconds shown
  function drawTimeline() {
    if (!tl || panels.timing?.hidden) return;
    const d = X()?.draft; if (!d) return;
    const rows = [{ name: 'כוונה ראשית', text: X().output(d), tone: d.tone, delay: d.delay || 0, time: d.time || 1, main: true }, ...(d.layers || []).map((L, i) => ({ ...L, name: 'שכבה ' + (i + 1), i }))];
    tl.replaceChildren(h('div', { class: 'nx-ruler' }, ...[0, 1, 2, 3, 4].map(s => h('span', { style: 'inset-inline-start:' + s / SCALE * 100 + '%', text: s + 'ש׳' }))),
      ...rows.map(r => {
        const bar = h('div', { class: 'nx-bar', style: 'inset-inline-start:' + Math.min(100, r.delay / SCALE * 100) + '%;width:' + Math.max(3, r.time / SCALE * 100) + '%;background:' + (r.tone || '#e6c27a') }, h('i', { class: 'nx-grip' }));
        bar.title = 'השהיה ' + r.delay.toFixed(1) + ' · משך ' + r.time.toFixed(1);
        drag(bar, r);
        const row = h('div', { class: 'nx-track' }, h('div', { class: 'nx-track-name' }, r.main ? h('b', { text: r.name }) :
          h('input', { value: r.text || '', placeholder: 'טקסט השכבה', maxlength: 60, 'aria-label': r.name, oninput: e => { d.layers[r.i].text = e.target.value; snapSoon(); } }),
          r.main ? null : h('input', { type: 'color', value: r.tone || '#bfe9dc', 'aria-label': 'צבע ' + r.name, oninput: e => { d.layers[r.i].tone = e.target.value; snapSoon(); } }),
          r.main ? null : h('button', { 'aria-label': 'מחיקת ' + r.name, onclick: () => { d.layers.splice(r.i, 1); if (!d.layers.length) delete d.layers; snap(); drawTimeline(); }, text: '✕' })), h('div', { class: 'nx-lane' }, bar));
        return row;
      }));
  }
  function drag(bar, r) {
    bar.onpointerdown = e => {
      const lane = bar.parentNode.getBoundingClientRect(), edge = e.target.classList.contains('nx-grip'), x0 = e.clientX, d0 = r.delay, t0 = r.time;
      bar.setPointerCapture(e.pointerId);
      const rtl = getComputedStyle(bar).direction === 'rtl';
      bar.onpointermove = ev => {
        const ds = ((ev.clientX - x0) * (rtl ? -1 : 1)) / lane.width * SCALE;
        const d = X().draft, tgt = r.main ? d : d.layers[r.i];
        if (edge) tgt.time = Math.max(.2, Math.min(4, +(t0 + ds).toFixed(1)));
        else tgt.delay = Math.max(0, Math.min(3, +(d0 + ds).toFixed(1)));
        if (r.main) { $('#timeX').value = d.time; $('#delayX').value = d.delay; }
        r.delay = tgt.delay; r.time = tgt.time;
        bar.style.insetInlineStart = r.delay / SCALE * 100 + '%'; bar.style.width = Math.max(3, r.time / SCALE * 100) + '%';
      };
      bar.onpointerup = () => { bar.onpointermove = null; if (r.main) X().update(); snap(); };
    };
  }

  /* --------------------------------------------------------- templates */
  const KEYS = ['design', 'tone', 'trait', 'path', 'time', 'delay', 'size', 'hold', 'fx', 'route', 'layers'];
  function templatesUI() {
    const wrap = h('div', { class: 'nx-templates' });
    const draw = () => {
      const list = P.get('templates') || [];
      wrap.replaceChildren(h('h4', { text: 'תבניות לשימוש חוזר' }),
        h('div', { class: 'nx-row' }, ...list.map((t, i) => h('span', { class: 'nx-tpl' }, h('button', { onclick: () => { const d = X().draft; for (const k of KEYS) if (t.style[k] !== undefined) d[k] = structuredClone(t.style[k]); X().fill(d); syncExtras(d); snap(); }, text: t.name }), h('button', { 'aria-label': 'מחיקת תבנית ' + t.name, onclick: () => { list.splice(i, 1); P.set('templates', list); draw(); }, text: '✕' })))),
        h('button', { onclick: () => { const name = prompt('שם התבנית'); if (!name) return; const d = X().draft, style = {}; for (const k of KEYS) if (d[k] !== undefined) style[k] = structuredClone(d[k]); P.set('templates', [...list, { name: name.slice(0, 30), style }]); draw(); }, text: 'שמירת העיצוב והתנועה כתבנית' }));
    };
    draw();
    return wrap;
  }
  function libMenu() {
    const dlg = h('dialog', { class: 'nx-sheet small' });
    dlg.append(h('div', { class: 'nx-sheet-head' }, h('h2', { text: 'ספריות כוונות' }), h('button', { class: 'nx-close', onclick: () => dlg.close(), 'aria-label': 'סגירה', text: '✕' })),
      h('p', { text: 'ייצוא כל הכוונות האישיות כקובץ, או ייבוא ספרייה שקיבלתם (למשל מהרב שלכם).' }),
      h('div', { class: 'nx-row', style: 'padding:0 20px' }, h('button', { onclick: () => window.nextSync?.exportPack(), text: 'ייצוא ספרייה' }), h('button', { onclick: () => window.nextSync?.importPackFile(), text: 'ייבוא ספרייה' }), h('button', { onclick: () => window.nextSync?.sharePack(), text: 'שיתוף בקישור' })));
    dlg.onclose = () => dlg.remove();
    document.body.append(dlg); dlg.showModal();
  }

  /* --------------------------------------------------------- open */
  async function openAt(p, k) {
    if (window.nextLock?.locked && !(await window.nextLock.unlock())) return;
    S.stop();
    if (S.p !== p) S.render(p);
    S.mark(k);
    build();
    X().flat();
    history = []; future = []; snap();
    syncExtras(X().draft);
    show('content');
    setTimeout(() => $('#phraseX')?.focus(), 60);
  }
  window.nextStudio = { openAt, show };
  // The legacy openers (✧ buttons, kavana taps) also get the tabbed studio.
  const legacyOpen = X().open;
  box.addEventListener('close', () => { history = []; future = []; });
  new MutationObserver(() => { if (box.open && built === false) { build(); show('content'); } else if (box.open && !box.dataset.shown) { box.dataset.shown = 1; show('content'); } if (!box.open) delete box.dataset.shown; }).observe(box, { attributes: true, attributeFilter: ['open'] });

  // Long press on a word, in create mode, opens the editor.
  let lp = 0, lpPos = null;
  addEventListener('pointerdown', e => {
    if (P.get('mode') !== 'create') return;
    const w = e.target.closest('#right article button, #nx-scroll span[data-k]');
    if (!w) return;
    lpPos = [e.clientX, e.clientY];
    const k = w.dataset.k != null ? +w.dataset.k : S.words.indexOf(w), p = w.closest('[data-i]') ? +w.closest('[data-i]').dataset.i : S.p;
    clearTimeout(lp);
    lp = setTimeout(() => { lp = 0; navigator.vibrate?.(15); openAt(p, k); }, 520);
  }, true);
  addEventListener('pointermove', e => { if (lp && lpPos && Math.hypot(e.clientX - lpPos[0], e.clientY - lpPos[1]) > 10) { clearTimeout(lp); lp = 0; } }, true);
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { clearTimeout(lp); lp = 0; }, true);
  addEventListener('contextmenu', e => { if (P.get('mode') === 'create' && e.target.closest('#right article, #nx-scroll')) e.preventDefault(); });
})();
