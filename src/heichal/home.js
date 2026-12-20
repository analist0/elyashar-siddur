// היכל · מסך פתיחה, תוכן עניינים ושלושת המצבים (שלב 1.1)
HX.home=(()=>{
const hall=$id('hall')
let booted=false
// ---- מסך הפתיחה: ארבע פעולות בלבד ----
function build(){
 const last=HX.cfg.last,lastName=last&&data[last.p]?data[last.p][0]:''
 const second=HX.cfg.visits>1&&last
 const cont=el('button',{id:'hx-continue',class:'hx-act'+(second?' hx-primary':''),type:'button',disabled:!last},el('b',{text:'המשך מהמקום האחרון'}),el('small',{id:'hx-continue-name',text:lastName?lastName+(last.k?' · מילה '+(last.k+1):''):'עוד לא התחלת להתפלל'}))
 const start=el('button',{id:'hx-start',class:'hx-act'+(second?'':' hx-primary'),type:'button'},el('b',{text:'התחלת תפילה'}),el('small',{text:'תוכן עניינים'}))
 const mine=el('button',{id:'hx-mine',class:'hx-act',type:'button'},el('b',{text:'הסידור שלי'}),el('small',{text:'כריכה, צורת קריאה וכוונות'}))
 const studio=el('button',{id:'hx-studio',class:'hx-act',type:'button'},el('b',{text:'סטודיו לכוונות'}),el('small',{text:'יצירה ועיצוב'}))
 const acts=el('div',{class:'hx-acts'},...(second?[cont,start]:[start,cont]),mine,studio)
 const wrap=el('div',{class:'hx-home'},el('h1',{class:'hx-brand'},el('span',{text:'סידור'}),' כוונות אלישר'),el('p',{class:'hx-today',id:'hx-today'}),acts)
 hall.append(wrap)
 const sheen=el('div',{class:'hx-sheen','aria-hidden':'true'});$id('stage').append(sheen)
 start.onclick=()=>toc()
 cont.onclick=()=>{const l=HX.cfg.last;if(l)open(l.p,l.k)}
 mine.onclick=()=>HX.my.open()
 studio.onclick=()=>{leave();HX.mode.set('create');siddur.pick(HX.cfg.last?.p??1,HX.cfg.last?.k??0)}
 const s=HX.season();$id('hx-today').textContent=s.dateLabel+' · '+s.label
}
// הספר התלת־ממדי נטען אחרי שהכפתורים כבר עובדים
function boot3D(){
 if(booted)return;booted=true
 const low=(navigator.deviceMemory&&navigator.deviceMemory<=2)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2)||HX.reduced()||(HX.cfg.fps&&HX.cfg.fps<24)
 window.hxFlat3D=!!low
 try{window.hxBoot3D?.()}catch(e){console.warn(e)}
 if(hall.hidden)document.body.style.overflow=''
 if(!window.hxMats)document.body.classList.add('hx-flat3d')
 HX.covers.loadPersonal().then(()=>HX.covers.apply())
 if(!HX.cfg.fps&&!HX.reduced())HX.fx.measure()
}
// כריכה שטוחה (בלי תלת־ממד): אותה כריכה, עם ריחוף ב-CSS ובלי הודעה
function flatCover(canvas){
 if(window.hxMats)return
 let c=$id('stage').querySelector('canvas');if(!c)return
 const x=c.getContext('2d');if(!x)return
 c.width=canvas.width;c.height=canvas.height;x.drawImage(canvas,0,0)
}
function leave(){
 if(hall.hidden)return
 hall.hidden=true;document.body.style.overflow='';window.scrollTo(0,0)
 document.body.classList.add('hx-reading');HX.mode.apply()
}
function show(){
 siddur.stop()
 for(const d of document.querySelectorAll('dialog[open]'))d.close()
 if(!$id('lens').hidden)$id('exitL').click()
 if(!$id('reader').hidden)$id('flat3').click()
 HX.hit.hide()
 inner()?.clear()
 hall.hidden=false;document.body.style.overflow='hidden';document.body.classList.remove('hx-reading','hx-calm')
 HX.prayer.release()
 const l=HX.cfg.last;$id('hx-continue').disabled=!l;$id('hx-continue-name').textContent=l&&data[l.p]?data[l.p][0]+(l.k?' · מילה '+(l.k+1):''):'עוד לא התחלת להתפלל'
 window.dispatchEvent(new Event('resize'))
}
// פתיחת תפילה: מקום, צורת קריאה, מצב תפילה
function open(i,j=0){
 leave()
 if(i>=78&&i<=98&&HX.cfg.autoSeason)HX.prayer.season()
 HX.fireNext=true
 if(siddur.p===i){render(i)}
 siddur.pick(i,j)
 HX.mode.set(HX.cfg.mode==='create'?'prayer':HX.cfg.mode)
 HX.forms.openView()
}
// ---- תוכן עניינים מקובץ ----
function toc(){
 const dlg=$id('hx-toc'),list=$id('hx-toc-list'),q=$id('hx-toc-q')
 const short=$id('hx-toc-short');short.replaceChildren(
  el('button',{type:'button',text:'ישר לעמידה',onclick:()=>{dlg.close();open(78)}}),
  el('button',{type:'button',text:'ללמוד לכוון · ברכת אבות',onclick:()=>{dlg.close();leave();HX.learn.open(78,0)}}),
  el('button',{type:'button',text:'מודה אני',onclick:()=>{dlg.close();open(1)}}),
  el('button',{type:'button',text:'שלושת האבות',onclick:()=>{dlg.close();open(78,Math.max(0,data[78][1].split(/\s+/).findIndex(w=>bareHX(w)==='אברהם')))}}))
 const draw=()=>{
  const norm=t=>t.replace(/[֑-ׇ״׳.,:]/g,'').replace(/\s+/g,' ')
  const term=norm(q.value.trim());list.replaceChildren()
  const groups=new Map()
  data.forEach(([title,t],i)=>{const g=groupName(i);if(term&&!norm(g+' '+title+' '+t).includes(term))return;(groups.get(g)||groups.set(g,[]).get(g)).push([i,title])})
  for(const [g,items] of groups){
   const det=el('details',{open:!!term||(HX.cfg.last&&groupName(HX.cfg.last.p)===g)},el('summary',{},el('span',{text:g}),el('small',{text:String(items.length)})))
   for(const [i,title] of items)det.append(el('button',{type:'button',class:i===HX.cfg.last?.p?'here':'',text:title,onclick:()=>{dlg.close();open(i)}}))
   list.append(det)
  }
  if(!list.children.length)list.append(el('p',{text:'לא נמצאו קטעים'}))
 }
 q.value='';q.oninput=draw;draw();dlg.showModal()
}
// ---- סרגל עליון ומתג המצבים ----
function bar(){
 const b=el('div',{id:'hx-bar',role:'toolbar','aria-label':'ניווט'},
  el('button',{type:'button',class:'hx-ico',title:'מסך הפתיחה','aria-label':'מסך הפתיחה',text:'⌂',onclick:show}),
  el('button',{type:'button',class:'hx-ico',title:'תוכן עניינים','aria-label':'תוכן עניינים',text:'☰',onclick:toc}),
  el('div',{class:'hx-modes',role:'radiogroup','aria-label':'מצב'},...[['prayer','תפילה'],['study','לימוד'],['create','יצירה']].map(([id,n])=>el('button',{type:'button',role:'radio','data-mode':id,text:n,onclick:()=>HX.mode.set(id)}))),
  el('button',{type:'button',class:'hx-ico',title:'הסידור שלי','aria-label':'הסידור שלי',text:'⚙',onclick:()=>HX.my.open()}))
 document.body.append(b)
 // רמות הכוונה במצב לימוד, וכלי יצירה במצב יצירה
 const lv=el('div',{id:'hx-lv',role:'group','aria-label':'רמת הכוונות'})
 const tools=el('div',{id:'hx-create'},el('span',{text:'לחיצה ארוכה על מילה פותחת את הסטודיו'}),
  el('button',{type:'button',text:'✧ סטודיו',onclick:()=>inner().flatOpen()}),el('button',{type:'button',text:'✎ עריכת הקטע',onclick:()=>$id('edit').click()}),el('button',{type:'button',text:'＋ קטע',onclick:()=>$id('add').click()}),el('button',{type:'button',text:'ספריות',onclick:()=>HX.studio.libraryDialog()}))
 const season=el('p',{id:'hx-season','aria-live':'polite'})
 const art=$id('right').querySelector('article');art.before(season,lv,tools)
 HX.home.levelChips()
}
function levelChips(){
 const lv=$id('hx-lv');if(!lv)return
 lv.replaceChildren(...HX.levels.map(([id,n,desc])=>{const on=HX.cfg.levels.includes(id)
  return el('button',{type:'button','aria-pressed':String(on),title:desc,text:n,onclick:()=>{let l=HX.cfg.levels.filter(x=>x!=='none');if(id==='none')l=on?['lev']:['none'];else l=on?l.filter(x=>x!==id):[...l,id];HX.set('levels',l.length?l:['none']);levelChips();HX.kav.refresh()}})}))
}
HX.after.render.push(i=>{
 const s=$id('hx-season');if(!s)return
 if(i>=78&&i<=98){const se=HX.season();s.hidden=false;s.textContent=(HX.cfg.autoSeason?se.label+' · לפי '+se.dateLabel:'בחירה ידנית: '+(+mention.value?'משיב הרוח':'מוריד הטל')+' • '+(+petition.value?'ברך עלינו':'ברכנו'))+(se.notes.length?' · '+se.notes.join(' '):'')}
 else s.hidden=true
 // כותרות כפולות ברשימה הנגללת מקבלות את שם הקבוצה
 const seen={};for(const o of $id('pages').options)seen[o.text]=(seen[o.text]||0)+1
 for(const o of $id('pages').options)if(seen[o.text]>1)o.text+=' · '+groupName(+o.value)
 if(HX.fireNext){HX.fireNext=false;requestAnimationFrame(()=>HX.fx.fire($id('titleText'),data[i][0]))}
})
// שמירת המקום האחרון לפי מילה
let saveT=0
HX.after.mark.push(n=>{if(!$id('hall').hidden)return;clearTimeout(saveT);saveT=setTimeout(()=>{HX.cfg.last={p:siddur.p,k:siddur.k,t:Date.now()};HX.save()},400)})
return {build,boot3D,flatCover,leave,show,open,toc,bar,levelChips}
})()

// ---- שלושת המצבים: תפילה, לימוד, יצירה ----
HX.mode=(()=>{
let cur='prayer'
function set(m){cur=m;if(m!=='create')HX.set('mode',m);apply()}
function apply(){
 const b=document.body
 for(const m of ['prayer','study','create'])b.classList.toggle('hx-m-'+m,cur===m)
 for(const x of document.querySelectorAll('#hx-bar [data-mode]'))x.setAttribute('aria-checked',String(x.dataset.mode===cur))
 if(cur==='create')siddur.stop()
 HX.prayer.arm()
 HX.kav?.refresh()
}
return {set,apply,get current(){return cur}}
})()
// הקריאה לא מחכה לאנימציה במצב תפילה; במצב לימוד היא ממתינה כמו היום
{const hold0=window.flatHold;window.hxNoWait=()=>HX.mode.current==='prayer'?!HX.cfg.waitPrayer:!HX.cfg.waitStudy;window.flatHold=()=>window.hxNoWait()?0:(hold0?.()||0)}
