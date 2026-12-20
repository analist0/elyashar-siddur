// היכל · נגישות לקורא מסך ואתחול
HX.a11y=(()=>{
// הטקסט מוצג לקורא המסך כטקסט רציף, במקום עשרות כפתורים שכל אחד מוכרז "כפתור"
const live=el('div',{id:'hx-live',class:'hx-sr','aria-live':'polite'}),copy=el('div',{id:'hx-srtext',class:'hx-sr'})
document.body.append(live)
let manual=false,lastCue=''
HX.after.render.push(i=>{
 const a=$id('right').querySelector('article');if(!a)return
 a.setAttribute('aria-hidden','true');for(const w of words)w.tabIndex=-1
 copy.textContent=data[i][1];a.before(copy)
 a.parentNode.setAttribute('aria-label',data[i][0])
})
HX.after.mark.push(n=>{
 if(!$id('hall').hidden)return
 const cue=$id('plainTop').textContent.replace('מקור','').trim()
 if(manual){live.textContent=words[n].textContent+(cue&&cue!==lastCue?'. כוונה: '+cue:'');manual=false}
 else if(cue&&cue!==lastCue&&announceA.checked)live.textContent='כוונה: '+cue
 lastCue=cue
})
// מקשי חצים מזיזים את הסמן במילים כשאין חלון פתוח
addEventListener('keydown',e=>{
 if(!$id('hall').hidden||document.querySelector('dialog[open]')||e.target.closest('input,select,textarea')||!$id('reader').hidden||!$id('lens').hidden)return
 const d={ArrowLeft:1,ArrowRight:-1}[e.key];if(!d)return
 e.preventDefault();siddur.stop();manual=true
 const k=siddur.k+d;if(k>=0&&k<words.length)siddur.pick(siddur.p,k)
})
return {}
})()

// ---- אתחול ----
;(async()=>{
await HX.keep.recover()
HX.cfg.visits=(HX.cfg.visits||0)+1;HX.save()
document.body.classList.add('hx')
HX.studio.build()
HX.fx.depthWatch($id('cue3'))
HX.home.bar()
// חלון העמידה: בחירה לפי התאריך העברי או ידנית
{const auto=el('input',{type:'checkbox',id:'hx-auto'});auto.checked=HX.cfg.autoSeason
 const lab=el('label',{class:'hx-auto'},auto,' לפי התאריך העברי ('+HX.season().label+')')
 $id('mention').closest('label').before(lab)
 const sync=()=>{$id('mention').disabled=$id('petition').disabled=auto.checked}
 auto.onchange=()=>{HX.set('autoSeason',auto.checked);if(auto.checked)HX.prayer.season();sync()};sync()
 $id('amDialog').querySelector('p').textContent='ברירת המחדל לפי התאריך העברי. אפשר לבחור ידנית. אין כאן חזרת הש״ץ או תוספות לימים מיוחדים.'
 $id('startAm').addEventListener('click',()=>{if(HX.cfg.autoSeason)HX.prayer.season();HX.home.leave();HX.mode.apply()},true)}
HX.typo.init();HX.learn.bind();HX.ai?.init()
HX.forms.set(HX.cfg.form)
HX.mode.set(HX.cfg.mode==='create'?'prayer':HX.cfg.mode)
if(HX.cfg.autoSeason)HX.prayer.season()
HX.home.build()
if(location.hash==='#amidah'){history.replaceState(null,'',location.pathname);HX.home.open(78)}
HX.studio.fromHash()
HX.keep.sw();HX.keep.persist()
requestAnimationFrame(()=>setTimeout(()=>HX.home.boot3D(),40))
})()
