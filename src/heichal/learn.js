// היכל · ללמוד לכוון: קורא מילה אחר מילה עם סמן, כוונה פורחת וכרטיס לימוד
HX.learn=(()=>{
const bare=w=>w.replace(/[^\u05D0-\u05EA]/g,'')
const PRELUDE='אֲדֹנָי שְׂפָתַי תִּפְתָּח וּפִי יַגִּיד תְּהִלָּתֶֽךָ׃'
const clean=(s,n=60)=>String(s??'').replace(/[<>&"'`\\]/g,'').trim().slice(0,n)
const C={pshat:'#cfe6ff',kav:'#ffd27a',chesed:'#fffdf2',gevura:'#ff5a5f',tiferet:'#5ef2a6'}
const LV={pshat:'פשט',kav:'כוונה',remez:'רמז · ע״פ הקבלה'}
const KAV=[
 {m:'אדני',short:'פתח לי את השפתיים',lv:'pshat',p:'ריבונו של עולם, אתה תפתח את שפתיי, ופי יספר את שבחך.',k:'לפני שמתחילים: הדיבור לא בא מכוחי. אני מבקש שיבוא ממנו.',src:'תהלים נא יז · ברכות ד ע״ב'},
 {m:'ברוך',n:1,short:'מקור כל ברכה',lv:'pshat',cue:'כורעים בברכיים',ico:'⤓',p:'אתה המקור שממנו נמשכת כל ברכה.',k:'כורעים בברכיים. הגוף מתכופף לפני מי שכל הטוב יוצא ממנו.',src:'שו״ע או״ח קיג'},
 {m:'אתה',n:1,short:'פנים אל פנים',lv:'pshat',cue:'משתחווים',ico:'⤵',p:'מדברים אליו בגוף שני, ישירות.',k:'שוחים. כמו מי שעומד קרוב לפני המלך.',src:'שו״ע או״ח קיג'},
 {m:'ה',n:1,short:'אדון הכל · היה הווה ויהיה',lv:'kav',cue:'זוקפים',ico:'⤒',p:'השם נקרא ״אדני״: אדון הכל.',k:'זוקפים לפני השם. ובכתיבתו: היה, הווה ויהיה.',src:'שו״ע או״ח ה · קיג'},
 {m:'אלהינו',short:'בעל כל הכוחות',lv:'kav',p:'אלוקינו: האלוקים שלנו, בקשר אישי.',k:'תקיף, בעל היכולת ובעל הכוחות כולם.',src:'שו״ע או״ח ה'},
 {m:'אבותינו',short:'שרשרת הדורות',lv:'pshat',p:'וגם האלוקים של אבותינו.',k:'אני ממשיך קשר שהתחיל לפניי. לא מתחיל מאפס.'},
 {m:'אברהם',n:1,short:'חסד',lv:'remez',color:C.chesed,size:1.75,hold:1.1,p:'האל שאברהם גילה לעולם.',k:'אברהם הוא מידת החסד: נתינה, הכנסת אורחים, אהבה.',src:'בראשית רבה מז ו: ״האבות הן הן המרכבה״'},
 {m:'יצחק',short:'גבורה',lv:'remez',color:C.gevura,size:1.35,hold:1.1,p:'האל שיצחק עבד ביראה.',k:'יצחק הוא מידת הגבורה: יראה, גבול, מסירות נפש בעקדה.',src:'בראשית רבה מז ו'},
 {m:'יעקב',short:'תפארת',lv:'remez',color:C.tiferet,size:1.35,fx:'union',hold:3.4,p:'האל של יעקב, אבי השבטים.',k:'יעקב הוא התפארת: החסד והגבורה מתאחדים לשלמות אחת.',src:'בראשית רבה מז ו'},
 {m:'הגדול',short:'חסד',lv:'remez',color:C.chesed,p:'גדול: טובו מתפשט בכל העולם.',k:'רמז לחסד, כמו אברהם.',src:'דברים י יז'},
 {m:'הגבור',short:'גבורה',lv:'remez',color:C.gevura,p:'גיבור: כוחו בלי גבול.',k:'רמז לגבורה, כמו יצחק.',src:'דברים י יז'},
 {m:'והנורא',short:'תפארת',lv:'remez',color:C.tiferet,p:'נורא: מעורר יראה והתפעלות.',k:'רמז לתפארת, כמו יעקב.',src:'דברים י יז'},
 {m:'עליון',short:'מעל הכל',lv:'pshat',p:'אל עליון: מעל כל הכוחות.',k:'למרות שהוא מעל הכל, הוא שומע אותי עכשיו.',src:'בראשית יד יט'},
 {m:'גומל',short:'טוב בלי חוב',lv:'pshat',p:'עושה חסדים טובים גם כשאין חיוב.',k:'להיזכר בטוב אחד שקיבלתי היום.'},
 {m:'קונה',short:'הכל שלו',lv:'pshat',p:'קונה הכל: הכל שייך לו.',k:'גם מה שיש לי הוא פיקדון.',src:'בראשית יד יט'},
 {m:'וזוכר',short:'זכות אבות',lv:'pshat',p:'זוכר את החסדים של האבות.',k:'הטוב שעשו האבות עדיין פועל בשבילנו.'},
 {m:'גואל',short:'הגאולה',lv:'pshat',p:'מביא גואל לבני בניהם.',k:'לבקש את הגאולה, לא רק בשבילי.'},
 {m:'באהבה',short:'באהבה',lv:'kav',color:C.kav,p:'למען שמו, באהבה.',k:'הגאולה באה מאהבה, לא רק מחובה.'},
 {m:'מלך',short:'מלך · עוזר · מושיע · מגן',lv:'pshat',p:'מלך שעוזר, מושיע ומגן.',k:'ארבע דרגות של קרבה: שולט, עוזר, מציל, שומר מראש.'},
 {m:'ברוך',n:2,short:'כורעים',lv:'pshat',cue:'כורעים בברכיים',ico:'⤓',p:'חתימת הברכה.',k:'כורעים שוב בברכיים.',src:'שו״ע או״ח קיג'},
 {m:'אתה',n:2,short:'משתחווים',lv:'pshat',cue:'משתחווים',ico:'⤵',p:'שוב פונים אליו ישירות.',k:'שוחים.',src:'שו״ע או״ח קיג'},
 {m:'ה',n:2,short:'זוקפים',lv:'kav',cue:'זוקפים',ico:'⤒',p:'אדון הכל.',k:'זוקפים לפני השם.',src:'שו״ע או״ח קיג'},
 {m:'מגן',short:'אנכי מגן לך',lv:'pshat',p:'כמו שהבטיח לאברהם: ״אנכי מגן לך״.',k:'הוא שומר עליי, כמו ששמר על אברהם.',src:'בראשית טו א'}
]
// ---- טעינה עצלה של GSAP: נשמר כטקסט בדף ומופעל בפתיחה הראשונה ----
let gsapReady=false
function loadGsap(){if(gsapReady||window.gsap){gsapReady=true;return};const t=$id('hx-gsap');if(t){(0,eval)(t.textContent);gsapReady=!!window.gsap}}
// ---- שינויים אישיים (מהבוט): נשמרים לפי קטע ומילה ----
const ovAll=()=>{try{return JSON.parse(shelf.heichalLearnOv||'{}')||{}}catch{return {}}}
const ovGet=p=>ovAll()[p]||{}
const ovSet=(p,o)=>{const a=ovAll();if(Object.keys(o).length)a[p]=o;else delete a[p];try{shelf.heichalLearnOv=JSON.stringify(a)}catch{}}
let root=null,inst=null,state={p:78,k:0}
const textFor=p=>p===78?[PRELUDE,(data[78][1]||'').trim()]:[(data[p]?.[1]||'').trim()]
const kavFor=p=>p===78?KAV:[]
function start(p,k){
 loadGsap();if(!window.gsap)return null
 const cleanup=[];let dead=false
 const $=s=>root.querySelector(s)
 const reduced=HX.reduced()
 const TEXT=textFor(p),OV=ovGet(p),KL=kavFor(p)
 const OFF=p===78?PRELUDE.split(/\s+/).length:0,startAt=Math.max(0,OFF+(k||0))
 // ---------- בניית הטקסט ----------
 const W=[]
 const seen={}
 $('#lr-txt').replaceChildren()
 TEXT.forEach((para,pi)=>{const pe=document.createElement('p');if(p===78&&!pi)pe.className='prelude'
  para.split(/\s+/).filter(Boolean).forEach(tok=>{const s=document.createElement('span');s.className='w';s.textContent=window.nameShow?nameShow(tok):tok
   const b=bare(tok);seen[b]=(seen[b]||0)+1
   let kv=KL.find(x=>x.m===b&&(x.n||1)===seen[b])||null
   const o=OV[b+'#'+seen[b]]||OV[b]
   if(o&&(o.short||kv)){kv=Object.assign({m:b,short:'',lv:'kav',p:'כוונה שנקבעה בידך.',k:''},kv||{},Object.fromEntries(Object.entries(o).filter(([,v])=>v!=null&&v!=='')))}
   const k=kv&&kv.short?kv:null
   if(k){s.classList.add('has');s.style.setProperty('--dot',k.color||C[k.lv]||C.kav)}
   s.dataset.i=W.length;W.push({el:s,k,b});pe.append(s,' ')})
  $('#lr-txt').append(pe)})
const prog=$('#lr-prog');prog.replaceChildren()
W.forEach((w,i)=>{const s=document.createElement('span');if(w.k){s.className='k';s.style.setProperty('--dot',w.k.color||C[w.k.lv])};prog.append(s)})

// ---------- חלקיקי אור (בקואורדינטות של הדף, כדי שיגללו איתו) ----------
const page=$('#lr-page'),cv=$('#lr-fx'),cx=cv.getContext('2d')
let PW,PH,DPR
function resize(){DPR=Math.min(2,devicePixelRatio||1);PW=page.offsetWidth;PH=page.offsetHeight;cv.width=PW*DPR;cv.height=PH*DPR;cx.setTransform(DPR,0,0,DPR,0,0);if(cur>=0)place(cur,true)}
const P=[];let flashes=[]
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),rnd=(a,b)=>a+Math.random()*(b-a)
const box=el=>{const r=el.getBoundingClientRect(),p=page.getBoundingClientRect();return {x:r.left-p.left+r.width/2,y:r.top-p.top+r.height/2,w:r.width,h:r.height,l:r.left-p.left,t:r.top-p.top}}
function sample(text,px){const c=document.createElement('canvas'),g=c.getContext('2d'),f=`900 ${px}px ${getComputedStyle($('#lr-txt')).fontFamily}`
 g.font=f;const w=Math.ceil(g.measureText(text).width)+8,h=Math.ceil(px*1.5);c.width=w;c.height=h;g.font=f;g.direction='rtl';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(text,w/2,h/2)
 const d=g.getImageData(0,0,w,h).data,o=[],st=Math.max(2,Math.round(px/20));for(let y=0;y<h;y+=st)for(let x=0;x<w;x+=st)if(d[(y*w+x)*4+3]>140)o.push([x-w/2,y-h/2]);return o}
function tick(dt){
 cx.clearRect(0,0,PW,PH);cx.globalCompositeOperation='lighter'
 for(const f of flashes){f.t+=dt;const a=Math.max(0,1-f.t/f.d),g=cx.createRadialGradient(f.x,f.y,0,f.x,f.y,f.r*(.6+f.t/f.d));g.addColorStop(0,`rgba(${f.c},${.5*a})`);g.addColorStop(1,`rgba(${f.c},0)`);cx.fillStyle=g;cx.fillRect(0,0,PW,PH)}
 flashes=flashes.filter(f=>f.t<f.d)
 for(let i=P.length-1;i>=0;i--){const p=P[i];p.life+=dt
  if(p.mode==='drift'){p.vx*=.97;p.vy=p.vy*.97-8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
  else if(p.mode==='hover'){p.a+=dt*p.w;p.x=p.ax+Math.cos(p.a)*p.rad;p.y=p.ay+Math.sin(p.a)*p.rad*.35+Math.sin(p.life*2+p.ph)*2}
  else if(p.mode==='stream'){p.t=Math.min(1,p.t+dt/p.dur);const t=gsap.parseEase('power2.inOut')(p.t),q=1-t
   p.x=q*q*q*p.p0[0]+3*q*q*t*p.c1[0]+3*q*t*t*p.c2[0]+t*t*t*p.p3[0];p.y=q*q*q*p.p0[1]+3*q*q*t*p.c1[1]+3*q*t*t*p.c2[1]+t*t*t*p.p3[1]
   const env=Math.sin(Math.PI*t)*18;p.y+=Math.sin(t*Math.PI*5+p.side*Math.PI/2)*env;p.c=mix(p.c0,p.cT,Math.max(0,p.t-.7)/.3)
   if(p.t>=1){p.mode='swirl';p.a=p.a0;p.rad=p.R;p.rmin=p.R*.55}}
  else if(p.mode==='swirl'){p.a+=dt*(2.2+40/(p.rad+8));p.rad=Math.max(p.rmin,p.rad*(1-dt*1.2));p.x=p.tc[0]+Math.cos(p.a)*p.rad;p.y=p.tc[1]+Math.sin(p.a)*p.rad*.5;p.c=mix(p.c,p.cT,Math.min(1,dt*4))}
  if(p.max&&p.life>=p.max){P.splice(i,1);continue}
  const k=p.max?1-p.life/p.max:1,al=(p.mode==='swirl'?.55:.85)*k,c=`${p.c[0]|0},${p.c[1]|0},${p.c[2]|0}`
  cx.fillStyle=`rgba(${c},${al})`;cx.beginPath();cx.arc(p.x,p.y,p.r,0,6.283);cx.fill()
  cx.fillStyle=`rgba(${c},${al*.14})`;cx.beginPath();cx.arc(p.x,p.y,p.r*4,0,6.283);cx.fill()}
 cx.globalCompositeOperation='source-over'}
gsap.ticker.add((t,d)=>tick(Math.min(.05,d/1000)))

// ---------- הקורא: בלי סמן. המילה הנוכחית מוארת, והקריאה עוברת במעבר רך ----------
const cue=$('#lr-cue')
let cur=-1,playing=false,learn=true,wpm=90,timer=null,fillTw=null,live=null,saveT=0
function place(){}
function scrollTo(i){const sc=$('#lr-scroller'),r=W[i].el.getBoundingClientRect(),s=sc.getBoundingClientRect()
 if(r.top<s.top+90||r.bottom>s.bottom-60)sc.scrollTo({top:sc.scrollTop+r.top-s.top-s.height*.4})}

// ---------- הכוונה: אותיות אור שפורחות באוויר מעל המילה, גדלות, מתפזרות ונעלמות ----------
const LET=/[\u05D0-\u05EA][\u0591-\u05C7]*|[^\u05D0-\u05EA]/g
function bloom(i){
 const k=W[i].k,b=box(W[i].el),fs=parseFloat(getComputedStyle($('#lr-txt')).fontSize),col=k.color||C[k.lv]||C.kav
 const size=(k.size||1)*fs*.46,el=document.createElement('div');el.className='kv';el.style.color=col;el.style.fontSize=size+'px'
 el.style.textShadow=`0 0 8px ${col}ee,0 0 22px ${col}99,0 0 48px ${col}55`
 if(learn&&k.lv==='remez'){const sm=document.createElement('small');sm.style.color=col;sm.textContent=LV.remez;el.append(sm)}
 const chars=(k.short.match(LET)||[]).map(ch=>{const c=document.createElement('span');c.className='c';c.textContent=ch===' '?'\u00a0':ch;el.append(c);return c})
 el.style.left=b.x+'px';el.style.top=(b.t+b.h*.1)+'px';$('#lr-kl').append(el)
 const L={el,col,k,b,size,done:false},tl=gsap.timeline();L.tl=tl
 gsap.set(el,{xPercent:-50,yPercent:-100})
 if(reduced){tl.fromTo(el,{opacity:0},{opacity:1,duration:.2}).to(el,{opacity:0,duration:.4},1.3).call(()=>{L.done=true;el.remove()})}
 else{
  // פריחה: כל אות נולדת מטושטשת וקטנה, מהמרכז החוצה
  tl.fromTo(chars,{y:16,scale:.2,opacity:0,filter:'blur(12px)'},{y:0,scale:1,opacity:1,filter:'blur(0px)',duration:.6,ease:'back.out(2.2)',stagger:{each:.05,from:'center'}},0)
  // ציפה: עולה וגדלה כל הזמן, בלי לעצור
  tl.fromTo(el,{y:8,scale:.8},{y:-fs*1.75,scale:1.85,duration:2.3,ease:'power1.out'},0)
  // התמוססות: האותיות מתרחקות כאור ונעלמות
  tl.call(()=>scatter(L,false),null,1.55)
  tl.to(chars,{opacity:0,y:'-=26',x:()=>rnd(-34,34),scale:1.35,filter:'blur(14px)',duration:.7,ease:'power2.in',stagger:{each:.035,from:'random'}},1.55)
  tl.call(()=>{L.done=true;el.remove()})}
 return L
}
function scatter(L,keep){ // חלקיקי אור במקום שבו האותיות נמצאות עכשיו
 if(reduced)return
 const r=L.el.getBoundingClientRect(),p=page.getBoundingClientRect(),m={x:r.left-p.left+r.width/2,y:r.top-p.top+r.height/2},c=rgb(L.col),fs=L.size*(+gsap.getProperty(L.el,'scale')||1)
 for(const [dx,dy] of sample(L.k.short,fs)){const hold=keep&&Math.random()<.45
  P.push(hold?{x:m.x+dx,y:m.y+dy,life:0,r:rnd(1,1.8),c,mode:'hover',ax:L.b.x+rnd(-L.b.w*.3,L.b.w*.3),ay:L.b.t-fs*.4,a:rnd(0,6.28),rad:rnd(4,L.b.w*.45),w:rnd(.6,1.3)*(Math.random()<.5?-1:1),ph:rnd(0,9),side:L.k.m==='אברהם'?1:-1}
   :{x:m.x+dx,y:m.y+dy,vx:dx*rnd(.6,1.4),vy:rnd(-80,-20),life:0,max:rnd(.8,1.6),r:rnd(.7,1.6),c,mode:'drift'})}
}
function release(L,keep){ // המילה הבאה לפני שהכוונה נעלמה: היא מתפרקת מיד
 if(!L||L.done)return;L.done=true;L.tl.kill();scatter(L,keep)
 gsap.to(L.el,{opacity:0,scale:'+=0.25',filter:'blur(6px)',duration:.3,onComplete:()=>L.el.remove()})
}
function union(i){ // חסד וגבורה מתאחדים לתפארת
 const b=box(W[i].el),cT=rgb(C.tiferet),lift=b.h*1.4
 for(const p of P)if(p.mode==='hover'){const a0=rnd(0,6.283),R=rnd(.55,.9)*Math.max(b.w,90)
  Object.assign(p,{mode:'stream',t:0,dur:rnd(.9,1.05),p0:[p.x,p.y],c1:[p.x-20,p.y-lift*(p.side>0?1.1:.7)],c2:[b.x+50,b.y-lift*.8],a0,R,tc:[b.x,b.y],p3:[b.x+Math.cos(a0)*R,b.y+Math.sin(a0)*R*.5],c0:p.c,cT})}
 gsap.delayedCall(1.5,()=>{if(cur!==i)return
  flashes.push({x:b.x,y:b.y,r:Math.max(PW,400)*.35,d:1,t:0,c:cT.join(',')})
  for(const p of P)if(p.mode==='swirl'){const a=rnd(0,6.28),s=rnd(60,220);Object.assign(p,{mode:'drift',vx:Math.cos(a)*s,vy:Math.sin(a)*s*.6,life:0,max:rnd(.8,1.6),c:cT})}
  const ring=document.createElement('div');ring.className='ring';const R=b.w*.9
  Object.assign(ring.style,{left:b.x-R+'px',top:b.y-R*.6+'px',width:R*2+'px',height:R*1.2+'px'});page.append(ring)
  gsap.fromTo(ring,{scale:.2,opacity:1},{scale:2.2,opacity:0,duration:1.2,ease:'expo.out',onComplete:()=>ring.remove()})
  live=bloom(i)})
}

// ---------- כרטיס הלימוד ----------
function card(i){const k=W[i].k,w=W[i].el.textContent.replace(/[,.:׃]/g,'')
 const rows=k?[['p','פירוש',k.p],k.k&&['k','כוונה',k.k],k.src&&['s','מקור',`<span class="src">${k.src}</span>`]].filter(Boolean):[['p','פירוש','מילה בלי כוונה מיוחדת. קוראים אותה בפירושה, ברצף.']]
 const lv=k?`<small>${k.cue?k.ico+' '+k.cue:LV[k.lv]}</small>`:''
 gsap.to(['#lr-cw','#lr-cb'],{opacity:0,y:4,duration:.12,onComplete:()=>{
  $('#lr-cw').innerHTML=w+lv;$('#lr-cb').innerHTML=rows.map(([c,t,v])=>`<div class="r"><span class="t ${c}">${t}</span><span>${v}</span></div>`).join('')
  gsap.to(['#lr-cw','#lr-cb'],{opacity:1,y:0,duration:.22})}})}

// ---------- מעבר למילה ----------
function go(i,{fromUser}={}){
 if(i<0||i>=W.length)return
 const back=i<cur
 if(live){const keep=live.k.m==='אברהם'||live.k.m==='יצחק';release(live,keep&&!back);live=null}
 if(back||fromUser&&Math.abs(i-cur)>1){P.length=0;flashes=[];$('#lr-kl').replaceChildren()}
 cur=i;W.forEach((w,j)=>{w.el.classList.toggle('read',j<i);w.el.classList.toggle('now',j===i)})
 ;[...prog.children].forEach((s,j)=>{s.classList.toggle('done',j<i);s.classList.toggle('on',j===i)})
 scrollTo(i);card(i)
 const kk=i-OFF;if(kk>=0){HX.cfg.last={p,k:kk};clearTimeout(saveT);saveT=setTimeout(()=>HX.save(),900)}
 const k=W[i].k
 cue.style.opacity=0
 if(k?.cue){const b=box(W[i].el);cue.dataset.ico=k.ico;cue.textContent=k.cue;Object.assign(cue.style,{left:b.x+'px',top:(b.t+b.h*.92)+'px'});gsap.fromTo(cue,{opacity:0,y:-6},{opacity:1,y:0,duration:.3})}
 if(k){if(k.fx==='union'&&!back&&P.some(p=>p.mode==='hover'))union(i);else live=bloom(i)}
 const d=dur(i)
 clearTimeout(timer);if(playing)timer=setTimeout(()=>{const playing0=playing;if(cur<W.length-1)go(cur+1);else{stop(true);if(p<data.length-1&&playing0)setTimeout(()=>{if(!dead)HX.learn.open(p+1,0,{autoplay:true})},1100)}},d*1000)
}
function dur(i){const k=W[i].k,base=60/wpm;if(!k)return base;return base+(learn?.55:.12)+(k.hold?k.hold*.35:0)}
function setPlaying(){playing=true;$('#lr-play').textContent='❚❚';$('#lr-play').setAttribute('aria-label','השהיה')}
function play(){if(cur>=W.length-1)cur=-1;setPlaying();go(cur+1)}
function stop(end){playing=false;clearTimeout(timer);$('#lr-play').textContent='▶';$('#lr-play').setAttribute('aria-label','הפעלה')
 if(end){if(live){release(live,false);live=null};cue.style.opacity=0}}
$('#lr-play').onclick=()=>playing?stop():play()
$('#lr-next').onclick=()=>{stop();if(cur>=W.length-1&&p<data.length-1)HX.learn.open(p+1,0);else go(cur+1,{fromUser:true})}
$('#lr-prev').onclick=()=>{stop();if(cur<=0&&p>0)HX.learn.open(p-1,0);else go(Math.max(0,cur-1),{fromUser:true})}
$('#lr-txt').onclick=e=>{const s=e.target.closest('.w');if(!s)return;const i=+s.dataset.i;const was=playing;stop();if(was)setPlaying();go(i,{fromUser:true})}
prog.onclick=e=>{const r=prog.getBoundingClientRect(),i=Math.min(W.length-1,Math.floor((r.right-e.clientX)/r.width*W.length));stop();go(i,{fromUser:true})}
const sp=$('#lr-speed'),showW=()=>$('#lr-wpm').textContent=wpm+' מילים בדקה';sp.oninput=()=>{wpm=+sp.value;showW()};showW()
function mode(l){learn=l;$('#lr-mLearn').setAttribute('aria-pressed',l);$('#lr-mPray').setAttribute('aria-pressed',!l);root.classList.toggle('pray',!l)
 if(!l){wpm=Math.max(wpm,130)}else wpm=Math.min(wpm,90);sp.value=wpm;showW();requestAnimationFrame(resize)}
$('#lr-mLearn').onclick=()=>{mode(true);HX.set('rmode','learn')};$('#lr-mPray').onclick=()=>{mode(false);HX.set('rmode','pray')}
if(HX.cfg.rmode==='pray')mode(false)
const onKey=e=>{if(root.hidden||e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA')return
 if(e.code==='Space'){e.preventDefault();playing?stop():play()}
 else if(e.key==='ArrowLeft'){stop();go(cur+1,{fromUser:true})}else if(e.key==='ArrowRight'){stop();go(Math.max(0,cur-1),{fromUser:true})}}
addEventListener('keydown',onKey);addEventListener('resize',resize);cleanup.push(()=>{removeEventListener('keydown',onKey);removeEventListener('resize',resize)})
document.fonts.ready.then(()=>{if(dead)return;resize();go(startAt);place(startAt,true)})

 return {
  words:()=>W.map((w,i)=>({i,b:w.b,has:!!w.k})),
  go:i=>go(i),play,get cur(){return cur},
  destroy(){dead=true;stop();clearTimeout(timer);clearTimeout(saveT);HX.save();for(const f of cleanup)f();gsap.killTweensOf('*');P.length=0;$('#lr-kl').replaceChildren();root.querySelectorAll('.ring').forEach(r=>r.remove())}
 }
}
function open(p=78,k=0,opts={}){
 root=$id('hx-learn');if(!root)return
 if(inst){inst.destroy();inst=null}
 state={p,k}
 root.hidden=false;document.body.classList.add('hx-learn-on')
 $id('lr-title').textContent=p===78?'ברכת אבות':(data[p]?.[0]||'')
 $id('lr-note').innerHTML=p===78?'בברכה הראשונה <b>חובה לכוון את פירוש המילים</b> (שו״ע או״ח קא א). יהלום קטן מעל מילה מסמן שיש לה כוונה.':'לחיצה על מילה מעבירה אליה. כוונות מפורטות יש כרגע בברכת אבות.'
 applySize();applyLook()
 inst=start(p,k)
 if(!inst){root.hidden=true;alert('לא ניתן לטעון את אנימציית הקריאה.');return}
 $id('lr-close').focus({preventScroll:true})
 if(opts.autoplay)document.fonts.ready.then(()=>setTimeout(()=>inst&&inst.play(),400))
}
function close(){
 if(inst){inst.destroy();inst=null}
 if(root){root.hidden=true;$id('lr-aip').hidden=true}
 document.body.classList.remove('hx-learn-on')
 try{HX.set('learnSeen',true)}catch{}
}
const LOOKS=[['silver','כסף'],['gold','זהב על דיו'],['velvet','קטיפה ירוקה'],['sky','שמיים']]
function applyLook(){if(!root)return;const k=HX.cfg.look||'silver';root.dataset.look=LOOKS.some(x=>x[0]===k)?k:'silver'}
function nextLook(){const i=LOOKS.findIndex(x=>x[0]===(HX.cfg.look||'silver'));HX.set('look',LOOKS[(i+1)%LOOKS.length][0]);applyLook();const n=LOOKS.find(x=>x[0]===HX.cfg.look)[1];const lg=$id('lr-note');if(lg)lg.textContent='מראה: '+n}
function applySize(){root&&root.style.setProperty('--lrz',String(HX.cfg.lrz||1))}
function bump(d){HX.set('lrz',Math.min(1.8,Math.max(.7,Math.round(((HX.cfg.lrz||1)+d)*100)/100)));applySize();inst&&requestAnimationFrame(()=>{dispatchEvent(new Event('resize'))})}
function restart(){const at=inst?inst.cur:0;const was=state;open(was.p,0);if(inst&&at>0)inst.go(at)}
// ---- ממשק לבוט ----
function words(){return inst?inst.words():[]}
function applyEdits(edits){
 const o=ovGet(state.p),have=new Set(words().map(w=>w.b));let n=0
 for(const e of edits||[]){
  const b=bare(e.word||'');if(!b||!have.has(b))continue
  const key=e.n>0?b+'#'+(e.n|0):b,cur=Object.assign({},o[key])
  if(e.short!=null)cur.short=clean(e.short,40)
  if(/^#[0-9a-f]{6}$/i.test(e.color||''))cur.color=e.color
  if(e.size>0)cur.size=Math.min(3,Math.max(.8,+e.size))
  if(e.fx==='union')cur.fx='union';else if(e.fx==='none')delete cur.fx
  if(e.p)cur.p=clean(e.p,200);if(e.k)cur.k=clean(e.k,200)
  o[key]=cur;n++}
 if(n){ovSet(state.p,o);restart()}
 return n
}
function resetEdits(){ovSet(state.p,{});restart()}
function bind(){
 root=$id('hx-learn')
 $id('lr-close').onclick=close;$id('lr-look').onclick=nextLook
 $id('lr-sm').onclick=()=>bump(-.1);$id('lr-bg').onclick=()=>bump(.1)
 $id('lr-ai').onclick=()=>{const b=$id('lr-aip');b.hidden=!b.hidden;if(!b.hidden)$id('lr-ai-say').focus()}
 root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();if(!$id('lr-aip').hidden)$id('lr-aip').hidden=true;else close()}})
 HX.ai?.mount({panel:$id('lr-aip'),words,apply:applyEdits,reset:resetEdits})
}
return {LOOKS,applyLook,open,close,bind,words,applyEdits,resetEdits,get isOpen(){return !!root&&!root.hidden}}
})()
