// يولّد ملف تقويم الأذان والإقامة لمدة 400 يوم قادمة، ويُشغَّل تلقائياً كل شهر
// شغّله بالتوقيت المحلي: TZ=Asia/Kuwait node gen-ics.js
const ORDER=['fajr','sunrise','dhuhr','asr','maghrib','isha'];const DEF={lat:29.3759,lng:47.9774,tz:3,method:'kw',asr:1,adj:{fajr:0,sunrise:0,dhuhr:0,asr:1,maghrib:1,isha:0}};let C=DEF;const METHODS={kw:[18,17.5],uq:[18.5,'90'],mwl:[18,17],eg:[19.5,17.5]};
/* ===== حساب المواقيت (خوارزمية فلكية قياسية) ===== */
const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
const fix=(a,b)=>{a=a-b*Math.floor(a/b);return a<0?a+b:a};
const sin=d=>Math.sin(rad(d)),cos=d=>Math.cos(rad(d)),tan=d=>Math.tan(rad(d));
const asin=x=>deg(Math.asin(x)),acos=x=>deg(Math.acos(Math.max(-1,Math.min(1,x)))),atan2=(y,x)=>deg(Math.atan2(y,x)),acot=x=>deg(Math.atan(1/x));
function julian(y,m,d){if(m<=2){y--;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function sunPos(jd){const D=jd-2451545,g=fix(357.529+.98560028*D,360),q=fix(280.459+.98564736*D,360),L=fix(q+1.915*sin(g)+.020*sin(2*g),360),e=23.439-.00000036*D,RA=atan2(cos(e)*sin(L),cos(L))/15;return{decl:asin(sin(e)*sin(L)),eqt:q/15-fix(RA,24)}}
function times(date){
 const y=date.getFullYear(),m=date.getMonth()+1,d=date.getDate(),lat=+C.lat,lng=+C.lng,tz=+C.tz;
 const jd=julian(y,m,d)-lng/(15*24);
 const mid=t=>fix(12-sunPos(jd+t).eqt,24);
 const ang=(a,t,ccw)=>{const de=sunPos(jd+t).decl,T=acos((-sin(a)-sin(de)*sin(lat))/(cos(de)*cos(lat)))/15;return mid(t)+(ccw?-T:T)};
 const [fa,ia]=METHODS[C.method]||METHODS.kw;
 let t={fajr:5,sunrise:6,dhuhr:12,asr:13,maghrib:18,isha:18};
 for(let i=0;i<2;i++){const h={};for(const k in t)h[k]=t[k]/24;
  const de=sunPos(jd+h.asr).decl;
  t={fajr:ang(fa,h.fajr,1),sunrise:ang(.833,h.sunrise,1),dhuhr:mid(h.dhuhr),
   asr:ang(-acot(+C.asr+tan(Math.abs(lat-de))),h.asr,0),maghrib:ang(.833,h.maghrib,0),
   isha:typeof ia==='string'?0:ang(ia,h.isha,0)}}
 if(typeof ia==='string')t.isha=t.maghrib+ +ia/60;
 const base=new Date(y,m-1,d).getTime(),out={};
 for(const k of ORDER){const hrs=t[k]+tz-lng/15;out[k]=new Date(Math.ceil((base+hrs*36e5)/6e4)*6e4+(+C.adj[k]||0)*6e4)}
 // تصحيح فرق توقيت الجهاز عن توقيت المسجد
 const off=(-date.getTimezoneOffset()/60-tz)*36e5;for(const k of ORDER)out[k]=new Date(out[k].getTime()+off);
 return out}

/* ===== المحتوى ===== */
const RAWATIB={fajr:'ركعتان قبل صلاة الفجر — «ركعتا الفجر خيرٌ من الدنيا وما فيها» (رواه مسلم)',
 dhuhr:'أربع ركعات قبل الظهر، وركعتان بعدها',
 asr:'ليس للعصر سنة راتبة، ويُستحب أربع قبلها — «رحم الله امرأً صلى قبل العصر أربعاً» (رواه أبو داود والترمذي)',
 maghrib:'ركعتان بعد صلاة المغرب',isha:'ركعتان بعد صلاة العشاء',
 jumuah:'بعد الجمعة: أربع ركعات في المسجد أو ركعتان في البيت'};
const QABL={fajr:'صلِّ ركعتي الفجر قبل الإقامة',dhuhr:'صلِّ أربع ركعات قبل الظهر',asr:'يُستحب أربع ركعات قبل العصر',maghrib:'«صلُّوا قبل المغرب» (رواه البخاري) — ركعتان لمن شاء',isha:'«بين كل أذانين صلاة» (متفق عليه)'};
const BAAD={fajr:null,dhuhr:'ركعتان بعد الظهر',asr:null,maghrib:'ركعتان بعد المغرب',isha:'ركعتان بعد العشاء'};
const CARDS=[
 {t:'آية',x:'﴿إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا﴾',s:'سورة النساء: 103'},
 {t:'آية',x:'﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾',s:'سورة الرعد: 28'},
 {t:'آية',x:'﴿فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ﴾',s:'سورة البقرة: 152'},
 {t:'آية',x:'﴿حَافِظُوا عَلَى الصَّلَوَاتِ وَالصَّلَاةِ الْوُسْطَىٰ وَقُومُوا لِلَّهِ قَانِتِينَ﴾',s:'سورة البقرة: 238'},
 {t:'حديث',x:'«من صلّى اثنتي عشرة ركعة في يوم وليلة بُني له بهنّ بيتٌ في الجنة»',s:'رواه مسلم'},
 {t:'حديث',x:'«كلمتان خفيفتان على اللسان، ثقيلتان في الميزان، حبيبتان إلى الرحمن: سبحان الله وبحمده، سبحان الله العظيم»',s:'متفق عليه'},
 {t:'حديث',x:'«اقرؤوا القرآن؛ فإنه يأتي يوم القيامة شفيعاً لأصحابه»',s:'رواه مسلم'}];
const WAIT=[
 {t:'بين الأذان والإقامة',x:'«الدعاء لا يُردّ بين الأذان والإقامة»',s:'رواه أبو داود والترمذي'},
 {t:'اغتنم وقتك',x:'اشغل انتظارك بقراءة القرآن وذكر الله: سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر',s:''},
 {t:'تذكير',x:'«لا يزال أحدكم في صلاة ما دامت الصلاة تحبسه»',s:'متفق عليه'},
 {t:'تذكير',x:'فضلاً، أغلق هاتفك أو اجعله صامتاً قبل الإقامة',s:''}];
const ADHKAR=[
 {x:'أستغفر الله، أستغفر الله، أستغفر الله',s:'ثلاثاً'},
 {x:'اللهم أنت السلام ومنك السلام، تباركت يا ذا الجلال والإكرام',s:'رواه مسلم'},
 {x:'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير، اللهم لا مانع لما أعطيت، ولا معطي لما منعت، ولا ينفع ذا الجدّ منك الجدّ',s:'متفق عليه'},
 {x:'سبحان الله ٣٣ — الحمد لله ٣٣ — الله أكبر ٣٣<br>وتمام المائة: لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير',s:'رواه مسلم'},
 {x:'﴿اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ﴾',s:'آية الكرسي'},
 {x:'قراءة سورة الإخلاص والمعوذتين',s:'ثلاثاً بعد الفجر والمغرب، ومرة بعد بقية الصلوات'}];
const FM={x:'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، يُحيي ويُميت وهو على كل شيء قدير',s:'عشر مرات بعد الفجر والمغرب'};
const DUA_ADHAN='اللهم ربَّ هذه الدعوة التامة، والصلاة القائمة، آتِ محمداً الوسيلة والفضيلة، وابعثه مقاماً محموداً الذي وعدته';

/* ===== أدوات العرض ===== */
const $=i=>document.getElementById(i);
const fmt=(d,sec)=>{let h=d.getHours()%12||12,m=String(d.getMinutes()).padStart(2,'0');return h+':'+m+(sec?':'+String(d.getSeconds()).padStart(2,'0'):'')};
const ap=d=>d.getHours()<12?'ص':'م';
const durT=ms=>{ms=Math.max(0,ms);const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?`${h}<small>ساعة</small>${m}<small>دقيقة</small>`:m?`${m}<small>دقيقة</small>${x}<small>ثانية</small>`:`${x}<small>ثانية</small>`};
function nextFriday(n){for(let i=0;i<8;i++){const d=new Date(n);d.setDate(d.getDate()+i);d.setHours(12,0,0,0);if(d.getDay()!==5)continue;const a=times(d).dhuhr;if(a.getTime()+C.jumuah*6e4>n.getTime())return a}return null}
const dur=ms=>{ms=Math.max(0,ms);const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60,p=n=>String(n).padStart(2,'0');return (h?h+':':'')+p(m)+':'+p(x)};
const hijriF=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const gregF=new Intl.DateTimeFormat('ar-KW-u-nu-latn',{day:'numeric',month:'long',year:'numeric'});


const NAMES={fajr:'الفجر',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء'};
const IQ={fajr:20,dhuhr:15,asr:20,maghrib:10,isha:10};
const z=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Almandeel//Masjid Screen//AR','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:مواقيت المسجد','X-WR-TIMEZONE:Asia/Kuwait','REFRESH-INTERVAL;VALUE=DURATION:P7D','X-PUBLISHED-TTL:P7D'];
const stamp=z(new Date());let n=0;
const S=new Date();S.setHours(12,0,0,0);S.setDate(S.getDate()-1);const E=new Date(S);E.setDate(E.getDate()+400);
for(let d=new Date(S);d<=E;d.setDate(d.getDate()+1)){
 const t=times(new Date(d)),fri=d.getDay()===5;
 for(const k of Object.keys(NAMES)){
  const a=t[k],jm=fri&&k==='dhuhr',nm=jm?'الجمعة':NAMES[k],iq=IQ[k],end=new Date(a.getTime()+(jm?30:iq)*6e4);
  L.push('BEGIN:VEVENT','UID:'+z(a)+'-'+k+'@masjid-screen','DTSTAMP:'+stamp,'DTSTART:'+z(a),'DTEND:'+z(end),
   'SUMMARY:'+(jm?'أذان الجمعة':'أذان '+nm),'DESCRIPTION:'+(jm?'أذان الجمعة':'الإقامة بعد '+iq+' دقيقة'),'TRANSP:TRANSPARENT',
   'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:حان الآن موعد أذان '+nm,'TRIGGER:PT0M','END:VALARM');
  if(!jm&&iq>5)L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:إقامة '+nm+' بعد 5 دقائق','TRIGGER:PT'+(iq-5)+'M','END:VALARM');
  L.push('END:VEVENT');n++}}
L.push('END:VCALENDAR');
// fold long lines (75 octets)
const fold=l=>{const b=Buffer.from(l);if(b.length<=74)return l;const out=[];let cur=[],len=0;for(const ch of l){const cl=Buffer.byteLength(ch);if(len+cl>73){out.push(cur.join(''));cur=[];len=1}cur.push(ch);len+=cl}out.push(cur.join(''));return out.join('\r\n ')};
require('fs').writeFileSync(__dirname+'/mawaqit.ics',L.map(fold).join('\r\n')+'\r\n');console.log(n,'events');
