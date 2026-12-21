/**
 * Spielbrett auf der Startseite (Prototyp D).
 *
 * Felder in Spielreihenfolge (Vorgabe des Kunden, 21.12.2026):
 * `stage` = Lebensabschnitt (grün mit Gold), `topic` = Thema (Gold mit Grün, mit Detailseite),
 * abwechselnd, dazwischen je ein `filler` (Lebensereignis ohne Aussage über das Team).
 * Das letzte Feld des Stamms ist die Abzweigung: dort teilt sich der Weg in zwei Arme
 * mit je einem Ziel (`branch`). Die Ziele stehen am Ende der Liste.
 * Die Themen verweisen auf `topics` in `site.ts`.
 */
import { topics } from './site';

export type FieldKind = 'start' | 'filler' | 'stage' | 'topic' | 'goal';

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
  /** Nur Ziele: auf welchem Arm der Abzweigung das Feld liegt. */
  branch?: 'kunde' | 'bewerber';
};

const topic = (id: string, icon: string): Field => {
  const t = topics.find((x) => x.id === id)!;
  return { kind: 'topic', label: t.title, title: t.title, moment: t.moment, text: t.summary, href: `/themen/${t.id}/`, icon };
};
const filler = (label: string, icon: string, title: string, text: string): Field => ({ kind: 'filler', label, icon, title, text });

export const fields: Field[] = [
  { kind: 'start', label: 'Start', icon: 'flag', title: 'Hier beginnt Ihr Weg', text: 'Gehen Sie zum nächsten Feld. Ihre Figur geht Schritt für Schritt durch die Lebensabschnitte.' },
  filler('Abschluss', 'diploma', 'Geschafft', 'Die Schulzeit ist vorbei. Und jetzt?'),
  { kind: 'stage', label: 'Azubis & Studierende', icon: 'cap', title: 'Azubis und Studierende', moment: 'Der Start ins eigene Leben', text: 'Das erste eigene Geld, oft noch nicht viel davon. Gerade jetzt lohnt sich ein klarer Plan.' },
  filler('Erstes Gehalt', 'coin', 'Das erste Gehalt', 'Zum ersten Mal Geld, das Sie selbst verdient haben.'),
  topic('altersvorsorge', 'hourglass'),
  filler('Umzug', 'key', 'Die eigene Wohnung', 'Ein Schlüssel, der nur Ihnen gehört.'),
  { kind: 'stage', label: 'Arbeitnehmer', icon: 'briefcase', title: 'Arbeitnehmerinnen und Arbeitnehmer', moment: 'Mitten im Berufsleben', text: 'Fester Job, festes Gehalt: ein guter Zeitpunkt, Ziele zu ordnen und Lücken zu schließen.' },
  filler('Reise', 'mountain', 'Einmal weit weg', 'Zeit für etwas, das man nicht vergisst.'),
  topic('investment', 'sprout'),
  filler('Zu zweit', 'rings', 'Zusammen leben', 'Aus „ich“ wird langsam „wir“.'),
  { kind: 'stage', label: 'Beamte & Öffentlicher Dienst', icon: 'dome', title: 'Beamte und öffentlicher Dienst', moment: 'Sicherer Job, eigene Regeln', text: 'Im öffentlichen Dienst gelten bei Versorgung und Absicherung eigene Regeln, die man kennen sollte.' },
  filler('Nachwuchs', 'stroller', 'Familie wächst', 'Plötzlich sind Sie zu dritt.'),
  topic('gesundheitsversorgung', 'heart'),
  filler('Neuer Job', 'city', 'Ein neuer Abschnitt', 'Neue Aufgabe, neue Stadt oder beides.'),
  { kind: 'stage', label: 'Unternehmen', icon: 'factory', title: 'Unternehmerinnen und Unternehmer', moment: 'Verantwortung für mehr als sich selbst', text: 'Wer ein Unternehmen führt, plant für sich, die Familie und oft auch für andere mit.' },
  filler('Neues Auto', 'car', 'Eine große Anschaffung', 'Etwas, auf das Sie lange gespart haben.'),
  topic('immobilien', 'house'),
  filler('Kinder ziehen aus', 'birds', 'Mehr Zeit für sich', 'Das Haus wird ruhiger, die Pläne nicht.'),
  topic('absicherung', 'umbrella'),
  filler('Letzter Arbeitstag', 'sunset', 'Der letzte Arbeitstag', 'Ein Abschied und ein Anfang zugleich.'),
  { kind: 'stage', label: 'Kontakt / Bewerber', icon: 'fork', title: 'Kunde oder Bewerber?', moment: 'Hier teilt sich der Weg', text: 'Werden Sie Kunde oder Bewerber? Wählen Sie Ihren Weg.' },
  {
    kind: 'goal',
    branch: 'kunde',
    label: 'Kunde',
    icon: 'star',
    title: 'Ihr nächster Schritt',
    text: 'Der Weg auf dem Brett ist ein Beispiel. Ihren eigenen gehen wir gemeinsam an, in einem ersten Gespräch.',
    href: '/kontakt/#anfrage',
    cta: 'Erstgespräch anfragen',
  },
  {
    kind: 'goal',
    branch: 'bewerber',
    label: 'Bewerber',
    icon: 'compass',
    title: 'Ihr Platz im Team',
    text: 'Sie denken, Sie passen zu uns? Melden Sie sich!',
    href: '/karriere/',
    cta: 'Zur Karriereseite',
  },
];

/** Index der Abzweigung (letztes Feld ohne `branch`) und Wegnachbarn. */
export const FORK = fields.findIndex((f) => f.branch) - 1;
export const isGoal = (i: number) => !!fields[i]?.branch;
/** Felder, die von `i` aus vorwärts erreichbar sind (an der Abzweigung zwei). */
export const nextOf = (i: number): number[] =>
  i === FORK ? fields.map((f, j) => (f.branch ? j : -1)).filter((j) => j >= 0) : isGoal(i) ? [] : [i + 1];
/** Feld davor (von einem Ziel zurück zur Abzweigung). */
export const prevOf = (i: number): number | null => (isGoal(i) ? FORK : i > 0 ? i - 1 : null);
/** Schritte bis zum Ziel, für „Feld x von y“. */
export const STEPS = FORK + 2;
export const stepNo = (i: number) => (isGoal(i) ? STEPS : i + 1);

/** Vier Spielfiguren. Reihenfolge wie auf der Drehscheibe. */
export const pieces = [
  { id: 'sparschwein', name: 'Sparschwein' },
  { id: 'haus', name: 'Haus' },
  { id: 'auto', name: 'Auto' },
  { id: 'bank', name: 'Bankgebäude' },
] as const;
