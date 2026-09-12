const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../model.js');

function backup(key = '2026-W36') {
  const unit = (id, training, status = null) => ({id, kind:'fixed', training, status});
  return {
    app:'Forma', version:1,
    plan:{
      kraft:{periods:[{from:12,to:2},{from:6,to:8}],days:['hiit','choice:tue','yoga','strength','yoga','choice:wknd',null]},
      cardio:{periods:[{from:3,to:5},{from:9,to:11}],days:['run','choice:tue','yoga','run','yoga','strength','strength']}
    },
    week:{key,phase:'cardio',moves:[],days:[
      {units:[unit('u1','run','done')],cycle:0},
      {units:[{id:'u2',kind:'choice',chosen:null,status:null}],cycle:0},
      {units:[unit('u3','yoga','skip')],cycle:0},
      {units:[unit('u4','run','done'),unit('u5','hiit','done')],cycle:0},
      {units:[],cycle:0},
      {units:[unit('u6','strength')],cycle:0},
      {units:[{...unit('u7','strength'),title:'Kraft und kontrollierte Ganzkörperbewegung für einen langen Trainingstag'},unit('u8','yoga')],cycle:0}
    ]},
    prefs:{theme:'dark',autoCompletePast:false},
    lib:{cardio:[],kraft:[{typ:'uebung',name:'Testübung',tipps:['Langsam bewegen.']}],flex:[]},
    hist:{'2026-08-20':[{t:'run',s:'done'}],'2025-12-31':[{t:'yoga',s:'done'}]}
  };
}

test('ISO week boundaries and local dates survive year changes and DST', () => {
  assert.equal(M.weekKey(new Date(2021,0,1)), '2020-W53');
  assert.equal(M.dateKey(M.dateForWeek('2020-W53',6)), '2021-01-03');
  assert.equal(M.dateKey(M.dateForWeek('2026-W13',6)), '2026-03-29');
  assert.equal(M.dateKey(M.dateForWeek('2026-W44',0)), '2026-10-26');
  assert.equal(M.validDateKey('2026-02-29'), false);
  assert.equal(M.validDateKey('2024-02-29'), true);
  for(const key of ['2026-W00','2026-W54','2025-W53']) assert.equal(M.validWeek({...backup().week,key}),false);
});

test('live week supersedes historical copies without counting a training twice', () => {
  const b=backup();b.hist['2026-08-31']=[{t:'run',s:'done'},{t:'run',s:'done'}];
  const s=M.stats(b.week,b.hist);
  assert.deepEqual({done:s.done,planned:s.planned,skipped:s.skipped,unassigned:s.unassigned,total:s.total},{done:3,planned:3,skipped:1,unassigned:1,total:7});
  assert.deepEqual(s.areas,{cardio:{done:2,total:2},kraft:{done:1,total:3},flex:{done:0,total:2}});
});

test('month/year filters respect calendar boundaries of overlapping weeks', () => {
  const b=backup();
  const sept=M.stats(b.week,b.hist,{unit:'month',keys:['2026-09']});
  assert.equal(sept.done,2);assert.equal(sept.total,6);
  assert.equal(M.stats(b.week,b.hist,{unit:'month',keys:['2026-08']}).done,2);
  assert.equal(M.stats(b.week,b.hist,{unit:'year',keys:['2025']}).done,1);
  assert.equal(M.stats(b.week,b.hist,{unit:'week',keys:[new Date(2026,7,17).getTime()]}).done,1);
});

test('unrated and skipped choices keep the original category-counting semantics', () => {
  const b=backup();const u=b.week.days[1].units[0];u.chosen='yoga';
  assert.equal(M.stats(b.week,{}).areas.flex.total,2);
  u.status='done';assert.deepEqual(M.stats(b.week,{}).areas.flex,{done:1,total:3});
  u.status='skip';u.chosen=null;const s=M.stats(b.week,{});
  assert.equal(s.skipped,2);assert.equal(s.areas.flex.total,2);assert.equal(s.unassigned,0);
});

test('empty and fully complete plans produce meaningful totals without NaN', () => {
  const b=backup();b.week.days.forEach(d=>{d.units=[];});
  assert.deepEqual(M.stats(b.week,{}),{done:0,planned:0,skipped:0,unassigned:0,total:0,areas:{cardio:{done:0,total:0},kraft:{done:0,total:0},flex:{done:0,total:0}}});
  b.week.days[0].units=[{id:'u1',kind:'fixed',training:'run',status:'done'}];
  assert.equal(M.stats(b.week,{}).done,M.stats(b.week,{}).total);
});

test('original-format backups and complete Forma 2.0 backups round-trip', () => {
  const b=backup();delete b.prefs.autoCompletePast;
  assert.equal(M.parseBackup(JSON.stringify(b)).prefs.autoCompletePast,true);
  b.prefs.autoCompletePast=false;b.hist=M.entriesByDate(b.week,b.hist);
  const parsed=M.parseBackup(JSON.stringify(b));
  assert.deepEqual(parsed.week,b.week);assert.deepEqual(parsed.hist,b.hist);assert.deepEqual(parsed.lib,b.lib);
  assert.equal(parsed.prefs.autoCompletePast,false);
});

test('damaged backups are rejected before any state can be applied', () => {
  const mutations=[
    b=>{b.app='Other';}, b=>{b.plan.cardio.days.pop();}, b=>{b.plan.cardio.periods[0].from=0;},
    b=>{b.week.days[0].units[0].status='yes';}, b=>{b.week.days[1].units[0].status='done';},
    b=>{b.week.days[1].units[0].id='u1';}, b=>{b.hist['2026-02-31']=[];},
    b=>{b.hist['2026-08-20']=[{t:'unknown',s:'done'}];}, b=>{b.lib.kraft[0].tipps='wrong';}
  ];
  for(const mutate of mutations){const b=backup();mutate(b);assert.throws(()=>M.parseBackup(JSON.stringify(b)));}
  assert.throws(()=>M.parseBackup('{bad json'),/JSON/);
  const b=backup();b.week.moves={invalid:true};assert.deepEqual(M.parseBackup(JSON.stringify(b)).week.moves,[]);
});

test('storage transaction rolls back a partial failure and preserves original keys', () => {
  const keys={plan:'forma_v2_plan',week:'forma_v2_week',prefs:'forma_v2_prefs',lib:'forma_v2_lib_custom',hist:'forma_v2_hist'};
  const map=new Map([['sportapp_v1_week','original'],['forma_v2_plan','previous plan']]);
  const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
  const initial=[...map];let writes=0;const set=storage.setItem;
  storage.setItem=(k,v)=>{if(++writes===3)throw Error('quota');set(k,v);};
  assert.throws(()=>M.saveAtomically(storage,keys,backup()),/quota/);
  assert.deepEqual([...map],initial);
  storage.setItem=set;M.saveAtomically(storage,keys,backup());
  assert.equal(map.get('sportapp_v1_week'),'original');
  assert.equal(JSON.parse(map.get(keys.week)).days[3].units.length,2);
});

if(process.argv.includes('--fixture')) fs.writeFileSync(path.join(__dirname,'import-fixture.json'),JSON.stringify(backup(M.weekKey(new Date())),null,2));
