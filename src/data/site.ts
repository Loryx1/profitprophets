/**
 * Zentrale Inhalte der Website.
 *
 * Alles, was in eckigen Klammern steht, ist ein Platzhalter und muss vor dem
 * Livegang durch echte Angaben ersetzt werden. Nichts davon ist mit dem Kunden
 * abgestimmt. Das verbotene Branchenwort (siehe PRODUCT.md) darf nirgends auftauchen.
 */

export const site = {
  /** Markenname. */
  name: 'The Profit Prophets',
  /** Kurzer Zusatz unter dem Namen (Wortmarke im Header). */
  claim: 'Persönlich • Ganzheitlich • Zukunftsorientiert',
  /** Standard-Beschreibung für Suchmaschinen. */
  description:
    'Drei Menschen begleiten Sie bei Ihren Zielen, individuellen Chancen und finanzieller Unabhängigkeit. Persönlich, verständlich, über viele Jahre.',
  /** Entwurfsmodus: zeigt die Entwurfsleiste. Vor Livegang auf false. */
  draft: true,
  /** Suchmaschinen dürfen die Seite aufnehmen (seit 21.12.2026 vom Nutzer gewünscht). false setzt noindex. */
  indexable: true,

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

/** Themen (Vorgabe des Kunden, 21.12.2026). Kurztexte vorläufig, Details mit dem Team abstimmen. */
export const topics: Topic[] = [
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
    id: 'investment',
    title: 'Investment',
    moment: 'Wenn Ihr Geld für Sie arbeiten soll',
    summary: 'Aus regelmäßigen Beträgen mit der Zeit etwas Eigenes aufbauen, mit einem Plan, der zu Ihrem Alltag passt.',
    details: [
      'Wir schauen gemeinsam, was Sie zur Seite legen können, ohne dass es im Alltag drückt, und wofür das Geld später da sein soll.',
      '[Konkretes Vorgehen und Angebot des Teams ergänzen.]',
    ],
    questions: ['Wie viel möchte ich monatlich zurücklegen?', 'Wann brauche ich das Geld wieder?', 'Wie viel Schwankung halte ich aus?'],
  },
  {
    id: 'gesundheitsversorgung',
    title: 'Gesundheitsversorgung',
    moment: 'Für Sie und Ihre Kinder',
    summary: 'Gut versorgt sein, wenn es darauf ankommt: für Sie selbst und für Ihre Kinder.',
    details: [
      'Wir schauen gemeinsam, wie Sie und Ihre Familie bei Krankheit versorgt sind und wo Lücken bleiben, auch bei den Kindern.',
      '[Konkretes Vorgehen und Angebot des Teams ergänzen.]',
    ],
    questions: ['Wie bin ich im Krankheitsfall versorgt?', 'Sind meine Kinder gut versorgt?', 'Was ist abgedeckt und was nicht?'],
  },
  {
    id: 'immobilien',
    title: 'Immobilien',
    moment: 'Wenn aus Miete Eigentum werden soll',
    summary: 'Ob eigenes Zuhause oder vermietete Wohnung: den Kauf so planen, dass er langfristig zu Ihnen passt.',
    details: [
      'Wir ordnen, was Sie sich leisten können, wie viel Eigenkapital sinnvoll ist und wie der Kauf zu Ihren übrigen Plänen passt.',
      '[Konkretes Vorgehen und Angebot des Teams ergänzen.]',
    ],
    questions: ['Wie viel Immobilie kann ich mir leisten?', 'Wie viel Eigenkapital brauche ich?', 'Selbst wohnen oder vermieten?'],
  },
  {
    id: 'absicherung',
    title: 'Absicherung',
    moment: 'Wenn andere sich auf Sie verlassen',
    summary: 'Die Risiken absichern, die wirklich wehtun würden, für Sie und Ihre Kinder, und auf das verzichten, was Sie nicht brauchen.',
    details: [
      'Wir prüfen, welche Risiken für Sie, Ihre Familie und Ihre Kinder existenziell wären, und schauen ehrlich, welcher Schutz sinnvoll ist und welcher nicht.',
      '[Konkretes Vorgehen und Angebot des Teams ergänzen.]',
    ],
    questions: ['Was wäre, wenn ich nicht mehr arbeiten kann?', 'Sind meine Kinder abgesichert?', 'Zahle ich für Dinge, die ich nicht brauche?'],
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
    text: 'Wir lernen uns kennen, vor Ort oder per Video. Sie erzählen, was Sie beschäftigt. Das Gespräch ist kostenlos. [Dauer des Erstgesprächs ergänzen.]',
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
    q: 'Lohnt sich das auch bei geringem Einkommen?',
    a: 'Gerade bei geringem Einkommen lohnt sich ein klarer Plan, wie Sie Ihr Geld am besten einsetzen.',
  },
  {
    q: 'Was kostet ein erstes Gespräch?',
    a: 'Das Gespräch ist kostenlos.',
  },
  {
    q: 'Muss ich mich nach dem Gespräch entscheiden?',
    a: 'Nein.',
  },
  {
    q: 'Welche Unterlagen brauche ich?',
    a: 'Für das erste Gespräch brauchen wir keine Unterlagen von Ihnen.',
  },
  {
    q: 'Treffen wir uns persönlich oder online?',
    a: 'Termine sind bei Ihnen zu Hause, per Video oder vor Ort an unseren Standorten in Heilbronn oder Stuttgart möglich.',
  },
];
