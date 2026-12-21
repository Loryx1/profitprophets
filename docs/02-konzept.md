# Konzept – Beraterteam (Arbeitsname)

Stand: 30.11.2026. Neubau ohne alte Seite. Grundlage: Masterprompt des Kunden (Premium-Website für einen selbstständigen Berater mit zwei Teammitgliedern).

## Antworten aus dem Designgespräch
| Frage | Antwort |
|---|---|
| Grundton | Wechsel hell/dunkel: dunkle Albumseiten, Creme-Flächen, Bordeaux-Bänder |
| Zielgruppe | Junge Berufstätige und Familien |
| Aufbau | Mehrseiter: Start, Über uns, Leistungen, Kontakt; Kundenstimmen als Abschnitt der Startseite (Anker) |
| Intro | Sparschwein bricht an einer Goldnaht, Münzen fallen heraus |
| Gestaltungswelt | „Das Familienalbum“ (aus vier Richtungen gewählt) |

## Gestaltungswelt „Das Familienalbum“
Zukunft planen heißt, ein Album zu führen, in dem später die wichtigen Seiten stehen. Die Seite wirkt wie ein modern gesetztes Fotoalbum, in das das Team eingeklebt ist.

- **Farben:** Albumkarton Anthrazit `#1b1918`, Seidenpapier Creme `#f3ebdf`, Buchleinen Bordeaux `#5c1322`, Prägegold `#b8955a` (nur Linien, Fotoecken, ein Akzent je Ansicht, nie als Fläche).
- **Schriften (lokal, Fontsource):** Noto Serif Display (Überschriften, kursive Bildunterschriften; Bodoni Moda verworfen, weil das „W“ dort eine sichtbare Lücke hat) und Hanken Grotesk (Fließtext, Navigation). Zwei Familien, keine Schreibschrift.
- **Formen:** Porträts mit Fotoecken, leicht schräg eingeklebt. Seidenpapier-Lagen gleiten über die dunkle Seite. Keine Karten-Raster, keine Icons ohne Zweck, keine Verläufe als Deko.
- **Ablauf:** als Albumeinträge mit relativen Zeitangaben („Am Anfang“, „Über die Jahre“), nicht als nummerierte Icon-Reihe.

## Startseite
1. Intro (einmal pro Sitzung, überspringbar)
2. Hero: Headline, Satz, Terminanfrage, drei Porträt-Platzhalter
3. Wer wir sind / Haltung (Seidenpapier)
4. Themen nach Lebenslage (Inhaltsverzeichnis statt Kacheln)
5. Team (Albumseite)
6. Ablauf einer Zusammenarbeit
7. Kundenstimmen (Bordeaux, klar markierte Platzhalter)
8. Häufige Fragen
9. Abschluss mit Terminanfrage

## Intro-Animation
SVG-Sparschwein in Bordeaux-Lack, Münzen und Scherben auf Canvas 2D mit eigener kleiner Physik (Schwerkraft, Drall, Luftwiderstand). Keine Bibliothek, kein Three.js.
- 0–0,5 s Erscheinen · 0,5–1,8 s Wackeln und Wachsen, Goldriss läuft über den Körper · 1,8 s Bruch in zwei Hälften und Scherben, Münzen fallen · ab 1,9 s wird die Seite sichtbar · bis etwa 3,6 s alles aus dem Bild.
- Einmal pro Browsersitzung (`sessionStorage`), „Intro überspringen“-Button, Esc oder Klick überspringt. Bei `prefers-reduced-motion` und ohne JavaScript gibt es kein Intro.

## Technik
Astro 5 statisch, keine zusätzlichen Laufzeit-Bibliotheken. Inhalte zentral in `src/data/site.ts`. Formular über `public/kontakt.php` (Honeypot, Zeitsperre, Header-Injection-Schutz). Ohne Server zeigt das Formular einen ehrlichen Fehler, nie einen vorgetäuschten Erfolg. Ein externes Buchungssystem lässt sich über `booking.url` in `site.ts` einhängen.

## Inhaltliche Leitplanken
- Das Wort „Finanzberatung“ kommt nirgends vor (Prüfung per Suche im Build).
- Keine erfundenen Kunden, Zahlen, Auszeichnungen, Qualifikationen oder Renditen. Alle Fakten in eckigen Klammern als Platzhalter.
- Rechtstexte und Pflichtangaben für Vermittler (Erstinformation, Vermittlerregister) nur als Platzhalter, nicht rechtlich geprüft.

## Fassung 2 (30.11.2026): Kinofahrt mit 3D
Rückmeldung: Schrift und Aufbau gefallen, wirkt aber noch nach KI. Intro wirkt billig, Münzen sind nur gelbe Kreise. Wunsch: innovativer, moderne Scrollanimationen wie beim Riedel-Entwurf „Zukunft“.

Entscheidungen (mit dem Nutzer abgestimmt):
- **Scroll-Richtung „Kinofahrt mit 3D“:** Lenis + GSAP ScrollTrigger, dazu begleitet eine echte 3D-Goldmünze den Besucher durch die Kapitel.
- **Intro in Echtzeit-3D (three.js):** lackiertes Keramikschwein im Studiolicht, Goldrisse wandern vom Münzschlitz aus über die Glasur (Kintsugi), es zerspringt in Scherben mit Goldkanten und heller Keramik innen, echte Münzen (Riffelrand, Eichenzweig, Wertziffer) fliegen mit Drall heraus. Eine Münze fliegt an ihren Platz im Hero und übernimmt die Reise.

Kapitel der Startseite:
| Kapitel | Bewegung | Münze |
|---|---|---|
| Hero | bleibt stehen und tritt zurück, Seidenpapier gleitet drüber; Porträts mit Parallax | steht und dreht sich langsam |
| Haltung | Satz leuchtet Wort für Wort auf | liegt schräg im leeren Raum |
| Themen | links große Bühne, aktives Thema wechselt beim Scrollen | wendet bei jedem Thema |
| Team | Fotos werden beim Scrollen auf die Seite gelegt, Fotoecken zuletzt | rollt aus dem Bild |
| Ablauf | Linie zeichnet sich, Einträge werden nacheinander aktiv | rollt die Linie entlang |
| Kundenstimmen | Hauptstimme leuchtet Wort für Wort auf | außerhalb |
| Abschluss | Überschrift wächst auf volle Größe | landet neben der Einladung |

Seitenwechsel wie Umblättern (View Transitions). Bei reduzierter Bewegung: kein Lenis, keine Scrubs, keine 3D-Münze, alles statisch sichtbar.

## Prototyp D (09.12.2026): Spielbrett
Rückmeldung: Landing Page der Schlitz-Version behalten, Zoomfahrt und Sparschwein verwerfen. Stattdessen ein Ladescreen mit Logo, das sich mit Weiß füllt, und danach ein interaktives Spielbrett in der Art eines Lebensspiels. Luxuriös, nicht nach Plastik.

Entscheidungen (mit dem Nutzer abgestimmt):
- Übrige Räume **nach dem Brett**: Haltung, Team, Kundenstimmen, Fragen, Abschluss. Themen-Walze und Ablauf entfallen, das Brett zeigt die Themen.
- Figur geht **Feld für Feld per Klick**, das Rad wählt nur die Figur.
- **Echtes 3D** (three.js): Lack, Leder, Goldfaden als Weg, Plaketten als Felder, Figuren aus Messing, Onyx, Porzellan und Bordeaux-Emaille.
- Die vier Figuren sind **nur Spielfiguren**, alle gehen denselben Weg.

Felder: Start · Erster Job · Vermögensaufbau · Umzug · Reise · Zukunftsplanung · Zu zweit · Absicherung · Neuer Job · Zuhause · Individuelle Strategien · Kinder ziehen aus · Altersvorsorge · Letzter Tag · Langfristige Begleitung · Ziel (Erstgespräch). Zwischenfelder sind gestalterische Platzhalter.


## Prototyp D hell (09.12.2026)

Auftrag des Nutzers: dunkle Spielbrett-Fassung behalten, Klon hell, aber edel. Ladescreen mit sichtbarem Fortschritt, bei 100 % waagerechte Teilung und Start aus dem Schlitz-Konzept. Spielbrett als lange, kurvige Bahn statt Viereck. Aufbau nach dem Brett als fließender Übergang, ohne Wort-für-Wort-Animation. Farben frei, nicht auf Rot/Schwarz/Gold festgelegt.

Antworten auf die Rückfragen:
- Farbwelt: „Leinen & Salbei“ (Elfenbein, heller Salbei, Salbei, Tannengrün für Text und Buttons, Messing sparsam, Wechseltöne Sand und Nebelblau).
- Bewegung auf dem Brett: Klick Feld für Feld wie bisher, das Rad teilt die Figur zu.
- Fortschritt: Prozentzahl und Linie unter dem Logo, das Logo füllt sich weiter.

Figuren heißen in dieser Fassung Messing, Tanne, Porzellan, Nebelblau (Platzhalter).

### Änderung 09.12.2026 (abends)

Wunsch des Nutzers: Schrift mit leichtem Schlagschatten, Spielbrett nach seiner Skizze (oben herein, Schlenker, Schleife links, Bogen rechts, unten hinaus), kein Straßenlook, sondern ein normales Spielbrett mit Symbolen auf den Feldern und Hintergrunddetails statt einer stumpfen Fläche. Umgesetzt mit einzelnen Feldern (Hauptfelder mit Symbol, Schrittfelder dazwischen) auf einem bedruckten Brett mit Teich, Hainen und Häusern. Die Symbole sind gestalterische Platzhalter.

### Änderung 21.12.2026

Vorgaben des Nutzers, umgesetzt:
- Markenname „The Profit Prophets“, Untertitel „Persönlich • Ganzheitlich • Zukunftsorientiert“.
- Einleitung: „Drei Menschen begleiten Sie bei Ihren Zielen, individuellen Chancen und finanzieller Unabhängigkeit. Persönlich, verständlich, über viele Jahre.“
- „Erstgespräch anfragen“ und „Ihren Weg ansehen“ etwa 15 % größer.
- Porträts auf der Startseite gleich hoch (alle gleichgestellt), Form wie ein Spielfeld mit Messingrahmen. Auf „Über uns“ ein viertes, leeres Porträt mit Fragezeichen: „Sie denken, Sie passen zu uns? Melden Sie sich!“ mit Link zur neuen Karriereseite.
- Spielfelder: Lebensabschnitte (grün-gold) Azubis & Studierende, Arbeitnehmer, Beamte & Öffentlicher Dienst, Unternehmen, Kontakt / Bewerber; Themen (gold-grün) Altersvorsorge, Investment, Gesundheitsversorgung, Immobilien, Absicherung. Reihenfolge abwechselnd (Antwort des Nutzers), dazwischen je ein Füllerfeld.
- Abzweigung am Ende: „Werden Sie Kunde oder Bewerber?“, Bewerber-Zweig führt auf `/karriere/` (Antwort des Nutzers).
- Figuren: Sparschwein, Haus, Auto, Bankgebäude (ohne fertige 3D-Modelle, aus Grundkörpern gebaut).
- Achterbahn als Deko links unten, Kurven geglättet.
- Häufige Fragen nach Vorgabe. Ansprache durchgehend „Sie“ (Antwort des Nutzers), auch dort, wo die Vorgabe „du“ hatte.
- Die fünf Themen ersetzen auch Leistungen und Detailseiten (Antwort des Nutzers). Kurztexte vorläufig, Details als Platzhalter.
