#!/usr/bin/env python3
"""Surgical hooks into the legacy single-file siddur.

The legacy file (src/index.html, as deployed in production) stays the engine:
text, reader, focused reader, studio and the 3D book. This script adds small
hooks so the new layer in web/next/ can drive it. Every anchor must match
exactly once, so a changed source fails loudly instead of being half patched.

Usage: python3 tools/patch_legacy.py index.html dist/index.html assets/cover-kotel.webp
"""
import base64, re, sys

src, dst, cover = sys.argv[1], sys.argv[2], sys.argv[3]
html = open(src, encoding='utf-8').read()


def sub(old, new, count=1):
    global html
    n = html.count(old)
    if n != count:
        sys.exit(f'patch anchor found {n} times (expected {count}): {old[:100]!r}')
    html = html.replace(old, new)


# ---------------------------------------------------------------- head
sub('<title>סידור כוונות אלישר</title>',
    '<title>סידור כוונות אלישר</title>'
    '<meta name=description content="סידור כוונות אלישר: סידור תפילה בנוסח עדות המזרח עם כוונות אישיות, ספר תלת־ממדי וצורות קריאה שונות. תפילה בשתי לחיצות.">'
    '<meta property=og:type content=website><meta property=og:locale content=he_IL>'
    '<meta property=og:title content="סידור כוונות אלישר">'
    '<meta property=og:description content="סידור תפילה בנוסח עדות המזרח עם כוונות אישיות. תפילה בשתי לחיצות.">'
    '<meta property=og:image content="/og-cover.jpg">'
    '<meta property=og:image:width content=1200><meta property=og:image:height content=630>'
    '<meta name=twitter:card content=summary_large_image>'
    '<meta name=theme-color content="#0b322e"><link rel=manifest href="manifest.webmanifest">'
    '<link rel=icon href="icons/icon-192.png"><link rel=apple-touch-icon href="icons/icon-192.png">'
    '<link rel=stylesheet href="next/next.css">'
    '<script src="next/boot.js"></script><script src="next/library.js"></script>')

# ------------------------------------------------- Jerusalem illustration
# The golden dome in the centre read as the Dome of the Rock. Draw the
# Western Wall instead: large ashlar courses with small plants between them.
sub("""artGroup('#city','<path fill="#efe0ba" d="M166 172V122H234V172Z"/><path fill="#ba8d43" d="M166 122Q168 96 200 88Q232 96 234 122Z"/><path d="M200 88V78M166 127H234M170 142H230" />')""",
    """artGroup('#city','<g id=kotel><path fill="#eadcb2" d="M138 176V118H262V176Z"/><g fill="none" stroke="#b9a273" stroke-width=".9"><path d="M138 130H262M138 142H262M138 154H262M138 166H262"/><path d="M160 118V130M196 118V130M232 118V130M146 130V142M182 130V142M218 130V142M252 130V142M166 142V154M202 142V154M240 142V154M152 154V166M190 154V166M226 154V166M174 166V176M212 166V176M248 166V176"/></g><path fill="#6f8f64" d="M171 140q4 -5 7 0M222 152q4 -5 7 0M205 128q3 -4 6 0"/><path fill="#d3c08f" d="M134 118h132v-5H134Z"/></g>')""")

# --------------------------------------------------- taamim + migration
sub("let data=structuredClone(original),p=1,k=0,timer,mode,words\ntry{data=JSON.parse(shelf.heichalAmidah1)||data}catch{}",
    "window.cleanSiddur?.(original,[seasonal,rainWords,yearWords],more)\n"
    "let data=structuredClone(original),p=1,k=0,timer,mode,words\n"
    "try{data=JSON.parse(shelf.heichalAmidah1)||data}catch{}\n"
    "window.migrateBook?.(data,original)")
# The seasonal preference is read later from the cleaned arrays; keep the
# Amidah choice automatic (by Hebrew date) unless the user chose manually.
sub("try{let pref=JSON.parse(shelf.amPref||'[1,1]');",
    "try{let pref=window.seasonPref?window.seasonPref(JSON.parse(shelf.amPref||'null')):JSON.parse(shelf.amPref||'[1,1]');")

# ------------------------------------------------------------ hooks
sub("function mark(n){k=n;",
    "function mark(n){k=n;queueMicrotask(()=>window.dispatchEvent(new CustomEvent('siddur:mark',{detail:{p,k}})));")
sub("b.textContent=w;b.onclick=()=>{stop();mark(j)};a.append(b,' ');return b});mark(0)}",
    "b.textContent=window.nameView?window.nameView(w):w;b.onclick=()=>{stop();mark(j)};a.append(b,' ');return b});window.dispatchEvent(new CustomEvent('siddur:render',{detail:{p:i}}));mark(0)}")
sub("function stop(){clearTimeout(timer);timer=null;play.textContent='▶ קריאה'}",
    "function stop(){clearTimeout(timer);timer=null;play.textContent='▶ קריאה';window.dispatchEvent(new Event('siddur:stop'))}")
sub("play.onclick=()=>{if(timer)return stop();",
    "play.onclick=()=>{if(timer)return stop();window.dispatchEvent(new Event('siddur:play'));")
sub("window.siddur={get items(){return data},",
    "window.siddur={get original(){return original},save,render,mark,turn,setVariant,get words(){return words},get continuous(){return continuous},set continuous(v){continuous=!!v},optionsA,browse,changeVariants,get items(){return data},")

# ------------------------------------------------------- 3D bundle
# The 3D book loads after the buttons already work: the bundle becomes a
# function that the new layer calls when the page is idle.
sub('--><script>(()=>{var Ol=0,lo=1,Bl=2;', '--><script>window.boot3=(()=>{var Ol=0,lo=1,Bl=2;')
sub(',window.enterPages=pe,window.jump3=it=>{yt||(D.stop(),Dt=null,ae(It.findIndex(Mt=>Mt.i===it)))}}catch(i){console.warn(i),se("read3").hidden=!0,Ln.replaceChildren(Xi),se("tools3").textContent="\\u05EA\\u05E6\\u05D5\\u05D2\\u05EA \\u05DB\\u05E8\\u05D9\\u05DB\\u05D4 \\u05E9\\u05D8\\u05D5\\u05D7\\u05D4 \\u2022 WebGL \\u05D0\\u05D9\\u05E0\\u05D5 \\u05D6\\u05DE\\u05D9\\u05DF"}})();',
    ',window.enterPages=pe,window.jump3=it=>{yt||(D.stop(),Dt=null,ae(It.findIndex(Mt=>Mt.i===it)))},'
    'window.book3={ok:!0,leather:a,metal:o,pages:c,cover:u,renderer:i,render:()=>Wi(),canvas:Xi,tex:wa,stage:Ln,resize:g,reset:jo,openAnim:()=>ih(),exitPages:ye,relayout:()=>{L.hidden||(de(),re())}}}'
    # No technical message when WebGL is missing: the flat cover is shown silently.
    'catch(i){console.warn(i),se("read3").hidden=!0,Ln.replaceChildren(Xi),window.book3={ok:!1,canvas:Xi,tex:wa,stage:Ln,render(){},resize(){},reset(){}},se("tools3").textContent=""}});')
# The name setting (ה׳ or the full Name) applies to the 3D pages too.
sub('Mt[1].trim().split(/\\s+/).forEach((j,Gt)=>{let pt=',
    'Mt[1].trim().split(/\\s+/).forEach((j,Gt)=>{j=window.nameView?window.nameView(j):j;let pt=')

# ----------------------------------------------------- atelier / lens
sub("try{storeX=JSON.parse(shelf.heichalMicro||'{}')}catch{}",
    "try{storeX=JSON.parse(shelf.heichalMicro||'{}')}catch{}\n"
    "storeX=window.migrateMicro?window.migrateMicro(storeX):storeX\n"
    "window.kavStore={get local(){return storeX},get global(){return world},persist(){try{shelf.heichalMicro=JSON.stringify(storeX);shelf.heichalWordV1=JSON.stringify(world)}catch{}},merge(local,global){for(const [k,v] of Object.entries(local||{}))storeX[k]={...(storeX[k]||{}),...v};Object.assign(world,global||{});this.persist()}}")
# Prayer mode: reading does not wait for the animation (focused reader).
sub("if(playing&&now-elapsed>=Math.max(60000/sp.value,duration,shownFor))",
    "if(playing&&now-elapsed>=(window.waitFx?.()===false?60000/sp.value:Math.max(60000/sp.value,duration,shownFor)))")
sub("let chunk=ws.slice(r.a,r.b+1),z=32", "let chunk=ws.slice(r.a,r.b+1).map(w=>window.nameView?window.nameView(w):w),z=32")
# Expose the kavanot of a word, split by library level, to the new engine.
sub("function usr(j){\n",
    "window.kavAt=(i,j)=>{const sv=[index,ws];try{index=i;ws=lib.items[i][1].trim().split(/\\s+/);\n"
    " const own=listX().find(q=>q.a<=j&&j<=q.b)||general(j)||(item()[3]?.[j]?{...defaults(j),text:item()[3][j]}:null)\n"
    " const m18=mode18;mode18='full';const g=pack18(j);mode18=m18\n"
    " const pk=d=>d&&{...d,out:outputX(d),glyphs:segmentsX(outputX(d)).map((s,n)=>glyphInfo(d,n,s))}\n"
    " return {mine:pk(own),remez:g&&g.type==='chars'?pk(g):null,pshat:g&&g.type!=='chars'?pk(g):null,word:bare(ws[j]||''),meaning:meanings[bare(ws[j]||'')]||null,base:+baseDesign.value,motion:+baseMotion.value}\n"
    " }finally{[index,ws]=sv}}\n"
    "window.kavDefaults=j=>defaults(j)\n"
    "function usr(j){\n")
# Flat views: the new engine places the kavana (above the word, over the
# line, fixed band or between lines). The legacy bubble steps aside.
sub("function present(sample=null){\n", "function present(sample=null){\n if(window.kavEngine?.present(sample))return\n")
sub("function arrange(){if(root.hidden&&reader.hidden)rise(null,true)}",
    "function arrange(){if(root.hidden&&reader.hidden){if(window.kavEngine?.present(null,true))return;rise(null,true)}}")
sub("window.flatHold=()=>shownFor", "window.flatHold=()=>window.kavEngine?window.kavEngine.hold():shownFor")
sub(" let x=Math.max(-tx+10,Math.min(innerWidth-tx-10,start*(1-t)+s*bend)),y=dy*(1-t)\n",
    " let x=Math.max(-tx+10,Math.min(innerWidth-tx-10,start*(1-t)+s*bend)),y=dy*(1-t)\n"
    " if(d.route&&window.routeAt){const q=window.routeAt(d.route,t,start,dy);x=Math.max(-tx+10,Math.min(innerWidth-tx-10,q[0]));y=q[1]}\n"
    " if(path===12){const m=t*t*(3-2*t);x=start*(1-m)+s*bend*.2;y=dy*(1-m)}\n")
# Expose the studio internals that the tabbed studio needs.
sub("commitX.onclick=()=>applyX('save');deleteX.onclick=()=>applyX('delete');testX.onclick=()=>applyX('try')",
    "commitX.onclick=()=>applyX('save');deleteX.onclick=()=>applyX('delete');testX.onclick=()=>applyX('try')\n"
    "window.studioX={get draft(){return draftX},set draft(d){draftX=d},fill:(d)=>fillX(d.a,d),update:()=>updateX(),get words(){return ws},get index(){return index},output:d=>outputX(d||draftX),open:openX,flat:()=>flatOpen(),paint:()=>{letterUI();styleWords(resultX,draftX)},glyphs:d=>segmentsX(outputX(d)).map((s,n)=>glyphInfo(d,n,s))}")
sub("const motions=['זריחה','קשת','גל','ללא תנועה','סיבוב','כנפיים','פעימה','משי','מפל אותיות','מיקוד','נשימה','אור מהמרכז']",
    "const motions=['זריחה','קשת','גל','ללא תנועה','סיבוב','כנפיים','פעימה','משי','מפל אותיות','מיקוד','נשימה','אור מהמרכז','משיכה מגנטית']")
sub("const pathsX=['זריחה','קשת','גל','ללא תנועה','סיבוב','כנפיים','פעימה','משי','מפל אותיות','מיקוד','נשימה','אור מהמרכז']",
    "const pathsX=['זריחה','קשת','גל','ללא תנועה','סיבוב','כנפיים','פעימה','משי','מפל אותיות','מיקוד','נשימה','אור מהמרכז','משיכה מגנטית']")
sub("<summary>תבניות ותנועה · 19 אפשרויות</summary>", "<summary>תבניות ותנועה · 20 אפשרויות</summary>")
sub("<button id=testX>ניסוי</button>", "<button id=testX>תצוגה מקדימה</button>")
sub('warnX.textContent="השמירה מקומית בדפדפן. הקריאה ממתינה לסיום התנועה."',
    'warnX.textContent="השמירה מקומית בדפדפן."')
sub("<p id=warnX>השמירה מקומית בדפדפן. הקריאה ממתינה לסיום התנועה.</p>", "<p id=warnX>השמירה מקומית בדפדפן.</p>")
# Backups carry the new settings too.
sub("season:[+mention.value,+petition.value],visible:showSaved.checked,quality:texH}",
    "season:[+mention.value,+petition.value],visible:showSaved.checked,quality:texH,next:window.nextPrefs?.export()}")
sub("const fields={heichalAmidah1:b.book,heichalWordV1:b.global,heichalMicro:b.local,heichalView:b.view,amPref:b.season}",
    "const fields={heichalAmidah1:b.book,heichalWordV1:b.global,heichalMicro:b.local,heichalView:b.view,amPref:b.season,...(b.next&&typeof b.next==='object'&&!Array.isArray(b.next)?{nextPrefs:b.next}:{})}")

# ------------------------------------------------------ cover image
# The cover art showed the Dome of the Rock in the skyline; assets/cover.webp
# is the same art retouched with Old City houses in its place.
m = re.search(r"img\.src='data:image/webp;base64,[A-Za-z0-9+/=]+'", html)
if not m:
    sys.exit('cover image not found')
html = html[:m.start()] + "img.src='data:image/webp;base64," + base64.b64encode(open(cover, 'rb').read()).decode() + "'" + html[m.end():]
sub("(()=>{const img=new Image();img.onload=()=>{window.coverArt?.(img);",
    "(()=>{const img=new Image();window.coverImg=img;img.onload=()=>{window.coverArt?.(img);window.dispatchEvent(new Event('cover:ready'));")
# The old deep link opened the Amidah with kavanot; keep it working.
sub("<script>if(location.hash==='#amidah')addEventListener('load',()=>document.querySelector('#stage + section + button').click())</script></html>",
    "<script>if(location.hash==='#amidah')addEventListener('load',()=>window.nextUI?.openPrayer(78,0))</script>"
    "<script src=\"next/engine.js\"></script><script src=\"next/app.js\"></script>"
    "<script src=\"next/studio.js\"></script><script src=\"next/sync.js\"></script></html>")

open(dst, 'w', encoding='utf-8').write(html)
print('patched', dst)
