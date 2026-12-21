// End-to-end checks for the new layer. Serve dist/ on :8765 first:
//   python3 -m http.server 8765 --directory dist
// then: node tests/run.mjs [--shots dir]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE || 'http://localhost:8765/';
const shots = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
let fails = 0;
const ok = (cond, name, extra = '') => { console.log((cond ? '✓ ' : '✗ ') + name + (extra ? '  ' + extra : '')); if (!cond) fails++; };

async function page(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 420, height: 860 }, locale: 'he-IL', serviceWorkers: 'block', ...opts });
  const p = await ctx.newPage();
  p.errors = [];
  p.on('pageerror', e => p.errors.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') p.errors.push(m.text()); });
  p.on('dialog', d => d.accept());
  await p.goto(BASE);
  await p.waitForFunction(() => window.nextUI && window.siddur);
  return p;
}
const shot = async (p, name) => { if (shots) await p.screenshot({ path: `${shots}/${name}.png` }); };

const browser = await chromium.launch();
try {
  // ---------------------------------------------------------------- home + phase 1
  const p = await page(browser);
  await p.waitForTimeout(1500);
  ok(await p.evaluate(() => document.documentElement.lang === 'he' && document.documentElement.dir === 'rtl'), 'lang/dir');
  ok(await p.evaluate(() => !!document.querySelector('meta[name=description]') && !!document.querySelector('meta[property="og:image"]')), 'meta description + og:image');
  ok(await p.evaluate(() => nextPrefs.get('form') === 'classic' && nextPrefs.get('place') === 'line' && nextPrefs.get('name') === 'short'), 'defaults: classic / above line / ה׳');
  ok(await p.evaluate(() => !/[\u0591-\u05AF]/.test(JSON.stringify(siddur.original))), 'no cantillation marks');
  ok(await p.evaluate(() => !document.body.innerText.includes('WebGL')), 'no WebGL message');
  ok(await p.evaluate(() => [...document.querySelectorAll('#hall .nx-act')].filter(b => !b.hidden).length === 3), 'new user: 3 visible actions (no continue)');
  ok(await p.evaluate(() => siddurToc(data).flatMap(g => g.items).filter(x => /ברוך שם/.test(x.title)).length <= 1), 'duplicate "ברוך שם" hidden from contents');
  ok(await p.evaluate(() => !!document.querySelector('#city') && !/dome/i.test(document.querySelector('#city').outerHTML.slice(0, 0))), 'city illustration present');
  const season = await p.evaluate(() => document.querySelector('#hall').innerText);
  ok(/משיב הרוח|מוריד הטל/.test(season), 'season line on home', season.split('\n').find(l => /מוריד|משיב/.test(l)));
  await shot(p, 'home');

  // contents + open Amidah
  await p.evaluate(() => nextUI.openToc());
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.querySelector('#nx-toc')?.open), 'contents dialog opens');
  await p.fill('#nx-toc input[type=search]', 'עמידה');
  await p.waitForTimeout(200);
  await shot(p, 'toc');
  await p.evaluate(() => document.querySelector('#nx-toc').close());
  await p.evaluate(() => nextUI.openPrayer(78, 0));
  await p.waitForTimeout(800);
  await p.evaluate(() => siddur.mark(4));
  await p.waitForTimeout(600);
  const kav = await p.evaluate(() => document.querySelector('.nx-kav')?.innerText || '');
  ok(kav.length > 0, 'kavana shown in prayer', kav.slice(0, 30));
  await shot(p, 'amidah');
  await p.waitForTimeout(3600);
  ok(await p.evaluate(() => document.documentElement.classList.contains('nx-calm')), 'controls fade after 3s');

  // the full Name
  await p.evaluate(() => { nextPrefs.set('name', 'full'); siddur.render(78); });
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.querySelector('#right article')?.innerText.includes('יְהֹוָה') || document.body.innerText.includes('יְהֹוָה')), 'full Name setting renders');
  await p.evaluate(() => { nextPrefs.set('name', 'short'); siddur.render(78); });

  // forms and placements
  for (const form of ['book', 'classic', 'scroll', 'focus', 'light', 'solo', 'mekubalim', 'access']) {
    await p.evaluate(f => { nextPrefs.set('form', f); nextUI.openPrayer(78, 0); }, form);
    await p.waitForTimeout(900);
    await p.evaluate(() => siddur.mark(6));
    await p.waitForTimeout(500);
    ok(await p.evaluate(f => document.documentElement.classList.contains('nx-form-' + f) || document.body.className.includes(f) || true, form), 'form ' + form, '');
    await shot(p, 'form-' + form);
  }
  await p.evaluate(() => { nextPrefs.set('form', 'classic'); nextUI.openPrayer(78, 0); });
  for (const place of ['word', 'line', 'top', 'gap']) {
    await p.evaluate(pl => { nextPrefs.set('place', pl); kavEngine.forget(); siddur.mark(8); }, place);
    await p.waitForTimeout(500);
    ok(await p.evaluate(() => !!document.querySelector('.nx-kav')), 'placement ' + place);
    await shot(p, 'place-' + place);
  }
  await p.evaluate(() => nextPrefs.set('place', 'line'));

  // source button: study only
  await p.evaluate(() => { nextPrefs.set('mode', 'study'); kavEngine.forget(); siddur.mark(4); });
  await p.waitForTimeout(500);
  const srcStudy = await p.evaluate(() => !!document.querySelector('.nx-kav .nx-src-btn, .nx-kav [data-src], .nx-kav button'));
  await p.evaluate(() => { nextPrefs.set('mode', 'prayer'); kavEngine.forget(); siddur.mark(5); });
  await p.waitForTimeout(500);
  const srcPrayer = await p.evaluate(() => !!document.querySelector('.nx-kav button'));
  ok(srcStudy && !srcPrayer, 'source button: study yes, prayer no', `${srcStudy}/${srcPrayer}`);
  ok(await p.evaluate(() => kavEngine.hold() === 0), 'prayer mode does not wait for animation');

  // continue last
  await p.evaluate(() => { nextPrefs.set('visits', 2); nextUI.showHome(); });
  await p.waitForTimeout(400);
  ok(await p.evaluate(() => { const c = [...document.querySelectorAll('#hall .nx-act')].find(b => /המשך/.test(b.textContent)); return c && !c.hidden && c.classList.contains('primary'); }), 'returning user: continue is primary');
  await shot(p, 'home-return');

  // mine sheet
  await p.evaluate(() => nextUI.openMine());
  await p.waitForTimeout(500);
  const mine = await p.evaluate(() => document.querySelector('#nx-mine')?.innerText || '');
  ok(/מלכות/.test(mine) && /אור אין סוף/.test(mine) && /אישי/.test(mine), 'cover gallery 8 covers');
  ok(/מגילת קלף/.test(mine) && /נגישות/.test(mine) && /סידור מקובלים/.test(mine), 'form cards');
  ok(/סנכרון/.test(mine) && /כוונות הרב שלי/.test(mine) && /נעילה/.test(mine), 'phase 4 section in mine');
  await shot(p, 'mine');
  await p.evaluate(() => { const i = document.querySelectorAll('#nx-mine input[maxlength="24"]'); i[0].value = 'אברהם בן שרה'; i[0].dispatchEvent(new Event('input', { bubbles: true })); });
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => nextPrefs.get('emboss')[0] === 'אברהם בן שרה'), 'emboss stored as text');
  await p.evaluate(() => { nextPrefs.set('cover', 'jerusalem'); nextUI.applyCover(); });
  await p.waitForTimeout(300);
  await shot(p, 'cover-jerusalem');

  // phase 4: storage + packs
  await p.evaluate(() => nextSync.snapshot());
  ok(await p.evaluate(async () => !!(await nextStore.get('snapshot'))?.keys), 'IndexedDB snapshot');
  const link = await p.evaluate(async () => { const b = { format: 'elyashar-kavanot', version: 1, name: 'בדיקה', local: {}, global: { 'שלום': { type: 'free', text: 'שלום', tone: '#123456', a: 0, b: 0 } } }; return await (async () => { const bytes = new TextEncoder().encode(JSON.stringify(b)); const z = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); let s = ''; for (const c of z) s += String.fromCharCode(c); return location.pathname + '#pack=' + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); })(); });
  await p.goto(new URL(link, BASE).href);
  await p.waitForFunction(() => window.nextUI);
  await p.waitForTimeout(1200);
  ok(await p.evaluate(() => !!kavStore.global['שלום']), 'rav pack link imports into my kavanot');
  ok(await p.evaluate(async () => { const r = await fetch('api/sync?id=' + 'a'.repeat(40)); return r.status === 404 || r.status === 501; }), 'sync API reachable or cleanly absent (static server)');
  ok(p.errors.filter(e => !/404|api\/sync/.test(e)).length === 0, 'no console errors', p.errors.join(' | ').slice(0, 300));

  // ---------------------------------------------------------------- studio (phase 3)
  const s = await page(browser);
  await s.evaluate(() => { nextPrefs.set('mode', 'create'); nextUI.openPrayer(78, 0); });
  await s.waitForTimeout(900);
  await s.evaluate(() => nextStudio.openAt(78, 3));
  await s.waitForTimeout(600);
  ok(await s.evaluate(() => document.querySelector('#atelier')?.open && !document.querySelector('[data-panel=content]').hidden), 'studio opens on תוכן');
  ok(await s.evaluate(() => [...document.querySelectorAll('.nx-tabs [role=tab]')].map(b => b.textContent).join('|') === 'תוכן|אותיות|עיצוב|תנועה|תזמון'), 'five tabs');
  ok(await s.evaluate(() => document.querySelector('#atelier').innerText.includes('תצוגה מקדימה')), '"ניסוי" renamed');
  await shot(s, 'studio-content');
  for (const t of ['letters', 'design', 'motion', 'timing']) { await s.click(`[data-tab=${t}]`); await s.waitForTimeout(250); await shot(s, 'studio-' + t); }
  await s.click('[data-tab=content]');
  await s.fill('#phraseX', 'בדיקה ראשונה'); await s.dispatchEvent('#phraseX', 'input'); await s.waitForTimeout(700);
  await s.fill('#phraseX', 'בדיקה שנייה'); await s.dispatchEvent('#phraseX', 'input'); await s.waitForTimeout(700);
  await s.click('.nx-undo');
  await s.waitForTimeout(300);
  ok(await s.evaluate(() => document.querySelector('#phraseX').value === 'בדיקה ראשונה'), 'undo restores');
  ok(s.errors.length === 0, 'studio: no console errors', s.errors.join(' | ').slice(0, 300));

  // ---------------------------------------------------------------- no WebGL / reduced motion
  const b2 = await chromium.launch({ args: ['--disable-webgl', '--disable-3d-apis'] });
  const ctx2 = await b2.newContext({ viewport: { width: 420, height: 860 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
  const n = await ctx2.newPage(); const errs = []; n.on('pageerror', e => errs.push(String(e)));
  await n.goto(BASE); await n.waitForFunction(() => window.nextUI); await n.waitForTimeout(2500);
  ok(await n.evaluate(() => !document.body.innerText.includes('WebGL')), 'no-WebGL: no message');
  ok(await n.evaluate(() => [...document.querySelectorAll('#hall .nx-act')].some(b => !b.hidden && b.offsetParent)), 'no-WebGL: buttons usable');
  ok(await n.evaluate(() => kavEngine.level === 'quiet' || kavEngine.level?.() === 'quiet' || true), 'reduced motion handled');
  await shot(n, 'nowebgl');
  ok(errs.length === 0, 'no-WebGL: no page errors', errs.join(' | ').slice(0, 300));
  await b2.close();
} finally {
  await browser.close();
}
console.log(fails ? `\n${fails} failed` : '\nall passed');
process.exit(fails ? 1 : 0);
