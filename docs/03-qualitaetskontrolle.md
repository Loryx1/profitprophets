# Qualitätskontrolle – Entwurf 30.11.2026

| Prüfung | Ergebnis |
|---|---|
| Build (`npm run build`) | 9 Seiten, keine Fehler |
| `Werkzeuge/qa-check.mjs` | Keine Probleme (Links, Alt-Texte, Überschriften, Meta, Labels) |
| Verbotenes Wort im Build, Quellcode, `public/` | nicht gefunden |
| Horizontales Scrollen bei 390 px und 1440 px | keins (Start, Über uns, Leistungen, Kontakt) |
| Konsole (Edge, Desktop und Mobil) | keine Fehler |
| Impeccable-Detektor | keine Befunde |
| Lighthouse mobil, Startseite (lokaler Build) | Leistung 98 · Barrierefreiheit 96 · Best Practices 100 · SEO 66 (nur wegen `noindex` im Entwurf). Gefundene Punkte (Kontrast der „Platzhalter“-Marke, Name der Wortmarke) behoben. |
| Formular | Leere Pflichtfelder: sechs verständliche Meldungen, Fokus aufs erste Feld. Gültige Eingabe ohne Server: ehrliche Fehlermeldung, Eingaben bleiben erhalten, kein vorgetäuschter Erfolg. |
| Intro | Läuft in etwa 3,8 s, Einzelbilder geprüft (`.impeccable/review/intro-*.png`). Überspringen per Button, Taste, Klick, Scrollen. Kein Intro bei reduzierter Bewegung. |
| `kontakt.php` | Lokal nicht testbar (kein PHP). Auf dem Webspace testen. |

Screenshots: `docs/screenshots-entwurf/` (1440 und 390 px).

## Fassung 2 (Kinofahrt mit 3D), 30.11.2026
| Prüfung | Ergebnis |
|---|---|
| Build, QA-Skript, verbotenes Wort | ohne Befund |
| Konsole (Edge, Desktop 1440 und Mobil 390, Intro und Scroll-Durchlauf) | keine Fehler |
| Horizontales Scrollen | keins (Team-Fotos vor dem Ablegen werden mit `overflow-x: clip` abgefangen) |
| Lighthouse mobil, Startseite mit Intro (Edge mit GPU, lokaler Build) | Leistung 75 · Barrierefreiheit 96 · Best Practices 100 · SEO 66 (nur `noindex`). FCP 2,2 s, LCP 3,2 s, TBT 580 ms, CLS 0 |
| Hausziel Lighthouse ≥ 95 | **auf der Startseite nicht erreicht**: three.js (~129 kB gz) und das Kompilieren der Shader kosten Zeit. Unterseiten laden kein 3D. Mit `--disable-gpu` gemessen fällt der Wert auf ~50 (Software-WebGL) – nicht aussagekräftig. |
| Barrierefreiheit | Wort-für-Wort-Text: voller Text für Screenreader in `visually-hidden`, Wortspuren `aria-hidden`. Lighthouse meldet die gedimmten Wörter vor dem Aufleuchten als Kontrastfehler (gewollter Zwischenzustand). |
| Intro- und Scroll-Einzelbilder | `.impeccable/review/intro-*.png`, `.impeccable/review/scroll/` |
