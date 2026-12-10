// Angebote. Quelle für die drei eigenen Reisen: Master-Inserat DE vom 05.12.2026.
// Partnerangebote kommen über das Anbieter-Formular und werden erst nach Freigabe hier eingetragen.

export type Termin = { von: string; bis: string; preisDZ: number; preisEZ?: number };
export type Tag = { tag: string; titel: string; text: string };
export type Anbieter = { name: string; ueber: string; eigenesAngebot: boolean; web?: string };

export type Reise = {
  slug: string;
  titel: string;
  kurz: string;
  arten: string[];
  ziel: string; // Land
  region: string;
  dauerTage: number;
  gruppeMax?: number;
  sprachen: string[];
  bilder: string[];
  beschreibung: string[];
  verlauf: Tag[];
  inklusive: string[];
  exklusive: string[];
  termine: Termin[];
  bedingungen: string[];
  anbieter: Anbieter;
  hinweis?: string;
};

const mpl: Anbieter = {
  name: 'MyPalmLeaf',
  ueber:
    'MyPalmLeaf bringt Menschen seit 2020 mit den spirituellen Traditionen Tamil Nadus zusammen – mit Kundinnen und Kunden in über 60 Ländern. Gründer Stephan Oesterreicher begleitet jede Gruppe persönlich, zusammen mit dem Team in Tamil Nadu.',
  eigenesAngebot: true,
};

const keineLesung =
  'Das ist eine begleitete Pilgerreise – Reisen, Tempel, Rituale. Eine Palmblattlesung ist nicht Teil der Reise und kann getrennt gebucht werden.';

const bedingungenMpl = [
  'Eine Anzahlung von 500 € sichert deinen Platz, der Rest ist 30 Tage vor Beginn fällig.',
  'Absage 30 Tage oder früher vor Beginn: Du bekommst alles zurück, auch die Anzahlung. Innerhalb von 30 Tagen wird die Anzahlung einbehalten.',
  'Die Reise findet in jedem Fall statt – keine Absage wegen zu weniger Anmeldungen.',
  'Buchungsschluss: 10. Januar 2027 (wegen des Visums).',
];

const fuenfElementeTage: Tag[] = [
  { tag: 'Tag 1 · Mo 18.01.', titel: 'Ankommen in Chennai', text: 'Abholung am Flughafen, abends Begrüßungskreis und Intention.' },
  { tag: 'Tag 2 · Di 19.01.', titel: 'Element Luft', text: 'Tempel von Srikalahasti mit gemeinsamer Archana, danach Fahrt nach Kanchipuram.' },
  { tag: 'Tag 3 · Mi 20.01.', titel: 'Element Erde', text: 'Ekambareswarar-Tempel in Kanchipuram, nachmittags Mahalakshmi-Tempel in Vellore.' },
  { tag: 'Tag 4 · Do 21.01.', titel: 'Element Feuer', text: 'Arunachaleswarar-Tempel in Tiruvannamalai mit Archana.' },
  { tag: 'Tag 5 · Fr 22.01.', titel: 'Stille und Girivalam', text: 'Morgens Stille im Ashram von Ramana Maharshi, danach die 14 km lange Umrundung des Arunachala – zu Fuß oder mit dem Auto.' },
  { tag: 'Tag 6 · Sa 23.01.', titel: 'Element Raum', text: 'Nataraja-Tempel in Chidambaram, weiter nach Trichy.' },
  { tag: 'Tag 7 · So 24.01.', titel: 'Element Wasser', text: 'Jambukeswarar-Tempel in Thiruvanaikaval, abends Integrationskreis.' },
  { tag: 'Tag 8 · Mo 25.01.', titel: 'Abschluss', text: 'Abschlusskreis und Transfer zum Flughafen Trichy.' },
];

const navagrahaTage: Tag[] = [
  { tag: 'Tag 1 · So 24.01.', titel: 'Ankommen in Trichy', text: 'Abholung am Flughafen Trichy, Begrüßung in der Gruppe.' },
  { tag: 'Tag 2 · Mo 25.01.', titel: 'Mond, Sonne, Venus', text: 'Thingalur, Suryanar Kovil und Kanjanur rund um Kumbakonam.' },
  { tag: 'Tag 3 · Di 26.01.', titel: 'Saturn und Jupiter', text: 'Thirunallar und Alangudi, persönliche Gespräche.' },
  { tag: 'Tag 4 · Mi 27.01.', titel: 'Ketu, Rahu, Merkur', text: 'Keezhperumpallam, Thirunageswaram und Thiruvenkadu, persönliche Gespräche.' },
  { tag: 'Tag 5 · Do 28.01.', titel: 'Mars – alle neun besucht', text: 'Vaitheeswarankoil und Chidambaram, weiter nach Pondicherry.' },
  { tag: 'Tag 6 · Fr 29.01.', titel: 'Auroville', text: 'Auroville und Matrimandir, Abschlusskreis, Fahrt nach Chennai.' },
  { tag: 'Tag 7 · Sa 30.01.', titel: 'Abreise', text: 'Transfer zum Flughafen Chennai.' },
];

const inklusivBasis = [
  'Übernachtung in 4–5-Sterne-Hotels, Doppel- oder Einzelzimmer',
  'Alle vegetarischen Mahlzeiten', // ⚠️ OPEN-DECISIONS #1
  'Eigene klimatisierte Autos mit erfahrenen Fahrern',
  'Alle Tempelbesuche und Eintritte',
  'Gemeinsame Archana mit den Priestern an jedem Haupttempel, Opfergaben inklusive',
  'Begrüßungs- und Abschlusskreis',
  'Begleitung durch Stephan und das Team vor Ort, auf Deutsch und Englisch',
];

const exklusiv = [
  'Internationale Flüge',
  'Indien-Visum (e-Visum)',
  'Reise- und Auslandskrankenversicherung (dringend empfohlen)',
  'Trinkgelder und persönliche Ausgaben',
  'Eine Palmblattlesung (getrennt buchbar)',
];

export const reisen: Reise[] = [
  {
    slug: 'suedindien-5-elemente-und-navagraha',
    titel: 'Südindien-Pilgerreise: 5 Elemente-Tempel und 9 Planetentempel',
    kurz: 'Dreizehn Tage durch das Tempelland Tamil Nadu in einer kleinen Gruppe: die fünf großen Elemente-Tempel mit der Umrundung des Arunachala, danach alle neun Navagraha-Planetentempel.',
    arten: ['Pilgerreise', 'Meditation & Stille'],
    ziel: 'Indien',
    region: 'Tamil Nadu',
    dauerTage: 13,
    gruppeMax: 12,
    sprachen: ['Deutsch', 'Englisch'],
    bilder: ['01-temples26009', '05-temples26030', '02-temples26008', '07-best067', '04-homa006', '06-temples26003', '13-temples26038', '08-best091'],
    beschreibung: [
      'Seit Jahren reist Stephan zu den Tempeln Tamil Nadus – erst für sich selbst, dann mit kleinen Gruppen. Und immer wieder erlebt er dasselbe: Nach ein paar Tagen in diesen alten Steinheiligtümern werden die Menschen langsamer, atmen anders und fahren mit einer stillen Klarheit nach Hause.',
      'Diese Reise verbindet die zwei Pilgerwege, die den Menschen in Südindien selbst am meisten bedeuten. Zuerst die fünf Shiva-Tempel, die je ein Element der Schöpfung verkörpern – Luft, Erde, Feuer, Raum und Wasser. Danach die neun Tempel rund um Kumbakonam, je einer für eine der Planetenkräfte der vedischen Astrologie.',
      'Die Gruppe bleibt klein, nie mehr als 12 Menschen. Vorwissen über Hinduismus, Yoga oder Astrologie brauchst du nicht – nur ein offenes Herz und die Bereitschaft, ganz da zu sein.',
    ],
    verlauf: [
      ...fuenfElementeTage.slice(0, 7),
      { tag: 'Tag 8 · Mo 25.01.', titel: 'Mond, Sonne, Venus', text: 'Thingalur, Suryanar Kovil und Kanjanur rund um Kumbakonam.' },
      ...navagrahaTage.slice(2).map((t, i) => ({ ...t, tag: `Tag ${9 + i} · ${t.tag.split('· ')[1]}` })),
    ],
    inklusive: ['Flughafentransfers Chennai ↔ Chennai', ...inklusivBasis, 'Tägliche Einführungen und ein persönliches Gespräch'],
    exklusive: exklusiv,
    termine: [{ von: '2027-01-18', bis: '2027-01-30', preisDZ: 3900, preisEZ: 4400 }],
    bedingungen: bedingungenMpl,
    anbieter: mpl,
    hinweis: keineLesung,
  },
  {
    slug: 'suedindien-5-elemente-tempel',
    titel: 'Pilgerreise zu den fünf Elemente-Tempeln Südindiens',
    kurz: 'Acht Tage zu den fünf uralten Pancha-Bhoota-Tempeln, jeder einem Element geweiht. Tempelrituale mit den Priestern, Stille im Ashram von Ramana Maharshi, die Umrundung des Arunachala.',
    arten: ['Pilgerreise', 'Meditation & Stille'],
    ziel: 'Indien',
    region: 'Tamil Nadu',
    dauerTage: 8,
    gruppeMax: 12,
    sprachen: ['Deutsch', 'Englisch'],
    bilder: ['02-temples26008', '01-temples26009', '06-temples26003', '15-temples26004', '07-best067', '04-homa006', '08-best091'],
    beschreibung: [
      'Fünf große Shiva-Tempel verkörpern je ein Element der Schöpfung: die Luft in Srikalahasti, die Erde in Kanchipuram, das Feuer in Tiruvannamalai, den Raum in Chidambaram und das Wasser in Thiruvanaikaval bei Trichy.',
      'An jedem Tempel feiert die Gruppe mit den Priestern eine Archana – ein traditionelles Opferritual – und nimmt sich Zeit, einfach da zu sein. In Tiruvannamalai sitzt ihr in der Stille des Ashrams von Ramana Maharshi und geht den Girivalam um den heiligen Berg Arunachala.',
    ],
    verlauf: fuenfElementeTage,
    inklusive: ['Flughafentransfers Chennai → Trichy', ...inklusivBasis, 'Tägliche Einführungen zu den Elementen'],
    exklusive: exklusiv,
    termine: [{ von: '2027-01-18', bis: '2027-01-25', preisDZ: 2200, preisEZ: 2500 }],
    bedingungen: bedingungenMpl,
    anbieter: mpl,
    hinweis: keineLesung,
  },
  {
    slug: 'navagraha-planetentempel-tamil-nadu',
    titel: 'Navagraha-Pilgerreise: Die neun Planetentempel Tamil Nadus',
    kurz: 'Sieben Tage zu allen neun Planetentempeln rund um Kumbakonam. An jedem Tempel eine gemeinsame Archana, dazu verständliche Einführungen in die vedische Astrologie und ein persönliches Gespräch.',
    arten: ['Pilgerreise'],
    ziel: 'Indien',
    region: 'Tamil Nadu',
    dauerTage: 7,
    gruppeMax: 12,
    sprachen: ['Deutsch', 'Englisch'],
    bilder: ['05-temples26030', '13-temples26038', '07-best067', '12-homa007', '16-web009', '03-best033'],
    beschreibung: [
      'Rund um die alte Tempelstadt Kumbakonam liegen neun Tempel, je einer für die Navagraha – Sonne, Mond, Mars, Merkur, Jupiter, Venus, Saturn, Rahu und Ketu. Alle neun zu besuchen ist ein jahrhundertealter Pilgerweg.',
      'Jeden Tag gibt es eine kurze, bodenständige Einführung in die Planeten des Tages, und du bekommst ein persönliches Gespräch. Den Abschluss feiert die Gruppe in Pondicherry und Auroville.',
    ],
    verlauf: navagrahaTage,
    inklusive: ['Flughafentransfers Trichy → Chennai', ...inklusivBasis, 'Einführungen in die vedische Astrologie und ein persönliches Gespräch'],
    exklusive: exklusiv,
    termine: [{ von: '2027-01-24', bis: '2027-01-30', preisDZ: 2200, preisEZ: 2500 }],
    bedingungen: bedingungenMpl,
    anbieter: mpl,
    hinweis: keineLesung,
  },
];

export const preisAb = (r: Reise) => Math.min(...r.termine.map((t) => t.preisDZ));
export const euro = (n: number) => n.toLocaleString('de-DE') + ' €';
export const datum = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
export const monate = (r: Reise) => [...new Set(r.termine.map((t) => t.von.slice(0, 7)))];
