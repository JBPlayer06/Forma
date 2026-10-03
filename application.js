'use strict';
const AREA_ORDER=['cardio','kraft','flex'];
const AREA_ICONS={cardio:'figure.run',kraft:'figure.strengthtraining.traditional',flex:'figure.flexibility'};
const DETAILS={run:'Draussen in Bewegung',cycle:'Zeit für deine Ausdauer',strength:'Dein Ganzkörpertraining',hiit:'Deine nächste Einheit',pilates:'Bewegung mit Kontrolle',yoga:'Raum für Beweglichkeit',swim:'Ausdauer im Wasser'};
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const node=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
const button=(cls,label,action)=>{const el=node('button',cls,label);el.type='button';el.onclick=action;return el;};
const trainingName=u=>u.title||TR[unitTraining(u)]?.name||'Wahltag';
const phaseFlag='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 20V4m0 1c5-4 9 4 14 0v9c-5 4-9-4-14 0"/></svg>';
const reminderIcon='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>';
const trainingDialog=document.getElementById('trainingDialog');
let dialogReturnTo=null;
function storageProblem(){document.getElementById('storageError').hidden=false;}
function announce(text){document.getElementById('announcer').textContent=text;}
let toastTimer;
function showToast(text,undoable=false){clearTimeout(toastTimer);const toast=document.getElementById('statusToast');toast.querySelector('span').textContent=text;document.getElementById('actionUndo').hidden=!undoable;toast.hidden=false;announce(text);toastTimer=setTimeout(()=>{toast.hidden=true;},6500);}
function refreshViews(){showToday();renderWeekView();renderProgress();updateBadges();updatePlusFab();}
function changeWeek(label,mutate){pushMove(label);mutate();saveWeek();refreshViews();showToast(label,true);}
function undoLast(){const m=week.moves.pop();if(!m)return;week.days=m.before;saveWeek();refreshViews();showToast('Änderung rückgängig gemacht',week.moves.length>0);}
document.getElementById('actionUndo').onclick=undoLast;
document.getElementById('undoBtn').onclick=undoLast;
document.getElementById('dismissToast').onclick=()=>{document.getElementById('statusToast').hidden=true;};
function updateUndoBar(){undoBar.classList.add('hidden');}
function setUnitStatus(id,status){const entry=unitById(id);if(!entry)return;if(status==='done'&&!TR[unitTraining(entry.unit)]){openTrainingPicker(entry.unit,entry.day,false,true);return;}closeTrainingDialog();changeWeek(trainingName(entry.unit)+(status==='done'?' erledigt':status==='skip'?' ausgelassen':': Bewertung zurückgenommen'),()=>{entry.unit.status=status;week.days[entry.day].cycle=0;});}
function daysStrip(){const strip=node('div','days-strip');strip.setAttribute('role','group');strip.setAttribute('aria-label','Tage dieser Woche');week.days.forEach((day,i)=>{const done=day.units.some(u=>u.status==='done');const b=button('day-pill'+(done?' done':'')+(i===todayIdx()?' selected':''),'',()=>openTrainingDay(i));b.setAttribute('aria-label',DAY_NAMES[i]+', '+fmtDate(dateOfDay(i))+(i===todayIdx()?'. Heute':'')+(done?'. Trainiert':''));b.appendChild(node('span','',DAY_SHORT[i]));const n=node('span','day-number');if(done&&i!==todayIdx())n.innerHTML=svgStroke('check',18,2.4);else n.textContent=dateOfDay(i).getDate();b.appendChild(n);strip.appendChild(b);});return strip;}
function renderPhaseBar(){const info=currentPhaseInfo(),bar=document.getElementById('phbar');bar.replaceChildren();const b=button('phase-row','',openSettings);b.setAttribute('aria-label','Trainingsphase und Plan ansehen');const symbol=node('span','phase-icon');symbol.innerHTML=phaseFlag;const copy=node('span','phase-copy');copy.appendChild(node('strong','',(info.num?'Phase '+info.num+' · ':'')+info.label));copy.appendChild(node('small','',info.span));b.append(symbol,copy);b.insertAdjacentHTML('beforeend',svgStroke('chevR',15,1.8));bar.appendChild(b);}
function trainingActions(unit){
  const actions=node('div','training-actions');
  if(unit.status){
    actions.appendChild(button('secondary-action','Bewertung zurücknehmen',()=>setUnitStatus(unit.id,null)));
    if(unit.status==='skip'){
      const done=button('skip-action','',()=>setUnitStatus(unit.id,'done'));
      done.setAttribute('aria-label','Als erledigt markieren');done.innerHTML=svgStroke('check',20,2.5);actions.appendChild(done);
    }
    return actions;
  }
  const hasTraining=!!TR[unitTraining(unit)];
  const done=button('primary-action','',()=>{
    if(hasTraining)setUnitStatus(unit.id,'done');
    else{const entry=unitById(unit.id);if(entry)openTrainingPicker(unit,entry.day,false,entry.day<todayIdx());}
  });
  done.innerHTML=(hasTraining?svgStroke('check',19,2.3):'')+'<span>'+(hasTraining?'Training abschliessen':'Jetzt wählen')+'</span>';
  const skip=button('skip-action','',()=>setUnitStatus(unit.id,'skip'));
  skip.setAttribute('aria-label',trainingName(unit)+' auslassen');skip.innerHTML=svgStroke('x',20,2.1);
  actions.append(done,skip);return actions;
}
function buildDayCard(dayIdx){const card=node('section','training-card'),day=week.days[dayIdx],unit=frontUnit(dayIdx);if(!unit){const rest=node('div','training-rest');rest.appendChild(ico('figure.flexibility','ic-blue'));rest.appendChild(node('h2','','Heute ist Ruhetag.'));rest.appendChild(node('p','','Ein bisschen Raum zwischen deinen Trainings.'));rest.appendChild(button('secondary-action','Training hinzufügen',()=>openTrainingPicker(null,dayIdx,true)));card.appendChild(rest);return card;}const t=unitTraining(unit),type=TR[t];const top=node('div','training-topline');top.appendChild(node('span','',unit.status==='done'?'Gut gemacht.':unit.status==='skip'?'Heute ausgelassen':'Dein nächstes Training'));const state=node('span','training-status '+(unit.status||''),unit.status==='done'?'Erledigt':unit.status==='skip'?'Ausgelassen':type?'Geplant':'Wahltag');top.appendChild(state);card.appendChild(top);const heading=node('div','training-heading'),copy=node('div','training-copy');copy.appendChild(node('h2',type&&trainingName(unit).length>32?'long-title':'',type?trainingName(unit):'Worauf hast du Lust?'));copy.appendChild(node('p','',type?DETAILS[t]:'Wähle dein Training für heute.'));heading.appendChild(copy);if(type){card.style.setProperty('--category',CATS[type.cat].color);const symbol=button('sport-symbol','',()=>openLibrary(type.cat));symbol.setAttribute('aria-label','Übungen '+CATS[type.cat].label+' öffnen');symbol.appendChild(ico(type.icon));heading.appendChild(symbol);}card.appendChild(heading);card.appendChild(trainingActions(unit));if(day.units.length>1||unit.kind==='choice'){const extra=node('div','training-extras');if(day.units.length>1)extra.appendChild(button('','Alle '+day.units.length+' Trainings heute ansehen',()=>openTrainingDay(dayIdx)));else extra.appendChild(button('','Training neu wählen',()=>openTrainingPicker(unit,dayIdx)));card.appendChild(extra);}return card;}
function showToday(){document.getElementById('todayDays').replaceChildren(daysStrip());stage.replaceChildren(buildDayCard(todayIdx()));currentCard=stage.firstElementChild;renderPhaseBar();renderReminder();saveSnapshot();updateTopTitle();}
document.getElementById('weekDetails').onclick=()=>{progRange=null;switchTab('progress');};
function missedUnits(){const list=[];week.days.forEach((d,i)=>{if(i<todayIdx())d.units.forEach(unit=>{if(unit.kind==='choice'&&!unit.status)list.push({unit,day:i});});});return list;}
function renderReminder(){const bar=document.getElementById('todayReminder'),n=missedUnits().length;bar.replaceChildren();if(!n)return;const symbol=node('span','reminder-symbol');symbol.innerHTML=reminderIcon;const label=node('span','',n+' Wahltag'+(n===1?'':'e')+' noch offen');const later=prefs.deferredWeek===week.key;if(later){label.appendChild(document.createElement('br'));label.appendChild(document.createTextNode('Für später vorgemerkt'));}bar.append(symbol,label,button('',later?'Ansehen':'Jetzt bewerten',showReminderDialog));}
function updateBadges(){const n=missedUnits().length,badge=document.querySelector('.tab[data-tab=week] .tab-badge');badge.hidden=!n;badge.textContent=n;document.querySelector('.tab[data-tab=week]').setAttribute('aria-label','Woche'+(n?', '+n+' offener Wahltag'+(n>1?'e':''):''));renderReminder();}
function showReminderDialog(){const m=missedUnits()[0];if(m)openTrainingPicker(m.unit,m.day,false,true);}
function deferReminder(){prefs.deferredWeek=week.key;saveJSON(K.prefs,prefs);closeTrainingDialog();renderReminder();announce('Wahltag für später vorgemerkt.');}
function renderWeekView(){if(weekDrag.cancel)weekDrag.cancel();document.getElementById('weekRange').textContent=fmtDate(dateOfDay(0))+' bis '+fmtDate(dateOfDay(6));document.getElementById('weekHead').replaceChildren(daysStrip());const card=node('div','wcard');for(let i=0;i<7;i++)card.appendChild(buildWeekRow(i));weekList.replaceChildren(card);updateUndoBar();updateTopTitle();}
function buildWeekRow(i){const day=week.days[i],unit=frontUnit(i),type=unit&&TR[unitTraining(unit)];const row=node('div','wrow'+(i===todayIdx()?' today-row':''));row.dataset.day=i;const date=node('div','wd');date.append(node('strong','',DAY_SHORT[i]),node('small','',dateOfDay(i).getDate()));row.appendChild(date);const symbol=node('span','week-icon');symbol.appendChild(ico(type?type.icon:'figure.flexibility',type?CATS[type.cat].icoCls:'ic-dim'));row.appendChild(symbol);const info=button('week-info','',()=>{if(!dragMoved)openTrainingDay(i);});info.setAttribute('aria-label',DAY_NAMES[i]+': '+(unit?trainingName(unit):'Ruhetag')+'. Details ansehen');info.appendChild(node('strong','',unit?trainingName(unit):'Ruhetag'));let cap=!unit?'Zeit für eine Pause':unit.status==='done'?'Erledigt':unit.status==='skip'?'Ausgelassen':!type?'Training noch wählen':i<todayIdx()?'Noch offen':i===todayIdx()?'Heute geplant':'Geplant';if(day.units.length>1)cap+=' · '+day.units.length+' Trainings';info.appendChild(node('small','',cap));row.appendChild(info);if(unit){const box=node('div','wstat'),st=button('week-status-button','',()=>openTrainingDay(i));st.setAttribute('aria-label',DAY_NAMES[i]+': Trainingsstatus ändern');const mark=node('span','status-mark '+(!type&&!unit.status?'choice':unit.status||''));if(unit.status==='done')mark.innerHTML=svgStroke('check',19,2.5);else if(unit.status==='skip')mark.innerHTML=svgStroke('x',18,2);else if(!type)mark.textContent='?';st.appendChild(mark);box.appendChild(st);row.appendChild(box);attachDrag(row,i);}return row;}
const originalStack=stackUnit,originalInsert=insertUnit;
stackUnit=function(id,from,to){if(from===to)return;originalStack(id,from,to);showToast(week.moves.at(-1).label,true);};
insertUnit=function(id,from,gap){originalInsert(id,from,gap);if(week.moves.length)showToast(week.moves.at(-1).label,true);};
function renderProgress(){const stats=FormaModel.stats(week,hist,progRange),u=progUnit();document.getElementById('progRange').textContent=progSpanText();const seg=document.getElementById('progSeg');seg.replaceChildren();[['week','Woche'],['month','Monat'],['year','Jahr']].forEach(([key,label])=>{const b=button(key===u?'on':'',label,()=>setProgUnit(key));b.setAttribute('aria-pressed',String(key===u));seg.appendChild(b);});const bk=progBuckets(),max=Math.max(2,Math.ceil(bk.max/2)*2),title=!progRange?'Diese Woche':u==='month'?'Im gewählten Monat'+(progRange.keys.length>1?'szeitraum':''):u==='year'?'Im gewählten Jahreszeitraum':'Im gewählten Zeitraum';const chart=document.getElementById('progChart');chart.innerHTML='<p class="progress-eyebrow">'+esc(title)+'</p><h2 class="progress-heading"><strong>'+stats.done+'</strong><span>Training'+(stats.done===1?'':'s')+'<br>erledigt</span></h2><div class="chart-heading"><h3>'+({week:'Dein Wochenverlauf',month:'Dein Monatsverlauf',year:'Dein Jahresverlauf'}[u])+'</h3><span>Einheiten</span></div><div class="chart-plot" role="img" aria-label="Erledigte Trainings: '+esc(bk.cols.map(c=>c.label+': '+c.total).join(', '))+'"><div class="chart-grid" aria-hidden="true"><div><span>'+max+'</span></div><div><span>'+max/2+'</span></div><div><span>0</span></div></div>'+bk.cols.map(c=>'<div class="chart-col'+(c.now?' now':'')+'"><div class="chart-bar" style="height:'+Math.max(2,c.total/max*100)+'%">'+AREA_ORDER.map(cat=>c.parts[cat]?'<i style="--category:'+CATS[cat].color+';height:'+c.parts[cat]/c.total*100+'%"></i>':'').join('')+'</div><span class="chart-label">'+esc(c.label)+'</span></div>').join('')+'</div>';const plot=chart.querySelector('.chart-plot'),scroll=node('div','chart-scroll');plot.replaceWith(scroll);scroll.appendChild(plot);if(bk.cols.length>12){scroll.tabIndex=0;scroll.setAttribute('aria-label','Diagramm horizontal verschieben');}if(bk.cols.length>12)chart.querySelector('.chart-plot').style.minWidth=(bk.cols.length*30)+'px';const area=document.getElementById('progAreas');area.innerHTML='<h2>Deine Trainingsbereiche</h2>';AREA_ORDER.forEach(cat=>{const p=stats.areas[cat],row=node('div','area-row');row.style.setProperty('--category',CATS[cat].color);row.appendChild(ico(AREA_ICONS[cat]));const d=node('div','area-detail');d.innerHTML='<div class="area-label"><h3>'+CATS[cat].label+'</h3><span>'+(p.total?'<strong>'+p.done+'</strong> / '+p.total:p.done?'<strong>'+p.done+'</strong> zusätzlich':'Keine Einheiten')+'</span></div><div class="area-track" role="img" aria-label="'+CATS[cat].label+': '+(p.total?p.done+' von '+p.total+' Einheiten erledigt':p.done?p.done+' zusätzliche Einheit'+(p.done>1?'en':'')+' erledigt':'Keine Einheiten')+'"><i style="width:'+(p.total?Math.min(100,p.done/p.total*100):p.done?100:0)+'%"></i></div>';row.appendChild(d);area.appendChild(row);});updateTopTitle();}
function updatePlusFab(){const active=document.querySelector('.view.active')?.id;plusFab.hidden=false;if(active==='view-today'){plusFab.innerHTML=svgStroke('plus',26,4.2);plusFab.setAttribute('aria-label','Training hinzufügen');plusFab.onclick=()=>openTrainingPicker(null,todayIdx(),true);}else if(active==='view-week'){plusFab.replaceChildren(ico('calendar'));plusFab.setAttribute('aria-label','Kalender öffnen');plusFab.onclick=openCalendar;}else{plusFab.innerHTML=svgStroke('filter',24,3.2);plusFab.setAttribute('aria-label','Zeitraum wählen');plusFab.onclick=openRangePicker;}}
function openTrainingDialog(title,body,caption=''){
  if(!trainingDialog.open)dialogReturnTo=document.activeElement;
  trainingDialog.replaceChildren();
  const head=node('header','dialog-header'),copy=node('div','dialog-title');
  const heading=node('h2','',title);heading.id='trainingDialogTitle';copy.appendChild(heading);
  if(caption)copy.appendChild(node('p','dialog-caption',caption));
  const close=xBtn(closeTrainingDialog);head.append(copy,close);trainingDialog.append(head,body);
  if(!trainingDialog.open)trainingDialog.showModal();
  close.focus({preventScroll:true});
}
function closeTrainingDialog(){if(trainingDialog.open)trainingDialog.close();}
trainingDialog.addEventListener('close',()=>{if(trainingDialog.open)return;if(dialogReturnTo?.isConnected)dialogReturnTo.focus({preventScroll:true});else document.getElementById('settingsBtn').focus({preventScroll:true});});
trainingDialog.addEventListener('click',e=>{if(e.target===trainingDialog){const r=trainingDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeTrainingDialog();}});
function trainingToolIcon(kind){
  const paths={edit:'M4 20l4-1L20 7l-4-4L4 15v5M13 6l4 4',move:'M5 7h14m-4-4l4 4-4 4M19 17H5m4-4l-4 4 4 4'};
  return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[kind]+'"/></svg>';
}
function openTrainingDay(dayIndex){
  const day=week.days[dayIndex],body=node('div','dialog-body training-day-body');
  for(const unit of day.units){
    const section=node('section','dialog-unit'),type=TR[unitTraining(unit)],head=node('div','dialog-unit-head');
    section.dataset.unitId=unit.id;
    head.appendChild(ico(type?type.icon:'figure.flexibility',type?CATS[type.cat].icoCls:'ic-dim'));
    const copy=node('div','dialog-training-copy');
    copy.append(node('h3','',trainingName(unit)),node('p','',unit.status==='done'?'Erledigt':unit.status==='skip'?'Ausgelassen':'Geplant'));
    head.appendChild(copy);
    if(unit.status==='done')head.appendChild(node('p','completion-note','Training abgeschlossen. Gut gemacht.'));
    section.appendChild(head);
    const actions=trainingActions(unit);
    // Keep the day visible after a rating so the completion message has its place.
    actions.querySelectorAll('button').forEach(b=>{
      const action=b.onclick;
      b.onclick=()=>{const returnTo=dialogReturnTo;action();if(!trainingDialog.open){openTrainingDay(dayIndex);dialogReturnTo=returnTo;[...trainingDialog.querySelectorAll('.dialog-unit')].find(el=>el.dataset.unitId===unit.id)?.querySelector('.training-actions button')?.focus({preventScroll:true});}};
    });
    section.appendChild(actions);
    const tools=node('div','dialog-tools');
    for(const [kind,label,action] of [
      ['edit','Training ändern',()=>openTrainingPicker(unit,dayIndex)],
      ['move','Verschieben',()=>openMovePicker(unit,dayIndex)]
    ]){
      const b=button('', '',action);b.innerHTML=trainingToolIcon(kind);b.appendChild(node('span','',label));tools.appendChild(b);
    }
    if(unit.added)tools.appendChild(button('remove-training','Entfernen',()=>{
      closeTrainingDialog();changeWeek(trainingName(unit)+' entfernt',()=>{day.units=day.units.filter(u=>u.id!==unit.id);day.cycle=0;});
    }));
    section.appendChild(tools);body.appendChild(section);
  }
  if(!day.units.length)body.appendChild(node('p','dialog-rest','Zeit zum Erholen. Wenn du möchtest, kannst du ein Training hinzufügen.'));
  const add=button('secondary-action dialog-add','',()=>openTrainingPicker(null,dayIndex,true));
  add.innerHTML=svgStroke('plus',20,1.8);add.appendChild(node('span','','Training hinzufügen'));body.appendChild(add);
  openTrainingDialog(DAY_NAMES[dayIndex],body,fmtDate(dateOfDay(dayIndex))+' · '+(day.units.length?day.units.length+' Training'+(day.units.length>1?'s':''):'Ruhetag'));
}
function openTrainingPicker(unit,day,adding=false,rate=false){let selected=unit?unitTraining(unit)||null:null;const body=node('div','dialog-body');body.appendChild(node('p','dialog-caption',DAY_NAMES[day]+', '+fmtDate(dateOfDay(day))+(rate?' · Welches Training hast du gemacht?':'')));const choices=node('div','choice-grid training-choice-list');choices.setAttribute('role','group');choices.setAttribute('aria-label','Training auswählen');const keys=unit?.kind==='choice'?choicePool():Object.keys(TR);const confirm=button('primary-action',rate?'Als erledigt erfassen':adding?'Training hinzufügen':'Auswahl übernehmen',()=>{if(!selected)return;closeTrainingDialog();changeWeek(adding?TR[selected].name+' hinzugefügt':rate?'Wahltag erfasst':'Training geändert',()=>{if(adding)week.days[day].units.push({id:'u'+unitSeq++,kind:'fixed',training:selected,status:null,origDay:day,added:true});else{if(unit.kind==='choice')unit.chosen=selected;else unit.training=selected;delete unit.title;if(rate)unit.status='done';}week.days[day].cycle=0;});});confirm.disabled=!selected;keys.forEach(key=>{const b=button('choice-option','',()=>{selected=key;choices.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.training===key)));confirm.disabled=false;});b.dataset.training=key;b.setAttribute('aria-pressed',String(selected===key));b.append(ico(TR[key].icon,CATS[TR[key].cat].icoCls),node('span','',TR[key].name));choices.appendChild(b);});body.appendChild(choices);const actions=node('div','dialog-buttons');actions.appendChild(confirm);if(rate){actions.appendChild(button('secondary-action','Ausgelassen',()=>{closeTrainingDialog();changeWeek('Wahltag ausgelassen',()=>{unit.chosen=selected;unit.status='skip';});}));actions.appendChild(button('secondary-action','Später',deferReminder));}else actions.appendChild(button('secondary-action','Abbrechen',closeTrainingDialog));body.appendChild(actions);openTrainingDialog(rate?'Wahltag bewerten':adding?'Zusätzliches Training':'Training auswählen',body);}
function groupedPicker(id,label,entries){
  let selected=entries[0][0];
  const wrap=node('div','grouped-picker'),caption=node('p','picker-label',label);
  caption.id=id+'Label';
  const trigger=button('picker-trigger','',()=>toggle(list.hidden)),value=node('span'),list=node('div','picker-options');
  trigger.id=id;trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls',id+'Options');
  trigger.setAttribute('aria-labelledby',caption.id+' '+id+'Value');value.id=id+'Value';
  const chevron=node('span','picker-chevron');chevron.innerHTML=svgStroke('chevR',16,1.8);trigger.append(value,chevron);
  list.id=id+'Options';list.hidden=true;list.setAttribute('role','radiogroup');list.setAttribute('aria-labelledby',caption.id);
  function choose(key){selected=key;value.textContent=entries.find(e=>e[0]===key)[1];[...list.children].forEach((b,i)=>{const on=entries[i][0]===key;b.setAttribute('aria-checked',String(on));b.tabIndex=on?0:-1;});}
  function toggle(open){list.hidden=!open;trigger.setAttribute('aria-expanded',String(open));if(open)list.querySelector('[aria-checked=true]').focus({preventScroll:true});else trigger.focus({preventScroll:true});}
  entries.forEach(([key,text],index)=>{
    const row=button('picker-option','',()=>{choose(key);toggle(false);});
    row.setAttribute('role','radio');row.appendChild(node('span','',text));row.insertAdjacentHTML('beforeend',svgStroke('check',19,2.2));
    row.onkeydown=e=>{
      const step={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];
      if(step||e.key==='Home'||e.key==='End'){
        e.preventDefault();const n=e.key==='Home'?0:e.key==='End'?entries.length-1:(index+step+entries.length)%entries.length;
        choose(entries[n][0]);list.children[n].focus({preventScroll:true});
      }
    };
    list.appendChild(row);
  });
  wrap.addEventListener('keydown',e=>{if(e.key==='Escape'&&!list.hidden){e.preventDefault();e.stopPropagation();toggle(false);}});
  trigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();toggle(true);}});
  choose(selected);wrap.append(caption,trigger,list);
  return {el:wrap,selected:()=>selected};
}
function openMovePicker(unit,from){
  const body=node('div','dialog-body move-picker-body');
  const days=DAY_NAMES.map((name,i)=>[i,name+', '+fmtDate(dateOfDay(i))]).filter(([i])=>i!==from);
  const day=groupedPicker('moveDay','Neuer Trainingstag',days);
  const mode=groupedPicker('moveMode','Anordnung',[
    ['stack','Zu diesem Tag hinzufügen'],
    ['insert','Einfügen und folgende Trainings verschieben']
  ]);
  body.append(day.el,mode.el);
  body.appendChild(node('p','move-hint','Beim Einfügen werden die Trainings zwischen dem bisherigen und dem neuen Tag um einen Tag verschoben.'));
  const actions=node('div','dialog-buttons');
  actions.appendChild(button('primary-action','Training verschieben',()=>{
    const target=day.selected();closeTrainingDialog();
    if(mode.selected()==='stack')stackUnit(unit.id,from,target);else insertUnit(unit.id,from,target<=from?target:target+1);
  }));
  actions.appendChild(button('secondary-action','Zurück',()=>openTrainingDay(from)));body.appendChild(actions);
  openTrainingDialog('Training verschieben',body,trainingName(unit));
}
function buildWheel(entries,onChange,initialKey){const select=node('select','native-wheel');select.size=5;select.setAttribute('aria-label','Auswahl');entries.forEach(e=>{const op=node('option','',e.label);op.value=e.k;select.appendChild(op);});select.value=entries.some(e=>String(e.k)===String(initialKey))?String(initialKey):String(entries[0].k);select.onchange=()=>onChange(select.value);requestAnimationFrame(()=>onChange(select.value));return{el:select,selected:()=>select.value};}
const originalDayDetail=openDayDetail;openDayDetail=function(d){if(weekKeyOf(d)===week.key)openTrainingDay((d.getDay()+6)%7);else originalDayDetail(d);};
const originalSettings=renderSettings;renderSettings=function(body){originalSettings(body);const intro=node('p','settings-intro','Deine Daten werden auf diesem Gerät in Forma 2.0 gespeichert. Bestehende Forma-Sicherungen kannst du unten einlesen.');body.prepend(intro);const group=body.querySelector('.set-group');const row=node('div','set-row');row.appendChild(node('span','lab','Vergangene feste Trainings automatisch abschliessen'));const sw=button('switch'+(prefs.autoCompletePast?' on':''),'',()=>{prefs.autoCompletePast=!prefs.autoCompletePast;saveJSON(K.prefs,prefs);sw.classList.toggle('on',prefs.autoCompletePast);sw.setAttribute('aria-checked',String(prefs.autoCompletePast));if(prefs.autoCompletePast){autoResolvePast();refreshViews();}});sw.setAttribute('role','switch');sw.setAttribute('aria-label','Vergangene feste Trainings automatisch abschliessen');sw.setAttribute('aria-checked',String(!!prefs.autoCompletePast));row.appendChild(sw);group.appendChild(row);if(week.moves.length){const undo=button('secondary-action','Letzte Änderung rückgängig machen',()=>{closeSheet();undoLast();});body.appendChild(undo);}body.querySelectorAll('.tappable').forEach(el=>{el.setAttribute('role','button');el.tabIndex=0;});body.querySelectorAll('.switch').forEach(el=>{el.setAttribute('role','switch');el.setAttribute('aria-checked',String(el.classList.contains('on')));el.addEventListener('click',()=>el.setAttribute('aria-checked',String(el.classList.contains('on'))));});};
openDayPicker=function(ph,dayIdx){
  sheet.replaceChildren();
  sheet.appendChild(sheetHead(DAY_NAMES[dayIdx]+' · '+PHASE_LABEL[ph],backToSettings));
  const body=sheetBody();body.classList.add('plan-picker-body');
  const options=node('div','plan-options');options.setAttribute('role','group');options.setAttribute('aria-label','Geplantes Training');
  const current=plan[ph].days[dayIdx];
  const selected=current===null?'rest':String(current).startsWith('choice')?'choice':current;
  const entries=[...Object.entries(TR).map(([key,t])=>({key,name:t.name,icon:t.icon,cls:CATS[t.cat].icoCls})),
    {key:'choice',name:'Wahltag',icon:'figure.flexibility',cls:'ic-orange'},
    {key:'rest',name:'Ruhetag',icon:'figure.flexibility',cls:'ic-dim'}];
  for(const item of entries){
    const row=button('plan-option','',()=>{
      plan[ph].days[dayIdx]=item.key==='rest'?null:item.key==='choice'?'choice:tue':item.key;
      savePlan();backToSettings();announce(DAY_NAMES[dayIdx]+': '+item.name+' für die Vorlage gespeichert.');
    });
    row.setAttribute('aria-pressed',String(selected===item.key));
    row.append(ico(item.icon,item.cls),node('span','plan-option-name',item.name));
    const mark=node('span','plan-option-check');mark.setAttribute('aria-hidden','true');mark.innerHTML=svgStroke('check',20,2.7);row.appendChild(mark);
    options.appendChild(row);
  }
  body.appendChild(options);sheet.appendChild(body);
};
async function applyBackup(text,body){let imported;try{imported=FormaModel.parseBackup(text);}catch(error){await confirmDialog('Sicherung nicht eingelesen',error.message,'OK',false);return;}const ok=await confirmDialog('In Forma 2.0 übernehmen?','Plan, Woche, Historie, Einstellungen und eigene Übungen in Forma 2.0 werden ersetzt. Die ursprüngliche Forma-App bleibt unverändert.','Übernehmen',true);if(!ok)return;try{FormaModel.saveAtomically(localStorage,K,imported);}catch(e){storageProblem();return;}plan=imported.plan;week=imported.week;prefs=imported.prefs;customLib=imported.lib;hist=imported.hist;ensureWeek();applyTheme();autoResolvePast();saveWeek();refreshViews();if(body)renderSettings(body);showToast('Sicherung in Forma 2.0 übernommen');}
// Use the original gear and app logos; the shortcuts retain their exact names.
const dock=document.getElementById('appDock');[['gowod','GOWOD'],['ntc','NTC'],['health','Health'],['fitness','Fitness'],['bevel','Bevel']].forEach(([key,name])=>{const a=node('a','app-jump');a.href='shortcuts://run-shortcut?name='+encodeURIComponent(name);a.setAttribute('aria-label',name+' öffnen');const image=node('span','lbtn');const img=node('img');img.src=LOGOS[key];img.width=44;img.height=44;img.alt='';image.appendChild(img);a.append(image,node('span','',name));dock.appendChild(a);});
// Journal nutzt dasselbe Kurzbefehl-Muster wie die bestehenden App-Spruenge.
const journalJump=node('a','app-jump');
journalJump.href='shortcuts://run-shortcut?name=Journal';
journalJump.setAttribute('aria-label','Journal öffnen');
// Build 13 (JB 30.09.): echtes Journal-App-Symbol wie bei den anderen Apps
journalJump.innerHTML='<span class="lbtn"><img src="'+LOGOS.journal+'" width="44" height="44" alt=""></span><span>Journal</span>';
// Build 15: GOWOD, NTC, Journal, Health, Fitness, Bevel.
dock.insertBefore(journalJump,dock.children[2]);
// Keep focus within the frontmost sheet, page or dialog and restore it on close.
let activeLayer=null,layerReturn=null;
function currentLayer(){if(alertWrap.classList.contains('show'))return alertWrap;if(trainingDialog.open)return trainingDialog;for(const id of ['swapWrap','rangeWrap','remWrap','sheet','fullpage']){const el=document.getElementById(id);if(el.classList.contains('show'))return el;}return null;}
function focusable(layer){return [...layer.querySelectorAll('button:not(:disabled),a[href],select,input,textarea,[tabindex="0"]')].filter(e=>e.getClientRects().length&&!e.closest('[hidden]'));}
function syncLayers(){
  document.querySelectorAll('.li-row.tappable,.sub-row,.cal-day:not(.pad),.cal-wrow').forEach(el=>{
    if(el.onclick){el.setAttribute('role','button');el.tabIndex=0;}
  });
  const next=currentLayer();
  for(const id of ['topbar','main','appDock','tabbar','plusFab','statusToast']) document.getElementById(id).inert=!!next;
  for(const id of ['sheet','fullpage','swapWrap','rangeWrap','remWrap']){
    const el=document.getElementById(id);el.inert=!el.classList.contains('show')||el!==next;
  }
  if(next){
    const title=next.querySelector('h2,h3,.sh-title,.fp-title');
    if(title)next.setAttribute('aria-label',title.textContent);
  }
  if(next!==activeLayer){
    const old=activeLayer;activeLayer=next;
    if(next){
      if(!old)layerReturn=document.activeElement;
      requestAnimationFrame(()=>focusable(next)[0]?.focus({preventScroll:true}));
    }else if(layerReturn?.isConnected)layerReturn.focus({preventScroll:true});
  }else if(next&&!next.contains(document.activeElement)){
    requestAnimationFrame(()=>focusable(next)[0]?.focus({preventScroll:true}));
  }
}
new MutationObserver(syncLayers).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','open']});
document.addEventListener('keydown',e=>{const layer=currentLayer();if(layer&&e.key==='Tab'){const fs=focusable(layer),first=fs[0],last=fs.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}if(layer&&e.key==='Escape'){e.preventDefault();if(layer===trainingDialog)closeTrainingDialog();else if(layer===alertWrap)layer.querySelector('.a-cancel')?.click();else if(layer===sheet)closeSheet();else if(layer===fullpage)closePage();else layer.classList.remove('show');}if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role="button"]:not(button)')){e.preventDefault();e.target.click();}});
function startApp(){ensureWeek();autoResolvePast();saveWeek();refreshViews();repositionTabIndicator(false);}
let seenDay=weekKeyOf(today())+'#'+todayIdx();
function checkDayChange(){const key=weekKeyOf(today())+'#'+todayIdx();if(key===seenDay)return;seenDay=key;closeTrainingDialog();ensureWeek();autoResolvePast();saveWeek();refreshViews();}
document.addEventListener('visibilitychange',()=>{if(document.hidden){saveWeek();saveJSON(K.prefs,prefs);}else checkDayChange();});window.addEventListener('pageshow',checkDayChange);setInterval(checkDayChange,60000);
/* Build 14 (JB 30.09.): Fokus-Signal. Fokus = Trainingsbereich der aktuellen Phase.
   Puffer = verbleibende Tage inkl. heute minus offene Fokus-Einheiten (Ziel minus erledigt).
   Puffer 1 = knapp (orange), Puffer 0 oder weniger = eng (rot), sonst kein Signal.
   Anzeige: Chip mit pulsierendem Punkt statt «Details» (Variante A) und
   Markierung der Bereichszeile im Fortschritt dieser Woche (Variante E). */
function focusSignal(){const cat=currentPhase();if(!CATS[cat])return null;const a=FormaModel.stats(week,hist,null).areas[cat],open=Math.max(0,a.total-a.done),left=7-todayIdx(),buffer=left-open;if(!open||buffer>1)return null;return{cat,open,left,level:buffer<=0?'crit':'warn'};}
function focusText(sig){const e=sig.open===1?'Einheit':'Einheiten';return 'Noch '+sig.open+' '+e+(sig.left===1?', nur noch heute':sig.open>sig.left?' in '+sig.left+' Tagen':' bis Sonntag'+(sig.open===sig.left?', also jeden Tag eine':''));}
const weekDetailsDefault=document.getElementById('weekDetails').innerHTML;
function renderFocusChip(){const b=document.getElementById('weekDetails'),sig=focusSignal();if(!sig){b.innerHTML=weekDetailsDefault;b.removeAttribute('aria-label');return;}const word=sig.level==='crit'?'eng':'knapp';b.innerHTML='<span class="focus-chip '+sig.level+'"><i class="focus-dot" aria-hidden="true"></i>'+esc(CATS[sig.cat].label)+' '+word+'<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 4 4 4-4 4"/></svg></span>';b.setAttribute('aria-label',CATS[sig.cat].label+' '+word+': '+focusText(sig)+'. Wochenfortschritt ansehen');}
function markFocusArea(){if(progRange)return;const sig=focusSignal();if(!sig)return;const row=document.querySelectorAll('#progAreas .area-row')[AREA_ORDER.indexOf(sig.cat)];if(!row)return;row.classList.add('focus-'+sig.level);const h=row.querySelector('.area-label h3');if(h)h.insertAdjacentHTML('beforeend','<span class="focus-pill">Fokus · '+(sig.level==='crit'?'eng':'knapp')+'</span>');row.querySelector('.area-detail').appendChild(node('p','focus-sub',focusText(sig)));}
const showTodayBase=showToday;showToday=function(){showTodayBase();renderFocusChip();};
const renderProgressBase=renderProgress;renderProgress=function(){renderProgressBase();markFocusArea();};
startApp();syncLayers();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});
