// היכל · עוזר הכוונות: פקודות פשוטות מפוענחות בדפדפן בחינם. בינה מלאכותית רק עם סיסמה, דרך השרת.
HX.ai=(()=>{
const COLORS={'לבן':'#fffdf2','אדום':'#ff5a5f','ירוק':'#5ef2a6','זהב':'#ffd27a','צהוב':'#ffe27a','תכלת':'#8fd8ff','כחול':'#6fa8ff','סגול':'#c9a2ff','ורוד':'#ff9ad5','כתום':'#ffad5c'}
const SIZES={'ענק':2.3,'גדול':1.9,'בינוני':1.35,'רגיל':1.35,'קטן':1}
const SEF=['חסד','גבורה','תפארת','נצח','הוד','יסוד','מלכות','חכמה','בינה','דעת','כתר','אהבה','יראה','אמת','רחמים','דין']
const FILL=/^(ב?מילה|הכוונה|כוונה|צבע|בצבע|גודל|בגודל|אפקט|עם|של|ש|על|את|ה|היא|הוא|תהיה|יהיה)$/
const bare=w=>(w||'').replace(/[^א-ת]/g,'')
// "במילה אברהם הכוונה חסד לבן גדול; יצחק גבורה אדום בינוני" → רשימת שינויים
function parseLocal(say,have){
 const edits=[]
 for(const seg of say.split(/[;\n׃.]+|,(?=\s*(?:ב?מילה\s+)?[א-ת]{2,}\s+(?:הכוונה|כוונה)?)/)){
  const ws=seg.replace(/[,״"']/g,' ').split(/\s+/).filter(Boolean).map(bare).filter(Boolean)
  const nameW=ws.find(w=>have.has(w)&&!FILL.test(w))||ws.map(w=>w.replace(/^[בול]/,'')).find(w=>have.has(w)&&!FILL.test(w))
  if(!nameW)continue
  const d={word:nameW},rest=[]
  for(const w of ws){const b=w.replace(/^ו/,'')
   if(b===nameW||w===nameW||b.replace(/^[בול]/,'')===nameW||FILL.test(b))continue
   if(COLORS[b])d.color=COLORS[b];else if(SIZES[b])d.size=SIZES[b]
   else if(/^(איחוד|מאחד|מתאחד|מתאחדים|מתאחדות|לאחד|ייחוד)/.test(b))d.fx='union'
   else rest.push(b)}
  const s=rest.find(w=>SEF.includes(w))||rest.slice(0,2).join(' ')
  if(s)d.short=s
  if(d.short||d.color||d.size||d.fx)edits.push(d)}
 return edits
}
const pwGet=()=>{try{return sessionStorage.hxAiPw||''}catch{return ''}}
const pwSet=v=>{try{if(v)sessionStorage.hxAiPw=v;else sessionStorage.removeItem('hxAiPw')}catch{}}
async function call(body){
 const r=await fetch('/api/ai',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)})
 let j={};try{j=await r.json()}catch{}
 return {status:r.status,...j}
}
function mount({panel,words,apply,reset}){
 panel.replaceChildren()
 const say=el('textarea',{id:'lr-ai-say',placeholder:'למשל: במילה אברהם הכוונה חסד, לבן, גדול. יצחק: גבורה, אדום, בינוני. יעקב: תפארת, ואפקט שחסד וגבורה מתאחדים לתפארת',rows:3,'aria-label':'הוראה לעוזר'})
 const log=el('div',{class:'log',role:'status','aria-live':'polite'})
 const go=el('button',{type:'button',class:'go',text:'בצע'}),undo=el('button',{type:'button',text:'איפוס השינויים בקטע'})
 const lock=el('button',{type:'button',text:pwGet()?'בינה מלאכותית: פעילה':'🔒 בינה מלאכותית (סיסמה)'})
 const pw=el('input',{type:'password',placeholder:'סיסמת העוזר המתקדם',autocomplete:'off','aria-label':'סיסמה'}),pwRow=el('div',{class:'row',hidden:true},pw,el('button',{type:'button',text:'פתיחה',onclick:unlock}))
 const note=el('small',{text:'פקודות פשוטות (מילה, כוונה, צבע, גודל, איחוד) עובדות בלי סיסמה ובלי עלות. משפטים מורכבים דורשים את סיסמת הבינה המלאכותית.'})
 panel.append(say,el('div',{class:'row'},go,undo,lock),pwRow,log,note)
 lock.onclick=()=>{if(pwGet()){pwSet('');lock.textContent='🔒 בינה מלאכותית (סיסמה)';log.textContent='הבינה המלאכותית ננעלה.';return}pwRow.hidden=!pwRow.hidden;if(!pwRow.hidden)pw.focus()}
 async function unlock(){
  const v=pw.value.trim();if(!v)return
  log.textContent='בודק…'
  const r=await call({pw:v,ping:true}).catch(()=>({status:0}))
  if(r.status===200){pwSet(v);pw.value='';pwRow.hidden=true;lock.textContent='בינה מלאכותית: פעילה';log.textContent='נפתח. אפשר לכתוב כל הוראה.'}
  else log.textContent=r.status===401?'סיסמה שגויה.':r.status===429?'יותר מדי ניסיונות. נסו מאוחר יותר.':r.status===503?'העוזר המתקדם עדיין לא הופעל בשרת.':'אין חיבור לשרת.'
 }
 pw.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();unlock()}}
 async function run(){
  const text=say.value.trim();if(!text)return
  const list=words(),have=new Set(list.map(w=>w.b))
  let edits=parseLocal(text,have)
  if(edits.length){const n=apply(edits);log.textContent=n?'בוצע: '+edits.map(e=>`${e.word}${e.short?' · '+e.short:''}${e.fx==='union'?' · איחוד':''}`).join(' | '):'לא נמצאו מילים מתאימות בקטע.';return}
  if(!pwGet()){log.textContent='לא הבנתי כפקודה פשוטה. לשימוש בבינה מלאכותית פתחו אותה עם הסיסמה.';return}
  log.textContent='העוזר חושב…';go.disabled=true
  try{
   const r=await call({pw:pwGet(),text,words:[...have].slice(0,300)})
   if(r.status===401){pwSet('');lock.textContent='🔒 בינה מלאכותית (סיסמה)';log.textContent='הסיסמה לא תקפה. פתחו מחדש.'}
   else if(r.status===429)log.textContent=r.error==='daily'?'הגבלת השימוש היומית הושגה.':'יותר מדי בקשות. נסו שוב בעוד דקה.'
   else if(r.status!==200)log.textContent='העוזר לא זמין כרגע.'
   else{const n=apply(r.edits||[]);log.textContent=n?(r.say||'בוצע.'):(r.say||'לא נמצאו מילים מתאימות בקטע.')}
  }catch{log.textContent='אין חיבור לשרת.'}
  go.disabled=false
 }
 go.onclick=run;say.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run()}}
 undo.onclick=()=>{reset();log.textContent='השינויים בקטע אופסו.'}
}
return {mount,parseLocal,init(){}}
})()
