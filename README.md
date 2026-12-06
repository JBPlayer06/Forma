# Forma 2.1 Entwurf

Eine separate Probeversion von Forma, gebaut am 3. Dezember 2026 auf der Basis von Forma 2.0 Build 16. Der Ordner `Forma-2.0` daneben ist unverändert und bleibt die App, die zählt. Dieser Entwurf ist zum Ausprobieren da: gefällt etwas, wandert es später in die echte Version, gefällt es nicht, kann der Ordner einfach wieder weg.

## Öffnen

Im Ordner `Forma-2.1-Entwurf` starten:

```powershell
python -m http.server 8767 --bind 127.0.0.1
```

Danach http://127.0.0.1:8767/index.html öffnen. Der Port ist bewusst ein anderer als bei Forma 2.0 (8766), so können beide nebeneinander laufen. Veröffentlicht oder auf dem iPhone installiert wurde nichts.

## Was neu ist

### 1. Perioden auf den Tag genau

In den Einstellungen unter «Perioden (auf den Tag genau)» hat jede Periode jetzt ein Von und ein Bis mit Tag und Monat, zum Beispiel 7. Dezember bis 14. Februar.

- Das Jahresband darüber zeigt alle vier Perioden auf einen Blick (Kraft orange, Cardio grün, der weisse Strich ist heute). Lücken sind rot gestrichelt, doppelt belegte Tage rot gefüllt.
- «Angrenzende Perioden mitziehen» ist eingeschaltet: Ändert sich das Ende einer Periode, beginnt die nächste am Tag danach, und die vorherige endet am Tag vor dem neuen Start. So bleibt das Jahr lückenlos, ohne dass acht Werte von Hand zusammenpassen müssen. Was mitgezogen wird, steht vor dem Übernehmen als Satz da.
- Die Phasenzeile auf Heute zeigt die Tage mit an, sobald eine Periode nicht auf ganze Monate fällt.
- Wechselt die Phase mitten in einer Woche, gilt die neue Wochenvorlage ab genau diesem Tag. In Forma 2.0 entscheidet der Tag, an dem die App in der Woche zum ersten Mal geöffnet wird, für die ganze Woche.
- Der 29. Februar gehört immer zur selben Phase wie der 28. Februar.

Ganze Monate werden weiterhin im alten Format gespeichert. Abweichende Tage stehen als `fd` (erster Tag) und `td` (letzter Tag) daneben, zum Beispiel `{"from":12,"fd":7,"to":2,"td":14}`.

### 2. Kanten und Knöpfe aus dem Teach-Design

Übernommen ist, was sich gut in eine dunkle App übertragen lässt:

- Eine ruhige, gleichmässige Haarlinie um Karten, Knöpfe und Leisten statt der Schimmerkante, die unten heller ist als oben. Die Radien sind etwas kleiner und einheitlich (Karten 18 px, Knöpfe 12 px).
- Knöpfe in drei Stufen wie in den Lektionen: Hauptknopf satt gefüllt und fett, Nebenknopf getönt mit farbiger Schrift, dritte Stufe neutral mit Rand.
- Kleine Beschriftungen als Versal-Zeile in der Bereichsfarbe («DEIN NÄCHSTES TRAINING»), der Status als Pille.
- Gestrichelte Trennlinie vor den Nebenaktionen, Auswahl-Optionen als einzelne Blöcke mit Rand, nummerierte Schritt-Blöcke und Eingabefelder mit Rand und blauem Fokus.

Nicht übernommen sind die Serifenschrift, das Magenta und der helle Papierton, weil das zum Lehrbuch gehört und nicht zu einer Trainings-App. Farben, Schrift, Tab-Bar-Masse und der Tagesbalken oben sind unverändert, der Dunkelmodus bleibt Standard.

In den Einstellungen gibt es den Schalter «Neue Kanten und Knöpfe». Ausgeschaltet sieht der Entwurf aus wie Forma 2.0, so lässt sich direkt vergleichen. Alles dazu steht in `entwurf.css` unter «Teil B».

### 3. Eigene App-Verknüpfungen

Lange auf die App-Leiste drücken: Ganz links erscheint ein Feld mit gestricheltem Rahmen und einem Plus. Ein Tipp daneben oder Escape beendet das Bearbeiten.

1. Auf das Plus tippen.
2. Ein Bild für Dunkel wählen, wer mag auch eines für Hell. Das kann ein Screenshot vom Home-Bildschirm sein, der Ausschnitt wird in der App gewählt (ziehen, Regler oder zwei Finger). Fehlt eine Variante, gilt die andere in beiden Modi.
3. Den Namen des Kurzbefehls eingeben.
4. «Hinzufügen und Kurzbefehl anlegen» speichert die App, kopiert den Namen und öffnet die Kurzbefehle-App mit einem neuen Kurzbefehl (`shortcuts://create-shortcut`). Dort «App öffnen» wählen, umbenennen und den Namen einfügen.

Klappt das automatische Kopieren nicht, bleibt der Dialog offen und weist auf das Kopiersymbol neben dem Namen hin. Ein Tipp darauf kopiert auf dem zweiten Weg und öffnet dann Kurzbefehle.

Im Bearbeiten öffnet ein Tipp auf eine App ihren Dialog: eigene Apps lassen sich umbenennen, neu bebildern oder entfernen. Bei den festen sechs Apps bleibt der Name, es lassen sich aber eigene Bilder für Dunkel und Hell hinterlegen. Ohne langes Drücken geht es über Einstellungen, «App-Verknüpfung hinzufügen». Mehr als sechs Apps lassen sich in der Leiste seitlich wischen.

## Entwurf 2 (3. Dezember 2026, abends)

Nach der ersten Runde kamen sechs Änderungen dazu:

- **Plus-Feld ausblenden:** Nochmals lange auf die Leiste drücken beendet das Bearbeiten, das Plus-Feld verschwindet wieder. Ein Tipp daneben und Escape gehen weiterhin.
- **Regler ziehen:** Woche, Monat und Jahr im Fortschritt haben jetzt eine Pille, die beim Wechsel gleitet und sich wie in der Tab-Bar mit dem Finger ziehen lässt. Loslassen rastet auf dem nächsten Feld ein. Dasselbe gilt für die gleich gebauten Regler im Kalender (Monat, Woche) und in der Zeitraum-Wahl.
- **Schärfere Symbole:** Die Trainingssymbole lagen als Bilder mit 100 × 100 Punkten vor, auf dem iPhone werden sie in der Heute-Kachel aber mit rund 160 Punkten gezeichnet, daher die weiche Kante. Jetzt sind es dieselben Formen als Vektorpfad, also in jeder Grösse scharf. Das gilt für alle zwölf Symbole der App, auch für Schwimmen. Neu gezeichnet wurde nichts, die vorhandenen Formen wurden nur nachgezogen (`ICONS` in `media.js`).
- **Symbol in der Kachel links:** Das Sportsymbol steht links vom Trainingsnamen und ist kein Knopf mehr. Die Übungs-Notizen dahinter sind damit nicht mehr erreichbar. Bereits erfasste Einträge bleiben im Speicher und in der Sicherung, gelöscht wurde nichts.
- **Personen-Symbol statt Zahnrad:** Der Knopf oben rechts zeigt eine Person im Kreis als graue Strichzeichnung, im selben Grau wie das frühere Zahnrad und mittig. Er öffnet weiterhin die Einstellungen.
- **Profilbild:** Zuoberst in den Einstellungen lässt sich ein Profilbild hinzufügen, zuschneiden (Kreis), ändern und entfernen. Ist eines gesetzt, zeigt der Knopf oben rechts das Foto, sonst bleibt das graue Symbol. Das Bild liegt unter `forma_v21e_profile` und ist in der Sicherung enthalten.

Zu den Statistiken ist noch nichts eingebaut, dort stehen erst Vorschläge im Raum.

Geprüft mit 21 Tests und im Browser: langes Drücken an und wieder aus, Ziehen und Tippen an allen drei Reglern, Profilbild hinzufügen, entfernen und aus der Sicherung zurückholen, hell und dunkel ohne Browserfehler. Die Versionsmarke steht auf `e2`, der Cache heisst `forma-entwurf-app-2`.

## Entwurf 3 (4. Dezember 2026)

Nach drei Mockup-Runden ist die neue Gestaltung eingebaut. Alles dazu steht in `entwurf3.css` und `entwurf3.js`, die nach den bisherigen Dateien laden. Das Datenmodell ist unverändert, eine Sicherung aus Entwurf 2 passt weiterhin.

- **Kopf:** Titel und Profilknopf sitzen rund 12 Punkte höher, darunter liegt eine kaum sichtbare Haarlinie.
- **Leiste unten:** Apps und Tabs liegen auf einer gemeinsamen Glasfläche. Am Ende sitzt die Handlung der Ansicht als eigener Kreis: «Neu» auf Heute und in der Woche, die Uhr für «Zeitraum» im Fortschritt. Passt eine App zum offenen Training von heute (NTC bei Kraft, HIIT, Pilates und Yoga), trägt sie einen Ring in der Bereichsfarbe. Langes Drücken für das Plus-Feld geht wie bisher.
- **Heute:** Eine Trainingskachel mit Farbfläche, grossem Namen und weissem Hauptknopf. Die Zeile oben nennt Phase und Woche der Periode («Phase 1 · Kraft · Woche 1 von 13») und öffnet den Plan. Die Zeile «2 von 6 diese Woche» führt zum Fortschritt, ein Tipp auf den Namen öffnet den Tag mit «Training ändern» und «Verschieben». Weitere Trainings von heute stehen als Zeile unter der Kachel, darunter die nächsten zwei Tage. Der Tagesbalken ist unverändert, also mit dem grünen Haken an erledigten Tagen.
- **Woche:** Ein Zeitstrahl mit einem Knoten je Training. Heute ist dieselbe Zeile, nur grösser und mit einer Karte hinterlegt. Ein vergangener Wahltag ohne Wahl heisst «Kein Training», hat einen gefüllten Punkt und zählt im Wochenstand nicht mit. Die Zeile «KW 49 · 30. Nov. bis 6. Dez.» öffnet den Kalender. Verschieben per Halten und Ziehen geht weiterhin: eine Sekunde halten, dann ziehen.
- **Hinzufügen:** Ein Blatt von unten in zwei Schritten. In der Woche kommt zuerst der Tag (derselbe Tagesbalken wie auf Heute), dann das Training, der Pfeil führt zurück. Auf Heute beginnt es direkt beim Training. Ein Training an einem vergangenen Tag gilt als Nachtrag und ist sofort erledigt.
- **Fortschritt:** Eine Kachel, die für Woche, Monat und Jahr und in beiden Ansichten gleich hoch ist. Der Knopf oben rechts wechselt zwischen «Tage» und «KW». «Tage» zeigt die Woche als sieben Spalten, den Monat als Kalender und das Jahr als zwölf kleine Monate. «KW» zeigt Säulen je Kalenderwoche, ohne Soll-Marken. Der Vergleich zum Zeitraum davor steht als Satz und lässt sich in den Einstellungen unter «Fortschritt» ausschalten. Solange das Training von heute offen ist, führt ein Knopf darunter direkt dorthin. Die Trainingsbereiche stehen weiter unten.

Die Farbregel dahinter: Weiss ist die Handlung (im hellen Modus das dunkle Gegenstück), Farbe gehört nur den Trainingsbereichen. Darum sind die Hauptknöpfe in den Trainings-Dialogen jetzt ebenfalls weiss.

Nicht mehr sichtbar sind die Zeile «Wochenfortschritt» mit «Details», die Phasenzeile, die Erinnerung «Wahltag noch offen» samt Zähler am Tab und der Tagesbalken in der Woche. Ihre Aufgaben haben die Kachel, die Kalenderzeile und der Zustand «Kein Training» übernommen. Einstellungen, Kalender, Zeitraum-Wahl und Bibliothek sind nicht umgestaltet.

Geprüft mit 24 Tests, davon drei neue für die Woche der Periode, den Wochenstand und das Zählen erledigter Trainings. Im Browser bei 390 × 844, 375 × 667 und 320 × 568, hell und dunkel, ohne Browserfehler und ohne Querscrollen: Abschliessen, Auslassen, Zurücknehmen, Hinzufügen auf beiden Wegen, Nachtrag, Verschieben per Ziehen samt Rückgängig, Kalender, Zeitraum und der Schalter für den Vergleich. Die Kachel im Fortschritt ist in allen sechs Zuständen gleich hoch gemessen. Die Versionsmarke steht auf `e3`, der Cache heisst `forma-entwurf-app-3`. Ein Bild dazu liegt als `Forma-2.1-Entwurf_Vorschau-3.png` im Ordner. Der Stand von Entwurf 2 liegt als Kopie unter `Forma-Archiv/Snapshots/Forma-2.1-Entwurf-2_2026-12-03/`, damit sich alt und neu nebeneinander öffnen lassen.

## Entwurf 4 (5. Dezember 2026)

Fünf Änderungen nach JBs Rückmeldung vom 5. Dezember. Sie stehen in `entwurf3.css`, `entwurf3.js` und `model.js`, neue Dateien gibt es keine.

- **Jahresansicht:** Die zwölf kleinen Monate liefen auf breiteren Bildschirmen (ab etwa 440 Punkten Breite) unten in die Legende. Die Felder richten sich jetzt nach der Höhe der Kachel statt nach ihrer Breite. Auf breiten Bildschirmen wächst der Abstand zwischen den Monaten, nicht mehr das Feld.
- **Rand unten:** Der Inhalt verschwindet beim Scrollen erst an der Kante der Leiste und folgt dabei ihren runden Ecken. Vorher endete er 12 Punkte darüber an einer geraden Linie. Am Ende des Scrollens bleiben 20 Punkte Luft zwischen dem letzten Inhalt und der Leiste.
- **Titel:** Sobald eine Ansicht gescrollt ist, wird der Titel kleiner (zwei Drittel der Grösse) und rückt in die Mitte. Er steht auf derselben Grundlinie wie vorher, die Höhe des Kopfs ändert sich nicht. Zurück am Anfang wird er wieder gross und linksbündig.
- **Zurücknehmen:** In der Karte von heute in der Woche steht neben jedem bewerteten Training ein runder Knopf mit Pfeil, der die Bewertung zurücknimmt. Der breite Knopf «Bewertung zurücknehmen» unter dem ersten Training entfällt dort. Auf Heute haben die weiteren Trainings denselben Knopf, der Zustand (Haken oder Kreuz) steht dafür links im Kreis. Die grosse Kachel auf Heute behält ihren breiten Knopf.
- **Trainingsbereiche:** Die Kachel folgt jetzt Woche, Monat und Jahr und nennt oben rechts den Zeitraum. Sie zeigt je Bereich, wie viele Einheiten im Zeitraum anstehen und wie viele davon erledigt sind. Im laufenden Monat oder Jahr zeigt ein Strich auf dem Balken, was bis heute fällig war, darunter steht «Im Plan», «2 im Rückstand» oder «1 voraus».

So wird das Soll gezählt (`FormaModel.areaPlan`): Bis zum Sonntag der laufenden Woche gelten die Einträge der App, also das, was die Woche verlangt hat. Für die Tage danach gilt die Vorlage des Plans, je Tag mit der Phase, die an seinem Datum gilt. Vergangene Tage ohne Eintrag zählen nicht, weil die App dort nichts verlangt hat. Ein Wahltag gehört erst zu einem Bereich, wenn er bewertet ist, die offenen Wahltage nennt die Zeile unter den Balken. Zusatztrainings zählen wie bisher als erledigt und erhöhen das Soll nicht. Fällig bis heute ist alles Geplante vor heute, das Training von heute erst, wenn es erledigt ist.

Geprüft mit 26 Tests (zwei neue für das Soll je Bereich) und im Browser bei 320 bis 1280 Punkten Breite, hell und dunkel, ohne Browserfehler: Jahresraster ohne Überlauf, Titel mittig und auf gleicher Grundlinie, Abstand zur Leiste am Ende des Scrollens, Zurücknehmen samt Rückgängig, Verschieben per Ziehen und die bisherigen Abläufe aus Entwurf 3. Die Versionsmarke steht auf `e4`, der Cache heisst `forma-entwurf-app-4`. Ein Bild dazu liegt als `Forma-2.1-Entwurf_Vorschau-4.png` im Ordner, der Stand von Entwurf 3 als Kopie unter `Forma-Archiv/Snapshots/Forma-2.1-Entwurf-3_2026-12-04/`.

## Entwurf 5 (5. Dezember 2026, abends)

Drei Änderungen. Sie stehen in `entwurf.js`, `entwurf3.js` und `entwurf3.css`.

- **Woche:** Ein vergangener Wahltag ohne Wahl trägt denselben leeren Punkt mit grauem Rand wie jedes nicht abgeschlossene Training. Der weiss gefüllte Punkt aus Entwurf 3 ist weg, der Text «Kein Training» bleibt.
- **Apps entfernen:** Im Bearbeiten-Modus der Leiste (lange drücken) trägt jede App oben links ein rotes Minus. Ein Tipp darauf nimmt die App aus der Leiste, die Meldung dazu bietet «Rückgängig». Eine der sechs festen Apps wird nur ausgeblendet und steht danach im Blatt «App hinzufügen» zuoberst unter «Entfernte Apps». Eine eigene App verschwindet samt ihren Bildern. Ist die Leiste leer, bleibt das Plus-Feld stehen. Welche festen Apps ausgeblendet sind, steht in den Einstellungen der App (`prefs.hiddenApps`) und damit auch in der Sicherung.
- **Hinweise:** Kurze Meldungen erklären Gesten, antippbare Zeilen und Knöpfe, die nur ein Symbol tragen. Jede erscheint höchstens dreimal, gezählt je Hinweis. Beim Öffnen einer Ansicht kommt höchstens eine, der Reihe nach. Eine Meldung mit «Rückgängig» wird nicht überdeckt, und solange ein Blatt offen ist, kommt nichts. In den Einstellungen setzt «Hinweise wieder zeigen» die Zähler zurück. Die Zähler liegen unter `forma_v21e_hints` und sind nicht Teil der Sicherung.

| Wo | Hinweis |
|---|---|
| Heute | Lange auf eine App drücken: So fügst du Apps hinzu, änderst oder entfernst sie. |
| Heute | Ein Tipp auf den Namen des Trainings öffnet den Tag. Dort änderst oder verschiebst du es. |
| Heute | Das Kreuz neben dem Hauptknopf lässt das Training aus. |
| Heute | Die Zeile mit der Phase oben in der Kachel öffnet deinen Plan. |
| Heute | Das Personen-Symbol oben rechts öffnet die Einstellungen. |
| Heute | Das Plus unten rechts fügt heute ein weiteres Training hinzu. |
| Woche | Ein Training eine Sekunde halten und ziehen: So legst du es auf einen anderen Tag. |
| Woche | Die Zeile mit der Kalenderwoche öffnet den Kalender. |
| Woche | Der Pfeil neben einem Training nimmt die Bewertung zurück. |
| Woche | Das Plus unten rechts fügt ein Training hinzu. Zuerst wählst du den Tag. |
| Fortschritt | Die Uhr unten rechts wählt einen anderen Zeitraum, auch mehrere zusammen. |
| Fortschritt | Der Knopf «KW 49» in der Kachel wechselt zu Säulen je Kalenderwoche, «Tage» führt zurück. |
| Fortschritt | Woche, Monat und Jahr wechselst du auch durch Ziehen, genauso die Tabs unten. |
| App-Leiste, beim Bearbeiten | Minus entfernt eine App, Plus fügt eine hinzu, ein Tipp auf eine App ändert sie. Nochmals lange drücken beendet. |

Geprüft mit 27 Tests (einer neu: die Sicherung behält die ausgeblendeten Apps) und im Browser bei 390 × 844 dunkel und 320 × 568 hell, ohne Browserfehler: Minus an jeder App, Entfernen samt Rückgängig, Zurückholen über das Plus-Feld, leere Leiste, Stand nach dem Neuladen, jeder Hinweis höchstens dreimal, dazu die bisherigen Abläufe. Die Versionsmarke steht auf `e5`, der Cache heisst `forma-entwurf-app-5`. Ein Bild dazu liegt als `Forma-2.1-Entwurf_Vorschau-5.png` im Ordner, der Stand von Entwurf 4 als Kopie unter `Forma-Archiv/Snapshots/Forma-2.1-Entwurf-4_2026-12-05/`.

## Entwurf 6 (6. Dezember 2026)

Die Kachel auf Heute ist nach Vorschlag B aus der vierten Mockup-Runde umgebaut («Wasserzeichen»). Die Änderungen stehen in `entwurf3.js` und `entwurf3.css`.

- **Wasserzeichen:** Das Sportsymbol steht gross und blass in der Bereichsfarbe hinter dem Text, rechts leicht angeschnitten. Der kleine Kreis mit dem Symbol oben rechts entfällt. Am Wahltag steht dort ein Fragezeichen, am Ruhetag die Dehnfigur in Grau.
- **Erledigt:** Aus der Figur wird ein grosser Haken in der Bereichsfarbe. Bei «ausgelassen» bleibt die Figur stehen und die Kachel wird neutral.
- **Strich-Zeile weg:** «2 von 6 diese Woche» steht nicht mehr in der Kachel. Den Stand der Woche zeigen die Haken im Tagesbalken und der Tab Woche.
- **Zurücknehmen:** Statt des breiten Knopfs steht rechts neben dem Satz der runde Pfeil wie in der Woche. Bei «ausgelassen» steht daneben der runde Haken für «Als erledigt markieren». Der Name bleibt darüber frei.
- **Hinweis:** Neu ist «Der Pfeil in der Kachel nimmt die Bewertung zurück.», wie alle höchstens dreimal.

Grösse, Lage und Stärke von Figur und Haken sind Variablen an `.hero` (`--wm-size`, `--wm-x`, `--wm-y`, `--wm-tone`, `--wm-check`, `--wm-stroke`). Auf schmalen oder niedrigen Bildschirmen wird die Figur kleiner. Rand, Schattierung, Figur und Haken sind noch nicht endgültig: 100 Abwandlungen dazu stehen in `Forma_Design-Ideen-5_2026-12-06.html`.

Geprüft mit 27 Tests und im Browser in allen Zuständen (offen, erledigt, ausgelassen, Wahltag, Ruhetag, langer Name, mehrere Trainings) bei 390 × 844 dunkel und hell sowie 320 × 568, 375 × 667 und 430 × 932, ohne Browserfehler. Die Versionsmarke steht auf `e6`, der Cache heisst `forma-entwurf-app-6`. Ein Bild dazu liegt als `Forma-2.1-Entwurf_Vorschau-6.png` im Ordner, der Stand von Entwurf 5 als Kopie unter `Forma-Archiv/Snapshots/Forma-2.1-Entwurf-5_2026-12-05/`.

## Entwurf 7 (6. Dezember 2026, mittags)

Die App hat drei Stile, wählbar in den Einstellungen unter «Darstellung» in der Zeile «Stil». Die Wahl steht in `prefs.style` und damit auch in der Sicherung. Die Regeln stehen in `entwurf3.css`, Abschnitt 7, das wenige JavaScript dazu in `entwurf3.js`.

- **Fein (Standard):** Die Kachel auf Heute hat eine Linie in der Bereichsfarbe, die nach unten ausläuft (U8 aus Runde 5), erledigt steht ein Doppelhaken (H20). Der Rest der App bleibt, wie er war: Haarlinien, Verlauf, Leiste aus Glas.
- **Grafisch:** Die Kombination K4 aus Runde 5, auf die ganze App übertragen. Vier Regeln:
  1. Flächen sind flach und haben keine Haarlinie. Getrennt wird über den Ton der Fläche.
  2. Farbe steht dunkel und satt statt als Verlauf, in der Kachel auf Heute und in der Karte von heute in der Woche. Im hellen Modus ist es ein heller Ton derselben Farbe.
  3. Die grosse Figur ist nur ein Umriss.
  4. Striche sind eckig: Haken, Kreuz, Plus und Pfeile ohne runde Kappen. Säulen, Balken und Felder im Fortschritt haben harte Kanten.

- **Mix:** Der grafische Stil, aber mit der auslaufenden Linie (U8) und dem Doppelhaken (H20) aus «Fein». Gedacht für den Fall, dass JB mit «noch eine mit U8 und H20» die grafische Fassung meinte. Technisch ist es `data-style=grafisch` plus `data-mix` am `html`.

Im grafischen Stil nicht angefasst sind die Ecken der Karten, die weissen Knöpfe, die Haarlinie unter dem Titel, Blätter und Dialoge sowie die Symbole der Apps in der Leiste. Die Leiste selbst ist dort eine flache Fläche ohne Glas und ohne Trennlinie.

Der Umriss entsteht mit einem SVG-Filter (`#formaOutline`). Kann ein Browser ihn nicht, bleibt die Figur gefüllt. Auf dem iPhone ist das noch nicht geprüft.

Geprüft mit 27 Tests und im Browser in allen drei Stilen, dunkel und hell: Heute in allen Zuständen, Woche, Fortschritt in allen Ansichten, Umschalten in den Einstellungen und der Stand nach dem Neuladen, bei 390 × 844 und 320 × 568, ohne Browserfehler. Die Versionsmarke steht auf `e7`, der Cache heisst `forma-entwurf-app-7`. Ein Bild dazu liegt als `Forma-2.1-Entwurf_Vorschau-7.png` im Ordner, der Vergleich der Stile als `Forma_Design-Ideen-6_2026-12-06.html`, der Stand von Entwurf 6 als Kopie unter `Forma-Archiv/Snapshots/Forma-2.1-Entwurf-6_2026-12-06/`.

## Entwurf 8 (6. Dezember 2026, nachmittags)

JB wollte die ganze App im grafischen Design sehen. In Entwurf 7 hatte «Grafisch» ausserhalb der Kachel zu wenig verändert. Jetzt zieht sich der Stil durch alle Ansichten. Die Regeln stehen in `entwurf3.css`, Abschnitt 8.

- **Farbfelder.** Erledigt ist ein gefülltes Feld in der Bereichsfarbe, offen ist neutral, verpasst ist leer. Das gilt für die Zeilen der Woche, die weiteren Trainings auf Heute und die Trainingsbereiche im Fortschritt.
- **Keine Haarlinien.** `--rule` und `--rule-soft` sind im grafischen Stil durchsichtig, auch in Blättern und Dialogen. Was vorher nur einen Rand hatte (Eingabefelder, Auswahl, der runde Knopf zum Auslassen), hat dafür eine Fläche. Die Linie der Woche und die Linie unter dem Titel entfallen.
- **Aktiv ist eine volle Fläche**, so wie der Tag im Tagesbalken: der Reiter in der Leiste, der Regler im Fortschritt, die Wahl des Stils, eingeschaltete Schalter.
- **Eckige Striche** gelten jetzt überall, auch in Blättern und Dialogen.
- Der Tagesbalken bleibt in der Form, wie er ist.

Ohne eigene Wahl startet der Entwurf jetzt im grafischen Stil. «Fein» sieht aus wie vorher (im Bildvergleich gleich), «Mix» ist Grafisch mit U8 und H20.

Geprüft mit 27 Tests und im Browser: alle Ansichten und Zustände dunkel und hell, das Blatt Einstellungen, der Dialog eines Tages, das Hinzufügen und das Ziehen in der Woche, bei 320, 390 und 430 Punkten Breite, ohne Browserfehler. Nicht geprüft ist das iPhone, dort vor allem der Umriss der Figur. Die Versionsmarke steht auf `e8`, der Cache heisst `forma-entwurf-app-8`. Ein Bild dazu liegt als `Forma-2.1-Entwurf_Vorschau-8.png` im Ordner, alle Ansichten als `Forma_Design-Ideen-7_2026-12-06.html`, der Stand von Entwurf 7 als Kopie unter `Forma-Archiv/Snapshots/Forma-2.1-Entwurf-7_2026-12-06/`.

## Entwurf 9 (6. Dezember 2026, nachmittags)

JB fragte, wie es aussieht, wenn nur die grafischen Figuren übernommen werden und die Farben im Hintergrund bleiben, wie sie waren. Dafür gibt es den vierten Stil «Umriss»: alles wie in «Fein» (Verlauf in der Kachel, Haarlinien, Leiste aus Glas, runde Striche, Doppelhaken), nur die grosse Figur in der Kachel auf Heute ist ein Umriss. Das gilt auch für das Fragezeichen am Wahltag und die Figur am Ruhetag. Technisch ist es `data-style=fein` plus `data-figur=umriss` am `html`, die Regeln stehen in `entwurf3.css`, Abschnitt 9.

Die Wahl des Stils hat jetzt vier Knöpfe und steht darum unter dem Wort «Stil» auf einer eigenen Zeile. Ohne eigene Wahl startet der Entwurf in «Umriss». «Fein», «Grafisch» und «Mix» sehen aus wie in Entwurf 8 (im Bildvergleich gleich).

Geprüft mit 27 Tests und im Browser: «Umriss» in allen Zuständen der Kachel, dunkel und hell, das Umschalten zwischen den vier Stilen bei 390 und 320 Punkten Breite und der Stand nach dem Neuladen, ohne Browserfehler. Nicht geprüft ist das iPhone. Die Versionsmarke steht auf `e9`, der Cache heisst `forma-entwurf-app-9`. Ein Bild dazu liegt als `Forma-2.1-Entwurf_Vorschau-9.png` im Ordner, der Stand von Entwurf 8 als Kopie unter `Forma-Archiv/Snapshots/Forma-2.1-Entwurf-8_2026-12-06/`. Die Seite `Forma_Design-Ideen-7_2026-12-06.html` hat dazu einen Nachtrag am Anfang.

## Entwurf 10 (6. Dezember 2026, nachmittags)

JB hat entschieden: Der Entwurf hat zwei Stile, wählbar in den Einstellungen in der Zeile «Stil».

- **Modern:** die App ohne grafische Figur. Die grosse Figur in der Kachel auf Heute ist eine blasse Fläche. Das ist der bisherige Stil «Fein».
- **Grafisch:** dieselbe App, nur ist die grosse Figur ein Umriss in der Bereichsfarbe, auch das Fragezeichen am Wahltag und die Figur am Ruhetag. Das ist der bisherige Stil «Umriss».

Beide haben den Verlauf in der Kachel, die Linie, die nach unten ausläuft (U8), den Doppelhaken (H20), die Haarlinien und die Leiste aus Glas. Die Regeln stehen in `entwurf3.css`, Abschnitt 7. Am `html` steht `data-style=modern` oder `data-style=grafisch`.

Entfernt sind die Fassung mit Farbfeldern in allen Ansichten (der Stil «Grafisch» aus Entwurf 8) und «Mix», samt ihrem CSS. Beide liegen in den Kopien von Entwurf 8 und 9 im Archiv. Gespeicherte Werte aus den Entwürfen 7 bis 9 werden übersetzt: «fein» wird «modern», alles andere «grafisch». Ohne eigene Wahl gilt «Grafisch».

Geprüft mit 27 Tests und im Browser: Im Bildvergleich ist «Modern» gleich wie «Fein» und «Grafisch» gleich wie «Umriss» aus Entwurf 9. Dazu das Umschalten bei 390 und 320 Punkten Breite, der Stand nach dem Neuladen, die Übersetzung der alten Werte und die bisherigen Abläufe, ohne Browserfehler. Nicht geprüft ist das iPhone, dort vor allem der Umriss. Die Versionsmarke steht auf `e10`, der Cache heisst `forma-entwurf-app-10`. Ein Bild dazu liegt als `Forma-2.1-Entwurf_Vorschau-10.png` im Ordner, der Stand von Entwurf 9 als Kopie unter `Forma-Archiv/Snapshots/Forma-2.1-Entwurf-9_2026-12-06/`.

## Entwurf 11 (6. Dezember 2026, nachmittags)

- **Figuren am Rand:** Die breite Figur von HIIT und Pilates stand so weit rechts, dass der Kopf an der Kachel abgeschnitten war. Sie rückt jetzt nach innen, bei Kraft ebenso (dort war die rechte Scheibe der Hantel angeschnitten). `entwurf3.js` setzt dafür `data-fig` an die Figur, das CSS verschiebt sie über `--wm-shift`, abhängig von der Grösse der Figur.
- **Titel oben:** Der Titel sprang beim Scrollen an einer Schwelle von 4 Pixeln um. Jetzt wandert er über die ersten 64 Pixel mit dem Scrollweg in die Mitte und wird dabei kleiner (`--tp` von 0 bis 1 aus `syncTitleScroll`). Eine Transition von 0,42 Sekunden glättet Sprünge, etwa vom Mausrad oder beim Wechsel der Ansicht.
- **Noch nicht eingebaut:** eigene Figuren für Pilates und Ruhetag. Je sechs Entwürfe stehen in `Forma_Design-Ideen-8_2026-12-06.html`, JB wählt je eine Nummer.

Geprüft mit 27 Tests und im Browser: alle sieben Trainings, Ruhetag und Wahltag in der Kachel bei 390 und 320 Punkten Breite, der Weg des Titels in Schritten des Scrollwegs und nach einem Sprung, dazu die bisherigen Abläufe, ohne Browserfehler. Nicht geprüft ist das iPhone. Die Versionsmarke steht auf `e11`, der Cache heisst `forma-entwurf-app-11`. Ein Bild dazu liegt als `Forma-2.1-Entwurf_Vorschau-11.png` im Ordner, der Stand von Entwurf 10 als Kopie unter `Forma-Archiv/Snapshots/Forma-2.1-Entwurf-10_2026-12-06/`.

## Entwurf 12 (6. Dezember 2026, nachmittags)

JB hat die Figuren gewählt: für Pilates die Vorbeuge im Sitzen (P5 aus Runde 8), für den Ruhetag den Schneidersitz (R2). Beide sind eingebaut.

- Die zwei Figuren sind selbst gezeichnet, im Raster 800 × 800 der bestehenden Symbole, und vor dem Einbau ausgearbeitet: Die Stärke der Glieder und die Grösse des Kopfs passen zu den anderen Figuren, der Rücken der Pilates-Figur ist rund, die gekreuzten Beine im Schneidersitz sind eine geschlossene Fläche. Sie stehen in `media.js` als `ICONS['figure.pilates']` und `ICONS['figure.rest']`.
- Pilates zeigt die neue Figur überall, wo das Training vorkommt (Kachel, Woche, Fortschritt, Auswahl beim Hinzufügen, Wochenplan), weil `TR.pilates.icon` in `core.js` darauf zeigt. HIIT behält die Figur im Stütz.
- Der Ruhetag zeigt die neue Figur in der Kachel auf Heute (`entwurf3.js`) und in der Auswahl des Wochenplans (`application.js`). Yoga behält die Dehnfigur. Der Wahltag zeigt im Wochenplan weiterhin die Dehnfigur in Orange.
- In der Kachel rücken beide Figuren nur wenig nach innen (`--wm-shift` 8 Prozent der Grösse), HIIT bleibt bei 15 Prozent.

Geprüft mit 27 Tests und im Browser: beide Figuren in der Kachel in beiden Stilen, dunkel und hell, bei 390 und 320 Punkten Breite, dazu Woche, Fortschritt, die Auswahl beim Hinzufügen und der Wochenplan, ohne Browserfehler. Nicht geprüft ist das iPhone. Die Versionsmarke steht auf `e12`, der Cache heisst `forma-entwurf-app-12`. Ein Bild dazu liegt als `Forma-2.1-Entwurf_Vorschau-12.png` im Ordner, der Stand von Entwurf 11 als Kopie unter `Forma-Archiv/Snapshots/Forma-2.1-Entwurf-11_2026-12-06/`.

## Entwurf 13 (6. Dezember 2026, nachmittags)

Korrektur zu Entwurf 12. Dort waren die zwei gewählten Figuren vor dem Einbau noch verändert worden (schlankere Glieder, kleinerer Kopf, runder Rücken bei Pilates, geschlossene Fläche bei den gekreuzten Beinen). JB wollte genau die Figuren aus dem Mockup Runde 8. Jetzt stehen in `media.js` unter `ICONS['figure.pilates']` und `ICONS['figure.rest']` unverändert die Entwürfe P5 und R2. Sonst ist alles wie in Entwurf 12.

Geprüft mit 27 Tests und im Browser: Im Bildvergleich sind die Figuren in der Kachel gleich wie im Mockup (Pilates und Ruhetag, in beiden Stilen). Dazu Woche, Fortschritt, die Auswahl beim Hinzufügen und der Wochenplan, ohne Browserfehler. Nicht geprüft ist das iPhone. Die Versionsmarke steht auf `e13`, der Cache heisst `forma-entwurf-app-13`. Ein Bild dazu liegt als `Forma-2.1-Entwurf_Vorschau-13.png` im Ordner, der Stand von Entwurf 12 als Kopie unter `Forma-Archiv/Snapshots/Forma-2.1-Entwurf-12_2026-12-06/`.

## Symbole hell und dunkel

Die sechs eingebauten Symbole sind dieselben wie in Forma 2.0, hier wurde nichts ersetzt und nichts nachgezeichnet. Die echten Varianten liefert das iPhone selbst: Home-Bildschirm einmal im hellen und einmal im dunklen Modus fotografieren, dann in der Leiste lange drücken, die App antippen und die Screenshots bei «Hell» und «Dunkel» einsetzen. So sind sie eins zu eins das Original.

## Daten und Sicherung

- Eigene Speicher-Schlüssel `forma_v21e_*`, eigener Cache `forma-entwurf-app-13`. Forma 2.0 (`forma_v2_*`) wird nie beschrieben.
- Läuft der Entwurf im selben Browser unter derselben Adresse wie Forma 2.0, kopiert er beim ersten Start einmal den Stand von dort als Startpunkt. Danach laufen beide getrennt. Unter `127.0.0.1:8767` startet er leer, weil ein anderer Port als andere Adresse gilt; über «Forma-Sicherung einlesen» kommt der echte Stand trotzdem hinein.
- Die Sicherung heisst `Forma-Entwurf-Backup.json` und der Kurzbefehl `Forma Entwurf Backup`, damit die echte Sicherung nicht überschrieben wird. Eigene App-Verknüpfungen samt Bildern sind in der Sicherung enthalten.
- Forma 2.0 kann eine Sicherung aus dem Entwurf einlesen, rechnet die Perioden dort aber wieder in ganzen Monaten.

## Geprüft

- `node qa/model.test.cjs` und `node qa/lifecycle.test.cjs`: 21 Tests, davon 7 neue für Tagesgrenzen, Jahreswechsel, 29. Februar, Lücken und Doppelbelegung, das Mitziehen der Nachbarn, die Wochenvorlage beim Phasenwechsel und die Sicherung mit eigenen Apps.
- Im Browser bei 390 × 844, 375 × 667 und 320 × 568, hell und dunkel: keine Browserfehler, kein Querscrollen, alle Tipp-Ziele mindestens 44 px, alle Eingabefelder 16 px. Tab-Bar 59.5 px hoch und 19.75 px über der Unterkante, auf den Pixel wie in Forma 2.0.
- Mit ausgeschaltetem Schalter war Heute in Entwurf 1 bis auf einen Bildpunkt deckungsgleich mit Forma 2.0. Seit Entwurf 2 weichen Kachel und Knopf oben rechts bewusst ab.
- Der ganze Ablauf mit Plus-Feld, Bildwahl, Ausschnitt, Name, Kopieren und Aufruf der Kurzbefehle-Adresse lief im Browser durch, ebenso Umbenennen, Entfernen, eigene Bilder für eine feste App und das Zurückspielen aus der Sicherung.

## Noch nicht geprüft

Auf einem echten iPhone lief der Entwurf noch nicht. Offen sind dort vor allem drei Dinge: ob das lange Drücken sauber auslöst, ohne dass iOS die Link-Vorschau zeigt, ob das Kopieren im installierten Zustand ohne Rückfrage geht, und ob sich die Kurzbefehle-App mit dem neuen Kurzbefehl öffnet. Die Adresse dafür stammt aus der Apple-Anleitung zu Kurzbefehlen.
