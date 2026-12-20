// היכל · כוונה בקרבת העין (שלב 1.4) וספריית הכוונות (שלב 2)
HX.kav=(()=>{
const target=()=>$id('plainTop')
const PLACES=[['word','מעל המילה עצמה','קרוב לעין ביותר; מתאים לכוונות קצרות'],['line','מעל השורה הנוכחית','פס שמכסה את השורה שכבר נקראה'],['top','אזור קבוע בראש העמוד','מתאים לכוונות ארוכות ולמחשב'],['gap','במרווח שבין השורות','מרווח השורות גדל אוטומטית']]
const LEVEL_TONE={pshat:'#cfe6ff',lev:'#ffda83',remez:'#d1baff',sod:'#9edbff',rav:'#a8f0c6'}
let lastD=null,lastKey=''
// ---- ספרייה: פשט, סוד וכוונות הרב שלי ----
function libAt(j){
 const ws=words.map(e=>e.textContent),w=bareHX(ws[j]),i=siddur.p
 const packs=[...(window.hxLevel('rav')?HX.cfg.rav.map(x=>[x,'rav']):[]),...(window.hxLevel('sod')?HX.cfg.sod.filter(x=>x.approvedBy).map(x=>[x,'sod']):[])]
 for(const [pack,level] of packs){
  const list=pack.items?.[i];if(!Array.isArray(list))continue
  for(const e of list){if(j<e.a||j>e.b||bareHX(ws[e.a])!==e.word)continue
   return mk(e.a,e.b,e.text,level,(level==='sod'?'אושר בידי '+pack.approvedBy+' · ':'')+(pack.from?pack.from+' · ':'')+(e.src||pack.name),e)}
 }
 if(window.hxLevel('pshat')){const m=inner()?.meanings?.[w];if(m)return mk(j,j,m,'pshat','פירוש המילים · ניסוח העורך, עדיין בלי הפניה למפרש')}
 return null
}
function mk(a,b,text,level,src,e={}){
 return {a,b,type:e.type==='chars'?'chars':'free',text,picks:e.picks||[0],tone:e.tone||LEVEL_TONE[level],trait:3,path:e.path??(level==='pshat'?3:0),time:e.time||.8,delay:0,size:e.size||(text.length<12?28:22),hold:.6,design:e.design??(level==='sod'?2:0),level,src,lib:true}
}
function at(j){
 if(j<0||!words||j>=words.length)return null
 const I=inner();if(!I)return null
 let d=I.kav(j)
 // כוונות אישיות: לפי "הצגת הכוונות שלי" ונעילה ביומטרית
 if(d&&!d.level&&(!showSaved.checked||HX.keep?.locked()))d=null
 if(d&&d.level&&!window.hxLevel(d.level))d=null
 return d||libAt(j)
}
function choose(k){
 if(HX.activeLevels().includes('none'))return null
 let d=at(k);if(d)return d
 for(let o=1;o<=HX.cfg.lead;o++){d=at(k+o);if(d&&d.a>k)return d}
 for(let o=1;o<=HX.cfg.trail;o++){d=at(k-o);if(d&&d.b>=k-HX.cfg.trail)return d}
 return null
}
// ---- מיקום: הכוונה לא דוחפת טקסט ולא מסתירה את השורה הבאה ----
const placed=()=>HX.cfg.place!=='top'&&HX.forms?.current!=='hitbod'
window.hxPlaced=()=>placed()&&$id('reader').hidden&&$id('lens').hidden
window.hxMaxH=()=>HX.cfg.place==='gap'&&placed()?Math.max(26,parseFloat(getComputedStyle($id('right').querySelector('article')).fontSize)*1.15):0
function place(k){
 const t=target(),w=words?.[k],body=document.body
 for(const [p] of PLACES)body.classList.toggle('hx-pl-'+p,HX.cfg.place===p&&placed())
 if(!placed()||!w){t.style.cssText='';return}
 const R=$id('right').getBoundingClientRect(),A=$id('right').querySelector('article').getBoundingClientRect(),b=w.getBoundingClientRect()
 const top=b.top-R.top-2
 if(HX.cfg.place==='word'){const wd=Math.min(380,A.width);let x=b.left+b.width/2-R.left;x=Math.max(A.left-R.left+wd/2,Math.min(A.right-R.left-wd/2,x));t.style.cssText='top:'+top+'px;left:'+x+'px;width:'+wd+'px'}
 else t.style.cssText='top:'+top+'px;left:'+(A.left-R.left)+'px;width:'+A.width+'px'
}
// ---- הצגה ----
function fade(){
 const t=target(),f=t.firstElementChild
 if(f&&!HX.reduced()){const g=f.cloneNode(true),r=f.getBoundingClientRect();g.classList.add('hx-ghost');g.style.cssText+=';position:fixed;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;margin:0';document.body.append(g);g.animate([{opacity:1},{opacity:0,transform:'translateY(-6px)'}],{duration:420,easing:'ease-in'}).onfinish=()=>g.remove()}
 inner()?.clear()
}
function cue(){
 const I=inner();if(!I||!words||!$id('hall').hidden||!$id('reader').hidden)return
 const k=siddur.k,d=choose(k)
 place(k)
 if(!d){if(target().children.length)fade();lastD=null;lastKey='';return}
 const key=siddur.p+'|'+JSON.stringify(d),fresh=key!==lastKey
 if(fresh&&target().children.length&&lastD)inner().clear()
 I.show(d,false);lastD=d;lastKey=key
 if(fresh)decorate(d)
 HX.hit?.sync()
}
function decorate(d){
 const f=target().querySelector('.riseFrame');if(!f)return
 if(d.level){f.dataset.level=d.level;f.title=HX.levels.find(l=>l[0]===d.level)?.[1]||''}
 if(d.src){const b=el('button',{class:'hx-src',type:'button','aria-label':'מקור הכוונה',text:'מקור'});b.onclick=e=>{e.stopPropagation();source(d)};f.append(b)}
 if(Array.isArray(d.layers))d.layers.slice(0,4).forEach(L=>{
  const lf=el('div',{class:'riseFrame hx-layer'});lf.style.color=L.tone||d.tone;lf.style.fontSize=(L.size||20)+'px'
  for(const ch of [...(L.text||'')]){const s=el('span',{text:ch===' '?'\u00a0':ch});lf.append(s)}
  target().append(lf)
  if(!HX.reduced())[...lf.children].forEach((s,j,a)=>inner().dance(s,L.path??0,(L.delay||0)*1000,(L.time||1)*1000,j,a.length))
 })
 const fx=d.fx
 if(fx==='fire')HX.fx.fire(f,inner().outputX(d))
 if(fx==='wave')HX.fx.wave(d.a-1)
}
function source(d){
 const dlg=$id('hx-srcd')
 $id('hx-src-level').textContent=HX.levels.find(l=>l[0]===d.level)?.[1]||'כוונה אישית'
 $id('hx-src-text').textContent=inner().outputX(d)
 $id('hx-src-ref').textContent=d.src||''
 dlg.showModal()
}
// ---- כתיבת השם ----
const NAME_FULL='יְהֹוָה'
function nameShow(w){if(HX.cfg.name!=='full'||!w.includes('ה׳'))return w;return w.replace(/^([^א-ת]*)([א-ת\u0591-\u05C7]*?)ה׳/,(m,pre,prefix)=>pre+(prefix?prefix+'יהוה':NAME_FULL))}
window.nameShow=nameShow
function names(){
 const a=$id('right').querySelector('article');if(!a||!words)return
 a.style.setProperty('--hxfs',getComputedStyle(a).fontSize)
 for(const w of words){const show=nameShow(w.textContent);w.classList.toggle('hx-nm',show!==w.textContent);if(show!==w.textContent)w.dataset.show=show;else delete w.dataset.show}
}
HX.after.render.push(()=>{lastKey='';names()})
return {cue,choose,place,PLACES,source,names,nameShow,currentFx:()=>lastD?.fx||null,refresh(){lastKey='';inner()?.clear();cue()}}
})()
window.flatCue=()=>HX.kav.cue()
