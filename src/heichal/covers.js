// היכל · גלריית כריכות (שלב 1.2)
// כל כריכה מצוירת בקוד על קנבס 1024×1408, באותו יחס של הספר התלת־ממדי.
// המוטיבים יהודיים במכוון: לוחות הברית וכתר תורה, מנורה, רימונים, גפן, הכותל ומיקרוגרפיה.
// אין קשתות מחודדות, כיפות או ערבסקות (ראו docs/design-research.md).
HX.covers=(()=>{
const W=1024,H=1408
const LIST=[
 {id:'malchut',name:'מלכות',desc:'עור שחור וזהב',leather:'#121212',metal:['#9a6a1f','#fff1b8','#c9952f','#ffe7a0'],book:0x141414,trim:0xd8b25a,motif:'luchot'},
 {id:'sapir',name:'ספיר',desc:'כחול עמוק וכסף',leather:'#0d1d47',metal:['#7d8896','#ffffff','#aab4c2','#eef3f9'],book:0x0e1f4b,trim:0xcfd6de,motif:'menorah'},
 {id:'emerald',name:'אזמרגד',desc:'ירוק וזהב',leather:'#08423d',metal:['#ba7427','#fff6bb','#d89f46','#fff4ac'],book:0x063732,trim:0xe1a84a,motif:'vine'},
 {id:'tahara',name:'טהרה',desc:'עור לבן ועיטורי זהב',leather:'#eee6d6',metal:['#9c7426','#e9c873','#b48a32','#f6dc93'],book:0xe9e0cf,trim:0xc19a43,motif:'pomegranate',ink:'#6c4a12'},
 {id:'jerusalem',name:'ירושלים',desc:'אבני ירושלים ותבליט הכותל',leather:'#c9b083',metal:['#6d5222','#a98a4f','#7b5d28','#b99b5f'],book:0xbfa577,trim:0x8a6a33,motif:'kotel',ink:'#4a3510'},
 {id:'atik',name:'עתיק',desc:'קלף בסגנון כתבי יד',leather:'#e4cf9c',metal:['#7a4b14','#c08a35','#8e5a1c','#d7a24c'],book:0xd9c08a,trim:0x8a5a1c,motif:'micro',ink:'#3d2608'},
 {id:'or',name:'אור אין סוף',desc:'שחור עם אותיות אור',leather:'#05070a',metal:['#ffd98a','#fffbe8','#ffe3a8','#fff6d6'],book:0x06080b,trim:0xffe2a0,motif:'light'},
 {id:'painting',name:'ציור הכותל',desc:'הציור המקורי, בלי הכיפה',book:0x063732,trim:0xe1a84a,image:true},
 {id:'mine',name:'אישי',desc:'תמונה משלך',book:0x2a2118,trim:0xd8b25a,personal:true}
]
let seed=1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
function metalGrad(c,m){const g=c.createLinearGradient(0,0,W*.87,H*.9);m.concat(m).forEach((col,i,a)=>g.addColorStop(i/(a.length-1),col));return g}
function leather(c,base,light){
 c.fillStyle=base;c.fillRect(0,0,W,H);seed=423
 for(let i=0;i<60000;i++){c.fillStyle=rnd()<.5?'#0000001c':light?'#ffffff22':'#ffffff10';c.fillRect(rnd()*W,rnd()*H,1+rnd()*3,1.6)}
 const v=c.createRadialGradient(W/2,H*.45,H*.2,W/2,H/2,H*.8);v.addColorStop(0,'#0000');v.addColorStop(1,light?'#0002':'#0007');c.fillStyle=v;c.fillRect(0,0,W,H)
}
function frame(c,g){
 c.strokeStyle=g
 for(const [i,w] of [[34,2],[48,7],[66,2],[78,2]]){c.lineWidth=w;c.strokeRect(i,i,W-i*2,H-i*2)}
 // פינות: רימון קטן עם כתר, במקום שושנת שמונה עלים
 for(let q=0;q<4;q++){c.save();c.translate(q%2?W-120:120,q>1?H-120:120);pomegranate(c,g,30);c.restore()}
}
function pomegranate(c,g,r){
 c.save();c.fillStyle=g;c.strokeStyle=g;c.lineWidth=r*.09
 c.beginPath();c.arc(0,r*.18,r,0,Math.PI*2);c.stroke()
 c.beginPath();c.arc(0,r*.18,r*.62,0,Math.PI*2);c.globalAlpha=.35;c.fill();c.globalAlpha=1
 // כתר הרימון
 c.beginPath();c.moveTo(-r*.42,-r*.72);c.lineTo(-r*.3,-r*1.22);c.lineTo(-r*.12,-r*.86);c.lineTo(0,-r*1.32);c.lineTo(r*.12,-r*.86);c.lineTo(r*.3,-r*1.22);c.lineTo(r*.42,-r*.72);c.closePath();c.fill()
 for(let i=0;i<7;i++){const a=i/7*Math.PI*2;c.beginPath();c.arc(Math.cos(a)*r*.36,r*.18+Math.sin(a)*r*.36,r*.1,0,Math.PI*2);c.fill()}
 c.restore()
}
function luchot(c,g,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle=c.fillStyle=g;c.lineWidth=6
 for(const side of [-1,1]){
  c.beginPath();const x0=side*8,x1=side*118
  c.moveTo(x0,170);c.lineTo(x0,-40);c.arc((x0+x1)/2,-40,Math.abs(x1-x0)/2,Math.PI,0,false);c.lineTo(x1,170);c.closePath();c.stroke()
 }
 c.font='bold 30px "Noto Serif Hebrew",serif';c.textAlign='center';c.textBaseline='middle'
 const L='אבגדהוזחטי'.split('')
 L.forEach((ch,i)=>{const side=i<5?1:-1,row=i%5;c.fillText(ch,side*63,-38+row*45)})
 // כתר תורה מעל הלוחות
 c.translate(0,-145);c.lineWidth=5
 c.beginPath();c.moveTo(-95,40);c.lineTo(-110,-30);c.lineTo(-55,10);c.lineTo(0,-48);c.lineTo(55,10);c.lineTo(110,-30);c.lineTo(95,40);c.closePath();c.stroke()
 for(const px of [-110,0,110])c.beginPath(),c.arc(px,px?-38:-58,10,0,Math.PI*2),c.fill()
 c.fillRect(-98,40,196,14)
 c.restore()
}
function menorah(c,g,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle=c.fillStyle=g;c.lineWidth=9;c.lineCap='round'
 c.beginPath();c.moveTo(0,-150);c.lineTo(0,150);c.stroke()
 for(const r of [45,90,135]){c.beginPath();c.moveTo(-r,-150);c.lineTo(-r,-150+r*.15);c.arc(0,-150+r*.15,r,Math.PI,0,true);c.lineTo(r,-150);c.stroke()}
 for(const px of [-135,-90,-45,0,45,90,135]){c.beginPath();c.ellipse(px,-176,9,22,0,0,Math.PI*2);c.globalAlpha=.85;c.fill();c.globalAlpha=1}
 c.beginPath();c.moveTo(-70,150);c.lineTo(70,150);c.lineTo(40,120);c.lineTo(-40,120);c.closePath();c.fill()
 c.restore()
}
function vine(c,g){
 c.save();c.strokeStyle=c.fillStyle=g;c.lineWidth=4
 for(const side of [-1,1]){c.beginPath();for(let y=170;y<=H-170;y+=6){const x=W/2+side*(W/2-140)+Math.sin(y/48)*16;y===170?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()
  for(let y=230;y<H-200;y+=150){const x=W/2+side*(W/2-140)+Math.sin(y/48)*16
   // אשכול ענבים
   for(let r=0;r<4;r++)for(let k=0;k<=3-r;k++){c.beginPath();c.arc(x-side*26+(k-(3-r)/2)*15,y+18+r*14,7,0,Math.PI*2);c.fill()}
   c.beginPath();c.ellipse(x+side*26,y-8,20,11,side*.6,0,Math.PI*2);c.stroke()}}
 c.restore()
}
function kotel(c,g,ink){
 // תבליט של אבני הכותל וחומה עם חרכים, בלי כיפות
 c.save();seed=77
 const top=H*.62
 c.fillStyle='#00000018';c.fillRect(110,top-60,W-220,H-top-50)
 c.strokeStyle=ink+'aa';c.lineWidth=3
 for(let y=top,row=0;y<H-120;y+=46,row++){c.beginPath();c.moveTo(110,y);c.lineTo(W-110,y);c.stroke()
  for(let x=110+(row%2)*55;x<W-110;x+=110+rnd()*20){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+46);c.stroke()}}
 c.fillStyle=ink+'55';for(let x=110;x<W-110;x+=56)c.fillRect(x,top-60,32,34)
 // צמחי צלף בין האבנים
 c.fillStyle='#3c5a2a';for(let i=0;i<8;i++){const x=150+rnd()*(W-300),y=top+20+rnd()*(H-top-200);c.beginPath();c.ellipse(x,y,14,8,rnd()*3,0,Math.PI*2);c.fill()}
 c.restore()
}
function micro(c,g,ink){
 // מסגרת מיקרוגרפיה: שורת "ברוך אתה" זעירה סביב השוליים
 c.save();c.fillStyle=ink;c.font='15px "Noto Serif Hebrew",serif';c.textAlign='center';c.textBaseline='middle'
 const t='בָּרוּךְ אַתָּה ה׳ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם · '.repeat(12)
 for(const [x,y,rot,len] of [[W/2,112,0,W-260],[W/2,H-112,Math.PI,W-260],[112,H/2,-Math.PI/2,H-260],[W-112,H/2,Math.PI/2,H-260]]){c.save();c.translate(x,y);c.rotate(rot);c.fillText(t,0,0,len);c.restore()}
 // מילת פתיחה מוזהבת בתוך מסגרת, כמו בכתבי יד
 c.fillStyle=g;c.fillRect(W/2-170,250,340,170);c.fillStyle='#f3e2b5';c.fillRect(W/2-156,264,312,142)
 c.fillStyle=g;c.font='bold 120px "Noto Serif Hebrew",serif';c.fillText('בָּרוּךְ',W/2,340)
 c.restore()
}
function lightLetters(c){
 c.save();seed=9;c.textAlign='center';c.textBaseline='middle'
 const L='אבגדהוזחטיכלמנסעפצקרשת'
 for(let i=0;i<70;i++){const ch=L[i%22],x=130+rnd()*(W-260),y=130+rnd()*(H-260),z=18+rnd()*40
  c.font=z+'px "Noto Serif Hebrew",serif';c.shadowColor='#ffd98a';c.shadowBlur=18;c.fillStyle='rgba(255,233,180,'+(.12+rnd()*.35)+')';c.fillText(ch,x,y)}
 c.restore()
}
function title(c,g,d){
 c.save();c.textAlign='center';c.textBaseline='middle';c.direction='rtl'
 const glow=d.motif==='light'
 const put=(t,y,z)=>{c.font='bold '+z+'px "Noto Serif Hebrew",serif'
  if(glow){c.shadowColor='#ffd98a';c.shadowBlur=30}else{c.shadowColor=d.ink?'#fff8':'#0009';c.shadowOffsetY=d.ink?-2:5;c.shadowBlur=4}
  c.fillStyle=d.ink&&!glow?d.ink:g;c.fillText(t,W/2,y,W-260)}
 const low=d.motif==='kotel'
 put('סידור',low?250:710,66);put('כוונות',low?380:850,139);put('אלישר',low?485:955,88)
 c.restore()
}
function engrave(c,d,lines,g){
 const t=(lines||[]).map(s=>(s||'').trim().slice(0,24)).filter(Boolean)
 if(!t.length)return
 c.save();c.textAlign='center';c.textBaseline='middle';c.direction='rtl'
 const y0=d.motif==='kotel'?600:d.image?1215:1130
 if(d.image||d.personal){c.fillStyle='#000a';c.beginPath();c.roundRect(W/2-330,y0-52,660,t.length*64+40,22);c.fill()}
 t.forEach((s,i)=>{c.font='600 46px "Noto Serif Hebrew",serif';c.shadowColor='#0008';c.shadowOffsetY=3;c.shadowBlur=3;c.fillStyle=d.ink&&!d.image&&!d.personal?d.ink:g;c.fillText(s,W/2,y0+i*62,W-320)})
 c.restore()
}
function paint(canvas,id,opts={}){
 const d=LIST.find(x=>x.id===id)||LIST[2]
 canvas.width=W;canvas.height=H
 const c=canvas.getContext('2d'),gold=metalGrad(c,d.metal||['#ba7427','#fff6bb','#d89f46','#fff4ac'])
 if(d.image||d.personal){
  const img=d.image?window.hxBaseCover:opts.personal
  if(img)c.drawImage(img,0,0,W,H);else{leather(c,'#2a2118');title(c,gold,{motif:''})}
  engrave(c,d,opts.engrave,gold);return canvas
 }
 leather(c,d.leather,d.id==='tahara'||d.id==='atik'||d.id==='jerusalem')
 frame(c,gold)
 if(d.motif==='luchot')luchot(c,gold,W/2,400,1.05)
 if(d.motif==='menorah')menorah(c,gold,W/2,410,1.15)
 if(d.motif==='vine'){vine(c,gold);luchot(c,gold,W/2,410,.95)}
 if(d.motif==='pomegranate'){for(let i=0;i<5;i++){c.save();c.translate(W/2+(i-2)*150,420+Math.abs(i-2)*28);pomegranate(c,gold,i===2?58:38);c.restore()}}
 if(d.motif==='kotel')kotel(c,gold,d.ink)
 if(d.motif==='micro')micro(c,gold,d.ink)
 if(d.motif==='light')lightLetters(c)
 // מגן דוד קטן בתחתית
 c.save();c.translate(W/2,H-200);c.strokeStyle=gold;c.lineWidth=5;for(const r of [0,Math.PI]){c.beginPath();for(let k=0;k<3;k++){const a=r+k*2*Math.PI/3-Math.PI/2;k?c.lineTo(Math.cos(a)*34,Math.sin(a)*34):c.moveTo(Math.cos(a)*34,Math.sin(a)*34)}c.closePath();c.stroke()}c.restore()
 title(c,gold,d)
 engrave(c,d,opts.engrave,gold)
 return canvas
}
let personalImg=null
function loadPersonal(){return new Promise(res=>{const src=shelf.heichalCoverImg;if(!src)return res(null);const i=new Image();i.onload=()=>res(personalImg=i);i.onerror=()=>res(null);i.src=src})}
// חיתוך ליחס הכריכה והקטנה במכשיר, לפני שמירה
function cropUpload(file){return new Promise((res,rej)=>{
 if(!file||!/^image\//.test(file.type)||file.size>25e6)return rej(Error('type'))
 const url=URL.createObjectURL(file),img=new Image()
 img.onload=()=>{const cw=720,ch=Math.round(cw*H/W),cv=document.createElement('canvas');cv.width=cw;cv.height=ch
  const s=Math.max(cw/img.width,ch/img.height),w=img.width*s,h=img.height*s
  cv.getContext('2d').drawImage(img,(cw-w)/2,(ch-h)/2,w,h);URL.revokeObjectURL(url)
  const data=cv.toDataURL('image/jpeg',.84);try{shelf.heichalCoverImg=data}catch{return rej(Error('quota'))}
  const out=new Image();out.onload=()=>res(personalImg=out);out.src=data}
 img.onerror=()=>rej(Error('decode'));img.src=url})}
const big=document.createElement('canvas')
function current(){return LIST.find(x=>x.id===HX.cfg.cover)||LIST[2]}
// מחיל את הכריכה הנבחרת על הספר התלת־ממדי (או על הכריכה השטוחה)
function apply(){
 const d=current()
 paint(big,d.id,{engrave:HX.cfg.engrave,personal:personalImg})
 const m=window.hxMats
 if(m){m.a.color.setHex(d.book);m.o.color.setHex(d.trim)}
 window.coverArt?.(big)
 HX.home?.flatCover(big)
}
function thumb(id,w=300){const cv=document.createElement('canvas');paint(cv,id,{engrave:HX.cfg.engrave,personal:personalImg});const t=document.createElement('canvas');t.width=w;t.height=Math.round(w*H/W);t.getContext('2d').drawImage(cv,0,0,t.width,t.height);return t}
return {LIST,paint,apply,thumb,current,cropUpload,loadPersonal,get canvas(){return big}}
})()
