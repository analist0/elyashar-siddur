/* סידור כוונות אלישר · הדור הבא
   Text hygiene, Hebrew calendar, the Name setting, preferences and the
   kavanot library. Loaded in <head>, before the legacy script, so the hooks
   it defines exist when the legacy code calls them. Nothing here touches the
   DOM at load time. */
(() => {
  'use strict';
  const TAAMIM = /[\u0591-\u05AF]/g;
  const strip = s => typeof s === 'string' ? s.replace(TAAMIM, '') : s;
  const bare = w => String(w || '').replace(/[^א-ת]/g, '');

  /* ------------------------------------------------------------ preferences
     Stored per profile through the legacy `shelf` (localStorage with the
     profile prefix). Read lazily: `shelf` is defined after this file. */
  const DEFAULTS = {
    form: 'classic',          // reading form for a new user (open question 1)
    place: 'line',            // kavana placement (open question 2)
    mode: 'prayer',           // prayer | study | create
    cover: 'emerald',         // the current green-and-gold cover
    emboss: ['', ''],
    name: 'short',            // ה׳ until a rabbinic ruling (open question 3)
    levels: ['mine', 'pshat', 'lev', 'remez'],
    fx: 'auto',               // auto | full | light | quiet
    lead: 2,                  // words of look-ahead before the kavana word
    hideAfter: 3,             // seconds before controls fade in prayer mode
    waitInPrayer: false,      // open question 5: reading does not wait
    diaspora: false,
    seasonManual: false,
    visits: 0,
    last: null,
    lock: null
  };
  let cache = null;
  // `shelf` is a global lexical binding of the legacy script (profile-scoped storage).
  const store = () => (typeof shelf !== 'undefined' ? shelf : null);
  function shelfGet(k) { try { const s = store(); return s ? s[k] : localStorage.getItem(k); } catch { return null; } }
  function shelfSet(k, v) { try { const s = store(); if (s) s[k] = v; else localStorage.setItem(k, v); return true; } catch { return false; } }
  const prefs = {
    get all() {
      if (!cache) { let o = {}; try { o = JSON.parse(shelfGet('nextPrefs') || '{}') || {}; } catch {} cache = { ...DEFAULTS, ...o }; }
      return cache;
    },
    get(k) { return this.all[k]; },
    set(k, v) { this.all[k] = v; this.save(); window.dispatchEvent(new CustomEvent('prefs:change', { detail: { k, v } })); },
    save() { shelfSet('nextPrefs', JSON.stringify(this.all)); window.dispatchEvent(new Event('next:dirty')); },
    export() { return { ...this.all, lock: null }; },
    defaults: DEFAULTS
  };
  window.nextPrefs = prefs;

  /* ------------------------------------------------------------ text hygiene
     No cantillation marks in prayer text: U+0591..U+05AF are removed from the
     whole book. Word counts do not change, so kavanot keyed by word index
     keep pointing at the same word. */
  window.cleanSiddur = (original, variants, more) => {
    for (const row of original) if (row) row[1] = strip(row[1]);
    for (const arr of variants) for (let i = 0; i < arr.length; i++) arr[i] = strip(arr[i]);
    for (const row of more) if (row) row[1] = strip(row[1]);
  };
  // Saved copies of untouched prayers are brought to the clean text; a
  // prayer the user edited keeps his text, only without cantillation.
  window.migrateBook = (data, original) => {
    data.forEach((row, i) => {
      if (!Array.isArray(row) || typeof row[1] !== 'string') return;
      row[1] = strip(row[1]);
      const st = row[5];
      if (st && typeof st === 'object') for (const v of Object.values(st)) if (Array.isArray(v)) v[1] = strip(v[1]);
    });
  };
  // Personal kavanot are stored under "index|text"; follow the text change.
  window.migrateMicro = store => {
    const out = {};
    for (const [key, v] of Object.entries(store || {})) {
      const bar = key.indexOf('|');
      const nk = bar < 0 ? key : key.slice(0, bar + 1) + strip(key.slice(bar + 1));
      out[nk] = { ...(out[nk] || {}), ...v };
    }
    return out;
  };
  window.stripTaamim = strip;

  /* ------------------------------------------------------------ the Name */
  window.nameView = w => {
    if (prefs.get('name') !== 'full' || !w || !w.includes('ה׳')) return w;
    return w.replace(/ה׳/g, (m, at, s) => {
      const before = s.slice(0, at).replace(/[\u0591-\u05C7]/g, '');
      const prefixed = /[א-ת]$/.test(before);
      return prefixed ? 'יהֹוָה' : 'יְהֹוָה';
    });
  };

  /* ------------------------------------------------------------ calendar
     The Amidah variants follow the Hebrew date (Shacharit of the civil day):
     משיב הרוח from 23 Tishrei to 15 Nisan, ברך עלינו from 7 Cheshvan
     (diaspora: from 4/5 December) to 14 Nisan. */
  function hebrewDate(d = new Date()) {
    const parts = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(d);
    const get = t => parts.find(p => p.type === t)?.value || '';
    return { day: +get('day'), month: get('month').replace(/\s+/g, ' '), year: +get('year') };
  }
  const WINTER_MONTHS = ['Kislev', 'Tevet', 'Shevat', 'Adar', 'Adar I', 'Adar II'];
  function season(date = new Date(), diaspora = prefs.get('diaspora')) {
    const h = hebrewDate(date);
    const rain = (h.month === 'Tishri' && h.day >= 23) || h.month === 'Heshvan' || WINTER_MONTHS.includes(h.month) || (h.month === 'Nisan' && h.day <= 15);
    let ask;
    const beforePesach = WINTER_MONTHS.includes(h.month) || (h.month === 'Nisan' && h.day <= 14);
    if (!diaspora) ask = (h.month === 'Heshvan' && h.day >= 7) || beforePesach;
    else {
      // Diaspora: from Maariv of 4 Dec (5 Dec before a Gregorian leap year).
      const y = date.getFullYear(), leapNext = ((y + 1) % 4 === 0 && (y + 1) % 100 !== 0) || (y + 1) % 400 === 0;
      const start = new Date(y, 11, leapNext ? 6 : 5);
      const autumn = h.month === 'Tishri' || h.month === 'Heshvan' || h.month === 'Kislev';
      ask = autumn ? date >= start : beforePesach;
    }
    return { rain: rain ? 1 : 0, ask: ask ? 1 : 0, hebrew: h };
  }
  window.hebrewSeason = season;
  window.seasonLabel = (s = season()) => (s.rain ? 'משיב הרוח' : 'מוריד הטל') + ' • ' + (s.ask ? 'ברך עלינו' : 'ברכנו');
  window.seasonPref = saved => {
    if (prefs.get('seasonManual') && Array.isArray(saved)) return saved;
    const s = season();
    return [s.rain, s.ask];
  };

  /* ------------------------------------------------------------ contents
     Grouped table of contents. The second "ברוך שם • בלחש" (index 45, after
     אנא בכוח) stays in the reading order but is not listed twice. */
  const GROUPS = [
    ['הכנה וברכות השחר', 0, 20],
    ['ברכות התורה', 21, 23],
    ['טלית ותפילין', 24, 33],
    ['קרבנות', 34, 49],
    ['פסוקי דזמרה', 50, 68],
    ['קריאת שמע וברכותיה', 69, 77],
    ['עמידה', 78, 98]
  ];
  const HIDDEN = new Set([45]);
  window.siddurToc = items => {
    const out = GROUPS.map(([name, a, b]) => ({ name, items: [] }));
    const mine = { name: 'קטעים אישיים', items: [] };
    items.forEach((row, i) => {
      if (HIDDEN.has(i)) return;
      const g = GROUPS.findIndex(([, a, b]) => i >= a && i <= b);
      (g < 0 ? mine : out[g]).items.push({ i, title: row[0] });
    });
    if (mine.items.length) out.push(mine);
    return out;
  };
  window.siddurShortcuts = [
    { label: 'ישר לעמידה', i: 78 },
    { label: 'מודה אני', i: 1 },
    { label: 'שלושת האבות', i: 78, fathers: true }
  ];

  /* ------------------------------------------------------------ kavanot
     Library levels. Each kavana carries its level and source; secrets (סוד)
     enter only from verified sources after a rabbi approved them, so that
     list is empty until then (open question 4). */
  const LEVELS = [
    { id: 'pshat', name: 'פשט', desc: 'פירוש המילים' },
    { id: 'lev', name: 'כוונת הלב', desc: 'מחשבה קצרה להתעוררות' },
    { id: 'remez', name: 'רמז', desc: 'ראשי תיבות, סופי תיבות וגימטריות' },
    { id: 'sod', name: 'סוד', desc: 'ספירות, שמות וייחודים' },
    { id: 'mine', name: 'כוונות הרב שלי', desc: 'הכוונות שלך ושל הרב שלך' },
    { id: 'none', name: 'ללא כוונות', desc: 'קריאה נקייה לחלוטין' }
  ];
  const SOURCES = {
    pshat: { label: 'עיבוד העורך למשמעות הנוסח', note: 'נכתב באפליקציה; אינו מקור תורני', editor: true },
    lev: { label: 'נכתב על ידי העורך', note: 'מחשבה להתעוררות; אינה מקור תורני', editor: true },
    'יחיד': { label: 'סופי תיבות הניכרים בנוסח', note: 'שפתי תפתח ופי יגיד: סופי התיבות י־ח־י־ד', check: true },
    'אגלא': { label: 'ליקוטי מוהר״ן א׳, ה׳ ו־ו׳', url: 'https://www.sefaria.org/Likutei_Moharan.5?lang=he' },
    'חבד': { label: 'ראשי תיבות בנוסח, בדילוג על ו׳ החיבור', check: true },
    names: { label: 'שו״ע אורח חיים ה׳', url: 'https://www.sefaria.org/Shulchan_Arukh,_Orach_Chayim.5?lang=he' }
  };
  // Verified secret kavanot: { i, a, b, text, source:{label,url}, approvedBy, approvedAt }.
  const SOD = [];

  // Gematria and initial/final-letter checks, so a wrong letter never passes silently.
  const VALUES = { א: 1, ב: 2, ג: 3, ד: 4, ה: 5, ו: 6, ז: 7, ח: 8, ט: 9, י: 10, כ: 20, ך: 20, ל: 30, מ: 40, ם: 40, נ: 50, ן: 50, ס: 60, ע: 70, פ: 80, ף: 80, צ: 90, ץ: 90, ק: 100, ר: 200, ש: 300, ת: 400 };
  const gematria = s => Array.from(bare(s)).reduce((n, c) => n + (VALUES[c] || 0), 0);
  const finals = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };
  const norm = s => Array.from(bare(s)).map(c => finals[c] || c).join('');
  function initials(words, last = false) { return words.map(w => { const b = bare(w); return last ? b.at(-1) : b[0]; }).join(''); }
  function verifyCombo(words, combo) {
    const n = norm(combo);
    const skipVav = words.map(w => { const b = bare(w); return b[0] === 'ו' && b.length > 1 ? b[1] : b[0]; }).join('');
    return norm(initials(words)) === n || norm(initials(words, true)) === n || norm(skipVav) === n;
  }
  window.kavLib = { LEVELS, SOURCES, SOD, gematria, verifyCombo, initials, norm, bare };
})();
