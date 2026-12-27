// يولّد تقاويم الأذان والإقامة: الكويت لمدة 400 يوم (mawaqit.ics)، وبقية المدن لمدة 150 يوماً (مجلد cal). يعمل تلقائياً كل شهر
// الحساب مأخوذ من index.html نفسه، حتى تبقى الشاشة والتقويم متطابقين
const fs=require('fs'),D=__dirname+'/',html=fs.readFileSync(D+'index.html','utf8');
const cut=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);if(i<0||j<0)throw new Error('لم يوجد مقطع الحساب: '+a);return html.slice(i,j)};
const {times,GEO_CITIES,geoPlace,calFile,setC}=new Function(fs.readFileSync(D+'geo.js','utf8')+
 ";const ORDER=['fajr','sunrise','dhuhr','asr','maghrib','isha'];let C;"+cut('const METHODS=','const DEF=')+cut('/* ===== حساب المواقيت','/* ===== المحتوى')+
 ';return{times,GEO_CITIES,geoPlace,calFile,setC:c=>{C=c}}')();
const NAMES={fajr:'الفجر',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء'},IQ={fajr:20,dhuhr:15,asr:20,maghrib:10,isha:10};
const z=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),stamp=z(new Date());
// طي الأسطر الطويلة (75 بايت)
const fold=l=>{if(Buffer.byteLength(l)<=74)return l;const out=[];let cur=[],len=0;for(const ch of l){const cl=Buffer.byteLength(ch);if(len+cl>73){out.push(cur.join(''));cur=[];len=1}cur.push(ch);len+=cl}out.push(cur.join(''));return out.join('\r\n ')};
function make(c,days){
 const kw=c[1]==='KW',g=geoPlace(c[2],c[3]),file=calFile(c),tag=kw?'':'-'+file.slice(4,-4);
 setC({lat:c[2],lng:c[3],tz:0,method:g.method,asr:g.asr,cc:c[1],adjCC:'KW',adj:{fajr:0,sunrise:0,dhuhr:0,asr:1,maghrib:1,isha:0}});
 const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Almandeel//Masjid Screen//AR','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:'+(kw?'مواقيت المسجد':'مواقيت '+c[0]),'REFRESH-INTERVAL;VALUE=DURATION:P7D','X-PUBLISHED-TTL:P7D'];
 const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-1);
 for(let i=0;i<=days;i++,d.setDate(d.getDate()+1)){const t=times(new Date(d)),fri=d.getDay()===5;
  for(const k in NAMES){const a=t[k],jm=fri&&k==='dhuhr',nm=jm?'الجمعة':NAMES[k],iq=IQ[k],end=new Date(a.getTime()+(jm?30:iq)*6e4);
   if(isNaN(a))throw new Error(c[0]+' '+k);
   L.push('BEGIN:VEVENT','UID:'+z(a)+'-'+k+tag+'@masjid-screen','DTSTAMP:'+stamp,'DTSTART:'+z(a),'DTEND:'+z(end),
    'SUMMARY:'+(jm?'أذان الجمعة':'أذان '+nm),'DESCRIPTION:'+(jm?'أذان الجمعة':'الإقامة بعد '+iq+' دقيقة'),'TRANSP:TRANSPARENT',
    'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:حان الآن موعد أذان '+nm,'TRIGGER:PT0M','END:VALARM');
   if(!jm&&iq>5)L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:إقامة '+nm+' بعد 5 دقائق','TRIGGER:PT'+(iq-5)+'M','END:VALARM');
   L.push('END:VEVENT')}}
 L.push('END:VCALENDAR');fs.writeFileSync(D+file,L.map(fold).join('\r\n')+'\r\n')}
fs.mkdirSync(D+'cal',{recursive:true});make(GEO_CITIES[0],400);
const rest=GEO_CITIES.filter(c=>c[1]!=='KW');for(const c of rest)make(c,150);console.log(rest.length+1,'calendars');
