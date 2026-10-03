# Forma 2.0

Die eigenständige, funktionsfähige Forma-Web-App in der gewählten Gestaltung. Stand: 30. September 2026, Build 16. Dieser Ordner ist die aktuelle Version und damit der Stand, der auf Git gehört. Alles Ältere liegt daneben im Ordner `Forma-Archiv`, unverändert und nur zum Nachschauen.

## Öffnen

Build 16 übernimmt Design 1 für Tagesdetails und Trainingsauswahl: ohne Übungen-Zeile und rechte Mini-Pfeile, Abschlussmeldung neben dem Trainingsnamen, abgerundete Auswahllisten mit Häkchen für Trainingstag und Anordnung. Nach Abschliessen/Auslassen bleibt der Tagesdialog offen; die Bewertung lässt sich direkt zurücknehmen.

Build 15: NTC steht vor Journal. Die zusätzliche kleine Kopfzeile entfällt in allen Hauptansichten; X-Knöpfe erhalten die volle Schimmerkante. Schwimmen verwendet die zugeschnittene Originalvorlage als Symbolmaske.

Die drei neuen, anklickbaren Dialogentwürfe öffnen sich unter `entwuerfe/trainingsaktionen.html`. Sie lassen sich in Hell und Dunkel ansehen und ändern keine echten Trainingsdaten.

`index.html` ist die App. Die Gestaltungsvorschau `designs.html` gehört nicht mehr zur aktuellen Version, sie liegt samt ihren Dateien unter `Forma-Archiv/Galerie/` und arbeitet dort weiterhin nur mit Beispieldaten im Arbeitsspeicher.

Im Ordner Forma-2.0 starten:

```powershell
python -m http.server 8766 --bind 127.0.0.1
```

Anschliessend http://127.0.0.1:8766/index.html?v=16 öffnen. Die Adresse funktioniert auf diesem Computer. Eine Veröffentlichung oder Installation auf dem iPhone wurde nicht vorgenommen.

## Enthalten

- Heute: Wochentage, Wochenfortschritt mit Details-Pfeil, grössere Trainingskarte, Phase und darunter aufschiebbare Wahltag-Erinnerung ohne Trennstrich.
- Woche: sieben Trainingszeilen ohne Tageszähler oder grüne Fortschrittsstriche.
- Fortschritt: erledigte Trainings, Zeitverlauf und kompakte Bereichsbalken für Cardio, Kraft und Beweglichkeit. Erklärungstexte sowie die Zusatzwerte Noch geplant und Ausgelassen entfallen. Keine Aktivitätsringe.
- Trainings abschliessen, auslassen, ändern, hinzufügen, verschieben und rückgängig machen; mehrere Trainings und Ruhetage.
- Originales Zahnrad für Einstellungen, Planvorlagen, Phasenmonate, Wahltag-Auswahl und Hell-/Dunkelmodus.
- Kalender mit Historie, Übungsbibliothek und eigene Einträge, Sicherungen einlesen sowie Teilen/Download.
- Originale Tabbar-Geometrie: 59,5 px hoch, 19,75 px Abstand unten, 292 px breit mit Begrenzung auf kleinen Displays; separater Kontextbutton. Der Schimmer liegt auf den Bedienelementen und seit Build 12 wieder auf allen Kacheln.
- GOWOD, Journal, NTC, Health, Fitness und Bevel dauerhaft über der Navigation, in genau dieser Reihenfolge. Alle sechs Ziele sind mit einem Tipp erreichbar.

## Bestehende Daten übernehmen

In der ursprünglichen Forma-App eine JSON-Sicherung erstellen. In Forma 2.0 über Einstellungen → Forma-Sicherung einlesen übernehmen. Vor der Übernahme zeigt die App eine Bestätigung; ungültige Sicherungen werden abgefangen.

Forma 2.0 verwendet ausschliesslich eigene Browserspeicher-Schlüssel (`forma_v2_*`). Sie liest oder verändert keine `sportapp_v1_*`-Daten. Speicherung gilt für diesen Browser und diese Web-Adresse. Browserdaten löschen entfernt auch den lokalen App-Stand; Sicherungen erlauben die Wiederherstellung.

Neue Installationen erfassen abgeschlossene Trainings ausdrücklich. Die bisherige automatische Erledigung vergangener fester Trainings lässt sich in den Einstellungen einschalten. Beim Import alter Forma-Sicherungen bleibt dieses ursprüngliche Verhalten aktiviert, sofern die Sicherung keinen anderen Wert festlegt.

Der Export heisst `Forma-2.0-Backup.json`. Der optionale Sicherungskurzbefehl heisst separat `Forma 2.0 Backup`, damit der ursprüngliche Backup-Pfad nicht versehentlich überschrieben wird. Teilen/Dateidownload hängt von den Möglichkeiten des Browsers ab.

## App-Sprünge und Journal

Die ursprünglichen fünf Links bleiben identisch: Kurzbefehle `GOWOD`, `NTC`, `Health`, `Fitness` und `Bevel`. Dazu kommt `shortcuts://run-shortcut?name=Journal`. Seit Build 12 steht Journal an zweiter Stelle, also zwischen GOWOD und NTC, weil es zu den Zielen gehört, die am häufigsten direkt nach dem Öffnen gebraucht werden.

Für Journal auf dem iPhone einen Kurzbefehl namens **Journal** mit der Aktion **App öffnen → Journal** verwenden. Dieses Ziel wurde am 12. September ausdrücklich bestätigt. Der Button verwendet ein eigenes Buch-und-Stift-Symbol. Der Hintergrund des Journal-Symbols ist passend zu den anderen App-Icons schwarz. Das Öffnen der Kurzbefehle wurde auf einem physischen iPhone nicht getestet.

## Apple Health

Die Web-App besitzt noch keine automatische Health-Anbindung. Ein nativer iPhone-Teil mit HealthKit könnte nach Freigabe gespeicherte Trainings lesen und offene Forma-Einheiten zuordnen. Die vorhandene Oberfläche kann dafür weiterverwendet werden. Dafür müssten unter anderem Datum/Sportart, doppelte Aufzeichnungen, mehrere offene Einheiten sowie Rückgängig und spätere Änderungen an Health-Daten berücksichtigt werden. Das ist eine mögliche nächste Erweiterung, kein Bestandteil dieser Version.

## Prüfung

`node qa/model.test.cjs` und `node qa/lifecycle.test.cjs` prüfen Zählung, Monats- und Wochenwechsel, Sicherungsvalidierung, Speicher-Rollback und die tatsächlichen Lebenszyklusfunktionen, zusammen 12 Tests. Die neun Tests der Gestaltungsvorschau sind mit der Galerie gewandert und liegen als `Forma-Archiv/Galerie/qa/data.test.cjs`. Die Test-Sicherung unter `qa/import-fixture.json` enthält ausschliesslich erfundene Daten.

`qa/PRUEFUNG.md` dokumentiert Browserprüfungen und Grenzen. Die Prüfsummen der ursprünglichen 41 Dateien liegen unter `qa/original-checksums.json`; das abschliessende Ergebnis steht in `qa/original-verification.json`.

## Feinschliff vom 12. September

Heute und Fortschritt passen bei normaler Schriftgrösse auf die geprüften iPhone-Ansichten. Bei sehr grosser Schrift und aussergewöhnlich langen Inhalten bleibt Scrollen als barrierefreier Ausweg erhalten. Details verwendet einen mittig ausgerichteten SVG-Pfeil. Die Wochen-Statusbuttons haben eine einzige Kontur. Jetzt wählen hat dieselbe Aktionszeile samt X zum Auslassen wie Training abschliessen. Die Schalter zeigen eine 51 × 31px grosse Spur innerhalb einer 51 × 44px grossen Bedienfläche. In den Einstellungen öffnet die Tagesauswahl acht direkt antippbare Optionen mit Haken bei der aktuellen Auswahl; ein Tipp speichert die Vorlage und führt zurück. Änderungen an der Vorlage gelten weiterhin ab der nächsten Woche.

## Feinschliff vom 12. September · Build 12

Zwei Änderungen gegenüber Build 11, sonst bleibt alles so, wie es in Build 11 festgelegt wurde.

- Der Schimmer liegt wieder auf allen Kacheln: Trainingskarte, Phasenzeile, Wochenkarte, Fortschrittskarte, Bereichskarte und Zeitraum-Umschalter. Verwendet wird dieselbe Lichtkante wie im Original, also 1px am Rand, unten am hellsten und oben keine, bei den Karten in der vollen Stufe und beim Umschalter in der leichten. Im hellen Modus bleibt der Schimmer aus, weil weisses Licht auf hellem Grund nur schmutzig wirkt. Die einfache Kontur der Wochen-Statusknöpfe bleibt wie am 12. September entschieden, dort kommt nichts zurück.
- Journal steht neu zwischen GOWOD und NTC statt am Ende der Leiste.

Geprüft mit 12 automatisierten Tests und Syntaxprüfungen aller JavaScript-Dateien, dazu im Browser bei 375 × 667 in Hell und Dunkel: Reihenfolge der sechs App-Sprünge, Schimmer auf allen sechs Flächen, keine Schimmerkante an den Wochen-Statusknöpfen und keine Browserfehler. Die Versionsmarke in `index.html`, `sw.js` und `media.js` steht auf 12, damit der Browser die neuen Dateien holt und der alte Cache wegfällt.

## Feinschliff vom 30. September · Build 13

- Auf Heute heisst die Überschrift über der Trainingskarte neu «Wochenfortschritt» statt «Deine Woche».
- Schwimmen ist als siebtes Training dabei (Bereich Cardio, eigenes Wellen-Symbol). Beim Hinzufügen und Ändern steht es sofort zur Wahl, an Wahltagen erst, wenn es in den Einstellungen unter Wahltag eingeschaltet wird. Die Wahltag-Auswahl wird deshalb neu immer als Liste gespeichert.
- Zusatztrainings (über «Training hinzufügen») erhöhen das Wochenziel nicht mehr. Sie zählen als erledigt zum Bereich dazu, also 1 / 2 statt 1 / 3, und erst wenn mehr gemacht ist als geplant, steht zum Beispiel 3 / 2. Der Balken bleibt dann voll. Ein Bereich ohne geplante Einheit zeigt «1 zusätzlich». In der Historie tragen solche Einträge das Merkmal `x:true`; ältere Wochen ohne dieses Merkmal bleiben gezählt wie bisher.
- Journal verwendet jetzt das echte App-Symbol, gleich eingebunden wie die anderen fünf Logos.
- X-Knöpfe ohne hellen Glimmerrand: der graue Innenring im Dunkelmodus ist weg, die Lichtkante ist nur noch ein Hauch.

Geprüft mit 14 automatisierten Tests (zwei neue für Zusatztrainings und Schwimmen), Syntaxprüfung aller JavaScript-Dateien und im Browser bei 390 × 844 ohne Browserfehler. Die Versionsmarke steht auf 13. Der Stand vor Build 13 liegt unter `Forma-Archiv/Snapshots/Forma-2.0_vor-build13_2026-09-30/`.

## Fokus-Signal · Build 14

Forma warnt, wenn das Wochenziel im Fokusbereich knapp wird. Fokus ist der Bereich der aktuellen Phase (Cardio oder Kraft). Gerechnet wird mit dem Puffer: verbleibende Tage inklusive heute minus offene Fokus-Einheiten (Ziel minus erledigt, Zusatztrainings zählen mit).

- Puffer 2 Tage oder mehr: kein Signal, oben steht wie bisher «Details».
- Puffer 1 Tag, also zum Beispiel 1 offen bei 2 Tagen oder 2 offen bei 3 Tagen: «Details» wird zum orangen Chip «Cardio knapp» mit pulsierendem Punkt.
- Puffer 0 oder weniger: roter Chip «Cardio eng», der Punkt pulsiert schneller.
- Der Chip führt wie «Details» in den Fortschritt dieser Woche. Dort trägt die Fokuszeile die Plakette «Fokus · knapp» oder «Fokus · eng» und darunter den Rest in Worten, etwa «Noch 2 Einheiten bis Sonntag».
- Bei reduzierter Bewegung pulsiert der Punkt nicht, er bleibt stehen.

Geprüft im Browser für Mittwoch (kein Signal), Freitag (knapp) und Samstag (eng), jeweils Heute und Fortschritt, dazu der helle Modus. Keine Browserfehler, alle 14 Tests grün.
