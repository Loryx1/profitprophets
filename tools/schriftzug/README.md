# Schriftzug für die Goldlinie im Hero

Erzeugt `src/scripts/hero/willkommen.ts`: Umriss eines Worts in einer Schreibschrift plus Stiftzüge in Schreibreihenfolge, die den Umriss als Maske freilegen.

## Ablauf
1. Leeren Arbeitsordner anlegen, darin:
   `npm install opentype.js playwright-core @fontsource/great-vibes`
   (andere Schrift: das passende `@fontsource/<name>`-Paket). Microsoft Edge muss installiert sein.
2. `trace.mjs` und `emit.mjs` hineinlegen.
3. `node trace.mjs great-vibes Willkommen` setzt das Wort, rastert es, dünnt es auf eine Mittellinie aus und sucht den Stiftweg (von links, an Kreuzungen geradeaus, Spitzen hin und zurück). Ergebnis: `trace-great-vibes.json` und eine Vorschau `trace-great-vibes.svg` mit nummerierten Zügen.
4. Vorschau ansehen: Reihenfolge der Nummern sollte der Schreibrichtung folgen.
5. `node emit.mjs trace-great-vibes.json <Projekt>/src/scripts/hero/willkommen.ts`

## Hinweise
- Schrift: Great Vibes (Robert Leuschke, TypeSETit), SIL Open Font License 1.1.
- Die frühere Fassung mit der Einlinien-Schrift EMS Allure liegt in `_Archiv/schriftzug-ems/`.
