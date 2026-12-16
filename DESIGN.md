---
name: Beraterteam (Arbeitsname)
description: Ein heller Weg aus Leinen und Salbei, auf dem Messing die Richtung zeichnet.
colors:
  album: "#24372e"
  album-800: "#2d4337"
  fir: "#24372e"
  tissue: "#f6f1e7"
  paper: "#fbf8f2"
  sage: "#8a9a7b"
  sage-pale: "#e4e8dc"
  sage-mid: "#c9d2bf"
  mist: "#dce3e6"
  sand: "#efe3d3"
  board-ground: "#eee9de"
  linen: "#4c5f4e"
  linen-ink: "#3d5545"
  gold: "#a8834d"
  gold-soft: "#c7aa78"
  ink: "#1f2a24"
  ink-muted: "#526058"
  on-dark: "#f3efe6"
  on-dark-muted: "#c3ccbd"
  on-linen-muted: "#d5ddcf"
  rule-dark: "rgb(243 239 230 / 0.2)"
  rule-light: "rgb(31 42 36 / 0.14)"
  error-ink: "#9a1f2a"
typography:
  display:
    fontFamily: "'Noto Serif Display Variable', Georgia, 'Times New Roman', serif"
    fontSize: "clamp(2.6rem, 1.7rem + 4.2vw, 5.25rem)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "'Noto Serif Display Variable', Georgia, 'Times New Roman', serif"
    fontSize: "clamp(2rem, 1.55rem + 2vw, 3.25rem)"
    fontWeight: 500
    lineHeight: 1.06
    letterSpacing: "-0.015em"
  title:
    fontFamily: "'Noto Serif Display Variable', Georgia, 'Times New Roman', serif"
    fontSize: "clamp(1.5rem, 1.3rem + 0.9vw, 2rem)"
    fontWeight: 500
    lineHeight: 1.12
    letterSpacing: "-0.01em"
  inscription:
    fontFamily: "'Noto Serif Display Variable', Georgia, 'Times New Roman', serif"
    fontSize: "1.0625rem"
    fontWeight: 460
    lineHeight: 1.3
    letterSpacing: "0"
  lede:
    fontFamily: "'Hanken Grotesk Variable', 'Segoe UI', system-ui, sans-serif"
    fontSize: "clamp(1.2rem, 1.1rem + 0.45vw, 1.45rem)"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "'Hanken Grotesk Variable', 'Segoe UI', system-ui, sans-serif"
    fontSize: "clamp(1rem, 0.96rem + 0.2vw, 1.0875rem)"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "'Hanken Grotesk Variable', 'Segoe UI', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.005em"
  small:
    fontFamily: "'Hanken Grotesk Variable', 'Segoe UI', system-ui, sans-serif"
    fontSize: "clamp(0.84rem, 0.8rem + 0.15vw, 0.92rem)"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  etikett: "2px"
  bogen: "999px"
  punkt: "50%"
spacing:
  xs: "0.5rem"
  s: "1rem"
  m: "1.5rem"
  l: "clamp(2rem, 1.5rem + 2vw, 3rem)"
  xl: "clamp(3.5rem, 2.5rem + 4vw, 6rem)"
  2xl: "clamp(5rem, 3.5rem + 6vw, 9rem)"
  gutter: "clamp(1.25rem, 0.6rem + 3vw, 3.5rem)"
components:
  button-primary:
    backgroundColor: "{colors.fir}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.etikett}"
    padding: "0.85rem 1.6rem"
    height: "3.25rem"
  button-primary-hover:
    backgroundColor: "{colors.album-800}"
    textColor: "{colors.paper}"
  button-light:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.fir}"
    typography: "{typography.label}"
    rounded: "{rounded.etikett}"
    padding: "0.85rem 1.6rem"
    height: "3.25rem"
  button-light-hover:
    backgroundColor: "{colors.tissue}"
  button-linen:
    backgroundColor: "{colors.linen}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.etikett}"
    padding: "0.85rem 1.6rem"
    height: "3.25rem"
  button-linen-hover:
    backgroundColor: "{colors.linen-ink}"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.etikett}"
    padding: "0.8rem 0.95rem"
    height: "3.25rem"
  nav-link:
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
    height: "44px"
  nav-link-active:
    textColor: "{colors.ink}"
---

# Design System: Beraterteam (Arbeitsname)

## Overview

**Creative North Star: "Leinen & Salbei"**

Die Seite ist ein heller, ruhiger Weg. Elfenbeinfarbenes Leinen ist der Grund, Salbei, Nebelblau und Sand wechseln sich als Töne der Abschnitte ab, Tannengrün trägt Schrift, Buttons und die eine dunkle Fläche am Ende. Messing zeichnet: eine feine Linie, die vom ersten Bildschirm in das Spielbrett läuft, danach in weiten Bögen durch alle Abschnitte bis zum Gesprächsangebot, und sich beim Scrollen mitzieht.

Die Dichte ist großzügig und zentriert. Abschnitte gehen ohne harte Kante ineinander über: jeder beginnt im Ton seines Vorgängers und wird zu seinem eigenen. Rangordnung entsteht über Größe, Ton und Haarlinien, nicht über Kästen. Die Form der Welt ist der Bogen: Porträts stehen als Rundbögen, der Abschluss hebt sich mit einer gewölbten Oberkante, das Logo im Ladescreen ist ein Bogen.

Dunkel ist die Ausnahme. Nur der Abschluss der Startseite und der Footer stehen auf Tannengrün; alles davor ist hell.

**Key Characteristics:**
- Heller Grund (Elfenbein) mit wechselnden Abschnittstönen Salbei, Nebelblau, Sand, weich ineinander verlaufend.
- Tannengrün für Schrift, Buttons, Abschluss und Footer.
- Messing nur als Linie, Ring, Ecke oder Punkt; der gezeichnete Weg ist das wiederkehrende Motiv.
- Rundbögen als Form: Porträts, Abschlusskante, Logo.
- Noto Serif Display für Titel und kursive Beschriftungen, Hanken Grotesk für Text, beide lokal ausgeliefert.
- Bewegung als Zeichnen, Aufsteigen und Teilen; alles respektiert reduzierte Bewegung.

## Colors

Gedämpfte, helle Naturtöne mit einem tiefen Grün als Anker und Messing als einzigem Metall.

### Primary
- **Tannengrün** (`fir`, im Code auch `album`): Überschriften auf hellem Grund, die Fläche des Hauptbuttons, der Abschluss der Startseite und (über `album`) der Footer. Füllfarbe des Logos im Ladescreen. `album-800` ist der Hover-Ton des Buttons.
- **Salbei dunkel** (`linen`, `linen-ink`): das Akzentgrün auf hellem Grund. Kursiv gesetzte Schlüsselwörter in Titeln, Satz der Haltung, aktive Seite im mobilen Menü, Hover in Listen, kursive Beschriftung im Infofenster. `linen` ist auch die Fläche des „Mehr erfahren“-Buttons.

### Secondary
- **Messing** (`gold`): die gezeichnete Linie (Hero, Weg durch die Abschnitte), Fortschrittslinie und Naht im Ladescreen, Fortschrittslinie im Kopf, Plus-Symbole der Fragen, Fotoecken, Kanten des Spielbrett-Wegs, Verbindungslinie zum Infofenster.
- **Helles Messing** (`gold-soft`): Messing auf Tannengrün: Zielpunkt des Wegs, Symbole im Abschluss, Fokusrahmen auf dunklem Grund, die eingelassene Linie im Button (mit 75 % Deckkraft).

### Neutral
- **Elfenbein** (`tissue`): Grund der Seite, des Kopfs, des mobilen Menüs und des Ladescreens. Letzter heller Ton vor dem Abschluss.
- **Papier** (`paper`): die hellste Fläche, für Formularfelder, Infofenster, den hellen Button und Text auf Tannengrün.
- **Salbei blass** (`sage-pale`): Grund des ersten Bildschirms und der Seitenköpfe, erster Abschnittston.
- **Nebelblau** (`mist`): Abschnittston des Teams.
- **Sand** (`sand`): Abschnittston der Kundenstimme und Ziel des Verlaufs im Handlungsband.
- **Leinengrund** (`board-ground`): der Ton, auf dem das Spielbrett liegt; Übergang vom Hero ins Brett und vom Brett in den ersten Abschnitt. Im Code als Literal gesetzt.
- **Salbei** (`sage`, `sage-mid`): Scrollleiste, Textmarkierung, die blasse Logofläche im Ladescreen.
- **Tinte** (`ink`, `ink-muted`): Text auf hellem Grund, gedämpft für Leads und Nebentexte.
- **Text auf dunkel** (`on-dark`, `on-dark-muted`, `on-linen-muted`): Text im Abschluss und im Footer.
- **Haarlinien** (`rule-light`, `rule-dark`): Trennlinien in Listen, Fragen, Menü, Bedienleiste und Footer.
- **Fehlertinte** (`error-ink`): nur Formularfehler.

`album-950`, `album-700`, `tissue-deep` und `linen-deep` sind in `global.css` noch deklariert, im Build aber unbesetzt.

### Named Rules
**Die Messingregel.** Messing ist Linie, Ring, Ecke, Punkt oder Symbol, nie Fläche und nie Fließtext. Auf hellem Grund `gold`, auf Tannengrün `gold-soft`.

**Die Zwei-Dunkel-Regel.** Dunkel (Tannengrün) sind nur der Abschluss der Startseite und der Footer. Jede andere Fläche ist hell: Elfenbein, Papier, Salbei blass, Nebelblau, Sand oder Leinengrund.

**Die Fokusregel.** Der Fokusrahmen ist 2px Tannengrün mit 3px Abstand auf hellem Grund und helles Messing (`gold-soft`) auf Tannengrün.

## Typography

**Display Font:** Noto Serif Display (Variable, lokal über Fontsource, mit Georgia als letztem Fallback)
**Body Font:** Hanken Grotesk (Variable, lokal über Fontsource, mit Segoe UI und system-ui)

**Character:** Eine kontrastreiche Display-Antiqua mit optischer Größe gibt Titeln Ruhe und Gewicht; ihre Kursive markiert Schlüsselwörter und Beschriftungen. Die nüchterne Grotesk hält Text, Bedienung und Formulare klar.

### Hierarchy
- **Display** (500, `--step-4`, 1.02, -0.025em): Seiten-Headline. Auf der Startseite größer gesetzt (bis 5.75rem, -0.03em) für Hero, Haltung und Abschluss, in Tannengrün, auf 16 Zeichen Breite begrenzt. Ein Schlüsselwort darf kursiv in 400 und Salbei dunkel stehen.
- **Headline** (500, `--step-3`, 1.05 bis 1.06): Abschnittsüberschriften, Titel des Spielbretts, Handlungsband.
- **Title** (500, `--step-2`, 1.12): Infofenster, Einträge, Themen.
- **Inscription** (Kursiv, 460, 1.0625rem): Lebenslagen, „Porträt folgt“, Stationen. Steht unter dem Titel, nie darüber.
- **Lede** (400, `--step-1`, 1.5 bis 1.55): Einleitungssatz, 36 bis 46 Zeichen breit, in `ink-muted`. Der Haltungssatz läuft in derselben Größe in der Serif.
- **Body** (400, `--step-0`, 1.65): Fließtext, höchstens 62 Zeichen (`--measure`).
- **Label** (600, 0.9375rem bis 1rem): Buttons, Feldbeschriftungen. Navigation in 500.
- **Small** (`--step--1`): Hinweise, Pflichtangaben.

Die Kundenstimme ist ein großes kursives Zitat (420, bis 3.4rem, 24 Zeichen breit) mit vorangestelltem „. Überschriften laufen mit `text-wrap: balance`, Absätze mit `pretty`. Silbentrennung manuell (`&shy;`). Prozentzahl im Ladescreen in der Serif mit Tabellenziffern.

### Named Rules
**Die Kein-Kicker-Regel.** Über einer Überschrift steht keine kleine Zeile, kein Etikett, keine Kategorie. Ordnung entsteht durch Größe, Kursiv und Ton.

**Die Versalienregel.** Keine Versalzeilen mit weiter Laufweite.

## Layout

Ein zentrierter Rahmen von höchstens 82rem mit fließendem Seitenrand (`--gutter`); die Abschnitte der Startseite begrenzen ihren Inhalt auf 64rem. Die Startseite ist eine einzige Abfolge: Hero (volle Höhe, zentriert), Spielbrett (volle Höhe), dann ein durchgehender Weg aus Abschnitten bis zum Abschluss.

**Tonwechsel.** Jeder Abschnitt des Wegs bekommt zwei Töne: `--prev` (der Ton des Vorgängers) und `--bg` (sein eigener). Der Hintergrund verläuft von `--prev` zu `--bg` innerhalb der oberen min(55 %, 22rem). Die Folge der Startseite ist Leinengrund → Salbei blass (Haltung) → Nebelblau (Team) → Sand (Stimme) → Elfenbein (Fragen) → Tannengrün (Abschluss). Der Hero verläuft selbst von Salbei blass zu Leinengrund und übergibt so ans Brett. Auch das Handlungsband der Unterseiten verläuft (Elfenbein zu Sand).

**Abschluss.** Tannengrün mit gewölbter Oberkante: elliptischer Radius 50 % in der Breite und clamp(2.5rem, 6vw, 5rem) in der Höhe, um denselben Betrag nach oben über den Vorgänger gezogen. Inhalt zentriert: Zielpunkt des Wegs, Titel, Text, heller Button, Kontaktzeile.

Abschnitte haben `--space-2xl` Innenabstand, knappe Bänder `--space-xl`. Haltung und Fragen sind asymmetrische Zweispalter (1.15 zu 1, 0.8 zu 1.4); das Team ist eine Dreierreihe von Bögen, die zweite und dritte Person treppenartig versetzt. Unterseiten beginnen mit einem Seitenkopf auf Salbei blass, darüber legt sich ein Elfenbein-Blatt mit `-1 * --space-xl` nach oben.

Unter 64rem wird das Menü zum Vollbild auf Elfenbein. Unter 52rem werden alle Zweispalter und das Team einspaltig, die Versätze entfallen. Unter 45rem ordnet das Spielbrett seine Bedienleiste in zwei Zeilen und zeigt Nebenschalter nur als Symbol. Alle Tippflächen sind mindestens 44px hoch.

## Elevation & Depth

Tiefe entsteht über Ton und Übergang, nicht über schwebende Kästen. Schatten sind weich, tief abfallend und grün getönt (Basis `rgb(36 55 46)` oder `rgb(31 42 36)`), nie schwarz. Sie gehören nur Dingen, die auf etwas liegen: Porträts, das Elfenbein-Blatt über dem Seitenkopf, das Infofenster und die Bedienleiste über dem Brett. Das Spielbrett selbst ist echtes 3D mit weichem Schattenwurf.

### Shadow Vocabulary
- **Bogenporträt** (`box-shadow: inset 0 0 0 1px rgb(36 55 46 / 0.08), 0 24px 40px -30px rgb(36 55 46 / 0.5)`): die Porträtbögen im Team.
- **Abzug** (`box-shadow: 0 1px 1px rgb(36 55 46 / 0.12), 0 14px 28px -14px rgb(36 55 46 / 0.2)`): eingeklebte Fotos auf „Über uns“.
- **Blattkante** (`box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.7), 0 -18px 40px -26px rgb(31 42 36 / 0.22)`): obere Kante eines Elfenbein-Blatts über dem Seitenkopf.
- **Schwebendes Fenster** (`box-shadow: 0 1px 1px rgb(31 42 36 / 0.08), 0 26px 50px -26px rgb(31 42 36 / 0.38)`): Infofenster am Spielbrett; die Bedienleiste nutzt eine flachere Fassung mit Unschärfe dahinter.

### Named Rules
**Die Übergangsregel.** Abschnitte trennen sich durch Tonverlauf, nicht durch Kanten, Linien oder Schatten. Inhaltsblöcke bekommen keinen Schatten, keinen Rahmen rundum und keine Karte.

## Shapes

Zwei Formen tragen die Welt: das fast rechtwinklige Etikett und der Rundbogen. Bedienelemente, Felder und Fenster sind kaum gerundet (`rounded.etikett`). Porträts auf der Startseite sind Hochformat-Bögen (4 zu 5, oben `rounded.bogen`, unten 3px); der Abschluss wölbt sich oben; das Logo ist ein Bogen. Punkte (`rounded.punkt`) gibt es nur als Zielpunkt des Wegs und als Ende der Verbindungslinie. Linien sind 1px bis 1.6px stark. Der Weg ist immer eine weiche Kurve, nie ein Zickzack.

## Components

### Buttons
Ein tannengrünes Etikett mit eingelassener Messinglinie.
- **Shape:** kaum gerundet (`rounded.etikett`), mindestens 3.25rem hoch.
- **Primary:** Tannengrün mit Papiertext; die Messinglinie liegt als 1px-Kontur 5px innerhalb der Kante (`gold-soft` mit 75 % Deckkraft). Pfeil rechts.
- **Hover / Focus:** Hintergrund wird `album-800`, die Linie rückt 1px nach außen, der Pfeil wandert 3px. Druck skaliert auf 0.98. Fokus nach der Fokusregel. Hover nur bei feinem Zeiger.
- **Light:** Papier mit tannengrünem Text und Messinglinie (`gold` mit 70 %), für Tannengrün. Hover Elfenbein.
- **Linen:** Salbei dunkel mit Papiertext, Hover `linen-ink`; nur im Infofenster des Spielbretts.

### Textlink
Halbfette Grotesk mit 1px-Unterstrich, der beim Hover nach rechts wegläuft; Pfeil wandert 3px. Zweite Handlung neben dem Button.

### Inputs / Fields
- **Style:** Papierfläche, 1px Linie in dunkler Tinte mit 28 % Deckkraft, kaum gerundet, mindestens 3.25rem hoch, Schrift mindestens 16px. Beschriftung halbfett darüber.
- **Focus:** Rahmen in `linen-ink` plus weicher 3px-Ring.
- **Error:** Rahmen und halbfetter Hinweis in `error-ink`.

### Navigation
Klebender Kopf auf Elfenbein mit 78 % Deckkraft und Unschärfe; nach dem ersten Scrollen eine Haarlinie darunter und eine Messing-Fortschrittslinie an der Unterkante. Links in `ink-muted`, aktiv und beim Hover in `ink` mit einer 1px-Linie, die sich von links zeichnet. Rechts ein kompakter Button. Mobil ein Vollbild-Menü auf Elfenbein mit Serif-Einträgen in 1.875rem zwischen Haarlinien, aktive Seite in `linen-ink`, Einträge gestaffelt um 40ms. Über dem Ladescreen ist der Kopf ausgeblendet.

### Ladescreen
Nur auf der Startseite und nur mit JavaScript. Auf Elfenbein mit hellem Zentrum steht das Platzhalter-Logo (Bogen und Markenname) in blassem Salbei und füllt sich mit einer leicht wogenden Welle von unten mit Tannengrün; die Füllung folgt dem echten Laden. Darunter die Prozentzahl in der Serif und eine 1px-Linie, die sich in Messing füllt. Bei 100 % läuft eine Messingnaht waagerecht durch die Mitte (0.5s), dann teilt sich das Bild: die obere Hälfte fährt nach oben, die untere nach unten (1.05s, `cubic-bezier(0.76, 0, 0.24, 1)`), Logo und Zahl werden mit geteilt. Bei reduzierter Bewegung blendet er nur aus.

### Gezeichneter Weg
Die Signatur der Welt. Im Hero zeichnet sich eine Messingkurve (1.5px) vom Text hinunter ins Brett (2.2s nach dem Aufdecken). Nach dem Brett liegt über allen Abschnitten eine Spur: eine fein gepunktete Linie in Tannengrün mit 10 % Deckkraft und darüber die Messinglinie (1.6px), die sich beim Scrollen bis 62 % der Fensterhöhe zeichnet. Innerhalb eines Abschnitts läuft sie senkrecht am Rand (Seite je Abschnitt gesetzt, links oder rechts im Wechsel), in den Abständen zwischen den Abschnitten schwingt sie in einem S-Bogen hinüber, sodass sie nie Text kreuzt. Sie endet im Zielpunkt des Abschlusses (14px, `gold-soft`, mit 6px Hof). Schmal läuft sie dicht am linken Rand. Bei reduzierter Bewegung steht sie sofort ganz.

### Spielbrett
Echtzeit-3D (three.js) auf Leinengrund, mit weichem Licht von oben und Nebel in die Tiefe. Ein breiter, geschwungener Weg in mattem Salbei mit Messingkanten liegt auf hellem Leinen und läuft in weiten Kurven von hinten nach vorn. Die Felder sind flache Medaillons: Start in Sand mit Messingring, Zwischenfelder in Porzellan, Lebensabschnitte in tannengrünem Lack mit Messinggravur, Ziel in Salbei. Die Drehscheibe hat vier Felder (Tannengrün, Elfenbein, Salbei, Sand), getrennt durch Messinglinien. Oben links Titel und Hinweis, unten mittig Bedienleiste auf Papier mit 88 % Deckkraft; das Infofenster ist ein Papierblatt mit innerer Messinglinie und einer Messing-Verbindungslinie zum Feld. Ohne WebGL oder JavaScript bleibt die Liste aller Stationen als Inhalt stehen.

### Team als Bögen
Drei Porträts als Rundbögen in Salbeigrau, treppenartig versetzt, darunter Name in der Serif (Tannengrün) und Rolle in `ink-muted`. Ohne Foto steht kursiv „Porträt folgt“ im Bogen. Auf „Über uns“ erscheinen die Porträts als eingeklebte Abzüge mit Messing-Fotoecken, leicht gedreht.

### Häufige Fragen
Aufklappbare Zeilen zwischen Haarlinien, Frage in der Serif in Tannengrün, Plus-Symbol in Messing, das sich beim Öffnen um 45 Grad dreht. Hover in Salbei dunkel.

### Handlungsband
Helles Band (`section--tight`), das von Elfenbein zu Sand verläuft. Überschrift in Tannengrün, Text in `ink-muted`, Hauptbutton rechts; schmal untereinander. Schließt die Unterseiten ab.

### Bewegung
Easing `--ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`) für fast alles, `--ease-in-out` für Linien und Seitenwechsel. Einblenden: Text 0.9s aus 1.25rem Versatz, gestaffelt um 90ms; Überschriften steigen 1.1s hinter einer Maske auf; Linien zeichnen sich 1.2s von links. Seitenwechsel: die alte Seite tritt zurück, die neue schiebt sich von unten darüber (0.55s). Alles nur bei `prefers-reduced-motion: no-preference`.

## Do's and Don'ts

### Do:
- **Do** lass jeden Abschnitt vom Ton seines Vorgängers (`--prev`) in seinen eigenen (`--bg`) verlaufen und wechsle zwischen Salbei blass, Nebelblau, Sand und Elfenbein.
- **Do** setze Überschriften, Buttons und die eine dunkle Fläche in Tannengrün (`fir`).
- **Do** nutze Messing nur als Linie, Ring, Ecke, Punkt oder Symbol; auf Tannengrün in `gold-soft`.
- **Do** führe den Weg als weiche Messingkurve, die sich beim Scrollen zeichnet und nie Text kreuzt.
- **Do** zeige Menschen als Rundbögen oder eingeklebte Abzüge; ohne Foto mit „Porträt folgt“.
- **Do** setze den Fokusrahmen in Tannengrün auf hellem Grund und in hellem Messing auf Tannengrün.

### Don't:
- **Don't** setze Kicker: keine kleine Zeile, kein Etikett, keine Versalzeile über einer Überschrift.
- **Don't** mach außer dem Abschluss der Startseite und dem Footer eine Fläche dunkel.
- **Don't** trenne Abschnitte mit harten Farbkanten, Linien oder Schatten.
- **Don't** verwende Messing als Fläche oder Textfarbe für Fließtext.
- **Don't** baue Karten: keine Inhaltskästen mit Schatten, Rundung oder Rahmen rundum.
- **Don't** verwende das Wort „Finanzberatung“, weder in Texten noch in Titeln, Alt-Texten oder Metadaten.
