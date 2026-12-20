// היכל · שמירה, גיבוי מקומי, עבודה בלי אינטרנט, נעילה וסנכרון (שלב 4)
HX.keep=(()=>{
const DB='elyashar-heichal',STORE='snap'
const prefix=()=>currentProfile==='main'?'':currentProfile+'.'
const OWN=['heichalAmidah1','heichalMicro','heichalWordV1','heichalView','heichalHX','heichalCoverImg','heichalShow','heichalHD','amPref']
function db(){return new Promise((res,rej)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function put(key,val){const d=await db();return new Promise(res=>{const t=d.transaction(STORE,'readwrite');t.objectStore(STORE).put(val,key);t.oncomplete=()=>res(true);t.onerror=()=>res(false)})}
async function get(key){const d=await db();return new Promise(res=>{const r=d.transaction(STORE).objectStore(STORE).get(key);r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)})}
function collect(){const o={};for(const k of OWN){const v=localStorage.getItem(prefix()+k);if(v!=null)o[k]=v}return o}
let t=0,lastSaved=null
// שמירה אוטומטית: כל שינוי בפרופיל מגובה גם במאגר של הדפדפן (IndexedDB), שלא נמחק בקלות
function touch(){clearTimeout(t);t=setTimeout(async()=>{try{await put('profile:'+currentProfile,{at:Date.now(),name:profiles[currentProfile],keys:collect()});await put('profiles',{profiles,active:currentProfile});lastSaved=Date.now();const s=$id('hx-keep-state');if(s)s.textContent=state()}catch{}},1500)}
{const set0=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){set0.call(this,k,v);if(this===localStorage&&/heichal|amPref/.test(k))touch()}}
// אם נתוני הדפדפן נמחקו אבל הגיבוי קיים, משחזרים בשקט
async function recover(){
 try{
  if(sessionStorage.getItem('hxRecovered'))return
  const has=OWN.some(k=>localStorage.getItem(prefix()+k)!=null);if(has)return
  const snap=await get('profile:'+currentProfile);if(!snap?.keys||!Object.keys(snap.keys).length)return
  const pr=await get('profiles');if(pr?.profiles&&!localStorage.getItem('heichalProfiles'))localStorage.setItem('heichalProfiles',JSON.stringify(pr.profiles))
  for(const [k,v] of Object.entries(snap.keys))localStorage.setItem(prefix()+k,v)
  sessionStorage.setItem('hxRecovered','1');location.reload()
 }catch{}
}
async function persist(){try{if(navigator.storage?.persist&&!(await navigator.storage.persisted()))await navigator.storage.persist()}catch{}}
function state(){return (lastSaved?'גיבוי מקומי אחרון: '+new Date(lastSaved).toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'}):'הכוונות נשמרות אוטומטית במכשיר ובגיבוי מקומי.')+' כדי להעביר למכשיר אחר, הורידו גיבוי.'}
// ---- אפליקציה שמתקינים למסך הבית, עובדת בלי קליטה ----
let installEvt=null
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;const b=$id('hx-install');if(b)b.hidden=false})
function canInstall(){return !!installEvt}
async function install(){if(!installEvt)return;installEvt.prompt();await installEvt.userChoice.catch(()=>{});installEvt=null;const b=$id('hx-install');if(b)b.hidden=true}
function sw(){if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)&&location.hostname!=='127.0.0.1')navigator.serviceWorker.register('sw.js').catch(()=>{})}
// ---- נעילת כוונות אישיות דרך הזיהוי של המכשיר (WebAuthn) ----
// טביעת האצבע או הפנים לא מגיעות לאפליקציה; היא מקבלת רק אישור שהזיהוי הצליח.
let unlocked=false,hiddenAt=0
document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenAt=Date.now();else if(hiddenAt&&Date.now()-hiddenAt>5*60e3){unlocked=false;HX.kav?.refresh()}})
const locked=()=>!!HX.cfg.lock&&!unlocked
const b64=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))),unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
async function enroll(){
 const cred=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'סידור כוונות אלישר'},user:{id:crypto.getRandomValues(new Uint8Array(16)),name:'heichal-'+currentProfile,displayName:profiles[currentProfile]||'הסידור שלי'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required'},timeout:60000}})
 HX.set('lock',{id:b64(cred.rawId)});unlocked=true
}
async function verify(){
 await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:unb64(HX.cfg.lock.id)}],userVerification:'required',timeout:60000}})
 unlocked=true;HX.kav?.refresh()
}
function lockDialog(){
 const dlg=$id('hx-lockd'),body=$id('hx-lock-body'),msg=el('p',{class:'hx-note','aria-live':'polite'})
 const ok=window.PublicKeyCredential&&isSecureContext
 body.replaceChildren(
  el('p',{text:'הנעילה מסתירה את הכוונות האישיות ואת הסטודיו עד לזיהוי בטביעת אצבע, בפנים או בקוד המכשיר. הזיהוי נעשה במכשיר, והאפליקציה לא מקבלת אותו.'}),
  el('p',{class:'hx-note',text:'הנעילה מגינה מפני מי שמחזיק את המכשיר פתוח. היא לא מצפינה את הנתונים בדפדפן.'}),
  !ok?el('p',{class:'hx-note',text:'הדפדפן הזה אינו תומך בזיהוי ביומטרי.'}):
  HX.cfg.lock?el('div',{class:'hx-btns'},el('button',{type:'button',text:unlocked?'נעילה עכשיו':'פתיחה בזיהוי',onclick:async()=>{if(unlocked){unlocked=false;HX.kav.refresh();lockDialog();return}try{await verify();msg.textContent='נפתח.';lockDialog()}catch{msg.textContent='הזיהוי לא הצליח.'}}}),el('button',{type:'button',text:'ביטול הנעילה',onclick:async()=>{try{await verify();HX.set('lock',null);lockDialog()}catch{msg.textContent='צריך לזהות לפני ביטול.'}}}))
  :el('button',{type:'button',text:'הפעלת נעילה',onclick:async()=>{try{await enroll();msg.textContent='הנעילה פעילה.';lockDialog()}catch{msg.textContent='ההפעלה בוטלה או נכשלה.'}}}),msg)
 if(!dlg.open)dlg.showModal()
}
// כשנעול: פתיחת הסטודיו דורשת זיהוי
{const show0=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){if(this.id==='atelier'&&locked()){verify().then(()=>show0.call(this)).catch(()=>alert('הכוונות האישיות נעולות.'));return}return show0.call(this)}}
// ---- סנכרון בין מכשירים ----
// מוצפן במכשיר במפתח שנגזר מסיסמה שרק המשתמש יודע; השרת רואה רק מידע מוצפן.
// השרת עצמו עוד לא קיים: צריך להגדיר כתובת שמקבלת GET ו-PUT של JSON.
async function keyFrom(pass,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:210000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function seal(obj,pass){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await keyFrom(pass,salt),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(obj)));return {v:1,salt:b64(salt),iv:b64(iv),ct:b64(ct)}}
async function open_(box,pass){const key=await keyFrom(pass,unb64(box.salt));const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(box.iv)},key,unb64(box.ct));return JSON.parse(new TextDecoder().decode(pt))}
async function push(url,pass){const body=await seal({at:Date.now(),keys:collect()},pass);const r=await fetch(url,{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify(body)});if(!r.ok)throw Error(r.status)}
async function pull(url,pass){const r=await fetch(url);if(!r.ok)throw Error(r.status);const o=await open_(await r.json(),pass);if(!o?.keys)throw Error('empty');for(const [k,v] of Object.entries(o.keys))if(OWN.includes(k))localStorage.setItem(prefix()+k,v);location.reload()}
function syncDialog(){
 const dlg=$id('hx-syncd'),body=$id('hx-sync-body'),msg=el('p',{class:'hx-note','aria-live':'polite'})
 const url=el('input',{type:'url',placeholder:'https://…',value:HX.cfg.sync.url||''}),pass=el('input',{type:'password',placeholder:'סיסמת הצפנה, זהה בכל המכשירים',autocomplete:'new-password'})
 const go=fn=>async()=>{if(!/^https:\/\//.test(url.value))return msg.textContent='צריך כתובת שרת מאובטחת (https).';if(pass.value.length<8)return msg.textContent='סיסמה של 8 תווים לפחות.';HX.cfg.sync.url=url.value;HX.save();msg.textContent='מסנכרן…';try{await fn(url.value,pass.value);msg.textContent='הסנכרון הושלם.'}catch{msg.textContent='הסנכרון נכשל. בדקו את הכתובת ואת הסיסמה.'}}
 body.replaceChildren(
  el('p',{text:'סנכרון בין מכשירים דורש שרת. הנתונים מוצפנים במכשיר לפני השליחה, והשרת לא יכול לקרוא אותם.'}),
  el('p',{class:'hx-note',text:'עדיין אין שרת סנכרון רשמי לסידור. עד שיוקם, אפשר להעביר את הסידור בגיבוי לקובץ.'}),
  el('label',{class:'hx-row'},el('span',{text:'כתובת השרת'}),url),el('label',{class:'hx-row'},el('span',{text:'סיסמת הצפנה'}),pass),
  el('div',{class:'hx-btns'},el('button',{type:'button',text:'שליחה מהמכשיר הזה',onclick:go(push)}),el('button',{type:'button',text:'קבלה למכשיר הזה',onclick:go(pull)}),el('button',{type:'button',text:'גיבוי לקובץ במקום',onclick:()=>$id('backupOne').click()})),msg)
 if(!dlg.open)dlg.showModal()
}
return {touch,recover,persist,state,canInstall,install,sw,locked,lockDialog,syncDialog,seal,open:open_}
})()
