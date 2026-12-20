// עוזר הכוונות: הופך הוראה בעברית לרשימת שינויים. הסיסמה והמפתחות נשמרים רק במשתני הסביבה של השרת.
// AI_PASSWORD (חובה, לפחות 8 תווים), PERPLEXITY_KEY או OMNIROUTE_URL + OMNIROUTE_KEY (+ OMNIROUTE_MODEL), AI_DAILY_MAX (ברירת מחדל 150), AI_ORIGINS (רשימה מופרדת בפסיקים)
const crypto = require('crypto')
const sha = s => crypto.createHash('sha256').update(String(s)).digest()
const fails = new Map(), hits = new Map()
let day = { d: '', n: 0 }
const COLORS = '#fffdf2 לבן, #ff5a5f אדום, #5ef2a6 ירוק, #ffd27a זהב, #ffe27a צהוב, #8fd8ff תכלת, #6fa8ff כחול, #c9a2ff סגול, #ff9ad5 ורוד, #ffad5c כתום'
const SYSTEM = `You turn a Hebrew instruction about an interactive prayer book into JSON. Output ONLY one JSON object, no prose, no code fences:
{"edits":[{"word":"<a word copied exactly from the allowed list>","short":"<the intention to show above the word, at most 3 Hebrew words>","color":"<hex color>","size":<number from 1 to 2.5>,"fx":"union"}],"say":"<one short Hebrew sentence confirming what you did>"}
Rules: use only words from the allowed list, without niqqud. Omit fields the user did not ask for. fx "union" only when the user asks that several intentions merge into one, and put it on the word where they merge. Colors: ${COLORS}. Sizes: small 1, medium 1.35, big 1.9, huge 2.3. Do not add commentary or religious rulings.`
function ip(req) { return String((req.headers['x-forwarded-for'] || '').split(',')[0] || req.socket?.remoteAddress || 'x').trim() }
function allowedOrigin(req) {
  const o = req.headers.origin || ''
  if (!o) return false
  const extra = (process.env.AI_ORIGINS || '').split(',').map(x => x.trim()).filter(Boolean)
  if (extra.includes(o)) return true
  if (o === 'https://siddur.elyasharlabs.com' || o === 'https://elyasharlabs-heichal.vercel.app') return true
  if (/^https:\/\/elyasharlabs-heichal-[a-z0-9-]+\.vercel\.app$/.test(o)) return true
  return !process.env.VERCEL && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o)
}
function body(req) {
  if (req.body && typeof req.body === 'object') return req.body
  try { return JSON.parse(req.body || '{}') } catch { return {} }
}
function cleanEdits(arr, allowed) {
  const out = []
  for (const e of Array.isArray(arr) ? arr.slice(0, 12) : []) {
    const word = String(e.word || '').replace(/[^א-ת]/g, '')
    if (!allowed.has(word)) continue
    const o = { word }
    if (e.short) o.short = String(e.short).replace(/[<>&"'`\\]/g, '').slice(0, 40)
    if (/^#[0-9a-f]{6}$/i.test(e.color || '')) o.color = e.color
    if (+e.size > 0) o.size = Math.min(2.5, Math.max(1, +e.size))
    if (e.fx === 'union') o.fx = 'union'
    if (o.short || o.color || o.size || o.fx) out.push(o)
  }
  return out
}
module.exports = async (req, res) => {
  res.setHeader('cache-control', 'no-store')
  const send = (c, j) => res.status(c).json(j)
  if (req.method !== 'POST') return send(405, { error: 'method' })
  if (!allowedOrigin(req)) return send(403, { error: 'origin' })
  const pass = process.env.AI_PASSWORD || ''
  if (pass.length < 8) return send(503, { error: 'disabled' })
  const who = ip(req), now = Date.now()
  const f = fails.get(who) || { n: 0, t: now }
  if (now - f.t > 15 * 60e3) { f.n = 0; f.t = now }
  if (f.n >= 6) return send(429, { error: 'locked' })
  const b = body(req)
  if (!crypto.timingSafeEqual(sha(b.pw || ''), sha(pass))) { f.n++; f.t = now; fails.set(who, f); return send(401, { error: 'password' }) }
  fails.delete(who)
  if (b.ping) return send(200, { ok: true })
  const text = String(b.text || '').slice(0, 400)
  const words = (Array.isArray(b.words) ? b.words : []).slice(0, 300).map(w => String(w).replace(/[^א-ת]/g, '')).filter(Boolean)
  if (!text || !words.length) return send(400, { error: 'input' })
  const h = (hits.get(who) || []).filter(t => now - t < 60e3)
  if (h.length >= 6) return send(429, { error: 'rate' })
  h.push(now); hits.set(who, h)
  const d = new Date().toISOString().slice(0, 10)
  if (day.d !== d) day = { d, n: 0 }
  if (day.n >= (+process.env.AI_DAILY_MAX || 150)) return send(429, { error: 'daily' })
  day.n++
  let url, key, model
  if (process.env.OMNIROUTE_URL && process.env.OMNIROUTE_KEY) { url = process.env.OMNIROUTE_URL.replace(/\/+$/, '') + '/chat/completions'; key = process.env.OMNIROUTE_KEY; model = process.env.OMNIROUTE_MODEL || 'auto' }
  else if (process.env.PERPLEXITY_KEY) { url = 'https://api.perplexity.ai/chat/completions'; key = process.env.PERPLEXITY_KEY; model = 'sonar' }
  else return send(503, { error: 'no_provider' })
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
      body: JSON.stringify({ model, temperature: 0, max_tokens: 500, messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: 'Allowed words: ' + words.join(' ') + '\nInstruction: ' + text }] })
    })
    if (!r.ok) return send(502, { error: 'provider', code: r.status })
    const j = await r.json()
    let t = String(j.choices?.[0]?.message?.content || '').replace(/```(?:json)?/g, '')
    const m = t.match(/\{[\s\S]*\}/)
    const o = m ? JSON.parse(m[0]) : {}
    return send(200, { edits: cleanEdits(o.edits, new Set(words)), say: String(o.say || '').replace(/[<>&"'`\\]/g, '').slice(0, 160) })
  } catch (e) {
    return send(502, { error: 'failed' })
  }
}
