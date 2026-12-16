/**
 * Zentrale Inhalte der Website.
 *
 * Alles, was in eckigen Klammern steht, ist ein Platzhalter und muss vor dem
 * Livegang durch echte Angaben ersetzt werden. Nichts davon ist mit dem Kunden
 * abgestimmt. Das verbotene Branchenwort (siehe PRODUCT.md) darf nirgends auftauchen.
 */

export const site = {
  /** Firmenname, solange es keinen gibt: Platzhalter. */
  name: '[Markenname]',
  /** Kurzer Zusatz unter dem Namen (Wortmarke im Header). */
  claim: 'Vermögen · Vorsorge · Absicherung',
  /** Standard-Beschreibung für Suchmaschinen. */
  description:
    'Drei Menschen, die Sie bei Vermögensaufbau, Vorsorge und Absicherung begleiten. Persönlich, verständlich und über viele Jahre. Jetzt ein erstes Gespräch anfragen.',
  /** Entwurfsmodus: zeigt die Entwurfsleiste und setzt noindex. Vor Livegang auf false. */
  draft: true,

  contact: {
    phone: '[Telefonnummer]',
    phoneHref: null as string | null, // z. B. 'tel:+497261000000'
    email: '[E-Mail-Adresse]',
    emailHref: null as string | null, // z. B. 'mailto:hallo@example.com'
    street: '[Straße und Hausnummer]',
    city: '[PLZ Ort]',
    hours: '[Erreichbarkeit, z. B. Mo–Fr nach Vereinbarung]',
  },

  /**
   * Terminbuchung: Ist eine URL hinterlegt (z. B. Calendly, Cal.com, Microsoft
   * Bookings), zeigt die Kontaktseite zusätzlich einen Link zur Online-Buchung.
   */
  booking: {
    url: null as string | null,
    label: 'Termin online buchen',
  },

  /** Ziel des Kontaktformulars (PHP-Skript auf dem Webspace). */
  formEndpoint: '/kontakt.php',

  social: [
    { label: 'Instagram', href: null as string | null },
    { label: 'LinkedIn', href: null as string | null },
  ],

  nav: [
    { label: 'Startseite', href: '/' },
    { label: 'Über uns', href: '/ueber-uns/' },
    { label: 'Leistungen', href: '/leistungen/' },
    { label: 'Kundenstimmen', href: '/#kundenstimmen' },
    { label: 'Kontakt', href: '/kontakt/' },
  ],

  legal: [
    { label: 'Impressum', href: '/impressum/' },
    { label: 'Datenschutz', href: '/datenschutz/' },
    { label: 'Erstinformation', href: '/erstinformation/' },
  ],
};

export type TeamMember = {
  id: string;
  name: string;
  role: string;
  focus: string;
  /** Kurzer Satz für die Startseite. */
  short: string;
  /** Persönliche Beschreibung für „Über uns“. */
  bio: string[];
  /** Ein persönlicher Satz, kursiv als Bildunterschrift. */
  caption: string;
  /** Später: importiertes Bild aus src/assets/team/. */
  photo: ImageMetadata | null;
  phone: string | null;
  email: string | null;
};

export const team: TeamMember[] = [
  {
    id: 'person-1',
    name: '[Vorname Nachname]',
    role: '[Gründer und Inhaber]',
    focus: '[Schwerpunkt, z. B. Vermögensaufbau und Strategie]',
    short: '[Ein Satz, warum diese Person das macht.]',
    bio: [
      '[Persönliche Beschreibung, zwei bis vier Sätze: Werdegang, Motivation, was diese Person an der Arbeit mit Menschen schätzt.]',
      '[Optional ein privater Satz, der nahbar macht: Familie, Verein, Heimatort.]',
    ],
    caption: '[Unterschrift zum Porträt]',
    photo: null,
    phone: null,
    email: null,
  },
  {
    id: 'person-2',
    name: '[Vorname Nachname]',
    role: '[Position im Team]',
    focus: '[Schwerpunkt, z. B. Absicherung für Familien]',
    short: '[Ein Satz, warum diese Person das macht.]',
    bio: [
      '[Persönliche Beschreibung, zwei bis vier Sätze: Werdegang, Motivation, Arbeitsweise.]',
      '[Optional ein privater Satz.]',
    ],
    caption: '[Unterschrift zum Porträt]',
    photo: null,
    phone: null,
    email: null,
  },
  {
    id: 'person-3',
    name: '[Vorname Nachname]',
    role: '[Position im Team]',
    focus: '[Schwerpunkt, z. B. Vorsorge und Ruhestand]',
    short: '[Ein Satz, warum diese Person das macht.]',
    bio: [
      '[Persönliche Beschreibung, zwei bis vier Sätze: Werdegang, Motivation, Arbeitsweise.]',
      '[Optional ein privater Satz.]',
    ],
    caption: '[Unterschrift zum Porträt]',
    photo: null,
    phone: null,
    email: null,
  },
];

export type Topic = {
  id: string;
  title: string;
  /** Lebenslage, in der das Thema typischerweise aufkommt. */
  moment: string;
  summary: string;
  /** Ausführlicher Text für die Leistungsseite. */
  details: string[];
  questions: string[];
};

/** Vorläufige Themen. Noch nicht als Leistungen des Kunden bestätigt. */
export const topics: Topic[] = [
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

/** Vorläufiger Ablauf einer Zusammenarbeit. Mit dem echten Geschäftsablauf abgleichen. */
export const process = [
  {
    when: 'Am Anfang',
    title: 'Kontakt aufnehmen',
    text: 'Sie schreiben uns oder rufen an. Ein paar Zeilen genügen, Unterlagen brauchen Sie noch keine.',
  },
  {
    when: 'Beim ersten Treffen',
    title: 'Persönliches Erstgespräch',
    text: 'Wir lernen uns kennen, vor Ort oder per Video. Sie erzählen, was Sie beschäftigt. [Dauer und Kosten des Erstgesprächs ergänzen.]',
  },
  {
    when: 'Danach',
    title: 'Ihre Situation verstehen',
    text: 'Wir ordnen, was Sie schon haben und was Sie vorhaben. Ehrlich, verständlich, ohne Fachchinesisch.',
  },
  {
    when: 'Wenn das Bild klar ist',
    title: 'Ihre Strategie entwickeln',
    text: 'Sie bekommen einen Vorschlag, den Sie in Ruhe prüfen können. Die Entscheidung treffen Sie, nicht wir.',
  },
  {
    when: 'Über die Jahre',
    title: 'Langfristig begleiten',
    text: 'Wir bleiben an Ihrer Seite und passen den Plan an, wenn sich Ihr Leben verändert.',
  },
];

/** Grundsätze des Teams (Platzhalter, mit dem Team formulieren). */
export const values = [
  { title: 'Ehrlich', text: 'Wir sagen auch, wenn etwas nicht nötig ist. [Mit eigenen Worten des Teams ersetzen.]' },
  { title: 'Verständlich', text: 'Sie sollen jede Entscheidung selbst erklären können. [Mit eigenen Worten des Teams ersetzen.]' },
  { title: 'Langfristig', text: 'Uns interessiert, wie es Ihnen in zwanzig Jahren geht, nicht der nächste Abschluss. [Mit eigenen Worten des Teams ersetzen.]' },
];

/** Kundenstimmen: ausschließlich Platzhalter, bis echte Stimmen mit Einwilligung vorliegen. */
export const testimonials = [
  { quote: '[Hier erscheint eine echte Kundenstimme, sobald sie mit Einwilligung vorliegt.]', name: '[Vorname, Initial]', context: '[Lebenslage, z. B. junge Familie]' },
  { quote: '[Platz für eine zweite Stimme.]', name: '[Vorname, Initial]', context: '[Lebenslage]' },
  { quote: '[Platz für eine dritte Stimme.]', name: '[Vorname, Initial]', context: '[Lebenslage]' },
];

export const faq = [
  {
    q: 'Was kostet ein erstes Gespräch?',
    a: '[Antwort des Teams ergänzen: ob das Erstgespräch kostenfrei ist und wie die Arbeit später vergütet wird.]',
  },
  {
    q: 'Muss ich mich nach dem Gespräch entscheiden?',
    a: 'Nein. Das erste Gespräch dient dem Kennenlernen. Sie entscheiden in Ruhe, ob und wie es weitergeht. [Vom Team bestätigen lassen.]',
  },
  {
    q: 'Welche Unterlagen brauche ich?',
    a: 'Für das erste Gespräch keine. Wenn wir weitermachen, sagen wir Ihnen genau, was hilfreich ist. [Vom Team bestätigen lassen.]',
  },
  {
    q: 'Treffen wir uns persönlich oder online?',
    a: '[Antwort ergänzen: vor Ort, bei Ihnen zu Hause, per Video oder Telefon.]',
  },
  {
    q: 'Lohnt sich das auch mit kleinem Budget?',
    a: 'Gerade am Anfang lohnt sich ein klarer Plan, weil kleine Beträge mit der Zeit Gewicht bekommen. [Vom Team bestätigen lassen.]',
  },
];
