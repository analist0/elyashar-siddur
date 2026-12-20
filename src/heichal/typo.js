// היכל · כתב ותצוגה: גופנים מובנים, גודל ומרווח שורות
HX.typo=(()=>{
const SERIF="serif",SANS="sans-serif"
const FONTS=[
 {id:'',name:'ברירת מחדל',css:''},
 {id:'frank',name:'פרנק רוהל · סריף קלאסי',css:`'HX Frank',${SERIF}`},
 {id:'david',name:'דוד · סריף בסגנון דפוס',css:`'HX David',${SERIF}`},
 {id:'miriam',name:'מרים · סריף נקי',css:`'HX Miriam',${SERIF}`},
 {id:'noto',name:'נוטו סריף · קריא ומנוקד',css:`'HX Noto',${SERIF}`},
 {id:'alef',name:'אלף · חצי סריף',css:`'HX Alef',${SANS}`},
 {id:'assistant',name:'אסיסטנט · סאנס',css:`'HX Assistant',${SANS}`},
 {id:'heebo',name:'היבו · סאנס מודרני',css:`'HX Heebo',${SANS}`},
 {id:'rubik',name:'רוביק · סאנס עגול',css:`'HX Rubik',${SANS}`}
]
const LH=[['','ברירת מחדל'],['1.7','צפוף'],['2.1','רגיל'],['2.5','מרווח'],['3','מרווח מאוד']]
function apply(){
 const f=FONTS.find(x=>x.id===HX.cfg.font)||FONTS[0],r=document.documentElement.style,b=document.body.classList
 r.setProperty('--hxfont',f.css);b.toggle('hx-fontx',!!f.id)
 r.setProperty('--hxlh',HX.cfg.lh||'');b.toggle('hx-lhx',!!HX.cfg.lh)
 if(f.id)document.fonts?.load?.(`16px "HX ${({frank:'Frank',david:'David',miriam:'Miriam',noto:'Noto',alef:'Alef',assistant:'Assistant',heebo:'Heebo',rubik:'Rubik'})[f.id]}"`).catch(()=>{})
}
// גודל הכתב קיים בסידור כרשימה קבועה: מוסיפים ערך מותאם ומפעילים את אותו מנגנון
function setSel(id,v){const s=$id(id);if(!s)return;v=String(v);if(![...s.options].some(o=>o.value===v||o.text===v)){const o=new Option(v,v);const at=[...s.options].find(x=>+x.value>+v);at?s.insertBefore(o,at):s.add(o)}
 s.value=v;s.dispatchEvent(new Event('change'))}
function init(){let p={};try{p=JSON.parse(shelf.heichalView||'{}')}catch{}
 for(const id of ['fontA','fontB'])if(p[id]&&$id(id)&&$id(id).value!==String(p[id]))setSel(id,p[id])
 apply()}
return {FONTS,LH,apply,init,setSel}
})()
