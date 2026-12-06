(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.FormaModel=api;})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const categories={run:'cardio',cycle:'cardio',strength:'kraft',hiit:'kraft',pilates:'kraft',yoga:'flex',swim:'cardio'};
const clone=x=>JSON.parse(JSON.stringify(x));
const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
function dateKey(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function weekKey(d){const x=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));x.setUTCDate(x.getUTCDate()+3-(x.getUTCDay()+6)%7);const y=x.getUTCFullYear(),a=new Date(Date.UTC(y,0,4));a.setUTCDate(a.getUTCDate()+3-(a.getUTCDay()+6)%7);return y+'-W'+String(1+Math.round((x-a)/604800000)).padStart(2,'0');}
function dateForWeek(key,day=0){const m=/^(\d{4})-W(\d{2})$/.exec(key);if(!m)return new Date(NaN);const d=new Date(+m[1],0,4);d.setDate(d.getDate()-(d.getDay()+6)%7+(+m[2]-1)*7+day);return d;}
function validDateKey(key){if(!/^\d{4}-\d{2}-\d{2}$/.test(key))return false;const [y,m,d]=key.split('-').map(Number);return dateKey(new Date(y,m-1,d))===key;}
/* Entwurf 1 (JB 03.12.2026): Perioden auf den Tag genau.
   Eine Periode bleibt {from,to} in Monaten und bekommt optional fd (erster Tag im
   Monat from) und td (letzter Tag im Monat to). Fehlen fd/td, gilt wie bisher der
   ganze Monat. So bleiben alte Plaene und Forma-2.0-Sicherungen lesbar, und eine
   Sicherung aus dem Entwurf laesst sich weiterhin in Forma 2.0 einlesen.
   Gerechnet wird mit einem Jahr zu 365 Tagen: der 29. Februar gehoert immer zur
   selben Phase wie der 28. Februar. */
const MONTH_DAYS=[31,28,31,30,31,30,31,31,30,31,30,31];
function daysIn(m){return MONTH_DAYS[m-1];}
function validPeriod(x){if(!record(x)||!Number.isInteger(x.from)||!Number.isInteger(x.to)||x.from<1||x.from>12||x.to<1||x.to>12)return false;const day=(v,m)=>v===undefined||Number.isInteger(v)&&v>=1&&v<=(m===2?29:daysIn(m));return day(x.fd,x.from)&&day(x.td,x.to);}
function periodStart(p){return {m:p.from,d:Number.isInteger(p.fd)?Math.min(p.fd,daysIn(p.from)):1};}
function periodEnd(p){return {m:p.to,d:Number.isInteger(p.td)?Math.min(p.td,daysIn(p.to)):daysIn(p.to)};}
function dayOfYear(m,d){let n=Math.min(d,daysIn(m));for(let i=1;i<m;i++)n+=MONTH_DAYS[i-1];return n;}
function fromDayOfYear(n){n=((n-1)%365+365)%365+1;let m=1;while(n>daysIn(m)){n-=daysIn(m);m++;}return {m,d:n};}
function shiftDay(day,by){return fromDayOfYear(dayOfYear(day.m,day.d)+by);}
function periodLength(p){const s=periodStart(p),e=periodEnd(p);return (dayOfYear(e.m,e.d)-dayOfYear(s.m,s.d)+365)%365+1;}
function dayInPeriod(m,d,p){const x=dayOfYear(m,d),s=periodStart(p),e=periodEnd(p),a=dayOfYear(s.m,s.d),b=dayOfYear(e.m,e.d);return a<=b?(x>=a&&x<=b):(x>=a||x<=b);}
function wholeMonths(p){const s=periodStart(p),e=periodEnd(p);return s.d===1&&e.d===daysIn(e.m);}
function phaseOn(plan,fallback,m,d){for(const src of [plan,fallback]){if(!src)continue;for(const ph of ['kraft','cardio'])for(const p of src[ph].periods)if(dayInPeriod(m,d,p))return ph;}return 'kraft';}
/* Abdeckung des Jahres: Luecken und doppelt belegte Tage als zusammenhaengende Bereiche */
function coverage(plan){const count=new Array(366).fill(0);for(const ph of ['kraft','cardio'])for(const p of plan[ph].periods){const s=periodStart(p),a=dayOfYear(s.m,s.d),len=periodLength(p);for(let i=0;i<len;i++)count[(a-1+i)%365+1]++;}
const runs=test=>{const out=[];let start=0;for(let n=1;n<=365;n++){if(test(count[n])){if(!start)start=n;}else if(start){out.push([start,n-1]);start=0;}}if(start)out.push([start,365]);if(out.length>1&&out[0][0]===1&&out.at(-1)[1]===365){out[0][0]=out.pop()[0];}return out.map(([a,b])=>({from:fromDayOfYear(a),to:fromDayOfYear(b),days:(b-a+365)%365+1}));};
const missing=runs(c=>c===0),overlap=runs(c=>c>1);return {ok:!missing.length&&!overlap.length,missing,overlap};}
function validPlan(p){return record(p)&&['kraft','cardio'].every(ph=>record(p[ph])&&Array.isArray(p[ph].periods)&&p[ph].periods.length>0&&p[ph].periods.every(validPeriod)&&Array.isArray(p[ph].days)&&p[ph].days.length===7&&p[ph].days.every(x=>x===null||Object.hasOwn(categories,x)||['choice','choice:tue','choice:wknd'].includes(x)));}
function validDays(days){const ids=new Set();return Array.isArray(days)&&days.length===7&&days.every(d=>record(d)&&Array.isArray(d.units)&&d.units.every(u=>{if(!record(u)||typeof u.id!=='string'||!u.id||ids.has(u.id)||![null,undefined,'done','skip'].includes(u.status))return false;ids.add(u.id);if(u.kind==='fixed')return Object.hasOwn(categories,u.training);return u.kind==='choice'&&(u.chosen==null||Object.hasOwn(categories,u.chosen))&&(u.status!=='done'||Object.hasOwn(categories,u.chosen));}));}
function validWeek(w){return record(w)&&typeof w.key==='string'&&/^\d{4}-W\d{2}$/.test(w.key)&&weekKey(dateForWeek(w.key))===w.key&&validDays(w.days);}
function selectedDate(key,range,currentKey){const d=new Date(key+'T12:00:00');if(!range)return weekKey(d)===currentKey;return range.keys.some(k=>range.unit==='week'?weekKey(new Date(+k))===weekKey(d):range.unit==='month'?key.slice(0,7)===String(k):key.slice(0,4)===String(k));}
function entriesByDate(week,hist){const entries=clone(hist||{});week.days.forEach((d,i)=>{entries[dateKey(dateForWeek(week.key,i))]=d.units.map(u=>({t:u.kind==='fixed'?u.training:u.chosen,s:u.status,kind:u.kind,x:!!u.added}));});return entries;}
function stats(week,hist,range=null){const result={done:0,planned:0,skipped:0,unassigned:0,total:0,areas:{cardio:{done:0,total:0},kraft:{done:0,total:0},flex:{done:0,total:0}}};for(const [date,entries] of Object.entries(entriesByDate(week,hist))){if(!selectedDate(date,range,week.key))continue;for(const e of entries){const cat=categories[e.t];if(e.s==='skip')result.skipped++;if(!cat||(e.kind==='choice'&&!e.s)){if(!e.s)result.unassigned++;continue;}/* Build 13: Zusatztrainings (x) zaehlen als erledigt, erhoehen aber das Ziel nicht */if(!e.x){result.total++;result.areas[cat].total++;}if(e.s==='done'){result.done++;result.areas[cat].done++;}else if(!e.s&&!e.x)result.planned++;}}return result;}
/* Entwurf 1: eigene App-Verknuepfungen. Bilder nur als eingebettete PNG/JPEG/WebP, Name = Kurzbefehl-Name.
   builtin nennt eine der festen sechs Apps, wenn nur deren Bilder ersetzt wurden. */
const IMG_URL=/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
function validImage(v){return v==null||typeof v==='string'&&v.length<600000&&IMG_URL.test(v);}
function validApps(list){const ids=new Set();return Array.isArray(list)&&list.length<=40&&list.every(a=>{if(!record(a)||typeof a.id!=='string'||!a.id||ids.has(a.id))return false;ids.add(a.id);return typeof a.name==='string'&&a.name.trim().length>0&&a.name.length<=60&&validImage(a.dark)&&validImage(a.light)&&(a.dark!=null||a.light!=null)&&(a.builtin===undefined||typeof a.builtin==='string');});}
function validExercise(u){return record(u)&&typeof u.name==='string'&&(!u.tipps||Array.isArray(u.tipps)&&u.tipps.every(t=>typeof t==='string'));}
function parseBackup(text){if(typeof text!=='string'||text.length>20000000)throw Error('Die Sicherung ist zu gross.');let d;try{d=JSON.parse(text);}catch(e){throw Error('Die Datei enthält keine gültige JSON-Sicherung.');}if(!record(d)||d.app!=='Forma'||d.version!==1||!validPlan(d.plan)||!validWeek(d.week))throw Error('Plan oder Trainingswoche sind beschädigt oder nicht mit Forma kompatibel.');
const hist=d.hist||{};if(!record(hist)||!Object.entries(hist).every(([date,es])=>validDateKey(date)&&Array.isArray(es)&&es.every(e=>record(e)&&[null,'done','skip'].includes(e.s)&&(Object.hasOwn(categories,e.t)||e.t==null&&e.s!=='done'))))throw Error('Die Trainingshistorie enthält ungültige Einträge.');
const lib=d.lib||{cardio:[],kraft:[],flex:[]};if(!record(lib)||!['cardio','kraft','flex'].every(c=>Array.isArray(lib[c])&&lib[c].every(u=>record(u)&&(u.typ==='training'?typeof u.titel==='string'&&Array.isArray(u.uebungen)&&u.uebungen.every(validExercise):validExercise(u)))))throw Error('Die Übungsbibliothek enthält ungültige Einträge.');
const prefs=record(d.prefs)?clone(d.prefs):{};prefs.theme=prefs.theme==='light'?'light':'dark';prefs.autoCompletePast=prefs.autoCompletePast!==false;if(!Array.isArray(prefs.choicePool))delete prefs.choicePool;else prefs.choicePool=prefs.choicePool.filter(k=>Object.hasOwn(categories,k));
const week=clone(d.week);week.days.forEach(day=>{day.cycle=Number.isInteger(day.cycle)&&day.cycle>=0?day.cycle:0;day.units.forEach(u=>{u.status=u.status||null;});});week.moves=(Array.isArray(week.moves)?week.moves:[]).filter(m=>record(m)&&typeof m.label==='string'&&validDays(m.before)).slice(-25);
return {plan:clone(d.plan),week,prefs,lib:clone(lib),hist:clone(hist),apps:validApps(d.apps)?clone(d.apps):null,profile:typeof d.profile==='string'&&validImage(d.profile)?d.profile:null,exported:typeof d.exported==='string'?d.exported:null};}
function saveAtomically(storage,keys,data){const before=Object.fromEntries(Object.entries(keys).map(([name,key])=>[key,storage.getItem(key)]));try{for(const [name,key] of Object.entries(keys))storage.setItem(key,JSON.stringify(data[name]));}catch(e){for(const [key,value] of Object.entries(before)){try{if(value===null)storage.removeItem(key);else storage.setItem(key,value);}catch(ignore){}}throw e;}}
/* Entwurf 3 (JB 04.12.2026): Zahlen fuer die neue Trainingskachel und den Fortschritt.
   phaseWeek: die wievielte Woche der laufenden Periode ein Tag ist, und wie viele Wochen sie hat.
   weekCount: Wochenstand. Ein vergangener Wahltag ohne Wahl ist «Kein Training» und zaehlt nicht mit.
   doneCount: erledigte Trainings zwischen zwei Tagesschluesseln (einschliesslich), mit Tagen und Bereichen. */
function phaseWeek(p,m,d){if(!validPeriod(p)||!dayInPeriod(m,d,p))return null;const st=periodStart(p),off=(dayOfYear(m,d)-dayOfYear(st.m,st.d)+365)%365;return {week:Math.floor(off/7)+1,weeks:Math.ceil(periodLength(p)/7)};}
function weekCount(week,todayIndex){let done=0,total=0;week.days.forEach((day,i)=>day.units.forEach(u=>{const t=u.kind==='fixed'?u.training:u.chosen;if(u.kind==='choice'&&!t&&!u.status&&i<todayIndex)return;total++;if(u.status==='done')done++;}));return {done,total};}
function doneCount(entries,fromKey,toKey){const r={done:0,days:0,cats:{cardio:0,kraft:0,flex:0}};for(const [key,list] of Object.entries(entries||{})){if(key<fromKey||key>toKey||!Array.isArray(list))continue;let n=0;for(const e of list){const cat=e&&categories[e.t];if(cat&&e.s==='done'){n++;r.cats[cat]++;}}if(n){r.done+=n;r.days++;}}return r;}
/* Entwurf 4 (JB 05.12.2026): Soll und Ist je Trainingsbereich fuer einen Zeitraum, damit der Fortschritt
   auch fuer Monat und Jahr zeigt, was ansteht und was davon gemacht ist.
   · Tage mit Eintraegen (Historie und laufende Woche) zaehlen genau wie in stats().
   · Tage nach lastKey (Sonntag der laufenden Woche) kommen aus der Vorlage des Plans, je Tag mit der Phase,
     die an seinem Datum gilt. Ein Wahltag gehoert noch keinem Bereich und zaehlt als free.
   · Vergangene Tage ohne Eintrag zaehlen nicht: dort hat die App nichts verlangt.
   due = was bis heute faellig war: alles Geplante vor heute, dazu bereits Erledigtes. */
function areaPlan(entries,plan,fallback,fromKey,toKey,todayKey,lastKey){
const r={areas:{cardio:{done:0,total:0,due:0},kraft:{done:0,total:0,due:0},flex:{done:0,total:0,due:0}},free:0};
if(!validDateKey(fromKey)||!validDateKey(toKey)||fromKey>toKey)return r;
const [y,m,d]=fromKey.split('-').map(Number);
for(let dt=new Date(y,m-1,d),n=0;n<3700;dt.setDate(dt.getDate()+1),n++){const key=dateKey(dt);if(key>toKey)break;
const list=entries?entries[key]:null;
if(Array.isArray(list)){for(const e of list){if(!record(e))continue;const cat=categories[e.t];
if(!cat||(e.kind==='choice'&&!e.s)){if(e.kind==='choice'&&!e.s&&key>=todayKey)r.free++;continue;}
const a=r.areas[cat];if(!e.x){a.total++;if(key<todayKey||e.s==='done')a.due++;}if(e.s==='done')a.done++;}}
else if(key>lastKey){const ph=phaseOn(plan,fallback,dt.getMonth()+1,dt.getDate()),src=plan&&plan[ph]&&Array.isArray(plan[ph].days)?plan:fallback;
const def=src&&src[ph]?src[ph].days[(dt.getDay()+6)%7]:null;
if(typeof def==='string'){if(def.indexOf('choice')===0)r.free++;else if(categories[def])r.areas[categories[def]].total++;}}}
return r;}
return {clone,dateKey,weekKey,dateForWeek,validPlan,validWeek,validDays,validDateKey,stats,entriesByDate,parseBackup,saveAtomically,
  validApps,validImage,daysIn,validPeriod,periodStart,periodEnd,dayOfYear,fromDayOfYear,shiftDay,periodLength,dayInPeriod,wholeMonths,phaseOn,coverage,
  phaseWeek,weekCount,doneCount,areaPlan};
});
