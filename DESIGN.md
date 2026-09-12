# Forma 2.0 · Gestaltung

Die Auswahl vom 6. September 2026 führt die bisherigen Entwürfe in einer gemeinsamen Gestaltung zusammen. Dunkle und helle Darstellung sind vollständig ausgearbeitet.

- Systemschrift, Titel 30–34px, Trainingsname 29–33px, Bedienbeschriftungen 14px, Nebeninformationen 11–13px.
- 4px-Abstandsraster, 20px Seitenabstand, auf kleinen Bildschirmen 16px. Inhaltskarten haben 24px Radius; die Navigation ist kapselartig.
- Getönte neutrale OKLCH-Flächen; Grün für Cardio, Orange für Kraft und Blau für Beweglichkeit. Helle und dunkle Akzentwerte sind separat definiert.
- Heute übernimmt die Tagesreihe aus Entwurf B. Darunter stehen nur Deine Woche und der Details-Verweis, dann die Trainingskarte und die Phase. Der Details-Verweis öffnet den Fortschritt dieser Woche.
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
