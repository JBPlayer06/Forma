# Forma 2.0 · Gestaltung

## Aktueller Stand: Build 16 · 30. September 2026

- Gewählt und in die App übernommen: Design 1 «Die klare Liste». Tagesdialog mit linker Trainingsübersicht, Abschliessen/Auslassen, zwei Aktionszeilen und breitem Hinzufügen-Knopf unten.
- «Übungen ansehen» entfällt im Tagesdialog; die kleinen rechten Pfeile an Ändern und Verschieben entfallen ebenfalls. Zusatztrainings behalten Entfernen.
- Nach der Bewertung bleibt der Tagesdialog sichtbar. «Training abgeschlossen. Gut gemacht.» sitzt rechts neben Trainingsname und Status; Rücknahme entfernt die Meldung wieder.
- Trainingstag und Anordnung verwenden aufklappbare, abgerundete Optionsgruppen mit Häkchen und Tastaturbedienung. Trainingsauswahl als Liste passend zu Design 1.

- App-Leiste: GOWOD, NTC, Journal, Health, Fitness, Bevel. NTC und Journal wurden auf Wunsch getauscht.
- Die kleine Datums-/Zeitraumzeile über Heute, Woche und Fortschritt entfällt. Die Wochenübersicht und Datumsangaben in Tagesdetails bleiben erhalten.
- X-Knöpfe tragen dieselbe volle Schimmerkante wie die App-Knöpfe (1px, unten 30 Prozent Deckkraft); kein zusätzlicher grauer Innenring.
- Schwimmen verwendet die beigefügte Originalgrafik als SVG-Maske: beschnittener, zentrierter Ausschnitt, Hintergrund über einen Farbfilter transparent, Färbung mit der bestehenden Cardio-Farbe. Die Maske ist in media.js eingebettet und unter assets/swimmer.svg abgelegt.
- Die ursprünglichen drei Vergleichsentwürfe unter entwuerfe/trainingsaktionen.html bleiben als Designstudie mit Beispieldaten erhalten. Die angepasste Auswahl ist ab Build 16 in der echten App umgesetzt.

## Bisherige Gestaltung und Verlauf

Die Auswahl vom 6. September 2026 führt die bisherigen Entwürfe in einer gemeinsamen Gestaltung zusammen. Dunkle und helle Darstellung sind vollständig ausgearbeitet.

- Systemschrift, Titel 30–34px, Trainingsname 29–33px, Bedienbeschriftungen 14px, Nebeninformationen 11–13px.
- 4px-Abstandsraster, 20px Seitenabstand, auf kleinen Bildschirmen 16px. Inhaltskarten haben 24px Radius; die Navigation ist kapselartig.
- Getönte neutrale OKLCH-Flächen; Grün für Cardio, Orange für Kraft und Blau für Beweglichkeit. Helle und dunkle Akzentwerte sind separat definiert.
- Heute übernimmt die Tagesreihe aus Entwurf B. Darunter stehen nur Wochenfortschritt und der Details-Verweis, dann die Trainingskarte und die Phase. Der Details-Verweis öffnet den Fortschritt dieser Woche.
- Woche übernimmt die Tagesreihe und die gruppierte Liste aus Entwurf B. Tageszähler und grüne Fortschrittsstreifen entfallen. Sieben flexible Zeilen nutzen die verfügbare Höhe; lange Titel werden in der Liste auf zwei Zeilen begrenzt und in den Details vollständig angezeigt.
- Fortschritt ersetzt sämtliche Aktivitätsringe durch eine Wochenbilanz, einen Tagesbalken-Verlauf und drei horizontale Mengenbalken mit erledigten und zugeordneten Einheiten. Die Zusatzwerte Noch geplant und Ausgelassen werden nicht mehr angezeigt. Leere Bereiche zeigen Keine Einheiten.
- Gemeinsame feste Unterkante: sechs beschriftete App-Sprünge, darunter drei Navigationstabs. Beide liegen ausserhalb des scrollenden Inhalts. Glas und Schimmer liegen auf der Navigation und den Buttons, seit Build 12 wieder auch auf allen Kacheln.
- Die separate Galerie, seit dem 12. September im Ordner `Forma-Archiv/Galerie/`, zeigt anfangs Heute, Woche und Fortschritt nebeneinander. Navigation bleibt je Vorschau unabhängig; Trainingszustand, Beispiele und Darstellung werden gemeinsam umgeschaltet.
- Kurzes Bedienfeedback und 200ms Balkenbewegung; reduzierte Bewegung und reduzierte Transparenz werden berücksichtigt.
- Lokale HTML/CSS/JavaScript-Dateien ohne externe Abhängigkeiten. Logos und Trainingssymbole stammen aus der ursprünglichen App.

- Die echte App verwendet wieder das ursprüngliche Einstellungszahnrad. Die Tabbar ist 59,5px hoch und sitzt 19,75px über der Unterkante; der separate Kontextbutton bleibt erhalten.
- Die heutige Trainingskarte nutzt den verfügbaren Platz; ihre Mindesthöhe sinkt bei geringer Inhaltshöhe von 206px auf 168px beziehungsweise 150px. Lange Namen werden auf der Übersicht auf zwei Zeilen begrenzt und bleiben über die Tagesdetails vollständig lesbar. Die Erinnerung folgt mit mehr Abstand unterhalb der Phase und ohne Trennlinie.
- Journal ergänzt die vorhandenen fünf App-Sprünge. Alle sechs Bedienflächen sind mindestens 44px breit.

- Die Höhe von Heute und Fortschritt richtet sich nach dem verbleibenden Inhaltsbereich über der unveränderten Navigation. Die Fortschrittskarte wächst mit; die Trainingsbereiche bleiben kompakt. Erklärungstexte unter Diagramm und Bereichsbalken entfallen.
- Die ursprüngliche zusätzliche Schimmerkontur der Wochen-Statusbuttons entfällt. Die übrigen Bedienelemente behalten ihren Schimmer.
- Journal verwendet jetzt einen schwarzen Hintergrund. Schalter: sichtbare Spur 51 × 31px, Bedienfläche 51 × 44px. Tagesauswahl: gruppierte Optionsliste mit direktem Speichern beim Antippen.

- Build 12: Der Schimmer liegt wieder auf allen Kacheln. Trainingskarte, Phasenzeile, Wochenkarte, Fortschrittskarte und Bereichskarte tragen die volle Stufe der ursprünglichen Lichtkante, der Zeitraum-Umschalter die leichte Stufe wie früher der Fortschritt-Umschalter. Gradient, Maske und `pointer-events:none` sind aus `foundation.css` übernommen, damit die Kante überall gleich aussieht und Tippen sowie Ziehen unberührt bleiben. Im hellen Modus bleibt sie aus. Die einzelne Kontur der Wochen-Statusknöpfe bleibt bestehen.
- Build 12: Journal sitzt zwischen GOWOD und NTC. Die Reihenfolge ist damit GOWOD, Journal, NTC, Health, Fitness, Bevel.

- Build 13: Überschrift auf Heute «Wochenfortschritt». Schwimmen mit eigenem Wellen-Symbol im Stil der übrigen Trainingssymbole (Cardio-Grün). Journal mit echtem App-Symbol. X-Knöpfe ohne grauen Innenring, Lichtkante auf einen Hauch reduziert. Bereichsbalken bleiben bei Übererfüllung voll, die Zahl zeigt zum Beispiel 3 / 2.
- Build 14: Fokus-Signal als Chip rechts neben «Wochenfortschritt» (32px hoch, Tönung und Text in Orange für knapp, Rot für eng) mit 7px-Punkt, dessen Halo alle 1,8s (eng 1,2s) auf das Dreifache aufgeht und verblasst. Im Fortschritt bekommt die Fokuszeile eine Plakette in derselben Tönung und eine Zeile mit dem Rest. Bereichsfarben der Balken bleiben unverändert.
