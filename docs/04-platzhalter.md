# Platzhalter, offene Punkte und Foto-Shotlist

Alle Platzhalter stehen in `src/data/site.ts` (eckige Klammern) und sind auf der Seite hinterlegt markiert.

## Vom Kunden zu liefern
| Nr. | Was | Wo |
|---|---|---|
| N1 | ~~Firmen- bzw. Markenname~~ erledigt: The Profit Prophets (21.12.2026) | `site.name` |
| L1 | Logo (Vektor, SVG oder PDF) | Header (`Wordmark.astro`), Footer, Favicon, Ladescreen (`Loader.astro`, Platzhalter-Bogen) |
| SB1 | Zwischenfelder des Spielbretts (Lebensereignisse) bestätigen oder ersetzen | `src/data/board.ts` |
| SB2 | Vier Spielfiguren (Sparschwein, Haus, Auto, Bankgebäude) abnehmen; bei Bedarf fertige 3D-Modelle (GLB) liefern | `src/data/board.ts`, `src/scripts/board/scene.ts` |
| SB3 | Kurztexte der Lebensabschnitte und der fünf Themen, Details der Detailseiten `/themen/<id>/` | `src/data/site.ts` (`topics`), `src/data/board.ts` |
| KA1 | Karriereseite: wen das Team sucht, was es bietet, Bewerbungsweg bestätigen; Satz unter dem freien Porträt auf „Über uns“ | `src/pages/karriere.astro`, `src/pages/ueber-uns.astro` |
| T1–T3 | Name, Position, Schwerpunkt, Kurzsatz, persönliche Beschreibung, Bildunterschrift je Person | `team` |
| T4 | Optionale Direktwahl und E-Mail je Person | `team[].phone/email` |
| K1 | Telefon, E-Mail, Adresse, Erreichbarkeit | `site.contact` |
| K2 | Ort für „Termine in [Ort]“ | `src/pages/index.astro` |
| K3 | Antwortzeit auf Anfragen | `src/scripts/form.ts` (Erfolgsmeldung) |
| S1 | Leistungen bestätigen, anpassen, Texte zum Vorgehen | `topics` |
| A1 | Ablauf mit echtem Geschäftsablauf abgleichen, Dauer des Erstgesprächs (Kosten: kostenlos, bestätigt) | `process`, Abschluss auf der Startseite |
| W1 | Werte und gemeinsame Motivation in eigenen Worten | `values`, `ueber-uns.astro` |
| F1 | ~~FAQ~~ erledigt nach Vorgabe (21.12.2026); Standorte Heilbronn und Stuttgart auch in Kontaktdaten eintragen | `faq`, `site.contact` |
| R1 | Echte Kundenstimmen mit schriftlicher Einwilligung | `testimonials` |
| SM | Links zu Instagram/LinkedIn (oder Einträge entfernen) | `site.social` |
| B1 | Optional: Online-Terminbuchung (URL) | `site.booking.url` |
| RT | Impressum, Datenschutzerklärung, Erstinformation, Pflichtangaben im Footer (Erlaubnis, Vermittlerregister, Kammer) | `src/pages/impressum.astro`, `datenschutz.astro`, `erstinformation.astro`, `Footer.astro` |
| D1 | Domain | `astro.config.mjs` (`site`), `robots.txt` |
| M1 | Empfänger- und Absenderadresse fürs Formular | `public/kontakt.php` |

## Foto-Shotlist
1. Drei Einzelporträts im Hochformat (4:5), gleiches Licht, ruhiger dunkler oder warmer Hintergrund, natürlicher Blick. Mindestens 1600 px Höhe.
2. Ein gemeinsames Teamfoto (optional, für „Über uns“), gern in echter Umgebung (Büro, Besprechungstisch).
3. Optional: Detailaufnahmen aus dem Arbeitsalltag (Gespräch am Tisch, Hände mit Unterlagen), keine Stockfotos.

## Vor Livegang
- `site.draft = false`, `robots.txt` ersetzen, Domain eintragen.
- Rechtstexte vom Kunden, Prüfhinweise entfernen.
- Formularversand auf dem echten Webspace testen (PHP ≥ 8.1, Mail).
- Lighthouse mobil messen (Ziel ≥ 95 in allen Bereichen).
