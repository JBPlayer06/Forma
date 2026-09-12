from pathlib import Path
import re, shutil, json
root=Path.cwd(); source=root.parent/'Forma'/'index.html'
original=source.read_text(encoding='utf-8'); lines=original.splitlines()
if 'Drei Ansichten. Eine gemeinsame Trainingswoche.' in (root/'index.html').read_text(encoding='utf-8-sig'):
 shutil.copy2(root/'index.html',root/'designs.html')
# Keep the established data model, editor, library, calendar, drag handling and navigation.
# Replace the three main renderers and startup with the selected design.
omit=[(960,960),(1287,1685),(1699,1733),(1738,1834),(1849,2032),(2352,2390),(2519,2525),(2620,2688),(2733,2761),(3620,3660),(3869,3885),(4006,4106),(4166,4224)]
filtered='\n'.join(line for i,line in enumerate(lines,1) if not any(a<=i<=b for a,b in omit))
scripts=re.findall(r'<script>(.*?)</script>',filtered,re.S)
(root/'media.js').write_text(scripts[0].replace("Forma · Stand 08.08.2026 · Build 17", "Forma 2.0 · 6. September 2026"),encoding='utf-8')
core='\n'.join(scripts[1:]).replace('sportapp_v1_','forma_v2_')
core=core.replace("const BACKUP_NAME = 'Forma-Backup.json';","const BACKUP_NAME = 'Forma-2.0-Backup.json';")
core=core.replace("const SHORTCUT_NAME = 'Forma Backup';","const SHORTCUT_NAME = 'Forma 2.0 Backup';")
core=core.replace("function saveJSON(key, val){ try { localStorage.setItem(key, JSON.stringify(val)); } catch(e){} }", "function saveJSON(key, val){ try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch(e){ storageProblem(); return false; } }")
core=core.replace("if (!prefs || typeof prefs !== 'object') prefs = { theme:'dark' };", "if (!prefs || typeof prefs !== 'object' || Array.isArray(prefs)) prefs = { theme:'dark', autoCompletePast:false };")
core=core.replace("prefs = { theme:'dark' }; applyTheme();", "prefs = { theme:'dark', autoCompletePast:false }; applyTheme();")
core=core.replace("function autoResolvePast(){\n  let changed", "function autoResolvePast(){\n  if (!prefs.autoCompletePast) return;\n  let changed")
core=core.replace("const key = isoDate(dateOfDay(i));", "const key = FormaModel.dateKey(FormaModel.dateForWeek(week.key, i));")
core=core.replace(".filter(u => u.status && unitTraining(u))\n      .map(u => ({ t: unitTraining(u), s: u.status }));", ".map(u => ({ t: unitTraining(u) || null, s: u.status, kind:u.kind }));")
core=core.replace("    week = newWeek();\n    saveWeek();", "    if (week) syncHist();\n    week = newWeek();\n    saveWeek();",1)
core=core.replace("const c = TR[u.training].cat;", "if (!TR[u.training]) return;\n      const c = TR[u.training].cat;")
core=core.replace("const c = TR[u.chosen].cat;", "if (!TR[u.chosen]) return;\n      const c = TR[u.chosen].cat;")
core=core.replace("(nur sportapp_v1, V4-Daten bleiben unberührt)", "(nur Forma 2.0; die ursprüngliche Forma-App bleibt unberührt)")
core=core.replace("bCutL.textContent = 'An Kurzbefehl senden'", "bCutL.textContent = 'An «Forma 2.0 Backup» senden'")
core=core.replace("bImpL.textContent = 'Sicherung einlesen'", "bImpL.textContent = 'Forma-Sicherung einlesen'")
core=core.replace("  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('act', t.dataset.tab === name));", "  document.querySelectorAll('.tab').forEach(t => { t.classList.toggle('act', t.dataset.tab === name); if(t.dataset.tab === name) t.setAttribute('aria-current','page'); else t.removeAttribute('aria-current'); });")
core=core.replace("  if (name === 'week') renderWeekView();", "  if (name === 'today') showToday();\n  if (name === 'week') renderWeekView();")
core=core.replace("  const v = validatePeriods(plan);", "  const v = validatePeriods(plan);",1)
# Input validation happens before data enters the runtime.
core=core.replace("return !!p && typeof p === 'object' && ['kraft','cardio'].every(ph =>\n    p[ph] && Array.isArray(p[ph].periods)\n    && p[ph].periods.every(x => x && typeof x.from === 'number' && typeof x.to === 'number')\n    && Array.isArray(p[ph].days) && p[ph].days.length === 7);", "return FormaModel.validPlan(p);")
core=core.replace("return !!w && typeof w === 'object' && typeof w.key === 'string'\n    && Array.isArray(w.days) && w.days.length === 7\n    && w.days.every(d => d && Array.isArray(d.units));", "return FormaModel.validWeek(w);")
# The current-month chart must exclude days outside that month in boundary weeks.
core=core.replace("mk(new Date(cur), e, 'KW ' + wk, false);", "mk(new Date(Math.max(cur.getTime(), s[0].getTime())), new Date(Math.min(e.getTime(), s[1].getTime())), 'KW ' + wk, false);")
(root/'core.js').write_text(core,encoding='utf-8')
css=re.search(r'<style>(.*?)</style>',original,re.S)[1]
(root/'foundation.css').write_text(css,encoding='utf-8')
settings=re.search(r'<button id="settingsBtn".*?</button>',original,re.S)[0]
head=re.search(r'<head>(.*?)<style>',original,re.S)[1]
head=re.sub(r'<!--.*?-->','',head,flags=re.S).replace('<title>Forma</title>','<title>Forma 2.0</title>').replace('content="Forma"','content="Forma 2.0"')
html='''<!doctype html>
<html lang="de-CH" data-theme="dark"><head>'''+head+'''
<link rel="stylesheet" href="foundation.css?v=5"><link rel="stylesheet" href="application.css?v=5">
<script src="model.js?v=5" defer></script><script src="media.js?v=5" defer></script><script src="core.js?v=5" defer></script><script src="application.js?v=5" defer></script>
</head><body>
<header id="topbar"><div id="topTitle"><p id="topSub" class="vsub"></p><h1 id="topTitleTxt" class="vtitle">Heute</h1></div>'''+settings+'''</header>
<main id="main">
 <section id="view-today" class="view active" aria-label="Heute"><div id="todayDays"></div><div class="week-link"><h2>Deine Woche</h2><button id="weekDetails">Details <span aria-hidden="true">›</span></button></div><div id="stage"></div><div id="phbar"></div><aside id="todayReminder" class="reminder-line"></aside></section>
 <section id="view-week" class="view" aria-label="Woche"><div id="weekRange" hidden></div><div id="weekHead"></div><div id="weekList" aria-label="Trainingsplan"></div><div id="undoBar" class="hidden"><span class="msg" id="undoMsg"></span><button id="undoBtn">Rückgängig</button></div></section>
 <section id="view-progress" class="view" aria-label="Fortschritt"><div id="progRange" hidden></div><div class="pwrap"><div id="progSeg" class="pseg" role="group" aria-label="Zeitraum"></div><div id="progChart" class="activity-panel"></div><div id="progAreas" class="area-panel"></div></div></section>
</main>
<nav id="appDock" aria-label="Andere Apps öffnen"></nav>
<nav id="tabbar" aria-label="Hauptnavigation"><div class="tab-indicator" aria-hidden="true"></div><button class="tab act" data-tab="today" aria-current="page"><span class="ico" data-ico="rectangle.fill.on.rectangle.angled.fill"></span>Heute</button><button class="tab" data-tab="week"><span class="ico" data-ico="calendar"></span>Woche<span class="tab-badge" hidden></span></button><button class="tab" data-tab="progress"><span class="ico" data-ico="chart.bar.fill"></span>Fortschritt</button></nav>
<button id="plusFab" aria-label="Training hinzufügen" hidden></button>
<div id="fullpage" role="dialog" aria-modal="true" aria-label="Bibliothek und Kalender"></div><div id="overlay"></div><div id="sheet" class="sheet" role="dialog" aria-modal="true"></div><div id="remWrap" role="dialog" aria-modal="true" aria-label="Offene Wahltage"></div><div id="rangeWrap" role="dialog" aria-modal="true" aria-label="Zeitraum wählen"></div><div id="swapWrap" role="dialog" aria-modal="true" aria-label="Training ändern"></div><div id="alertWrap" role="alertdialog" aria-modal="true"></div>
<dialog id="trainingDialog" aria-labelledby="trainingDialogTitle"></dialog>
<div id="statusToast" role="status" hidden><span></span><button id="actionUndo">Rückgängig</button><button id="dismissToast" aria-label="Hinweis schliessen">×</button></div><div id="storageError" role="alert" hidden>Speichern ist gerade nicht möglich. Bitte sichere deine Daten in den Einstellungen.</div><span id="announcer" class="sr-only" role="status" aria-live="polite"></span>
</body></html>'''
(root/'index.html').write_text(html,encoding='utf-8')
for name in ['appletouchicon.png','favicon16.png','favicon32.png','icon192.png','icon512.png','icon512maskable.png']:
 shutil.copy2(root.parent/'Forma'/name,root/name)
manifest=json.loads((root.parent/'Forma'/'manifest.webmanifest').read_text(encoding='utf-8'))
manifest.update(name='Forma 2.0',short_name='Forma 2.0',id='./',start_url='./index.html',background_color='#08090c',theme_color='#08090c')
(root/'manifest.webmanifest').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
# The earlier comparison is retained separately.
p=root/'preview.html';p.write_text(p.read_text(encoding='utf-8').replace('index.html?v=4','designs.html?v=4'),encoding='utf-8')
p=root/'designs.html';p.write_text(p.read_text(encoding='utf-8-sig').replace('href="index.html?v=4"','href="designs.html?v=4"'),encoding='utf-8')
