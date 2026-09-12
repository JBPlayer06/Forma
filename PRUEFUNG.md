# Prüfung Forma 2.0

Stand: 12. September 2026. Die originale Forma-App wurde während der Umsetzung nur gelesen.

## Automatisierte Prüfungen

Bis Build 11 waren es 21 Tests: 8 Daten- und Sicherungstests, 4 Prüfungen der tatsächlichen Lebenszyklusfunktionen und 9 Tests der erhaltenen Vorschau. Seit Build 12 liegen die 9 Vorschau-Tests bei der Galerie unter `Forma-Archiv/Galerie/qa/data.test.cjs`, in diesem Ordner laufen also 12 Tests. Geprüft wurden ISO-Wochen, Jahres- und Monatsgrenzen, leere/volle Bereiche, offene und ausgelassene Wahltage, mehrere Trainings, deduplizierte Historie, Original-Backup-Format, ungültige Sicherungen, transaktionaler Speicher-Rollback, Archivierung beim Wochenwechsel sowie Ruhetage in den Einstellungen. JavaScript-Syntaxprüfungen erfolgreich.

## Browserprüfung

Am 6. September über eine separate Test-Adresse mit erfundenen Daten geprüft:

- Abschliessen und Neuladen: Erledigt-Status bleibt gespeichert. Auslassen und Rückgängig stellen die korrekten Zähler wieder her.
- JSON-Testdatei über die reguläre Dateiauswahl eingelesen; Plan, Historie, eigener Übungseintrag, lange Namen, Ruhetag und mehrere Trainings werden übernommen.
- Wahltag auf später verschoben und neu geladen: Hinweis und Wochen-Badge bleiben erreichbar. Nach Bewertung aktualisieren sich Tagesverlauf und Bereichssummen.
- Training per Tagesdetails verschoben, rückgängig gemacht und ein Zusatztraining hinzugefügt.
- Planvorlage bearbeitet, Monatsperioden geöffnet/übernommen, eigene Übung gespeichert, Kalender und Ruhetag-Details geöffnet.
- Hell- und Dunkelmodus visuell geprüft. Wochenliste bei 375 × 667 vollständig sichtbar; weitere Sichtprüfung bei 402 × 874 und breiter Desktopansicht.
- Tabbar gemessen: Höhe 59,5px, Breite 292px bei 402px Viewport, linke Position 16px. CSS-Unterkante entspricht dem Original mit 19,75px (Browsermessung mit Rundung).
- Ein beim Import aufgedeckter Ruhetag-Fehler in den Einstellungen wurde behoben und mit einem Regressionstest abgesichert.
- Versteckte Dialoge aus dem Fokus entfernt; Tastaturrollen, Fokusführung und beschriftete Felder ergänzt. Reduzierte Bewegung/Transparenz sind im Stylesheet berücksichtigt.

## Grenzen

Die tatsächliche iPhone-Installation, das Starten von Apps über Kurzbefehle und iOS-Teilen wurden nicht auf einem physischen Gerät geprüft. Im eingebetteten Browser liess sich beim Export kein Download-Ereignis bestätigen; Erzeugung und Wiedereinlesen des Sicherungsformats werden automatisiert geprüft. Vollständige Screenreader-, Kontrast- und Touch-Drag-Prüfungen sowie ein Offline-Gerätetest stehen aus. Das Verschieben über die regulären Tagesdetails wurde geprüft. Es gibt keine HealthKit-Verbindung und keine Veröffentlichung.

Journal wurde am 12. September als sechster App-Sprung ergänzt. Bestätigtes Ziel ist die Apple-Journal-App über den Kurzbefehl `Journal`. Im Browser auf Heute, Woche und Fortschritt sichtbar. Bei 320px Breite passen alle sechs App-Sprünge ohne horizontales Scrollen; jede Bedienfläche misst mindestens 44,66 × 66px. Die sieben Wochenzeilen bleiben bei 320 × 667px vollständig sichtbar. Abschliessend keine Browserfehler.

Der abschliessende Prüfsummenvergleich steht in `original-verification.json`.

## Feinschliff vom 12. September · Build 11

- Journal behält sein Buchsymbol auf dunklem Hintergrund. Die beiden Erklärungstexte und die Werte «Noch geplant»/«Ausgelassen» wurden aus Fortschritt entfernt.
- Heute und Fortschritt passen im Browser bei 320 × 667 und 375 × 667 jeweils in den 429px hohen Inhaltsbereich ohne vertikales oder horizontales Scrollen. Bei 402 × 874 mit simulierten iPhone-Sicherheitsabständen passen beide Ansichten in 558px. Dies gilt für die aktuell angezeigten Trainingsdaten; ausführliche Tagesdetails bleiben scrollbar.
- In Hell und Dunkel geprüft: vollständige Bereichsliste, ausgerichteter Details-Pfeil, schwarze Journal-Fläche und dauerhaft sichtbare App-Leiste. Die zusätzliche Schimmer-Kante um die Wochenstatusknöpfe wurde entfernt; Schimmer an App-Buttons und Tabbar bleibt erhalten.
- Wahltag-Details zeigen «Jetzt wählen» und X in derselben vollständigen Aktionszeile wie zugeordnete Trainings. Gemessen bei 375px Breite: Hauptaktion 252,2 × 50px, X 50 × 50px.
- Einstellungsschalter haben 51 × 44px Bedienfläche mit schlanker 31px hoher Schiene. Die neue Tagesauswahl zeigt acht direkt wählbare Optionen ohne separaten Übernehmen-Knopf. Erneutes Antippen der bereits gewählten Option getestet: Rückkehr zu Einstellungen, Auswahl bleibt korrekt.
- Alle 21 automatisierten Tests und JavaScript-Syntaxprüfungen erfolgreich. Abschliessend keine Browserwarnungen oder -fehler. Ursprüngliches dunkles Design wiederhergestellt; Trainingsdaten während dieser Prüfung nicht zurückgesetzt.

## Feinschliff vom 12. September · Build 12

- Schimmer wieder auf allen Kacheln. Im Browser bei 375 × 667 nachgemessen: Trainingskarte, Phasenzeile, Wochenkarte, Fortschrittskarte, Bereichskarte und Zeitraum-Umschalter haben eine gesetzte `::after`-Kante mit dem Gradienten aus `foundation.css`, die Wochen-Statusknöpfe bewusst keine. Im hellen Modus ist die Kante auf allen sechs Flächen abgeschaltet.
- Reihenfolge der App-Leiste geprüft: GOWOD, Journal, NTC, Health, Fitness, Bevel. Die Leiste bleibt auf Heute, Woche und Fortschritt sichtbar, alle sechs Flächen sind mindestens 44px breit.
- Die 12 verbleibenden automatisierten Tests und die Syntaxprüfungen aller JavaScript-Dateien sind erfolgreich. Im Browser keine Fehler ausser den Symboldateien, die in der Prüfumgebung nicht mitkopiert waren.
- Nicht geprüft bleibt, wie zuvor, das echte iPhone: Installation, Kurzbefehl-Sprünge und iOS-Teilen. Auch die Glimmerkante wurde nur am Bildschirm beurteilt, nicht auf dem Gerät.
