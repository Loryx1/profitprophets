# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro 5, statischer Build (Hausstandard laut `Rahmenbedingungen/05-technik.md`). Schriften lokal über Fontsource, Kontaktformular über `public/kontakt.php`, Inhalte zentral in `src/data/`. Fassung 2: three.js für Intro und Münzen-Reise (nur Startseite), GSAP ScrollTrigger + Lenis für Scroll-Kapitel (vom Nutzer gewählt). Prototyp D „Spielbrett“ (dieser Ordner): three.js nur für das interaktive Spielbrett auf der Startseite; Intro und Münzen-Reise sind archiviert (`_Archiv/schlitz-intro/`).

## Users

- Junge Berufstätige (etwa 25–40) beim ersten bewussten Vermögensaufbau, Berufseinstieg, erstes eigenes Geld zur Seite legen.
- Familien, die Absicherung und Zukunft für Kinder und Partner planen.
- Situation: informieren sich abends oder unterwegs, oft am Handy, bevor sie überhaupt Kontakt aufnehmen. Wollen erst prüfen, ob die Menschen sympathisch und seriös sind.
- Job: sich ein Bild vom Team machen, verstehen, worum es geht, ohne Druck einen ersten Termin anfragen.
- Zweite Gruppe: Bestandskunden, die schnell Kontakt oder Termin finden wollen.

## Product Purpose

Zentrale digitale Anlaufstelle eines selbstständigen Beraters mit zwei Teammitgliedern rund um Vermögensaufbau, Vorsorge und Absicherung. Erfolg: Besucher fassen Vertrauen und stellen eine Terminanfrage.

## Positioning

Drei Menschen, keine Institution: persönlich erreichbar, ambitioniert, langfristige Begleitung statt Produktverkauf. (Vorläufig, vom Kunden zu bestätigen.)

## Operating Context

- Erstkontakt meist über Empfehlung oder Social Media, dann Besuch der Website.
- Terminanfrage per Formular; spätere Anbindung eines externen Buchungssystems möglich.

## Capabilities and Constraints

- Das Wort „Finanzberatung“ darf nirgends vorkommen (sichtbarer Text, Buttons, Meta, SEO). Branche nur über Themen, Bildsprache und Ton vermitteln.
- Leistungsthemen sind Platzhalter: Vermögensaufbau, Zukunftsplanung, Absicherung, Altersvorsorge, individuelle Strategien, langfristige Begleitung. Nicht bestätigt.
- Ablauf (Kontakt, Erstgespräch, Analyse, Strategie, Begleitung) ist vorläufig.
- Formular darf keinen Erfolg vortäuschen, wenn nichts versendet wurde.
- Seitenaufbau: Mehrseiter (Start, Über uns, Leistungen, Kontakt; Kundenstimmen als Abschnitt mit Anker).
- Pflichtangaben für Vermittler (Erstinformation, Vermittlerregister) nur als Platzhalter vorsehen, nicht formulieren.

## Brand Commitments

- Noch kein Name, kein Logo, kein Corporate Design.
- Vom Kunden vorgegeben: Farbwelt aus Schwarz/Anthrazit, warmen Weiß- und Cremetönen, Bordeaux/Burgunder und dezentem Gold. Wechsel aus dunklen und hellen Flächen (bestätigt).
- Intro (Fassung 2, Prototypen A–C): Sparschwein, das sich an einer Goldnaht öffnet und Münzen freigibt (bestätigt). Einmal pro Sitzung, überspringbar, `prefers-reduced-motion` respektieren.
- Prototyp D (09.12.2026, vom Nutzer gewählt): statt Sparschwein ein Ladescreen mit Platzhalter-Logo, das sich von unten weiß füllt, danach ein interaktives 3D-Spielbrett der Lebensabschnitte. Luxuriös, nicht nach Plastik.
- Ansprache „Sie“, Ton freundlich, direkt, bodenständig, nicht verkäuferisch.

## Evidence on Hand

Keine. Es gibt keine Fotos, Texte, Bewertungen, Kontaktdaten oder Auszeichnungen. Nichts davon erfinden: Kundenstimmen, Zahlen, Qualifikationen, Renditen bleiben klar markierte Platzhalter.

## Product Principles

1. Menschen vor Produkten: das Team ist der Grund, Kontakt aufzunehmen.
2. Ruhe statt Druck: keine Verkaufsrhetorik, keine Versprechen.
3. Jeder Platzhalter ist als solcher erkennbar und an einer Stelle austauschbar.
4. Der Weg zum Termin ist auf jeder Seite einen Klick entfernt.

## Accessibility & Inclusion

WCAG 2.2 AA (Hausstandard). Intro darf Bedienung nie blockieren, Tastatur und Screenreader überspringen es sofort.
