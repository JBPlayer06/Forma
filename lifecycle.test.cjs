const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const M=require('../model.js');
const source=fs.readFileSync(require.resolve('../core.js'),'utf8');
function implementation(name){
  const start=source.indexOf('function '+name+'(');
  assert.notEqual(start,-1);
  let i=source.indexOf('{',start),depth=1;
  while(depth&&++i<source.length){if(source[i]==='{')depth++;else if(source[i]==='}')depth--;}
  return source.slice(start,i+1);
}
function context(values,names){const c=vm.createContext(values);for(const name of names)vm.runInContext(implementation(name),c);return c;}

test('weekly rollover archives the old week on its original dates before replacement',()=>{
  const old={key:'2026-W35',days:Array.from({length:7},()=>({units:[],cycle:0})),moves:[]};
  old.days[6].units=[{id:'u4',training:'run',kind:'fixed',status:'done'}];
  const next={key:'2026-W36',days:Array.from({length:7},()=>({units:[],cycle:0})),moves:[]};
  const hist={};let saves=0;
  const c=context({week:old,hist,FormaModel:M,unitTraining:u=>u.training,saveHist:()=>saves++,today:()=>new Date(2026,8,6),weekKeyOf:M.weekKey,newWeek:()=>M.clone(next),saveWeek:()=>{},unitSeq:1},['syncHist','ensureWeek']);
  c.ensureWeek();
  assert.equal(hist['2026-08-30'][0].s,'done');
  assert.equal(hist['2026-09-06'],undefined);
  assert.equal(c.week.key,'2026-W36');assert.equal(saves,1);
});

test('undo history and unit ids remain valid when loading a saved week',()=>{
  const week={key:'2026-W36',days:Array.from({length:7},()=>({units:[],cycle:0})),moves:{broken:true}};
  week.days[0]={units:[{id:'u87',kind:'fixed',training:'run',status:null}]};
  const c=context({week,FormaModel:M,today:()=>new Date(2026,8,6),weekKeyOf:M.weekKey,unitSeq:1},['ensureWeek']);
  c.ensureWeek();assert.equal(c.unitSeq,88);assert.equal(week.days[0].cycle,0);assert.equal(week.moves.length,0);
});

test('rest days remain editable in the original settings renderer',()=>{
  const c=context({TR:{yoga:{name:'Yoga',icon:'yoga',cat:'flex'}},CATS:{flex:{icoCls:'blue'}}},['planDayLabel']);
  assert.equal(c.planDayLabel(null).name,'Ruhetag');
  assert.equal(c.planDayLabel('choice:tue').name,'Wahltag');
  assert.equal(c.planDayLabel('yoga').name,'Yoga');
});

test('calendar-week bars inside a month exclude days in the adjacent month',()=>{
  const c=context({
    progUnit:()=> 'month',progKeyList:()=>['2026-09'],
    periodSpan:()=>[new Date(2026,8,1),new Date(2026,8,30)],
    mondayOf:d=>{const m=new Date(d);m.setDate(m.getDate()-(m.getDay()+6)%7);return m;},
    weekKeyOf:M.weekKey,isoFromKey:k=>new Date(k+'T00:00:00'),
    hist:{'2026-08-31':[{t:'run',s:'done'}],'2026-09-01':[{t:'run',s:'done'}],'2026-10-01':[{t:'run',s:'done'}]},
    TR:{run:{cat:'cardio'}}
  },['progBuckets']);
  const bars=c.progBuckets();assert.equal(bars.cols.reduce((n,col)=>n+col.total,0),1);
  assert.equal(M.dateKey(bars.cols[0].from),'2026-09-01');
  assert.equal(M.dateKey(bars.cols.at(-1).to),'2026-09-30');
});
