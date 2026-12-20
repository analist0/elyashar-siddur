// היכל · ניקוי טעמי מקרא מטקסט התפילה (שלב 1)
// רץ בתוך הסקריפט הראשי, אחרי טעינת data ולפני הציור הראשון.
// מוחק U+0591 עד U+05AF ואת סימן הפסק ׀ (U+05C0) שעומד לבד כמילה,
// ומעדכן כוונות שמורות שמפתחן הוא מיקום מילה, כדי ששום כוונה לא תאבד.
;(()=>{
const TAAM=/[\u0591-\u05AF\u05C0]/g,HAS=/[\u0591-\u05AF\u05C0]/
const clean=t=>typeof t==='string'?t.replace(TAAM,'').replace(/\s+/g,' ').trim():t
const tokens=t=>t.trim().split(/\s+/)
// מפה ממיקום מילה ישן למיקום חדש, כשמילים שהתרוקנו (׀) נעלמות
function remap(oldText){
 let map=[],n=0
 for(const w of tokens(oldText)){map.push(n);if(w.replace(TAAM,''))n++}
 return j=>map[Math.min(j,map.length-1)]??j
}
function fixRow(row,oldText){
 const m=remap(oldText)
 row[1]=clean(row[1])
 if(row[3]&&typeof row[3]==='object'){const o={};for(const [j,v] of Object.entries(row[3]))o[m(+j)]=v;row[3]=o}
 if(Array.isArray(row[4]))for(const r of row[4])if(r&&Number.isInteger(r.a)){r.a=m(r.a);r.b=m(r.b)}
}
window.hxClean=clean
const before=original.map(r=>r[1]),known=new Set([...before,...more.map(r=>r[1]),...seasonal,...yearWords])
original.forEach((r,i)=>fixRow(r,before[i]))
more.forEach(r=>{r[1]=clean(r[1])})
for(const arr of [seasonal,yearWords,rainWords])arr.forEach((t,i)=>arr[i]=clean(t))
let changed=false
data.forEach((row,i)=>{
 if(!Array.isArray(row)||typeof row[1]!=='string'||!HAS.test(row[1]))return
 // רק נוסח מקורי; טקסט שהמשתמש ערך בעצמו נשאר כמו שהוא
 if(!known.has(row[1]))return
 fixRow(row,row[1]);changed=true
 if(row[5]&&typeof row[5]==='object')for(const v of Object.values(row[5]))if(Array.isArray(v)&&typeof v[1]==='string')fixRow(v,v[1])
})
if(changed)try{if(shelf.heichalAmidah1)shelf.heichalAmidah1=JSON.stringify(data)}catch{}
// כוונות אישיות לפי מילה נשמרות במפתח "אינדקס|טקסט"
try{
 const store=JSON.parse(shelf.heichalMicro||'{}');let moved=false
 for(const key of Object.keys(store)){
  const cut=key.indexOf('|'),txt=key.slice(cut+1)
  if(!HAS.test(txt))continue
  const m=remap(txt),out={}
  for(const d of Object.values(store[key]||{})){if(!d)continue;d.a=m(d.a);d.b=m(d.b);out[d.a]=d}
  store[key.slice(0,cut)+'|'+clean(txt)]=out;delete store[key];moved=true
 }
 if(moved)shelf.heichalMicro=JSON.stringify(store)
}catch{}
})();
