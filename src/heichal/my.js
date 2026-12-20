// היכל · "הסידור שלי": כריכה, צורת קריאה, כוונות, תפילה, נגישות וגיבוי
HX.my=(()=>{
let dlg
const row=(label,ctrl,hint)=>el('label',{class:'hx-row'},el('span',{text:label}),ctrl,hint?el('small',{text:hint}):null)
const sel=(opts,val,on)=>{const s=el('select');for(const [v,n] of opts)s.add(new Option(n,v));s.value=String(val);s.onchange=()=>on(s.value);return s}
const chk=(val,on)=>{const c=el('input',{type:'checkbox'});c.checked=!!val;c.onchange=()=>on(c.checked);return c}
function section(id,title,...kids){return el('section',{class:'hx-sec',id:'hx-sec-'+id},el('h2',{text:title}),...kids)}
// ---- גלריית כריכות: רק הכריכה שבמרכז בתלת־ממד, השכנות כתמונות ----
function gallery(){
 const strip=el('div',{class:'hx-gal',role:'listbox','aria-label':'כריכות'})
 const items=HX.covers.LIST.map(d=>{const card=el('button',{type:'button',class:'hx-cov','data-id':d.id,role:'option','aria-selected':String(HX.cfg.cover===d.id)},el('div',{class:'hx-book'},el('div',{class:'hx-face'}),el('div',{class:'hx-spine'})),el('strong',{text:d.name}),el('small',{text:d.desc}))
  card.onclick=()=>{if(d.personal&&!shelf.heichalCoverImg){upload.click();return}choose(d.id);card.scrollIntoView({inline:'center',block:'nearest',behavior:HX.reduced()?'auto':'smooth'})}
  return card})
 strip.append(...items)
 const paintAll=()=>items.forEach(c=>{const face=c.querySelector('.hx-face');face.replaceChildren(HX.covers.thumb(c.dataset.id,260))})
 const io=new IntersectionObserver(es=>{for(const e of es)e.target.classList.toggle('hx-center',e.intersectionRatio>.75)},{root:strip,threshold:[0,.75,1]})
 items.forEach(c=>io.observe(c))
 const upload=el('input',{type:'file',accept:'image/*',hidden:true})
 upload.onchange=async()=>{const f=upload.files[0];if(!f)return;try{await HX.covers.cropUpload(f);choose('mine');paintAll()}catch(e){alert(e.message==='quota'?'אין מספיק מקום בדפדפן לתמונה. נסו תמונה קטנה יותר.':'לא ניתן לקרוא את התמונה.')}}
 const e1=el('input',{maxlength:24,placeholder:'שם המתפלל, הקדשה או פסוק',value:HX.cfg.engrave[0]||''}),e2=el('input',{maxlength:24,placeholder:'שורה שנייה, למשל ״לעילוי נשמת״',value:HX.cfg.engrave[1]||''})
 let t=0;for(const x of [e1,e2])x.oninput=()=>{HX.cfg.engrave=[e1.value,e2.value];clearTimeout(t);t=setTimeout(()=>{HX.save();const c=items.find(c=>c.dataset.id===HX.cfg.cover);c?.querySelector('.hx-face').replaceChildren(HX.covers.thumb(HX.cfg.cover,260));HX.covers.apply()},150)}
 function choose(id){HX.set('cover',id);items.forEach(c=>c.setAttribute('aria-selected',String(c.dataset.id===id)));HX.covers.apply()}
 requestAnimationFrame(()=>{paintAll();items.find(c=>c.dataset.id===HX.cfg.cover)?.scrollIntoView({inline:'center',block:'nearest'})})
 return [strip,el('div',{class:'hx-engrave'},el('h3',{text:'הטבעה על הכריכה'}),e1,e2,el('small',{text:'עד שתי שורות של 24 תווים. נשמר כטקסט, ואפשר לערוך בכל רגע.'})),el('button',{type:'button',class:'hx-link',text:'העלאת תמונה לכריכה אישית',onclick:()=>upload.click()}),upload]
}
function kavanot(){
 const lv=el('div',{class:'hx-levels'},...HX.levels.map(([id,n,desc])=>{const c=el('input',{type:'checkbox'});c.checked=HX.cfg.levels.includes(id)
  c.onchange=()=>{let l=HX.cfg.levels.filter(x=>x!=='none'&&x!==id);if(c.checked)l=id==='none'?['none']:[...l,id];HX.set('levels',l.length?l:['none']);dlg.querySelectorAll('.hx-levels input').forEach((x,i)=>x.checked=HX.cfg.levels.includes(HX.levels[i][0]));HX.home.levelChips();HX.kav.refresh()}
  return el('label',{class:'hx-chk'},c,el('b',{text:n}),el('small',{text:desc}))}))
 const sodNote=el('p',{class:'hx-note',text:HX.cfg.sod.some(x=>x.approvedBy)?'':'עדיין אין כוונות ברמת סוד. הן ייכנסו רק ממקורות מאומתים ואחרי אישור רב.'})
 const places=el('div',{class:'hx-places',role:'radiogroup'},...HX.kav.PLACES.map(([id,n,desc])=>{const r=el('input',{type:'radio',name:'hx-place',value:id});r.checked=HX.cfg.place===id;r.onchange=()=>{HX.set('place',id);HX.kav.refresh()}
  return el('label',{class:'hx-place hx-pl-demo-'+id},r,el('i',{'aria-hidden':'true'}),el('b',{text:n}),el('small',{text:desc}))}))
 const colors=el('div',{class:'hx-avot'},...['אברהם · חסד','יצחק · גבורה','יעקב · תפארת'].map((n,i)=>{const c=el('input',{type:'color',value:HX.cfg.avot[i]});c.oninput=()=>{HX.cfg.avot[i]=c.value;HX.save()};return el('label',{},c,el('span',{text:n}))}),el('button',{type:'button',text:'ברירת מחדל',onclick:()=>{HX.set('avot',['#fffefa','#ff9398','#88efb6']);open('kav')}}))
 return [el('h3',{text:'רמות הכוונה'}),lv,sodNote,el('h3',{text:'מיקום הכוונה'}),places,
  row('הכוונה מופיעה לפני המילה',sel([[0,'כשמגיעים למילה'],[1,'מילה אחת לפני'],[2,'שתי מילים לפני (כ-1.5 שניות)'],[3,'שלוש מילים לפני']],HX.cfg.lead,v=>HX.set('lead',+v))),
  row('הכוונה נעלמת',sel([[0,'מיד אחרי המילה'],[1,'מילה אחת אחרי'],[2,'שתי מילים אחרי']],HX.cfg.trail,v=>HX.set('trail',+v))),
  row('רמת האנימציה',sel([['auto','אוטומטית לפי המכשיר'],['full','מלאה · חלקיקים ותאורה'],['light','קלה · תנועה בלי חלקיקים'],['quiet','שקטה · מעבר עדין בלבד']],HX.cfg.tier,v=>HX.set('tier',v)),'הפחתת תנועה במכשיר בוחרת תמיד ברמה השקטה'),
  row('אפקט ברירת מחדל לכוונה',sel(Object.entries(HX.fx.DEFS).filter(([k])=>['soul','magnet','none'].includes(k)).map(([k,d])=>[k,d.name]),HX.cfg.fxDefault,v=>HX.set('fxDefault',v))),
  el('h3',{text:'צבעי שלושת האבות'}),el('p',{class:'hx-note',text:'השיוך של צבעים לספירות שונה בין מקורות. זו תבנית שאפשר לשנות, לא קביעה תורנית.'}),colors]
}
function prayerSec(){
 const s=HX.season()
 return [el('p',{class:'hx-note',text:'היום '+s.dateLabel+': '+s.label+(s.notes.length?' · '+s.notes.join(' '):'')}),
  row('נוסח העמידה לפי התאריך העברי',chk(HX.cfg.autoSeason,v=>HX.set('autoSeason',v)),'הבחירה הידנית נשארת בחלון העמידה'),
  row('אני בחוץ לארץ',chk(HX.cfg.diaspora,v=>HX.set('diaspora',v)),'משנה את תחילת ״ברך עלינו״ ואת ימי החג'),
  row('כתיבת השם',sel([['short','ה׳'],['full','שם הוי״ה המלא']],HX.cfg.name,v=>{HX.set('name',v);HX.kav.names()}),'ברירת המחדל ה׳, עד להכרעת רב'),
  row('המסך לא נכבה בזמן התפילה',chk(HX.cfg.wake,v=>HX.set('wake',v))),
  row('הפקדים נעלמים במצב תפילה אחרי',sel([[3,'3 שניות'],[5,'5 שניות'],[10,'10 שניות'],[9999,'לא נעלמים']],HX.cfg.calm,v=>HX.set('calm',+v))),
  row('במצב תפילה הקריאה ממתינה לאנימציה',chk(HX.cfg.waitPrayer,v=>HX.set('waitPrayer',v))),
  row('במצב לימוד הקריאה ממתינה לאנימציה',chk(HX.cfg.waitStudy,v=>HX.set('waitStudy',v)))]
}
function viewSec(){
 return [el('div',{class:'hx-btns'},
  el('button',{type:'button',text:'גודל כתב, ניגודיות והפחתת תנועה',onclick:()=>{dlg.close();accessD.showModal()}}),
  el('button',{type:'button',text:'חדות הדפים (HD או 4K) וייצוא PNG',onclick:()=>{dlg.close();qualityBox.showModal()}}),
  el('button',{type:'button',text:'מקרא צבעים ומקורות לעמידה',onclick:()=>{dlg.close();optionsA();$id('learn18')&&($id('learn18').open=true)}}))]
}
function keepSec(){
 return [el('div',{class:'hx-btns'},
  el('button',{type:'button',text:'הסידורים שלי (פרופילים)',onclick:()=>{dlg.close();profileDialog()}}),
  el('button',{type:'button',text:'הורדת גיבוי של הפרופיל',onclick:()=>$id('backupOne').click()}),
  el('button',{type:'button',text:'שחזור מגיבוי',onclick:()=>{dlg.close();profileDialog();$id('restoreOne').click()}}),
  el('button',{type:'button',text:'ספריות כוונות: ייבוא, ייצוא ושיתוף',onclick:()=>{dlg.close();HX.studio.libraryDialog()}}),
  el('button',{type:'button',id:'hx-install',hidden:!HX.keep.canInstall(),text:'התקנה למסך הבית',onclick:()=>HX.keep.install()}),
  el('button',{type:'button',text:HX.cfg.lock?'נעילת כוונות אישיות: פעילה':'נעילת כוונות אישיות בזיהוי ביומטרי',onclick:()=>{dlg.close();HX.keep.lockDialog()}}),
  el('button',{type:'button',text:'סנכרון בין מכשירים',onclick:()=>{dlg.close();HX.keep.syncDialog()}})),
  el('p',{class:'hx-note',id:'hx-keep-state',text:HX.keep.state()})]
}
function typeSec(){
 const T=HX.typo,sample=el('div',{class:'hx-sample',text:'אֱלֹהֵי אַבְרָהָם, אֱלֹהֵי יִצְחָק, וֵאלֹהֵי יַעֲקֹב'})
 const range=(min,max,step,val,on)=>{const r=el('input',{type:'range',min,max,step,value:val});r.oninput=()=>on(+r.value);return r}
 const curSize=+($id('fontA').value)||0,curInt=+($id('fontB').value)||18
 const sizeOut=el('small',{text:curSize?curSize+'px':'לפי המסך'}),intOut=el('small',{text:curInt+'px'}),lrOut=el('small',{text:Math.round((HX.cfg.lrz||1)*100)+'%'})
 const size=range(20,56,2,curSize||30,v=>{T.setSel('fontA',v);sizeOut.textContent=v+'px'})
 const reset=el('button',{type:'button',class:'hx-link',text:'גודל לפי המסך',onclick:()=>{T.setSel('fontA','0');sizeOut.textContent='לפי המסך'}})
 return [el('p',{class:'hx-note',text:'הגופנים כלולים באתר ועובדים גם בלי רשת, ומציגים ניקוד. הבחירה חלה על הנוסח, ועל קורא ״ללמוד לכוון״.'}),sample,
  row('גופן',sel(T.FONTS.map(f=>[f.id,f.name]),HX.cfg.font||'',v=>{HX.set('font',v);T.apply()})),
  row('גודל כתב התפילה',el('span',{class:'hx-inl'},size,sizeOut)),reset,
  row('גודל כתב הכוונה',el('span',{class:'hx-inl'},range(18,40,1,curInt,v=>{T.setSel('fontB',v);intOut.textContent=v+'px'}),intOut)),
  row('מרווח שורות',sel(T.LH,HX.cfg.lh||'',v=>{HX.set('lh',v);T.apply()})),
  row('גודל כתב בקורא ״ללמוד לכוון״',el('span',{class:'hx-inl'},range(70,180,10,Math.round((HX.cfg.lrz||1)*100),v=>{HX.set('lrz',v/100);lrOut.textContent=v+'%'}),lrOut))]
}
function open(focus){
 dlg=$id('hx-my');const body=$id('hx-my-body')
 const forms=el('div',{class:'hx-forms'});HX.forms.cards(forms)
 body.replaceChildren(
  section('cover','כריכה',...gallery()),
  section('form','צורת קריאה',el('p',{class:'hx-note',text:'תבנית היא רק נקודת התחלה. גודל כתב, מרווח וניגודיות ששיניתם נשמרים גם כשמחליפים תבנית.'}),forms),
  section('type','כתב וגופנים',...typeSec()),
  section('kav','כוונות',...kavanot()),
  section('prayer','תפילה',...prayerSec()),
  section('view','תצוגה ונגישות',...viewSec()),
  section('keep','פרופילים, גיבוי ושיתוף',...keepSec()))
 if(!dlg.open)dlg.showModal()
 if(focus)$id('hx-sec-'+focus)?.scrollIntoView({block:'start'})
 else body.scrollTop=0
}
return {open}
})()
