// היכל · מצב תפילה חכם (שלב 2) והעמידה לפי התאריך (שלב 1.1)
HX.prayer=(()=>{
let idle=0,lock=null,swallow=false
const reading=()=>$id('hall').hidden&&HX.mode.current==='prayer'
function calm(on){document.body.classList.toggle('hx-calm',on)}
function poke(){
 clearTimeout(idle)
 if(document.body.classList.contains('hx-calm')){calm(false)}
 if(reading()&&!document.querySelector('dialog[open]'))idle=setTimeout(()=>{if(reading()&&!document.querySelector('dialog[open]')&&!document.querySelector(':focus-visible:is(input,select,textarea)'))calm(true)},HX.cfg.calm*1000)
}
// נגיעה אחת מחזירה את הפקדים, ולא מפעילה את מה שמתחתיה
addEventListener('pointerdown',e=>{if(document.body.classList.contains('hx-calm')&&!e.target.closest('#hx-hit,#hx-learn')){swallow=true;poke()}else poke()},true)
addEventListener('click',e=>{if(swallow){swallow=false;e.preventDefault();e.stopPropagation()}},true)
addEventListener('keydown',()=>poke(),true)
// המסך לא נכבה כל עוד התפילה פתוחה
async function wake(){
 if(!HX.cfg.wake||!('wakeLock' in navigator)||lock||!$id('hall').hidden)return
 try{lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>{lock=null})}catch{}
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')wake()})
function release(){clearTimeout(idle);calm(false);try{lock?.release()}catch{};lock=null}
function arm(){calm(false);poke();if($id('hall').hidden)wake()}
// בחירה אוטומטית בין משיב הרוח למוריד הטל ובין ברך עלינו לברכנו
function season(){
 const s=HX.season()
 mention.value=s.rain?'1':'0';petition.value=s.winter?'1':'0'
 changeVariants();save();try{shelf.amPref=JSON.stringify([+mention.value,+petition.value])}catch{}
 return s
}
return {arm,poke,release,season,wake}
})()
