
'use strict';
/* =====================================================================
   Sport-App · Stufe 2 · gebaut nach Spec_Sport-App_Final_2026-07-04.md
   plus JB-Feedback vom 2026-07-04 (Auto-Flip, Pflicht-Erinnerung,
   Vollbild-Bibliothek, getönte Abhak-Knöpfe).
   Single-File-PWA, nur für JB. Speicher: forma_v2_* (V4 unangetastet)
   ENTWURF 1 (03.12.2026): separate Kopie von Forma 2.0 Build 16 mit eigenem
   Speicher forma_v21e_*. Neu: Perioden auf den Tag genau.
   ===================================================================== */

/* Handy-Vorschau: ?frame=1 simuliert die iPhone-Schutzbereiche (Statusleiste, Home-Balken) */
if (new URLSearchParams(location.search).has('frame')) document.documentElement.classList.add('inframe');

/* ---------- Icon-Helfer ---------- */
function ico(name, cls){
  const s = document.createElement('span');
  s.className = 'ico' + (cls ? ' ' + cls : '');
  s.style.setProperty('--src', 'url(' + ICONS[name] + ')');
  return s;
}
/* Selbst gezeichnete Strich-Symbole (dick, runde Kappen) — bewusst ohne
   Set-Icons, damit Haken/X/Pfeil keinen eingebauten Kreisrand mitbringen.
   Farbe über 'currentColor' → der Button steuert sie per CSS color. */
function svgStroke(kind, size, strokeW){
  const P = {
    check: '<path d="M5 12.6 L10 17.6 L19 6.8"/>',
    x:     '<path d="M6.5 6.5 L17.5 17.5 M17.5 6.5 L6.5 17.5"/>',
    back:  '<path d="M8.6 4.6 L4.6 8.6 L8.6 12.6 M4.6 8.6 H14.4 A4.8 4.8 0 0 1 14.4 18.2 H9"/>',
    plus:  '<path d="M12 5.2 V18.8 M5.2 12 H18.8"/>',
    chevR: '<path d="M9.5 5.2 L16.3 12 L9.5 18.8"/>',
    filter:'<path d="M4.6 6.6 H19.4 M7.6 12 H16.4 M10.6 17.4 H13.4"/>',
  };
  return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size +
    '" fill="none" stroke="currentColor" stroke-width="' + (strokeW || 3.4) +
    '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[kind] + '</svg>';
}
document.querySelectorAll('[data-ico]').forEach(el => {
  el.style.setProperty('--src', 'url(' + ICONS[el.dataset.ico] + ')');
});
document.querySelectorAll('[data-logo]').forEach(el => {
  const src = LOGOS[el.dataset.logo];
  el.innerHTML = src ? '<img class="applogo" src="' + src + '" alt="">' : '';
});

/* ---------- Trainings & Kategorien (Spec 3) ---------- */
const TR = {
  run:      { name:'Joggen',     cat:'cardio', icon:'figure.run',                             ntc:false },
  cycle:    { name:'Indoorbike', cat:'cardio', icon:'figure.indoor.cycle',                    ntc:false },
  strength: { name:'Kraft',      cat:'kraft',  icon:'figure.strengthtraining.traditional',    ntc:true  },
  hiit:     { name:'HIIT',       cat:'kraft',  icon:'figure.highintensity.intervaltraining',  ntc:true  },
  pilates:  { name:'Pilates',    cat:'kraft',  icon:'figure.pilates',                         ntc:true  },
  yoga:     { name:'Yoga',       cat:'flex',   icon:'figure.flexibility',                     ntc:true  },
  /* Build 13 (JB 30.09.): Schwimmen ist dabei, an Wahltagen aber erst nach
     dem Einschalten in den Einstellungen waehlbar (poolOff) */
  swim:     { name:'Schwimmen',  cat:'cardio', icon:'figure.pool.swim',                       ntc:false, poolOff:true }
};
const CATS = {
  cardio: { label:'Cardio',        color:'var(--green)',  icoCls:'ic-green'  },
  kraft:  { label:'Kraft',         color:'var(--orange)', icoCls:'ic-orange' },
  flex:   { label:'Beweglichkeit', color:'var(--blue)',   icoCls:'ic-blue'   }
};
/* Wahltag-Pool (JB 30.08.): Die alte Einschraenkung nach Tag (CHOICE.tue /
   CHOICE.wknd) ist raus — an JEDEM Wahltag stehen alle Trainings zur Wahl.
   Welche das sind, steuert neu die Einstellung «Wahltag» (prefs.choicePool);
   ohne Eintrag gilt: alle. u.opts bleibt in gespeicherten Wochen stehen und
   wird schlicht ignoriert. */
function choicePool(){
  const all = Object.keys(TR);
  const def = all.filter(k => !TR[k].poolOff);
  if (!Array.isArray(prefs.choicePool)) return def;
  const sel = prefs.choicePool.filter(k => TR[k]);
  return sel.length ? sel : def;
}
const DEFAULT_PLAN = {
  kraft: {
    periods: [ {from:12,to:2}, {from:6,to:8} ],
    days: ['hiit','choice:tue','yoga','strength','yoga','choice:wknd','choice:wknd']
  },
  cardio: {
    periods: [ {from:3,to:5}, {from:9,to:11} ],
    days: ['run','choice:tue','yoga','run','yoga','strength','strength']
  }
};
const DAY_NAMES  = ['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'];
const DAY_SHORT  = ['Mo','Di','Mi','Do','Fr','Sa','So'];
const MONTH_NAMES = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];

/* ---------- Speicher (Spec 13) ---------- */
/* Entwurf 1 (JB 03.12.2026): Der Entwurf speichert unter eigenen Schluesseln
   (forma_v21e_*). Forma 2.0 (forma_v2_*) wird nie beschrieben. */
const K = {
  plan:  'forma_v21e_plan',
  week:  'forma_v21e_week',
  prefs: 'forma_v21e_prefs',
  lib:   'forma_v21e_lib_custom',
  hist:  'forma_v21e_hist'   /* 08-01: Langzeit-Historie je Kalendertag */
};
const K_APPS = 'forma_v21e_apps';     /* eigene App-Verknuepfungen samt Bildern */
const K_SEED = 'forma_v21e_seeded';   /* merkt, dass die Erstuebernahme gelaufen ist */
/* Erster Start: Liegt im selben Browser ein Forma-2.0-Stand, wird er EINMAL als
   Startpunkt kopiert (nur gelesen). Danach laufen beide Staende getrennt. */
(function seedFromForma20(){
  try {
    if (localStorage.getItem(K_SEED)) return;
    const hasOwn = Object.values(K).some(k => localStorage.getItem(k) !== null);
    if (!hasOwn){
      for (const k of Object.values(K)){
        const v = localStorage.getItem(k.replace('forma_v21e_', 'forma_v2_'));
        if (v !== null) localStorage.setItem(k, v);
      }
    }
    localStorage.setItem(K_SEED, '1');
  } catch(e){}
})();
function loadJSON(key, fallback){
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
  catch(e){ return fallback; }
}
function saveJSON(key, val){ try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch(e){ document.getElementById('storageError').hidden = false; return false; } }
/* Nur echte Web-Links sind anklickbar — schützt vor javascript:-URLs in
   selbst erfassten Quell-Links (Sicherheits-Review JB 07-12) */
function safeHref(url){
  try {
    const u = new URL(String(url), location.href);
    if (u.protocol === 'http:' || u.protocol === 'https:') return u.href;
  } catch(e){}
  return null;
}

/* ---------- Datum ---------- */
function today(){ return new Date(); }
function mondayOf(d){
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const wd = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - wd);
  return x;
}
function weekKeyOf(d){
  const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = (x.getUTCDay() + 6) % 7;
  x.setUTCDate(x.getUTCDate() - dayNum + 3);
  const firstThu = new Date(Date.UTC(x.getUTCFullYear(), 0, 4));
  const ftDay = (firstThu.getUTCDay() + 6) % 7;
  firstThu.setUTCDate(firstThu.getUTCDate() - ftDay + 3);
  const wk = 1 + Math.round((x - firstThu) / 604800000);
  return x.getUTCFullYear() + '-W' + String(wk).padStart(2,'0');
}
function dateOfDay(idx){
  const m = mondayOf(today());
  const d = new Date(m); d.setDate(m.getDate() + idx);
  return d;
}
function fmtDate(d){ return d.getDate() + '. ' + MONTH_NAMES[d.getMonth()]; }
function todayIdx(){ return (today().getDay() + 6) % 7; }

/* ---------- Plan ---------- */
/* Gespeicherte Daten nie blind übernehmen: kaputte/fremde localStorage-
   Inhalte dürfen die App nicht beim Start crashen (Review JB 07-12) */
function validPlanShape(p){
  return FormaModel.validPlan(p);
}
let plan = loadJSON(K.plan, null);
if (!validPlanShape(plan)) plan = JSON.parse(JSON.stringify(DEFAULT_PLAN));
function savePlan(){ saveJSON(K.plan, plan); }

/* Entwurf 1 (JB 03.12.2026): Perioden auf den Tag genau. Die Rechnung liegt in
   model.js (FormaModel), damit sie ohne Browser pruefbar ist. */
function phaseForDate(d){
  return FormaModel.phaseOn(plan, DEFAULT_PLAN, d.getMonth() + 1, d.getDate());
}
function dayMonth(x, short){
  const n = MONTH_NAMES[x.m - 1];
  return x.d + '. ' + (short ? n.slice(0,3) : n);
}
/* «Dezember bis Februar» bei ganzen Monaten, sonst «8. Dezember bis 14. Februar» */
function periodSpanText(p, short){
  const st = FormaModel.periodStart(p), en = FormaModel.periodEnd(p);
  const name = m => short ? MONTH_NAMES[m - 1].slice(0,3) : MONTH_NAMES[m - 1];
  const glue = short ? ' – ' : ' bis ';
  if (FormaModel.wholeMonths(p)) return name(st.m) + glue + name(en.m);
  return dayMonth(st, short) + glue + dayMonth(en, short);
}
/* Luecke oder Doppelbelegung in Worten: «14. März», «1. bis 14. März», «März» */
function rangeText(r){
  if (r.days === 1) return dayMonth(r.from);
  if (r.from.m === r.to.m && r.from.d <= r.to.d){
    if (r.from.d === 1 && r.to.d === FormaModel.daysIn(r.to.m)) return MONTH_NAMES[r.to.m - 1];
    return r.from.d + '. bis ' + dayMonth(r.to);
  }
  return dayMonth(r.from) + ' bis ' + dayMonth(r.to);
}
function validatePeriods(pl){
  const c = FormaModel.coverage(pl);
  return { ok: c.ok, missing: c.missing.map(rangeText), overlap: c.overlap.map(rangeText) };
}
function currentPhase(){ return phaseForDate(today()); }

/* ---------- Phasen-Nummerierung (JB 07-31) ----------
   Der Plan hat zwei Phasen-ARTEN (Kraft, Cardio) mit je zwei Perioden, zusammen
   also vier Phasen im Jahr. Gezaehlt wird ab Jahresbeginn: Die Periode, die den
   1. Januar enthaelt, ist Phase 1, danach im Kalenderlauf weiter. Damit stimmt die
   Nummer auch, wenn JB die Perioden im Plan-Editor verschiebt. */
function phaseList(pl){
  const src = pl || plan;
  const ps = [];
  for (const ph of ['kraft','cardio'])
    src[ph].periods.forEach((p, pi) => ps.push({ ph, pi, p }));
  if (!ps.length) return [];
  const startOf = x => { const st = FormaModel.periodStart(x.p); return FormaModel.dayOfYear(st.m, st.d); };
  let first = ps.find(x => FormaModel.dayInPeriod(1, 1, x.p));
  if (!first) first = ps.slice().sort((a,b) => startOf(a) - startOf(b))[0];
  const base = startOf(first);
  const off = x => (startOf(x) - base + 365) % 365;
  return ps.slice().sort((a,b) => off(a) - off(b));
}
function currentPhaseInfo(){
  const t = today(), m = t.getMonth() + 1, d = t.getDate();
  const list = phaseList();
  const idx = list.findIndex(x => FormaModel.dayInPeriod(m, d, x.p));
  if (idx < 0) return { num:null, total:list.length, label:CATS[currentPhase()].label, span:'' };
  const x = list[idx];
  return {
    num: idx + 1,
    total: list.length,
    label: CATS[x.ph].label,
    span: periodSpanText(x.p)
  };
}
/* Wochen-Batterie: ein Segment je Wochentag. Trainiert = sattes Gruen,
   nichts gemacht = blasses Gruen (JB-Vorgabe: kein neutrales Grau). */
function weekBattery(){
  const days = week.days.map(d => d.units.some(u => u.status === 'done'));
  return { days, done: days.filter(Boolean).length, total: days.length };
}

/* ---------- Wochen-Zustand ---------- */
function validWeekShape(w){
  return FormaModel.validWeek(w);
}
let week = loadJSON(K.week, null);
if (!validWeekShape(week)) week = null; /* ensureWeek() legt dann neu an */
let unitSeq = 1;

function newWeek(){
  /* Entwurf 1: Jeder Wochentag nimmt die Vorlage der Phase, die an SEINEM Datum
     gilt. Wechselt die Phase mitten in der Woche, wechselt die Vorlage am selben Tag. */
  const ph = currentPhase();
  const monday = mondayOf(today());
  const days = [];
  for (let i = 0; i < 7; i++){
    const date = new Date(monday); date.setDate(monday.getDate() + i);
    const def = plan[phaseForDate(date)].days[i];
    const u = { id: 'u' + (unitSeq++), origDay: i };
    if (typeof def === 'string' && def.indexOf('choice') === 0){
      u.kind = 'choice';
      u.opts = def === 'choice:wknd' ? 'wknd' : 'tue';
      u.chosen = null;
    } else {
      u.kind = 'fixed';
      u.training = def;
    }
    u.status = null;
    days.push({ units: def ? [u] : [], cycle: 0 });
  }
  return { key: weekKeyOf(today()), phase: ph, days, moves: [] };
}
function ensureWeek(){
  if (!week || week.key !== weekKeyOf(today())){
    if (week) syncHist();
    week = newWeek();
    saveWeek();
  }
  /* Migration: alte Undo-Einträge ohne Schnappschuss verwerfen (Format 07-06) */
  week.moves = (Array.isArray(week.moves) ? week.moves : []).filter(m => m && FormaModel.validDays(m.before));
  week.days.forEach(d => { if (typeof d.cycle !== 'number' || !(d.cycle >= 0)) d.cycle = 0; });
  let maxId = 0;
  week.days.forEach(d => d.units.forEach(u => {
    const n = parseInt(String(u.id).slice(1), 10); if (n > maxId) maxId = n;
  }));
  unitSeq = maxId + 1;
}
/* =====================================================================
   HISTORIE (JB 08-01)
   Bisher kannte die App nur die laufende Woche; beim Wochenwechsel war der
   alte Stand weg. Neu wird jeder bewertete Tag zusaetzlich datumsbasiert in
   `hist` abgelegt: { '2026-08-01': [{t:'run', s:'done'}, ...] }. Damit hat der
   Kalender eine Quelle und die Sicherung etwas zu exportieren.
   ===================================================================== */
let hist = loadJSON(K.hist, null);
if (!hist || typeof hist !== 'object' || Array.isArray(hist)) hist = {};
function saveHist(){ saveJSON(K.hist, hist); }
function isoDate(d){
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2,'0')
       + '-' + String(d.getDate()).padStart(2,'0');
}
/* Schreibt die sieben Tage der laufenden Woche in die Historie. Laeuft bei
   jedem saveWeek() mit, damit Nachtragen und Rueckgaengig sofort ankommen. */
function syncHist(){
  for (let i = 0; i < 7; i++){
    const key = FormaModel.dateKey(FormaModel.dateForWeek(week.key, i));
    const entries = week.days[i].units
      .map(u => u.added
        ? { t: unitTraining(u) || null, s: u.status, kind:u.kind, x:true }
        : { t: unitTraining(u) || null, s: u.status, kind:u.kind });
    if (entries.length) hist[key] = entries;
    else delete hist[key];
  }
  saveHist();
}
function histFor(dateObj){ return hist[isoDate(dateObj)] || null; }

function saveWeek(){ saveJSON(K.week, week); syncHist(); }

function unitTraining(u){ return u.kind === 'fixed' ? u.training : u.chosen; }
function unitById(id){
  for (let i = 0; i < 7; i++){
    const u = week.days[i].units.find(x => x.id === id);
    if (u) return { unit: u, day: i };
  }
  return null;
}
function frontUnit(dayIdx){
  const d = week.days[dayIdx];
  const us = d.units;
  if (!us.length) return null;
  const off = d.cycle % us.length;
  const rot = us.slice(off).concat(us.slice(0, off));
  /* Ohne Zaehler-Tipp steht die erste offene Einheit vorne; nach einem
     Tipp auf «x2» rotiert es strikt durch ALLE Einheiten, auch bewertete,
     damit jede einzeln umgestellt werden kann (JB 07-06). */
  if (d.cycle === 0) return rot.find(u => !u.status) || rot[rot.length - 1];
  return rot[0];
}

/* Vergangene Tage gelten automatisch als gemacht: Jede Einheit ohne Status,
   deren Training feststeht (fixed oder gewählter Wahltag), wird 'done'.
   Offen bleiben nur vergangene Wahltage ohne Wahl (JB 07-05). */
function autoResolvePast(){
  if (!prefs.autoCompletePast) return;
  let changed = false;
  for (let i = 0; i < todayIdx(); i++){
    week.days[i].units.forEach(u => {
      if (!u.status && unitTraining(u)){ u.status = 'done'; changed = true; }
    });
  }
  if (changed) saveWeek();
}

/* ---------- Fortschritt (Spec 6) ---------- */
function calcProgress(){
  const res = { cardio:{done:0,total:0}, kraft:{done:0,total:0}, flex:{done:0,total:0} };
  week.days.forEach(d => d.units.forEach(u => {
    if (u.kind === 'fixed'){
      if (!TR[u.training]) return;
      const c = TR[u.training].cat;
      if (!u.added) res[c].total++; /* Build 13: Zusatztrainings erhoehen das Ziel nicht */
      if (u.status === 'done') res[c].done++;
    } else if (u.status && u.chosen){
      if (!TR[u.chosen]) return;
      const c = TR[u.chosen].cat;
      res[c].total++;
      if (u.status === 'done') res[c].done++;
    }
  }));
  return res;
}

/* ---------- Prefs / Theme ---------- */
let prefs = loadJSON(K.prefs, null);
if (!prefs || typeof prefs !== 'object' || Array.isArray(prefs)) prefs = { theme:'dark', autoCompletePast:false };
if (prefs.theme !== 'light') prefs.theme = 'dark';
/* Wahltag-Pool saeubern: alles ausser einer Liste gilt als «alle» (JB 30.08.) */
if (prefs.choicePool !== undefined && !Array.isArray(prefs.choicePool)) delete prefs.choicePool;
function applyTheme(){
  document.documentElement.dataset.theme = prefs.theme;
  /* Entwurf 1: «neu» = Kanten und Knoepfe nach dem Teach-Design, «alt» = wie Forma 2.0 */
  document.documentElement.dataset.look = prefs.look === 'alt' ? 'alt' : 'neu';
  saveJSON(K.prefs, prefs);
}
applyTheme();

/* =====================================================================
   HEUTE-VIEW · Kachel zeigt immer den heutigen Tag.
   Tageswechsel macht die App selbst: Beim Öffnen an einem neuen Tag
   dreht die zuletzt gezeigte Karte weg und die heutige herein (JB 07-04).
   ===================================================================== */
const stage = document.getElementById('stage');
let flipping = false;

let addingExtraDay = null;

let currentCard = null;
function saveSnapshot(){
  const idx = todayIdx();
  const unit = frontUnit(idx);
  prefs.lastCard = {
    wk: week.key, day: idx,
    dayName: DAY_NAMES[idx], dateStr: fmtDate(dateOfDay(idx)),
    t: unit ? unitTraining(unit) : null,
    rest: !unit
  };
  saveJSON(K.prefs, prefs);
  updatePlusFab(); /* laeuft bei jedem Karten-Rebuild mit (JB 07-30) */
}

/* ---------- Rad-Picker (C3, Spec 8 + JB 07-04) ----------
   Optik und Scroll-Verhalten wie die Stufe-1-Demo (Snap + Fade), nur
   grösser. Festgelegt wird die Wahl erst über den Bestätigen-Knopf. */
function trainingWheelEntries(keys){
  return keys.map(k => ({ k, label: TR[k].name, icon: TR[k].icon, cls: CATS[TR[k].cat].icoCls }));
}


'use strict';
/* =====================================================================
   WOCHE-VIEW · Übersicht, Umplanen per Drag (verschieben), Undo
   ===================================================================== */
const weekList = document.getElementById('weekList');
const undoBar  = document.getElementById('undoBar');
const undoMsg  = document.getElementById('undoMsg');


/* Drag & Drop (Spec 7.2, überarbeitet JB 07-12): flüssig & eindeutig.
   – Globales Schloss: immer nur EINE Karte gleichzeitig ziehbar, Zweit-
     finger werden ignoriert (vorher konnten parallele Drags einander die
     Startwerte überschreiben und mehrere Kacheln zugleich bewegen).
   – Aktivierung nach kurzem Halten (180 ms) oder klarem vertikalem Zug;
     ab Aktivierung wird touchmove abgefangen, damit iOS die Geste nicht
     als Scrollen/Gummiband übernimmt und den Drag per pointercancel
     abbricht (das war das «Hängen»).
   – Bewegung über einen rAF-Loop mit einmalig vermessenen Zonen (keine
     Layout-Reads pro Frame) — die Karte klebt ruckelfrei am Finger.
   – Die Ziel-Zonen decken die Liste lückenlos ab: Mitte einer Kachel =
     stapeln (weisser Rahmen), alles andere = nächstliegende Lücke
     (weisser Strich). Der Strich GLEITET animiert zur Lücke, eine kleine
     Hysterese verhindert Flackern an den Zonengrenzen — der Indikator
     steht immer ruhig dort, wo die Karte abgelegt würde.
   Ziel-Arten wie gehabt: Stapeln und Einfügen (Tage rotieren);
   Undo über Schnappschüsse. */
let dragMoved = false;
const weekDrag = { owner:null, active:false, cancel:null }; /* globales Drag-Schloss */
function snapshotDays(){
  return JSON.parse(JSON.stringify(week.days));
}
function pushMove(label){
  week.moves.push({ label, before: snapshotDays() });
  if (week.moves.length > 25) week.moves.shift(); /* Undo-Verlauf begrenzen (Speicher) */
}
function ensureInsertLine(){
  let l = weekList.querySelector('.insert-line');
  if (!l){ l = document.createElement('div'); l.className = 'insert-line'; weekList.appendChild(l); }
  return l;
}
function attachDrag(row, fromIdx){
  const unit = frontUnit(fromIdx);
  if (!unit) return;

  /* Build 18 (JB 09.08.): 1 Sekunde halten, dann hebt die Kachel ab. Wer
     vorher wischt, scrollt einfach die Liste — das Verschieben passiert nie
     mehr aus Versehen. MOVE_TOL ist die Wackeltoleranz waehrend des Haltens. */
  const HOLD_MS = 1000, HYST = 6, MOVE_TOL = 10;
  let pid = null, pending = false, dragging = false;
  let startX = 0, startY = 0, lastY = 0, baseY = 0, baseScroll = 0;
  let holdTimer = null, rafId = 0, liftEl = null;
  let listR = null, zones = null, gapYs = null;
  let target = null, curZi = -1, outlined = null, lineShown = false;

  function clearHold(){ if (holdTimer){ clearTimeout(holdTimer); holdTimer = null; } }
  function abortPending(){ clearHold(); pending = false; pid = null; if (weekDrag.owner === row) weekDrag.owner = null; }

  /* Zonen einmal beim Anheben vermessen (Content-Koordinaten der Liste).
     Mitte einer Kachel (34–66 %) = stapeln, alles andere gehört zur
     nächstliegenden Lücke — keine toten Bereiche. */
  function buildZones(){
    const sc = weekList.scrollTop;
    const rows = [...weekList.querySelectorAll('.wrow')]
      .filter(r => r !== liftEl && r.dataset.day !== undefined)
      .map(r => {
        const rc = r.getBoundingClientRect();
        return { el: r, i: parseInt(r.dataset.day, 10),
                 top: rc.top - listR.top + sc, bot: rc.bottom - listR.top + sc };
      })
      .sort((a, b) => a.i - b.i);
    gapYs = [];
    rows.forEach((r, k) => {
      const prev = rows[k - 1];
      gapYs.push(prev ? (prev.bot + r.top) / 2 : r.top - 6);
    });
    if (rows.length) gapYs.push(rows[rows.length - 1].bot + 6);
    zones = [];
    rows.forEach(r => {
      const h = r.bot - r.top;
      if (!liftEl && r.i === fromIdx){
        /* eigene (liegende) Kachel: obere Hälfte → eigene Lücke, untere
           Hälfte fällt in die Folgezone — beides heisst «kehrt zurück» */
        zones.push({ y: r.top + h / 2, target: { gap: r.i } });
      } else {
        zones.push({ y: r.top + h * 0.34, target: { gap: r.i } });
        zones.push({ y: r.top + h * 0.66, target: { stack: r.i, el: r.el } });
      }
    });
    zones.push({ y: Infinity, target: { gap: rows.length } });
  }
  function updateTarget(y){
    let zi = 0;
    while (zi < zones.length - 1 && y > zones[zi].y) zi++;
    if (zi === curZi) return;
    if (curZi >= 0 && Math.abs(zi - curZi) === 1){
      /* Hysterese: erst wechseln, wenn der Finger klar in der neuen Zone ist */
      const lower = zi > 0 ? zones[zi - 1].y : -Infinity;
      const depth = Math.min(y - lower, zones[zi].y - y);
      if (depth < HYST) return;
    }
    curZi = zi;
    applyTarget(zones[zi].target);
  }
  function applyTarget(t){
    target = t;
    const line = ensureInsertLine();
    if (t.stack !== undefined){
      if (outlined !== t.el){
        if (outlined) outlined.classList.remove('droptarget');
        t.el.classList.add('droptarget');
        outlined = t.el;
      }
      line.classList.remove('show'); lineShown = false;
    } else {
      if (outlined){ outlined.classList.remove('droptarget'); outlined = null; }
      const y = gapYs[Math.min(t.gap, gapYs.length - 1)] - 1.5; /* halbe Strichhoehe → mittig */
      if (!lineShown){
        /* frisch einblenden: erst positionieren (ohne Gleiten), dann zeigen */
        line.classList.add('jump');
        line.style.transform = 'translateY(' + y + 'px)';
        void line.offsetWidth;
        line.classList.remove('jump');
        line.classList.add('show');
        lineShown = true;
      } else {
        line.style.transform = 'translateY(' + y + 'px)';
      }
    }
  }
  function activate(){
    if (dragging || !pending) return;
    pending = false; clearHold();
    dragging = true; dragMoved = true;
    weekDrag.active = true; weekDrag.cancel = cancelDrag;
    /* Ab jetzt gehoert die Geste dem Drag: kein natives Scrollen mehr */
    row.style.touchAction = 'none';
    listR = weekList.getBoundingClientRect();
    baseY = lastY; baseScroll = weekList.scrollTop; /* Re-Baseline: kein Sprung beim Anheben */
    const d = week.days[fromIdx];
    if (d.units.length > 1){
      /* Vom Stapel löst sich nur das oberste Training (JB 07-12): ein
         fliegender Klon folgt dem Finger, die Kachel selbst bleibt an Ort
         und Stelle und zeigt sofort die restlichen Trainings. */
      const rowR = row.getBoundingClientRect();
      liftEl = row.cloneNode(true);
      liftEl.querySelectorAll('.stackbadge, .openbadge').forEach(n => n.remove());
      liftEl.classList.remove('today-row');
      liftEl.classList.add('dragging');
      liftEl.style.position = 'absolute';
      liftEl.style.left = (rowR.left - listR.left) + 'px';
      liftEl.style.top = (rowR.top - listR.top + baseScroll) + 'px';
      liftEl.style.width = rowR.width + 'px';
      liftEl.style.height = rowR.height + 'px';
      liftEl.style.margin = '0';
      liftEl.style.pointerEvents = 'none';
      weekList.appendChild(liftEl);
      /* Kachel darunter sofort ohne das gezogene Training zeichnen — rein
         optisch, die Daten bleiben bis zum Loslassen unangetastet */
      const keep = d.units;
      d.units = d.units.filter(u => u.id !== unit.id);
      const fresh = buildWeekRow(fromIdx);
      d.units = keep;
      row.className = fresh.className;
      row.replaceChildren(...[...fresh.childNodes]);
    } else {
      row.classList.add('dragging');
    }
    buildZones();
    curZi = -1; target = null; outlined = null; lineShown = false;
    try { row.setPointerCapture(pid); } catch(err){}
    try { if (navigator.vibrate) navigator.vibrate(8); } catch(err){}
    rafId = requestAnimationFrame(frame);
  }
  function frame(){
    if (!dragging) return;
    /* Auto-Scroll an den Listenrändern (nur wenn die Liste scrollen kann) */
    const maxSc = weekList.scrollHeight - weekList.clientHeight;
    if (maxSc > 0){
      const EDGE = 46, sc0 = weekList.scrollTop;
      if (lastY < listR.top + EDGE && sc0 > 0){
        weekList.scrollTop = Math.max(0, sc0 - Math.min(12, (listR.top + EDGE - lastY) * 0.3));
      } else if (lastY > listR.bottom - EDGE && sc0 < maxSc){
        weekList.scrollTop = Math.min(maxSc, sc0 + Math.min(12, (lastY - (listR.bottom - EDGE)) * 0.3));
      }
    }
    const sc = weekList.scrollTop;
    const dy = (lastY - baseY) + (sc - baseScroll);
    (liftEl || row).style.transform = 'translate3d(0,' + dy + 'px,0) scale(1.02)';
    updateTarget(lastY - listR.top + sc);
    rafId = requestAnimationFrame(frame);
  }
  function finishDrag(cancelled){
    dragging = false;
    row.style.touchAction = ''; /* Scrollen wieder freigeben (Build 18) */
    cancelAnimationFrame(rafId);
    weekDrag.owner = null; weekDrag.active = false; weekDrag.cancel = null;
    const line = weekList.querySelector('.insert-line');
    if (line) line.classList.remove('show');
    if (outlined){ outlined.classList.remove('droptarget'); outlined = null; }
    const t = cancelled ? null : target;
    const wasLift = !!liftEl;
    if (liftEl){ liftEl.remove(); liftEl = null; }
    row.classList.remove('dragging');
    row.style.transform = ''; /* ohne .dragging greift die .2s-Transition: Karte gleitet zurück */
    target = null; curZi = -1; lineShown = false;
    if (t && t.stack !== undefined && t.stack !== fromIdx){
      stackUnit(unit.id, fromIdx, t.stack);
    } else if (t && t.gap !== undefined && t.gap !== fromIdx && t.gap !== fromIdx + 1){
      insertUnit(unit.id, fromIdx, t.gap);
    } else if (wasLift){
      renderWeekView(); /* nichts (Neues) getroffen: Stapel-Optik zurück */
    }
    setTimeout(() => { dragMoved = false; }, 60);
  }
  function cancelDrag(){
    if (!dragging) return;
    pid = null;
    finishDrag(true);
  }

  row.addEventListener('pointerdown', e => {
    if (weekDrag.owner || pid !== null) return; /* eine Geste zur Zeit */
    if (e.isPrimary === false) return;
    if (e.button !== undefined && e.button > 0) return;
    if (e.target.closest('.stackbadge') || e.target.closest('.wstat') || e.target.closest('.wico-btn')) return;
    weekDrag.owner = row;
    pid = e.pointerId; pending = true; dragMoved = false;
    startX = e.clientX; startY = e.clientY; lastY = e.clientY;
    holdTimer = setTimeout(() => { holdTimer = null; if (pending) activate(); }, HOLD_MS);
  });
  row.addEventListener('pointermove', e => {
    if (e.pointerId !== pid) return;
    lastY = e.clientY;
    if (dragging || !pending) return;
    if (e.buttons !== undefined && e.buttons === 0){ abortPending(); return; } /* verwaist (Maus) */
    const dx = e.clientX - startX, dy = e.clientY - startY;
    /* Build 18: jede nennenswerte Bewegung vor Ablauf der Sekunde bricht ab —
       die Geste gehoert dann dem Scrollen, nicht dem Verschieben. */
    if (Math.abs(dx) > MOVE_TOL || Math.abs(dy) > MOVE_TOL) abortPending();
  });
  /* Touch: solange die Geste uns gehört, natives Scrollen unterbinden —
     sonst reisst iOS den Drag mit pointercancel ab («Hängen») */
  row.addEventListener('touchmove', e => {
    if (dragging){
      if (e.cancelable) e.preventDefault();
      else cancelDrag(); /* natives Scrollen hat schon übernommen */
      return;
    }
    if (!pending) return;
    const t0 = e.touches[0]; if (!t0) return;
    const dx = t0.clientX - startX, dy = t0.clientY - startY;
    /* Build 18: waehrend der Haltesekunde nichts abfangen — iOS scrollt
       normal weiter, sobald der Finger sich bewegt. */
    if (Math.abs(dx) > MOVE_TOL || Math.abs(dy) > MOVE_TOL) abortPending();
  }, { passive: false });
  row.addEventListener('pointerleave', e => {
    if (e.pointerId === pid && pending && !dragging) abortPending();
  });
  const end = e => {
    if (e.pointerId !== pid) return;
    clearHold();
    pid = null;
    if (!dragging){
      if (pending){ pending = false; if (weekDrag.owner === row) weekDrag.owner = null; }
      return;
    }
    finishDrag(e.type === 'pointercancel');
  };
  row.addEventListener('pointerup', end);
  row.addEventListener('pointercancel', end);
}
/* Stapeln: Einheit zum Zieltag dazulegen (Zähler «x2») */
function stackUnit(unitId, from, to){
  const info = unitById(unitId);
  if (!info) return;
  pushMove((unitTraining(info.unit) ? TR[unitTraining(info.unit)].name : 'Wahltag') +
    ': ' + DAY_SHORT[from] + ' auf ' + DAY_SHORT[to] + ' gelegt');
  const src = week.days[from];
  const i = src.units.findIndex(u => u.id === unitId);
  const [u] = src.units.splice(i, 1);
  week.days[to].units.push(u);
  saveWeek();
  renderWeekView(); showToday(); renderProgress(); updateBadges();
}
/* Einfügen in eine Lücke: die Tage dazwischen rutschen um eine Position */
function insertUnit(unitId, from, gap){
  const target = gap <= from ? gap : gap - 1;
  if (target === from) { renderWeekView(); return; }
  const info = unitById(unitId);
  if (!info) return;
  pushMove((unitTraining(info.unit) ? TR[unitTraining(info.unit)].name : 'Wahltag') +
    ': als ' + DAY_SHORT[target] + ' eingefügt');
  const src = week.days[from];
  const i = src.units.findIndex(u => u.id === unitId);
  const [u] = src.units.splice(i, 1);
  const rest = src.units.slice(); /* weitere Einheiten bleiben beim Wochentag */
  const copy = week.days.map(d => ({ units: d.units, cycle: d.cycle }));
  if (target < from){
    for (let d0 = from; d0 > target; d0--){
      week.days[d0].units = copy[d0 - 1].units;
      week.days[d0].cycle = copy[d0 - 1].cycle;
    }
  } else {
    for (let d0 = from; d0 < target; d0++){
      week.days[d0].units = copy[d0 + 1].units;
      week.days[d0].cycle = copy[d0 + 1].cycle;
    }
  }
  week.days[target].units = [u];
  week.days[target].cycle = 0;
  if (rest.length) week.days[from].units = week.days[from].units.concat(rest);
  saveWeek();
  renderWeekView(); showToday(); renderProgress(); updateBadges();
}
function updateUndoBar(){
  const m = week.moves[week.moves.length - 1];
  undoBar.classList.toggle('hidden', !m);
  if (m) undoMsg.textContent = m.label;
}
document.getElementById('undoBtn').onclick = () => {
  const m = week.moves.pop();
  if (!m) return;
  week.days = m.before;
  saveWeek();
  renderWeekView(); showToday(); renderProgress(); updateBadges();
};

let progRange = null;   /* null = laufende Woche | {unit, keys:[], label} */

function isoFromKey(k){ const p = k.split('-'); return new Date(+p[0], +p[1]-1, +p[2]); }
function monthKeyOf(d){ return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0'); }
/* Vorhandene Zeitraeume aus der Historie, laufende Periode immer dabei */
function rangeOptions(unit){
  const map = new Map();
  const add = (key, sort) => { if (!map.has(key)) map.set(key, sort); };
  Object.keys(hist).forEach(k => {
    const d = isoFromKey(k);
    if (unit === 'week'){ const m = mondayOf(d); add(m.getTime(), m.getTime()); }
    else if (unit === 'month'){ add(monthKeyOf(d), d.getFullYear()*100 + d.getMonth()); }
    else { add(String(d.getFullYear()), d.getFullYear()); }
  });
  const t = today();
  if (unit === 'week') add(mondayOf(t).getTime(), mondayOf(t).getTime());
  else if (unit === 'month') add(monthKeyOf(t), t.getFullYear()*100 + t.getMonth());
  else add(String(t.getFullYear()), t.getFullYear());
  return [...map.entries()].sort((a,b) => b[1]-a[1]).map(e => e[0]);
}
function rangeOptionLabel(unit, key){
  if (unit === 'week'){
    const mon = new Date(+key), sun = new Date(+key); sun.setDate(sun.getDate()+6);
    return fmtDate(mon) + ' – ' + fmtDate(sun) + ' ' + sun.getFullYear();
  }
  if (unit === 'month'){ const p = key.split('-'); return MONTH_NAMES[+p[1]-1] + ' ' + p[0]; }
  return key;
}
/* Zaehlt Historie-Eintraege im gewaehlten Zeitraum. total = bewertete
   Einheiten (done + skip); Monate/Jahre tagesgenau ueber die Kalendertage. */
function calcProgressRange(){
  const res = { cardio:{done:0,total:0}, kraft:{done:0,total:0}, flex:{done:0,total:0} };
  if (!progRange) return res;
  const sel = new Set(progRange.keys.map(String));
  Object.keys(hist).forEach(k => {
    const d = isoFromKey(k);
    let inSel;
    if (progRange.unit === 'week') inSel = sel.has(String(mondayOf(d).getTime()));
    else if (progRange.unit === 'month') inSel = sel.has(monthKeyOf(d));
    else inSel = sel.has(String(d.getFullYear()));
    if (!inSel) return;
    hist[k].forEach(e => {
      if (!TR[e.t]) return;
      const c = TR[e.t].cat;
      if (!e.x) res[c].total++;
      if (e.s === 'done') res[c].done++;
    });
  });
  return res;
}
function rangeSummaryLabel(unit, keys){
  if (keys.length === 1) return rangeOptionLabel(unit, keys[0]);
  const words = { week:'Wochen', month:'Monate', year:'Jahre' };
  return keys.length + ' ' + words[unit] + ' zusammengezählt';
}
const rangeWrap = document.getElementById('rangeWrap');
let rgUnit = 'week', rgSel = new Set();
function openRangePicker(){
  rgUnit = progRange ? progRange.unit : 'week';
  rgSel = new Set(progRange ? progRange.keys.map(String) : []);
  renderRangePicker();
  rangeWrap.classList.add('show');
}
function closeRangePicker(){ rangeWrap.classList.remove('show'); }
rangeWrap.addEventListener('click', e => { if (e.target === rangeWrap) closeRangePicker(); });
function renderRangePicker(){
  rangeWrap.innerHTML = '';
  const box = document.createElement('div'); box.className = 'rangebox';
  const h = document.createElement('h3'); h.textContent = 'Zeitraum'; box.appendChild(h);
  const cap = document.createElement('div'); cap.className = 'rg-cap';
  cap.textContent = 'Mehrere auswählbar'; box.appendChild(cap);

  const seg = document.createElement('div'); seg.className = 'cal-seg';
  [['week','Wochen'],['month','Monate'],['year','Jahre']].forEach(([k, lab]) => {
    const b = document.createElement('button'); b.textContent = lab;
    if (rgUnit === k) b.classList.add('on');
    b.setAttribute('aria-pressed', String(rgUnit === k));
    b.onclick = () => { if (rgUnit === k) return; rgUnit = k; rgSel = new Set(); renderRangePicker(); };
    seg.appendChild(b);
  });
  box.appendChild(seg);

  const list = document.createElement('div'); list.className = 'rg-list';
  const opts = rangeOptions(rgUnit);
  if (!opts.length){
    const n = document.createElement('div'); n.className = 'rg-none';
    n.textContent = 'Noch keine Einträge in der Historie.';
    list.appendChild(n);
  }
  opts.forEach(key => {
    const row = document.createElement('button'); row.className = 'rg-row';
    if (rgSel.has(String(key))) row.classList.add('on');
    row.setAttribute('aria-pressed',String(rgSel.has(String(key))));
    row.style.width = '100%';
    const lab = document.createElement('span'); lab.className = 'lab';
    lab.textContent = rangeOptionLabel(rgUnit, key);
    row.appendChild(lab);
    const chk = document.createElement('span'); chk.className = 'rg-check';
    chk.innerHTML = svgStroke('check', 13, 3.6);
    row.appendChild(chk);
    row.onclick = () => {
      const ks = String(key);
      if (rgSel.has(ks)) rgSel.delete(ks); else rgSel.add(ks);
      row.classList.toggle('on', rgSel.has(ks));
      row.setAttribute('aria-pressed',String(rgSel.has(ks)));
    };
    list.appendChild(row);
  });
  box.appendChild(list);

  const acts = document.createElement('div'); acts.className = 'rg-acts';
  const reset = document.createElement('button'); reset.className = 'rg-reset';
  reset.textContent = 'Diese Woche';
  reset.onclick = () => { progRange = null; closeRangePicker(); renderProgress(); };
  acts.appendChild(reset);
  const ok = document.createElement('button'); ok.className = 'confirm-btn';
  ok.setAttribute('aria-label','Anwenden');
  ok.innerHTML = svgStroke('check', 24, 4.2);
  ok.onclick = () => {
    if (!rgSel.size){ progRange = null; }
    else {
      const keys = rangeOptions(rgUnit).filter(k => rgSel.has(String(k)));
      progRange = { unit: rgUnit, keys, label: rangeSummaryLabel(rgUnit, keys) };
    }
    closeRangePicker(); renderProgress();
  };
  acts.appendChild(ok);
  box.appendChild(acts);
  rangeWrap.appendChild(box);
}


function progUnit(){ return progRange ? progRange.unit : 'week'; }
function progKeyList(){ return progRange ? progRange.keys.slice() : [mondayOf(today()).getTime()]; }
function periodSpan(unit, key){
  if (unit === 'week'){
    const a = new Date(+key), b = new Date(+key); b.setDate(b.getDate() + 6); return [a, b];
  }
  if (unit === 'month'){
    const p = String(key).split('-');
    return [new Date(+p[0], +p[1]-1, 1), new Date(+p[0], +p[1], 0)];
  }
  const y = +key; return [new Date(y, 0, 1), new Date(y, 11, 31)];
}
/* Kopfzeile: immer eine Datumsspanne, nie «Diese Woche» (JB 09.08.) */
function progSpanText(){
  const u = progUnit(); let from = null, to = null;
  progKeyList().forEach(k => {
    const s = periodSpan(u, k);
    if (!from || s[0] < from) from = s[0];
    if (!to || s[1] > to) to = s[1];
  });
  if (!from) return '';
  const cur = today().getFullYear();
  const yr = (from.getFullYear() !== cur || to.getFullYear() !== cur) ? ' ' + to.getFullYear() : '';
  if (from.getFullYear() === to.getFullYear() && from.getMonth() === to.getMonth())
    return from.getDate() + '. bis ' + to.getDate() + '. ' + MONTH_NAMES[to.getMonth()] + yr;
  return from.getDate() + '. ' + MONTH_NAMES[from.getMonth()] + ' bis ' +
         to.getDate() + '. ' + MONTH_NAMES[to.getMonth()] + yr;
}
/* Saeulen des Diagramms. Eine gewaehlte Periode wird unterteilt (Woche → Tage,
   Monat → Kalenderwochen, Jahr → Monate); sind mehrere Perioden gewaehlt, wird
   jede Periode zu einer Saeule. */
function progBuckets(){
  const u = progUnit(), keys = progKeyList();
  const cols = [];
  const mk = (a, b, label, now) => cols.push({ from:a, to:b, label:label, now:!!now, parts:{}, total:0 });
  if (keys.length > 1){
    keys.forEach(k => {
      const s = periodSpan(u, k);
      const lab = u === 'week' ? (s[0].getDate() + '.' + (s[0].getMonth()+1) + '.')
                : u === 'month' ? MONTH_NAMES[s[0].getMonth()].slice(0,3)
                : String(s[0].getFullYear());
      mk(s[0], s[1], lab, false);
    });
  } else {
    const s = periodSpan(u, keys[0]);
    if (u === 'week'){
      const t = today();
      for (let i = 0; i < 7; i++){
        const d = new Date(s[0]); d.setDate(s[0].getDate() + i);
        mk(d, d, DAY_SHORT[i],
           d.getFullYear() === t.getFullYear() && d.getMonth() === t.getMonth() && d.getDate() === t.getDate());
      }
    } else if (u === 'month'){
      let cur = mondayOf(s[0]);
      while (cur <= s[1]){
        const e = new Date(cur); e.setDate(e.getDate() + 6);
        const wk = weekKeyOf(cur).split('-W')[1];
        mk(new Date(Math.max(cur.getTime(), s[0].getTime())), new Date(Math.min(e.getTime(), s[1].getTime())), 'KW ' + wk, false);
        cur = new Date(cur); cur.setDate(cur.getDate() + 7);
      }
    } else {
      const y = s[0].getFullYear();
      for (let m = 0; m < 12; m++)
        mk(new Date(y, m, 1), new Date(y, m+1, 0), MONTH_NAMES[m].slice(0,3), false);
    }
  }
  Object.keys(hist).forEach(k => {
    const d = isoFromKey(k);
    const c = cols.find(x => d >= x.from && d <= x.to);
    if (!c) return;
    hist[k].forEach(e => {
      if (!TR[e.t] || e.s !== 'done') return;
      const cat = TR[e.t].cat;
      c.parts[cat] = (c.parts[cat] || 0) + 1;
      c.total++;
    });
  });
  let max = 1;
  cols.forEach(c => { if (c.total > max) max = c.total; });
  return { cols:cols, max:max };
}
function setProgUnit(u){
  if (u === 'week'){ progRange = null; }
  else if (u === 'month'){
    const k = monthKeyOf(today());
    progRange = { unit:'month', keys:[k], label:rangeSummaryLabel('month', [k]) };
  } else {
    const k = String(today().getFullYear());
    progRange = { unit:'year', keys:[k], label:rangeSummaryLabel('year', [k]) };
  }
  renderProgress();
}


/* =====================================================================
   TABS
   ===================================================================== */
function switchTab(name){
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById('view-' + name).classList.add('active');
  document.querySelectorAll('.tab').forEach(t => { t.classList.toggle('act', t.dataset.tab === name); if(t.dataset.tab === name) t.setAttribute('aria-current','page'); else t.removeAttribute('aria-current'); });
  if (name === 'today') showToday();
  if (name === 'week') renderWeekView();
  if (name === 'progress') renderProgress();
  updateTopTitle(); /* Build 17: Titel + Untertitel in der Kopfzeile folgen dem Tab */
  updatePlusFab();
  repositionTabIndicator(true);
}

/* Build 17: Der grosse Titel sitzt neu in der Kopfzeile (Design 34). Er zeigt
   je Tab «Heute»/«Woche»/«Fortschritt», darunter Datum bzw. Bereichs-Text
   (die versteckten #weekRange/#progRange werden weiterhin von den Render-
   Funktionen befuellt und hier nur gespiegelt). */
function updateTopTitle(){
  const tt = document.getElementById('topTitleTxt');
  if (!tt) return;
  const on = id => { const el = document.getElementById(id); return el && el.classList.contains('active'); };
  if (on('view-week')){
    tt.textContent = 'Woche';
  } else if (on('view-progress')){
    tt.textContent = 'Fortschritt';
  } else {
    tt.textContent = 'Heute';
  }
}
document.querySelectorAll('.tab').forEach(t => t.onclick = () => switchTab(t.dataset.tab));

/* ---- Knopf neben der Bar (JB 07-30, erweitert 08-01) ----
   Der Knopf wechselt seine Rolle mit dem Tab:
   · Heute  → Plus, legt ein Zusatz-Training an (versteckt, solange ein Rad offen ist)
   · Woche  → Kalender, oeffnet die Monats-/Wochenuebersicht
   · Fortschritt → nichts
   Zustand wird bei jedem Karten-Rebuild (saveSnapshot) und Tab-Wechsel neu gesetzt. */
const plusFab = document.getElementById('plusFab');

/* Bar-Position: fix per CSS (bottom:16px). Die fruehere JS-Selbstkalibrierung ist raus,
   weil die wahre Ursache der schwebenden Bar der iOS-26-black-translucent-Bug war
   (Fenster ~60px kuerzer als der Bildschirm, Streifen unten unerreichbar) und der
   jetzt ueber das Statusbar-Meta im <head> behoben ist. */

/* ---- Indicator-Pille: liegt hinter dem aktiven Tab, gleitet bei Wechsel ---- */
function repositionTabIndicator(animate){
  const bar = document.getElementById('tabbar');
  const ind = bar && bar.querySelector('.tab-indicator');
  if (!bar || !ind) return;
  const act = bar.querySelector('.tab.act') || bar.querySelector('.tab');
  if (!act) return;
  const barR = bar.getBoundingClientRect();
  const btnR = act.getBoundingClientRect();
  if (!btnR.width) return;              /* Layout noch nicht bereit (z. B. jsdom) */
  if (!animate) bar.classList.add('no-anim');
  /* Indicator ragt 2.5px je Seite ueber den Button hinaus: Randabstand zur Bar = 2.5px statt 5px */
  ind.style.transform = 'translateX(' + (btnR.left - barR.left - 2.5) + 'px)';
  ind.style.width = (btnR.width + 5) + 'px';
  if (!animate){
    void ind.offsetWidth;
    requestAnimationFrame(() => bar.classList.remove('no-anim'));
  }
}

/* ---- Drag: Finger horizontal ueber die Bar zieht die Pille mit ---- */
(function(){
  const bar = document.getElementById('tabbar');
  const ind = bar && bar.querySelector('.tab-indicator');
  if (!bar || !ind) return;
  const DRAG_THRESHOLD = 6;
  let down = false, dragging = false, vlock = false, suppressClick = false;
  let startX = 0, startY = 0, tpid = null; /* nur ein Finger steuert die Pille */

  const btns = () => Array.from(bar.querySelectorAll('.tab'));

  function followFinger(clientX){
    const bs = btns();
    if (!bs.length) return;
    const barR = bar.getBoundingClientRect();
    const firstR = bs[0].getBoundingClientRect();
    const lastR = bs[bs.length - 1].getBoundingClientRect();
    const w = firstR.width;
    if (!w) return;
    const center = Math.max(firstR.left + w / 2, Math.min(lastR.left + w / 2, clientX));
    ind.style.transform = 'translateX(' + (center - w / 2 - barR.left - 2.5) + 'px)';
    ind.style.width = (w + 5) + 'px';
  }
  function nearestBtn(clientX){
    let best = null, bestD = Infinity;
    btns().forEach(b => {
      const r = b.getBoundingClientRect();
      const d = Math.abs(clientX - (r.left + r.width / 2));
      if (d < bestD){ bestD = d; best = b; }
    });
    return best;
  }

  bar.addEventListener('pointerdown', e => {
    if (e.button !== undefined && e.button !== 0) return;
    if (down || weekDrag.active) return; /* Zweitfinger / laufender Karten-Drag */
    down = true; dragging = false; vlock = false; suppressClick = false;
    tpid = e.pointerId;
    startX = e.clientX; startY = e.clientY;
    /* Kein setPointerCapture hier: Capture wuerde den Klick auf die Bar
       umleiten und plain Taps auf die Tab-Buttons schlucken. */
  });
  bar.addEventListener('pointermove', e => {
    if (!down || vlock || e.pointerId !== tpid) return;
    if (e.buttons !== undefined && e.buttons === 0){ down = false; return; } /* verwaister Zustand */
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (!dragging){
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)){ vlock = true; return; }
      if (Math.abs(dx) <= DRAG_THRESHOLD) return;
      dragging = true; bar.classList.add('is-dragging');
      try{ bar.setPointerCapture(e.pointerId); }catch(err){} /* erst jetzt: Drag laeuft */
    }
    if (e.cancelable) e.preventDefault();
    followFinger(e.clientX);
  });
  function endDrag(e){
    if (!down || e.pointerId !== tpid) return;
    down = false; tpid = null;
    if (!dragging) return;               /* plainer Tap: Klick-Handler uebernimmt */
    dragging = false; bar.classList.remove('is-dragging');
    suppressClick = true;                /* Folge-Klick des Drags nicht als Tap werten */
    const t = nearestBtn(e.clientX);
    if (t && !t.classList.contains('act')) switchTab(t.dataset.tab);
    else repositionTabIndicator(true);   /* zurueckschnappen */
  }
  bar.addEventListener('pointerup', endDrag);
  bar.addEventListener('pointercancel', endDrag);
  bar.addEventListener('click', e => {
    if (suppressClick){ suppressClick = false; e.preventDefault(); e.stopPropagation(); }
  }, true);

  requestAnimationFrame(() => repositionTabIndicator(false));
  window.addEventListener('resize', () => repositionTabIndicator(false));
})();


'use strict';
/* =====================================================================
   FENSTER-GERÜSTE
   - Vollbild-Fenster (#fullpage): Bibliothek, gleitet von rechts herein
   - Sheet (Einstellungen): X im schwarzen Kreis links, kein anderer Knopf
   - Bestätigungs-Dialog
   ===================================================================== */
const overlay  = document.getElementById('overlay');
const sheet    = document.getElementById('sheet');
const fullpage = document.getElementById('fullpage');

function xBtn(onClick){
  const x = document.createElement('button'); x.className = 'x-btn';
  x.setAttribute('aria-label','Schliessen');
  x.innerHTML = svgStroke('x', 22, 4);
  x.onclick = onClick;
  return x;
}

/* --- Vollbild --- */
function openPage(build){
  fullpage.innerHTML = '';
  build(fullpage);
  requestAnimationFrame(() => fullpage.classList.add('show'));
}
function closePage(){
  fullpage.classList.remove('show');
}
function pageHead(title, onClose, opts){
  const h = document.createElement('div'); h.className = 'fp-head';
  h.appendChild(xBtn(onClose)); /* X links, auf der Seite der Erledigt-Knöpfe */
  const t = document.createElement('div'); t.className = 'fp-title'; t.textContent = title;
  h.appendChild(t);
  if (opts && opts.plus){
    const p = document.createElement('button'); p.className = 'fp-plus';
    p.setAttribute('aria-label','Eigenen Eintrag anlegen');
    p.innerHTML = svgStroke('plus', 22, 4); /* gleiches Plus wie auf der Tages-Kachel */
    p.onclick = opts.plus;
    h.appendChild(p);
  }
  return h;
}
function pageBody(){
  const b = document.createElement('div'); b.className = 'fp-body';
  return b;
}

/* --- Sheet (Einstellungen) --- */
function openSheet(build){
  sheet.innerHTML = '';
  const grab = document.createElement('div'); grab.className = 'sh-grab';
  sheet.appendChild(grab);
  build(sheet);
  overlay.classList.add('show');
  requestAnimationFrame(() => sheet.classList.add('show'));
}
function closeSheet(){
  sheet.classList.remove('show');
  overlay.classList.remove('show');
}
overlay.addEventListener('click', closeSheet);
function sheetHead(title, onClose){
  const h = document.createElement('div'); h.className = 'sh-head';
  h.appendChild(xBtn(onClose || closeSheet)); /* nur ein X, links */
  const t = document.createElement('div'); t.className = 'sh-title'; t.textContent = title;
  h.appendChild(t);
  return h;
}
function sheetBody(){
  const b = document.createElement('div'); b.className = 'sh-body';
  return b;
}

/* --- Bestätigungsdialog: destruktive Aktionen nie sofort (Spec 11) --- */
const alertWrap = document.getElementById('alertWrap');
function confirmDialog(title, msg, okLabel, destructive){
  return new Promise(resolve => {
    alertWrap.innerHTML = '';
    const box = document.createElement('div'); box.className = 'alert' + (destructive ? ' destr' : '');
    const head = document.createElement('div'); head.className = 'ahead';
    const h = document.createElement('h3'); h.textContent = title; head.appendChild(h);
    /* Erklärsatz nur, wo einer übergeben wird — die Status-Dialoge
       kommen ohne aus (Build 10) */
    if (msg){ const p = document.createElement('p'); p.textContent = msg; head.appendChild(p); }
    box.appendChild(head);
    const row = document.createElement('div'); row.className = 'arow';
    const c = document.createElement('button'); c.className = 'a-cancel'; c.textContent = 'Abbrechen';
    c.onclick = () => { alertWrap.classList.remove('show'); resolve(false); };
    const ok = document.createElement('button'); ok.className = 'a-ok' + (destructive ? ' destructive' : '');
    ok.textContent = okLabel || 'OK';
    ok.onclick = () => { alertWrap.classList.remove('show'); resolve(true); };
    row.appendChild(c); row.appendChild(ok);
    box.appendChild(row);
    alertWrap.appendChild(box);
    alertWrap.classList.add('show');
  });
}

/* =====================================================================
   ÜBUNGS-BIBLIOTHEK (Spec 7.5 + 18) · als Vollbild-Fenster (JB 07-04)
   Kern-Bibliothek fest im Code (pflegt Claude via Chat),
   eigene Einträge im localStorage (forma_v2_lib_custom).
   ===================================================================== */
const CORE_LIB = {
  cardio: [],
  kraft: [],
  flex: [
    {
      typ: 'training',
      titel: '5 Minuten Handgelenk-Training',
      dauer: '5 Minuten',
      uebungen: [
        {
          name: 'Handgelenke kreisen und ausschütteln',
          anleitung: 'Beide Handgelenke locker in beide Richtungen kreisen, danach die Hände ausschütteln.',
          tipps: [
            'Nie direkt mit Kraftübungen starten. Das Aufwärmen bringt das Gelenk in einen trainingsbereiten Zustand und beugt Verletzungen vor.'
          ]
        },
        {
          name: 'Handgelenke nach innen dehnen',
          anleitung: 'Arm nach vorne strecken, Handfläche zeigt von dir weg, mit der anderen Hand die Finger sanft zu dir ziehen. Beidseitig.',
          tipps: [
            'Es soll leicht ziehen, ein leichter Schmerz ist okay, aber nie bis zum Maximum.',
            'Achte bewusst auf die Ausrichtung von Hand, Handgelenk und Ellbogen: Der Ellbogen bleibt ganz durchgestreckt und zeigt mit der Innenseite (Beuge) nach oben. Winkelst du ihn an, verpufft die Dehnung, weil die Unterarmmuskeln dann nicht mehr auf Spannung kommen.'
          ]
        },
        {
          name: 'Handgelenke nach aussen dehnen',
          anleitung: 'Arm gestreckt, Handrücken nach vorne, Finger sanft in die Gegenrichtung ziehen. Beidseitig.',
          tipps: [
            'Gleiches Prinzip wie beim Dehnen nach innen, leichter Zug, kontrolliert.',
            'Auch hier bleibt der Ellbogen durchgestreckt, nicht anwinkeln.'
          ]
        },
        {
          name: 'Handgelenk-Lehnen vorwärts',
          anleitung: 'Im Vierfüsslerstand die Handflächen auf den Boden, Finger nach vorne, Arme gestreckt. Den Oberkörper langsam nach vorne über die Hände lehnen und zurück. Auch mit Fingern zur Seite und nach hinten wiederholen, je 10 bis 15 Wiederholungen.',
          tipps: [
            'Arme immer gestreckt halten.',
            'Zum Intensivieren die Knie beziehungsweise Beine weiter nach hinten schieben, so kommt mehr Körpergewicht auf die Handgelenke.'
          ]
        },
        {
          name: 'Handrücken-Lehnen',
          anleitung: 'Die Handrücken auf den Boden, Finger zeigen zu dir, Oberkörper vorsichtig nach vorne und hinten bewegen.',
          tipps: [ 'Sehr vorsichtig beginnen und über die Zeit steigern.' ]
        },
        {
          name: 'Seitliche Handgelenk-Kraft',
          anleitung: 'Kraftübung für die seitlichen Bereiche des Handgelenks, aus dem Gelenk heraus arbeiten, zum Beispiel auf die Fingerspitzen drücken oder das Handgelenk seitlich belasten.',
          tipps: [ 'Kontrolliert und nur aus dem Handgelenk arbeiten, nicht aus dem Arm schwingen.' ]
        }
      ],
      hinweis: 'Sascha Huber empfiehlt, das Handgelenk-Training etwa zweimal pro Woche einzubauen. Bei schweren Drückübungen das Handgelenk in einer Linie mit dem Unterarm halten, sonst drohen Verkürzungen oder Verletzungen.',
      quelle: 'https://modusx.de/fitness-news/5-minuten-handgelenk-workout-von-sascha-huber/'
    }
  ]
};
let customLib = loadJSON(K.lib, null);
if (!customLib || !['cardio','kraft','flex'].every(c => Array.isArray(customLib[c]))){
  customLib = { cardio:[], kraft:[], flex:[] };
}
function saveLib(){ saveJSON(K.lib, customLib); }

/* =====================================================================
   KALENDER (JB 08-01) · Vollbild-Fenster ueber den Kalender-Knopf im
   Woche-Tab. Monatsraster (Standard, wischbar) oder Wochenliste, Punkte in
   der Kategoriefarbe zeigen an welchen Tagen trainiert wurde. Reine
   Anzeige: ein Tipp auf einen Tag oeffnet ein Blatt mit den Details.
   ===================================================================== */
let calView = 'month';           /* 'month' | 'week' */
let calCursor = null;            /* 1. des angezeigten Monats bzw. Montag der Woche */

function openCalendar(){
  const t = today();
  calView = 'month';
  calCursor = new Date(t.getFullYear(), t.getMonth(), 1);
  openPage(pg => renderCalendar(pg));
}
function renderCalendar(pg){
  pg.innerHTML = '';
  pg.appendChild(pageHead('Kalender', closePage));
  const body = pageBody(); pg.appendChild(body);

  const seg = document.createElement('div'); seg.className = 'cal-seg';
  [['month','Monat'],['week','Woche']].forEach(([k, lab]) => {
    const b = document.createElement('button');
    b.textContent = lab;
    if (calView === k) b.classList.add('on');
    b.onclick = () => {
      if (calView === k) return;
      calView = k;
      const t = today();
      calCursor = k === 'month'
        ? new Date(t.getFullYear(), t.getMonth(), 1)
        : mondayOf(t);
      renderCalendar(pg);
    };
    seg.appendChild(b);
  });
  body.appendChild(seg);

  const nav = document.createElement('div'); nav.className = 'cal-nav';
  const prev = document.createElement('button'); prev.className = 'cal-arrow';
  prev.setAttribute('aria-label','Zurück');
  prev.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5 L8 12 L15 19"/></svg>';
  const title = document.createElement('div'); title.className = 'cal-title';
  const next = document.createElement('button'); next.className = 'cal-arrow';
  next.setAttribute('aria-label','Weiter');
  next.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5 L16 12 L9 19"/></svg>';
  prev.onclick = () => { shiftCal(-1); renderCalendar(pg); };
  next.onclick = () => { shiftCal(1);  renderCalendar(pg); };
  nav.appendChild(title); nav.appendChild(prev); nav.appendChild(next);
  body.appendChild(nav);

  if (calView === 'month'){
    title.textContent = MONTH_NAMES[calCursor.getMonth()] + ' ' + calCursor.getFullYear();
    body.appendChild(buildMonthGrid(pg));
  } else {
    const sun = new Date(calCursor); sun.setDate(sun.getDate() + 6);
    title.textContent = fmtDate(calCursor) + ' – ' + fmtDate(sun);
    body.appendChild(buildWeekList());
  }
  body.appendChild(calLegend());
}
function shiftCal(dir){
  if (calView === 'month'){
    calCursor = new Date(calCursor.getFullYear(), calCursor.getMonth() + dir, 1);
  } else {
    const d = new Date(calCursor); d.setDate(d.getDate() + dir * 7); calCursor = d;
  }
}
/* Farbe eines Tages: Kategorie des ersten erledigten Trainings.
   Nur 'done' faerbt ein, ein reines 'skip' bleibt blass (JB: nicht gemacht
   soll sich nicht wie trainiert anfuehlen). */
function dayDotInfo(dateObj){
  const entries = histFor(dateObj);
  if (!entries) return null;
  const done = entries.filter(e => e.s === 'done' && TR[e.t]);
  if (!done.length) return { none:true, entries };
  const cats = [...new Set(done.map(e => CATS[TR[e.t].cat].color))];
  return { colors:cats, multi: done.length > 1, entries };
}
function buildMonthGrid(pg){
  const wd = document.createElement('div'); wd.className = 'cal-wd';
  DAY_SHORT.forEach(s => { const e = document.createElement('span'); e.textContent = s; wd.appendChild(e); });

  const grid = document.createElement('div'); grid.className = 'cal-grid';
  const y = calCursor.getFullYear(), m = calCursor.getMonth();
  const first = new Date(y, m, 1);
  const lead = (first.getDay() + 6) % 7;          /* Montag als erster Tag */
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const todayIso = isoDate(today());

  for (let i = 0; i < lead; i++){
    const c = document.createElement('div'); c.className = 'cal-day pad';
    grid.appendChild(c);
  }
  for (let dnum = 1; dnum <= daysInMonth; dnum++){
    const dObj = new Date(y, m, dnum);
    const cell = document.createElement('div'); cell.className = 'cal-day';
    if (isoDate(dObj) === todayIso) cell.classList.add('today');
    const b = document.createElement('b'); b.textContent = dnum;
    cell.appendChild(b);
    const dot = document.createElement('span'); dot.className = 'cal-dot';
    const info = dayDotInfo(dObj);
    if (info && info.colors){
      if (info.colors.length > 1){
        /* Mehrere Kategorien am selben Tag: laengliche Pille mit harten
           Farbkanten statt weichem Verlauf, sonst matscht es ineinander. */
        dot.classList.add('multi');
        const n = info.colors.length;
        const stops = info.colors.map((c, i) =>
          c + ' ' + Math.round(100 * i / n) + '% ' + Math.round(100 * (i + 1) / n) + '%');
        dot.style.background = 'linear-gradient(90deg,' + stops.join(',') + ')';
      } else {
        dot.style.background = info.colors[0];
      }
    }
    cell.appendChild(dot);
    cell.onclick = () => openDayDetail(dObj);
    cell.setAttribute('aria-label', fmtDate(dObj));
    grid.appendChild(cell);
  }

  /* Wischen zwischen den Monaten */
  let sx = 0, sy = 0, active = false;
  grid.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; active = true; });
  grid.addEventListener('pointerup', e => {
    if (!active) return; active = false;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.6){
      shiftCal(dx < 0 ? 1 : -1); renderCalendar(pg);
    }
  });
  grid.addEventListener('pointercancel', () => { active = false; });

  const wrap = document.createElement('div');
  wrap.appendChild(wd); wrap.appendChild(grid);
  return wrap;
}
function buildWeekList(){
  const list = document.createElement('div'); list.className = 'cal-week';
  const todayIso = isoDate(today());
  for (let i = 0; i < 7; i++){
    const dObj = new Date(calCursor); dObj.setDate(dObj.getDate() + i);
    const row = document.createElement('div'); row.className = 'cal-wrow';
    if (isoDate(dObj) === todayIso) row.classList.add('today');
    const wd = document.createElement('div'); wd.className = 'cal-wd2';
    const wb = document.createElement('b'); wb.textContent = DAY_SHORT[i];
    const ws = document.createElement('span'); ws.textContent = dObj.getDate() + '.';
    wd.appendChild(wb); wd.appendChild(ws);
    row.appendChild(wd);

    const entries = histFor(dObj);
    const shown = entries && entries.find(e => TR[e.t]);
    if (shown){
      const tr = TR[shown.t], cat = CATS[tr.cat];
      const icoEl = ico(tr.icon, cat.icoCls); icoEl.classList.add('tr');
      icoEl.style.width = '28px'; icoEl.style.height = '28px'; icoEl.style.flex = 'none';
      row.appendChild(icoEl);
      const main = document.createElement('div'); main.className = 'cal-wmain';
      const nb = document.createElement('b');
      nb.textContent = tr.name + (entries.length > 1 ? ' +' + (entries.length - 1) : '');
      const ns = document.createElement('span'); ns.style.color = cat.color; ns.textContent = cat.label;
      main.appendChild(nb); main.appendChild(ns);
      row.appendChild(main);
      const st = document.createElement('div'); st.className = 'cal-wst ' + shown.s;
      st.innerHTML = shown.s ? svgStroke(shown.s === 'done' ? 'check' : 'x', 14, 4) : '';
      st.setAttribute('aria-label', shown.s === 'done' ? 'Erledigt' : shown.s === 'skip' ? 'Ausgelassen' : 'Noch offen');
      row.appendChild(st);
      row.onclick = () => openDayDetail(dObj);
    } else {
      const none = document.createElement('div'); none.className = 'cal-wnone';
      none.textContent = 'Kein Eintrag';
      row.appendChild(none);
      row.onclick = () => openDayDetail(dObj);
    }
    list.appendChild(row);
  }
  return list;
}
function calLegend(){
  const l = document.createElement('div'); l.className = 'cal-legend';
  ['cardio','kraft','flex'].forEach(c => {
    const d = document.createElement('div');
    const i = document.createElement('i'); i.style.background = CATS[c].color;
    const s = document.createElement('span'); s.textContent = CATS[c].label;
    d.appendChild(i); d.appendChild(s); l.appendChild(d);
  });
  const d = document.createElement('div');
  const i = document.createElement('i'); i.style.background = 'var(--l3)';
  const s = document.createElement('span'); s.textContent = 'Kein abgeschlossenes Training';
  d.appendChild(i); d.appendChild(s); l.appendChild(d);
  return l;
}
function openDayDetail(dObj){
  openSheet(sh => {
    sh.appendChild(sheetHead(DAY_NAMES[(dObj.getDay() + 6) % 7] + ' · ' + fmtDate(dObj)));
    const body = sheetBody(); sh.appendChild(body);
    const entries = histFor(dObj);
    const usable = (entries || []).filter(e => TR[e.t]);
    if (!usable.length){
      const p = document.createElement('div'); p.className = 'pl-none';
      p.style.padding = '10px 2px 22px';
      p.textContent = 'An diesem Tag ist kein Training eingetragen.';
      body.appendChild(p);
      return;
    }
    usable.forEach(e => {
      const tr = TR[e.t], cat = CATS[tr.cat];
      const row = document.createElement('div'); row.className = 'cd-row';
      const icoEl = ico(tr.icon, cat.icoCls); icoEl.classList.add('tr');
      row.appendChild(icoEl);
      const main = document.createElement('div'); main.className = 'cd-main';
      const b = document.createElement('b'); b.textContent = tr.name;
      const s = document.createElement('span'); s.style.color = cat.color; s.textContent = cat.label;
      main.appendChild(b); main.appendChild(s);
      row.appendChild(main);
      const st = document.createElement('div'); st.className = 'cd-stat ' + e.s;
      st.textContent = e.s === 'done' ? 'Erledigt' : e.s === 'skip' ? 'Ausgelassen' : 'Noch offen';
      row.appendChild(st);
      body.appendChild(row);
    });
  });
}

function openLibrary(cat){
  openPage(pg => renderLibRoot(pg, cat));
}
function renderLibRoot(pg, cat){
  pg.innerHTML = '';
  pg.appendChild(pageHead('Übungen · ' + CATS[cat].label, closePage, {
    plus: () => renderLibForm(cat, null)
  }));
  const body = pageBody(); pg.appendChild(body);
  renderLibList(body, cat);
}
function renderLibList(body, cat){
  body.innerHTML = '';
  const entries = [
    ...CORE_LIB[cat].map(e => ({ e, own:false })),
    ...customLib[cat].map((e, idx) => ({ e, own:true, idx }))
  ];
  if (!entries.length){
    const p = document.createElement('div'); p.className = 'pl-none';
    p.style.padding = '10px 2px 20px';
    p.textContent = 'Noch keine Übungen in dieser Kategorie. Mit + legst du eigene Übungen oder Trainings an.';
    body.appendChild(p);
    return;
  }
  entries.forEach(({ e, own, idx }) => {
    if (e.typ === 'training'){
      const row = document.createElement('div'); row.className = 'li-row tappable lib-training';
      const main = document.createElement('div'); main.className = 'li-main';
      const b = document.createElement('b'); b.textContent = e.titel;
      const s = document.createElement('span'); s.textContent = e.dauer || '';
      main.appendChild(b); main.appendChild(s);
      row.appendChild(main);
      if (own){ const ob = document.createElement('span'); ob.className = 'own-badge'; ob.textContent = 'Eigene'; row.appendChild(ob); }
      const ch = document.createElement('span'); ch.className = 'li-chev'; row.appendChild(ch);
      body.appendChild(row);
      const sub = document.createElement('div'); sub.className = 'sublist';
      (e.uebungen || []).forEach((u, ui) => {
        const sr = document.createElement('div'); sr.className = 'sub-row';
        const num = document.createElement('span'); num.className = 'sub-num'; num.textContent = String(ui + 1);
        sr.appendChild(num);
        const sb = document.createElement('b'); sb.textContent = u.name; sr.appendChild(sb);
        const sc = document.createElement('span'); sc.className = 'li-chev'; sr.appendChild(sc);
        sr.onclick = () => renderLibDetail(cat, u, e);
        sub.appendChild(sr);
      });
      if (own){
        const er = document.createElement('button'); er.className = 'ghost-btn';
        er.textContent = 'Eintrag bearbeiten';
        er.onclick = () => renderLibForm(cat, idx);
        sub.appendChild(er);
      }
      body.appendChild(sub);
      row.onclick = () => { sub.classList.toggle('open'); ch.classList.toggle('open'); };
    } else {
      const row = document.createElement('div'); row.className = 'li-row tappable lib-training';
      const main = document.createElement('div'); main.className = 'li-main';
      const b = document.createElement('b'); b.textContent = e.name;
      main.appendChild(b);
      row.appendChild(main);
      if (own){ const ob = document.createElement('span'); ob.className = 'own-badge'; ob.textContent = 'Eigene'; row.appendChild(ob); }
      const ch = document.createElement('span'); ch.className = 'li-chev'; row.appendChild(ch);
      row.onclick = () => renderLibDetail(cat, e, null, own ? idx : null);
      body.appendChild(row);
    }
  });
}
/* Detailseite einer Übung: eigenes Vollbild-Level, X links führt zur Liste */
function renderLibDetail(cat, u, parentTraining, ownIdx){
  fullpage.innerHTML = '';
  fullpage.appendChild(pageHead(parentTraining ? parentTraining.titel : 'Übung',
    () => renderLibRoot(fullpage, cat)));
  const body = pageBody(); fullpage.appendChild(body);
  const nm = document.createElement('div'); nm.className = 'detail-name'; nm.textContent = u.name;
  body.appendChild(nm);
  /* Abschnitte als Karten mit Überschrift: klar sichtbar, wo etwas Neues anfängt */
  function section(capText, fill){
    const c = document.createElement('div'); c.className = 'd-cap'; c.textContent = capText;
    const card = document.createElement('div'); card.className = 'd-card';
    fill(card);
    body.appendChild(c); body.appendChild(card);
  }
  if (u.anleitung){
    section('Anleitung', card => {
      const t = document.createElement('div'); t.className = 'd-text'; t.textContent = u.anleitung;
      card.appendChild(t);
    });
  }
  if (u.tipps && u.tipps.length){
    section('Tipps', card => {
      u.tipps.forEach(t => {
        const tp = document.createElement('div'); tp.className = 'd-tip';
        const sp = document.createElement('span'); sp.textContent = t; tp.appendChild(sp);
        card.appendChild(tp);
      });
    });
  }
  if (parentTraining && parentTraining.hinweis){
    section('Allgemeiner Hinweis zum Training', card => {
      const t = document.createElement('div'); t.className = 'd-text'; t.textContent = parentTraining.hinweis;
      card.appendChild(t);
    });
  }
  const src = u.quelle || (parentTraining && parentTraining.quelle);
  if (src){
    section('Quelle', card => {
      /* Nur http(s) wird zum Link — alles andere reiner Text (kein XSS
         über gespeicherte javascript:-URLs) */
      const safe = safeHref(src);
      if (safe){
        const a = document.createElement('a'); a.className = 'd-src'; a.href = safe;
        a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = src;
        card.appendChild(a);
      } else {
        const t = document.createElement('span'); t.className = 'd-src'; t.textContent = src;
        card.appendChild(t);
      }
    });
  }
  if (ownIdx !== null && ownIdx !== undefined){
    const er = document.createElement('button'); er.className = 'ghost-btn';
    er.textContent = 'Eintrag bearbeiten';
    er.onclick = () => renderLibForm(cat, ownIdx);
    body.appendChild(er);
  }
}

/* Formular für eigene Einträge (anlegen + bearbeiten), Vollbild-Level */
function renderLibForm(cat, editIdx){
  const editing = editIdx !== null && editIdx !== undefined ? customLib[cat][editIdx] : null;
  fullpage.innerHTML = '';
  fullpage.appendChild(pageHead(editing ? 'Eintrag bearbeiten' : 'Eigener Eintrag',
    () => renderLibRoot(fullpage, cat)));
  const body = pageBody(); fullpage.appendChild(body);

  let typ = editing ? editing.typ : 'uebung';
  const seg = document.createElement('div'); seg.className = 'seg2';
  const bU = document.createElement('button'); bU.textContent = 'Einzelübung';
  const bT = document.createElement('button'); bT.textContent = 'Training (mehrere Übungen)';
  seg.appendChild(bU); seg.appendChild(bT);
  body.appendChild(seg);
  const formWrap = document.createElement('div'); body.appendChild(formWrap);

  function field(label, val, textarea, ph){
    const f = document.createElement('div'); f.className = 'form-field';
    const l = document.createElement('label'); l.textContent = label; f.appendChild(l);
    const inp = document.createElement(textarea ? 'textarea' : 'input');
    if (!textarea) inp.type = 'text';
    inp.setAttribute('aria-label', label);
    inp.value = val || '';
    if (ph) inp.placeholder = ph;
    f.appendChild(inp);
    return { el:f, inp };
  }
  function uebungBlock(u){
    const blk = document.createElement('div'); blk.className = 'uebung-block';
    const rm = document.createElement('button'); rm.className = 'ub-remove';
    rm.setAttribute('aria-label','Übung entfernen');
    rm.innerHTML = svgStroke('x', 13, 4);
    blk.appendChild(rm);
    const fn = field('Name der Übung', u && u.name);
    const fa = field('Anleitung', u && u.anleitung, true);
    const ft = field('Tipps (eine pro Zeile)', u && u.tipps ? u.tipps.join('\n') : '', true);
    const fq = field('Quell-Link (optional)', u && u.quelle, false, 'https://…');
    blk.appendChild(fn.el); blk.appendChild(fa.el); blk.appendChild(ft.el); blk.appendChild(fq.el);
    rm.onclick = () => blk.remove();
    blk._read = () => ({
      name: fn.inp.value.trim(),
      anleitung: fa.inp.value.trim(),
      tipps: ft.inp.value.split('\n').map(s => s.trim()).filter(Boolean),
      quelle: fq.inp.value.trim() || undefined
    });
    return blk;
  }

  let refs = {};
  function renderForm(){
    formWrap.innerHTML = '';
    bU.classList.toggle('act', typ === 'uebung');
    bT.classList.toggle('act', typ === 'training');
    refs = {};
    if (typ === 'uebung'){
      const src = editing && editing.typ === 'uebung' ? editing : {};
      refs.fn = field('Name der Übung', src.name);
      refs.fa = field('Anleitung', src.anleitung, true);
      refs.ft = field('Tipps (eine pro Zeile)', src.tipps ? src.tipps.join('\n') : '', true);
      refs.fq = field('Quell-Link (optional)', src.quelle, false, 'https://…');
      [refs.fn, refs.fa, refs.ft, refs.fq].forEach(f => formWrap.appendChild(f.el));
    } else {
      const src = editing && editing.typ === 'training' ? editing : {};
      refs.tt = field('Titel des Trainings', src.titel);
      refs.td = field('Dauer', src.dauer, false, 'z. B. 5 Minuten');
      formWrap.appendChild(refs.tt.el); formWrap.appendChild(refs.td.el);
      const cap = document.createElement('div'); cap.className = 'd-cap'; cap.textContent = 'Übungen';
      formWrap.appendChild(cap);
      const list = document.createElement('div'); refs.list = list;
      formWrap.appendChild(list);
      (src.uebungen && src.uebungen.length ? src.uebungen : [null]).forEach(u => list.appendChild(uebungBlock(u)));
      const add = document.createElement('button'); add.className = 'ghost-btn';
      add.textContent = '+ Übung hinzufügen';
      add.onclick = () => list.appendChild(uebungBlock(null));
      formWrap.appendChild(add);
    }
    const err = document.createElement('div'); err.className = 'form-error'; refs.err = err;
    formWrap.appendChild(err);
    const save = document.createElement('button'); save.className = 'primary-btn';
    save.textContent = 'Speichern';
    save.onclick = doSave;
    formWrap.appendChild(save);
    if (editing){
      const del = document.createElement('button'); del.className = 'ghost-btn';
      del.style.color = 'var(--red)';
      del.textContent = 'Eintrag löschen';
      del.onclick = async () => {
        const ok = await confirmDialog('Eintrag löschen?',
          'Der eigene Eintrag wird von diesem Gerät entfernt.', 'Löschen', true);
        if (!ok) return;
        customLib[cat].splice(editIdx, 1); saveLib();
        renderLibRoot(fullpage, cat);
      };
      formWrap.appendChild(del);
    }
  }
  function doSave(){
    refs.err.textContent = '';
    let entry;
    if (typ === 'uebung'){
      const name = refs.fn.inp.value.trim();
      if (!name){ refs.err.textContent = 'Bitte einen Namen angeben.'; return; }
      entry = {
        typ:'uebung', name,
        anleitung: refs.fa.inp.value.trim(),
        tipps: refs.ft.inp.value.split('\n').map(s => s.trim()).filter(Boolean),
        quelle: refs.fq.inp.value.trim() || undefined
      };
    } else {
      const titel = refs.tt.inp.value.trim();
      if (!titel){ refs.err.textContent = 'Bitte einen Titel angeben.'; return; }
      const uebungen = [...refs.list.children].map(b => b._read()).filter(u => u.name);
      if (!uebungen.length){ refs.err.textContent = 'Bitte mindestens eine Übung mit Namen erfassen.'; return; }
      entry = { typ:'training', titel, dauer: refs.td.inp.value.trim(), uebungen };
    }
    if (editing) customLib[cat][editIdx] = entry;
    else customLib[cat].push(entry);
    saveLib();
    renderLibRoot(fullpage, cat);
  }
  bU.onclick = () => { typ = 'uebung'; renderForm(); };
  bT.onclick = () => { typ = 'training'; renderForm(); };
  renderForm();
}


'use strict';
/* =====================================================================
   EINSTELLUNGEN (Spec 10) · Plan-Editor, Perioden, Theme, Zurücksetzen
   ===================================================================== */
const PHASE_LABEL = { kraft:'Kraft-Phase', cardio:'Cardio-Phase' };

function planDayLabel(def){
  if (!def) return { name:'Ruhetag', icon:null, cls:null };
  if (typeof def === 'string' && def.indexOf('choice') === 0){
    return { name:'Wahltag', icon:null, cls:null };
  }
  const tr = TR[def];
  return { name: tr.name, icon: tr.icon, cls: CATS[tr.cat].icoCls };
}
function periodLabel(p){
  return periodSpanText(p, true);
}

/* =====================================================================
   SICHERUNG (JB 08-01)
   Wichtig zur Einordnung: Safari auf iOS unterstuetzt die File System Access
   API nicht (Apple lehnt sie aus Sicherheitsgruenden ab), eine Web-App kann
   eine Datei also NICHT still im Hintergrund ueberschreiben. Darum zwei Wege:
   · «Teilen» → Web Share mit Datei → «In Dateien sichern» → OneDrive-Ordner;
     bei gleichem Dateinamen bietet iOS «Ersetzen» an.
   · «An Kurzbefehl senden» → JSON in die Zwischenablage, dann oeffnet die App
     den Kurzbefehl «Forma Backup», der die Datei ohne Rueckfrage ueberschreibt.
   Der Dateiname ist bewusst fix, sonst funktioniert das Ersetzen nicht.
   ===================================================================== */
/* Entwurf 1: eigene Namen, damit weder die echte Sicherungsdatei noch der echte
   Kurzbefehl «Forma 2.0 Backup» je mit Entwurfsdaten ueberschrieben werden. */
const BACKUP_NAME = 'Forma-Entwurf-Backup.json';
const SHORTCUT_NAME = 'Forma Entwurf Backup';

function buildBackup(){
  return JSON.stringify({
    app: 'Forma',
    version: 1,
    exported: new Date().toISOString(),
    plan: plan,
    week: week,
    prefs: prefs,
    lib: customLib,
    hist: hist,
    apps: (typeof customApps !== 'undefined' && customApps.length) ? customApps : undefined,
    profile: (typeof profileImage !== 'undefined' && profileImage) ? profileImage : undefined
  }, null, 1);
}
function markBackupDone(){
  prefs.lastBackup = new Date().toISOString();
  saveJSON(K.prefs, prefs);
}
function backupStatusText(){
  if (!prefs.lastBackup) return 'Noch nie gesichert. Die Datei heisst immer «' + BACKUP_NAME + '», damit sie in OneDrive ersetzt werden kann.';
  const d = new Date(prefs.lastBackup);
  if (isNaN(d)) return 'Noch nie gesichert.';
  const days = Math.floor((today() - d) / 86400000);
  const when = d.getDate() + '. ' + MONTH_NAMES[d.getMonth()] + ' ' + d.getFullYear();
  if (days <= 0) return 'Zuletzt gesichert: heute.';
  if (days === 1) return 'Zuletzt gesichert: gestern.';
  return 'Zuletzt gesichert: ' + when + ' (vor ' + days + ' Tagen).';
}
function backupIsStale(){
  if (!prefs.lastBackup) return true;
  const d = new Date(prefs.lastBackup);
  if (isNaN(d)) return true;
  return (today() - d) / 86400000 > 14;
}
async function shareBackup(){
  const text = buildBackup();
  const file = new File([text], BACKUP_NAME, { type:'application/json' });
  try {
    if (navigator.canShare && navigator.canShare({ files:[file] })){
      await navigator.share({ files:[file], title:'Forma Sicherung' });
      markBackupDone();
      return;
    }
  } catch(e){
    if (e && e.name === 'AbortError') return;  /* JB hat abgebrochen */
  }
  /* Fallback (Desktop, aeltere Systeme): normaler Download */
  try {
    const url = URL.createObjectURL(new Blob([text], { type:'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = BACKUP_NAME;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    markBackupDone();
  } catch(e){
    confirmDialog('Sichern nicht möglich', 'Dieses Gerät erlaubt weder Teilen noch Download.', 'OK', false);
  }
}
async function sendBackupToShortcut(){
  const text = buildBackup();
  let copied = false;
  try { await navigator.clipboard.writeText(text); copied = true; } catch(e){}
  if (!copied){
    /* Ohne Zwischenablage bleibt nur der Teilen-Weg */
    const ok = await confirmDialog('Zwischenablage gesperrt',
      'Der Kurzbefehl-Weg braucht die Zwischenablage. Stattdessen über Teilen sichern?', 'Teilen', false);
    if (ok) shareBackup();
    return;
  }
  markBackupDone();
  window.location.href = 'shortcuts://run-shortcut?name=' + encodeURIComponent(SHORTCUT_NAME);
}
function pickBackupFile(body){
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = 'application/json,.json';
  inp.style.display = 'none';
  document.body.appendChild(inp);
  inp.onchange = () => {
    const f = inp.files && inp.files[0];
    inp.remove();
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => applyBackup(String(rd.result), body);
    rd.onerror = () => confirmDialog('Datei nicht lesbar', 'Die Datei konnte nicht geöffnet werden.', 'OK', false);
    rd.readAsText(f);
  };
  inp.click();
}

function openSettings(){
  openSheet(sh => {
    sh.appendChild(sheetHead('Einstellungen'));
    const body = sheetBody(); sh.appendChild(body);
    renderSettings(body);
  });
}
function renderSettings(body){
  body.innerHTML = '';

  const c1 = document.createElement('div'); c1.className = 'set-cap'; c1.textContent = 'Darstellung';
  body.appendChild(c1);
  const g1 = document.createElement('div'); g1.className = 'set-group';
  const r1 = document.createElement('div'); r1.className = 'set-row';
  const l1 = document.createElement('div'); l1.className = 'lab'; l1.textContent = 'Dunkles Design';
  const sw = document.createElement('button'); sw.className = 'switch' + (prefs.theme === 'dark' ? ' on' : '');
  sw.setAttribute('aria-label','Dunkles Design umschalten');
  sw.onclick = () => {
    prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    sw.classList.toggle('on', prefs.theme === 'dark');
    renderProgress();
  };
  r1.appendChild(l1); r1.appendChild(sw);
  g1.appendChild(r1);
  body.appendChild(g1);

  for (const ph of ['kraft','cardio']){
    const cap = document.createElement('div'); cap.className = 'set-cap';
    cap.textContent = 'Wochenplan · ' + PHASE_LABEL[ph];
    body.appendChild(cap);
    const g = document.createElement('div'); g.className = 'set-group';
    for (let i = 0; i < 7; i++){
      const row = document.createElement('div'); row.className = 'set-row tappable';
      const lab = document.createElement('div'); lab.className = 'lab'; lab.textContent = DAY_NAMES[i];
      const val = document.createElement('div'); val.className = 'val';
      const info = planDayLabel(plan[ph].days[i]);
      if (info.icon) val.appendChild(ico(info.icon, info.cls));
      const vt = document.createElement('span'); vt.textContent = info.name; val.appendChild(vt);
      const ch = document.createElement('span'); ch.className = 'li-chev'; val.appendChild(ch);
      row.appendChild(lab); row.appendChild(val);
      row.onclick = () => openDayPicker(ph, i);
      g.appendChild(row);
    }
    body.appendChild(g);
  }

  /* ---- Wahltag (JB 30.08.): welche Trainings zur Auswahl stehen ---- */
  const cW = document.createElement('div'); cW.className = 'set-cap'; cW.textContent = 'Wahltag';
  body.appendChild(cW);
  const gW = document.createElement('div'); gW.className = 'set-group';
  const wSwitches = {};
  const poolHas = k => choicePool().indexOf(k) >= 0;
  const refreshW = () => { Object.keys(wSwitches).forEach(x => wSwitches[x].classList.toggle('on', poolHas(x))); };
  Object.keys(TR).forEach(k => {
    const row = document.createElement('div'); row.className = 'set-row';
    const lab = document.createElement('div'); lab.className = 'lab'; lab.textContent = TR[k].name;
    const swW = document.createElement('button');
    swW.className = 'switch' + (poolHas(k) ? ' on' : '');
    swW.setAttribute('aria-label', TR[k].name + ' an Wahltagen umschalten');
    swW.onclick = () => {
      const pool = choicePool().slice();
      const i = pool.indexOf(k);
      if (i >= 0){
        if (pool.length === 1) return; /* mindestens ein Training bleibt waehlbar */
        pool.splice(i, 1);
      } else {
        pool.push(k);
      }
      /* Katalog-Reihenfolge halten. Build 13: immer als Liste speichern, weil
         «kein Eintrag» neu «alle ausser Schwimmen» heisst */
      const all = Object.keys(TR);
      prefs.choicePool = all.filter(x => pool.indexOf(x) >= 0);
      saveJSON(K.prefs, prefs);
      refreshW();
      /* offene Wahltag-Raeder (Heute-Kachel) sofort mit dem neuen Pool zeichnen */
      showToday(); renderWeekView();
    };
    wSwitches[k] = swW;
    row.appendChild(lab); row.appendChild(swW);
    gW.appendChild(row);
  });
  body.appendChild(gW);
  const wNote = document.createElement('div'); wNote.className = 'pl-none';
  wNote.style.padding = '8px 2px 4px';
  wNote.textContent = 'Diese Trainings stehen an jedem Wahltag zur Auswahl. Mindestens eines bleibt aktiv.';
  body.appendChild(wNote);

  const c3 = document.createElement('div'); c3.className = 'set-cap'; c3.textContent = 'Perioden (auf den Tag genau)';
  body.appendChild(c3);
  const v = validatePeriods(plan);
  if (!v.ok){
    const warn = document.createElement('div'); warn.className = 'warnbox';
    let msg = 'Die Perioden decken das Jahr nicht sauber ab.';
    if (v.missing.length) msg += ' Ohne Phase: ' + v.missing.join(', ') + '.';
    if (v.overlap.length) msg += ' Doppelt belegt: ' + v.overlap.join(', ') + '.';
    warn.textContent = msg;
    body.appendChild(warn);
  }
  body.appendChild(yearBand(plan));
  const g3 = document.createElement('div'); g3.className = 'set-group';
  for (const ph of ['kraft','cardio']){
    plan[ph].periods.forEach((p, pi) => {
      const row = document.createElement('div'); row.className = 'set-row tappable';
      const lab = document.createElement('div'); lab.className = 'lab';
      lab.textContent = PHASE_LABEL[ph] + ' · Periode ' + (pi + 1);
      const val = document.createElement('div'); val.className = 'val';
      const vt = document.createElement('span'); vt.textContent = periodLabel(p); val.appendChild(vt);
      const ch = document.createElement('span'); ch.className = 'li-chev'; val.appendChild(ch);
      row.appendChild(lab); row.appendChild(val);
      row.onclick = () => openPeriodPicker(ph, pi);
      g3.appendChild(row);
    });
  }
  body.appendChild(g3);

  /* ---- Sicherung (JB 08-01) ---- */
  const cB = document.createElement('div'); cB.className = 'set-cap'; cB.textContent = 'Sicherung';
  body.appendChild(cB);
  const gB = document.createElement('div'); gB.className = 'set-group';

  const bShare = document.createElement('div'); bShare.className = 'set-row tappable';
  const bShareL = document.createElement('div'); bShareL.className = 'lab'; bShareL.textContent = 'Sicherung teilen und speichern';
  bShare.appendChild(bShareL);
  bShare.onclick = () => shareBackup();
  gB.appendChild(bShare);

  const bCut = document.createElement('div'); bCut.className = 'set-row tappable';
  const bCutL = document.createElement('div'); bCutL.className = 'lab'; bCutL.textContent = 'An «' + SHORTCUT_NAME + '» senden';
  bCut.appendChild(bCutL);
  bCut.onclick = () => sendBackupToShortcut();
  gB.appendChild(bCut);

  const bImp = document.createElement('div'); bImp.className = 'set-row tappable';
  const bImpL = document.createElement('div'); bImpL.className = 'lab'; bImpL.textContent = 'Forma-Sicherung einlesen';
  bImp.appendChild(bImpL);
  bImp.onclick = () => pickBackupFile(body);
  gB.appendChild(bImp);
  body.appendChild(gB);

  const bNote = document.createElement('div'); bNote.className = 'pl-none';
  bNote.style.padding = '8px 2px 4px';
  bNote.textContent = backupStatusText();
  if (backupIsStale()) bNote.style.color = 'var(--orange)';
  body.appendChild(bNote);

  const c4 = document.createElement('div'); c4.className = 'set-cap'; c4.textContent = 'Zurücksetzen';
  body.appendChild(c4);
  const g4 = document.createElement('div'); g4.className = 'set-group';

  const rw = document.createElement('div'); rw.className = 'set-row tappable';
  const rwl = document.createElement('div'); rwl.className = 'lab'; rwl.textContent = 'Woche auf Vorlage zurücksetzen';
  rw.appendChild(rwl);
  rw.onclick = async () => {
    const ok = await confirmDialog('Woche zurücksetzen?',
      'Abhaken, Wahltag-Entscheide und Verschiebungen dieser Woche gehen verloren.', 'Zurücksetzen', true);
    if (!ok) return;
    week = newWeek(); saveWeek();
    autoResolvePast(); /* sonst erscheinen vergangene fixe Tage als offen */
    showToday(); renderWeekView(); renderProgress(); updateBadges();
    closeSheet();
  };
  g4.appendChild(rw);

  const rp = document.createElement('div'); rp.className = 'set-row tappable';
  const rpl = document.createElement('div'); rpl.className = 'lab'; rpl.textContent = 'Plan auf Standard zurücksetzen';
  rp.appendChild(rpl);
  rp.onclick = async () => {
    const ok = await confirmDialog('Plan zurücksetzen?',
      'Beide Wochen-Vorlagen und die Perioden kehren zum Standard zurück. Die laufende Woche bleibt unverändert.', 'Zurücksetzen', true);
    if (!ok) return;
    plan = JSON.parse(JSON.stringify(DEFAULT_PLAN)); savePlan();
    renderSettings(body);
  };
  g4.appendChild(rp);

  const rd = document.createElement('div'); rd.className = 'set-row tappable destructive';
  const rdl = document.createElement('div'); rdl.className = 'lab'; rdl.textContent = 'Alle App-Daten löschen';
  rd.appendChild(rdl);
  rd.onclick = async () => {
    const ok = await confirmDialog('Alle Daten löschen?',
      'Plan, Woche, Trainings-Historie, eigene Übungen, eigene App-Verknüpfungen, Profilbild und Einstellungen werden gelöscht (nur im Entwurf; Forma 2.0 bleibt unberührt). Vorher sichern, wenn du die Historie behalten willst.', 'Alles löschen', true);
    if (!ok) return;
    Object.values(K).forEach(k => { try { localStorage.removeItem(k); } catch(e){} });
    if (typeof resetApps === 'function') resetApps(); /* Entwurf 1: eigene App-Verknuepfungen */
    if (typeof resetProfile === 'function') resetProfile(); /* Entwurf 2: Profilbild */
    plan = JSON.parse(JSON.stringify(DEFAULT_PLAN));
    prefs = { theme:'dark', autoCompletePast:false }; applyTheme();
    customLib = { cardio:[], kraft:[], flex:[] };
    hist = {}; saveHist();   /* 08-01: Historie mit loeschen, sonst kaeme sie zurueck */
    progRange = null;        /* 08-02: Zeitraum-Wahl zuruecksetzen */
    week = newWeek(); saveWeek();
    autoResolvePast(); /* sonst erscheinen vergangene fixe Tage als offen */
    showToday(); renderWeekView(); renderProgress(); updateBadges();
    closeSheet();
  };
  g4.appendChild(rd);
  body.appendChild(g4);

  const note = document.createElement('div'); note.className = 'pl-none';
  note.style.padding = '12px 2px 6px';
  note.textContent = 'Änderungen an Vorlage und Perioden greifen ab der nächsten Woche; die laufende Woche behält ihren Stand. Wechselt die Phase mitten in einer Woche, gilt die neue Vorlage ab genau diesem Tag.';
  body.appendChild(note);

  /* Versionszeile: zeigt, welcher Stand wirklich laeuft (Cache-Diagnose) */
  const ver = document.createElement('div'); ver.className = 'pl-none';
  ver.style.padding = '0 2px 2px';
  ver.textContent = APP_BUILD;
  body.appendChild(ver);

}
function backToSettings(){
  sheet.innerHTML = '';
  const grab = document.createElement('div'); grab.className = 'sh-grab'; sheet.appendChild(grab);
  sheet.appendChild(sheetHead('Einstellungen'));
  const body = sheetBody(); sheet.appendChild(body);
  renderSettings(body);
}

/* Tag-Auswahl im Plan-Editor: X links führt zu den Einstellungen zurück */
function openDayPicker(ph, dayIdx){
  /* Trainingswahl übers Wecker-Rad statt Options-Liste (JB 07-06) */
  sheet.innerHTML = '';
  const grab = document.createElement('div'); grab.className = 'sh-grab'; sheet.appendChild(grab);
  sheet.appendChild(sheetHead(DAY_NAMES[dayIdx] + ' · ' + PHASE_LABEL[ph], backToSettings));
  const body = sheetBody(); sheet.appendChild(body);
  body.style.display = 'flex'; body.style.flexDirection = 'column'; body.style.alignItems = 'center';

  const current = plan[ph].days[dayIdx];
  const choiceKey = (dayIdx === 5 || dayIdx === 6) && ph === 'kraft' ? 'choice:wknd' : 'choice:tue';
  const entries = [
    ...Object.keys(TR).map(k => ({ k, label: TR[k].name, icon: TR[k].icon, cls: CATS[TR[k].cat].icoCls })),
    { k: choiceKey, label: 'Wahltag' }
  ];
  const curKey = String(current).indexOf('choice') === 0 ? choiceKey : current;

  const picked = document.createElement('div'); picked.className = 'wheel-picked';
  const nameOf = k => k.indexOf('choice') === 0 ? 'Wahltag' : TR[k].name;
  const wheel = buildWheel(entries, k => {
    picked.innerHTML = 'Gewählt: <b>' + nameOf(k) + '</b>';
  }, curKey);
  body.appendChild(wheel.el);
  body.appendChild(picked);

  const conf = document.createElement('button'); conf.className = 'confirm-btn';
  conf.setAttribute('aria-label','Übernehmen');
  conf.innerHTML = svgStroke('check', 26, 4.2);
  conf.onclick = () => {
    plan[ph].days[dayIdx] = wheel.selected();
    savePlan();
    backToSettings();
  };
  body.appendChild(conf);
}

/* =====================================================================
   PERIODEN AUF DEN TAG GENAU (Entwurf 1, JB 03.12.2026)
   Von und Bis je mit Tag und Monat. Das Jahresband zeigt alle vier Perioden
   auf einen Blick, Luecken und Doppelbelegungen fallen sofort auf.
   ===================================================================== */
function yearBand(pl, mark){
  const owner = new Array(366).fill(null);
  for (const ph of ['kraft','cardio']) pl[ph].periods.forEach((p, pi) => {
    const st = FormaModel.periodStart(p), a = FormaModel.dayOfYear(st.m, st.d), len = FormaModel.periodLength(p);
    for (let i = 0; i < len; i++){
      const n = (a - 1 + i) % 365 + 1;
      owner[n] = owner[n] === null ? ph + ':' + pi : 'x';
    }
  });
  const wrap = document.createElement('div'); wrap.className = 'yearband';
  const bar = document.createElement('div'); bar.className = 'yb-bar' + (mark ? ' has-mark' : '');
  let start = 1;
  for (let n = 2; n <= 366; n++){
    if (n === 366 || owner[n] !== owner[start]){
      const o = owner[start];
      const seg = document.createElement('i');
      seg.className = 'yb-seg ' + (o === null ? 'gap' : o === 'x' ? 'clash' : o.split(':')[0]) + (mark && o === mark ? ' mark' : '');
      seg.style.flexGrow = n - start;
      bar.appendChild(seg);
      start = n;
    }
  }
  const t = today(), now = document.createElement('b'); now.className = 'yb-now';
  now.style.left = ((FormaModel.dayOfYear(t.getMonth() + 1, t.getDate()) - .5) / 365 * 100) + '%';
  const track = document.createElement('div'); track.className = 'yb-track';
  track.appendChild(bar); track.appendChild(now);
  wrap.appendChild(track);
  const ticks = document.createElement('div'); ticks.className = 'yb-ticks'; ticks.setAttribute('aria-hidden','true');
  MONTH_NAMES.forEach((mn, i) => {
    const sp = document.createElement('span'); sp.textContent = mn.charAt(0);
    sp.style.flexGrow = FormaModel.daysIn(i + 1); ticks.appendChild(sp);
  });
  wrap.appendChild(ticks);
  wrap.setAttribute('role','img');
  wrap.setAttribute('aria-label', 'Jahresübersicht der Phasen: ' +
    phaseList(pl).map(x => PHASE_LABEL[x.ph] + ' ' + periodSpanText(x.p)).join(', '));
  return wrap;
}
/* Ganze Monate bleiben im alten Format {from,to}; nur abweichende Tage werden notiert */
function cleanPeriod(st, en){
  const p = { from: st.m, to: en.m };
  if (st.d !== 1) p.fd = st.d;
  if (en.d !== FormaModel.daysIn(en.m)) p.td = en.d;
  return p;
}
function periodName(x){ return PHASE_LABEL[x.ph] + ' · Periode ' + (x.pi + 1); }
/* Nachbarn mitziehen: Der Nachfolger beginnt am Tag nach dem neuen Ende, der
   Vorgaenger endet am Tag vor dem neuen Start. Wuerde ein Nachbar dabei ganz
   verschwinden, bleibt er stehen und die Abdeckungs-Warnung meldet den Konflikt. */
function adjustNeighbours(test, ph, pi){
  const order = phaseList(plan), n = order.length, notes = [];
  if (n < 2) return notes;
  const k = order.findIndex(x => x.ph === ph && x.pi === pi);
  if (k < 0) return notes;
  const doy = x => FormaModel.dayOfYear(x.m, x.d);
  const same = (a, b) => a.m === b.m && a.d === b.d;
  const cur = test[ph].periods[pi];
  const st = FormaModel.periodStart(cur), en = FormaModel.periodEnd(cur), len = FormaModel.periodLength(cur);
  const nx = order[(k + 1) % n], nxP = test[nx.ph].periods[nx.pi];
  const nxStart = FormaModel.periodStart(nxP), nxEnd = FormaModel.periodEnd(nxP);
  if (len <= (doy(nxEnd) - doy(st) + 365) % 365){
    const ns = FormaModel.shiftDay(en, 1);
    if (!same(ns, nxStart)){
      test[nx.ph].periods[nx.pi] = cleanPeriod(ns, nxEnd);
      notes.push(periodName(nx) + ' beginnt neu am ' + dayMonth(ns) + '.');
    }
  }
  const pv = order[(k - 1 + n) % n], pvP = test[pv.ph].periods[pv.pi];
  const pvStart = FormaModel.periodStart(pvP), pvEnd = FormaModel.periodEnd(pvP);
  if (len <= (doy(en) - doy(pvStart) + 365) % 365){
    const pe = FormaModel.shiftDay(st, -1);
    if (!same(pe, pvEnd)){
      test[pv.ph].periods[pv.pi] = cleanPeriod(pvStart, pe);
      notes.push(periodName(pv) + ' endet neu am ' + dayMonth(pe) + '.');
    }
  }
  return notes;
}
function openPeriodPicker(ph, pi){
  sheet.innerHTML = '';
  const grab = document.createElement('div'); grab.className = 'sh-grab'; sheet.appendChild(grab);
  sheet.appendChild(sheetHead(PHASE_LABEL[ph] + ' · Periode ' + (pi + 1), backToSettings));
  const body = sheetBody(); body.classList.add('period-body'); sheet.appendChild(body);

  const p = plan[ph].periods[pi];
  let st = FormaModel.periodStart(p), en = FormaModel.periodEnd(p);
  let follow = prefs.periodFollow !== false;

  const bandSlot = document.createElement('div'); body.appendChild(bandSlot);
  body.appendChild(dateRow('Von', st, v => { st = v; preview(); }, false));
  body.appendChild(dateRow('Bis', en, v => { en = v; preview(); }, true));

  const prev = document.createElement('p'); prev.className = 'period-preview';
  prev.setAttribute('aria-live','polite');
  body.appendChild(prev);

  const fg = document.createElement('div'); fg.className = 'set-group';
  const fr = document.createElement('div'); fr.className = 'set-row';
  const fl = document.createElement('div'); fl.className = 'lab'; fl.textContent = 'Angrenzende Perioden mitziehen';
  const fs = document.createElement('button'); fs.className = 'switch' + (follow ? ' on' : '');
  fs.setAttribute('role','switch'); fs.setAttribute('aria-checked', String(follow));
  fs.setAttribute('aria-label','Angrenzende Perioden mitziehen');
  fs.onclick = () => {
    follow = !follow; prefs.periodFollow = follow; saveJSON(K.prefs, prefs);
    fs.classList.toggle('on', follow); fs.setAttribute('aria-checked', String(follow));
    preview();
  };
  fr.appendChild(fl); fr.appendChild(fs); fg.appendChild(fr); body.appendChild(fg);

  const notesBox = document.createElement('div'); notesBox.className = 'period-notes'; body.appendChild(notesBox);
  const warn = document.createElement('div'); body.appendChild(warn);

  function build(){
    const test = JSON.parse(JSON.stringify(plan));
    test[ph].periods[pi] = cleanPeriod(st, en);
    const notes = follow ? adjustNeighbours(test, ph, pi) : [];
    return { test, notes, v: validatePeriods(test) };
  }
  function preview(){
    const r = build(), cur = r.test[ph].periods[pi], len = FormaModel.periodLength(cur);
    prev.textContent = dayMonth(st) + ' bis ' + dayMonth(en) + ' · ' + len + (len === 1 ? ' Tag' : ' Tage');
    bandSlot.replaceChildren(yearBand(r.test, ph + ':' + pi));
    notesBox.replaceChildren();
    r.notes.forEach(text => { const li = document.createElement('p'); li.textContent = text; notesBox.appendChild(li); });
    warn.innerHTML = '';
    if (!r.v.ok){
      const w = document.createElement('div'); w.className = 'warnbox';
      let msg = 'Achtung: So decken die Perioden das Jahr nicht sauber ab.';
      if (r.v.missing.length) msg += ' Ohne Phase: ' + r.v.missing.join(', ') + '.';
      if (r.v.overlap.length) msg += ' Doppelt: ' + r.v.overlap.join(', ') + '.';
      w.textContent = msg;
      warn.appendChild(w);
    }
  }
  preview();

  const save = document.createElement('button'); save.className = 'primary-btn';
  save.textContent = 'Übernehmen';
  save.onclick = async () => {
    const r = build();
    if (!r.v.ok){
      const ok = await confirmDialog('Trotzdem übernehmen?',
        'Das Jahr ist so nicht lückenlos oder doppelt belegt. Für Tage ohne Phase nutzt die App die Standard-Zuordnung.',
        'Übernehmen', false);
      if (!ok) return;
    }
    for (const k of ['kraft','cardio']) plan[k].periods = r.test[k].periods;
    savePlan();
    if (typeof refreshViews === 'function') refreshViews(); /* Phasenzeile auf Heute nachziehen */
    backToSettings();
  };
  body.appendChild(save);

  /* Tag und Monat als zwei System-Auswahlfelder; iOS zeigt dafuer sein eigenes Rad */
  function dateRow(cap, value, onChange, stickToEnd){
    const wrap = document.createElement('div'); wrap.className = 'date-row';
    const k = document.createElement('div'); k.className = 'kicker'; k.textContent = cap; wrap.appendChild(k);
    const row = document.createElement('div'); row.className = 'date-fields';
    const selD = document.createElement('select'); selD.className = 'field-select day';
    selD.setAttribute('aria-label', cap + ' Tag');
    const selM = document.createElement('select'); selM.className = 'field-select month';
    selM.setAttribute('aria-label', cap + ' Monat');
    MONTH_NAMES.forEach((mn, i) => {
      const o = document.createElement('option'); o.value = i + 1; o.textContent = mn; selM.appendChild(o);
    });
    const cur = { m: value.m, d: value.d };
    function fillDays(){
      selD.innerHTML = '';
      for (let d = 1; d <= FormaModel.daysIn(cur.m); d++){
        const o = document.createElement('option'); o.value = d; o.textContent = d + '.'; selD.appendChild(o);
      }
      selD.value = cur.d;
    }
    selM.value = cur.m; fillDays();
    selD.onchange = () => { cur.d = +selD.value; onChange({ m: cur.m, d: cur.d }); };
    selM.onchange = () => {
      /* «Bis» am Monatsende bleibt am Monatsende, sonst wird der Tag nur begrenzt */
      const wasLast = cur.d === FormaModel.daysIn(cur.m);
      cur.m = +selM.value;
      cur.d = (stickToEnd && wasLast) ? FormaModel.daysIn(cur.m) : Math.min(cur.d, FormaModel.daysIn(cur.m));
      fillDays(); onChange({ m: cur.m, d: cur.d });
    };
    row.appendChild(selD); row.appendChild(selM); wrap.appendChild(row);
    return wrap;
  }
}
document.getElementById('settingsBtn').onclick = openSettings;

/* =====================================================================
   ERINNERUNG (Spec 7.4, JB 07-05): zentrierter Dialog, nicht wegklickbar,
   bis jeder offene Wahltag bewertet ist. Statt der alten Topbar-Pill
   zeigen rote Badges (Woche-Tab und Wochen-Zeile) offene Bewertungen;
   Klick auf eine offene Wochen-Zeile öffnet den Dialog wieder.
   ===================================================================== */
const remWrap = document.getElementById('remWrap');


/* Trainings-Umwahl für feste Tage (Build 10): Tipp aufs Icon in der
   Wochenzeile, nur bei offenen Tagen (heute oder später). Gleiche A5-
   Optik wie der Wahltage-Dialog, aber mit allen sechs Trainings und ohne
   X — Abbruch durch Tippen neben den Dialog. Gilt wie das Drag-Umplanen
   nur für die aktuelle Woche; dauerhaft ändert der Plan-Editor. */
const swapWrap = document.getElementById('swapWrap');
swapWrap.addEventListener('click', e => {
  if (e.target === swapWrap) swapWrap.classList.remove('show');
});
function openSwapDialog(unit, day){
  swapWrap.innerHTML = '';
  const box = document.createElement('div'); box.className = 'rembox';
  const h = document.createElement('h3'); h.textContent = 'Training ändern'; box.appendChild(h);
  const cap = document.createElement('div'); cap.className = 'rem-cap';
  cap.textContent = DAY_NAMES[day] + ', ' + fmtDate(dateOfDay(day));
  box.appendChild(cap);

  let sel = unit.training;
  const big = document.createElement('div'); big.className = 'rem-big';
  const setBig = k => { big.innerHTML = ''; big.appendChild(ico(TR[k].icon, CATS[TR[k].cat].icoCls)); };
  setBig(sel);
  box.appendChild(big);

  const pills = document.createElement('div'); pills.className = 'rem-pills';
  Object.keys(TR).forEach(k => {
    const p = document.createElement('button');
    p.className = 'rem-pill' + (k === sel ? ' act' : '');
    p.appendChild(ico(TR[k].icon));
    const sp = document.createElement('span'); sp.textContent = TR[k].name; p.appendChild(sp);
    p.onclick = () => {
      sel = k;
      [...pills.children].forEach(x => x.classList.remove('act'));
      p.classList.add('act');
      setBig(k);
    };
    pills.appendChild(p);
  });
  box.appendChild(pills);

  const acts = document.createElement('div'); acts.className = 'rem-acts';
  const yes = document.createElement('button'); yes.className = 'rem-btn yes on';
  yes.setAttribute('aria-label','Übernehmen');
  yes.innerHTML = svgStroke('check', 22, 4);
  yes.onclick = () => {
    swapWrap.classList.remove('show');
    if (sel !== unit.training){
      unit.training = sel; saveWeek();
      renderWeekView(); renderProgress(); updateBadges();
      if (day === todayIdx()) showToday();
    }
  };
  acts.appendChild(yes);
  box.appendChild(acts);
  swapWrap.appendChild(box);
  swapWrap.classList.add('show');
}


