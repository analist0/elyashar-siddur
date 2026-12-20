// היכל · בסיס: הגדרות, עזרים ותאריך עברי
const HX=window.HX={}
const $id=id=>document.getElementById(id)
const el=(tag,attrs={},...kids)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k.startsWith('on'))e[k]=v;else if(v!==false&&v!=null)e.setAttribute(k,v===true?'':v)}e.append(...kids.filter(x=>x!=null));return e}
const inner=()=>window.hxInner
const bareHX=w=>(w||'').replace(/[^א-ת]/g,'')
HX.el=el;HX.$=$id

// ---- הגדרות הפרופיל ----
const HX_DEF={v:1,form:'classic',cover:'emerald',engrave:['',''],place:'line',lead:2,trail:1,tier:'auto',
 levels:['lev','remez'],name:'short',diaspora:false,autoSeason:true,last:null,visits:0,
 avot:['#fffefa','#ff9398','#88efb6'],templates:[],rav:[],sod:[],mode:'prayer',calm:3,wake:true,
 waitPrayer:false,waitStudy:true,fps:0,lock:null,sync:{url:'',key:''},fxDefault:'soul'}
HX.isNew=!shelf.heichalHX
HX.cfg=(()=>{let o={};try{o=JSON.parse(shelf.heichalHX||'{}')||{}}catch{}return Object.assign(structuredClone(HX_DEF),o)})()
HX.save=()=>{try{shelf.heichalHX=JSON.stringify(HX.cfg);HX.keep?.touch()}catch{}}
HX.set=(k,v)=>{HX.cfg[k]=v;HX.save()}
HX.reduced=()=>window.reducedA?.()||matchMedia('(prefers-reduced-motion: reduce)').matches

// ---- רמות הכוונה (שלב 2) ----
// pshat פשט · lev כוונת הלב · remez רמז · sod סוד · rav כוונות הרב שלי · none ללא
HX.levels=[['pshat','פשט','פירוש המילים'],['lev','כוונת הלב','מחשבה קצרה להתעוררות'],['remez','רמז','ראשי תיבות, סופי תיבות וגימטריות'],['sod','סוד','ספירות, שמות וייחודים · רק אחרי אישור רב'],['rav','כוונות הרב שלי','ספרייה פרטית שבנית או קיבלת'],['none','ללא כוונות','קריאה נקייה לחלוטין']]
HX.activeLevels=()=>HX.forms?.current==='kabbalah'?['sod','rav']:HX.cfg.levels
window.hxLevel=x=>{const l=HX.activeLevels();return !l.includes('none')&&l.includes(x)}

// ---- תאריך עברי, בלי ספרייה חיצונית: Intl עם לוח עברי ----
const H_MONTHS={Tishri:1,Heshvan:2,Kislev:3,Tevet:4,Shevat:5,'Adar I':6,'Adar II':7,Adar:7,Nisan:8,Iyar:9,Sivan:10,Tamuz:11,Av:12,Elul:13}
const H_NAMES=['','תשרי','חשוון','כסלו','טבת','שבט','אדר א׳','אדר','ניסן','אייר','סיוון','תמוז','אב','אלול']
const hebFmt=new Intl.DateTimeFormat('en-u-ca-hebrew',{day:'numeric',month:'long',year:'numeric'})
HX.hebDate=(d=new Date())=>{
 const parts=Object.fromEntries(hebFmt.formatToParts(d).map(p=>[p.type,p.value]))
 const leap=parts.month==='Adar I'||parts.month==='Adar II'
 return {day:+parts.day,m:H_MONTHS[parts.month]??0,year:+parts.year,leap,monthName:parts.month==='Adar II'?'אדר ב׳':H_NAMES[H_MONTHS[parts.month]]}
}
HX.gem=n=>{const o=['','א','ב','ג','ד','ה','ו','ז','ח','ט'],t=['','י','כ','ל'];if(n===15)return 'ט״ו';if(n===16)return 'ט״ז';let s=t[Math.floor(n/10)]+o[n%10];return s.length>1?s.slice(0,-1)+'״'+s.slice(-1):s+'׳'}
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x}
// מה אומרים בעמידה של שחרית ביום נתון
HX.season=(d=new Date(),diaspora=HX.cfg.diaspora)=>{
 const h=HX.hebDate(d),{m,day}=h
 const rain=(m===1&&day>=23)||(m>=2&&m<8)||(m===8&&day<=15)
 let winter
 if(!diaspora)winter=(m===2&&day>=7)||(m>=3&&m<8)||(m===8&&day<=14)
 else{
  // בחוץ לארץ: מערבית של 4 בדצמבר (5 בדצמבר לפני שנה אזרחית מעוברת), כלומר שחרית למחרת
  const y=d.getFullYear(),nextLeap=(y+1)%4===0&&((y+1)%100!==0||(y+1)%400===0),start=nextLeap?6:5
  const cm=d.getMonth()+1
  winter=(cm===12&&d.getDate()>=start)||(cm>=1&&cm<=4&&(m<8||(m===8&&day<=14))&&m>=3)
 }
 // ימים עם תוספות שעדיין אין להן נוסח בסידור
 const notes=[]
 if(d.getDay()===6)notes.push('היום שבת. בסידור יש רק עמידה של חול.')
 const yt=[[1,1],[1,2],[1,10],[1,15],[1,22],[8,15],[8,21],[10,6]],ytOut=[[1,16],[1,23],[8,16],[8,22],[10,7]]
 if(yt.some(([a,b])=>a===m&&b===day)||diaspora&&ytOut.some(([a,b])=>a===m&&b===day))notes.push('היום יום טוב. בסידור יש רק עמידה של חול.')
 if(day===30||(day===1&&m!==1))notes.push('ראש חודש: ״יעלה ויבוא״ עדיין לא נוסף לסידור.')
 if((m===1||m===8)&&day>=16&&day<=21)notes.push('חול המועד: ״יעלה ויבוא״ עדיין לא נוסף לסידור.')
 if(m===1&&day<=10)notes.push('עשרת ימי תשובה: התוספות עדיין לא נוספו לסידור.')
 const kislevLong=m!==4||HX.hebDate(addDays(d,-day)).day===30
 if((m===3&&day>=25)||(m===4&&day<=(kislevLong?2:3)))notes.push('חנוכה: ״על הניסים״ עדיין לא נוסף לסידור.')
 const purim=(h.leap?m===7:m===7)&&day===14
 if(purim)notes.push('פורים: ״על הניסים״ עדיין לא נוסף לסידור.')
 const fasts=[[1,3],[4,10],[11,17],[12,9]]
 let fast=fasts.some(([a,b])=>a===m&&(b===day||(b+1===day&&d.getDay()===0&&b!==10)))||(m===7&&(day===13&&d.getDay()!==6||day===11&&d.getDay()===4))
 if(fast)notes.push('יום צום: ״עננו״ בשומע תפילה עדיין לא נוסף לסידור.')
 return {rain,winter,h,notes,label:(rain?'משיב הרוח':'מוריד הטל')+' • '+(winter?'ברך עלינו':'ברכנו'),dateLabel:HX.gem(day)+' ב'+h.monthName}
}

// ---- רישום הוקים סביב פונקציות הליבה ----
// render ו-mark מוגדרות כ-function בסקריפט הראשי, ולכן אפשר לעטוף אותן גם לקריאות פנימיות
HX.after={render:[],mark:[]}
{
 const r0=window.render,m0=window.mark
 window.render=function(i){r0(i);for(const f of HX.after.render)try{f(i)}catch(e){console.warn(e)}}
 window.mark=function(n){m0(n);for(const f of HX.after.mark)try{f(n)}catch(e){console.warn(e)}}
}
