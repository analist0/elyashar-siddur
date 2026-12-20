s=open('Elyashar-Siddur.html').read()
def sub(x,y):
 global s
 assert x in s,x
 s=s.replace(x,y,1)
sub('function usr(j){',open('pack.js').read()+'\nfunction usr(j){')
sub('path:old.f}\n}\nfunction sourcePoint','path:old.f}\n return pack18(j)\n}\nfunction sourcePoint')
sub('||general(j)||defaults(j))','||general(j)||(item()[3]?.[j]?null:pack18(j))||defaults(j))')
sub('fillX(current?.a??pos','fillX(current?.a??usr(pos)?.a??pos')
sub('>ישר לעמידה<','>עמידה עם כוונות ✧<')
sub('onclick="optionsA()">עמידה עם','onclick="optionsA();layer18.value=\'full\';flow.checked=true;amPos.value=78">עמידה עם')
sub('<label>התחלה<select id=amPos','''<label>כוונות בזמן הקריאה<select id=layer18><option value=full>כוונות וצירופי אותיות</option><option value=simple>כוונות בלי צירופים</option><option value=off>רק הכוונות שלי</option></select></label>
<details id=learn18><summary>מקרא צבעים, רמזים ומקורות</summary>
<p>הכוונות לעיון בלב בלבד. הנוסח לקריאה נשאר בדף. לחצו על כוונה כדי לערוך עותק אישי. כוונה אישית קודמת למוכנה.</p>
<p><b style="color:white">אברהם · חסד</b>　<b style="color:#ff9398">יצחק · גבורה</b>　<b style="color:#88efb6">יעקב · תפארת</b><br>שער הכוונות, דרושי העמידה ג׳, אבות וחג״ת. הגוונים בהשראת מסורת שלושת הגוונים. בשאר הברכות הצבעים הם כלי עזר חזותי בלבד.</p>
<p>לבן לחסד, אדום לכוח ודין, ירוק לחיים ואחדות, תכלת לבקשה, זהב לשבח ותקווה וסגול לרמז.</p>
<p>שפתי תפתח ופי יגיד ← יחיד, סופי תיבות שניכרים בנוסח. אתה גבור לעולם אדני ← אגל״א, ליקוטי מוהר״ן א׳ ה׳ ו׳. חכמה בינה ודעת ← חב״ד, בדילוג על ו׳ החיבור.</p>
<p>הכוונות הקצרות הן עיבוד למשמעות נוסח עדות המזרח בספריא. לעיון בשעת הכנה ראו שו״ע או״ח ה׳, צ״ח וק״א, מגילה יז ע״ב–יח ע״א. ב״קוינו״ ראו שער הכוונות, דרושי העמידה ו׳ ושבת לא ע״א. זו בחירה ללימוד ואינה כוללת את כל ייחודי האר״י והרש״ש.</p></details>
<label>התחלה<select id=amPos''')
sub(' stop();flow.checked=continuous;', " stop();layer18.value=window.layerMode?.()||'off';flow.checked=continuous;")
sub("let mode18='off'","let mode18='off';window.layerMode=()=>mode18;window.setLayer18=v=>{mode18=v;if(v!=='off')showSaved.checked=true}")
sub(' continuous=flow.checked;amDialog.close()', ' window.setLayer18(layer18.value);continuous=flow.checked;amDialog.close()')
sub('</html>','<style>#amDialog{max-height:90dvh;overflow:auto}#learn18{font:16px/1.55 Arial;color:#ffdf93;margin:10px auto}#learn18 summary{cursor:pointer}#learn18 p{color:#fff;text-align:right}#amDialog select{max-width:100%}</style></html>')
sub('</html>',"<script>if(location.hash==='#amidah')addEventListener('load',()=>document.querySelector('#stage + section + button').click())</script></html>")
open('Amidah-Elyashar.html','w').write(s)
