/* סידור כוונות אלישר · שמירה, גיבוי, סנכרון ושיתוף
   - Autosave: every change is mirrored into IndexedDB (and persistent storage
     is requested), so clearing the page's localStorage does not lose kavanot.
   - Offline: a service worker (sw.js) keeps the app usable without signal.
   - Sync between devices: the profile is encrypted on the device with a key
     derived from a sync code; the server (api/sync) stores ciphertext only.
   - Rav packs: a kavanot library as a file or a link; it lands in
     "כוונות הרב שלי".
   - Lock: personal kavanot are hidden until the device's own biometric check
     (WebAuthn) passes. Fingerprints and faces never reach the app. */
(() => {
  'use strict';
  const P = window.nextPrefs;
  const $ = s => document.querySelector(s);
  const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (v == null || v === false) continue; if (k.startsWith('on')) e[k] = v; else if (k === 'text') e.textContent = v; else e.setAttribute(k, v === true ? '' : v); } e.append(...kids.flat().filter(x => x != null)); return e; };
  const toast = msg => { const t = h('div', { class: 'nx-toast', role: 'status', text: msg }); document.body.append(t); setTimeout(() => t.remove(), 3600); };

  /* ------------------------------------------------------------ IndexedDB */
  let dbp = null;
  function db() {
    return dbp ||= new Promise((res, rej) => {
      const r = indexedDB.open('elyashar-siddur', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  }
  async function tx(mode, fn) { const d = await db(); return new Promise((res, rej) => { const t = d.transaction('kv', mode), s = t.objectStore('kv'), q = fn(s); t.oncomplete = () => res(q?.result); t.onerror = () => rej(t.error); }); }
  const store = {
    get: k => tx('readonly', s => s.get(k)).catch(() => null),
    put: (k, v) => tx('readwrite', s => s.put(v, k)).catch(() => null),
    del: k => tx('readwrite', s => s.delete(k)).catch(() => null)
  };
  window.nextStore = store;

  /* ------------------------------------------------------------ autosave */
  const OURS = /^(?:[^.]+\.)?(heichal\w*|nextPrefs|amPref)$|^activeHeichal$/;
  function localKeys() { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (OURS.test(k)) o[k] = localStorage.getItem(k); } return o; }
  let saveT = 0;
  async function snapshot() {
    try { const keys = localKeys(); if (!Object.keys(keys).length) return; await store.put('snapshot', { at: Date.now(), keys }); P.all.savedAt = Date.now(); } catch {}
  }
  const soon = () => { clearTimeout(saveT); saveT = setTimeout(snapshot, 1200); };
  addEventListener('next:dirty', soon);
  // Legacy saves go straight to localStorage; watch them too.
  const rawSet = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { const r = rawSet.call(this, k, v); if (this === localStorage && OURS.test(k)) { soon(); scheduleSync(); } return r; };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') snapshot(); });
  setInterval(snapshot, 30000);
  navigator.storage?.persist?.().catch(() => {});
  // localStorage wiped but the IndexedDB copy survived: bring it back once.
  (async () => {
    const snap = await store.get('snapshot');
    const have = Object.keys(localKeys()).filter(k => !/nextPrefs$/.test(k)).length;
    if (snap && !have && Object.keys(snap.keys).some(k => /heichal(Micro|WordV1|Amidah1)/.test(k)) && !sessionStorage.getItem('nxRestored')) {
      sessionStorage.setItem('nxRestored', '1');
      for (const [k, v] of Object.entries(snap.keys)) rawSet.call(localStorage, k, v);
      location.reload();
    }
  })();

  /* ------------------------------------------------------------ crypto */
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
  const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  async function keyFrom(code) {
    const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: enc.encode('elyashar-siddur-sync-v1'), iterations: 210000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function idFrom(code) { return hex(await crypto.subtle.digest('SHA-256', enc.encode('id:' + code))).slice(0, 40); }
  function newCode() { const a = crypto.getRandomValues(new Uint8Array(15)); return b64(a).toUpperCase().replace(/[^A-Z0-9]/g, 'X').match(/.{1,5}/g).join('-'); }

  /* ------------------------------------------------------------ sync */
  const API = 'api/sync';
  let syncT = 0, syncing = false;
  function scheduleSync() { if (!P.get('syncCode')) return; clearTimeout(syncT); syncT = setTimeout(() => push().catch(() => {}), 8000); }
  async function push() {
    const code = P.get('syncCode'); if (!code || syncing) return;
    syncing = true;
    try {
      const key = await keyFrom(code), iv = crypto.getRandomValues(new Uint8Array(12));
      const payload = enc.encode(JSON.stringify({ at: Date.now(), keys: localKeys() }));
      const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, payload);
      const r = await fetch(API + '?id=' + await idFrom(code), { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ format: 'elyashar-sync', at: Date.now(), iv: b64(iv), data: b64(data) }) });
      if (r.status === 501) throw Object.assign(new Error('not-configured'), { code: 501 });
      if (!r.ok) throw new Error('push ' + r.status);
      P.all.syncedAt = Date.now(); P.save();
      return true;
    } finally { syncing = false; }
  }
  async function pull(code) {
    const r = await fetch(API + '?id=' + await idFrom(code), { cache: 'no-store' });
    if (r.status === 501) throw Object.assign(new Error('not-configured'), { code: 501 });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('pull ' + r.status);
    const body = await r.json();
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(body.iv) }, await keyFrom(code), unb64(body.data));
    return JSON.parse(dec.decode(plain));
  }
  async function connect(code) {
    const remote = await pull(code);
    P.set('syncCode', code);
    if (remote && remote.keys && confirm('נמצא סידור שמור בסנכרון. להחליף את הסידור במכשיר הזה בגרסה המסונכרנת?')) {
      await snapshot();
      for (const [k, v] of Object.entries(remote.keys)) if (OURS.test(k)) rawSet.call(localStorage, k, v);
      location.reload();
    } else await push();
  }
  const syncMsg = e => e?.code === 501 ? 'הסנכרון עוד לא הופעל בשרת. הסידור ממשיך לעבוד ולשמור במכשיר.' : 'אין חיבור כרגע. ננסה שוב בהמשך.';

  /* ------------------------------------------------------------ rav packs */
  function collectPack(name) {
    const k = window.kavStore;
    return { format: 'elyashar-kavanot', version: 1, name: name || 'ספריית כוונות', date: new Date().toISOString(), local: k?.local || {}, global: k?.global || {} };
  }
  function validPack(b) {
    const dict = o => o && typeof o === 'object' && !Array.isArray(o);
    if (!dict(b) || b.format !== 'elyashar-kavanot' || !dict(b.local) || !dict(b.global)) return false;
    const ok = d => d === null || (dict(d) && ['free', 'chars'].includes(d.type) && typeof d.text === 'string' && /^#[a-f0-9]{6}$/i.test(d.tone || '') && Number.isInteger(d.a) && Number.isInteger(d.b) && d.b >= d.a && d.b - d.a < 8);
    for (const m of Object.values(b.local)) { if (!dict(m)) return false; for (const d of Object.values(m)) if (!ok(d)) return false; }
    for (const d of Object.values(b.global)) if (!ok(d)) return false;
    return true;
  }
  function importPack(b) {
    if (!validPack(b)) { toast('הקובץ אינו ספריית כוונות תקינה'); return false; }
    const n = Object.values(b.local).reduce((a, m) => a + Object.values(m).filter(Boolean).length, 0) + Object.keys(b.global).length;
    if (!confirm('לייבא את "' + String(b.name).slice(0, 40) + '" (' + n + ' כוונות) אל "כוונות הרב שלי"? כוונה קיימת באותה מילה תוחלף.')) return false;
    // Mark the imported ones with their source, for the source button.
    const tag = d => d && ({ ...d, rav: d.rav || String(b.name).slice(0, 60) });
    const local = Object.fromEntries(Object.entries(b.local).map(([k, m]) => [k, Object.fromEntries(Object.entries(m).map(([a, d]) => [a, tag(d)]))]));
    const global = Object.fromEntries(Object.entries(b.global).map(([k, d]) => [k, tag(d)]));
    window.kavStore.merge(local, global);
    const lv = new Set(P.get('levels')); lv.delete('none'); lv.add('mine'); P.set('levels', [...lv]);
    window.kavEngine?.forget(); toast('הספרייה נוספה ל"כוונות הרב שלי"');
    return true;
  }
  function download(obj, name) { const url = URL.createObjectURL(new Blob([JSON.stringify(obj)], { type: 'application/json' })); const a = h('a', { href: url, download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(url), 30000); }
  async function packLink(pack) {
    const bytes = enc.encode(JSON.stringify(pack));
    const cs = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    const z = new Uint8Array(await new Response(cs).arrayBuffer());
    let s = ''; for (let i = 0; i < z.length; i += 8192) s += String.fromCharCode(...z.subarray(i, i + 8192));
    return location.origin + location.pathname + '#pack=' + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  async function readLink(hash) {
    const z = unb64(hash);
    const ds = new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return JSON.parse(await new Response(ds).text());
  }
  window.nextSync = {
    exportPack() { const name = prompt('שם הספרייה', 'כוונות ' + (profiles[currentProfile] || '')); if (name === null) return; download(collectPack(name), 'kavanot-' + new Date().toISOString().slice(0, 10) + '.json'); },
    importPackFile() { const i = h('input', { type: 'file', accept: '.json,application/json' }); i.onchange = async () => { const f = i.files[0]; if (!f || f.size > 4e6) return; try { importPack(JSON.parse(await f.text(), (k, v) => { if (['__proto__', 'constructor', 'prototype'].includes(k)) throw Error(); return v; })); } catch { toast('הקובץ אינו ספריית כוונות תקינה'); } }; i.click(); },
    async sharePack() {
      const name = prompt('שם הספרייה לשיתוף', 'כוונות הרב'); if (name === null) return;
      const url = await packLink(collectPack(name));
      if (url.length > 60000) { toast('הספרייה גדולה לקישור. שתפו אותה כקובץ.'); return this.exportPack(); }
      try { if (navigator.share) { await navigator.share({ title: name, text: 'ספריית כוונות לסידור כוונות אלישר', url }); return; } } catch { return; }
      try { await navigator.clipboard.writeText(url); toast('הקישור הועתק'); } catch { prompt('העתיקו את הקישור', url); }
    },
    push, pull, connect, newCode, snapshot, importPack
  };
  // A shared link opens straight into the import question.
  async function fromHash() {
    const m = location.hash.match(/^#pack=([A-Za-z0-9_-]+)$/);
    if (!m) return;
    history.replaceState(null, '', location.pathname);
    try { importPack(await readLink(m[1])); } catch { toast('הקישור אינו ספריית כוונות תקינה'); }
  }
  addEventListener('load', () => setTimeout(fromHash, 400));
  addEventListener('hashchange', fromHash);

  /* ------------------------------------------------------------ lock */
  const lock = {
    get enabled() { return !!P.get('lock')?.id; },
    locked: !!P.get('lock')?.id,
    async enable() {
      if (!window.PublicKeyCredential || !(await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable?.())) { toast('המכשיר הזה אינו תומך בזיהוי ביומטרי'); return false; }
      try {
        const cred = await navigator.credentials.create({ publicKey: {
          challenge: crypto.getRandomValues(new Uint8Array(32)), rp: { name: 'סידור כוונות אלישר', id: location.hostname },
          user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'siddur', displayName: 'הסידור שלי' },
          pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
          authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000 } });
        P.set('lock', { id: b64(cred.rawId), at: Date.now() }); this.locked = false; toast('הנעילה הופעלה'); return true;
      } catch { toast('הנעילה לא הופעלה'); return false; }
    },
    async unlock() {
      if (!this.enabled) { this.locked = false; return true; }
      try {
        await navigator.credentials.get({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), allowCredentials: [{ type: 'public-key', id: unb64(P.get('lock').id), transports: ['internal'] }], userVerification: 'required', timeout: 60000 } });
        this.locked = false; window.kavEngine?.forget(); window.kavEngine?.present(null, true); return true;
      } catch { toast('הזיהוי לא הצליח'); return false; }
    },
    relock() { if (this.enabled) { this.locked = true; window.kavEngine?.forget(); window.kavEngine?.clear(true); } },
    async disable() { if (await this.unlock()) { P.set('lock', null); toast('הנעילה בוטלה'); } }
  };
  window.nextLock = lock;
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') lock.relock(); });

  /* ------------------------------------------------------------ UI in "הסידור שלי" */
  addEventListener('mine:open', e => {
    const slot = e.detail.slot; if (!slot) return;
    const code = P.get('syncCode');
    const status = h('p', { class: 'nx-note', text: P.get('savedAt') ? 'נשמר במכשיר: ' + new Date(P.get('savedAt')).toLocaleString('he-IL') : 'שמירה אוטומטית במכשיר פעילה' });
    slot.replaceChildren(
      h('h4', { text: 'שמירה וסנכרון' }), status,
      h('div', { class: 'nx-row' },
        h('button', { onclick: async () => { await snapshot(); toast('נשמר במכשיר'); }, text: 'שמירה עכשיו' }),
        code ? h('button', { onclick: async () => { try { await push(); toast('סונכרן'); } catch (err) { toast(syncMsg(err)); } }, text: 'סנכרון עכשיו' }) : null,
        code ? h('button', { onclick: () => prompt('קוד הסנכרון שלך. הקלידו אותו במכשיר השני. שמרו אותו בסוד.', code), text: 'הצגת קוד הסנכרון' }) : h('button', { onclick: async () => { const c = newCode(); try { await connect(c); prompt('הסנכרון הופעל. זה הקוד להקלדה במכשיר השני:', c); } catch (err) { toast(syncMsg(err)); } }, text: 'הפעלת סנכרון בין מכשירים' }),
        h('button', { onclick: async () => { const c = (prompt('הקלידו את קוד הסנכרון מהמכשיר השני') || '').trim().toUpperCase(); if (!c) return; try { await connect(c); } catch (err) { toast(syncMsg(err)); } }, text: 'חיבור למכשיר קיים' }),
        code ? h('button', { onclick: () => { P.set('syncCode', null); toast('הסנכרון כובה במכשיר הזה'); }, text: 'כיבוי סנכרון' }) : null),
      h('p', { class: 'nx-note', text: 'הסידור מוצפן במכשיר לפני שליחה. השרת שומר רק מידע מוצפן, ואי אפשר לקרוא אותו בלי הקוד.' }),
      h('h4', { text: 'כוונות הרב שלי' }),
      h('div', { class: 'nx-row' }, h('button', { onclick: () => window.nextSync.importPackFile(), text: 'ייבוא חבילת כוונות' }), h('button', { onclick: () => window.nextSync.exportPack(), text: 'ייצוא כקובץ' }), h('button', { onclick: () => window.nextSync.sharePack(), text: 'שיתוף בקישור לתלמידים' })),
      h('h4', { text: 'נעילת כוונות אישיות' }),
      h('p', { class: 'nx-note', text: 'הזיהוי נעשה בטביעת האצבע או בזיהוי הפנים של המכשיר עצמו. האפליקציה לא מקבלת אותם. כשהנעילה פעילה, הכוונות האישיות מוסתרות עד הזיהוי. זו הסתרה בממשק; הנתונים במכשיר אינם מוצפנים.' }),
      h('div', { class: 'nx-row' }, lock.enabled
        ? [h('button', { onclick: () => lock.locked ? lock.unlock() : lock.relock(), text: lock.locked ? 'פתיחת הנעילה' : 'נעילה עכשיו' }), h('button', { onclick: () => lock.disable(), text: 'ביטול הנעילה' })]
        : h('button', { onclick: () => lock.enable(), text: 'הפעלת נעילה ביומטרית' })),
      h('h4', { text: 'התקנה' }),
      h('p', { class: 'nx-note', text: 'אפשר להוסיף את הסידור למסך הבית. הוא עובד גם בלי אינטרנט, למשל בבית כנסת בלי קליטה.' }),
      installBtn());
  });
  let deferred = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
  function installBtn() {
    if (matchMedia('(display-mode: standalone)').matches) return h('p', { class: 'nx-note', text: '✓ מותקן במכשיר' });
    if (deferred) return h('button', { onclick: async () => { deferred.prompt(); await deferred.userChoice; deferred = null; }, text: 'התקנה למסך הבית' });
    return h('p', { class: 'nx-note', text: 'באייפון: שיתוף ← "הוספה למסך הבית".' });
  }
})();
