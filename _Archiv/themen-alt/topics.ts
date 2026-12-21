/**
 * Archiv (21.12.2026): die sechs Themen vor der Umstellung auf die fünf Themen
 * Altersvorsorge, Investment, Gesundheitsversorgung, Immobilien, Absicherung.
 * Stammte aus src/data/site.ts. Wird nicht mehr importiert.
 */
import type { Topic } from '../../src/data/site';

/** Vorläufige Themen. Noch nicht als Leistungen des Kunden bestätigt. */
export const topicsAlt: Topic[] = [
  {
    id: 'vermoegensaufbau',
    title: 'Vermögensaufbau',
    moment: 'Wenn am Monatsende etwas übrig bleibt',
    summary: 'Aus regelmäßigen Beträgen mit der Zeit etwas Eigenes aufbauen, mit einem Plan, der zu Ihrem Alltag passt.',
    details: [
      'Wir schauen gemeinsam, was Sie zur Seite legen können, ohne dass es im Alltag drückt, und wofür das Geld später da sein soll.',
      '[Konkretes Vorgehen und Angebot des Teams ergänzen.]',
    ],
    questions: ['Wie viel möchte ich monatlich zurücklegen?', 'Wann brauche ich das Geld wieder?', 'Wie viel Schwankung halte ich aus?'],
  },
  {
    id: 'zukunftsplanung',
    title: 'Zukunftsplanung',
    moment: 'Wenn große Pläne konkret werden',
    summary: 'Eigene Wohnung, Familie, Auszeit oder Selbstständigkeit: Ziele ordnen und einen Weg dorthin finden.',
    details: [
      'Ob Eigenheim, Kinder oder ein Jahr Auszeit: Wir sortieren Ihre Ziele nach Zeitpunkt und Bedeutung und machen sichtbar, was dafür nötig ist.',
      '[Konkretes Vorgehen und Angebot des Teams ergänzen.]',
    ],
    questions: ['Welche Ziele habe ich in den nächsten zehn Jahren?', 'Was hat Vorrang?', 'Was passiert, wenn sich Pläne ändern?'],
  },
  {
    id: 'absicherung',
    title: 'Absicherung',
    moment: 'Wenn andere sich auf Sie verlassen',
    summary: 'Die Risiken absichern, die wirklich wehtun würden, und auf das verzichten, was Sie nicht brauchen.',
    details: [
      'Wir prüfen, welche Risiken für Sie und Ihre Familie existenziell wären, und schauen ehrlich, welcher Schutz sinnvoll ist und welcher nicht.',
      '[Konkretes Vorgehen und Angebot des Teams ergänzen.]',
    ],
    questions: ['Was wäre, wenn ich nicht mehr arbeiten kann?', 'Ist meine Familie abgesichert?', 'Zahle ich für Dinge, die ich nicht brauche?'],
  },
  {
    id: 'altersvorsorge',
    title: 'Altersvorsorge',
    moment: 'Wenn Sie heute an später denken',
    summary: 'Früh anfangen, verständlich planen und regelmäßig nachjustieren, damit später genug da ist.',
    details: [
      'Je früher Sie beginnen, desto mehr Spielraum haben Sie. Wir zeigen verständlich, welche Wege es gibt und was davon zu Ihnen passt.',
      '[Konkretes Vorgehen und Angebot des Teams ergänzen.]',
    ],
    questions: ['Wie viel brauche ich im Alter?', 'Welche Lücke bleibt?', 'Welche Förderungen passen zu mir?'],
  },
  {
    id: 'strategien',
    title: 'Individuelle Strategien',
    moment: 'Wenn Standardlösungen nicht passen',
    summary: 'Keine Lösung von der Stange: ein Plan, der Ihre Ziele, Ihr Tempo und Ihre Situation berücksichtigt.',
    details: [
      'Jede Lebenslage ist anders. Wir verbinden die einzelnen Themen zu einem Plan, der als Ganzes zu Ihnen passt.',
      '[Konkretes Vorgehen und Angebot des Teams ergänzen.]',
    ],
    questions: ['Passt mein bisheriger Plan noch?', 'Wie hängen meine Verträge zusammen?', 'Wo kann ich vereinfachen?'],
  },
  {
    id: 'begleitung',
    title: 'Langfristige Begleitung',
    moment: 'Wenn sich das Leben verändert',
    summary: 'Ein fester Ansprechpartner über viele Jahre, der Ihren Plan kennt und ihn mit Ihnen anpasst.',
    details: [
      'Heirat, Kinder, neuer Job, Umzug: Ihr Plan sollte mitwachsen. Wir bleiben ansprechbar und schauen regelmäßig gemeinsam darauf.',
      '[Konkretes Vorgehen und Angebot des Teams ergänzen.]',
    ],
    questions: ['Wer ist mein Ansprechpartner?', 'Wie oft schauen wir gemeinsam drauf?', 'Was passiert bei Veränderungen?'],
  },
];

