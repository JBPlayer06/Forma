'use strict';
/* =====================================================================
   FORMA ENTWURF 1 (JB 03.12.2026) · alles, was nur der Entwurf hat
   1. App-Leiste: die festen sechs Apps plus eigene Verknuepfungen.
      Langes Druecken auf die Leiste zeigt ganz links das Plus-Feld.
   2. App hinzufuegen: Bild dunkel/hell waehlen und zuschneiden, Namen des
      Kurzbefehls eingeben, Name kopieren, Kurzbefehle-App oeffnen.
   3. Schalter «Neue Kanten und Knoepfe» in den Einstellungen.
   Entwurf 2:
   4. Nochmals lange druecken beendet das Bearbeiten der Leiste.
   5. Segment-Regler (Woche/Monat/Jahr, Kalender, Zeitraum) lassen sich wie die Tab-Bar ziehen.
   6. Personen-Symbol statt Zahnrad, Profilbild zuoberst in den Einstellungen.
   Die App-Symbole der festen sechs Apps bleiben, wie sie in Forma 2.0 sind.
   Entwurf 5 (JB 05.12.2026):
   7. Im Bearbeiten-Modus traegt jede App oben links ein rotes Minus. Es entfernt die App aus der
      Leiste, mit «Rückgängig». Eine der festen sechs Apps wird nur ausgeblendet (prefs.hiddenApps)
      und laesst sich ueber das Plus-Feld wieder hinzufuegen.
   8. Hinweise: hint(id, text) zeigt eine Meldung hoechstens dreimal (forma_v21e_hints).
   ===================================================================== */

const BUILTIN_APPS = [['gowod','GOWOD'],['ntc','NTC'],['journal','Journal'],['health','Health'],['fitness','Fitness'],['bevel','Bevel']];
const MAX_CUSTOM_APPS = 12;
const ICON_PX = 180;                       /* gespeicherte Kantenlaenge eines App-Bilds */
const NEW_SHORTCUT_URL = 'shortcuts://create-shortcut'; /* Apple: oeffnet den Editor mit einem neuen Kurzbefehl */

let customApps = loadJSON(K_APPS, []);
if (!FormaModel.validApps(customApps)) customApps = [];
function saveApps(){ return saveJSON(K_APPS, customApps); }
function resetApps(){ try { localStorage.removeItem(K_APPS); } catch(e){} customApps = []; delete prefs.hiddenApps; saveJSON(K.prefs, prefs); setDockEdit(false); renderDock(); }
function restoreApps(list){ customApps = list; saveApps(); renderDock(); }

/* ---------- Hinweise (Entwurf 5): jede Meldung hoechstens dreimal ----------
   Gezaehlt wird je Hinweis, nicht je Sitzung. Der Zaehler liegt neben den uebrigen Daten des Entwurfs
   und ist nicht Teil der Sicherung. «Hinweise wieder zeigen» in den Einstellungen setzt ihn zurueck. */
const K_HINTS = 'forma_v21e_hints', HINT_MAX = 3;
let hintSeen = loadJSON(K_HINTS, {});
if (!hintSeen || typeof hintSeen !== 'object' || Array.isArray(hintSeen)) hintSeen = {};
function hintLeft(id){ return (Number(hintSeen[id]) || 0) < HINT_MAX; }
function hint(id, text){
  if (!hintLeft(id)) return false;
  hintSeen[id] = (Number(hintSeen[id]) || 0) + 1;
  saveJSON(K_HINTS, hintSeen);
  showToast(text);
  return true;
}
function resetHints(){ hintSeen = {}; try { localStorage.removeItem(K_HINTS); } catch(e){} }
/* Meldung mit eigenem «Rückgängig». Jede andere Meldung stellt das Rueckgaengig der Woche wieder her. */
const showToastPlain = showToast;
showToast = function(text, undoable = false){
  document.getElementById('actionUndo').onclick = undoLast;
  showToastPlain(text, undoable);
};
function showToastUndo(text, undo){
  showToastPlain(text, true);
  const b = document.getElementById('actionUndo');
  b.onclick = () => { b.onclick = undoLast; undo(); };
}

const ICON_COPY = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8.6" y="8.6" width="11" height="11" rx="2.6"/><path d="M15.4 8.6V6.7a2.2 2.2 0 0 0-2.2-2.2H6.7a2.2 2.2 0 0 0-2.2 2.2v6.5a2.2 2.2 0 0 0 2.2 2.2h1.9"/></svg>';

/* ---------- App-Leiste ---------- */
const dock = document.getElementById('appDock');
/* Eigene Reihe zum seitlichen Wischen, damit der Verlauf ueber der Leiste (#appDock::before) sichtbar bleibt */
const dockRow = node('div', 'dock-row');
dock.replaceChildren(dockRow);
let dockEdit = false, dockPressTimer = null, dockPressFired = false, dockPressAt = null;

/* Dunkel zeigt das dunkle Bild, Hell das helle. Fehlt eine Variante, springt die andere ein;
   bei den festen sechs Apps ist das eingebaute Symbol die dunkle Variante. */
function appImage(entry, fallback){
  const dark = prefs.theme !== 'light';
  if (!entry) return fallback;
  if (fallback) return dark ? (entry.dark || fallback) : (entry.light || entry.dark || fallback);
  return dark ? (entry.dark || entry.light) : (entry.light || entry.dark);
}
/* Entwurf 5: ausgeblendete feste Apps. Ihre eigenen Bilder bleiben gespeichert, falls sie zurueckkommen. */
function hiddenApps(){
  return Array.isArray(prefs.hiddenApps) ? prefs.hiddenApps.filter(k => BUILTIN_APPS.some(b => b[0] === k)) : [];
}
function dockApps(){
  const hidden = hiddenApps();
  const list = BUILTIN_APPS.filter(([key]) => !hidden.includes(key)).map(([key, name]) => {
    const entry = customApps.find(a => a.builtin === key) || null;
    return { id: 'b-' + key, builtin: key, name, entry, src: appImage(entry, LOGOS[key]) };
  });
  customApps.filter(a => !a.builtin).forEach(a => list.push({ id: a.id, name: a.name, entry: a, src: appImage(a) }));
  return list;
}
function renderDock(){
  dockRow.replaceChildren();
  const add = button('app-jump app-add', '', () => {});
  add.setAttribute('aria-label', 'App-Verknüpfung hinzufügen');
  add.innerHTML = '<span class="lbtn add-tile">' + svgStroke('plus', 22, 2.2) + '</span><span class="app-name" aria-hidden="true">&nbsp;</span>';
  dockRow.appendChild(add);
  const apps = dockApps();
  for (const app of apps){
    const a = node('a', 'app-jump');
    a.href = 'shortcuts://run-shortcut?name=' + encodeURIComponent(app.name);
    a.dataset.id = app.id;
    a.draggable = false;
    a.setAttribute('aria-label', app.name + ' öffnen');
    const image = node('span', 'lbtn'), img = node('img');
    img.src = app.src; img.width = 44; img.height = 44; img.alt = ''; img.draggable = false;
    image.appendChild(img);
    a.append(image, node('span', 'app-name', app.name));
    dockRow.appendChild(a);
  }
  dock.classList.toggle('many', apps.length > 6);
  dock.classList.toggle('empty', !apps.length);   /* ohne Apps bleibt das Plus-Feld sichtbar, sonst waere die Leiste tot */
  setDockEdit(dockEdit);
}
/* Entwurf 5: App aus der Leiste nehmen. Feste Apps werden ausgeblendet, eigene samt Bildern entfernt. */
function removeDockApp(id){
  const app = dockApps().find(a => a.id === id);
  if (!app) return;
  const appsBefore = FormaModel.clone(customApps), hiddenBefore = hiddenApps();
  if (app.builtin){ prefs.hiddenApps = hiddenBefore.concat(app.builtin); saveJSON(K.prefs, prefs); }
  else { customApps = customApps.filter(a => a.id !== id); saveApps(); }
  renderDock();
  showToastUndo('«' + app.name + '» entfernt', () => {
    customApps = appsBefore; saveApps();
    if (hiddenBefore.length) prefs.hiddenApps = hiddenBefore; else delete prefs.hiddenApps;
    saveJSON(K.prefs, prefs);
    renderDock();
    showToast('«' + app.name + '» ist wieder in der Leiste');
  });
}
function restoreBuiltinApp(key){
  const left = hiddenApps().filter(k => k !== key);
  if (left.length) prefs.hiddenApps = left; else delete prefs.hiddenApps;
  saveJSON(K.prefs, prefs);
  renderDock();
}
function setDockEdit(on){
  dockEdit = !!on;
  dock.classList.toggle('editing', dockEdit);
  const add = dock.querySelector('.app-add'), addOn = dockEdit || dock.classList.contains('empty');
  if (add){ add.tabIndex = addOn ? 0 : -1; add.setAttribute('aria-hidden', String(!addOn)); }
  dock.querySelectorAll('a.app-jump').forEach(a => {
    const name = a.querySelector('.app-name').textContent;
    a.setAttribute('aria-label', dockEdit ? name + ' anpassen' : name + ' öffnen');
    /* Entwurf 5: rotes Minus oben links, nur waehrend des Bearbeitens */
    const old = a.querySelector('.app-del');
    if (old) old.remove();
    if (dockEdit){
      const del = node('span', 'app-del');
      del.setAttribute('role', 'button'); del.tabIndex = 0;
      del.setAttribute('aria-label', name + ' aus der Leiste entfernen');
      del.innerHTML = '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M5.6 10h8.8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
      a.appendChild(del);   /* am Feld, nicht am Symbol: das Symbol schneidet seinen Inhalt rund ab */
    }
  });
  if (dockEdit) dockRow.scrollTo({ left: 0, behavior: 'smooth' });
}
function clearDockPress(){ clearTimeout(dockPressTimer); dockPressTimer = null; dockPressAt = null; }
dock.addEventListener('pointerdown', e => {
  dockPressFired = false;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  dockPressAt = { x: e.clientX, y: e.clientY };
  clearTimeout(dockPressTimer);
  dockPressTimer = setTimeout(() => {
    dockPressTimer = null; dockPressFired = true;
    /* Entwurf 2: langes Druecken schaltet um, das zweite Mal verschwindet das Plus-Feld wieder */
    if (dockEdit){
      setDockEdit(false);
      document.getElementById('statusToast').hidden = true;
    } else {
      setDockEdit(true);
      hint('leiste', 'Minus entfernt eine App, Plus fügt eine hinzu, ein Tipp auf eine App ändert sie. Nochmals lange drücken beendet.');
    }
  }, 520);
});
dock.addEventListener('pointermove', e => {
  if (dockPressAt && Math.hypot(e.clientX - dockPressAt.x, e.clientY - dockPressAt.y) > 10) clearDockPress();
});
for (const type of ['pointerup', 'pointercancel', 'pointerleave']) dock.addEventListener(type, clearDockPress);
dockRow.addEventListener('scroll', clearDockPress, { passive: true });
dock.addEventListener('contextmenu', e => e.preventDefault());
dock.addEventListener('dragstart', e => e.preventDefault());
dock.addEventListener('click', e => {
  const tile = e.target.closest('.app-jump');
  if (!tile) return;
  if (dockPressFired){ e.preventDefault(); dockPressFired = false; return; } /* Loslassen nach langem Druecken oeffnet nichts */
  if (!dockEdit){                                                            /* normaler Tipp: Link oeffnet den Kurzbefehl */
    if (tile.classList.contains('app-add') && dock.classList.contains('empty')) openAppEditor(null);
    return;
  }
  e.preventDefault();
  if (e.target.closest('.app-del')){ removeDockApp(tile.dataset.id); return; }   /* Entwurf 5: Minus entfernt */
  openAppEditor(tile.classList.contains('app-add') ? null : tile.dataset.id);
});
dock.addEventListener('keydown', e => {
  const del = e.target.closest && e.target.closest('.app-del');
  if (!del || (e.key !== 'Enter' && e.key !== ' ')) return;
  e.preventDefault(); e.stopPropagation();
  removeDockApp(del.closest('.app-jump').dataset.id);
});
/* Bearbeiten endet mit einem Tipp neben die Leiste oder mit Escape */
document.addEventListener('pointerdown', e => {
  if (dockEdit && !dock.contains(e.target) && !currentLayer() && !e.target.closest('#statusToast')) setDockEdit(false);
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && dockEdit && !currentLayer()) setDockEdit(false); });

/* ---------- Kopieren ---------- */
function copyViaSelection(text, host){
  try {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px';
    (host || document.body).appendChild(ta);
    ta.focus({ preventScroll: true }); ta.select(); ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    ta.remove();
    return !!ok;
  } catch(e){ return false; }
}
async function copyViaApi(text){
  try {
    if (navigator.clipboard && navigator.clipboard.writeText){ await navigator.clipboard.writeText(text); return true; }
  } catch(e){}
  return false;
}
function openNewShortcut(){ window.location.href = NEW_SHORTCUT_URL; }

/* ---------- Bild laden und zuschneiden ---------- */
function loadImage(blob){
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob), img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => { URL.revokeObjectURL(url); reject(Error('Bild nicht lesbar')); };
    img.src = url;
  });
}
/* Quadratischer Ausschnitt: ziehen verschiebt, Regler oder zwei Finger zoomen.
   Der Rahmen zeigt die Icon-Form (oder den Kreis fuers Profilbild); gespeichert wird das Quadrat. */
function buildCropper(source, onDone, onCancel, opts){
  const { img, url } = source;
  const o = opts || {}, OUT = o.size || ICON_PX;
  const wrap = node('div', 'crop' + (o.round ? ' round' : ''));
  wrap.appendChild(node('p', 'crop-hint', o.hint || 'Zieh das Bild, bis die App im Rahmen sitzt. Mit dem Regler oder zwei Fingern zoomst du.'));
  const view = node('div', 'crop-view'); view.tabIndex = 0;
  view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'Bildausschnitt, mit Pfeiltasten verschieben');
  const pic = node('img', 'crop-img'); pic.src = url; pic.alt = ''; pic.draggable = false;
  view.append(pic, node('div', 'crop-frame'));
  wrap.appendChild(view);
  const zoomRow = node('label', 'crop-zoom'); zoomRow.appendChild(node('span', '', 'Zoom'));
  const zoom = node('input'); zoom.type = 'range'; zoom.min = '0'; zoom.max = '1000'; zoom.value = '0';
  zoom.setAttribute('aria-label', 'Zoom');
  zoomRow.appendChild(zoom); wrap.appendChild(zoomRow);
  const acts = node('div', 'editor-actions');
  const ok = button('primary-action', 'Ausschnitt übernehmen', () => finish());
  acts.append(ok, button('secondary-action', 'Abbrechen', () => { URL.revokeObjectURL(url); onCancel(); }));
  wrap.appendChild(acts);

  const W = img.naturalWidth, H = img.naturalHeight, MAXZ = 14;
  let V = 280, base = 1, z = 1, tx = 0, ty = 0;
  const scale = () => base * z;
  function clamp(){
    const s = scale();
    tx = Math.min(0, Math.max(V - W * s, tx));
    ty = Math.min(0, Math.max(V - H * s, ty));
  }
  function paint(){
    clamp();
    pic.style.width = (W * scale()) + 'px'; pic.style.height = (H * scale()) + 'px';
    pic.style.transform = 'translate(' + tx + 'px,' + ty + 'px)';
  }
  function setZoom(next, cx, cy){
    next = Math.min(MAXZ, Math.max(1, next));
    const before = scale(); z = next; const after = scale();
    /* Punkt unter dem Zoom-Zentrum bleibt stehen */
    tx = cx - (cx - tx) * after / before; ty = cy - (cy - ty) * after / before;
    zoom.value = String(Math.round(Math.log(z) / Math.log(MAXZ) * 1000));
    paint();
  }
  function layout(){
    V = view.clientWidth || 280;
    base = Math.max(V / W, V / H);
    tx = (V - W * scale()) / 2; ty = (V - H * scale()) / 2;
    paint();
  }
  requestAnimationFrame(layout);
  zoom.oninput = () => setZoom(Math.pow(MAXZ, zoom.value / 1000), V / 2, V / 2);
  const pts = new Map(); let pinch = null;
  view.addEventListener('pointerdown', e => {
    view.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2){ const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z }; }
  });
  view.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (pts.size === 1){ tx += dx; ty += dy; paint(); }
    else if (pts.size === 2 && pinch){
      const [a, b] = [...pts.values()], r = view.getBoundingClientRect();
      setZoom(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
    }
  });
  for (const type of ['pointerup', 'pointercancel']) view.addEventListener(type, e => { pts.delete(e.pointerId); pinch = null; });
  view.addEventListener('wheel', e => {
    e.preventDefault(); const r = view.getBoundingClientRect();
    setZoom(z * (e.deltaY < 0 ? 1.12 : 1 / 1.12), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  view.addEventListener('keydown', e => {
    const step = { ArrowLeft: [12, 0], ArrowRight: [-12, 0], ArrowUp: [0, 12], ArrowDown: [0, -12] }[e.key];
    if (step){ e.preventDefault(); tx += step[0]; ty += step[1]; paint(); }
    else if (e.key === '+' || e.key === '='){ e.preventDefault(); setZoom(z * 1.15, V / 2, V / 2); }
    else if (e.key === '-'){ e.preventDefault(); setZoom(z / 1.15, V / 2, V / 2); }
  });
  function finish(){
    const c = document.createElement('canvas'); c.width = OUT; c.height = OUT;
    const g = c.getContext('2d'), s = scale();
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, -tx / s, -ty / s, V / s, V / s, 0, 0, OUT, OUT);
    /* Durchsichtige Bilder bleiben PNG, alles andere wird als JPEG deutlich kleiner */
    let alpha = false;
    try { const d = g.getImageData(0, 0, OUT, OUT).data; for (let i = 3; i < d.length; i += 4) if (d[i] < 250){ alpha = true; break; } } catch(e){}
    const data = alpha ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.9);
    URL.revokeObjectURL(url);
    onDone(data);
  }
  return wrap;
}

/* ---------- App hinzufuegen oder anpassen ---------- */
function openAppEditor(id){
  const shown = id ? dockApps().find(a => a.id === id) : null;
  if (id && !shown) return;
  const builtin = shown ? shown.builtin || null : null;
  const existing = shown ? shown.entry : null;
  const full = !shown && customApps.filter(a => !a.builtin).length >= MAX_CUSTOM_APPS;
  if (full && !hiddenApps().length){
    confirmDialog('Leiste ist voll', 'Mehr als ' + MAX_CUSTOM_APPS + ' eigene Apps haben keinen Platz. Entferne zuerst eine.', 'OK', false);
    return;
  }
  let entry = existing;   /* der gespeicherte Eintrag, den dieser Dialog bearbeitet (null = noch keiner) */
  const draft = { name: shown ? shown.name : '', dark: existing ? existing.dark || null : null, light: existing ? existing.light || null : null };
  const title = !shown ? 'App hinzufügen' : builtin ? shown.name + ' anpassen' : 'App bearbeiten';

  document.getElementById('statusToast').hidden = true; /* der Bearbeiten-Hinweis soll das Blatt nicht verdecken */
  openSheet(sh => { sh.classList.add('app-editor'); drawForm(sh); });

  function head(sh, text, onClose){ sh.appendChild(sheetHead(text, onClose)); const body = sheetBody(); body.classList.add('editor-body'); sh.appendChild(body); return body; }
  function redraw(fn){ sheet.replaceChildren(); const grab = node('div', 'sh-grab'); sheet.appendChild(grab); fn(sheet); }

  /* Entwurf 5: Entfernte feste Apps stehen zuoberst und kommen mit einem Tipp zurueck */
  function restoreBlock(body){
    const hidden = hiddenApps();
    if (shown || !hidden.length) return;
    body.appendChild(node('div', 'kicker', 'Entfernte Apps'));
    const row = node('div', 'restore-row');
    for (const key of hidden){
      const name = BUILTIN_APPS.find(b => b[0] === key)[1], own = customApps.find(a => a.builtin === key) || null;
      const b = button('restore-app', '', () => {
        restoreBuiltinApp(key); closeSheet();
        showToast('«' + name + '» ist wieder in der Leiste');
      });
      const im = node('img'); im.src = appImage(own, LOGOS[key]); im.alt = ''; im.width = 44; im.height = 44;
      b.append(im, node('span', '', name));
      b.setAttribute('aria-label', name + ' wieder hinzufügen');
      row.appendChild(b);
    }
    body.appendChild(row);
    body.appendChild(node('p', 'editor-hint', full ? 'Für weitere eigene Apps ist kein Platz mehr. Entferne zuerst eine.' : 'Ein Tipp holt die App zurück in die Leiste. Darunter legst du eine eigene an.'));
  }
  function drawForm(sh){
    const body = head(sh, title, closeSheet);
    let nameInput, nameNote;
    restoreBlock(body);
    if (full) return;

    /* 1 · Bild */
    body.appendChild(node('div', 'kicker', builtin ? 'Eigene Bilder (optional)' : '1 · Bild der App'));
    const slots = node('div', 'icon-slots');
    slots.append(slot('dark', 'Dunkel'), slot('light', 'Hell'));
    body.appendChild(slots);
    body.appendChild(node('p', 'editor-hint', builtin
      ? 'Ohne eigene Bilder bleibt das eingebaute Symbol. Lädst du nur eine Variante hoch, gilt sie nur in diesem Modus.'
      : 'Screenshot vom Home-Bildschirm oder ein eigenes Icon. Eine Variante reicht, sie gilt dann in beiden Modi.'));
    const imgError = node('p', 'editor-error'); imgError.setAttribute('role', 'alert'); body.appendChild(imgError);

    /* 2 · Name */
    body.appendChild(node('div', 'kicker', builtin ? 'Name des Kurzbefehls' : '2 · Name des Kurzbefehls'));
    const row = node('div', 'name-row');
    nameInput = node('input', 'field-input');
    nameInput.type = 'text'; nameInput.maxLength = 40; nameInput.value = draft.name; nameInput.placeholder = 'z. B. Strava';
    nameInput.autocomplete = 'off'; nameInput.spellcheck = false;
    nameInput.setAttribute('autocorrect', 'off'); nameInput.setAttribute('autocapitalize', 'words');
    nameInput.setAttribute('enterkeyhint', 'done'); nameInput.setAttribute('aria-label', 'Name des Kurzbefehls');
    if (builtin){ nameInput.readOnly = true; nameInput.classList.add('fixed'); }
    nameInput.oninput = () => { draft.name = nameInput.value; nameNote.textContent = ''; nameNote.className = 'editor-error'; };
    const copyBtn = button('copy-btn', '', async () => {
      /* Kopiersymbol: Name von Hand kopieren, danach oeffnet sich Kurzbefehle */
      const name = draft.name.trim();
      if (!name){ nameNote.textContent = 'Gib zuerst einen Namen ein.'; nameInput.focus(); return; }
      const ok = copyViaSelection(name, row) || await copyViaApi(name);
      if (!ok){ nameNote.textContent = 'Kopieren ist hier gesperrt. Markiere den Namen von Hand und kopiere ihn.'; return; }
      copyBtn.classList.add('done'); copyBtn.innerHTML = svgStroke('check', 20, 2.4);
      copyBtn.setAttribute('aria-label', 'Name kopiert');
      if (!builtin && valid(true)) store();
      setTimeout(openNewShortcut, 250);
    });
    copyBtn.innerHTML = ICON_COPY;
    copyBtn.setAttribute('aria-label', 'Name kopieren und Kurzbefehle öffnen');
    row.append(nameInput, copyBtn);
    body.appendChild(row);
    body.appendChild(node('p', 'editor-hint', builtin
      ? 'Der Name der festen Apps bleibt, damit dein bestehender Kurzbefehl weiter passt.'
      : 'Genau so muss der Kurzbefehl heissen. Der Name steht auch unter dem Icon.'));
    nameNote = node('p', 'editor-error'); nameNote.setAttribute('role', 'alert'); body.appendChild(nameNote);

    /* 3 · Kurzbefehl */
    if (!builtin){
      body.appendChild(node('div', 'kicker', '3 · Kurzbefehl anlegen'));
      const steps = node('ol', 'editor-steps');
      for (const text of [
        'Forma kopiert den Namen und öffnet Kurzbefehle mit einem neuen, leeren Kurzbefehl.',
        'Aktion «App öffnen» hinzufügen und die App auswählen.',
        'Oben auf den Titel tippen, «Umbenennen», Namen einfügen, fertig.'
      ]) steps.appendChild(node('li', '', text));
      body.appendChild(steps);
    }

    const acts = node('div', 'editor-actions');
    if (!builtin){
      const go = button('primary-action', '', async () => {
        if (!valid()) return;
        const name = draft.name.trim();
        store();
        if (await copyViaApi(name) || copyViaSelection(name, row)){
          closeSheet(); setDockEdit(false);
          showToast('«' + name + '» ist in der Leiste. Der Name ist kopiert.');
          setTimeout(openNewShortcut, 250);
        } else {
          nameNote.className = 'editor-error info';
          nameNote.textContent = '«' + name + '» ist gespeichert. Automatisches Kopieren ging nicht: Tippe rechts auf das Kopiersymbol, dann öffnet sich Kurzbefehle.';
          copyBtn.classList.add('pulse-once'); copyBtn.focus({ preventScroll: true });
        }
      });
      go.innerHTML = '<span>' + (shown ? 'Speichern und Kurzbefehl anlegen' : 'Hinzufügen und Kurzbefehl anlegen') + '</span>';
      acts.appendChild(go);
    }
    acts.appendChild(button(builtin ? 'primary-action' : 'secondary-action', builtin ? 'Speichern' : 'Nur speichern', () => {
      if (!valid()) return;
      store(); closeSheet(); setDockEdit(false);
      showToast(builtin ? shown.name + ' angepasst' : '«' + draft.name.trim() + '» gespeichert');
    }));
    if (shown && !builtin) acts.appendChild(button('tertiary-action danger', 'Aus der Leiste entfernen', async () => {
      const ok = await confirmDialog('«' + shown.name + '» entfernen?', 'Die Verknüpfung und ihre Bilder verschwinden aus Forma. Der Kurzbefehl auf dem iPhone bleibt.', 'Entfernen', true);
      if (!ok) return;
      customApps = customApps.filter(a => a.id !== shown.id); saveApps(); renderDock(); closeSheet();
      showToast('«' + shown.name + '» entfernt');
    }));
    if (builtin && existing) acts.appendChild(button('tertiary-action', 'Eingebautes Symbol wiederherstellen', () => {
      customApps = customApps.filter(a => a !== existing); saveApps(); renderDock(); closeSheet();
      showToast(shown.name + ' zeigt wieder das eingebaute Symbol');
    }));
    body.appendChild(acts);

    function slot(kind, label){
      const box = node('div', 'icon-slot ' + kind);
      const pick = button('slot-pick' + (draft[kind] ? ' filled' : ''), '', () => chooseFile(kind));
      pick.setAttribute('aria-label', label + (draft[kind] ? ': Bild ersetzen' : ': Bild wählen'));
      if (draft[kind]){ const im = node('img'); im.src = draft[kind]; im.alt = ''; pick.appendChild(im); }
      else if (builtin && kind === 'dark'){ const im = node('img', 'builtin'); im.src = LOGOS[builtin]; im.alt = ''; pick.appendChild(im); }
      else pick.innerHTML = svgStroke('plus', 26, 2);
      box.appendChild(pick);
      box.appendChild(node('span', 'slot-label', label));
      const tools = node('div', 'slot-tools');
      if (navigator.clipboard && navigator.clipboard.read) tools.appendChild(button('slot-link', 'Einfügen', () => pasteInto(kind)));
      if (draft[kind]) tools.appendChild(button('slot-link', 'Leeren', () => { draft[kind] = null; redraw(drawForm); }));
      box.appendChild(tools);
      return box;
    }
    function valid(silent){
      const name = draft.name.trim();
      const ownId = entry ? entry.id : shown ? shown.id : null;
      const clash = dockApps().some(a => a.id !== ownId && a.name.toLowerCase() === name.toLowerCase());
      let nameMsg = '', imgMsg = '';
      if (!builtin && !name) nameMsg = 'Gib den Namen des Kurzbefehls ein.';
      else if (!builtin && clash) nameMsg = 'Diesen Namen gibt es in der Leiste schon.';
      if (!builtin && !draft.dark && !draft.light) imgMsg = 'Wähle mindestens ein Bild.';
      if (!silent){
        nameNote.className = 'editor-error'; nameNote.textContent = nameMsg; imgError.textContent = imgMsg;
        if (imgMsg) body.scrollTo({ top: 0, behavior: 'smooth' }); else if (nameMsg) nameInput.focus();
      }
      return !nameMsg && !imgMsg;
    }
  }

  /* Speichert den Entwurf des Dialogs. Eine neue App wird nur beim ersten Mal angelegt,
     jedes weitere Speichern im selben Dialog aendert denselben Eintrag. */
  function store(){
    const name = draft.name.trim();
    if (builtin){
      customApps = customApps.filter(a => a.builtin !== builtin);
      entry = null;
      if (draft.dark || draft.light){
        entry = { id: 'b-' + builtin, builtin, name: shown.name, dark: draft.dark, light: draft.light };
        customApps.push(entry);
      }
    } else if (entry && customApps.includes(entry)){
      entry.name = name; entry.dark = draft.dark; entry.light = draft.light;
    } else {
      entry = { id: 'a' + Date.now().toString(36), name, dark: draft.dark, light: draft.light };
      customApps.push(entry);
    }
    if (!saveApps()) storageProblem();
    renderDock();
  }

  function chooseFile(kind){
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*'; inp.style.display = 'none';
    document.body.appendChild(inp);
    inp.onchange = () => { const f = inp.files && inp.files[0]; inp.remove(); if (f) crop(kind, f); };
    inp.click();
  }
  async function pasteInto(kind){
    try {
      const items = await navigator.clipboard.read();
      for (const item of items){
        const type = item.types.find(t => t.startsWith('image/'));
        if (type){ crop(kind, await item.getType(type)); return; }
      }
      showToast('In der Zwischenablage liegt kein Bild.');
    } catch(e){ showToast('Einfügen wurde nicht erlaubt.'); }
  }
  async function crop(kind, blob){
    let source;
    try { source = await loadImage(blob); }
    catch(e){ await confirmDialog('Bild nicht lesbar', 'Diese Datei lässt sich nicht als Bild öffnen.', 'OK', false); return; }
    redraw(sh => {
      const body = head(sh, kind === 'dark' ? 'Ausschnitt · Dunkel' : 'Ausschnitt · Hell', () => { URL.revokeObjectURL(source.url); redraw(drawForm); });
      body.appendChild(buildCropper(source, data => { draft[kind] = data; redraw(drawForm); }, () => redraw(drawForm)));
    });
  }
}
/* ---------- Profilbild und Personen-Symbol (Entwurf 2) ---------- */
const K_PROFILE = 'forma_v21e_profile';
const PROFILE_PX = 320;
let profileImage = loadJSON(K_PROFILE, null);
if (!(typeof profileImage === 'string' && FormaModel.validImage(profileImage))) profileImage = null;
/* Person im Kreis, als Strich-Symbol in der Farbe des Knopfs (currentColor) */
function personIcon(size){
  return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="9.7" r="3.2"/><path d="M5.5 18.5C7.2 16.3 9.5 15.1 12 15.1s4.8 1.2 6.5 3.4"/></svg>';
}
function avatarInto(el, size){
  el.replaceChildren();
  if (profileImage){ const im = node('img'); im.src = profileImage; im.alt = ''; im.draggable = false; el.appendChild(im); }
  else el.innerHTML = personIcon(size);
  el.classList.toggle('has-photo', !!profileImage);
}
function renderProfileButton(){
  const b = document.getElementById('settingsBtn');
  avatarInto(b, 27);
  b.setAttribute('aria-label', 'Profil und Einstellungen');
}
function saveProfile(data){
  profileImage = data || null;
  if (profileImage){ if (!saveJSON(K_PROFILE, profileImage)) storageProblem(); }
  else { try { localStorage.removeItem(K_PROFILE); } catch(e){} }
  renderProfileButton();
}
function resetProfile(){ saveProfile(null); }
function restoreProfile(data){ saveProfile(data); }
function pickProfileImage(){
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'image/*'; inp.style.display = 'none';
  document.body.appendChild(inp);
  inp.onchange = async () => {
    const f = inp.files && inp.files[0]; inp.remove();
    if (!f) return;
    let source;
    try { source = await loadImage(f); }
    catch(e){ await confirmDialog('Bild nicht lesbar', 'Diese Datei lässt sich nicht als Bild öffnen.', 'OK', false); return; }
    sheet.replaceChildren(); sheet.appendChild(node('div', 'sh-grab'));
    sheet.appendChild(sheetHead('Profilbild zuschneiden', () => { URL.revokeObjectURL(source.url); backToSettings(); }));
    const body = sheetBody(); body.classList.add('editor-body'); sheet.appendChild(body);
    body.appendChild(buildCropper(source, data => { saveProfile(data); backToSettings(); showToast('Profilbild gespeichert'); }, backToSettings,
      { round: true, size: PROFILE_PX, hint: 'Zieh das Bild, bis dein Gesicht im Kreis sitzt. Mit dem Regler oder zwei Fingern zoomst du.' }));
  };
  inp.click();
}
function profileBlock(){
  const card = node('div', 'profile-card');
  const pic = button('profile-avatar', '', pickProfileImage);
  avatarInto(pic, 44);
  pic.setAttribute('aria-label', profileImage ? 'Profilbild ändern' : 'Profilbild hinzufügen');
  const copy = node('div', 'profile-copy');
  copy.appendChild(node('strong', '', 'Profilbild'));
  copy.appendChild(node('small', '', profileImage ? 'Erscheint oben rechts auf dem Knopf.' : 'Erscheint oben rechts anstelle des Symbols.'));
  const acts = node('div', 'profile-actions');
  acts.appendChild(button('secondary-action', profileImage ? 'Ändern' : 'Profilbild hinzufügen', pickProfileImage));
  if (profileImage) acts.appendChild(button('tertiary-action danger', 'Entfernen', async () => {
    const ok = await confirmDialog('Profilbild entfernen?', 'Auf dem Knopf steht danach wieder das Personen-Symbol.', 'Entfernen', true);
    if (!ok) return;
    saveProfile(null); backToSettings();
  }));
  copy.appendChild(acts);
  card.append(pic, copy);
  return card;
}

/* ---------- Einstellungen: Profilbild, Look-Schalter und Zugang zur Leiste ohne langes Druecken ---------- */
const renderSettingsEntwurf = renderSettings;
renderSettings = function(body){
  renderSettingsEntwurf(body);
  body.prepend(profileBlock());   /* zuoberst, noch vor dem Einleitungssatz */
  const group = body.querySelector('.set-group');
  const row = node('div', 'set-row');
  row.appendChild(node('span', 'lab', 'Neue Kanten und Knöpfe'));
  const on = () => prefs.look !== 'alt';
  const sw = button('switch' + (on() ? ' on' : ''), '', () => {
    prefs.look = on() ? 'alt' : 'neu'; applyTheme();
    sw.classList.toggle('on', on()); sw.setAttribute('aria-checked', String(on()));
    repositionTabIndicator(false);
  });
  sw.setAttribute('role', 'switch'); sw.setAttribute('aria-checked', String(on()));
  sw.setAttribute('aria-label', 'Neue Kanten und Knöpfe aus dem Teach-Design');
  row.appendChild(sw); group.appendChild(row);

  const caps = [...body.querySelectorAll('.set-cap')];
  const before = caps.find(c => c.textContent.startsWith('Wochenplan'));
  const cap = node('div', 'set-cap', 'App-Leiste');
  const g = node('div', 'set-group'), add = node('div', 'set-row tappable');
  add.appendChild(node('div', 'lab', 'App-Verknüpfung hinzufügen'));
  add.appendChild(node('span', 'li-chev'));
  add.setAttribute('role', 'button'); add.tabIndex = 0;
  add.onclick = () => openAppEditor(null);
  g.appendChild(add);
  const note = node('div', 'pl-none', 'Oder in der App-Leiste lange drücken: Dann erscheint ganz links das Plus-Feld, ein Tipp auf eine App ändert sie und das rote Minus entfernt sie. Nochmals lange drücken blendet alles wieder aus.');
  note.style.padding = '8px 2px 4px';
  if (before) before.before(cap, g, note); else body.append(cap, g, note);

  /* Entwurf 5: Hinweise erscheinen je hoechstens dreimal und lassen sich hier wieder einschalten */
  const hCap = node('div', 'set-cap', 'Hinweise'), hG = node('div', 'set-group'), hRow = node('div', 'set-row tappable');
  hRow.appendChild(node('div', 'lab', 'Hinweise wieder zeigen'));
  hRow.setAttribute('role', 'button'); hRow.tabIndex = 0;
  hRow.onclick = () => { resetHints(); closeSheet(); showToast('Die Hinweise erscheinen wieder, jeder höchstens dreimal.'); };
  hG.appendChild(hRow);
  const hNote = node('div', 'pl-none', 'Kurze Meldungen erklären Knöpfe und Gesten, die sich nicht von selbst erklären. Jede erscheint höchstens dreimal.');
  hNote.style.padding = '8px 2px 4px';
  if (before) before.before(hCap, hG, hNote); else body.append(hCap, hG, hNote);
};

/* ---------- Segment-Regler ziehen wie die Tab-Bar (Entwurf 2) ----------
   Gilt fuer Woche/Monat/Jahr im Fortschritt (.pseg) und fuer die gleich gebauten Regler im
   Kalender und in der Zeitraum-Wahl (.cal-seg). Hinter den Knoepfen liegt eine Pille, die beim
   Wechsel gleitet und sich mit dem Finger ziehen laesst; Loslassen rastet auf dem naechsten ein. */
const segMemory = new Map();   /* letzte Pillenlage je Regler, damit sie nach dem Neuzeichnen von dort gleitet */
function segButtons(seg){ return [...seg.children].filter(el => el.tagName === 'BUTTON'); }
function segPlace(ind, left, width, animate){
  if (!animate) ind.classList.add('no-anim');
  ind.style.transform = 'translateX(' + left + 'px)';
  ind.style.width = width + 'px';
  if (!animate){ void ind.offsetWidth; ind.classList.remove('no-anim'); }
}
function settleSegment(seg, key, instant){
  const bs = segButtons(seg);
  if (!bs.length) return;
  let ind = seg.querySelector(':scope > .seg-ind');
  const fresh = !ind;
  if (fresh){ ind = node('span', 'seg-ind'); ind.setAttribute('aria-hidden', 'true'); seg.prepend(ind); }
  const act = bs.find(b => b.classList.contains('on')) || bs[0];
  if (!act.offsetWidth) return;                       /* Ansicht ist gerade verborgen, der ResizeObserver holt es nach */
  const to = { left: act.offsetLeft, width: act.offsetWidth }, from = segMemory.get(key);
  if (!instant && fresh && from && Math.abs(from.left - to.left) > 0.5){
    segPlace(ind, from.left, from.width || to.width, false);
    requestAnimationFrame(() => segPlace(ind, to.left, to.width, true));
  } else segPlace(ind, to.left, to.width, false);
  segMemory.set(key, to);
}
function bindSegment(seg, key){
  if (!seg) return;
  settleSegment(seg, key, false);
  if (seg._segBound) return;
  seg._segBound = true;
  seg.classList.add('seg-drag');
  let down = null, dragging = false, suppress = false, lastLeft = 0;
  const indicator = () => seg.querySelector(':scope > .seg-ind');
  seg.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    down = { id: e.pointerId, x: e.clientX, y: e.clientY }; dragging = false; suppress = false;
  });
  seg.addEventListener('pointermove', e => {
    if (!down || e.pointerId !== down.id) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y, bs = segButtons(seg), ind = indicator();
    if (!ind || !bs.length) return;
    if (!dragging){
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)){ down = null; return; }   /* senkrecht: Seite scrollt */
      if (Math.abs(dx) <= 6) return;
      dragging = true; seg.classList.add('is-dragging');
      try { seg.setPointerCapture(e.pointerId); } catch(err){}
    }
    if (e.cancelable) e.preventDefault();
    const w = bs[0].offsetWidth, r = seg.getBoundingClientRect();
    lastLeft = Math.max(bs[0].offsetLeft, Math.min(bs[bs.length - 1].offsetLeft, e.clientX - r.left - w / 2));
    ind.style.transform = 'translateX(' + lastLeft + 'px)'; ind.style.width = w + 'px';
    let best = bs[0]; bs.forEach(b => { if (Math.abs(b.offsetLeft - lastLeft) < Math.abs(best.offsetLeft - lastLeft)) best = b; });
    bs.forEach(b => b.classList.toggle('near', b === best));
  });
  const end = e => {
    if (!down || e.pointerId !== down.id) return;
    down = null;
    if (!dragging) return;                              /* einfacher Tipp: der Knopf selbst reagiert */
    dragging = false; seg.classList.remove('is-dragging');
    const bs = segButtons(seg), ind = indicator();
    const best = bs.find(b => b.classList.contains('near')) || bs[0];
    bs.forEach(b => b.classList.remove('near'));
    segMemory.set(key, { left: lastLeft, width: bs[0].offsetWidth });
    if (best.classList.contains('on')){                 /* zurueckschnappen */
      if (ind) segPlace(ind, best.offsetLeft, best.offsetWidth, true);
      segMemory.set(key, { left: best.offsetLeft, width: best.offsetWidth });
      suppress = true;
    } else {
      /* neu zeichnen lassen: die neue Pille gleitet von der Ziehposition zum Ziel */
      if (ind) ind.remove();
      best.click();
      suppress = true;
    }
  };
  seg.addEventListener('pointerup', end);
  seg.addEventListener('pointercancel', end);
  seg.addEventListener('click', e => { if (suppress){ suppress = false; e.preventDefault(); e.stopPropagation(); } }, true);
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => settleSegment(seg, key, true)).observe(seg);
}
const renderProgressSeg = renderProgress;
renderProgress = function(){ renderProgressSeg(); bindSegment(document.getElementById('progSeg'), 'prog'); };
const renderCalendarSeg = renderCalendar;
renderCalendar = function(pg){ renderCalendarSeg(pg); bindSegment(pg.querySelector('.cal-seg'), 'cal'); };
const renderRangePickerSeg = renderRangePicker;
renderRangePicker = function(){ renderRangePickerSeg(); bindSegment(rangeWrap.querySelector('.cal-seg'), 'range'); };

/* Hell/Dunkel wechselt auch die Bilder der Leiste */
const applyThemeEntwurf = applyTheme;
applyTheme = function(){ applyThemeEntwurf(); renderDock(); };

/* Das Blatt verliert die Editor-Klasse, sobald es etwas anderes zeigt */
const openSheetEntwurf = openSheet;
openSheet = function(build){ sheet.classList.remove('app-editor'); openSheetEntwurf(build); };

renderDock();
renderProfileButton();
bindSegment(document.getElementById('progSeg'), 'prog');
