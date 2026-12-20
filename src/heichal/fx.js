// היכל · מנוע האנימציות (שלב 1.5)
// מנוע אחד לכל האפקטים. כל אפקט הוא הגדרה: סוג, צבע, משך ופרמטרים.
// שלוש רמות: full (חלקיקים ב-WebGL), light (אותה תנועה ב-CSS בלי חלקיקים), quiet (מעבר עדין בלבד).
// רק אפקט חלקיקים אחד פועל בכל רגע, עם מספר חלקיקים מוגבל.
HX.fx=(()=>{
const MAX=240
const DEFS={
 soul:{name:'נשמת האות',kind:'soul',desc:'האות מאירה, והעתק שלה עולה למקום הכוונה'},
 magnet:{name:'משיכה מגנטית',kind:'magnet',desc:'אותיות מכמה מילים נמשכות זו לזו ומרכיבות צירוף'},
 wave:{name:'גל רוחני',kind:'wave',desc:'גל אור עובר במילים לפי קצב הקריאה'},
 fire:{name:'אש לבנה',kind:'fire',desc:'האותיות נבנות מחלקיקי אור ומתייצבות'},
 avot:{name:'שלושת האבות',kind:'avot',desc:'חסד מתפשט, גבורה מתכנסת, תפארת מחברת'},
 depth:{name:'עומק תלת־ממדי',kind:'depth',desc:'הכוונה יוצאת מעומק הדף'},
 none:{name:'בלי אפקט',kind:'none',desc:'רק תנועת האותיות'}
}
function tier(){
 if(HX.reduced())return 'quiet'
 if(HX.cfg.tier!=='auto')return HX.cfg.tier
 if((navigator.deviceMemory&&navigator.deviceMemory<=2)||(HX.cfg.fps&&HX.cfg.fps<40))return 'light'
 return 'full'
}
// ---- שכבת חלקיקים ----
let cv,gl,c2,prog,buf,loc={},parts=[],emitters=[],group=null,raf=0,dpr=1
function layer(){
 if(cv)return true
 cv=el('canvas',{id:'hx-particles','aria-hidden':'true'});document.body.append(cv)
 try{gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false})}catch{}
 if(gl){
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
  prog=gl.createProgram()
  gl.attachShader(prog,sh(gl.VERTEX_SHADER,'attribute vec2 p;attribute float s;attribute vec4 c;uniform vec2 r;varying vec4 v;void main(){gl_Position=vec4(p/r*2.-1.,0.,1.)*vec4(1.,-1.,1.,1.);gl_PointSize=s;v=c;}'))
  gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec4 v;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d)*v.a;gl_FragColor=vec4(v.rgb*a,a);}'))
  gl.linkProgram(prog)
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))gl=null
  else{buf=gl.createBuffer();for(const n of ['p','s','c'])loc[n]=gl.getAttribLocation(prog,n);loc.r=gl.getUniformLocation(prog,'r')}
 }
 if(!gl)c2=cv.getContext('2d')
 size();addEventListener('resize',size)
 return true
}
function size(){if(!cv)return;dpr=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*dpr;cv.height=innerHeight*dpr}
const rgb=h=>{h=(h||'#ffe3a0').replace('#','');if(h.length===3)h=[...h].map(x=>x+x).join('');const n=parseInt(h.slice(0,6),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}
function emit(x,y,o={}){
 if(tier()!=='full'||parts.length>=MAX)return
 layer()
 const [r,g,b]=rgb(o.color),n=Math.min(o.n||1,MAX-parts.length)
 for(let i=0;i<n;i++){const a=o.angle??Math.random()*Math.PI*2,sp=(o.speed??40)*(0.4+Math.random()*.8)
  parts.push({x:x+(o.spread?(Math.random()-.5)*o.spread:0),y:y+(o.spread?(Math.random()-.5)*o.spread:0),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-(o.rise||0),life:0,max:o.life||900,size:o.size||5,r,g,b,tx:o.tx,ty:o.ty,pull:o.pull||0,delay:o.delay||0})}
 loop()
}
function loop(){if(!raf){let last=performance.now();const f=now=>{const dt=Math.min(50,now-last);last=now;step(dt,now);raf=parts.length||emitters.length?requestAnimationFrame(f):0;if(!raf)clear()};raf=requestAnimationFrame(f)}}
function step(dt,now){
 for(const e of emitters.slice())if(e.tick(now)===false)emitters.splice(emitters.indexOf(e),1)
 const s=dt/1000
 parts=parts.filter(p=>{if(p.delay>0){p.delay-=dt;return true}p.life+=dt;if(p.life>p.max)return false
  if(p.tx!=null){const k=Math.min(1,p.pull*s);p.x+=(p.tx-p.x)*k;p.y+=(p.ty-p.y)*k}
  p.x+=p.vx*s;p.y+=p.vy*s;p.vx*=.985;p.vy*=.985;return true})
 draw()
}
function draw(){
 if(!cv)return
 if(gl){
  gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)
  if(!parts.length)return
  const a=new Float32Array(parts.length*7)
  parts.forEach((p,i)=>{const t=p.life/p.max,al=p.delay>0?0:Math.sin(Math.min(1,t)*Math.PI)*.9;a.set([p.x*dpr,p.y*dpr,p.size*dpr*(1+t*.6),p.r,p.g,p.b,al],i*7)})
  gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,a,gl.DYNAMIC_DRAW)
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
  gl.enableVertexAttribArray(loc.p);gl.vertexAttribPointer(loc.p,2,gl.FLOAT,false,28,0)
  gl.enableVertexAttribArray(loc.s);gl.vertexAttribPointer(loc.s,1,gl.FLOAT,false,28,8)
  gl.enableVertexAttribArray(loc.c);gl.vertexAttribPointer(loc.c,4,gl.FLOAT,false,28,12)
  gl.uniform2f(loc.r,cv.width,cv.height);gl.drawArrays(gl.POINTS,0,parts.length)
 }else{
  c2.setTransform(dpr,0,0,dpr,0,0);c2.clearRect(0,0,innerWidth,innerHeight);c2.globalCompositeOperation='lighter'
  for(const p of parts){if(p.delay>0)continue;const t=p.life/p.max;c2.fillStyle='rgba('+[p.r*255|0,p.g*255|0,p.b*255|0,Math.sin(t*Math.PI)*.8]+')';c2.beginPath();c2.arc(p.x,p.y,p.size*.5*(1+t*.6),0,7);c2.fill()}
 }
}
function clear(){if(gl){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}else c2?.clearRect(0,0,cv.width,cv.height)}
// אפקט חלקיקים חדש מחליף את הקודם
function own(name){if(group!==name){parts=[];emitters=[];group=name}}
const center=e=>{const b=e.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]}

// ---- נשמת האות ומשיכה מגנטית: נצמדים לאותיות המעופפות של הכוונה ----
let flights=[],flightTimer=0
new MutationObserver(list=>{
 for(const m of list)for(const n of m.addedNodes)if(n.classList?.contains('riseCopy'))flights.push(n)
 if(!flights.length)return
 clearTimeout(flightTimer);flightTimer=setTimeout(()=>{const batch=flights;flights=[];onFlights(batch)},20)
}).observe(document.body,{childList:true})
function onFlights(batch){
 const t=tier(),kind=HX.kav?.currentFx?.()||HX.cfg.fxDefault
 // הארת המילה שממנה יוצאת הכוונה
 const w=words?.[siddur.k];if(w&&t!=='quiet'){w.classList.remove('hx-soul');void w.offsetWidth;w.classList.add('hx-soul')}
 if(t!=='full'||kind==='none')return
 own('kavana');layer()
 const color=n=>getComputedStyle(n).color.match(/\d+/g)?.slice(0,3).map(Number)
 emitters.push({tick(){
  const alive=batch.filter(n=>n.isConnected);if(!alive.length)return false
  alive.forEach(n=>{const [x,y]=center(n),c=color(n),hex=c?'#'+c.map(v=>v.toString(16).padStart(2,'0')).join(''):'#ffe3a0'
   if(Math.random()<.55)emit(x,y,{color:hex,n:1,speed:18,life:700,size:4+Math.random()*4,spread:10})})
  // משיכה: חוטי אור בין האותיות שמתכנסות לצירוף
  if((kind==='magnet'||batch.length>1)&&alive.length>1)for(let i=0;i<alive.length-1;i++){const [x1,y1]=center(alive[i]),[x2,y2]=center(alive[i+1]),t=Math.random()
   emit(x1+(x2-x1)*t,y1+(y2-y1)*t,{color:'#ffe9b8',n:1,speed:6,life:420,size:3,tx:(x1+x2)/2,ty:(y1+y2)/2,pull:2})}
 }});loop()
}

// ---- גל רוחני: גל אור עובר במילים לפי קצב הקריאה ----
function wave(k){
 const t=tier();if(t==="quiet"||!words)return
 document.querySelectorAll('.hx-wave').forEach(e=>e.classList.remove('hx-wave','hx-w1','hx-w2','hx-w3'))
 for(let i=1;i<=3;i++){const w=words[k+i];if(w)w.classList.add('hx-wave','hx-w'+i)}
 if(t==='full'&&words[k]){const [x,y]=center(words[k]);own('wave');emit(x,y-8,{color:'#ffe7a8',n:3,speed:14,rise:26,life:900,size:4,spread:26})}
}
// ---- אש לבנה: אותיות נבנות מחלקיקי אור ----
function fire(target,text){
 const t=tier();if(!target)return
 if(t==='quiet')return
 if(t==='light'){target.animate([{filter:'blur(7px)',opacity:.2,letterSpacing:'.2em'},{filter:'blur(0)',opacity:1,letterSpacing:'normal'}],{duration:900,easing:'ease-out'});return}
 const b=target.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight||!b.width)return
 const off=document.createElement('canvas'),c=off.getContext('2d'),fs=parseFloat(getComputedStyle(target).fontSize)||32
 off.width=Math.ceil(b.width);off.height=Math.ceil(b.height)
 c.font=getComputedStyle(target).font;c.textAlign='center';c.textBaseline='middle';c.direction='rtl';c.fillStyle='#fff';c.fillText(text||target.textContent,off.width/2,off.height/2,off.width)
 const px=c.getImageData(0,0,off.width,off.height).data,pts=[]
 const stepPx=Math.max(3,Math.round(fs/9))
 for(let y=0;y<off.height;y+=stepPx)for(let x=0;x<off.width;x+=stepPx)if(px[(y*off.width+x)*4+3]>128)pts.push([x,y])
 own('fire');layer()
 const pick=pts.sort(()=>Math.random()-.5).slice(0,MAX-20)
 for(const [x,y] of pick){const a=Math.random()*Math.PI*2,r=120+Math.random()*220
  parts.push({x:b.left+x+Math.cos(a)*r,y:b.top+y+Math.sin(a)*r,vx:0,vy:0,life:0,max:1250,size:3.4,r:1,g:.97,b:.88,tx:b.left+x,ty:b.top+y,pull:5,delay:Math.random()*160})}
 target.animate([{opacity:0},{opacity:0,offset:.55},{opacity:1}],{duration:1300,easing:'ease-out'})
 loop()
}
// ---- שלושת האבות ----
function avot(n,word){
 const t=tier(),col=HX.cfg.avot[n]||'#fff';if(!word)return
 const [x,y]=center(word)
 word.animate([{textShadow:'0 0 0 '+col},{textShadow:'0 0 18px '+col,offset:.4},{textShadow:'0 0 0 '+col}],{duration:1600})
 if(t==='quiet')return
 const ring=el('div',{class:'hx-avot-ring','aria-hidden':'true'});ring.style.cssText='left:'+x+'px;top:'+y+'px;--c:'+col;document.body.append(ring)
 ring.animate(n===1?[{transform:'translate(-50%,-50%) scale(3)',opacity:0},{opacity:.7,offset:.3},{transform:'translate(-50%,-50%) scale(.2)',opacity:0}]:[{transform:'translate(-50%,-50%) scale(.2)',opacity:.8},{transform:'translate(-50%,-50%) scale(3.2)',opacity:0}],{duration:1500,easing:'ease-out'}).onfinish=()=>ring.remove()
 if(n===2)pillars()
 if(t!=='full')return
 own('avot');layer()
 if(n===0)emit(x,y,{color:col,n:70,speed:150,life:1100,size:5})
 if(n===1)for(let i=0;i<70;i++){const a=Math.random()*Math.PI*2,r=150;parts.push({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,vx:0,vy:0,life:0,max:1100,size:5,...Object.fromEntries(['r','g','b'].map((k,j)=>[k,rgb(col)[j]])),tx:x,ty:y,pull:3,delay:0})}
 if(n===2){
  const ws=words||[],names=['אברהם','יצחק','יעקב'].map(s=>ws.find(w=>bareHX(w.textContent)===s))
  if(names[0]&&names[1]){const [ax,ay]=center(names[0]),[ix,iy]=center(names[1])
   for(let i=0;i<60;i++){const from=i%2?[ax,ay]:[ix,iy];parts.push({x:from[0],y:from[1],vx:0,vy:0,life:0,max:1300,size:4.5,...Object.fromEntries(['r','g','b'].map((k,j)=>[k,rgb(col)[j]])),tx:x,ty:y,pull:2.2,delay:i*10})}}
  else emit(x,y,{color:col,n:50,speed:90,life:1100,size:5})
 }
 loop()
}
// שלושת הקווים: ימין חסד, שמאל גבורה, אמצע תפארת. תבנית צבעים שאפשר לשנות.
function pillars(){
 const p=el('div',{class:'hx-pillars','aria-hidden':'true'})
 HX.cfg.avot.forEach((c,i)=>{const s=el('span');s.style.background='linear-gradient(transparent,'+c+',transparent)';s.style.order=[0,2,1][i];p.append(s)})
 document.body.append(p);p.animate([{opacity:0},{opacity:.85,offset:.3},{opacity:0}],{duration:1900}).onfinish=()=>p.remove()
}
// ---- עומק תלת־ממדי: הכוונה יוצאת מעומק הדף בתבנית ספר אמיתי ----
function depthWatch(target){
 new MutationObserver(list=>{if(tier()==='quiet')return
  for(const m of list)for(const n of m.addedNodes)if(n.classList?.contains('riseFrame'))
   n.animate([{transform:'perspective(700px) translateZ(-260px) rotateX(24deg)',opacity:0,filter:'drop-shadow(0 30px 20px #0008)'},{transform:'none',opacity:1,filter:'drop-shadow(0 4px 6px #0005)'}],{duration:tier()==='full'?1100:700,easing:'cubic-bezier(.2,.8,.2,1)'})
 }).observe(target,{childList:true})
}
// מדידת קצב פריימים בשניות הראשונות, כדי לרדת לרמה קלה בלי לשאול
function measure(ms=2000){return new Promise(res=>{let n=0,t0=performance.now();const f=now=>{n++;if(now-t0<ms)requestAnimationFrame(f);else{const fps=Math.round(n*1000/(now-t0));HX.cfg.fps=fps;HX.save();res(fps)}};requestAnimationFrame(f)})}
// הרצת אפקט לפי הגדרה (משמש את הסטודיו ואת הכוונות השמורות)
function run(def,ctx={}){
 const kind=(DEFS[def]?.kind)||def
 if(kind==='fire')fire(ctx.target,ctx.text)
 if(kind==='wave')wave(ctx.k??window.siddur?.k)
 if(kind==='avot')avot(ctx.n??0,ctx.word)
}
return {DEFS,tier,emit,wave,fire,avot,pillars,depthWatch,measure,run}
})()
