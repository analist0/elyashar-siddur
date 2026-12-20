// היכל · צורות הקריאה (שלב 1.3)
HX.forms=(()=>{
const LIST=[
 {id:'book',name:'ספר אמיתי',desc:'דפים תלת־ממדיים ודפדוף'},
 {id:'classic',name:'סידור קלאסי',desc:'עמוד נקי ומנוקד'},
 {id:'scroll',name:'מגילת קלף',desc:'גלילה רציפה, בלי עמודים'},
 {id:'focus',name:'קריאה ממוקדת',desc:'השורה הנוכחית במרכז'},
 {id:'light',name:'אותיות אור',desc:'רקע כהה ואותיות מוארות'},
 {id:'hitbod',name:'התבודדות',desc:'מילה אחר מילה'},
 {id:'kabbalah',name:'סידור מקובלים',desc:'שכבות כוונות ושמות'},
 {id:'learn',name:'ללמוד לכוון',desc:'מילה אחר מילה, עם כרטיס פירוש'},
 {id:'access',name:'נגישות',desc:'אותיות גדולות וניגודיות מותאמת'}
]
let current=null
const has3D=()=>!window.hxFlat3D&&!$id('read3').hidden&&typeof window.enterPages==='function'
// ---- נגישות: מפעיל יחד את ההגדרות הקיימות ומכבה תנועה, ומחזיר אותן ביציאה ----
const ACCESS={fontA:'36',fontB:'25',bigSpace:true,contrastA:true,largeBtns:true,quietA:true}
function accessOn(on){
 if(on){if(!shelf.heichalAccessSnap)try{shelf.heichalAccessSnap=JSON.stringify(Object.fromEntries(Object.keys(ACCESS).map(id=>{const x=$id(id);return [id,x.type==='checkbox'?x.checked:x.value]})))}catch{}
  for(const [id,v] of Object.entries(ACCESS)){const x=$id(id);if(x.type==='checkbox')x.checked=v;else x.value=v;x.dispatchEvent(new Event('change'))}}
 else if(shelf.heichalAccessSnap){let o={};try{o=JSON.parse(shelf.heichalAccessSnap)}catch{}
  for(const [id,v] of Object.entries(o)){const x=$id(id);if(!x)continue;if(x.type==='checkbox')x.checked=v;else x.value=v;x.dispatchEvent(new Event('change'))}
  localStorage.removeItem((currentProfile==='main'?'':currentProfile+'.')+'heichalAccessSnap')}
}
function set(id,{open=false}={}){
 const prev=current;current=id
 if(prev==='access'&&id!=='access')accessOn(false)
 if(id==='access'&&prev!=='access')accessOn(true)
 for(const f of LIST)document.body.classList.toggle('hx-f-'+f.id,f.id===id)
 HX.set('form',id)
 if(prev==='hitbod'&&id!=='hitbod')HX.hit.hide()
 if(open)openView()
 flow()
 HX.kav?.refresh()
}
// פותח את התצוגה המתאימה לתבנית אחרי שהמיקום נבחר
function openView(){
 const id=current
 if(!$id('lens').hidden)$id('exitL').click()
 if(id==='book'){if(has3D()){window.enterPages();return}}
 else if(!$id('reader').hidden)$id('flat3').click()
 if(id==='learn'){HX.learn.open(siddur.p,siddur.k);return}
 if(id==='focus'){inner()?.enter(siddur.p,siddur.k);return}
 if(id==='hitbod'){HX.hit.show();return}
 if(id==='scroll')flow()
}
// ---- מגילת קלף: הקטעים הבאים ממשיכים ברצף מתחת לקטע הנוכחי ----
function flow(){
 let box=$id('hx-flow')
 if(current!=='scroll'){box?.remove();return}
 if(!box){box=el('div',{id:'hx-flow'});$id('right').querySelector('article').after(box)}
 box.replaceChildren()
 for(let i=siddur.p+1;i<Math.min(data.length,siddur.p+3);i++){
  const sec=el('section',{class:'hx-next','data-i':i},el('h3',{text:data[i][0]}))
  const t=el('p');data[i][1].trim().split(/\s+/).forEach((w,j)=>{t.append(el('span',{'data-j':j,text:HX.kav.nameShow(w)}),' ')})
  sec.append(t);box.append(sec)
 }
 box.onclick=e=>{const s=e.target.closest('[data-j]'),sec=e.target.closest('.hx-next');if(!s||!sec)return;advance(+sec.dataset.i,+s.dataset.j,sec)}
}
function advance(i,j,sec){
 const before=sec.querySelector('h3').getBoundingClientRect().top
 siddur.pick(i,j)
 const after=$id('titleText').getBoundingClientRect().top
 window.scrollBy(0,after-before)
}
let scrollT=0
addEventListener('scroll',()=>{
 if(current!=='scroll'||siddur.running||!$id('hall').hidden)return
 clearTimeout(scrollT);scrollT=setTimeout(()=>{const sec=document.querySelector('#hx-flow .hx-next');if(sec&&sec.getBoundingClientRect().top<innerHeight*.3)advance(+sec.dataset.i,0,sec)},140)
},{passive:true})
window.hxFlowAll=()=>current==='scroll'&&siddur.p<data.length-1
HX.after.render.push(()=>{if(current==='scroll')flow()})
// ---- תצוגה מקדימה חיה של אותו קטע ("מודה אני") בכל כרטיס ----
function preview(f){
 const text=(data[1]?.[1]||'מוֹדֶה אֲנִי לְפָנֶיךָ').split(/\s+/).slice(0,7),box=el('div',{class:'hx-pv hx-pv-'+f.id,'aria-hidden':'true'})
 if(f.id==='hitbod'){const w=el('b',{text:text[0]});box.append(w);let n=0;box._tick=setInterval(()=>{if(!box.isConnected)return clearInterval(box._tick);w.textContent=text[++n%text.length]},900)}
 else if(f.id==='focus'){box.append(el('i',{text:text.slice(0,2).join(' ')}),el('b',{text:text.slice(2,5).join(' ')}),el('i',{text:text.slice(5).join(' ')}))}
 else if(f.id==='book'){box.append(el('div',{class:'pg l',text:text.slice(4).join(' ')}),el('div',{class:'pg r',text:text.slice(0,4).join(' ')}))}
 else if(f.id==='kabbalah'){box.append(el('small',{text:'חסד · גבורה · תפארת'}),el('p',{text:text.join(' ')}))}
 else box.append(el('p',{text:text.join(' ')}))
 return box
}
function cards(container){
 container.replaceChildren(...LIST.map(f=>{
  const b=el('button',{class:'hx-form'+(f.id===current?' on':''),type:'button','aria-pressed':String(f.id===current)},preview(f),el('strong',{text:f.name}),el('span',{text:f.desc+(f.id==='book'&&!has3D()?' · במכשיר הזה: דפדוף שטוח':'')}))
  b.onclick=()=>{set(f.id);cards(container)}
  return b}))
}
return {LIST,set,openView,cards,has3D,get current(){return current},flow}
})()

// ---- התבודדות: מילה אחר מילה, קצב לפי מהירות הקריאה, עצירה בנגיעה ----
HX.hit=(()=>{
let box,home,parked=false
function build(){
 box=el('div',{id:'hx-hit',hidden:true,role:'region','aria-label':'התבודדות, מילה אחר מילה'},
  el('div',{id:'hx-hit-cue'}),
  el('div',{id:'hx-hit-prev','aria-hidden':'true'}),el('div',{id:'hx-hit-word'}),el('div',{id:'hx-hit-next','aria-hidden':'true'}),
  el('p',{id:'hx-hit-hint',text:'נגיעה עוצרת וממשיכה'}),
  el('nav',{class:'hx-hit-nav'},el('button',{type:'button',text:'›',onclick:e=>{e.stopPropagation();siddur.stop();siddur.pick(siddur.p,Math.max(0,siddur.k-1))},'aria-label':'המילה הקודמת'}),el('button',{type:'button',id:'hx-hit-play',text:'▶',onclick:e=>{e.stopPropagation();siddur.toggle()},'aria-label':'קריאה או השהיה'}),el('button',{type:'button',text:'‹',onclick:e=>{e.stopPropagation();siddur.stop();siddur.pick(siddur.p,Math.min(words.length-1,siddur.k+1))},'aria-label':'המילה הבאה'}),el('button',{type:'button',text:'סידור קלאסי',onclick:e=>{e.stopPropagation();HX.forms.set('classic')}})))
 box.onclick=()=>siddur.toggle()
 document.body.append(box)
}
function show(){if(!box)build();box.hidden=false;document.body.classList.add('hx-hit-on');const t=$id('plainTop');if(!parked){home=[t.parentNode,t.nextSibling];$id('hx-hit-cue').append(t);parked=true};sync();HX.kav.refresh()}
function hide(){if(!box)return;box.hidden=true;document.body.classList.remove('hx-hit-on');if(parked){home[0].insertBefore($id('plainTop'),home[1]);parked=false};siddur.stop()}
function sync(){
 if(!box||box.hidden||!words)return
 const k=siddur.k,s=j=>words[j]?HX.kav.nameShow(words[j].textContent):''
 $id('hx-hit-word').textContent=s(k);$id('hx-hit-prev').textContent=s(k-1);$id('hx-hit-next').textContent=s(k+1)
 $id('hx-hit-play').textContent=siddur.running?'Ⅱ':'▶'
 if(!HX.reduced())$id('hx-hit-word').animate([{opacity:.25,transform:'scale(.96)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'})
}
HX.after.mark.push(()=>sync())
return {show,hide,sync}
})()
