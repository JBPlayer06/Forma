'use strict';
/* =====================================================================
   FORMA ENTWURF 3 (JB 04.12.2026)
   Setzt die drei Mockup-Runden vom 4. Dezember um. Die Datei laedt nach
   entwurf.js und ersetzt nur die Darstellung, das Datenmodell bleibt:
   · Heute: Trainingskachel mit Farbflaeche, weiteren Trainings als Zeile
     darunter und einer Zeile fuer die naechsten Tage
   · Leiste unten: Apps und Tabs auf einer Glasflaeche, die Handlung als
     eigener Kreis («Neu» auf Heute und in der Woche, die Uhr im Fortschritt)
   · Woche: Zeitstrahl, ein Knoten je Training, heute als Karte hinter der Zeile
   · Hinzufuegen: zwei Schritte in einem Blatt, erst der Tag, dann das Training
   · Fortschritt: eine Kachel, die in jedem Zustand gleich hoch ist
   Der Tagesbalken (daysStrip) ist unveraendert.

   ENTWURF 4 (JB 05.12.2026), in dieser Datei ergaenzt:
   · Kopf: beim Scrollen wird der Titel kleiner und rueckt in die Mitte, die Grundlinie bleibt
   · Zuruecknehmen: ein runder Knopf neben jedem bewerteten Training von heute
   · Trainingsbereiche folgen Woche, Monat und Jahr und zeigen Soll und Ist (FormaModel.areaPlan)

   ENTWURF 5 (JB 05.12.2026), in dieser Datei ergaenzt:
   · Hinweise beim Oeffnen einer Ansicht fuer alles, was sich nicht von selbst erklaert (VIEW_HINTS).
     Gezaehlt und begrenzt wird in entwurf.js (hint), jede Meldung erscheint hoechstens dreimal.

   ENTWURF 6 (JB 06.12.2026), in dieser Datei ergaenzt:
   · Kachel auf Heute mit Wasserzeichen (Vorschlag B aus Runde 4): Das Sportsymbol steht gross und blass
     hinter dem Text, erledigt wird daraus ein grosser Haken. Die Strich-Zeile «2 von 6 diese Woche»
     entfaellt, «Bewertung zurücknehmen» ist der runde Pfeil wie in der Woche.

   ENTWURF 10 (JB 06.12.2026), in dieser Datei ergaenzt:
   · Zwei Stile (prefs.style): «modern» und «grafisch». Beide haben die auslaufende Linie und den Doppelhaken,
     sie unterscheiden sich nur in der grossen Figur der Kachel (blasse Flaeche oder Umriss).
     Die Regeln stehen in entwurf3.css, Abschnitt 7.
   ===================================================================== */

/* ---------- Helfer ---------- */
const SV = (d, s, w) => '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="' + w +
  '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const IC = {
  clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.2V12l3.2 2"/>',
  chevL: '<path d="M14.5 5.2 7.7 12l6.8 6.8"/>',
  up:    '<path d="M12 19V6M6.5 11.5 12 6l5.5 5.5"/>',
  down:  '<path d="M12 5v13M6.5 12.5 12 18l5.5-5.5"/>',
  eq:    '<path d="M6 9.5h12M6 14.5h12"/>'
};
const dkey = d => FormaModel.dateKey(d);
const dayAdd = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const kwOf = d => +weekKeyOf(d).split('-W')[1];
const shortDate = d => { const n = MONTH_NAMES[d.getMonth()]; return d.getDate() + '. ' + (n.length > 4 ? n.slice(0, 3) + '.' : n); };
const catColor = type => type ? CATS[type.cat].color : 'var(--l2)';
const histAll = () => FormaModel.entriesByDate(week, hist);   /* Historie samt laufender Woche */
const weekNow = () => FormaModel.weekCount(week, todayIdx());
/* Entwurf 10: zwei Stile. «modern» zeigt die grosse Figur als blasse Flaeche, «grafisch» als Umriss, alles andere
   ist in beiden gleich. Alles Sichtbare regelt das CSS ueber html[data-style], hier steht nur die Wahl.
   Gespeicherte Werte aus den Entwuerfen 7 bis 9 werden uebersetzt: «fein» wird «modern», alles andere «grafisch».
   Ohne eigene Wahl gilt «grafisch». */
function appStyle(){ return prefs.style === 'modern' || prefs.style === 'fein' ? 'modern' : 'grafisch'; }
const applyThemeE7 = applyTheme;
applyTheme = function(){ document.documentElement.dataset.style = appStyle(); applyThemeE7(); };
/* Filter fuer den Umriss der grossen Figur im grafischen Stil */
document.body.insertAdjacentHTML('beforeend', '<svg id="formaFx" width="0" height="0" aria-hidden="true" style="position:absolute"><filter id="formaOutline" x="-5%" y="-5%" width="110%" height="110%"><feMorphology in="SourceAlpha" operator="erode" radius="3.2" result="e"/><feComposite in="SourceGraphic" in2="e" operator="out"/></filter></svg>');
/* Haken der erledigten Kachel: ein Doppelhaken (H20) */
const HERO_CHECK = 'M2.2 13.2 L7 18 L16.6 6.6 M10.2 16.2 L12 18 L21.8 6.6';
/* Entwurf 4: «Bewertung zurücknehmen» als runder Knopf neben dem Training, in der Woche und auf Heute */
function undoButton(u, cls){
  const b = button('more-check undo' + (cls ? ' ' + cls : ''), '', () => setUnitStatus(u.id, null));
  b.innerHTML = '<span>' + svgStroke('back', 17, 2.2) + '</span>';
  b.setAttribute('aria-label', 'Bewertung von ' + trainingName(u) + ' zurücknehmen');
  b.title = 'Bewertung zurücknehmen';
  return b;
}

/* =====================================================================
   HEUTE
   ===================================================================== */
function phaseKicker(){
  const t = today(), m = t.getMonth() + 1, d = t.getDate(), list = phaseList();
  const idx = list.findIndex(x => FormaModel.dayInPeriod(m, d, x.p));
  if (idx < 0) return CATS[currentPhase()].label;
  const w = FormaModel.phaseWeek(list[idx].p, m, d);
  return 'Phase ' + (idx + 1) + ' · ' + CATS[list[idx].ph].label + (w ? ' · Woche ' + w.week + ' von ' + w.weeks : '');
}
/* Hauptknopf und Nebenknopf zu einer Einheit, gross in der Kachel, klein in der Woche */
function unitActions(unit, dayIdx, small){
  const wrap = node('div', small ? 'tl-actions wstat' : 'hero-actions');
  const type = TR[unitTraining(unit)];
  const round = (kind, label, fn) => {
    const b = button('round', '', fn);
    b.innerHTML = svgStroke(kind, small ? 16 : 18, 2.2); b.setAttribute('aria-label', label); return b;
  };
  if (unit.status){
    /* Entwurf 6: bewertet stehen nur noch runde Knoepfe rechts neben dem Text. Der Pfeil nimmt zurueck. */
    wrap.classList.add('rated');
    if (unit.status === 'skip') wrap.appendChild(round('check', 'Als erledigt markieren', () => setUnitStatus(unit.id, 'done')));
    wrap.appendChild(round('back', 'Bewertung zurücknehmen', () => setUnitStatus(unit.id, null)));
    return wrap;
  }
  const main = button('cta', '', () => {
    if (type) setUnitStatus(unit.id, 'done');
    else openTrainingPicker(unit, dayIdx, false, dayIdx < todayIdx());
  });
  main.innerHTML = (type ? svgStroke('check', small ? 17 : 19, 2.4) : '') +
    '<span>' + (type ? (small ? 'Abschliessen' : 'Training abschliessen') : 'Jetzt wählen') + '</span>';
  wrap.append(main, round('x', trainingName(unit) + ' auslassen', () => setUnitStatus(unit.id, 'skip')));
  return wrap;
}
let heroSeen = '';   /* Einheit und Status der letzten Zeichnung: der Abschluss springt nur einmal auf */
function buildHero(dayIdx){
  const unit = frontUnit(dayIdx), card = node('section', 'hero'), top = node('div', 'hero-top');
  const kick = button('hero-kick', phaseKicker(), openSettings);
  kick.setAttribute('aria-label', kick.textContent + '. Plan und Perioden ansehen');
  const sym = node('span', 'hero-sym'); sym.setAttribute('aria-hidden', 'true');
  top.append(kick, sym); card.appendChild(top);
  const main = node('div', 'hero-main');
  if (!unit){
    card.classList.add('is-rest'); card.style.setProperty('--category', 'var(--l2)');
    sym.appendChild(ico('figure.rest')); sym.dataset.fig = 'rest';   /* Entwurf 12: eigene Figur fuer den Ruhetag */
    main.append(node('h2', 'hero-title m', 'Ruhetag'), node('p', 'hero-sub', 'Ein bisschen Raum zwischen deinen Trainings.'));
    const act = node('div', 'hero-actions');
    act.appendChild(button('quiet', 'Training hinzufügen', () => openAddFlow(dayIdx)));
    card.append(main, act);
    heroSeen = '';
    return card;
  }
  const t = unitTraining(unit), type = TR[t], name = type ? trainingName(unit) : 'Wahltag';
  card.style.setProperty('--category', catColor(type));
  card.classList.add(unit.status === 'done' ? 'is-done' : unit.status === 'skip' ? 'is-skip' : type ? 'is-plan' : 'is-choice');
  if (unit.status === 'done') sym.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + HERO_CHECK + '"/></svg>';
  else if (type){ sym.appendChild(ico(type.icon)); sym.dataset.fig = t; }   /* Entwurf 11: das CSS rueckt breite Figuren nach innen */
  else sym.textContent = '?';
  const key = unit.id + ':' + (unit.status || '');
  if (unit.status === 'done' && heroSeen && heroSeen !== key && heroSeen.indexOf(unit.id + ':') === 0) card.classList.add('pop');
  heroSeen = key;
  /* Der Name ist der Zugang zu «Training ändern» und «Verschieben» */
  const len = name.length, h = node('h2', 'hero-title' + (len > 16 ? ' xs' : len > 10 ? ' s' : len > 6 ? ' m' : ''));
  const open = button('', name, () => openTrainingDay(dayIdx));
  open.setAttribute('aria-label', name + '. Details ansehen und ändern');
  h.appendChild(open);
  main.append(h, node('p', 'hero-sub', unit.status === 'done' ? 'Abgeschlossen. Gut gemacht.'
    : unit.status === 'skip' ? 'Heute ausgelassen.' : type ? DETAILS[t] : 'Worauf hast du Lust?'));
  card.append(main, unitActions(unit, dayIdx, false));
  return card;
}
/* Weitere Trainings von heute: je eine Zeile unter der Kachel, mit eigenem Haken */
function buildMoreRows(dayIdx, front){
  const rows = [];
  for (const u of week.days[dayIdx].units){
    if (u === front) continue;
    const type = TR[unitTraining(u)], row = node('div', 'more-row' + (u.status ? ' rated' : ''));
    row.style.setProperty('--category', catColor(type));
    const info = button('more-info', '', () => openTrainingDay(dayIdx));
    const sym = node('span', 'more-sym' + (u.status ? ' ' + u.status : '')); sym.setAttribute('aria-hidden', 'true');
    if (u.status) sym.innerHTML = svgStroke(u.status === 'done' ? 'check' : 'x', 16, 2.8);
    else if (type) sym.appendChild(ico(type.icon)); else sym.textContent = '?';
    const copy = node('span', 'more-copy');
    const sub = u.status === 'done' ? 'Erledigt' : u.status === 'skip' ? 'Ausgelassen'
      : (type ? 'Danach heute' : 'Wahltag, noch frei') + (u.added ? ' · zusätzlich' : '');
    copy.append(node('strong', '', trainingName(u)), node('small', '', sub));
    info.append(sym, copy);
    info.setAttribute('aria-label', trainingName(u) + ', ' + sub + '. Details ansehen');
    row.appendChild(info);
    if (!u.status && type){
      const ck = button('more-check', '', () => setUnitStatus(u.id, 'done'));
      ck.innerHTML = '<span>' + svgStroke('check', 17, 2.4) + '</span>';
      ck.setAttribute('aria-label', trainingName(u) + ' abschliessen');
      row.appendChild(ck);
    } else if (u.status) row.appendChild(undoButton(u));
    rows.push(row);
  }
  return rows;
}
function buildNext(){
  const i0 = todayIdx(), parts = [];
  for (let i = i0 + 1; i < 7 && parts.length < 2; i++){
    const u = frontUnit(i);
    parts.push([i === i0 + 1 ? 'Morgen' : DAY_NAMES[i], u ? trainingName(u) : 'Ruhetag']);
  }
  if (!parts.length) return null;
  const b = button('next-line', '', () => switchTab('week'));
  b.innerHTML = svgStroke('chevR', 14, 2.2) + '<span>' + parts.map(p => esc(p[0]) + ' <strong>' + esc(p[1]) + '</strong>').join(' · ') + '</span>';
  b.setAttribute('aria-label', parts.map(p => p[0] + ' ' + p[1]).join(', ') + '. Woche ansehen');
  return b;
}
/* Die App, die zum offenen Training von heute passt, bekommt einen Ring in der Bereichsfarbe */
function markHotApp(){
  const u = frontUnit(todayIdx()), type = u && !u.status ? TR[unitTraining(u)] : null;
  const hot = !!(type && type.ntc);
  if (hot) dock.style.setProperty('--hot', CATS[type.cat].color);
  dock.querySelectorAll('a.app-jump').forEach(a => a.classList.toggle('hot', hot && a.dataset.id === 'b-ntc'));
}
showToday = function(){
  const idx = todayIdx(), front = frontUnit(idx);
  document.getElementById('todayDays').replaceChildren(daysStrip());
  const hero = buildHero(idx);
  stage.replaceChildren(hero); currentCard = hero;
  document.getElementById('todayMore').replaceChildren(...buildMoreRows(idx, front));
  const next = buildNext();
  document.getElementById('todayNext').replaceChildren(...(next ? [next] : []));
  markHotApp(); saveSnapshot(); updateTopTitle();
};
const renderDockBase = renderDock;
renderDock = function(){ renderDockBase(); markHotApp(); };

/* =====================================================================
   WOCHE · Zeitstrahl
   ===================================================================== */
function tlState(i, u){
  if (!u) return 'rest';
  if (u.status === 'done') return 'done';
  if (u.status === 'skip') return 'skip';
  const has = !!TR[unitTraining(u)];
  if (i < todayIdx()) return has ? 'late' : 'none';   /* vergangener Wahltag ohne Wahl = «Kein Training» */
  return has ? 'plan' : 'open';
}
const TL_TXT = { rest:'Zeit für eine Pause', done:'Erledigt', skip:'Ausgelassen', late:'Noch offen', none:'Kein Training', plan:'Geplant', open:'Training wählen' };
function tlNode(st){
  const col = node('span', 'tl-nd'), dot = node('span', 'tl-node');
  if (st === 'done') dot.innerHTML = svgStroke('check', 13, 3.2);
  else if (st === 'skip') dot.innerHTML = svgStroke('x', 12, 2.8);
  col.appendChild(dot); col.setAttribute('aria-hidden', 'true');
  return col;
}
function tlLine(i, u, date){
  const st = tlState(i, u), type = u && TR[unitTraining(u)], name = u ? trainingName(u) : 'Ruhetag';
  const b = button('tl-line st-' + st, '', () => { if (!dragMoved) openTrainingDay(i); });
  b.style.setProperty('--category', type ? CATS[type.cat].color : 'var(--l3)');
  const sub = TL_TXT[st] + (u && u.added && !u.status ? ' · zusätzlich' : '');
  const tx = node('span', 'tl-txt'); tx.append(node('strong', '', name), node('small', '', sub));
  b.append(tlNode(st), tx);
  if (date) b.appendChild(node('em', 'tl-date', date));
  b.setAttribute('aria-label', DAY_NAMES[i] + ', ' + fmtDate(dateOfDay(i)) + ': ' + name + ', ' + sub + '. Details ansehen');
  return b;
}
/* Heute ist dieselbe Zeile wie die anderen, nur groesser und mit einer Karte hinterlegt */
function buildTodayCard(i){
  const day = week.days[i], front = frontUnit(i), card = node('div', 'tl-today');
  const kickTxt = 'Heute · ' + DAY_SHORT[i] + ' ' + dateOfDay(i).getDate();
  const big = button('tl-big', '', () => { if (!dragMoved) openTrainingDay(i); });
  const col = node('span', 'tl-nd'), dot = node('span', 'tl-node'); col.setAttribute('aria-hidden', 'true'); col.appendChild(dot);
  const tx = node('span', 'tl-txt');
  if (!front){
    card.style.setProperty('--category', 'var(--l2)');
    tx.append(node('span', 'tl-kick', kickTxt), node('strong', '', 'Ruhetag'), node('small', '', 'Zeit für eine Pause'));
    big.append(col, tx); big.setAttribute('aria-label', 'Heute: Ruhetag. Details ansehen');
    const act = node('div', 'tl-actions wstat');
    act.appendChild(button('quiet', 'Training hinzufügen', () => openAddFlow(i)));
    card.append(big, act);
    return card;
  }
  const t = unitTraining(front), type = TR[t], name = type ? trainingName(front) : 'Wahltag';
  card.style.setProperty('--category', catColor(type));
  big.classList.add('st-' + (front.status || (type ? 'plan' : 'open')));
  if (front.status === 'done') dot.innerHTML = svgStroke('check', 15, 3);
  else if (front.status === 'skip') dot.innerHTML = svgStroke('x', 14, 2.8);
  else if (type) dot.appendChild(ico(type.icon));
  else dot.textContent = '?';
  tx.append(node('span', 'tl-kick', kickTxt), node('strong', '', name),
    node('small', '', front.status === 'done' ? 'Abgeschlossen. Gut gemacht.' : front.status === 'skip' ? 'Heute ausgelassen.' : type ? DETAILS[t] : 'Worauf hast du Lust?'));
  big.append(col, tx);
  big.setAttribute('aria-label', 'Heute: ' + name + '. Details ansehen');
  /* Bewertet: der Knopf zum Zuruecknehmen steht neben dem Training. Offen: Abschliessen und Auslassen darunter. */
  if (front.status){
    const head = node('div', 'tl-head');
    head.append(big, undoButton(front, 'wstat'));
    card.appendChild(head);
  } else card.append(big, unitActions(front, i, true));
  const rest = day.units.filter(u => u !== front);
  if (rest.length) card.classList.add('multi');
  for (const u of rest){
    const line = node('div', 'tl-sub'), l = tlLine(i, u, '');
    line.appendChild(l);
    if (!u.status && TR[unitTraining(u)]){
      const ck = button('more-check wstat', '', () => setUnitStatus(u.id, 'done'));
      ck.innerHTML = '<span>' + svgStroke('check', 17, 2.4) + '</span>';
      ck.setAttribute('aria-label', trainingName(u) + ' abschliessen');
      line.appendChild(ck);
    } else if (u.status) line.appendChild(undoButton(u, 'wstat'));
    card.appendChild(line);
  }
  return card;
}
/* Eine Zeile je Tag bleibt die Einheit fuer das Verschieben per Halten und Ziehen (attachDrag) */
buildWeekRow = function(i){
  const day = week.days[i], isToday = i === todayIdx();
  const row = node('div', 'wrow tl-row' + (isToday ? ' today-row' : '') + (!isToday && day.units.length > 1 ? ' grp' : ''));
  row.dataset.day = i;
  const date = DAY_SHORT[i] + ' ' + dateOfDay(i).getDate();
  if (isToday) row.appendChild(buildTodayCard(i));
  else if (!day.units.length) row.appendChild(tlLine(i, null, date));
  else day.units.forEach((u, k) => row.appendChild(tlLine(i, u, k === 0 ? date : '')));
  if (frontUnit(i)) attachDrag(row, i);
  return row;
};
function renderWeekLine(){
  const c = weekNow(), t = today();
  const b = button('week-line', '', openCalendar);
  b.innerHTML = '<span>KW ' + kwOf(t) + ' · ' + esc(shortDate(dateOfDay(0))) + ' bis ' + esc(shortDate(dateOfDay(6))) + '</span>' +
    svgStroke('chevR', 13, 2.2) + '<strong>' + c.done + ' von ' + c.total + '</strong>';
  b.setAttribute('aria-label', 'Kalenderwoche ' + kwOf(t) + ', ' + fmtDate(dateOfDay(0)) + ' bis ' + fmtDate(dateOfDay(6)) + '. ' +
    c.done + ' von ' + c.total + ' Trainings erledigt. Kalender öffnen');
  document.getElementById('weekLine').replaceChildren(b);
}
renderWeekView = function(){
  if (weekDrag.cancel) weekDrag.cancel();
  document.getElementById('weekRange').textContent = fmtDate(dateOfDay(0)) + ' bis ' + fmtDate(dateOfDay(6));
  renderWeekLine();
  const tl = node('div', 'tl');
  for (let i = 0; i < 7; i++) tl.appendChild(buildWeekRow(i));
  weekList.replaceChildren(tl);
  updateUndoBar(); updateTopTitle();
};
/* Auch im Tagesdialog heisst ein vergangener Wahltag ohne Wahl «Kein Training» statt «Geplant» */
const openTrainingDayBase = openTrainingDay;
openTrainingDay = function(dayIndex){
  openTrainingDayBase(dayIndex);
  if (dayIndex >= todayIdx()) return;
  for (const u of week.days[dayIndex].units){
    if (u.status || TR[unitTraining(u)]) continue;
    const sec = [...trainingDialog.querySelectorAll('.dialog-unit')].find(s => s.dataset.unitId === u.id);
    const p = sec && sec.querySelector('.dialog-training-copy p');
    if (p) p.textContent = 'Kein Training';
  }
};
/* Ein vergangener Wahltag ohne Wahl ist «Kein Training» und keine offene Aufgabe mehr: kein Zaehler am Tab */
updateBadges = function(){
  const tab = document.querySelector('.tab[data-tab=week]');
  tab.querySelector('.tab-badge').hidden = true;
  tab.setAttribute('aria-label', 'Woche');
};

/* =====================================================================
   HINZUFUEGEN · zwei Schritte in einem Blatt
   startDay == null: beginnt bei der Tageswahl (Woche). Sonst direkt beim Training (Heute).
   ===================================================================== */
function openAddFlow(startDay){
  let day = startDay == null ? todayIdx() : startDay, step = startDay == null ? 1 : 2, selected = null;
  if (!trainingDialog.open) dialogReturnTo = document.activeElement;
  function draw(){
    trainingDialog.classList.add('add-sheet');
    const grab = node('div', 'add-grab'); grab.setAttribute('aria-hidden', 'true');
    const body = node('div', 'add-body');
    let focus;
    if (step === 1){
      const h = node('h2', 'add-title', 'Training hinzufügen'); h.id = 'trainingDialogTitle';
      body.append(h, node('p', 'add-sub', 'Schritt 1 von 2 · An welchem Tag?'));
      /* derselbe Tagesbalken wie auf Heute, die Pille zeigt den gewaehlten Tag */
      const strip = daysStrip(); strip.classList.add('add-days'); strip.setAttribute('aria-label', 'Tag wählen');
      [...strip.children].forEach((b, i) => {
        b.classList.toggle('selected', i === day);
        b.setAttribute('aria-label', DAY_NAMES[i] + ', ' + fmtDate(dateOfDay(i)) + (i === todayIdx() ? ', heute' : '') + '. Diesen Tag wählen');
        b.onclick = () => { day = i; step = 2; selected = null; draw(); };
        if (i === day) focus = b;
      });
      body.append(strip, button('add-cancel', 'Abbrechen', closeTrainingDialog));
    } else {
      const past = day < todayIdx(), head = node('div', 'add-head');
      const back = button('add-back', '', () => { step = 1; draw(); });
      back.innerHTML = SV(IC.chevL, 20, 2.4); back.setAttribute('aria-label', 'Zurück zur Tageswahl');
      const copy = node('div', ''), h = node('h2', 'add-title', DAY_NAMES[day]); h.id = 'trainingDialogTitle';
      copy.append(h, node('p', 'add-sub', fmtDate(dateOfDay(day)) + ' · Schritt 2 von 2'));
      head.append(back, copy);
      const names = week.days[day].units.map(u => trainingName(u) + (u.status === 'done' ? ' (erledigt)' : ''));
      const has = node('p', 'add-has');
      if (names.length) has.innerHTML = 'Schon an diesem Tag: <strong>' + esc(names.join(', ')) + '</strong>';
      else has.textContent = 'An diesem Tag liegt noch nichts.';
      const confirm = button('add-confirm', past ? 'Für ' + DAY_NAMES[day] + ' nachtragen' : 'Am ' + DAY_NAMES[day] + ' hinzufügen', () => {
        if (!selected) return;
        const key = selected;
        closeTrainingDialog();
        /* Ein Training an einem vergangenen Tag ist ein Nachtrag und gilt als erledigt */
        changeWeek(TR[key].name + (past ? ' nachgetragen' : ' hinzugefügt'), () => {
          week.days[day].units.push({ id: 'u' + unitSeq++, kind: 'fixed', training: key, status: past ? 'done' : null, origDay: day, added: true });
          week.days[day].cycle = 0;
        });
      });
      confirm.disabled = true;
      const grid = node('div', 'add-grid'); grid.setAttribute('role', 'group'); grid.setAttribute('aria-label', 'Training auswählen');
      Object.keys(TR).forEach(key => {
        const b = button('add-option', '', () => {
          selected = key;
          grid.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.training === key)));
          confirm.disabled = false;
        });
        b.dataset.training = key; b.setAttribute('aria-pressed', 'false');
        b.append(ico(TR[key].icon, CATS[TR[key].cat].icoCls), node('span', '', TR[key].name));
        grid.appendChild(b);
      });
      body.append(head, has, grid, confirm, button('add-cancel', 'Abbrechen', closeTrainingDialog));
      focus = back;
    }
    trainingDialog.replaceChildren(grab, body);
    if (!trainingDialog.open) trainingDialog.showModal();
    if (focus) focus.focus({ preventScroll: true });
  }
  draw();
}
/* Alle bisherigen Wege zu «Training hinzufügen» fuehren in das neue Blatt, direkt zum Training */
const openTrainingPickerBase = openTrainingPicker;
openTrainingPicker = function(unit, day, adding = false, rate = false){
  if (adding && !unit){ openAddFlow(day); return; }
  openTrainingPickerBase(unit, day, adding, rate);
};
/* Die uebrigen Dialoge bleiben mittig: die Blatt-Form gehoert nur zum Hinzufuegen */
const openTrainingDialogBase = openTrainingDialog;
openTrainingDialog = function(title, body, caption = ''){
  trainingDialog.classList.remove('add-sheet');
  openTrainingDialogBase(title, body, caption);
};
trainingDialog.addEventListener('close', () => trainingDialog.classList.remove('add-sheet'));

/* Der Kreis am Ende der Leiste: «Neu» auf Heute und in der Woche, die Uhr im Fortschritt */
updatePlusFab = function(){
  const active = document.querySelector('.view.active')?.id;
  plusFab.hidden = false;
  if (active === 'view-progress'){
    plusFab.innerHTML = SV(IC.clock, 24, 2.1);
    plusFab.setAttribute('aria-label', 'Zeitraum wählen');
    plusFab.onclick = openRangePicker;
  } else {
    const inWeek = active === 'view-week';
    plusFab.innerHTML = svgStroke('plus', 24, 2.4);
    plusFab.setAttribute('aria-label', inWeek ? 'Training hinzufügen, zuerst den Tag wählen' : 'Training heute hinzufügen');
    plusFab.onclick = () => openAddFlow(inWeek ? null : todayIdx());
  }
};

/* =====================================================================
   FORTSCHRITT · eine Kachel, immer gleich hoch
   Ansicht «tage» oder «kw» (prefs.progView), umschaltbar mit dem Knopf oben rechts.
   ===================================================================== */
function colFor(H, a, b, label, now){
  const c = FormaModel.doneCount(H, dkey(a), dkey(b));
  return { label, now: !!now, total: c.done, days: c.days, parts: c.cats };
}
/* Saeulen: wenige mit Zahl darueber, viele (Jahr) schmal und ohne Zahl. Keine Soll-Marken. */
function barsHtml(cols, axis){
  const thin = cols.length > 12, max = Math.max(1, ...cols.map(c => c.total));
  const u = Math.min(34, Math.floor((thin ? 208 : 186) / max));
  let h = '<div class="pb' + (thin ? ' thin' : '') + '" role="img" aria-label="Erledigte Trainings: ' +
    esc(cols.map(c => c.label + ': ' + c.total).join(', ')) + '">';
  for (const c of cols){
    h += '<div class="pb-col' + (c.now ? ' now' : '') + '">';
    if (!c.total) h += '<i class="stub"></i>';
    else {
      if (!thin) h += '<em>' + c.total + '</em>';
      let first = true;
      for (const cat of AREA_ORDER){
        if (!c.parts[cat]) continue;
        h += '<i class="' + (first ? 'top' : '') + '" style="height:' + (c.parts[cat] * u) + 'px;background:' + CATS[cat].color + '"></i>';
        first = false;
      }
    }
    h += '</div>';
  }
  h += '</div><div class="pb-labels' + (thin ? ' thin' : '') + '" aria-hidden="true">' +
    (axis || cols.map(c => [c.label, c.now])).map(a => '<span' + (a[1] ? ' class="now"' : '') + '>' + esc(a[0]) + '</span>').join('') + '</div>';
  return h;
}
function lastWeeksCols(H, monday){
  const cols = [], cur = mondayOf(today()).getTime();
  for (let j = 5; j >= 0; j--){
    const a = dayAdd(monday, -7 * j);
    cols.push(colFor(H, a, dayAdd(a, 6), 'KW ' + kwOf(a), a.getTime() === cur));
  }
  return cols;
}
/* Wochen, die in den Zeitraum ragen, zaehlen nur mit ihren Tagen im Zeitraum */
function weekColsIn(H, from, to){
  const cols = [], cur = mondayOf(today()).getTime();
  for (let a = mondayOf(from); a <= to; a = dayAdd(a, 7)){
    const e = dayAdd(a, 6);
    cols.push(colFor(H, a < from ? from : a, e > to ? to : e, 'KW ' + kwOf(a), a.getTime() === cur));
  }
  return cols;
}
function keyCols(H, unit, keys){
  return keys.map(k => periodSpan(unit, k)).sort((a, b) => a[0] - b[0]).map(s => colFor(H, s[0], s[1],
    unit === 'week' ? s[0].getDate() + '.' + (s[0].getMonth() + 1) + '.' : unit === 'month' ? MONTH_NAMES[s[0].getMonth()].slice(0, 3) : String(s[0].getFullYear()), false));
}
function dayCell(H, key, label, t0){
  const cats = (H[key] || []).filter(e => e.s === 'done' && TR[e.t]).map(e => TR[e.t].cat), uniq = [...new Set(cats)];
  if (uniq.length > 1) return '<i class="d2" style="--category:' + CATS[uniq[0]].color + ';--c2:' + CATS[uniq[1]].color + '">' + label + '</i>';
  if (uniq.length === 1) return '<i class="d' + (cats.length > 1 ? ' twice' : '') + '" style="--category:' + CATS[uniq[0]].color + '">' + label + '</i>';
  return '<i class="' + (key === t0 ? 't0' : key > t0 ? 'f' : '') + '">' + label + '</i>';
}
function monthGridHtml(H, y, m){
  const lead = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), t0 = dkey(today());
  let h = '<div class="pm" role="img" aria-label="Kalender ' + MONTH_NAMES[m] + ' ' + y + ', Trainingstage sind farbig"><div class="pm-head">' +
    DAY_SHORT.map(d => '<small>' + d + '</small>').join('') + '</div><div class="pm-grid">' + '<i class="v"></i>'.repeat(lead);
  for (let d = 1; d <= n; d++) h += dayCell(H, dkey(new Date(y, m, d)), d, t0);
  return h + '</div></div>';
}
function yearMiniHtml(H, y){
  const t = today(), t0 = dkey(t);
  let h = '<div class="py" role="img" aria-label="Jahr ' + y + ', Trainingstage sind farbig">';
  for (let m = 0; m < 12; m++){
    const lead = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
    h += '<div' + (y === t.getFullYear() && m === t.getMonth() ? ' class="now"' : '') + '><small>' + MONTH_NAMES[m].slice(0, 3) + '</small><div class="py-grid">' + '<i class="v"></i>'.repeat(lead);
    for (let d = 1; d <= n; d++) h += dayCell(H, dkey(new Date(y, m, d)), '', t0);
    h += '</div></div>';
  }
  return h + '</div>';
}
/* Woche in sieben Spalten: erledigt gefuellt, geplant als Umriss, offener Wahltag gestrichelt */
function weekColsEl(H, monday){
  const wrap = node('div', 'pw'), t0 = dkey(today());
  wrap.setAttribute('role', 'img'); wrap.setAttribute('aria-label', 'Trainings je Wochentag');
  for (let i = 0; i < 7; i++){
    const d = dayAdd(monday, i), k = dkey(d), col = node('div', 'pw-col' + (k === t0 ? ' now' : '')), slot = node('div', 'pw-slot');
    for (const e of (H[k] || [])){
      const type = TR[e.t];
      if (e.s === 'done' && type){
        const b = node('i', 'd'); b.style.setProperty('--category', CATS[type.cat].color); b.appendChild(ico(type.icon)); slot.appendChild(b);
      } else if (!e.s && k >= t0){
        const b = node('i', type ? 'p' : 'o');
        if (type){ b.style.setProperty('--category', CATS[type.cat].color); b.appendChild(ico(type.icon)); }
        slot.appendChild(b);
      }
    }
    col.append(node('small', '', DAY_SHORT[i]), slot, node('span', '', String(d.getDate())));
    wrap.appendChild(col);
  }
  return wrap;
}
/* Vergleich als Satz. Im laufenden Zeitraum zaehlt der Zeitraum davor nur bis zum selben Tag,
   sonst stuende am Anfang immer ein Rueckstand da. */
function compareEl(sel, H, n){
  const p = node('p', 'pt-cmp');
  if (!sel.single){ p.textContent = rangeSummaryLabel(sel.unit, sel.keys); return p; }
  const span = periodSpan(sel.unit, sel.keys[0]), from = span[0], to = span[1], t = today(), cur = t >= from && t < dayAdd(to, 1);
  let pf, pt, label;
  if (sel.unit === 'week'){
    pf = dayAdd(from, -7); pt = dayAdd(pf, cur ? todayIdx() : 6);
    label = cur ? 'letzte Woche bis ' + DAY_NAMES[todayIdx()] : 'in der Woche davor';
  } else if (sel.unit === 'month'){
    pf = new Date(from.getFullYear(), from.getMonth() - 1, 1);
    const last = new Date(from.getFullYear(), from.getMonth(), 0);
    pt = cur ? new Date(pf.getFullYear(), pf.getMonth(), Math.min(t.getDate(), last.getDate())) : last;
    label = 'im ' + MONTH_NAMES[pf.getMonth()] + (cur ? ' bis zum ' + pt.getDate() + '.' : '');
  } else {
    pf = new Date(from.getFullYear() - 1, 0, 1);
    pt = cur ? new Date(pf.getFullYear(), t.getMonth(), t.getDate()) : new Date(pf.getFullYear(), 11, 31);
    label = pf.getFullYear() + (cur ? ' bis zum ' + fmtDate(pt) : '');
  }
  const ptKey = dkey(pt);
  if (!Object.keys(H).some(k => k <= ptKey)){ p.textContent = 'Noch kein Vergleich möglich'; return p; }
  const d = n - FormaModel.doneCount(H, dkey(pf), ptKey).done;
  p.innerHTML = SV(IC[d > 0 ? 'up' : d < 0 ? 'down' : 'eq'], 14, 2.4) + '<span><strong>' +
    (d > 0 ? d + ' mehr' : d < 0 ? (-d) + ' weniger' : 'Gleich viele') + '</strong> ' + (d === 0 ? 'wie ' : 'als ') + esc(label) + '</span>';
  return p;
}
/* Entwurf 4: Die Trainingsbereiche folgen dem gewaehlten Zeitraum. Soll = was im Zeitraum ansteht
   (Eintraege bis Ende der laufenden Woche, danach die Vorlage des Plans), Ist = was davon gemacht ist.
   Im laufenden Monat oder Jahr zeigt ein Strich auf dem Balken, was bis heute faellig war. */
function areaTotals(sel){
  const E = histAll(), tKey = dkey(today()), last = dkey(dateOfDay(6));
  const sum = { areas: {}, free: 0 };
  AREA_ORDER.forEach(c => { sum.areas[c] = { done: 0, total: 0, due: 0 }; });
  for (const k of sel.keys){
    const s = periodSpan(sel.unit, k), r = FormaModel.areaPlan(E, plan, DEFAULT_PLAN, dkey(s[0]), dkey(s[1]), tKey, last);
    AREA_ORDER.forEach(c => { for (const f of ['done', 'total', 'due']) sum.areas[c][f] += r.areas[c][f]; });
    sum.free += r.free;
  }
  return sum;
}
function areaPeriodLabel(sel){
  if (!sel.single) return sel.keys.length + ' ' + { week: 'Wochen', month: 'Monate', year: 'Jahre' }[sel.unit];
  const span = periodSpan(sel.unit, sel.keys[0]), from = span[0], t = today(), cur = t >= from && t < dayAdd(span[1], 1);
  if (sel.unit === 'week') return cur ? 'Diese Woche' : 'KW ' + kwOf(from);
  if (sel.unit === 'month') return MONTH_NAMES[from.getMonth()] + (from.getFullYear() !== t.getFullYear() ? ' ' + from.getFullYear() : '');
  return String(from.getFullYear());
}
function renderAreas(sel){
  const sum = areaTotals(sel), area = document.getElementById('progAreas'), t = today();
  const span = sel.single ? periodSpan(sel.unit, sel.keys[0]) : null;
  const running = !!span && sel.unit !== 'week' && t >= span[0] && t < dayAdd(span[1], 1);
  area.innerHTML = '<div class="area-head"><h2>Deine Trainingsbereiche</h2><span>' + esc(areaPeriodLabel(sel)) + '</span></div>';
  let marks = 0;
  AREA_ORDER.forEach(cat => {
    const p = sum.areas[cat], row = node('div', 'area-row'), name = CATS[cat].label;
    row.style.setProperty('--category', CATS[cat].color);
    row.appendChild(ico(AREA_ICONS[cat]));
    const d = node('div', 'area-detail');
    const num = p.total ? '<strong>' + p.done + '</strong> / ' + p.total : p.done ? '<strong>' + p.done + '</strong> zusätzlich' : 'Keine Einheiten';
    let say = name + ': ' + (p.total ? p.done + ' von ' + p.total + ' Einheiten erledigt' : p.done ? p.done + ' zusätzliche Einheit' + (p.done > 1 ? 'en' : '') + ' erledigt' : 'Keine Einheiten');
    let due = '', cap = '';
    if (running && p.total){
      const gap = p.due - p.done;
      if (p.due > 0 && p.due < p.total){ due = '<b class="area-due" style="left:' + (p.due / p.total * 100).toFixed(2) + '%"></b>'; marks++; }
      cap = '<p class="area-state">' + (gap > 0 ? '<strong>' + gap + '</strong> im Rückstand' : gap < 0 ? '<strong>' + (-gap) + '</strong> voraus' : 'Im Plan') + '</p>';
      say += ', bis heute fällig ' + p.due + (gap > 0 ? ', ' + gap + ' im Rückstand' : gap < 0 ? ', ' + (-gap) + ' voraus' : ', im Plan');
    }
    d.innerHTML = '<div class="area-label"><h3>' + name + '</h3><span>' + num + '</span></div>' +
      '<div class="area-bar"><div class="area-track" role="img" aria-label="' + esc(say) + '"><i style="width:' +
      (p.total ? Math.min(100, p.done / p.total * 100) : p.done ? 100 : 0) + '%"></i></div>' + due + '</div>' + cap;
    row.appendChild(d); area.appendChild(row);
  });
  const notes = [];
  if (marks) notes.push('Der Strich zeigt, was bis heute fällig war.');
  if (sum.free) notes.push(sum.free === 1 ? 'Dazu kommt 1 offener Wahltag.' : 'Dazu kommen ' + sum.free + ' offene Wahltage.');
  if (notes.length) area.appendChild(node('p', 'area-caption', notes.join(' ')));
}
renderProgress = function(){
  const H = histAll(), u = progUnit(), keys = progKeyList(), sel = { unit: u, keys, single: keys.length === 1 }, t = today();
  const view = prefs.progView === 'kw' ? 'kw' : 'tage';
  const chart = document.getElementById('progChart');
  const hadFocus = chart.contains(document.activeElement) && document.activeElement.classList.contains('pt-view');
  document.getElementById('progRange').textContent = progSpanText();

  const seg = document.getElementById('progSeg');
  seg.replaceChildren();
  [['week', 'Woche'], ['month', 'Monat'], ['year', 'Jahr']].forEach(([key, label]) => {
    const b = button(key === u ? 'on' : '', label, () => setProgUnit(key));
    b.setAttribute('aria-pressed', String(key === u)); seg.appendChild(b);
  });

  let total, kick, body;
  if (sel.single){
    const span = periodSpan(u, keys[0]), from = span[0], to = span[1], cur = t >= from && t < dayAdd(to, 1);
    total = FormaModel.doneCount(H, dkey(from), dkey(to));
    if (u === 'week'){
      kick = cur ? 'In dieser Woche' : 'KW ' + kwOf(from) + ' · ' + shortDate(from) + ' bis ' + shortDate(to);
      body = view === 'kw' ? barsHtml(lastWeeksCols(H, from)) : weekColsEl(H, from);
    } else if (u === 'month'){
      kick = 'Im ' + MONTH_NAMES[from.getMonth()] + (from.getFullYear() !== t.getFullYear() ? ' ' + from.getFullYear() : '');
      body = view === 'kw' ? barsHtml(weekColsIn(H, from, to)) : monthGridHtml(H, from.getFullYear(), from.getMonth());
    } else {
      kick = 'Im Jahr ' + from.getFullYear();
      body = view === 'kw' ? barsHtml(weekColsIn(H, from, to), MONTH_NAMES.map((n, m) => [n.slice(0, 3), from.getFullYear() === t.getFullYear() && m === t.getMonth()]))
                           : yearMiniHtml(H, from.getFullYear());
    }
  } else {
    const cols = keyCols(H, u, keys);
    total = { done: cols.reduce((a, c) => a + c.total, 0), days: cols.reduce((a, c) => a + c.days, 0) };
    kick = 'Im gewählten Zeitraum';
    body = barsHtml(cols, cols.length > 12 ? [[cols[0].label, false], [cols[cols.length - 1].label, false]] : null);
  }

  chart.replaceChildren();
  chart.appendChild(node('p', 'pt-kick', kick));
  const num = node('h2', 'pt-num');
  num.innerHTML = '<strong>' + total.done + '</strong><span>Training' + (total.done === 1 ? '' : 's') + ' an<br>' + total.days + ' Tag' + (total.days === 1 ? '' : 'en') + '</span>';
  chart.appendChild(num);
  if (sel.single){
    const toggle = button('pt-view', view === 'kw' ? 'Tage' : 'KW ' + kwOf(t), () => {
      prefs.progView = view === 'kw' ? 'tage' : 'kw'; saveJSON(K.prefs, prefs); renderProgress();
    });
    toggle.setAttribute('aria-label', view === 'kw' ? 'Zur Tagesansicht wechseln' : 'Zur Ansicht nach Kalenderwochen wechseln');
    chart.appendChild(toggle);
    if (hadFocus) toggle.focus({ preventScroll: true });
  }
  if (prefs.compare !== false) chart.appendChild(compareEl(sel, H, total.done));
  const fb = node('div', 'fb');
  if (typeof body === 'string') fb.innerHTML = body; else fb.appendChild(body);
  chart.appendChild(fb);
  const leg = node('p', 'pt-leg'); leg.setAttribute('aria-hidden', 'true');
  leg.innerHTML = AREA_ORDER.map(cat => '<span><i style="background:' + CATS[cat].color + '"></i>' + CATS[cat].label + '</span>').join('');
  chart.appendChild(leg);

  /* Solange das Training von heute offen ist, fuehrt ein Knopf direkt dorthin */
  const go = document.getElementById('progGo'), front = frontUnit(todayIdx());
  go.replaceChildren();
  if (front && !front.status){
    const b = button('cta', '', () => switchTab('today'));
    b.innerHTML = '<span>Zum Training von heute</span>' + svgStroke('chevR', 15, 2.4);
    go.appendChild(b);
  }

  renderAreas(sel);
  updateTopTitle();
  markFocusArea();
  bindSegment(seg, 'prog');
};

/* ---------- Einstellungen: Schalter fuer den Vergleichssatz ---------- */
const renderSettingsE3 = renderSettings;
renderSettings = function(body){
  renderSettingsE3(body);
  const caps = [...body.querySelectorAll('.set-cap')];
  const before = caps.find(c => c.textContent.startsWith('App-Leiste')) || caps.find(c => c.textContent.startsWith('Wochenplan'));
  const cap = node('div', 'set-cap', 'Fortschritt'), g = node('div', 'set-group'), row = node('div', 'set-row');
  row.appendChild(node('span', 'lab', 'Vergleich zum Zeitraum davor'));
  const on = () => prefs.compare !== false;
  const sw = button('switch' + (on() ? ' on' : ''), '', () => {
    prefs.compare = !on(); saveJSON(K.prefs, prefs);
    sw.classList.toggle('on', on()); sw.setAttribute('aria-checked', String(on()));
    renderProgress();
  });
  sw.setAttribute('role', 'switch'); sw.setAttribute('aria-checked', String(on()));
  sw.setAttribute('aria-label', 'Vergleich zum Zeitraum davor in der Fortschritts-Kachel');
  row.appendChild(sw); g.appendChild(row);
  const note = node('div', 'pl-none', 'Zeigt in der Kachel als Satz, wie du zur Woche, zum Monat oder zum Jahr davor stehst.');
  note.style.padding = '8px 2px 4px';
  if (before) before.before(cap, g, note); else body.append(cap, g, note);
};

/* ---------- Entwurf 4 · Kopf: beim Scrollen wird der Titel kleiner und rueckt in die Mitte ----------
   Skaliert wird um die Grundlinie der Schrift (--tbase), damit das Wort auf derselben Hoehe stehen bleibt.
   Gescrollt wird in der aktiven Ansicht (.view), das Ereignis steigt nicht auf: darum capture auf #main. */
const titleEl = document.getElementById('topTitleTxt'), topbarEl = document.getElementById('topbar');
function measureTitleBase(){
  const probe = document.createElement('span');
  probe.style.cssText = 'display:inline-block;width:0;height:0';
  titleEl.appendChild(probe);
  const base = probe.offsetTop;
  probe.remove();
  if (base > 0) titleEl.style.setProperty('--tbase', base + 'px');
}
/* Entwurf 11: Der Titel wandert mit dem Scrollweg mit, statt an einer Schwelle umzuspringen. Ueber die ersten
   TITLE_RANGE Pixel geht --tp weich von 0 auf 1, das CSS rechnet daraus Lage und Groesse. Die kurze Transition
   im CSS glaettet Spruenge, etwa vom Mausrad oder beim Wechsel der Ansicht. */
const TITLE_RANGE = 64;
function syncTitleScroll(){
  const v = document.querySelector('.view.active');
  const p = v ? Math.max(0, Math.min(1, v.scrollTop / TITLE_RANGE)) : 0;
  titleEl.style.setProperty('--tp', (p * p * (3 - 2 * p)).toFixed(3));
  topbarEl.classList.toggle('scrolled', p >= 1);
}
document.getElementById('main').addEventListener('scroll', syncTitleScroll, { capture: true, passive: true });
window.addEventListener('resize', measureTitleBase);
const updateTopTitleE4 = updateTopTitle;
updateTopTitle = function(){ updateTopTitleE4(); syncTitleScroll(); };
measureTitleBase();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureTitleBase);

/* ---------- Entwurf 5 · Hinweise beim Oeffnen einer Ansicht ----------
   Je Besuch einer Ansicht hoechstens ein Hinweis, der Reihe nach. Eine Meldung mit «Rückgängig»
   bleibt stehen, und waehrend ein Blatt offen ist oder die Leiste bearbeitet wird, kommt nichts.
   Aufgenommen ist nur, was man nicht sieht (Gesten, antippbare Zeilen) oder was nur ein Symbol traegt. */
const VIEW_HINTS = {
  today: [
    ['apps',   () => 'Lange auf eine App drücken: So fügst du Apps hinzu, änderst oder entfernst sie.'],
    ['tag',    () => frontUnit(todayIdx()) ? 'Ein Tipp auf den Namen des Trainings öffnet den Tag. Dort änderst oder verschiebst du es.' : null],
    ['kreuz',  () => { const u = frontUnit(todayIdx()); return u && !u.status ? 'Das Kreuz neben dem Hauptknopf lässt das Training aus.' : null; }],
    ['pfeil',  () => { const u = frontUnit(todayIdx()); return u && u.status ? 'Der Pfeil in der Kachel nimmt die Bewertung zurück.' : null; }],
    ['plan',   () => 'Die Zeile mit der Phase oben in der Kachel öffnet deinen Plan.'],
    ['profil', () => 'Das Personen-Symbol oben rechts öffnet die Einstellungen.'],
    ['plus',   () => 'Das Plus unten rechts fügt heute ein weiteres Training hinzu.']
  ],
  week: [
    ['ziehen',   () => 'Ein Training eine Sekunde halten und ziehen: So legst du es auf einen anderen Tag.'],
    ['kalender', () => 'Die Zeile mit der Kalenderwoche öffnet den Kalender.'],
    ['zurueck',  () => week.days[todayIdx()].units.some(u => u.status) ? 'Der Pfeil neben einem Training nimmt die Bewertung zurück.' : null],
    ['plusw',    () => 'Das Plus unten rechts fügt ein Training hinzu. Zuerst wählst du den Tag.']
  ],
  progress: [
    ['zeitraum', () => 'Die Uhr unten rechts wählt einen anderen Zeitraum, auch mehrere zusammen.'],
    ['ansicht',  () => document.querySelector('#progChart .pt-view') ? 'Der Knopf «KW ' + kwOf(today()) + '» in der Kachel wechselt zu Säulen je Kalenderwoche, «Tage» führt zurück.' : null],
    ['regler',   () => 'Woche, Monat und Jahr wechselst du auch durch Ziehen, genauso die Tabs unten.']
  ]
};
const hintTurn = { today: 0, week: 0, progress: 0 };
function viewHint(tab){
  const list = VIEW_HINTS[tab];
  if (!list || dockEdit || currentLayer()) return;
  if (!document.getElementById('statusToast').hidden && !document.getElementById('actionUndo').hidden) return;
  for (let n = 0; n < list.length; n++){
    const k = (hintTurn[tab] + n) % list.length, text = hintLeft(list[k][0]) ? list[k][1]() : null;
    if (text){ hintTurn[tab] = (k + 1) % list.length; hint(list[k][0], text); return; }
  }
}
const switchTabE5 = switchTab;
switchTab = function(name){
  const was = document.querySelector('.view.active');
  switchTabE5(name);
  if (!was || was.id !== 'view-' + name) viewHint(name);   /* nur beim Wechsel, nicht beim Tipp auf den aktiven Tab */
};
/* Beim Start gilt Heute als geoeffnet. Kurz warten, damit die Meldung nicht im Aufbau untergeht. */
setTimeout(() => { if (document.getElementById('view-today').classList.contains('active')) viewHint('today'); }, 900);

/* ---------- Einstellungen: Stil der App (Entwurf 10: Modern oder Grafisch) ---------- */
const renderSettingsE7 = renderSettings;
renderSettings = function(body){
  renderSettingsE7(body);
  const group = body.querySelector('.set-group');
  if (!group) return;
  const row = node('div', 'set-row'), pick = node('div', 'style-pick');
  row.appendChild(node('span', 'lab', 'Stil'));
  pick.setAttribute('role', 'group'); pick.setAttribute('aria-label', 'Stil der App');
  [['modern', 'Modern'], ['grafisch', 'Grafisch']].forEach(([key, label]) => {
    const b = button('', label, () => {
      prefs.style = key; applyTheme(); refreshViews(); repositionTabIndicator(false);
      pick.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    });
    b.setAttribute('aria-pressed', String(appStyle() === key));
    pick.appendChild(b);
  });
  row.appendChild(pick); group.appendChild(row);
  const note = node('div', 'pl-none', 'Modern: die grosse Figur ist eine blasse Fläche. Grafisch: die Figur ist ein Umriss. Alles andere ist gleich.');
  note.style.padding = '8px 2px 4px';
  group.after(note);
};

/* ---------- Start: alles einmal mit der neuen Darstellung zeichnen ---------- */
applyTheme();
refreshViews();
repositionTabIndicator(false);
