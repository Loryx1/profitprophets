# Schriftzug für die Goldlinie im Hero

Erzeugt `src/scripts/hero/willkommen.ts` aus der Einlinien-Schrift EMS Allure (SIL OFL, aus dem npm-Paket `hersheytext`).

1. In einem leeren Ordner: `npm install hersheytext`, beide Skripte hineinlegen.
2. `node word.mjs EMSAllure Willkommen` legt die Glyphen nebeneinander (`EMSAllure-Willkommen.json`, Vorschau `.svg`).
3. `node build.mjs` verbindet die Striche in Schreibreihenfolge, glättet sie und schreibt `willkommen.json` plus `preview.svg`.
4. Inhalt von `willkommen.json` nach `src/scripts/hero/willkommen.ts` übernehmen.

Für ein anderes Wort muss die Strichreihenfolge in `build.mjs` (`runs`) neu gesetzt werden: welche Striche verbunden sind und wo der Stift abhebt.
