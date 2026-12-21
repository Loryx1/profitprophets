# Prototyp D hell „Spielbrett“ (Klon von `Kunden/beraterteam-spielbrett`)

Stand 09.12.2026. Vom Nutzer beauftragt: dunkle Fassung behalten (`beraterteam-spielbrett`, Port 4382), diesen Klon hell, edel und fließend gestalten. Rot/Schwarz/Gold ist hier nicht mehr gesetzt.

- **Farbwelt „Leinen & Salbei“** (Antwort des Nutzers): Elfenbein `#f6f1e7`, heller Salbei `#e4e8dc`, Salbei `#8a9a7b`, Tannengrün `#24372e` für Text und Buttons, Messing sparsam (`#a8834d`/`#c7aa78`), Wechseltöne Sand `#efe3d3` und Nebelblau `#dce3e6`. Tokens in `src/styles/global.css` (alte Namen bleiben, Werte sind neu: `--album` = Tannengrün, `--tissue` = Elfenbein, `--linen` = dunkles Salbei).
- Ablauf der Startseite: Ladescreen → Start (Hero aus dem Schlitz-Konzept) → Spielbrett → Haltung → Team → Kundenstimme → Fragen → Abschluss.
- **Ladescreen** (`src/components/Loader.astro`, `src/scripts/loader.ts`): Logo füllt sich, darunter Prozentzahl (Serif) und feine Messinglinie. Bei 100 % zieht sich eine Naht über die Bildmitte, dann teilt sich der Schirm waagerecht (obere Hälfte nach oben, untere nach unten) und gibt den Start frei. Mindestens 2,2 s, beim zweiten Besuch in der Sitzung 0,6 s, bei reduzierter Bewegung kurzes Ausblenden. Setzt während des Ladens `html.intro-running` (hält Einblendungen und Lenis an) und danach `html.is-revealed`.
- **Start** (`src/pages/index.astro`): h1 „Was später zählt, beginnt mit einem guten Gespräch.“, Lede, „Erstgespräch anfragen“, Link „Ihren Weg ansehen“ zum Brett. Eine Messinglinie zeichnet sich nach dem Aufteilen unter den Einstiegen los, geht in den Schriftzug „Willkommen“ über und läuft weiter ins Brett (`src/scripts/hero/write.ts`). Schriftzug in Great Vibes (SIL OFL) als gefüllter Umriss, eine Maske aus Stiftzügen legt ihn in Schreibreihenfolge frei (`willkommen.ts`, erzeugt mit `tools/schriftzug/`). Ein Zeittakt (rAF) für alle Züge, gleiches Tempo mit weichem Anlauf und Auslauf, 4,2 s; währenddessen setzt `html.hero-writing` das Leuchten des Bretts aus. Ohne JS die einfache Linie aus dem Markup, bei reduzierter Bewegung sofort fertig.
- **Spielbrett** (`src/scripts/board/scene.ts`, Stand 21.12.2026): bedrucktes Brett (Elfenbein mit Wiesen, Äckern, Höhenlinien, Messingrahmen) mit Teich, Hainen, Häusern, Schilf, einer Achterbahn mit Looping links unten und der Windrose rechts unten. Der Weg (`SKETCH` in Skizzenpixeln, `K` rechnet um, `smoothCurve` glättet) folgt der Skizze des Nutzers; keine Kurve ist enger als ca. 130 Einheiten, sonst knicken die Felder. Am Ende teilt er sich (`ARMS`, Wege 1 und 2) in „Kunde“ (→ Erstgespräch) und „Bewerber“ (→ `/karriere/`). Felder in `src/data/board.ts`: Lebensabschnitte `stage` (Tannengrün mit Gold) und Themen `topic` (Gold mit Tannengrün) abwechselnd, dazwischen je ein `filler`; letztes Stammfeld = Abzweigung, Ziele mit `branch` stehen am Ende der Liste (Helfer `FORK`, `nextOf`, `prevOf`). An der Abzweigung leuchten beide Ziele, das Infofenster zeigt „Weiter als Kunde / Bewerber“. Figuren (Drehscheibe oben links): Sparschwein, Haus, Auto, Bankgebäude, aus three.js-Grundkörpern gebaut (`pieceMesh`). Steuerung: Rad, dann Feld für Feld (Klick, „Nächstes Feld“, Pfeiltasten); Kamera folgt hinter der Figur.
- Schrift hat seitenweit einen leichten Schlagschatten (`--text-lift` in `global.css`), auf dem Brett zusätzlich einen hellen Schein; Symbole und Namen auf den Feldern ebenfalls.
- **Nach dem Brett** (`.flow` in `index.astro`, Skript `src/scripts/flow.ts`): Abschnitte gehen über Verläufe ineinander über (`--prev` → `--bg`: Brettgrund → Salbei → Nebelblau → Sand → Elfenbein), eine Messinglinie läuft am Rand durch alle Abschnitte, zeichnet sich beim Scrollen und endet im Punkt über „Erzählen Sie uns, was Sie vorhaben.“ auf Tannengrün. Keine Wort-für-Wort-Animation mehr.
- Marke: **The Profit Prophets**, Untertitel „Persönlich • Ganzheitlich • Zukunftsorientiert“ (`site.name`, `site.claim`). Themen seit 21.12.2026: Altersvorsorge, Investment, Gesundheitsversorgung, Immobilien, Absicherung (alte sechs in `_Archiv/themen-alt/`). Karriereseite `/karriere/` (Platzhalter), Formular-Anliegen per `?anliegen=bewerbung` vorwählbar.
- Starten: `npm run build && npx astro preview --port 4392` (oder Vorschau „beraterteam-spielbrett-hell“ aus `Kunden/.claude/launch.json`).
- Spielstand (Figur, Feld) liegt in `sessionStorage.spielbrett`; „Neu drehen“ löscht ihn.
- Ohne WebGL/JS: Liste der Lebensabschnitte statt Brett; Ladescreen erscheint nur mit JS.
- Prüfen: `?debug3d` an die URL hängen, dann liegen Kamera-Werte unter `window.__board`.
- Nicht geprüft: echtes Handy, Formular mit PHP, Lighthouse dieser Fassung.

---
# Kunde: Beraterteam (Arbeitsname, Name folgt)

Neubau ohne alte Website (30.11.2026). Selbstständiger Berater mit zwei Teammitgliedern, Themen Vermögensaufbau, Vorsorge, Absicherung. Grundlage: Masterprompt des Kunden.

- **Verbot:** Das Wort „Finanzberatung“ darf nirgends vorkommen (Texte, Buttons, Meta, Dateinamen). Vor jeder Abgabe prüfen: `grep -ri finanzberatung dist src public` muss leer sein.
- Produktgrundlage: `PRODUCT.md`. Konzept und Designantworten: `docs/02-konzept.md`. Richtungsvertrag: `.impeccable/surfaces/src-pages-index-astro.md`.
- Gestaltungswelt „Das Familienalbum“: Albumkarton `#1b1918`, Seidenpapier `#f3ebdf`, Buchleinen `#5c1322`, Prägegold `#b8955a`. Schriften Noto Serif Display + Hanken Grotesk (Fontsource, lokal).
- Stand: **Entwurf**, online auf https://profitprophets.de (GitHub Pages, Deploy bei jedem Push auf `main`). `site.draft = true` zeigt die lila Entwurfsleiste. Seit 21.12.2026 auf Wunsch des Nutzers für Suchmaschinen freigegeben: `site.indexable = true` (kein `noindex`), `robots.txt` erlaubt alles. `www` leitet auf die Domain ohne `www` um, deshalb `site` in `astro.config.mjs` ohne `www`.

## Starten
```bash
npm install
npm run dev -- --port 4351   # oder Vorschau „beraterteam-dev“ aus Kunden/.claude/launch.json
npm run build && npm run qa
```

## Wo was steht
- Alle Inhalte und Platzhalter: `src/data/site.ts` (Team, Themen, Ablauf, Werte, Kundenstimmen, FAQ, Kontakt, Buchungslink, Social).
- Gestaltungswerte: `src/styles/global.css`. Eingeklebtes Foto mit Fotoecken: `src/components/Mount.astro` (zeigt einen leeren Abzug mit „Porträt folgt“, solange `photo: null`).
- **3D (three.js 0.170, Fassung 2):** gemeinsame Bühne `src/scripts/three/stage.ts` (feste Leinwand, 1 Welteinheit = 1 CSS-Pixel), Studiolicht `studio.ts`, Goldmünze `coin.ts` (Riffelrand, Prägung als Normal-Map aus Canvas), Keramikschwein mit vorberechneten Scherben und Goldriss-Shader `pig.ts`.
- Intro: `src/components/Intro.astro` (Schleier, Überspringen) + `src/scripts/intro.ts` (Steuerung) + `src/scripts/three/intro3d.ts` (Choreografie). Einmal pro Sitzung (`sessionStorage.introSeen`), überspringbar (Button, Taste, Klick, Scrollen). Kein Intro bei reduzierter Bewegung, ohne JS, ohne WebGL, bei Datensparmodus oder sehr wenig Gerätespeicher. Lädt/kompiliert die Szene nicht in 2,5 s, wird übersprungen.
- Münzen-Reise (nur Startseite): `src/scripts/three/journey.ts`. Plätze im HTML mit `data-coin="hero|ethos|topics|process|park|closing"`, `data-coin-range` hält die Münze über die Elementhöhe in der Bildmitte.
- Scroll-Kapitel: `src/scripts/motion.ts` (Lenis + GSAP ScrollTrigger), gesteuert über data-Attribute (`data-pin-hero`, `data-words`, `data-topics`, `data-drop`, `data-line-fill`, `data-entry`, `data-grow`, `data-progress`, `data-speed`). Seitenwechsel per View Transitions (CSS in `global.css`).
- Prüfen der 3D-Szene: `?debug3d` an die URL hängen, dann liegt die Bühne unter `window.__stage`. Der Vite-Dev-Server meldet nach Paketwechseln „Outdated Optimize Dep“: dann Dev-Server neu starten oder `npm run build && npm run preview` nutzen.
- Formular: `src/components/ContactForm.astro`, `src/scripts/form.ts`, `public/kontakt.php`. Zeigt Erfolg nur bei `{"ok":true}` vom Server. `RECIPIENT`/`FROM` in `kontakt.php` sind leer, dann antwortet das Skript mit 503.
- Fotos später: nach `src/assets/team/` legen (vorher verkleinern, EXIF entfernen), in `site.ts` importieren und bei `photo` eintragen.

## Offene Punkte
Siehe `docs/04-platzhalter.md`. Nichts erfinden.
