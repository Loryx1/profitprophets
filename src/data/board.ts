/**
 * Spielbrett auf der Startseite (Prototyp D).
 *
 * Felder in Spielreihenfolge. `life` = Lebensabschnitt mit Thema und Detailseite,
 * `filler` = kleines Zwischenfeld ohne Detailseite, `start` und `goal` rahmen den Weg.
 * Die Zwischenfelder sind gestalterische Platzhalter (Lebensereignisse ohne Aussage
 * über das Team) und mit dem Kunden abzustimmen. Die Lebensabschnitte verweisen auf
 * die Themen in `site.ts`.
 */
import { topics } from './site';

export type FieldKind = 'start' | 'filler' | 'life' | 'goal';

export type Field = {
  kind: FieldKind;
  /** Kurzes Wort auf dem Feld selbst (Gravur). */
  label: string;
  /** Überschrift im Infofenster. */
  title: string;
  /** Kursive Beschriftung unter der Überschrift. */
  moment?: string;
  /** Sehr kurze Zusammenfassung (ein bis zwei Sätze). */
  text: string;
  /** Ziel des Buttons „Mehr erfahren“. */
  href?: string;
  /** Beschriftung des Buttons, falls abweichend. */
  cta?: string;
  /** Symbol auf dem Feld (gezeichnet in scripts/board/scene.ts). */
  icon: string;
};

const life = (id: string, moment: string, icon: string): Field => {
  const t = topics.find((x) => x.id === id)!;
  return { kind: 'life', label: t.title, title: t.title, moment, text: t.summary, href: `/themen/${t.id}/`, icon };
};

export const fields: Field[] = [
  { kind: 'start', label: 'Start', icon: 'flag', title: 'Hier beginnt Ihr Weg', text: 'Gehen Sie zum nächsten Feld. Ihre Figur geht Schritt für Schritt durch die Lebensabschnitte.' },
  { kind: 'filler', label: 'Erster Job', icon: 'briefcase', title: 'Der erste Arbeitstag', text: 'Alles ist neu, auch das erste eigene Gehalt.' },
  life('vermoegensaufbau', 'Das erste eigene Geld', 'sprout'),
  { kind: 'filler', label: 'Umzug', icon: 'key', title: 'Die eigene Wohnung', text: 'Ein Schlüssel, der nur Ihnen gehört.' },
  { kind: 'filler', label: 'Reise', icon: 'mountain', title: 'Einmal weit weg', text: 'Zeit für etwas, das man nicht vergisst.' },
  life('zukunftsplanung', 'Große Pläne werden konkret', 'compass'),
  { kind: 'filler', label: 'Zu zweit', icon: 'rings', title: 'Zusammen leben', text: 'Aus „ich“ wird langsam „wir“.' },
  life('absicherung', 'Andere verlassen sich auf Sie', 'umbrella'),
  { kind: 'filler', label: 'Neuer Job', icon: 'city', title: 'Ein neuer Abschnitt', text: 'Neue Aufgabe, neue Stadt oder beides.' },
  { kind: 'filler', label: 'Zuhause', icon: 'house', title: 'Ankommen', text: 'Ein Ort, an dem man bleiben möchte.' },
  life('strategien', 'Das Leben passt nicht mehr in Standards', 'fork'),
  { kind: 'filler', label: 'Kinder ziehen aus', icon: 'birds', title: 'Mehr Zeit für sich', text: 'Das Haus wird ruhiger, die Pläne nicht.' },
  life('altersvorsorge', 'Die Weichen für später', 'hourglass'),
  { kind: 'filler', label: 'Letzter Tag', icon: 'sunset', title: 'Der letzte Arbeitstag', text: 'Ein Abschied und ein Anfang zugleich.' },
  life('begleitung', 'Und dann? Wir bleiben.', 'anchor'),
  {
    kind: 'goal',
    label: 'Ziel',
    icon: 'star',
    title: 'Ihr nächster Schritt',
    text: 'Der Weg auf dem Brett ist ein Beispiel. Ihren eigenen gehen wir gemeinsam an, in einem ersten Gespräch.',
    href: '/kontakt/#anfrage',
    cta: 'Erstgespräch anfragen',
  },
];

/** Vier Spielfiguren (Platzhalter). Nur Form und Material unterscheiden sich. */
export const pieces = [
  { id: 'messing', name: 'Messing' },
  { id: 'tanne', name: 'Tanne' },
  { id: 'porzellan', name: 'Porzellan' },
  { id: 'nebelblau', name: 'Nebelblau' },
] as const;
