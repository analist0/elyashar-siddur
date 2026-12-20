// היכל · הסטודיו המקצועי (שלב 3)
// הסטודיו הקיים (#atelier) מאורגן מחדש בחמש לשוניות: תוכן | אותיות | עיצוב | תנועה | תזמון.
// כל מה שנשמר כאן נשמר באותו פורמט שמנוע האנימציות קורא, ולכן עובד מיד בתפילה.
HX.studio=(()=>{
const box=$id('atelier')
const TABS=[['content','תוכן'],['letters','אותיות'],['design','עיצוב'],['motion','תנועה'],['timing','תזמון']]
const D=()=>inner().draft
let hist=[],fut=[],recT=0,restoring=false
function build(){
 const bar=el('div',{class:'hx-tabs',role:'tablist'},...TABS.map(([id,n],i)=>el('button',{type:'button',role:'tab',id:'hx-tab-'+id,'aria-controls':'hx-pan-'+id,'aria-selected':String(!i),text:n,onclick:()=>tab(id)})))
 const pans=Object.fromEntries(TABS.map(([id])=>[id,el('div',{class:'hx-pan',role:'tabpanel',id:'hx-pan-'+id,'aria-labelledby':'hx-tab-'+id,hidden:id!=='content'})]))
 const lab=x=>$id(x).closest('label')
 const head=box.querySelector('section')
 head.after(bar,...Object.values(pans))
 // תוכן: המילה, טקסט הכוונה וכפתור שמירה. משתמש רגיל מסיים כאן.
 pans.content.append(lab('wordX'),$id('literalX'),$id('resultX'))
 pans.letters.append(lab('typeX'),box.querySelector('p'),$id('lettersX'),$id('presets'),$id('detailsX'))
 const gal=$id('gallery');gal.open=true;gal.querySelector('summary').textContent='סגנונות מסגרת'
 pans.design.append(gal,lab('traitX'),lab('toneX'),lab('riseSize'),templatesUI())
 const motionG=$id('motionG');pans.motion.append(lab('pathX'),motionG,pathUI(),fxUI())
 pans.timing.append(timelineUI(),lab('timeX'),lab('delayX'),lab('riseHold'),$id('scopeX'),lab('ravNote'))
 for(const c of box.querySelectorAll(':scope > .cols'))if(!c.children.length)c.remove()
 $id('testX').textContent='תצוגה מקדימה'
 $id('commitX').textContent='שמירה'
 const acts=$id('actionsX')
 acts.prepend(el('button',{type:'button',id:'hx-undo',text:'↶','aria-label':'ביטול',onclick:undo}),el('button',{type:'button',id:'hx-redo',text:'↷','aria-label':'שחזור',onclick:redo}))
 // תצוגה מקדימה בזמן אמת
 box.addEventListener('input',()=>{record();live()},true);box.addEventListener('change',()=>{record();live()},true)
 // פתיחה תמיד בלשונית "תוכן"
 new MutationObserver(()=>{if(box.open){tab('content');hist=[];fut=[];record(true);refresh()}}).observe(box,{attributes:true,attributeFilter:['open']})
 $id('wordX').addEventListener('change',()=>setTimeout(refresh))
}
function tab(id){for(const [t] of TABS){$id('hx-tab-'+t).setAttribute('aria-selected',String(t===id));$id('hx-pan-'+t).hidden=t!==id}if(id==='timing')drawTimeline();if(id==='motion')drawPath()}
let liveT=0
function live(){clearTimeout(liveT);liveT=setTimeout(()=>{try{inner().styleWords($id('resultX'),D())}catch{}},120)}
function snapshot(){return JSON.stringify(D())}
function record(force){if(restoring)return;clearTimeout(recT);recT=setTimeout(()=>{const s=snapshot();if(force||hist.at(-1)!==s){hist.push(s);if(hist.length>60)hist.shift();fut=[]}buttons()},force?0:280)}
function buttons(){$id('hx-undo').disabled=hist.length<2;$id('hx-redo').disabled=!fut.length}
function restore(s){restoring=true;const d=JSON.parse(s);inner().fillX(d.a,d);restoring=false;refresh();buttons()}
function undo(){if(hist.length<2)return;fut.push(hist.pop());restore(hist.at(-1))}
function redo(){if(!fut.length)return;const s=fut.pop();hist.push(s);restore(s)}
function refresh(){drawPath();drawTimeline();layersUI();fxSel&&(fxSel.value=D()?.fx||'');buttons()}
// ---- מסלול תנועה חופשי שנמשך באצבע ----
let pathCv,pts=[]
function pathUI(){
 pathCv=el('canvas',{class:'hx-path',width:320,height:150,'aria-label':'ציור מסלול התנועה'})
 pathCv.onpointerdown=e=>{pathCv.setPointerCapture(e.pointerId);pts=[xy(e)];drawPath(true)}
 pathCv.onpointermove=e=>{if(!pts.length||!e.buttons)return;pts.push(xy(e));drawPath(true)}
 pathCv.onpointerup=()=>{if(pts.length>4){D().curve=normalize(pts);record();live()}pts=[];drawPath()}
 return el('div',{class:'hx-pathbox'},el('h3',{text:'מסלול חופשי'}),el('p',{class:'hx-note',text:'ציירו באצבע את הדרך מהמילה (ימין) אל הכוונה (שמאל). האותיות יעקבו אחרי הקו.'}),pathCv,el('button',{type:'button',text:'ניקוי המסלול',onclick:()=>{delete D().curve;record();drawPath()}}))
}
const xy=e=>{const b=pathCv.getBoundingClientRect();return [(e.clientX-b.left)*pathCv.width/b.width,(e.clientY-b.top)*pathCv.height/b.height]}
function normalize(p){
 const [x0,y0]=p[0],[x1,y1]=p.at(-1),len=[0];for(let i=1;i<p.length;i++)len.push(len[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
 const total=len.at(-1)||1,out=[]
 for(let s=0;s<=16;s++){const L=total*s/16;let i=len.findIndex(v=>v>=L);i=Math.max(1,i);const f=(L-len[i-1])/((len[i]-len[i-1])||1),x=p[i-1][0]+(p[i][0]-p[i-1][0])*f,y=p[i-1][1]+(p[i][1]-p[i-1][1])*f,t=s/16
  out.push([+((x-(x0+(x1-x0)*t))/pathCv.width*2).toFixed(3),+((y-(y0+(y1-y0)*t))/pathCv.height*2).toFixed(3)])}
 return out
}
window.hxCurve=(c,t)=>{if(!Array.isArray(c)||c.length<2)return [0,0];const f=Math.max(0,Math.min(1,t))*(c.length-1),i=Math.min(c.length-2,Math.floor(f)),u=f-i;return [c[i][0]+(c[i+1][0]-c[i][0])*u,c[i][1]+(c[i+1][1]-c[i][1])*u]}
function drawPath(drawing){
 if(!pathCv)return;const c=pathCv.getContext('2d'),w=pathCv.width,h=pathCv.height
 c.clearRect(0,0,w,h);c.fillStyle='#03151c';c.fillRect(0,0,w,h)
 c.fillStyle='#ffe3a5';c.font='bold 18px serif';c.textAlign='center';c.fillText('מילה',w-30,h/2+6);c.fillText('כוונה',30,h/2+6)
 c.strokeStyle='#ffffff22';c.setLineDash([4,5]);c.beginPath();c.moveTo(w-55,h/2);c.lineTo(55,h/2);c.stroke();c.setLineDash([])
 c.strokeStyle='#ffda87';c.lineWidth=2.5;c.beginPath()
 if(drawing&&pts.length)pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
 else if(D()?.curve){const cv=D().curve;for(let s=0;s<=40;s++){const t=s/40,[lx,ly]=window.hxCurve(cv,t),x=(w-55)+(55-(w-55))*t+lx*w/2,y=h/2+ly*h/2;s?c.lineTo(x,y):c.moveTo(x,y)}}
 c.stroke()
}
// ---- אפקט מנוע לכוונה ----
let fxSel
function fxUI(){
 fxSel=el('select',{id:'hx-fx'});fxSel.add(new Option('לפי ברירת המחדל',''))
 for(const [k,d] of Object.entries(HX.fx.DEFS))if(!['avot','depth'].includes(k))fxSel.add(new Option(d.name+' · '+d.desc,k))
 fxSel.onchange=()=>{if(fxSel.value)D().fx=fxSel.value;else delete D().fx;record()}
 return el('label',{},'אפקט',fxSel)
}
// ---- ציר זמן ושכבות ----
let tl
const SPAN=5
function timelineUI(){
 tl=el('div',{class:'hx-tl','aria-label':'ציר זמן'})
 return el('div',{class:'hx-tlbox'},el('h3',{text:'ציר זמן ושכבות'}),el('p',{class:'hx-note',text:'גררו פס כדי לשנות השהיה, ואת הקצה השמאלי כדי לשנות משך. שכבה מציגה עוד שורה במקביל לכוונה.'}),tl,el('div',{id:'hx-layers'}),el('button',{type:'button',text:'＋ שכבה',onclick:()=>{const d=D();(d.layers??=[]).length<4&&d.layers.push({text:'',tone:'#ffe3a5',delay:(d.delay||0)+.4,time:1,path:0,size:20});record();refresh()}}))
}
function drawTimeline(){
 const d=D();if(!tl||!d)return
 const rows=[{n:'כוונה',o:d,main:true},...(d.layers||[]).map((L,i)=>({n:'שכבה '+(i+1),o:L}))]
 tl.replaceChildren(...rows.map(r=>{
  const bar=el('div',{class:'hx-bar'+(r.main?' main':'')}),handle=el('i');bar.append(handle)
  const pos=()=>{bar.style.insetInlineStart='';bar.style.left=(r.o.delay||0)/SPAN*100+'%';bar.style.width=Math.max(4,(r.o.time||1)/SPAN*100)+'%'}
  pos()
  bar.onpointerdown=e=>{e.preventDefault();bar.setPointerCapture(e.pointerId);const rect=tl.getBoundingClientRect(),x0=e.clientX,d0=r.o.delay||0,t0=r.o.time||1,resize=e.target===handle
   bar.onpointermove=m=>{const dx=(m.clientX-x0)/rect.width*SPAN
    if(resize)r.o.time=+Math.min(4,Math.max(.2,t0+dx)).toFixed(1);else r.o.delay=+Math.min(3,Math.max(0,d0+dx)).toFixed(1)
    pos();if(r.main){$id('timeX').value=r.o.time;$id('delayX').value=r.o.delay}}
   bar.onpointerup=()=>{bar.onpointermove=null;if(r.main)inner().updateX();record()}}
  return el('div',{class:'hx-tlrow'},el('span',{text:r.n}),el('div',{class:'hx-track'},bar))}),el('div',{class:'hx-scale'},...Array.from({length:SPAN+1},(_,i)=>el('span',{text:i+'ש׳'}))))
}
function layersUI(){
 const box=$id('hx-layers');if(!box||!D())return
 box.replaceChildren(...(D().layers||[]).map((L,i)=>{
  const t=el('input',{value:L.text,maxlength:60,placeholder:'טקסט השכבה'});t.oninput=()=>{L.text=t.value}
  const c=el('input',{type:'color',value:L.tone||'#ffe3a5'});c.oninput=()=>{L.tone=c.value}
  const p=el('select');inner().motions.forEach((n,j)=>p.add(new Option(n,j)));p.value=L.path||0;p.onchange=()=>{L.path=+p.value}
  return el('div',{class:'hx-layer-row'},t,c,p,el('button',{type:'button',text:'הסרה',onclick:()=>{D().layers.splice(i,1);if(!D().layers.length)delete D().layers;record();refresh()}}))}))
}
// ---- תבניות לשימוש חוזר ----
function templatesUI(){
 const list=el('div',{class:'hx-tpls'})
 const draw=()=>list.replaceChildren(...HX.cfg.templates.map((t,i)=>el('span',{class:'hx-tpl'},el('button',{type:'button',text:t.name,onclick:()=>{const d=D();Object.assign(d,structuredClone(t.style));inner().fillX(d.a,d);record();refresh()}}),el('button',{type:'button','aria-label':'מחיקת התבנית',text:'×',onclick:()=>{HX.cfg.templates.splice(i,1);HX.save();draw()}}))))
 draw();box.addEventListener('close',draw)
 return el('div',{class:'hx-tplbox'},el('h3',{text:'תבניות'}),list,el('button',{type:'button',text:'שמירת העיצוב והתנועה כתבנית',onclick:()=>{const name=prompt('שם התבנית');if(!name)return;const d=D(),style={};for(const k of ['path','time','delay','tone','design','size','hold','curve','fx','styles'])if(d[k]!==undefined)style[k]=structuredClone(d[k]);HX.cfg.templates.push({name:name.slice(0,30),style});HX.save();draw()}}))
}
// ---- לחיצה ארוכה על מילה במצב יצירה ----
let press=0
$id('right').addEventListener('pointerdown',e=>{
 const b=e.target.closest('article button');if(!b||HX.mode.current!=='create')return
 const j=words.indexOf(b);clearTimeout(press)
 press=setTimeout(()=>{siddur.pick(siddur.p,j);inner().flatOpen()},520)
})
for(const ev of ['pointerup','pointercancel','pointerleave'])$id('right').addEventListener(ev,()=>clearTimeout(press))
// ---- ספריות כוונות: ייבוא, ייצוא ושיתוף מרב לתלמידיו ----
const bare=s=>bareHX(s)
function personalPack(name,from){
 const I=inner(),items={}
 for(const [key,map] of Object.entries(I.store)){const cut=key.indexOf('|'),i=+key.slice(0,cut),txt=key.slice(cut+1)
  if(!data[i]||data[i][1]!==txt)continue
  const ws=txt.trim().split(/\s+/)
  for(const d of Object.values(map||{})){if(!d)continue;(items[i]??=[]).push({a:d.a,b:d.b,word:bare(ws[d.a]),text:I.outputX({...d,picks:d.picks||[0]}),type:d.type,picks:d.picks,tone:d.tone,path:d.path,src:d.rav||''})}}
 return {format:'elyashar-kavanot-pack',version:1,name:name||'כוונות',from:from||profiles[currentProfile]||'',date:new Date().toISOString(),items}
}
function validPack(p){
 if(!p||p.format!=='elyashar-kavanot-pack'||p.version!==1||typeof p.name!=='string'||typeof p.items!=='object')return null
 const items={}
 for(const [i,list] of Object.entries(p.items)){if(!Number.isInteger(+i)||!Array.isArray(list))continue
  items[i]=list.filter(e=>e&&Number.isInteger(e.a)&&Number.isInteger(e.b)&&e.b>=e.a&&e.b-e.a<8&&typeof e.word==='string'&&typeof e.text==='string'&&e.text.length<=200).slice(0,400).map(e=>({a:e.a,b:e.b,word:e.word.slice(0,30),text:e.text,type:e.type==='chars'?'chars':'free',picks:Array.isArray(e.picks)?e.picks.filter(Number.isInteger).slice(0,8):[0],tone:/^#[0-9a-f]{6}$/i.test(e.tone)?e.tone:undefined,path:Number.isInteger(e.path)?e.path:0,src:typeof e.src==='string'?e.src.slice(0,200):''}))}
 return {format:p.format,version:1,name:p.name.slice(0,60),from:typeof p.from==='string'?p.from.slice(0,60):'',date:typeof p.date==='string'?p.date.slice(0,30):'',items}
}
function download(obj,name){const url=URL.createObjectURL(new Blob([JSON.stringify(obj)],{type:'application/json'}));const a=el('a',{href:url,download:name});a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)}
async function packLink(pack){
 const bytes=new TextEncoder().encode(JSON.stringify(pack))
 const z=await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()
 let s='';new Uint8Array(z).forEach(b=>s+=String.fromCharCode(b))
 return location.origin+location.pathname+'#hxpack='+btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
}
async function readLink(hash){
 const b=atob(hash.replace(/-/g,'+').replace(/_/g,'/')),u=Uint8Array.from(b,c=>c.charCodeAt(0))
 if(u.length>200000)throw Error('size')
 const txt=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()
 return JSON.parse(txt)
}
function addPack(p,level){
 const v=validPack(p);if(!v)return alert('הקובץ אינו חבילת כוונות תקינה.')
 if(level==='sod'){const who=prompt('כוונות ברמת סוד נכנסות רק אחרי אישור רב. מי הרב שבדק ואישר את החבילה?');if(!who)return;v.approvedBy=who.slice(0,60);HX.cfg.sod.push(v)}
 else HX.cfg.rav.push(v)
 HX.save();if(level==='rav'&&!HX.cfg.levels.includes('rav'))HX.set('levels',[...HX.cfg.levels.filter(x=>x!=='none'),'rav']);HX.kav.refresh();libraryDialog()
}
function libraryDialog(){
 const dlg=$id('hx-libd'),body=$id('hx-lib-body'),file=el('input',{type:'file',accept:'.json,application/json',hidden:true})
 let target='rav'
 file.onchange=async()=>{const f=file.files[0];if(!f||f.size>3e6)return;let o;try{o=JSON.parse(await f.text(),(k,v)=>['__proto__','constructor','prototype'].includes(k)?undefined:v)}catch{return alert('לא ניתן לקרוא את הקובץ.')}
  if(o?.format==='elyashar-kavanot-mine')return mergeMine(o)
  addPack(o,target)}
 const packs=(arr,level)=>arr.map((p,i)=>el('div',{class:'hx-pack'},el('b',{text:p.name}),el('small',{text:[p.from,p.approvedBy?'אושר בידי '+p.approvedBy:'',p.date?.slice(0,10)].filter(Boolean).join(' · ')}),el('button',{type:'button',text:'הסרה',onclick:()=>{if(confirm('להסיר את החבילה?')){arr.splice(i,1);HX.save();HX.kav.refresh();libraryDialog()}}})))
 const out=el('p',{class:'hx-note','aria-live':'polite'})
 body.replaceChildren(
  el('h3',{text:'הכוונות שלי'}),
  el('div',{class:'hx-btns'},
   el('button',{type:'button',text:'ייצוא הכוונות והתבניות שלי לקובץ',onclick:()=>{const I=inner();download({format:'elyashar-kavanot-mine',version:1,date:new Date().toISOString(),local:I.store,global:I.world,templates:HX.cfg.templates},'Elyashar-kavanot-'+new Date().toISOString().slice(0,10)+'.json')}}),
   el('button',{type:'button',text:'ייבוא קובץ כוונות',onclick:()=>{target='rav';file.click()}})),
  el('h3',{text:'שיתוף חבילת כוונות לתלמידים'}),
  el('p',{class:'hx-note',text:'החבילה כוללת את הכוונות האישיות שלך לפי מילה. התלמיד מקבל אותה תחת "כוונות הרב שלי".'}),
  el('div',{class:'hx-btns'},
   el('button',{type:'button',text:'הורדת החבילה כקובץ',onclick:()=>{const n=prompt('שם החבילה','כוונות '+(profiles[currentProfile]||''));if(n)download(personalPack(n),'Elyashar-pack.json')}}),
   el('button',{type:'button',text:'יצירת קישור לשיתוף',onclick:async()=>{const n=prompt('שם החבילה','כוונות '+(profiles[currentProfile]||''));if(!n)return;try{const url=await packLink(personalPack(n));if(url.length>60000){out.textContent='החבילה גדולה מדי לקישור. שתפו אותה כקובץ.';return}await navigator.clipboard?.writeText(url).catch(()=>{});out.textContent='הקישור הועתק. שלחו אותו לתלמידים.';if(navigator.share)navigator.share({title:n,url}).catch(()=>{})}catch{out.textContent='יצירת הקישור נכשלה בדפדפן הזה.'}}})),
  out,
  el('h3',{text:'כוונות הרב שלי'}),...packs(HX.cfg.rav,'rav'),HX.cfg.rav.length?null:el('p',{class:'hx-note',text:'עדיין לא התקבלו חבילות.'}),
  el('h3',{text:'כוונות ברמת סוד'}),el('p',{class:'hx-note',text:'נכנסות רק ממקורות מאומתים, עם הפניה מדויקת ואחרי אישור רב.'}),...packs(HX.cfg.sod,'sod'),
  el('button',{type:'button',text:'ייבוא חבילת סוד מאושרת',onclick:()=>{target='sod';file.click()}}),file)
 if(!dlg.open)dlg.showModal()
}
function mergeMine(o){
 const I=inner();if(!o||typeof o.local!=='object'||typeof o.global!=='object')return alert('הקובץ אינו תקין.')
 if(!confirm('לצרף את הכוונות מהקובץ לכוונות שלך? כוונה שכבר קיימת באותה מילה תוחלף.'))return
 const st=I.store;for(const [k,map] of Object.entries(o.local)){if(typeof map!=='object'||!map)continue;st[k]={...(st[k]||{}),...map}}
 const w=I.world;for(const [k,d] of Object.entries(o.global))if(d&&typeof d==='object')w[k]=d
 if(Array.isArray(o.templates))HX.cfg.templates.push(...o.templates.filter(t=>t&&typeof t.name==='string'&&typeof t.style==='object').slice(0,50))
 try{shelf.heichalMicro=JSON.stringify(st);shelf.heichalWordV1=JSON.stringify(w)}catch{alert('אין מספיק מקום בדפדפן.')}
 HX.save();HX.kav.refresh();alert('הכוונות צורפו.')
}
// קישור שיתוף שנפתח בסידור
async function fromHash(){
 const m=location.hash.match(/^#hxpack=([\w-]+)$/);if(!m)return
 history.replaceState(null,'',location.pathname+location.search)
 try{const p=await readLink(m[1]);const v=validPack(p);if(!v)throw Error();if(confirm('התקבלה חבילת כוונות: "'+v.name+'"'+(v.from?' מאת '+v.from:'')+'. להוסיף אותה ל"כוונות הרב שלי"?'))addPack(v,'rav')}catch{alert('הקישור אינו חבילת כוונות תקינה.')}
}
return {build,libraryDialog,fromHash,validPack}
})()
