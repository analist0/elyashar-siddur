# היכל: מוזרק לתוך build18.py (משתמש ב־s וב־sub שלו)
import base64,os
H='heichal/'
rd=lambda f:open(H+f,encoding='utf-8').read()

# ---- ניקוי טעמים לפני כל שימוש בטקסט ----
sub('try{data=JSON.parse(shelf.heichalAmidah1)||data}catch{}','try{data=JSON.parse(shelf.heichalAmidah1)||data}catch{}\n'+rd('text.js'))

# ---- תלת־ממד: נטען רק כשהמסך מבקש, ובלי הודעת WebGL ----
sub('(()=>{var Ol=0','window.hxBoot3D=(()=>{var Ol=0')
sub('})();\n/*! Bundled','});\n/*! Bundled')
sub('try{let l=function(','try{if(window.hxFlat3D)throw Error("flat");let l=function(')
i=s.index('se("tools3").textContent="\\u05EA\\u05E6\\u05D5\\u05D2\\u05EA');j=s.index('"',s.index('="',i)+2)+1
s=s[:i]+'se("tools3").hidden=!0'+s[j:]
sub('c=r(16179629);','c=r(16179629);window.hxMats={a,o,c};')
sub('St(y.word,y.x,y.y+2','St(window.nameShow?nameShow(y.word):y.word,y.x,y.y+2')
sub('St(y.word,y.x,y.y,','St(window.nameShow?nameShow(y.word):y.word,y.x,y.y,')

# ---- כריכה: הכיפה הוסרה, ושמירת התמונה הבסיסית לגלריה ----
sub('img.onload=()=>{window.coverArt?.(img);','img.onload=()=>{window.hxBaseCover=img;window.coverArt?.(img);')
i=s.index("img.src='data:image/webp;base64,")+len("img.src='");j=s.index("'",i)
s=s[:i]+'data:image/webp;base64,'+base64.b64encode(open('../assets/cover.webp','rb').read()).decode()+s[j:]
# כיפה בציור הווקטורי של ירושלים → חומת הכותל
sub('<path fill="#ba8d43" d="M166 122Q168 96 200 88Q232 96 234 122Z"/>','<path fill="#ba8d43" d="M160 122V100h8v-6h8v6h8v-6h8v6h8v-6h8v6h8v-6h8v6h8v22Z"/><path stroke="#7a5a26" stroke-width="1.4" fill="none" d="M160 110h80M172 100v10M196 100v10M220 100v10M184 110v12M208 110v12M232 110v12"/>')

# ---- מסגרת העדשה: קשת מחודדת וקרני שמש (נראו כמחראב) → לוחות הברית וכתר תורה ----
sub("c.lineTo(12+dx,16);c.bezierCurveTo(12+dx,-top*.63,65,-top*.65,195,-top+dx);c.bezierCurveTo(325,-top*.65,378-dx,-top*.63,378-dx,16);",
    "c.lineTo(12+dx,-top*.42);c.arc(103.5,-top*.42,91.5-dx,pi,0);c.arc(286.5,-top*.42,91.5-dx,pi,0);")
sub("c.save();c.translate(195,-top*.69)\n for(let j=0;j<24;j++){c.rotate(pi/12);line(c,[[0,0],[-4,-14],[0,-(j%3?20:29)],[4,-14],[0,0]],'#ffd88ba6',.62)}\n circle(c,0,0,23,'#ffda8a');circle(c,0,0,5,'#fff0be',true);c.restore()",
    "c.save();c.translate(195,-top*.42-58)\n line(c,[[-17,9],[-22,-11],[-9,-1],[0,-19],[9,-1],[22,-11],[17,9],[-17,9]],'#ffda8a',1)\n for(const [x,y] of [[-22,-11],[0,-19],[22,-11]])circle(c,x,y-3,2.2,'#fff0be',true)\n line(c,[[-15,14],[15,14]],'#ffd88ba6',.8);c.restore()")

# ---- הכוונה ליד העין ----
sub('Math.min(115,innerHeight*.19)','Math.min(window.hxMaxH?.()||115,innerHeight*.19)')
sub('if(b.top<target.getBoundingClientRect().bottom+12','if(!window.hxPlaced?.()&&b.top<target.getBoundingClientRect().bottom+12')
sub('let x=Math.max(-tx+10,Math.min(innerWidth-tx-10,start*(1-t)+s*bend)),y=dy*(1-t)',
    'let cv=d.curve&&window.hxCurve?window.hxCurve(d.curve,t):null;if(cv)bend=cv[0]*140\n let x=Math.max(-tx+10,Math.min(innerWidth-tx-10,start*(1-t)+s*bend)),y=dy*(1-t)+(cv?cv[1]*90:0)')
sub('Math.max(60000/sp.value,duration,shownFor)','Math.max(60000/sp.value,window.hxNoWait?.()?0:duration,window.hxNoWait?.()?0:shownFor)')
sub('text(c,word,cx,y,z,hit?gold:ivory,w+2,true)','text(c,window.nameShow?nameShow(word):word,cx,y,z,hit?gold:ivory,w+2,true)')
sub('if(continuous&&p>=78&&p<98)','if(window.hxFlowAll?.()||continuous&&p>=78&&p<98)')

# ---- גשר אל העדשה: חשיפת כלים פנימיים לשכבה החדשה ----
sub('\n})()\n</script>\n<style>#hint{display:none!important}','''
window.hxInner={kav(j){if(root.hidden&&reader.hidden&&words){index=lib.p;pos=lib.k;ws=words.map(e=>e.textContent)}return usr(j)},show(d,force){override=d;rise(null,!!force);override=null},clear:forgetFlights,get shownFor(){return shownFor},enter,select,flatOpen,openX,fillX,updateX,applyX,listX,keyX,general,outputX,defaults,segmentsX,glyphInfo,styleWords,dance,motions,looks,meanings,get draft(){return draftX},set draft(v){draftX=v},get store(){return storeX},get world(){return world},get pos(){return pos},get index(){return index}}
})()
</script>
<style>#hint{display:none!important}''')

# ---- תגיות שיתוף והתקנה ----
sub('<title>','''<meta name="description" content="סידור כוונות מהודר: הנוסח לקריאה, והכוונה עולה ליד המילה. תפילה, לימוד ויצירה במקום אחד.">
<meta name="theme-color" content="#06251f">
<meta property="og:title" content="סידור כוונות אלישר">
<meta property="og:description" content="הנוסח לקריאה, והכוונה עולה ליד המילה.">
<meta property="og:type" content="website">
<meta property="og:image" content="https://siddur.elyasharlabs.com/assets/og-cover.jpg">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="assets/icon-192.png">
<link rel="apple-touch-icon" href="assets/icon-192.png">
<title>''')

# ---- השכבה עצמה ----
js=''.join('\n/* ---- %s ---- */\n'%f+rd(f) for f in ['base.js','covers.js','fx.js','kavana.js','forms.js','home.js','prayer.js','my.js','typo.js','learn.js','ai.js','studio.js','keep.js','boot.js'])
sub('</html>','<style>\n'+rd('hx.css')+'\n'+rd('typo.css')+'\n'+rd('learn.css')+'\n</style>\n'+rd('markup.html').replace('/*GSAP*/',rd('vendor/gsap.min.js'))+'\n<script>\n'+js+'\n</script>\n</html>')
