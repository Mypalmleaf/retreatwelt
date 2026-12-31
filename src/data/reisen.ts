// Angebote. Quelle für die drei eigenen Reisen: Master-Inserat DE vom 05.12.2026.
// Partnerangebote kommen über das Anbieter-Formular und werden erst nach Freigabe hier eingetragen.
import { TAG } from '../i18n';
import { site } from './site';
import { berlinDate, upcoming } from '../lib/booking.mjs';

// ohneVorkasse: bei diesem Termin zahlst du erst nach der Reise (z. B. Chidambaram 20.02.2027, Stephan 10.12.: Veranstalter Svaha ohne Sicherungsschein).
type Tarif = { preisDZ: number; preisEZ?: number };
export type Termin = Tarif & {
  von: string; bis: string; ohneVorkasse?: boolean;
  dauerTage?: number; // Abweichung vom Standard, nicht die Kalenderdauer mehrteiliger Kurse
  frueh?: Tarif & { bis: string }; // einschließlich, Ortszeit Berlin
  nurAnfrage?: boolean; // sichtbar, aber nicht online buchbar (z. B. nur noch ein Platz); fehlt in preise.json, der Server lehnt ab
};
export type Tag = { tag: string; titel: string; text: string };
export type Anbieter = { name: string; ueber: string; eigenesAngebot: boolean; web?: string };
// Wer die Gruppe begleitet (nur echte Angaben – kein Platzhalter).
export type Leitung = { name: string; rolle: string; bio: string; sprachen: string[]; foto?: string; fotoAlt?: string };

export type Reise = {
  slug: string;
  titel: string;
  kurz: string;
  arten: string[];
  ziel: string; // Land
  region: string;
  dauerTage: number;
  gruppeMax?: number;
  nurPaare?: boolean; // Doppelzimmer nur für zusammen reisende Paare
  zzglKurtaxe?: boolean; // Kurtaxe kommt vor Ort dazu – dann nicht „inkl. aller Steuern“ schreiben
  flugInklusive?: boolean; // internationaler Flug im Paket enthalten
  mehrbettAnfrage?: boolean;
  mehrbettPreis?: boolean; // preisDZ ist der Preis im Mehrbettzimmer (Kolumbien, Nadine Kahle) – nicht „im Doppelzimmer“ schreiben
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
  rechtshinweis?: string; // ersetzt bei Anfrage-Reisen den Satz „Es gelten die Reisebedingungen …“ (Wortlaut des Anbieters)
  buchung?: Buchung; // fehlt = Anfrage
  nurVorschau?: boolean; // nur in Test-Builds (PUBLIC_BUCHUNG=1) sichtbar
  eigenesZimmer?: boolean; // jede Person hat ein eigenes Zimmer – Preis gilt nicht „im Doppelzimmer“ (Ferragudo, Sandra 11.12.)
  ohneUnterkunft?: boolean; // Preis ohne Unterkunft (z. B. Training, Unterkunft organisiert jede Person selbst) – kein „im Doppelzimmer“
  uebersetzung?: string; // Sprache, in die auf Wunsch übersetzt wird (z. B. 'Deutsch' bei englischen Retreats) – Hauptsprache bleibt sprachen[0]
  // „Auf einen Blick“ und „Passt die Reise zu dir?“ – nur belegte Fakten aus Inserat/Anbieter.
  essen?: string;
  unterkunft?: string;
  anforderung?: string;
  begleitungText?: string; // ersetzt „Diese Reise wird auf Deutsch begleitet.“, wenn die Leitungssprache vom Termin abhängt
  passt?: string[];
  nichtFuer?: string[];
  leitung?: Leitung[];
  faq?: { frage: string; antwort: string }[]; // eigene Fragen zum Haus/zur Reise, stehen vor den automatischen (nur belegte Fakten des Anbieters)
};

// Buchungsmodus je Reise (Expertenrat 10.12.2026, 02-ux-booking.md):
// anfrage = unverbindlich; buchen_ohne_vorkasse = verbindlich, Zahlung erst nach Reiseende;
// buchen_und_bezahlen = nur Partner mit Sicherungsschein + Stripe Connect (Direct Charge).
// buchen_mit_gebuehr = Partnerreisen (Stephan 10.12.): Gast zahlt online nur die Buchungsgebühr
//   (= unsere Provision, wird auf den Reisepreis angerechnet) an die Svaha; den Rest direkt an den Anbieter.
export type Buchungsmodus = 'anfrage' | 'buchen_ohne_vorkasse' | 'buchen_und_bezahlen' | 'buchen_mit_gebuehr';
export type Buchung = {
  modus: Buchungsmodus;
  buchungsschluss?: string;
  anzahlungProzent?: number;
  restzahlungTageVorher?: number;
  stripeAccount?: string;
  sicherungsscheinUrl?: string;
  // live = Online-Buchung auf retreatwelt.de sichtbar. Nur setzen, wenn der Anbieter den neuen
  // Partnerbedingungen (Buchungsgebühr) zugestimmt hat UND site.endpoints.buchungLive gesetzt ist.
  live?: boolean;
  agbUrl?: string; // Reisebedingungen des Anbieters (Link im Buchungsschritt)
};

const mpl: Anbieter = {
  name: 'MyPalmLeaf',
  ueber:
    'MyPalmLeaf bringt Menschen seit 2020 mit den spirituellen Traditionen Tamil Nadus zusammen – mit Kundinnen und Kunden in über 60 Ländern. Gründer Stephan Oesterreicher begleitet jede Gruppe persönlich, zusammen mit dem Team in Tamil Nadu.',
  eigenesAngebot: true,
};

const stephan: Leitung = {
  name: 'Stephan Oesterreicher',
  rolle: 'Gründer von MyPalmLeaf, begleitet die Gruppe persönlich',
  bio: '2009 war Stephan zum ersten Mal in Südindien, in einer Bibliothek für Palmblattlesungen. Daraus ist MyPalmLeaf entstanden. Seit einigen Jahren begleitet er kleine Gruppen zu den alten Tempeln Tamil Nadus – zusammen mit dem Team vor Ort.',
  sprachen: ['Deutsch', 'Englisch'],
  foto: '08-best091',
  fotoAlt: 'Stephan Oesterreicher, Reiseleiter',
};
const essenVeg = 'Vegetarisch, alle Mahlzeiten inklusive';
const hotels = '4–5-Sterne-Hotels, Doppel- oder Einzelzimmer';

const keineLesung =
  'Das ist eine begleitete Pilgerreise – Reisen, Tempel, Rituale. Eine Palmblattlesung ist nicht Teil der Reise und kann getrennt gebucht werden.';

// Eigene Reisen: ohne Kundengeldabsicherung keine Zahlung vor Reiseende (§ 651t BGB, Stephan 10.12.).
const buchungMpl: Buchung = { modus: 'buchen_ohne_vorkasse', buchungsschluss: '2027-01-10' };

const bedingungenMpl = [
  'Du fragst unverbindlich an, jetzt ist keine Zahlung fällig. Buchungs-, Zahlungs- und Stornobedingungen bekommst du schriftlich, bevor du verbindlich buchst.',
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

// Ayurveda-Retreat und Chidambaram-Reise: Quelle mypalmleaf.com/de/ayurveda-retreat/ und
// mypalmleaf.com/de/palm-leaf-reading-in-india/ (Stand 10.12.2026). Entwurf, offene Punkte stehen bei Stephan.
// Nur die erste Bedingung, weil „findet in jedem Fall statt“ und der Buchungsschluss für diese Reisen nicht belegt sind.
const bedingungenMplAnfrage = [bedingungenMpl[0]];

const ayurvedaTage: Tag[] = [
  { tag: 'Tag 1 · Sa 30.01.', titel: 'Ankommen in Kerala', text: 'Abholung am Flughafen Trivandrum, Fahrt zum Ayurveda-Zentrum am See, eine sanfte Begrüßung und Zeit zum Ankommen.' },
  { tag: 'Tag 2 · So 31.01.', titel: 'Dein persönlicher Plan', text: 'Ausführliches Gespräch mit deinem Ayurveda-Arzt, mit Pulsdiagnose (Nadi Pariksha). Daraus entsteht dein persönliches Panchakarma-Programm, die Anwendungen beginnen.' },
  { tag: 'Tag 3–8 · 01.–06.02.', titel: 'Panchakarma-Anwendungen', text: 'Täglich Anwendungen nach deinem Plan, etwa Abhyanga und Shirodhara, dazu Kräuterzubereitungen und ayurvedische Mahlzeiten. Dein Arzt bespricht jeden Tag mit dir, wie es weitergeht. Ihr bleibt auf dem Gelände – die Ruhe gehört dazu.' },
  { tag: 'Tag 9–14 · 07.–12.02.', titel: 'Aufbauen und durchatmen', text: 'Die Anwendungen werden aufbauend. Morgens Yoga und Pranayama am See, Zeit für Meditation und kurze Ausflüge zu den Backwaters und zu Tempeln.' },
  { tag: 'Tag 15 · Sa 13.02.', titel: 'Amritapuri-Ashram', text: 'Letztes Arztgespräch mit Empfehlungen für zu Hause, dann Fahrt zum Amritapuri-Ashram von Amma: Bhajans, gemeinsame Stille und die Möglichkeit zum Darshan. Übernachtung im Ashram.' },
  { tag: 'Tag 16 · So 14.02.', titel: 'Abreise', text: 'Ein ruhiger Morgen im Ashram, dann Transfer zum Flughafen Trivandrum.' },
];

const chidambaramTage: Tag[] = [
  { tag: 'Tag 1', titel: 'Ankommen in Chennai', text: 'Abholung am Flughafen, Fahrt ins Hotel, Willkommensessen und ein Eröffnungskreis, in dem du deine Absicht für die Reise setzt.' },
  { tag: 'Tag 2', titel: 'Pondicherry und Auroville', text: 'Fahrt an der Küste nach Süden, Besuch in Auroville, Darshan im Ganesha-Tempel und abends ein Spaziergang an der Strandpromenade von Pondicherry.' },
  { tag: 'Tag 3', titel: 'Chidambaram: Bibliothek und Nataraja-Tempel', text: 'Die ersten Palmblattlesungen in der Nadi-Bibliothek. Besuch des Nataraja-Tempels, in dem Shiva als kosmischer Tänzer verehrt wird.' },
  { tag: 'Tag 4', titel: 'Lesungen und Zeit für dich', text: 'Die Lesungen gehen weiter. Wer noch wartet, erkundet die alten Straßen und kleinere Tempel; wer schon gelesen wurde, hat Zeit zum Schreiben und Nachspüren.' },
  { tag: 'Tag 5', titel: 'Letzte Lesungen und Homa', text: 'Die letzten Lesungen, danach eine Homa-Feuerzeremonie für die ganze Gruppe – ein altes vedisches Ritual, in dem um Segen für den weiteren Weg gebeten wird. Die Teilnahme ist freiwillig. Weiterfahrt Richtung Pondicherry.' },
  { tag: 'Tag 6', titel: 'Matrimandir und Mahabalipuram', text: 'Besuch in Auroville mit Blick auf den goldenen Matrimandir; wer im Innenraum meditieren möchte, bucht das selbst online vorab (nur einzeln, nicht dienstags und sonntags). Nachmittags die Küstentempel von Mahabalipuram am Golf von Bengalen, UNESCO-Welterbe.' },
  { tag: 'Tag 7', titel: 'Abreise', text: 'Ein ruhiger Morgen, Abschlusskreis und Transfer zum Flughafen Chennai.' },
];

export const alleReisen: Reise[] = [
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
    bilder: ['01-temples26009', 'reise/gruppe-tempelhof-girlanden', 'reise/gruppe-archana-mit-priester', 'reise/gruppe-feuerzeremonie', 'reise/gruppe-auroville', '05-temples26030', '06-temples26003'],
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
    essen: essenVeg, unterkunft: hotels, anforderung: 'Viele Fahrten im klimatisierten Auto zwischen den Tempeln. Die 14 km um den Arunachala gehst du zu Fuß – oder fährst mit dem Auto.', leitung: [stephan],
    anbieter: mpl,
    hinweis: keineLesung,
    buchung: buchungMpl,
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
    bilder: ['02-temples26008', 'reise/gruppe-tempelhof-girlanden', 'reise/gruppe-archana-mit-priester', 'reise/gruppe-feuerzeremonie', 'reise/gruppe-vor-gopuram', '06-temples26003'],
    beschreibung: [
      'Fünf große Shiva-Tempel verkörpern je ein Element der Schöpfung: die Luft in Srikalahasti, die Erde in Kanchipuram, das Feuer in Tiruvannamalai, den Raum in Chidambaram und das Wasser in Thiruvanaikaval bei Trichy.',
      'An jedem Tempel feiert die Gruppe mit den Priestern eine Archana – ein traditionelles Opferritual – und nimmt sich Zeit, einfach da zu sein. In Tiruvannamalai sitzt ihr in der Stille des Ashrams von Ramana Maharshi und geht den Girivalam um den heiligen Berg Arunachala.',
    ],
    verlauf: fuenfElementeTage,
    inklusive: ['Flughafentransfers Chennai → Trichy', ...inklusivBasis, 'Tägliche Einführungen zu den Elementen'],
    exklusive: exklusiv,
    termine: [{ von: '2027-01-18', bis: '2027-01-25', preisDZ: 2200, preisEZ: 2500 }],
    bedingungen: bedingungenMpl,
    essen: essenVeg, unterkunft: hotels, anforderung: 'Viele Fahrten im klimatisierten Auto zwischen den Tempeln. Die 14 km um den Arunachala gehst du zu Fuß – oder fährst mit dem Auto.', leitung: [stephan],
    anbieter: mpl,
    hinweis: keineLesung,
    buchung: buchungMpl,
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
    bilder: ['05-temples26030', 'reise/gruppe-auroville', 'reise/gruppe-tempel-abend', 'reise/gruppe-einfuehrung-innen', '13-temples26038', '12-homa007'],
    beschreibung: [
      'Rund um die alte Tempelstadt Kumbakonam liegen neun Tempel, je einer für die Navagraha – Sonne, Mond, Mars, Merkur, Jupiter, Venus, Saturn, Rahu und Ketu. Alle neun zu besuchen ist ein jahrhundertealter Pilgerweg.',
      'Jeden Tag gibt es eine kurze, bodenständige Einführung in die Planeten des Tages, und du bekommst ein persönliches Gespräch. Den Abschluss feiert die Gruppe in Pondicherry und Auroville.',
    ],
    verlauf: navagrahaTage,
    inklusive: ['Flughafentransfers Trichy → Chennai', ...inklusivBasis, 'Einführungen in die vedische Astrologie und ein persönliches Gespräch'],
    exklusive: exklusiv,
    termine: [{ von: '2027-01-24', bis: '2027-01-30', preisDZ: 2200, preisEZ: 2500 }],
    bedingungen: bedingungenMpl,
    essen: essenVeg, unterkunft: hotels, anforderung: 'Viele Fahrten im klimatisierten Auto zwischen den neun Tempeln rund um Kumbakonam.', leitung: [stephan],
    anbieter: mpl,
    hinweis: keineLesung,
    buchung: buchungMpl,
  },
  {
    slug: 'ayurveda-retreat-kerala-panchakarma',
    titel: 'Ayurveda-Retreat in Kerala: 16 Tage Panchakarma am See',
    kurz: 'Sechzehn Tage Panchakarma nach ayurvedischer Tradition in einem 100 Jahre alten Kerala-Haus am See, begleitet von deinem eigenen Ayurveda-Arzt. Höchstens acht Gäste, zum Abschluss eine Nacht im Amritapuri-Ashram.',
    arten: ['Ayurveda'],
    ziel: 'Indien',
    region: 'Kerala',
    dauerTage: 16,
    gruppeMax: 8,
    sprachen: ['Englisch'],
    bilder: ['ayurveda-see', 'ayurveda-cottage', 'ayurveda-sitzplatz-am-see', 'ayurveda-innenhof', 'ayurveda-pavillon', 'ayurveda-garten'],
    beschreibung: [
      'Am Ufer eines stillen Sees in Kerala, nicht weit von Trivandrum, liegt das Sarvaram Ayurveda Centre: ein 100 Jahre altes Kerala-Tharavad mit Palisandersäulen, handgeschnitzten Decken und einem Kräutergarten. Kein Hotel-Spa, sondern ein gewachsenes ayurvedisches Zuhause – sechzehn Tage lang auch deins.',
      'Am zweiten Tag nimmt sich dein Ayurveda-Arzt ausführlich Zeit für dich und stellt dein persönliches Panchakarma-Programm zusammen. Dazu gehören traditionelle Anwendungen wie Abhyanga, Shirodhara und Kräuterdampf, ayurvedische vegetarische Küche und jeden Tag ein Gespräch mit dem Arzt. In der zweiten Hälfte kommen Yoga und Meditation am See und kurze Ausflüge zu den Backwaters dazu.',
      'Die Gruppe bleibt klein, höchstens acht Gäste. Vorerfahrung mit Ayurveda oder Yoga brauchst du nicht. Zum Abschluss verbringst du eine Nacht im Amritapuri-Ashram von Amma, mit Bhajans, Stille und der Möglichkeit zum Darshan.',
    ],
    verlauf: ayurvedaTage,
    inklusive: [
      'Flughafentransfers Trivandrum, Abholung und Rückfahrt',
      '14 Nächte im Sarvaram Ayurveda Centre am See und 1 Nacht im Amritapuri-Ashram',
      'Alle Mahlzeiten, vegetarische ayurvedische Küche',
      'Das komplette Panchakarma-Programm nach deinem persönlichen Plan',
      'Kräuterzubereitungen und ayurvedische Mittel nach Verordnung des Arztes',
      'Tägliche Gespräche mit deinem Ayurveda-Arzt',
      'Privater Transfer zum Amritapuri-Ashram',
      'Begleitung auf Englisch während der ganzen Reise',
    ],
    exklusive: [
      'Internationale Flüge',
      'Indien-Visum',
      'Reise- und Auslandskrankenversicherung (dringend empfohlen)',
      'Trinkgelder und persönliche Ausgaben',
      'Eine Palmblattlesung (auf Wunsch zubuchbar, 490 €)',
    ],
    termine: [{ von: '2027-01-30', bis: '2027-02-14', preisDZ: 4500, preisEZ: 4500 }],
    bedingungen: bedingungenMplAnfrage,
    essen: 'Vegetarische ayurvedische Küche, alle Mahlzeiten inklusive', unterkunft: '14 Nächte im Ayurveda-Zentrum am See, 1 Nacht im Amritapuri-Ashram', nichtFuer: ['In der Schwangerschaft und bei akuten Erkrankungen wird das Retreat nicht empfohlen. Sprich vorher mit deiner Ärztin oder deinem Arzt.'], leitung: [stephan],
    anbieter: mpl,
    hinweis:
      'Ayurveda ersetzt keine ärztliche Behandlung. Wenn du gesundheitliche Beschwerden hast, sprich bitte vor deiner Anfrage mit deiner Ärztin oder deinem Arzt. Ob das Programm zu dir passt, klärt der Ayurveda-Arzt vor Ort; in der Schwangerschaft und bei akuten Erkrankungen ist es nicht empfohlen. Der Preis ist im Einzel- und im Doppelzimmer gleich. Das gilt für das Ayurveda-Zentrum; in der Nacht im Amritapuri-Ashram (Hauptsaison) teilst du dir das Zimmer möglicherweise. Auf Wunsch kommt für eine Palmblattlesung ein Leser zu dir ins Zentrum, mit Übersetzung ins Deutsche oder Englische.',
  },
  {
    slug: 'palmblattlesung-chidambaram-reise',
    titel: 'Reise zur Palmblattlesung nach Chidambaram',
    kurz: 'Sieben Tage in Südindien mit deiner eigenen Palmblattlesung in einer Nadi-Bibliothek in Chidambaram – privat, zwei bis vier Stunden, mit Übersetzung, Aufnahme und Abschrift. Dazu der Nataraja-Tempel, eine Homa-Feuerzeremonie, Auroville und Mahabalipuram.',
    arten: ['Pilgerreise'],
    ziel: 'Indien',
    region: 'Tamil Nadu',
    dauerTage: 7,
    gruppeMax: 12,
    sprachen: ['Englisch'],
    bilder: ['chidambaram-gruppe-girlanden', 'chidambaram-palmblatt-leser', 'chidambaram-nadi-bibliothek', 'chidambaram-lesung-mit-uebersetzer', 'chidambaram-gruppe-auroville', 'chidambaram-leser-mit-palmblaettern'],
    beschreibung: [
      'Nach der Nadi-Tradition haben alte Weise die Lebenswege einzelner Menschen auf Palmblätter geschrieben, in alter tamilischer Schrift. In Chidambaram, der Tempelstadt des tanzenden Shiva, sitzt du selbst in der Bibliothek, wenn dein Blatt gesucht und vorgelesen wird.',
      'Deine Palmblattlesung ist privat, ganz für dich allein, und dauert zwei bis vier Stunden. Über deinen Fingerabdruck wird das passende Bündel gefunden, der Leser sucht mit gezielten Fragen dein Blatt und liest es dir vor. Ein Übersetzer ist die ganze Zeit dabei, und du bekommst eine Audioaufnahme und eine schriftliche Abschrift.',
      'Rund um die Lesungen erlebt ihr den Nataraja-Tempel, eine gemeinsame Homa-Feuerzeremonie, Auroville mit dem Matrimandir und die Küstentempel von Mahabalipuram. Die Gruppe bleibt klein, höchstens 12 Menschen. Einen spirituellen Hintergrund brauchst du nicht – nur Offenheit.',
    ],
    verlauf: chidambaramTage,
    inklusive: [
      'Flughafentransfers Chennai, Abholung und Rückfahrt',
      'Alle Fahrten vor Ort',
      '6 Nächte in Hotels im Boutique-Stil, Doppel- oder Einzelzimmer',
      'Alle vegetarischen Mahlzeiten',
      'Alle Eintritte und Besichtigungen',
      'Deine private Palmblattlesung (2–4 Stunden)',
      'Übersetzung während der Lesung, Audioaufnahme und schriftliche Abschrift',
      'Homa-Feuerzeremonie für die Gruppe',
      'Persönliche Reisebegleitung während der ganzen Reise',
    ],
    exklusive: [
      'Internationale Flüge',
      'Visagebühren',
      'Reiseversicherung (dringend empfohlen)',
      'Trinkgelder und persönliche Ausgaben',
    ],
    termine: [
      { von: '2027-01-08', bis: '2027-01-14', preisDZ: 2200, preisEZ: 2500 },
      { von: '2027-02-20', bis: '2027-02-26', preisDZ: 2200, preisEZ: 2500, ohneVorkasse: true },
    ],
    bedingungen: bedingungenMplAnfrage,
    essen: essenVeg, unterkunft: 'Hotels im Boutique-Stil, Doppel- oder Einzelzimmer', passt: ['Einen spirituellen Hintergrund brauchst du nicht – nur Offenheit.'], leitung: [stephan],
    anbieter: mpl,
    hinweis:
      'Die Lesung wird live ins Englische übersetzt, wenn möglich auch in deine Sprache; die Abschrift bekommst du in deiner Sprache. Selten wird ein Blatt in der ersten Sitzung nicht gefunden – dann sucht der Leser weiter.',
  },
];


// Partnerinserat – Freigabe Anne-Sophie Fenner per Mail an hallo@ am 10.12.2026 17:39 („Gerne darfst du mein Mallorca Retreat in dein Angebot aufnehmen“),
// Korrekturen aus ihrem PDF, Fotos von ihr. Preise in CHF, Euro-Werte gerundet auf 10 € zum EZB-Referenzkurs 11.12.2026 (1 € = 0,9297 CHF, also 1 CHF ≈ 1,0756 €); vorher ~1,09 (Faktencheck 12.12.: ~2 % zu hoch).
alleReisen.push({
  slug: 'jivamukti-yoga-retreat-mallorca',
  titel: 'Jivamukti Yoga, Meditation & Stille auf Mallorca',
  kurz: 'Jivamukti Yoga, Meditation, Schweigen bis Mittag und Yoga Nidra im Holistic Resort Cal Reiet auf Mallorca – geleitet von der Zürcher Lehrerin Anne-Sophie Fenner. Im Frühling 5 Tage, im Herbst 6 Tage.',
  arten: ['Yoga-Retreat', 'Meditation & Stille'],
  ziel: 'Spanien',
  region: 'Mallorca',
  dauerTage: 5,
  gruppeMax: 16,
  sprachen: ['Englisch', 'Deutsch'],
  bilder: ['partner/annfee-mallorca-yoga-shala', 'partner/annfee-mallorca-ausblick', 'partner/annfee-mallorca-pool', 'partner/annfee-mallorca-zimmer', 'partner/annfee-anne-sophie-yoga'],
  beschreibung: [
    'Cal Reiet ist ein ruhiges Haus inmitten mediterraner Gärten, das Meer liegt etwa 15 Minuten entfernt. Du beginnst den Tag mit Meditation und einer Jivamukti-Yoga-Klasse; bis zum Mittagessen bleibt es still. Nachmittags folgen Restorative Yoga und Atembewusstsein, abends Yoga Nidra.',
    'Die Mahlzeiten sind vegetarisch und vegan, es gibt einen teilweisen Digital Detox. Freie Nachmittage kannst du am Pool, bei Spaziergängen im Dorf oder am Meer verbringen. Die Retreats sind für alle Level offen, etwas Yogaerfahrung wird empfohlen.',
    'Die Yogaklassen sind auf Englisch, Anne-Sophie erklärt manches zusätzlich auf Deutsch; zwischen den Klassen wird Deutsch gesprochen.',
  ],
  verlauf: [
    { tag: 'Täglich', titel: 'Stiller Vormittag, sanfter Nachmittag', text: 'Morgens Meditation und Jivamukti Yoga, Schweigen bis zum Mittagessen; nachmittags Restorative Yoga und Atembewusstsein, abends Yoga Nidra.' },
  ],
  inklusive: [
    '4 Nächte (Frühling) bzw. 5 Nächte (Herbst) im Einzel- oder Doppelzimmer mit eigenem Bad',
    'Vegetarisch-vegane Vollpension',
    'Tägliche Morgenmeditation und Jivamukti Yoga',
    'Restorative Yoga und Atembewusstsein am Nachmittag',
    'Yoga Nidra am Abend',
  ],
  exklusive: ['Anreise (kein Transfer: Mietauto oder Taxi, ca. 45 Minuten ab Flughafen Palma)', 'Annullationskostenversicherung (empfohlen)'],
  termine: [
    { von: '2027-03-09', bis: '2027-03-13', preisDZ: 1560, preisEZ: 2100 },
    { von: '2027-10-30', bis: '2027-11-04', dauerTage: 6, preisDZ: 2180, preisEZ: 2750 },
  ],
  bedingungen: [
    'Höchstens 16 Teilnehmende; grundlegende Yogaerfahrung wird empfohlen',
    'Anzahlung CHF 200 direkt nach der Anmeldung (nicht rückerstattbar), Gesamtbetrag spätestens 31 Tage vor Retreatbeginn – gezahlt wird direkt an die Anbieterin',
    'Storno: bis 90 Tage vorher volle Rückerstattung, 89–40 Tage vorher 40 % Rückerstattung, weniger als 40 Tage vorher keine Rückerstattung (die Anzahlung ist in jedem Fall nicht rückerstattbar)',
  ],
  essen: 'Vegetarisch-vegane Vollpension',
  unterkunft: 'Holistic Resort Cal Reiet, Einzel- oder Doppelzimmer mit eigenem Bad',
  anforderung: 'Für alle Level, etwas Yogaerfahrung wird empfohlen',
  leitung: [{ name: 'Anne-Sophie Fenner', rolle: 'Jivamukti-Yogalehrerin, leitet das Retreat', bio: 'Anne-Sophie Fenner ist zertifizierte Jivamukti-Yogalehrerin, Tänzerin, Choreografin und Bodyworkerin mit über 40 Jahren Erfahrung im Unterrichten von Bewegung. In ihren Yogaklassen verbindet sie fundiertes Körperwissen mit der spirituellen und philosophischen Tradition des Yoga. Ihre dynamischen und körperlich herausfordernden Asana-Klassen zeichnen sich durch Präzision, Freude an der Bewegung und das Zusammenspiel von Atem und Musik aus. Sie unterrichtet Jivamukti Yoga in den Zürcher Studios VVOO und AIRYOGA und leitet Yoga- und Meditationsretreats in der Schweiz, in Österreich und auf Mallorca.', sprachen: ['Deutsch', 'Englisch'], foto: 'partner/annfee-anne-sophie-fenner', fotoAlt: 'Anne-Sophie Fenner, Yogalehrerin' }],
  anbieter: { name: 'AnnFée Yoga', ueber: 'Anne-Sophie Fenner unterrichtet Jivamukti Yoga in Zürich und leitet Yoga- und Meditationsretreats in der Schweiz, in Österreich und auf Mallorca.', eigenesAngebot: false, web: 'annfeeyoga.com' },
  // Nur Anfrage (Anne-Sophie per Mail 14.12.2026 14:46: „Bitte deaktiviere die direkte Online-Buchung“; sie betreut Anmeldung selbst,
  // meldet gebuchte + bezahlte Gäste von Retreatwelt, 12 % Provision). Stephan 14.12.: „AnnFée: enquiry only“.
  buchung: { modus: 'anfrage' },
  hinweis: 'Die Preise gelten pro Person und werden in Schweizer Franken berechnet: Frühling (4 Nächte) CHF 1.450 im Doppel-, CHF 1.950 im Einzelzimmer; Herbst (5 Nächte) CHF 2.030 im Doppel-, CHF 2.560 im Einzelzimmer. Die Euro-Beträge sind gerundet und können mit dem Wechselkurs schwanken.',
});

// Partnerinserat – Freigabe Sandra Bärenfeldt per Mail an hallo@ am 10.12.2026 17:54 („Das passt so für mich“ + Ergänzungen).
// Fotos: 4 Hotelfotos (vom Hotel One2Seven an Sandra zur Verfügung gestellt) + Porträt, per WeTransfer 11.12.2026. Live 11.12. (Stephan „Yes, both“).
alleReisen.push({
  slug: 'frauenwoche-ferragudo-algarve',
  buchung: { modus: 'anfrage' },
  titel: 'Auszeit am Atlantik: Frauenwoche in Ferragudo, Algarve',
  kurz: 'Eine Woche mit Meditation, bewusstem Atmen und Vijnana Yoga für höchstens sechs Frauen im Fischerdorf Ferragudo – begleitet von einer Berlinerin, die seit über 30 Jahren an der Algarve lebt.',
  arten: ['Meditation & Stille', 'Yoga-Retreat'],
  ziel: 'Portugal',
  region: 'Algarve',
  dauerTage: 8,
  gruppeMax: 6,
  sprachen: ['Englisch', 'Deutsch'],
  eigenesZimmer: true,
  bilder: ['partner/ferragudo-pool', 'partner/ferragudo-hotel', 'partner/ferragudo-zimmer', 'partner/ferragudo-kueche'],
  beschreibung: [
    'Ferragudo ist ein kleines Dorf direkt am Atlantik mit Stränden, Cafés und viel Natur. Du wohnst in der Hotelanlage One2Seven in Strand- und Ortsnähe in deinem eigenen Schlafzimmer, jeden Morgen gibt es ein gesundes Frühstück. Die Gruppe ist auf sechs Frauen begrenzt.',
    'Das gemeinsame Programm findet vormittags von 9 bis 13 Uhr statt: Meditation, Körperwahrnehmung mit Vijnana Yoga, bewusstes Atmen, ein wenig Portugiesisch und Austausch in der Gruppe. Die Nachmittage sind bewusst frei, damit du die Umgebung nach Herzenslust entdecken kannst. Sandra hat Ideen und Vorschläge – aber alles kann, nichts muss: Du entscheidest selbst, was und ob du etwas unternimmst.',
  ],
  verlauf: [
    { tag: 'Täglich', titel: 'Vormittags gemeinsam, nachmittags frei', text: '9–13 Uhr: Meditation, Vijnana Yoga und Körperwahrnehmung, bewusstes Atmen, ein wenig Portugiesisch und Austausch in der Gruppe. Die Nachmittage gehören dir.' },
  ],
  inklusive: [
    '7 Nächte im eigenen Schlafzimmer (Hotelanlage One2Seven)',
    'Tägliches gesundes Frühstück',
    'Gemeinsames Vormittagsprogramm (9–13 Uhr) mit Meditation, Vijnana Yoga und bewusstem Atmen',
    'Austausch in der kleinen Frauengruppe',
    'Täglich ein wenig Portugiesisch, Einblicke in Kultur und Orte',
  ],
  exklusive: ['Flüge', 'Flughafentransfers', 'Optionale Spa-Anwendungen und Ausflüge', 'Persönliche Ausgaben'],
  termine: [
    { von: '2027-01-03', bis: '2027-01-10', preisDZ: 1049 },
    { von: '2027-03-11', bis: '2027-03-18', preisDZ: 1049 },
    { von: '2027-04-03', bis: '2027-04-10', preisDZ: 1049 },
    { von: '2027-10-10', bis: '2027-10-17', preisDZ: 1049 },
    { von: '2027-11-07', bis: '2027-11-14', preisDZ: 1049 },
    { von: '2027-12-05', bis: '2027-12-12', preisDZ: 1049 },
  ],
  bedingungen: [
    'Für Frauen; mindestens 3, höchstens 6 Teilnehmerinnen',
    'Bei Buchung 30 % Anzahlung, der Rest einen Monat vor Anreise – gezahlt wird direkt an die Anbieterin',
    'Storno in den letzten 30 Tagen: 30–15 Tage vorher 50 %, 14–7 Tage 75 %, ab 6 Tagen oder bei Nichtanreise 100 % des Gesamtbetrags',
  ],
  essen: 'Tägliches gesundes Frühstück',
  unterkunft: 'Eigenes Schlafzimmer in einem von zwei Häusern der Hotelanlage (je 3 Zimmer, 2 Bäder, Wohnzimmer und Küche zum Teilen); alle Balkone mit Pool- oder Meerblick, kein Aufpreis',
  leitung: [{ name: 'Sandra Bärenfeldt', rolle: 'Leitet die Frauenwoche', bio: 'Sandra stammt aus Berlin und lebt seit über 30 Jahren an der Algarve. Sie unterrichtet Vijnana Yoga und bietet Strandyoga, Privatstunden und kleine Retreats in Ferragudo an.', sprachen: ['Englisch', 'Deutsch'], foto: 'partner/sandra-baerenfeldt', fotoAlt: 'Sandra Bärenfeldt, Yogalehrerin' }],
  anbieter: { name: 'All life is Yoga', ueber: 'Sandra Bärenfeldt unterrichtet Vijnana Yoga in Lagoa an der Algarve und lädt mehrmals im Jahr zu kleinen Frauen-Auszeiten in Ferragudo ein.', eigenesAngebot: false, web: 'all-life-is-yoga.com' },
});

// Partnerinserat – Freigabe Bishnu Karki (Yoga Asien Reisen / Himalaya Yoga & Ayurveda Zentrum, Potsdam) per Mail an hallo@
// am 11.12.2026 23:15 („Ja dass können Sie machen. Mit original Fotos“). Angaben von himalaya-ayuryoga.de (Stand 12.12.2026, Preise/Termine geprüft).
// Fotos: 5 Originalfotos von himalaya-ayuryoga.de (Reiseseite, 1296 px), auf seinen Wunsch. Live 12.12. (Stephan „Yes, all three“).
alleReisen.push({
  slug: 'yogareise-nepal-kathmandu-pokhara',
  titel: 'Yogareise Nepal: Kathmandutal, Pokhara und Wandern im Annapurna-Vorland',
  kurz: 'Zwei Wochen Nepal mit täglichem Hatha Yoga und Meditation, Tempeln und Stupas im Kathmandutal und leichten Wanderungen mit Blick auf das Annapurna-Massiv – mit deutschsprachiger Reiseleitung.',
  arten: ['Yoga-Retreat', 'Meditation & Stille', 'Pilgerreise'],
  ziel: 'Nepal',
  region: 'Kathmandutal, Pokhara, Dhampus',
  dauerTage: 15,
  gruppeMax: 12,
  sprachen: ['Deutsch'],
  bilder: ['partner/nepal-bhaktapur', 'partner/nepal-kloster-himalaya', 'partner/nepal-yoga', 'partner/nepal-besuch-lama', 'partner/nepal-gruppe-pashupatinath'],
  beschreibung: [
    'Die Reise verbindet tägliche Yoga- und Meditationspraxis mit den spirituellen Orten des Kathmandutals: Budhanilkantha, Pashupatinath, die große Stupa von Bodnath mit der abendlichen Kora sowie Patan und Bhaktapur mit Besuchen bei Kunsthandwerkern und einem Thangka-Maler.',
    'Danach geht es nach Pokhara an den Fewa-See, zur Weltfriedens-Stupa und auf Panoramawegen über Sarangkot und Nagdada. Auf einem alten Pilgerpfad Richtung Mustang wanderst du bis Dhampus, wo ein Tag zur freien Verfügung und für die innere Einkehr eingeplant ist.',
    'Zum Abschluss besuchst du ein tibetisches Flüchtlingslager mit Kloster bei Pokhara. Die Reise wird vom Himalaya Yoga & Ayurveda Zentrum in Potsdam organisiert, vor Ort begleitet eine deutschsprachige Reiseleitung.',
  ],
  verlauf: [
    { tag: 'Tag 1–2', titel: 'Ankommen in Kathmandu', text: 'Flug nach Kathmandu, Transfer ins Hotel, je nach Ankunft Yoga am Abend.' },
    { tag: 'Tag 3–6', titel: 'Kathmandutal', text: 'Täglich Yoga und Meditation; Budhanilkantha, Pashupatinath, Stupa von Bodnath, Patan mit Ayurveda-Programm, Bhaktapur und Besuch bei einem Thangka-Maler.' },
    { tag: 'Tag 7–9', titel: 'Pokhara', text: 'Fahrt nach Pokhara, Bootsfahrt auf dem Fewa-See, Wanderung zur Stupa, Panoramaweg über Sarangkot nach Nagdada.' },
    { tag: 'Tag 10–12', titel: 'Pilgerpfad nach Dhampus', text: 'Wanderung auf dem Pilgerpfad Richtung Mustang nach Dhampus, freier Tag zur Einkehr, Yoga in der Natur, Rückweg nach Pokhara mit tibetischem Kloster.' },
    { tag: 'Tag 13–15', titel: 'Abschied', text: 'Freier Tag in Pokhara, Rückreise nach Kathmandu, Transfer zum Flughafen.' },
  ],
  inklusive: [
    'Übernachtungen im gebuchten Zimmer mit Frühstück',
    'Deutschsprachige Reiseleitung',
    'Dreistündiges Ayurveda-Programm',
    'Alle Transfers von und nach Kathmandu',
    'Vollpension während der Wanderung (ohne Getränke)',
    'Besichtigungen und Eintritte laut Programm',
    'Betreuung durch die lokale Agentur in Nepal',
    'Flug Pokhara – Kathmandu',
  ],
  exklusive: [
    'Internationaler Flug',
    'Mittag- und Abendessen außerhalb der Wanderung, Getränke',
    'Visum Nepal (ca. 50 US$)',
    'Trinkgelder und persönliche Ausgaben',
  ],
  termine: [
    { von: '2026-12-26', bis: '2027-01-09', preisDZ: 1898, preisEZ: 2248 },
    { von: '2027-02-19', bis: '2027-03-05', preisDZ: 1898, preisEZ: 2248 },
    { von: '2027-03-19', bis: '2027-04-02', preisDZ: 1998, preisEZ: 2348 },
    { von: '2027-10-08', bis: '2027-10-22', preisDZ: 1998, preisEZ: 2348 },
    { von: '2027-11-05', bis: '2027-11-19', preisDZ: 2098, preisEZ: 2448 },
    { von: '2027-12-26', bis: '2028-01-09', preisDZ: 2098, preisEZ: 2448 },
  ],
  bedingungen: [
    '6 bis 12 Teilnehmende (Angabe des Veranstalters, 12.12.2026)',
    'Anzahlung 30 % erst nach Erhalt von Reisebestätigung und Sicherungsschein, der Rest 30 Tage vor Reisebeginn – gezahlt wird direkt an den Veranstalter',
    'Storno bis 95 Tage vor Reiseantritt 15 %, danach gestaffelt bis 90 % (laut Reise-AGB des Veranstalters)',
    'Bei zu wenigen Anmeldungen kann der Veranstalter die Reise bis 20 Tage vor Reiseantritt absagen',
  ],
  unterkunft: 'Hotels im Doppelzimmer mit Frühstück, Einzelzimmer gegen Aufpreis (350 €)',
  anforderung: 'Leichte Wanderungen auf Pilger- und Panoramawegen',
  anbieter: { name: 'Himalaya Yoga & Ayurveda Zentrum', ueber: 'Das Zentrum in Potsdam wird von Bishnu Kumar Karki geleitet, Yogalehrer aus Nepal. Neben Yogakursen und Ayurveda-Angeboten organisiert er Yoga-, Ayurveda- und Trekkingreisen nach Nepal, auch unter dem Namen Yoga Asien Reisen.', eigenesAngebot: false, web: 'himalaya-ayuryoga.de' },
  hinweis: 'Preise pro Person ohne internationalen Flug; Einzelzimmer 350 € Aufpreis.',
});

// Partnerinserate Lucy Ratzel Qigong (Berlin) – Freigabe per Mail an hallo@ am 12.12.2026 11:16 („Sehr gerne kannst Du alle meine Reisen
// aufnehmen und den Frühbucherrabatt übernehmen“), mit Antworten: 5–14 Teilnehmende, Insolvenzabsicherung R+V, kein halbes DZ, Frühbucher auch
// über Retreatwelt. Angaben von lucyratzel.com (Stand 12.12.2026). DZ-Preis p. P. = exakter Paketpreis für 2 Personen / 2.
// Fotos: von lucyratzel.com (Fotos von Costas Zissis bzw. Seminarzentrum Schöne Aussicht), live 12.12. (Stephan „Yes, use them and go live“); Kreta/Korfu/Zagori + Porträt seit 14.12. die Auswahl von Costas Zissis (Dropbox-Mail 14.12. 15:20, *_cover = Titelbild; Stephan „Yes, download“).
const lucyAnbieter: Anbieter = { name: 'Lucy Ratzel Qigong', ueber: 'Lucy Ratzel praktiziert seit über 25 Jahren Qigong und unterrichtet Qigong und Chan Mi Gong seit 2011 hauptberuflich. Seit 2018 leitet sie mit dem Landschaftsfotografen Costas Zissis Seminarreisen in Griechenland – bisher über 30.', eigenesAngebot: false, web: 'lucyratzel.com' };
const lucyLeitung: Leitung[] = [{ name: 'Lucy Ratzel', rolle: 'Qigong-Lehrerin, leitet das Retreat', bio: 'Lucy ist zertifizierte Kursleiterin für Qigong und Chan Mi Gong nach den Kriterien des Dachverbands DDQT. Sie praktiziert seit mehr als 25 Jahren Qigong, unterrichtet seit 2011 hauptberuflich und gibt zu den Übungen auch das Hintergrundwissen der chinesischen Tradition weiter.', sprachen: ['Deutsch'], foto: 'partner/lucy-ratzel-portrait', fotoAlt: 'Lucy Ratzel, Qigong-Lehrerin' }];
const lucyBedingungen = [
  'Mindestens 5, höchstens 14 Teilnehmende (meist 10–12)',
  'Anzahlung 25 % mit der Buchungsbestätigung und dem Sicherungsschein (Insolvenzabsicherung über die R+V Versicherung), fällig innerhalb von 7 Tagen; der Rest spätestens 30 Tage vor Reiseantritt – gezahlt wird direkt an die Veranstalterin',
  'Rücktritt: bis 30 Tage vorher 25 %, 29.–19. Tag 30 %, 19.–15. Tag 65 %, ab dem 14. Tag 80 %, ab 30 Stunden vorher und bei Nichtantritt 100 % des Reisepreises',
  'Das Doppelzimmer gibt es für zwei Personen, die zusammen reisen (Paare oder Freund*innen) – ein halbes Doppelzimmer wird nicht vermittelt',
];
const lucyFruehbucher = 'Frühbucherpreis bis 31. Januar 2027 (auch bei Anfrage über Retreatwelt), ebenso für Wiederkommer*innen und Mitglieder ihres Online-Studios';

alleReisen.push({
  slug: 'qigong-retreat-kreta-sougia',
  nurPaare: true,
  titel: 'Qigong & Meditation an Kraftorten Südkretas',
  kurz: 'Elf Tage Qigong, geführte Meditation und Natur in Sougia an der Südküste Kretas – mit Übungsplätzen am Meer, unter Olivenbäumen, an Thermalbecken und an der antiken Stätte Lissos.',
  arten: ['Meditation & Stille'],
  ziel: 'Griechenland',
  region: 'Südkreta',
  dauerTage: 11,
  gruppeMax: 14,
  sprachen: ['Deutsch'],
  bilder: ['partner/lucy-kreta-qigong-strand', 'partner/lucy-kreta-olivenbaeume', 'partner/lucy-kreta-felsbecken', 'partner/lucy-kreta-lissos', 'partner/lucy-kreta-schlucht'],
  beschreibung: [
    'Du wohnst und übst direkt am Meer in Sougia, einem kleinen Ort an der Südküste Kretas mit langem Strand, Schluchten und Wanderwegen. Lucy unterrichtet die Taiji-Qigong-Form Shibashi (Set 2), die geführte Ren-Bu-Meditation aus dem Chan Mi Gong, Klopfübungen, Akupressur und kleine Massagen und erklärt dazu die daoistische Sichtweise und Grundlagen der chinesischen Medizin.',
    'Geübt wird meist draußen, im Schatten alter Olivenbäume und Pinien. An zwei Tagen geht es zu natürlichen Thermalbecken und zur antiken Stätte Lissos; Costas Zissis, Landschaftsfotograf und Ortskenner, begleitet die Gruppe auf den Fahrten und Bootsfahrten. Zwei freie Tage bleiben für eigene Wanderungen oder Strandzeit.',
  ],
  verlauf: [
    { tag: 'Tag 1 · Sa', titel: 'Ankommen', text: 'Anreise, Transfer ab Flughafen Chania (ca. 1:50 Std.).' },
    { tag: 'Tag 2–9', titel: 'Qigong am Meer und an Kraftorten', text: 'Meist Morgen-Qigong um 8 Uhr, Qigong am Vormittag oder ganztags, geführte Meditation am Nachmittag; zwei Ganztage mit Fahrten zu Thermalbecken und nach Lissos. Dienstag und Freitag sind frei.' },
    { tag: 'Tag 10 · Mo', titel: 'Abschluss', text: 'Morgen-Qigong, Qigong und Abschlusskreis.' },
    { tag: 'Tag 11 · Di', titel: 'Abreise', text: 'Transfer zum Flughafen Chania.' },
  ],
  inklusive: [
    '10 Übernachtungen im Apartment (Gästehaus an der Strandpromenade, mit Meerblick)',
    '7 Qigong-Tagesseminare, davon 2 Tage mit Sightseeing und Bootsfahrten',
    'Transfer ab/bis Flughafen Chania',
    'Alle Seminarfahrten',
    'Seminarleitung für Tipps und Fragen an allen 11 Tagen vor Ort',
    'WLAN, auf Wunsch Teilnahmebescheinigung',
    '1 Monat Mitgliedschaft im Online-Studio (falls du noch kein Mitglied bist)',
  ],
  exklusive: ['Flug', 'Verpflegung', 'Transfer ab Heraklion (Aufpreis 290 €)', 'Upgrade Apartment Kategorie 2 (170 €) oder Hotel (Aufpreis auf Anfrage)'],
  termine: [{ von: '2027-05-29', bis: '2027-06-08', preisDZ: 2899 / 2, preisEZ: 1889, frueh: { bis: '2027-01-31', preisDZ: 2649 / 2, preisEZ: 1699 } }],
  bedingungen: lucyBedingungen,
  unterkunft: 'Einfaches Apartment mit Wasserkocher und Kühlschrank an der Strandpromenade, mit Meerblick; Upgrade möglich',
  essen: 'Keine Verpflegung inklusive – Tavernen direkt am Meer',
  leitung: lucyLeitung,
  anbieter: lucyAnbieter,
  hinweis: `Preise pro Person: Einzelzimmer 1.889 €, zwei Personen im Doppelzimmer zusammen 2.899 €. ${lucyFruehbucher}: Einzelzimmer 1.699 €, Doppelzimmer zusammen 2.649 €.`,
});

alleReisen.push({
  slug: 'qigong-retreat-korfu-arillas',
  nurPaare: true,
  titel: 'Qigong am Meer auf Korfu',
  kurz: 'Eine Woche Qigong und geführte Meditation in Arillas im Nordwesten Korfus – morgens am Strand und unter Olivenbäumen, nachmittags Zeit für Meer und Pool. Im Juni/Juli auch als 10-Tage-Retreat.',
  arten: ['Meditation & Stille'],
  ziel: 'Griechenland',
  region: 'Korfu',
  dauerTage: 8,
  gruppeMax: 14,
  sprachen: ['Deutsch'],
  bilder: ['partner/lucy-korfu-qigong-strand', 'partner/lucy-korfu-qigong-olivenhain', 'partner/lucy-korfu-terrasse-meerblick', 'partner/lucy-korfu-sonnenuntergang', 'partner/lucy-korfu-kap-drastis-gruppe'],
  beschreibung: [
    'Arillas ist ein ruhiger Ort an der grünen Nordwestküste Korfus, abseits großer Hotels, mit langem Sandstrand und schönen Sonnenuntergängen. Ihr übt im Schatten alter Olivenbäume und direkt am Strand; die Nachmittage sind meist frei für Strand und Pool, dazu kommen freie Tage für Ausflüge.',
    'Im Juni/Juli unterrichtet Lucy die Taiji-Qigong-Form Shibashi (Set 2), beim 10-Tage-Termin zusätzlich eine Einführung ins Shin Tai. Im August/September steht das Qigong der Fünf Elemente im Mittelpunkt. Immer dabei: die geführte Ren-Bu-Meditation, Klopfübungen, Akupressur und Hintergrundwissen zur chinesischen Tradition.',
  ],
  verlauf: [
    { tag: 'Tag 1', titel: 'Ankommen', text: 'Anreise, Transfer ab Flughafen Korfu (ca. 1 Std.), gemeinsames Abendessen.' },
    { tag: 'Tag 2–7', titel: 'Qigong am Meer', text: 'Meist Morgen-Qigong um 8 Uhr, Qigong von 10:30 bis 13 Uhr, an einigen Tagen geführte Meditation am Nachmittag; zwei freie Tage. Abends gemeinsames Essen.' },
    { tag: 'Tag 8', titel: 'Abreise', text: 'Transfer zum Flughafen Korfu (beim 10-Tage-Termin an Tag 10).' },
  ],
  inklusive: [
    '7 Übernachtungen mit Frühstück im gebuchten Zimmer (10-Tage-Termin: 9)',
    '4 Qigong-Tagesseminare (im Juni/Juli: 6)',
    'Transfer ab/bis Flughafen Korfu',
    'Seminarleitung für Tipps und Fragen an allen Tagen vor Ort',
    'WLAN, Klimaanlage, auf Wunsch Teilnahmebescheinigung',
    '1 Monat Mitgliedschaft im Online-Studio (falls du noch kein Mitglied bist)',
  ],
  exklusive: ['Flug', 'Mittag- und Abendessen'],
  termine: [
    { von: '2027-06-29', bis: '2027-07-06', preisDZ: 2459 / 2, preisEZ: 1559, frueh: { bis: '2027-01-31', preisDZ: 2129 / 2, preisEZ: 1359 } },
    { von: '2027-06-29', bis: '2027-07-08', dauerTage: 10, preisDZ: 3349 / 2, preisEZ: 1999, frueh: { bis: '2027-01-31', preisDZ: 2699 / 2, preisEZ: 1799 } },
    { von: '2027-08-26', bis: '2027-09-02', preisDZ: 2459 / 2, preisEZ: 1559, frueh: { bis: '2027-01-31', preisDZ: 2129 / 2, preisEZ: 1359 } },
  ],
  bedingungen: lucyBedingungen,
  unterkunft: 'Hotel nah am Strand mit großem Pool; alle Zimmer mit Balkon oder Terrasse und Klimaanlage',
  essen: 'Frühstück inklusive, Restaurants und Cafés zu Fuß erreichbar',
  leitung: lucyLeitung,
  anbieter: lucyAnbieter,
  hinweis: `Preise pro Person: 8 Tage Einzelzimmer 1.559 €, zwei Personen im Doppelzimmer zusammen 2.459 €; 10 Tage 1.999 € bzw. 3.349 €. ${lucyFruehbucher}: 8 Tage 1.359 € bzw. 2.129 €, 10 Tage 1.799 € bzw. 2.699 €. Der Termin ab 26. August lässt sich mit Zagori zu 15 Tagen verbinden (Einzelzimmer 2.759 €, Frühbucher 2.489 €).`,
});

alleReisen.push({
  slug: 'qigong-und-tanz-zagori',
  nurPaare: true,
  titel: 'Qigong & griechischer Tanz im Nationalpark Zagori',
  kurz: 'Eine Woche Qigong an Kraftorten im UNESCO-Welterbe Zagori: Felsplateaus, Vikos-Schlucht und Flussufer – mit Tanzworkshop und traditionellem Tanzfest im Bergdorf Mikro Papingo.',
  arten: ['Meditation & Stille'],
  ziel: 'Griechenland',
  region: 'Zagori (Epirus)',
  dauerTage: 8,
  gruppeMax: 14,
  sprachen: ['Deutsch'],
  bilder: ['partner/lucy-zagori-vikos-qigong', 'partner/lucy-zagori-qigong-fluss', 'partner/lucy-zagori-meditation-wiese', 'partner/lucy-zagori-tanzkreis', 'partner/lucy-zagori-papingo-felsen'],
  beschreibung: [
    'Ihr wohnt in Aristi, einem denkmalgeschützten Bergdorf mit Blick auf die Felsplateaus der Vikos-Schlucht und die Papingo Towers. Geübt wird mit Blick auf die Berge, am Fluss im Schatten alter Platanen, in Schluchten und an alten Kraftorten; an einem Tag mit gemeinsamem Sightseeing.',
    'Im Mittelpunkt steht das Qigong der Fünf Elemente, dazu die geführte Ren-Bu-Meditation, Klopfübungen, Akupressur und Hintergrundwissen. Ein Tag gehört dem griechischen Tanz: Workshop mit Evita Theochari, abends traditionelles Tanzfest mit Live-Musik in Mikro Papingo auf 1.300 m. Freie Zeit bleibt zum Baden im Fluss, Wandern oder für die Tavernen im Dorf.',
  ],
  verlauf: [
    { tag: 'Tag 1 · Do', titel: 'Ankommen in Zagori', text: 'Transfer ab Flughafen Korfu mit Fähre nach Igoumenitsa, gemeinsames Abendessen.' },
    { tag: 'Tag 2–6', titel: 'Qigong an Kraftorten', text: 'Morgen-Qigong, Qigong und geführte Meditation, ein Tag mit Sightseeing; Sonntag und Dienstag frei.' },
    { tag: 'Tag 7 · Mi', titel: 'Tanz', text: 'Qigong, Tanzworkshop und abends Tanzfest im Bergdorf.' },
    { tag: 'Tag 8 · Do', titel: 'Abreise', text: 'Transfer zum Flughafen.' },
  ],
  inklusive: [
    '7 Übernachtungen mit Frühstück im familiengeführten Hotel in Aristi',
    '4 Qigong-Tagesseminare mit Sightseeing',
    'Tanzworkshop „Griechische Tänze und Musik“ und traditionelles Tanzfest in Mikro Papingo',
    'Transfer ab/bis Flughafen Korfu inkl. Fähre (Ioannina ebenfalls möglich)',
    'Alle Seminarfahrten, Seminarleitung an allen 8 Tagen vor Ort',
    'WLAN, Klimaanlage, auf Wunsch Teilnahmebescheinigung',
    '1 Monat Mitgliedschaft im Online-Studio (falls du noch kein Mitglied bist)',
  ],
  exklusive: ['Flug', 'Mittag- und Abendessen', 'Ausflüge und Wanderungen an freien Tagen'],
  termine: [{ von: '2027-09-02', bis: '2027-09-09', preisDZ: 2469 / 2, preisEZ: 1399, frueh: { bis: '2027-01-31', preisDZ: 2249 / 2, preisEZ: 1289 } }],
  bedingungen: lucyBedingungen,
  unterkunft: 'Traditionsreiches, modernisiertes Familienhotel in Aristi (evtl. Zimmer im Nachbarhotel), Frühstück gemeinsam auf der Gartenterrasse',
  essen: 'Frühstück inklusive, abends gemeinsames Essen im Dorf',
  leitung: lucyLeitung,
  anbieter: lucyAnbieter,
  hinweis: `Preise pro Person: Einzelzimmer 1.399 €, zwei Personen im Doppelzimmer zusammen 2.469 €. ${lucyFruehbucher}: 1.289 € bzw. 2.249 €. Mit Korfu (26.08.–02.09.) als 15-Tage-Reise kombinierbar. Mit eigenem Mietwagen sinkt die Seminargebühr.`,
});

alleReisen.push({
  slug: 'qigong-wochenende-lindwedel-hannover',
  titel: 'Qigong-Wochenende bei Hannover: Shi Ba Shi und das Holz-Element',
  kurz: 'Ein Frühlings-Wochenende mit Qigong und geführter Meditation im Seminarzentrum Schöne Aussicht in Lindwedel, mitten in der Natur nördlich von Hannover – auch für Anfänger*innen.',
  arten: ['Meditation & Stille'],
  ziel: 'Deutschland',
  region: 'Lindwedel bei Hannover',
  dauerTage: 3,
  sprachen: ['Deutsch'],
  bilder: ['partner/lucy-lindwedel-haus', 'partner/lucy-lindwedel-teich', 'partner/lucy-lindwedel-saal', 'partner/lucy-lindwedel-terrasse', 'partner/lucy-lindwedel-deck'],
  beschreibung: [
    'An diesem Wochenende geht es um die Qigong-Übungsreihe Shi Ba Shi und um das Holz-Element, das in der chinesischen Tradition zum Frühling gehört. Lucy erklärt die Hintergründe, zeigt Übungen, die in Schwung bringen, Akupunkturpunkte zur Selbstanwendung und gibt Ernährungstipps für die Jahreszeit. Abends gibt es jeweils eine geführte Meditation.',
    'Das Seminarzentrum Schöne Aussicht liegt mitten in der Natur, 36 km vom Hauptbahnhof Hannover, gut mit Auto, Zug und S-Bahn erreichbar – mit Garten, Schwimmteichen, Terrassen und Sauna.',
  ],
  verlauf: [
    { tag: 'Freitag', titel: 'Ankommen', text: '17–19 Uhr Seminar, Abendessen, 20:30 Uhr geführte Meditation.' },
    { tag: 'Samstag', titel: 'Seminartag', text: '10–13 und 14–17 Uhr Seminar, Abendessen, 20:30 Uhr geführte Meditation. Für Samstagmittag bringt jede*r eine Kleinigkeit mit.' },
    { tag: 'Sonntag', titel: 'Abschluss', text: '10–13 Uhr Seminar.' },
  ],
  inklusive: ['Seminar Freitag bis Sonntag', 'Zwei Übernachtungen mit Halbpension im gebuchten Zimmer (direkt im Seminarhaus zu bezahlen, im Gesamtpreis enthalten)'],
  exklusive: ['Sauna (10 €)', 'Anreise'],
  termine: [{ von: '2027-04-09', bis: '2027-04-11', preisDZ: 364, preisEZ: 404, frueh: { bis: '2027-01-31', preisDZ: 334, preisEZ: 374 } }],
  bedingungen: [
    'Storno des Seminars: bis 14 Tage vorher kostenfrei, 13–7 Tage vorher 50 %, weniger als 7 Tage vorher keine Erstattung; Umbuchung auf einen späteren Termin möglich',
    'Gezahlt wird direkt an die Veranstalterin bzw. das Seminarhaus',
  ],
  unterkunft: 'Seminarzentrum Schöne Aussicht, Lindwedel: Einzel-, Doppelzimmer oder Studio, Halbpension mit Küchennutzung',
  essen: 'Halbpension (Abendessen Fr/Sa, Frühstück Sa/So)',
  anforderung: 'Auch für Anfänger*innen',
  leitung: lucyLeitung,
  anbieter: lucyAnbieter,
  hinweis: 'Gesamtpreis pro Person = Seminar 210 € plus zwei Nächte mit Halbpension (Doppelzimmer 154 €, Einzelzimmer 194 €). Bei Frühbuchung bis 31. Januar 2027 kostet das Seminar 180 €. Nur auf Anfrage gibt es den Samstag einzeln (110 €, Frühbucherpreis 95 €) oder ein Studio (107 € pro Nacht).',
});

// Partnerinserate Annette Assmy (Mystery School of the Soul, Berlin) – Zusage im Gespräch mit Stephan am 12.12.2026, Stephan: „direkt listen“.
// Angaben von mysteryschoolofthesoul.com (/golden, /shamanictraining, /stellalunar; Stand 12.12.2026). Fotos von ihrer Website.
// Hauptsprache der Retreats Englisch, Übersetzung ins Deutsche möglich (Annette laut Stephan 12.12.).
const annetteAnbieter: Anbieter = { name: 'Mystery School of the Soul (Annette Assmy)', ueber: 'Hinter der Mystery School of the Soul steht Annette Assmy aus Berlin. Sie verbindet Traumarbeit, Ritualtheater, Mystik und schamanische Praxis und bietet Trainings, Retreats und Reisen an – unter anderem nach Ägypten, Irland, Griechenland und Glastonbury (Avalon).', eigenesAngebot: false, web: 'mysteryschoolofthesoul.com' };
const annetteBio = 'Annette verbindet Storytelling, Traumarbeit, Ritualtheater, Mystik und schamanische Praxis. Seit mehr als 15 Jahren lernt sie in andinen und Maya-Traditionen, hat bei Alberto Villoldo gelernt, die Traumarbeit bei Robert Moss vertieft und die westliche Mystik an der Academy of Oracle Arts kennengelernt. Ursprünglich kommt sie aus Film und Improvisationstheater.';
const annetteStorno = 'Die Stornobedingungen erfährst du direkt von Annette, bevor du dich verbindlich anmeldest';

alleReisen.push({
  slug: 'ritualtheater-retreat-assuan-aegypten',
  titel: 'The Golden One: Ritualtheater-Retreat in Assuan, Ägypten',
  kurz: 'Sechs Tage Ritualtheater am Nil: Traumarbeit, Lotus-Rituale, Bewegung, Stimme und der Mythos der Isis – mit Besuch des Philae-Tempels und einer gemeinsamen Ritual-Fotoserie. Geleitet von Annette Assmy und Mariam Khadiga.',
  arten: ['Natur & Schamanismus'],
  ziel: 'Ägypten',
  region: 'Assuan',
  dauerTage: 6,
  gruppeMax: 15,
  sprachen: ['Englisch'],
  uebersetzung: 'Deutsch',
  bilder: ['partner/annette-golden-isis-tor', 'partner/annette-golden-assuan', 'partner/annette-golden-lotus', 'partner/annette-golden-raum'],
  beschreibung: [
    'Sechs Tage lang tauchst du in Assuan, wo der Nil auf die Wüste trifft, in die Mythenwelt des alten Ägypten (Kemet) ein. Im Mittelpunkt steht Isis (Auset) – große Mutter, Herrin der Magie und Hüterin der Geheimnisse – und das Gold als Bild für das innere Licht.',
    'Der Weg dorthin ist Ritualtheater: Mit Körper, Stimme, Bewegung, Masken und Klang gibst du Bildern und Geschichten Gestalt. Schauspielen oder tanzen musst du dafür nicht können. Jeden Morgen teilt ihr eure Träume und deutet sie gemeinsam; sie bestimmen, welche Geschichte entsteht.',
    'Ihr schwimmt bei Sonnenaufgang zum Isis-Tor, besucht den Philae-Tempel und einen Lotusgarten und arbeitet mit dem kemetischen Lebensbaum. Zum Abschluss entsteht eine Serie ritueller Fotografien, die ihr gemeinsam gestaltet.',
  ],
  verlauf: [
    { tag: 'Tag 1 · 30.03.', titel: 'Ankommen in Assuan', text: 'Abholung am Flughafen Assuan, um 16 Uhr Kennenlernen, abends Orakel-Lesung für die Gruppe.' },
    { tag: 'Tag 2 · 31.03.', titel: 'Einstieg ins Ritualtheater', text: 'Morgens Lotus-Übertragung und Traumdeutung, Einführung in Ritualtheater und den kemetischen Lebensbaum, Altarbau; nachmittags Verkörperung und Bewegung.' },
    { tag: 'Tag 3 · 01.04.', titel: 'Isis-Tor und Philae', text: 'Schwimmen zum Isis-Tor bei Sonnenaufgang, Mythos, Erzählen und Ritual; nachmittags Besuch des Philae-Tempels.' },
    { tag: 'Tag 4 · 02.04.', titel: 'Geschichte und Klang', text: 'Storytelling, Klangkomposition und Aufbau des Stücks; nachmittags Besuch eines Lotusgartens.' },
    { tag: 'Tag 5 · 03.04.', titel: 'Das Stück entsteht', text: 'Geschichte, Klang, Bewegung und Gewänder kommen zusammen; nachmittags rituelle Fotografie.' },
    { tag: 'Tag 6 · 04.04.', titel: 'Abschied', text: 'Dankesritual bei Sonnenaufgang am Isis-Tor, Abschlusskreis, leichtes Mittagessen, um 14 Uhr Transfer zum Flughafen.' },
  ],
  inklusive: [
    '5 Nächte im gebuchten Zimmer',
    'Halbpension',
    'Abholung am Flughafen Assuan und Transfer zum Flughafen am Abreisetag',
    'Eintritt in den Philae-Tempel',
    'Ritualtheater, Traumarbeit und Rituale laut Programm',
  ],
  exklusive: ['Internationaler Flug nach Kairo', 'Inlandsflug Kairo – Assuan und zurück', 'Trinkgeld für örtliche Guides', 'Souvenirs'],
  termine: [{ von: '2027-03-30', bis: '2027-04-04', preisDZ: 1111, preisEZ: 1411 }],
  bedingungen: [
    'Mindestens 6, höchstens 15 Teilnehmende. Ist die Mindestzahl drei Wochen vorher nicht erreicht, bekommst du schriftlich Bescheid; schon gezahlte Beträge werden auf ein späteres Retreat oder einen Workshop angerechnet',
    'Anzahlung 400 € (nicht rückerstattbar) – gezahlt wird per Überweisung oder PayPal direkt an Annette Assmy',
    'Storno (schriftlich): mehr als 60 Tage vorher keine weitere Gebühr, 60–29 Tage vorher 80 %, ab 28 Tagen vorher oder bei Nichtanreise 100 % des Seminarpreises. Nach Absprache kann eine Ersatzperson ohne Aufpreis deinen Platz übernehmen',
  ],
  essen: 'Halbpension',
  unterkunft: 'Doppelzimmer, Einzelzimmer gegen 300 € Aufpreis',
  anforderung: 'Du musst weder schauspielern noch tanzen können – nur bereit sein, zuzuhören',
  nichtFuer: ['Ritualtheater ist eine künstlerische, erfahrungsorientierte Praxis – keine Psychotherapie und keine medizinische Behandlung.'],
  leitung: [
    { name: 'Annette Assmy', rolle: 'Leitet das Retreat', bio: annetteBio + ' Spirituelle Reisen durch Ägypten begleitet sie seit vier Jahren.', sprachen: ['Englisch', 'Deutsch'], foto: 'partner/annette-assmy', fotoAlt: 'Annette Assmy' },
    { name: 'Mariam Khadiga', rolle: 'Leitet das Retreat mit, Gründerin von The Travelling Temples', bio: 'Mariam ist deutsch-ägyptische Psychologin und Gründerin von The Travelling Temples. Aufgewachsen zwischen Deutschland und Ägypten, gestaltet sie seit fünf Jahren Reisen zu den heiligen Stätten Ägyptens – inspiriert vom kemetischen Lebensbaum und der Tradition des Blauen Lotus.', sprachen: ['Deutsch', 'Englisch'], foto: 'partner/mariam-khadiga', fotoAlt: 'Mariam Khadiga' },
  ],
  anbieter: annetteAnbieter,
  hinweis: 'Preis pro Person im Doppelzimmer, Einzelzimmer 300 € Aufpreis. Das Retreat ist auf Englisch; eine Übersetzung ins Deutsche ist auf Anfrage möglich.',
});

alleReisen.push({
  slug: 'schamanisches-training-earthkeeper-irland',
  titel: 'Earthkeeper: Schamanisches Training mit Munay-Ki-Riten in Irland',
  kurz: 'Zwei Module à acht Tage nahe Cork: der andine Weg des Earthkeepers mit Munay-Ki-Riten, deiner eigenen Mesa (Medizinbündel aus 13 Steinen) und Zeremonien an Quellen, Flüssen und alten Steinen. Geleitet von Annette Assmy.',
  arten: ['Natur & Schamanismus'],
  ziel: 'Irland',
  region: 'Coachford bei Cork',
  dauerTage: 16,
  sprachen: ['Englisch'],
  uebersetzung: 'Deutsch',
  ohneUnterkunft: true,
  bilder: ['partner/annette-earthkeeper-mesa', 'partner/annette-earthkeeper-irland-see', 'partner/annette-earthkeeper-heilige-quelle', 'partner/annette-earthkeeper-river-lee', 'partner/annette-earthkeeper-kueste'],
  beschreibung: [
    'Ein Earthkeeper sieht mit dem Herzen und lebt in bewusster Beziehung zu den Kräften der Natur. In diesem Training lernst du den schamanischen Weg der Anden-Tradition kennen – mit Ayni, dem heiligen Austausch, und den Tugenden Weisheit (Yachay), Liebe (Munay) und Kraft (Llankay).',
    'In zwei Modulen à acht Tagen gehst du durch die vier Himmelsrichtungen mit Schlange, Jaguar, Kolibri und Adler und empfängst die Munay-Ki-Riten. Dabei entsteht deine eigene Mesa, ein Medizinbündel aus 13 Steinen und Kristallen.',
    'Das Training findet im Holly Cottage Holistic Retreat Center bei Coachford nahe Cork statt. Für Zeremonien geht ihr hinaus in die Natur: an den River Lee, zu heiligen Quellen wie St. Olan’s Well, zum Mullinhassig-Wasserfall und zu einem alten Ogham-Stein.',
  ],
  verlauf: [
    { tag: 'Modul 1 · 01.–08.05.', titel: 'Schlange und Jaguar', text: 'Süden und Westen, Erde und Wasser: alte Muster ablegen, die ersten Munay-Ki-Riten (Heiler, Bänder der Kraft, Harmonie, Seher), schwere Energie in leichte verwandeln, symbolische Todesriten, Daykeeper- und Wisdomkeeper-Ritus.' },
    { tag: 'Modul 2 · 14.–21.08.', titel: 'Kolibri und Adler', text: 'Norden und Osten, Luft und Feuer: der Stimme der Seele folgen, Earthkeeper-, Starkeeper- und Altomesayok-Riten, dein Linienstein, eine Reise in die obere Welt und der Schöpfer-Ritus.' },
  ],
  inklusive: ['Training und Unterricht in beiden Modulen (je 8 Tage)', 'Munay-Ki-Riten und Einweihungen laut Programm', 'Handouts', 'Tee, Kaffee und Kekse'],
  exklusive: ['Anreise und Flüge', 'Unterkunft (organisierst du selbst)', 'Ein vegetarisches Essen am Tag (10 € pro Tag)', 'Fahrten zu den Zeremonie-Orten (Fahrgemeinschaft, Taxi o. Ä.)', 'Material'],
  termine: [{ von: '2027-05-01', bis: '2027-08-21', preisDZ: 1800 }],
  bedingungen: ['Bezahlung in einem Betrag oder in 3, 4 oder 5 Raten – direkt an Annette Assmy', annetteStorno],
  essen: 'Ein vegetarisches Essen am Tag für 10 € (nicht im Preis); Tee, Kaffee und Kekse inklusive',
  unterkunft: 'Nicht im Preis – du organisierst sie selbst; Ort des Trainings ist das Holly Cottage Holistic Retreat Center',
  leitung: [
    { name: 'Annette Assmy', rolle: 'Pampamesayok, leitet das Training', bio: 'Annette ist Zeremonienleiterin und geht den Weg der Earthkeeper. Sie lernte bei der Four Winds Society von Dr. Alberto Villoldo und ist in Luminous Healing und Energiemedizin zertifiziert. Von 2014 bis 2016 lernte sie bei peruanischen Schamanen (Paqos) an der Serena Anchanchu School in Holland, die sie als Pampa Mesayok einweihten und ihr erlaubten, diese Einweihungen weiterzugeben.', sprachen: ['Englisch', 'Deutsch'], foto: 'partner/annette-assmy-trommel', fotoAlt: 'Annette Assmy mit Trommel' },
  ],
  anbieter: annetteAnbieter,
  hinweis: 'Zwei Module à 8 Tage: 1.–8. Mai und 14.–21. August 2027. Preis 1.800 € pro Person für das Training, ohne Unterkunft und Verpflegung. Das Training ist auf Englisch; eine Übersetzung ins Deutsche ist auf Anfrage möglich.',
});

alleReisen.push({
  slug: 'stellalunar-training-aegina-griechenland',
  titel: 'Stellalunar: Hybrid-Training mit einer Woche auf Aegina, Griechenland',
  kurz: 'Vier Monate Online-Training zu ägyptischer Kosmologie, Traumarbeit, Klang und Sterneneinweihungen – mit 13 Live-Abenden und einer Abschlusswoche im Herrenhaus Oikia Karapanou auf Aegina. Geleitet von Annette Assmy, mit Gastlehrerin Elisabeth Alfstad.',
  arten: ['Natur & Schamanismus'],
  ziel: 'Griechenland',
  region: 'Aegina',
  dauerTage: 7,
  sprachen: ['Englisch'],
  uebersetzung: 'Deutsch',
  bilder: ['partner/annette-stellalunar-oikia', 'partner/annette-stellalunar-fenster', 'partner/annette-stellalunar-garten', 'partner/annette-stellalunar-haus', 'partner/annette-stellalunar-aegina'],
  beschreibung: [
    'Stellalunar ist eine viermonatige Reise in die heilige Kosmologie des alten Ägypten (Kemet), in die Welt der Träume und in die Kunst von Ritual und Einweihung. Du arbeitest mit Hathor (Het-Heru), Seshat, Maat und Thoth, mit Klang, Gesang und einem lebendigen Altar.',
    'Von März bis Juni 2027 trefft ihr euch zu 13 Live-Sitzungen per Zoom, meist abends von 19 bis 22 Uhr deutscher Zeit, einige am Wochenende nachmittags. Wer eine Sitzung verpasst, sieht am nächsten Tag die Aufzeichnung. Du empfängst die Sterneneinweihungen von Sirius, Venus, den Plejaden, Orion, Merkur und dem Kreuz des Südens, arbeitest mit einem Kristallschädel und einem Kristall-Medizinbündel und lernst, Ritualräume zu halten und Zeremonien zu leiten.',
    'Zum Abschluss verbringt ihr eine Woche in Oikia Karapanou, einem Herrenhaus aus dem 19. Jahrhundert mit großem Garten nahe am Meer, auf der Insel Aegina – mit der Fähre etwa 75 Minuten von Athen. Nach dem Training bekommst du ein Zertifikat der Mystery School of the Soul.',
  ],
  verlauf: [
    { tag: 'Online · März', titel: 'Grundlagen und erste Sternenfrequenzen', text: 'Am 7., 11., 18. und 27. März: Eröffnungszeremonie mit Hathor-Übertragung, Seshat und Maat, Altarbau; Venus-, Orion- und Merkur-Frequenzen, Thoth und die Smaragdtafel.' },
    { tag: 'Online · April', titel: 'Sirius, Kristalle und Plejaden', text: 'Am 10., 20., 22. und 29. April: Sirius-Frequenzen und Isis, Kristallschädel-Aktivierung, Plejaden und die sieben Hathoren, Klang und Gesang, Einstieg in die Traumarbeit.' },
    { tag: 'Online · Mai', titel: 'Traumarbeit und Tempel des Herzens', text: 'Am 13., 20. und 30. Mai: Träume deuten, Seelenrückholung im Traum, die Lehren der Hathor und Traum-Inkubation.' },
    { tag: 'Online · Juni', titel: 'Sekhmet, Ankh und heilige Hochzeit', text: 'Am 4. und 10. Juni: Sekhmet und die Alchemie der Energien, Ankh-Aktivierung, goldenes Bewusstsein und Hieros Gamos.' },
    { tag: 'Aegina · 21.–27.06.', titel: 'Abschlusswoche auf Aegina', text: 'Anreise bis 16 Uhr. Zeremonielle Arbeit, Naturverbindung, Altarbau, Qoya-Bewegung und Sacred Scrolls mit Elisabeth, Sternenaktivierungen, Klang und Wasser, ein Ritualtheater-Beitrag von euch und die abschließende Einweihung. Abreise am 27. Juni um 12 Uhr.' },
  ],
  inklusive: [
    '13 Live-Sitzungen per Zoom mit Aufzeichnungen, 6 Monate Zugang zur Online-Plattform',
    '6 Nächte im Doppelzimmer mit Halbpension auf Aegina',
    'Handouts, Audio- und Videomaterial',
    'Unterricht, Übertragungen und Zeremonien mit Annette',
    'Eine persönliche Orakel-Lesung',
    'WhatsApp-Gruppe für Fragen',
    'Zertifikat der Mystery School of the Soul',
    '5 % Rabatt auf ein späteres Retreat oder eine Reise',
  ],
  exklusive: ['Material für das Training', 'Flug nach Athen und Fähre nach Aegina', 'Anteilige Taxi- oder Autokosten zu Orten auf der Insel', 'Einzelzimmer (Aufpreis)', 'Souvenirs'],
  termine: [{ von: '2027-03-07', bis: '2027-06-27', preisDZ: 1777 }],
  bedingungen: ['Ratenzahlung möglich (Anzahlung 444,25 €) – gezahlt wird direkt an Annette Assmy', annetteStorno],
  essen: 'Halbpension auf Aegina: Frühstück und ein spätes Mittag- oder frühes Abendessen',
  unterkunft: 'Oikia Karapanou, Herrenhaus aus dem 19. Jahrhundert mit großem Garten nahe am Meer; Doppelzimmer, Einzelzimmer gegen Aufpreis',
  anforderung: 'Keine Vorerfahrung nötig; Offenheit für spirituelle Lehren und etwas Erfahrung mit Zeremonien helfen',
  leitung: [
    { name: 'Annette Assmy', rolle: 'Energieheilerin und Zeremonienleiterin, leitet das Training', bio: annetteBio, sprachen: ['Englisch', 'Deutsch'], foto: 'partner/annette-assmy-stellalunar', fotoAlt: 'Annette Assmy' },
    { name: 'Elisabeth Alfstad', rolle: 'Gastlehrerin, Energieheilerin und Reiki-Meisterin', bio: 'Elisabeth ist internationale Rednerin, spirituelle Lehrerin und Mentorin mit über 20 Jahren Erfahrung. Im Mittelpunkt ihrer Arbeit stehen das göttlich Weibliche, das heilige Herz und die Lehre des Hieros Gamos.', sprachen: ['Englisch'], foto: 'partner/elisabeth-alfstad', fotoAlt: 'Elisabeth Alfstad' },
  ],
  anbieter: annetteAnbieter,
  hinweis: 'Online-Teil März bis Juni 2027, Präsenzwoche auf Aegina vom 21. bis 27. Juni 2027. Preis 1.777 € pro Person für das ganze Training, inklusive Doppelzimmer und Halbpension auf Aegina; Einzelzimmer gegen Aufpreis. Das Training ist auf Englisch; eine Übersetzung ins Deutsche ist auf Anfrage möglich.',
});

// Partnerinserate Ubuntu Yoga – Yoga mit Regina (Regina Harrar, München) – Zusage per Mail am 14.12.2026 auf die Vorschau
// („Auch meine anderen Yoga-Reisen und Retreats darfst du gerne mit aufnehmen“), Stephan: „nimm sie gleich mit auf“.
// Angaben von ubuntu-yoga.de (?page_id=11992 Iraklia, 17491 Weissensee, 16745 Brixen, 11822 Über mich; Stand 14.12.2026).
// Winterretreat Chiemgau 10.–13.12.2026 und Frühlingsretreat Umbrien 03/2026 liegen in der Vergangenheit – nicht aufgenommen.
// Preis = Yogaprogramm (ohneUnterkunft): die Unterkunft bucht und bezahlt der Gast immer selbst direkt beim Haus.
// Offen laut Regina: Zimmerpreise 2027 des Meltemi Retreats und Fährzeiten (Iraklia) – im Inserat neutral formuliert.
// Fotos von ubuntu-yoga.de (wie bei Annette Assmy, Stephan „direkt listen“); eigene Fotos von Regina erbitten.
const reginaAnbieter: Anbieter = { name: 'Ubuntu Yoga – Yoga mit Regina', ueber: 'Hinter Ubuntu Yoga steht Regina Harrar aus München. Sie unterrichtet Vinyasa Yoga im Studio in Schwabing und Yin Yoga online, gibt Privatstunden und Business Yoga und leitet mehrmals im Jahr Yoga-Retreats – 2027 am Weissensee in Kärnten, auf der griechischen Insel Iraklia und bei Brixen in Südtirol. Ubuntu steht für sie für Menschlichkeit, Nächstenliebe und Gemeinsinn.', eigenesAngebot: false, web: 'ubuntu-yoga.de' };
const reginaLeitung: Leitung[] = [{ name: 'Regina Harrar', rolle: 'Yogalehrerin, leitet das Retreat', bio: 'Regina kommt vom Tanz: Sie lernte an der Akademie des Tanzes in Mannheim und stand danach auch im Fernsehen auf der Bühne. 2003 fand sie zum Yoga. Sie ließ sich 2007 in Hamburg und 2010 in der Sivananda-Lehrerausbildung in Indien ausbilden, lernte Yin Yoga 2012–2013 in Sydney nach Paul Grilley und 2018 ein zweites Mal auf Ibiza; dazu kommen eine Ayurveda-Ausbildung in Indien und eine Thaimassage-Ausbildung in Chiang Mai (beide 2011). In ihren Stunden verbindet sie Hatha, Vinyasa und Yin Yoga mit Pranayama und Meditation und achtet auf eine anatomisch gute Ausrichtung.', sprachen: ['Deutsch'], foto: 'partner/regina-harrar', fotoAlt: 'Regina Harrar, Yogalehrerin' }];
const reginaFuerWen = 'Gedacht für Menschen mit etwas Yoga-Erfahrung. Als Einsteiger*in bist du willkommen, wenn du schon einige Anfängerstunden besucht hast und die grundlegenden Asanas kennst';
const reginaStorno = 'Die Stornobedingungen für das Yogaprogramm erfährst du direkt von Regina, bevor du dich verbindlich anmeldest';

alleReisen.push({
  slug: 'yoga-retreat-iraklia-kykladen',
  titel: 'Yoga & Meer auf der Kykladeninsel Iraklia',
  kurz: 'Eine Woche Vinyasa, Ashtanga und Yin Yoga mit Meerblick auf einer kleinen, ursprünglichen Insel der Kleinen Kykladen – in einer Gruppe von 8 bis 10 Personen, mit geführter Inselwanderung und Bootstour.',
  arten: ['Yoga-Retreat'],
  ziel: 'Griechenland',
  region: 'Iraklia (Kleine Kykladen)',
  dauerTage: 8,
  gruppeMax: 10,
  sprachen: ['Deutsch'],
  ohneUnterkunft: true,
  bilder: ['partner/ubuntu-iraklia-terrasse', 'partner/ubuntu-iraklia-shala', 'partner/ubuntu-iraklia-steilkueste', 'partner/ubuntu-iraklia-shala-abend', 'partner/ubuntu-iraklia-zimmer'],
  beschreibung: [
    'Iraklia gehört zu den Kleinen Kykladen und ist mit rund 18 Quadratkilometern eine der kleinsten bewohnten Inseln der Ägäis. Es gibt keinen Flughafen und keinen Massentourismus, dafür Steilküsten, versteckte Buchten, Wanderwege durch Thymian und wilden Salbei und familiengeführte Tavernen. Die Insel gehört zum Schutzgebietsnetz Natura 2000.',
    'Du wohnst im Meltemi Retreat, einem familiär geführten Haus mit sechs Zimmern, sonnigen Terrassen und einer offenen Yoga-Shala mit Blick über die Ägäis. Morgens unterrichtet Regina kraftvolles Vinyasa und Ashtanga Yoga, danach gibt es einen gemeinsamen Brunch. Am späten Nachmittag folgt Yin Yoga mit Meditation und Pranayama – zusammen etwa 18 bis 20 Stunden, für alle Yoga-Level.',
    'Dazwischen bleibt viel Zeit für Sonne, Meer und dich selbst. Zwei Ausflüge sind dabei: eine geführte Wanderung über die Insel und eine fünfstündige Bootstour zu abgelegenen Buchten. Ein Auto brauchst du nicht – zwei Strände und mehrere Tavernen erreichst du zu Fuß, für weitere Wege gibt es den Fahrservice des Gastgebers. Vor Ort bietet die Massagetherapeutin Steffi Massagen an.',
  ],
  verlauf: [
    { tag: 'Tag 1 · Sa 18.09.', titel: 'Ankommen auf Iraklia', text: 'Anreise mit der Fähre. Fanis, der Gastgeber des Meltemi Retreats, holt dich kostenlos am Hafen ab.' },
    { tag: 'Tag 2–7', titel: 'Yoga, Meer und Zeit für dich', text: 'Morgens Vinyasa und Ashtanga mit Meerblick, danach gemeinsamer Brunch. Tagsüber Sonne, Meer, Massagen oder freie Zeit, spätnachmittags Yin Yoga mit Meditation und Pranayama, abends in die Taverne. An zwei Tagen geführte Inselwanderung bzw. fünfstündige Bootstour.' },
    { tag: 'Tag 8 · Sa 25.09.', titel: 'Abreise', text: 'Abreise mit der Fähre.' },
  ],
  inklusive: [
    'Yogaunterricht, etwa 18–20 Stunden: Vinyasa und Ashtanga am Morgen, Yin Yoga mit Meditation und Pranayama am späten Nachmittag',
    'Geführte Inselwanderung',
    'Fünfstündige geführte Bootstour zu abgelegenen Buchten',
    'Persönliche Betreuung während des Retreats',
    'Kostenlose Abholung am Hafen von Iraklia durch den Gastgeber',
  ],
  exklusive: [
    'Unterkunft mit täglichem Brunch – buchst du selbst direkt beim Meltemi Retreat (Preise siehe Hinweis)',
    'Klimaabgabe auf die Übernachtung',
    'Anreise mit Flug und Fähre',
    'Massagen',
  ],
  termine: [{ von: '2027-09-18', bis: '2027-09-25', preisDZ: 650, frueh: { bis: '2027-05-31', preisDZ: 600 } }],
  bedingungen: [
    'Kleine Gruppe mit 8 bis 10 Teilnehmenden',
    'Die Unterkunft buchst du selbst direkt beim Meltemi Retreat und bezahlst sie vor Ort. Der Vertrag über die Unterkunft kommt nur zwischen dir und dem Haus zustande, es gelten dessen Buchungs-, Zahlungs- und Stornobedingungen. Am Yogaprogramm kannst du auch teilnehmen, wenn du woanders wohnst',
    'Storno des Yogaprogramms in Textform (z. B. per E-Mail): bis einschließlich 20.06.2027 kostenfrei, bis 20.07.2027 25 %, bis 19.08.2027 50 %, ab 20.08.2027 oder bei Nichterscheinen 90 % der Teilnahmegebühr. Findest du eine Ersatzperson oder wird dein Platz neu vergeben, fallen keine Stornogebühren an',
    'Sagt Ubuntu Yoga das Yogaprogramm ab, bekommst du die gezahlte Teilnahmegebühr vollständig zurück',
  ],
  essen: 'Täglicher gemeinsamer Brunch nach der Morgenpraxis (mit der Unterkunft gebucht), abends Tavernen in der Nähe',
  unterkunft: 'Meltemi Retreat: familiär geführtes Haus mit sechs Zimmern, Terrassen und Open-Air-Yoga-Shala mit Meerblick – Classic- oder Superior-Zimmer, als Doppel- oder Einzelzimmer',
  anforderung: 'Alle Yoga-Level sind willkommen. Kein Auto nötig: Der nächste Strand liegt rund 10 Gehminuten entfernt',
  leitung: reginaLeitung,
  anbieter: reginaAnbieter,
  hinweis: 'Preis pro Person für das Yogaprogramm 650 €, Frühbucherpreis bis 31. Mai 2027: 600 €. Dazu kommt die Unterkunft mit täglichem Brunch, die du direkt beim Meltemi Retreat buchst. Zur Orientierung nennt Reginas Seite (Stand Dezember 2026) für 7 Nächte: Classic-Doppelzimmer 441 €, Superior-Doppelzimmer 504 € pro Person, Classic-Einzelzimmer 787,50 €, Superior-Einzelzimmer 913,50 € – vorbehaltlich Verfügbarkeit und Bestätigung. Die verbindlichen Zimmerpreise 2027 nennt dir der Gastgeber auf Anfrage. Iraklia hat keinen Flughafen: Du reist selbst an, etwa über Athen mit der Fähre ab Piräus über Naxos oder per Flug nach Naxos, Mykonos oder Santorini und weiter mit der Fähre. Die Fährzeiten für 2027 folgen.',
});

alleReisen.push({
  slug: 'yoga-retreat-weissensee-kaernten',
  titel: 'Sommer-Yoga am Weissensee in Kärnten',
  kurz: 'Fünf Tage Yoga zwischen See und Bergen: morgens dynamisches Yoga, abends Yin Yoga, dazwischen Zeit zum Schwimmen, Wandern und Entspannen – im familiengeführten Hotel zum Weissensee am Nordufer.',
  arten: ['Yoga-Retreat'],
  ziel: 'Österreich',
  region: 'Weissensee (Kärnten)',
  dauerTage: 5,
  gruppeMax: 15,
  sprachen: ['Deutsch'],
  ohneUnterkunft: true,
  bilder: ['partner/ubuntu-weissensee-steg-yoga', 'partner/ubuntu-weissensee-see', 'partner/ubuntu-weissensee-yogaraum', 'partner/ubuntu-weissensee-boot', 'partner/ubuntu-weissensee-hotel'],
  beschreibung: [
    'Türkisblaues Wasser, grüne Wiesen und Berge rundherum: Im Juni lädt Regina an den Weissensee in Kärnten ein. Ihr wohnt im Hotel zum Weissensee, einem familiengeführten 4-Sterne-Haus am Nordufer mit eigenem Badestrand, Liegewiese und Badesteg.',
    'Jeder Tag beginnt mit einer dynamischen Yogastunde und dem gemeinsamen Frühstück und endet mit einer ruhigen Yin-Yogastunde und dem gemeinsamen Abendessen. Morgens und abends sind es jeweils 90 Minuten – eine Mischung aus Hatha und Yin Yoga mit Meditation, Atem- und Achtsamkeitsübungen, teils draußen in der Natur.',
    'Dazwischen hast du frei: schwimmen, lesen, Stand-up-Paddling, wandern oder Ausflüge rund um den See. Alle Programmpunkte sind Angebote – du entscheidest selbst, was dir guttut.',
  ],
  verlauf: [
    { tag: 'Tag 1 · Mi 09.06.', titel: 'Ankommen', text: 'Beginn des Retreats um 17 Uhr.' },
    { tag: 'Tag 2–4', titel: 'Yoga, See und Berge', text: 'Morgens dynamische Yogastunde, danach gemeinsames Frühstück. Freie Zeit zum Erholen, Schwimmen, Paddeln, Wandern oder für Ausflüge. Abends Yin Yoga und gemeinsames Abendessen.' },
    { tag: 'Tag 5 · So 13.06.', titel: 'Abschluss', text: 'Ende des Retreats gegen 12 Uhr.' },
  ],
  inklusive: [
    'Täglich morgens und abends 90 Minuten Yoga (Hatha und Yin Yoga) mit Meditation, Atem- und Achtsamkeitsübungen',
    'Kleine Gruppe mit 10 bis höchstens 15 Personen',
    'Checkliste, Packliste und alle Infos zum Ablauf nach deiner Anmeldung',
  ],
  exklusive: [
    'Unterkunft mit Halbpension – buchst du selbst direkt beim Hotel zum Weissensee (Preise siehe Hinweis)',
    'Ortstaxe 4,50 € pro Person und Nacht (18 € für 4 Nächte)',
    'Anreise',
  ],
  termine: [{ von: '2027-06-09', bis: '2027-06-13', preisDZ: 550 }],
  bedingungen: [
    'Kleine Gruppe mit 10 bis höchstens 15 Teilnehmenden',
    'Du meldest dich zuerst bei Regina zum Retreat an und buchst danach dein Zimmer selbst direkt beim Hotel – mit dem Hinweis, dass du am Yoga-Retreat mit Regina vom 9. bis 13. Juni 2027 teilnimmst',
    'Storno der Zimmerbuchung laut Hotel: bis 14 Tage vor Anreise kostenlos, ab 13 Tagen vorher 90 % des Buchungswertes',
    reginaStorno,
  ],
  essen: 'Halbpension mit Frühstück und Abendessen, im Zimmerpreis des Hotels enthalten – regionale Küche',
  unterkunft: 'Hotel zum Weissensee (4 Sterne, familiengeführt) mit eigenem Badestrand; Einzel- oder Doppelzimmer, alle mit Dusche/WC, Flat-TV und Balkon',
  anforderung: reginaFuerWen,
  leitung: reginaLeitung,
  anbieter: reginaAnbieter,
  hinweis: 'Preis pro Person für das Yogaprogramm: 550 €. Dazu kommt die Unterkunft mit Halbpension, die du direkt beim Hotel buchst. Für die 4 Nächte vom 9. bis 13. Juni 2027 nennt Reginas Seite: Einzelzimmer Standard (15 m²) 580 €, Doppelzimmer Standard (20 m²) 580 € pro Person, Doppelzimmer Superior (30–36 m²) 660 € pro Person, jeweils plus 18 € Ortstaxe. Anreise mit dem Auto über die A10 bzw. B87 (kostenlose Parkplätze und Ladestationen am Hotel) oder mit der Bahn bis Greifenburg-Weissensee; von dort bringt dich auf Anfrage ein Shuttle des Hotels zur Unterkunft.',
});

alleReisen.push({
  slug: 'yoga-retreat-brixen-suedtirol',
  titel: 'Herbst-Yoga über Brixen in Südtirol',
  kurz: 'Vier Tage Yoga mit Bergblick im Hotel Fischer in Klerant, fünf Autominuten oberhalb von Brixen: morgens dynamisches Yoga, abends Yin Yoga, dazwischen Wandern, Wellness und Zeit für dich.',
  arten: ['Yoga-Retreat'],
  ziel: 'Italien',
  region: 'Brixen (Südtirol)',
  dauerTage: 4,
  gruppeMax: 15,
  sprachen: ['Deutsch'],
  ohneUnterkunft: true,
  bilder: ['partner/ubuntu-brixen-yogaraum', 'partner/ubuntu-brixen-hotel', 'partner/ubuntu-brixen-wandern', 'partner/ubuntu-brixen-sonnenaufgang', 'partner/ubuntu-brixen-zimmer'],
  beschreibung: [
    'Klare Bergluft, Herbstfarben und der weite Blick über die Südtiroler Berge: Im Oktober lädt Regina ins Hotel Fischer in Klerant ein, ruhig gelegen oberhalb von Brixen. Für das Yoga gibt es einen lichtdurchfluteten Raum mit Panoramablick; dazu kommt ein Wellnessbereich mit Innen- und Außenpool, Saunen und Ruhezonen.',
    'Jeder Tag beginnt mit einer dynamischen Yogastunde und dem gemeinsamen Frühstück und endet mit einer ruhigen Yin-Yogastunde und dem gemeinsamen Abendessen – morgens und abends jeweils 1,5 Stunden, eine Mischung aus Hatha und Yin Yoga mit Meditation und Achtsamkeitsübungen.',
    'Dazwischen ist Zeit zum Erholen, Lesen, Schwimmen, Wandern oder für einen Ausflug nach Brixen. Alle Programmpunkte sind Angebote – du entscheidest selbst, was dir guttut.',
  ],
  verlauf: [
    { tag: 'Tag 1 · Do 14.10.', titel: 'Ankommen', text: 'Am späten Nachmittag Ankommen, Kennenlernen und die erste Yogastunde.' },
    { tag: 'Tag 2–3', titel: 'Yoga und Berge', text: 'Morgens dynamische Yogastunde, danach gemeinsames Frühstück. Freie Zeit zum Erholen, Wandern, für den Wellnessbereich oder einen Ausflug nach Brixen. Abends Yin Yoga und gemeinsames Abendessen.' },
    { tag: 'Tag 4 · So 17.10.', titel: 'Abschluss', text: 'Ende des Retreats gegen 12 Uhr.' },
  ],
  inklusive: [
    'Täglich morgens und abends 1,5 Stunden Yoga (Hatha und Yin Yoga) mit Meditation und Achtsamkeitsübungen',
    'Kleine Gruppe mit 10 bis höchstens 15 Personen',
    'Checkliste, Packliste und alle Infos zum Ablauf nach deiner Anmeldung',
  ],
  exklusive: [
    'Unterkunft und Verpflegung – das Hotel Fischer macht dir ein eigenes Angebot (Preisbeispiele siehe Hinweis)',
    'Massagen im Hotel',
    'Anreise',
  ],
  termine: [{ von: '2027-10-14', bis: '2027-10-17', preisDZ: 600 }],
  bedingungen: [
    'Kleine Gruppe mit 10 bis höchstens 15 Teilnehmenden',
    'Du meldest dich zuerst bei Regina an. Dein Zimmer buchst du danach selbst per E-Mail oder Telefon beim Hotel Fischer, mit dem Hinweis auf Reginas Yoga-Retreat vom 14. bis 17. Oktober 2027 – Regina hat ein Zimmerkontingent reserviert, online kann das Hotel sonst ausgebucht wirken',
    'Du kannst auch teilnehmen, ohne im Hotel zu wohnen: In der Nähe gibt es Pensionen, Ferienwohnungen und Höfe, zu Fuß erreichbar',
    reginaStorno,
  ],
  essen: 'Im Hotel: Frühstücksbuffet und 5-Gänge-Abendmenü (Halbpension, über das Hotel gebucht)',
  unterkunft: 'Hotel Fischer in Klerant, ruhig in Panoramalage oberhalb von Brixen, mit Wellnessbereich; verschiedene Zimmerkategorien, Einzel- oder Doppelzimmer',
  anforderung: reginaFuerWen,
  leitung: reginaLeitung,
  anbieter: reginaAnbieter,
  hinweis: 'Preis pro Person für das Yogaprogramm: 600 €. Unterkunft und Verpflegung buchst du direkt beim Hotel Fischer, das dir ein individuelles Angebot macht. Unverbindliche Preisbeispiele laut Reginas Seite für 3 Nächte mit Halbpension, Nutzung des Wellnessbereichs und Kurbeitrag (inklusive Plose-Seilbahn): Einzelzimmer 510 € (mit Yoga 1.110 €), geteiltes Doppelzimmer 465 € pro Person (mit Yoga 1.065 €). Anreise mit dem Auto (kostenlose Parkplätze) oder mit dem Zug über München und weiter mit dem EuroCity nach Brixen; vom Bahnhof holt dich das Hotel ab oder du nimmst ein Taxi (ca. 15 €).',
});

// Partnerinserat Bella Spiaggia (Theresa Petschko, Bella Spiaggia j.d.o.o., Zagreb) – Zusage per Mail am 14.12.2026 auf die Vorschau
// („Freue mich wenn du mein Retreat anbietest. Gerne auch die frei wählbaren Termine. (Dann sollten es mind. 2 Teilnehmer sein)“;
// „50% Anzahlung ist zu leisten bei Buchung.“; Leitung auf Deutsch und Englisch möglich). Stephan: Listings live nehmen.
// Angaben von bella-spiaggia.com (Startseite, retreat.html, agb.html, ueber-mich.html, impressum.html; Stand 14.12.2026).
// Preise laut Seite: Mehrbettzimmer 840 €, Doppelzimmer 980 €, Einzelzimmer 1.250 € (als Preis p. P. gelesen, wie in der Vorschau).
// preisDZ = 980, weil die Buchungsbox preisDZ als Doppelzimmerpreis rechnet; das Mehrbettzimmer (840 €) steht im Hinweis.
// Restzahlung laut AGB spätestens 7 Tage vor Beginn → gebuehrPartner. Wunschtermine (2–4 Personen) nur im Text, nicht als Termin.
// Fotos: 1 von Theresa per Mail (Meditation am Kiesstrand), Rest von bella-spiaggia.com (Terrasse, Yogagruppe, Bucht, Strand, Porträt).
alleReisen.push({
  slug: 'yoga-retreat-hvar-kroatien',
  mehrbettAnfrage: true,
  titel: 'Retreat & Rethink – Yoga in einer stillen Bucht auf Hvar',
  kurz: 'Fünf Tage in einem kleinen Yogahaus direkt am Meer: Yoga mit Meerblick, Aerial Yoga, Meditation und Atemübungen, Küstenwanderungen zu Naturbuchten und vegetarisches Frühstück und Mittagessen – für höchstens sechs Menschen.',
  arten: ['Yoga-Retreat', 'Meditation & Stille'],
  ziel: 'Kroatien',
  region: 'Hvar (Dalmatien)',
  dauerTage: 5,
  gruppeMax: 6,
  sprachen: ['Deutsch', 'Englisch'],
  bilder: ['partner/bella-spiaggia-strand-meditation', 'partner/bella-spiaggia-yogaterrasse', 'partner/bella-spiaggia-yoga-gruppe', 'partner/bella-spiaggia-bucht', 'partner/bella-spiaggia-kiesstrand'],
  beschreibung: [
    'Das Yogahaus Bella Spiaggia liegt in einer abgeschiedenen Bucht zwischen Olivenbäumen, Pinien und Weingärten, direkt am Meer – rund vier Kilometer von Hvar-Stadt entfernt, in der Nähe von Milna. Der Name kommt aus dem Italienischen und bedeutet „schöner Strand“. Die Bucht ist nicht ans öffentliche Stromnetz angeschlossen, das Haus versorgt sich mit einer eigenen Photovoltaikanlage.',
    'Geübt wird auf der überdachten Holzterrasse mit Blick aufs Meer: Yoga, Aerial Yoga im Tuch, Meditation und Atemübungen, zweimal am Tag. Dazu kommen Küstenwanderungen und Ausflüge zu stillen Naturbuchten (je nach Wetter) und Impulse zu Stressbewältigung und gesunden Gewohnheiten im Alltag. Alle Einheiten sind Einladungen – du kannst auch schwimmen gehen oder dich zurückziehen. Das Retreat passt für alle Erfahrungsstufen.',
    'Die Gruppe ist auf höchstens sechs Teilnehmende begrenzt. Theresa leitet die Woche auf Deutsch, auf Wunsch auch auf Englisch.',
  ],
  verlauf: [
    { tag: 'Tag 1 · Mo 09.08.', titel: 'Ankommen', text: 'Anreise ab 14 Uhr, Zeit zum Schwimmen, die erste Yogapraxis und abends ein gemeinsames Abendessen (nicht im Preis enthalten).' },
    { tag: 'Tag 2–4', titel: 'Eintauchen', text: 'Zwei Einheiten am Tag mit Yoga und Aerial Yoga, dazu Meditation, Atemübungen, Natur und freie Zeit. Ein Tag läuft etwa so: 7:30 Uhr ruhiger Start mit Tee und geführter Meditation, 9 Uhr Frühstück, danach freie Zeit, 12:30 Uhr Praxis und Impulse, 14 Uhr Mittagessen, ab 15 Uhr Natur oder freie Zeit, 18:30 Uhr Abendessen und Austausch, ab 21:30 Uhr Ruhe.' },
    { tag: 'Tag 5 · Fr 13.08.', titel: 'Abschied nehmen', text: 'Morgenpraxis am Strand, Frühstück und Abreise um 10 Uhr.' },
  ],
  inklusive: [
    '4 Übernachtungen im Yogahaus am Meer – im Mehrbett-, Doppel- oder Einzelzimmer',
    'Täglich Yoga und Aerial Yoga, Meditation und Atemübungen',
    'Küstenwanderungen und Ausflüge zu Naturbuchten (je nach Wetter)',
    'Impulse zu Stressbewältigung und gesunden Gewohnheiten',
    'Vegetarisches Frühstück und Mittagessen, Wasser und Tee',
    'Abholung an der Katamaran-Anlegestelle in Hvar-Stadt und Fahrt zum Yogahaus',
  ],
  exklusive: ['An- und Abreise nach Hvar (z. B. Flug, Zug oder Bus nach Split, weiter mit dem Katamaran)', 'Abendessen'],
  termine: [{ von: '2027-08-09', bis: '2027-08-13', preisDZ: 980, preisEZ: 1250 }],
  bedingungen: [
    'Höchstens 6 Teilnehmende',
    'Bei Buchung 50 % Anzahlung, der Rest spätestens 7 Tage vor Beginn – gezahlt wird direkt an Bella Spiaggia',
    'Storno per E-Mail: bis 7 Tage vor Beginn 50 % des Gesamtpreises, danach oder bei Nichterscheinen 100 %',
    'Sagt Bella Spiaggia das Retreat ab, bekommst du alle bereits geleisteten Zahlungen vollständig zurück',
    'Yoga, Aerial Yoga, Meditation und Atemübungen ersetzen keine ärztliche Untersuchung oder Behandlung. Aerial Yoga geschieht teilweise kopfüber: Bei Bluthochdruck, Herz-Kreislauf-Erkrankungen, Grünem Star oder anderen Augenerkrankungen, Schwindel oder einer kürzlichen Operation klärst du die Teilnahme vorher ärztlich ab. Bei Vorerkrankungen, Verletzungen oder in der Schwangerschaft sprichst du vorher mit deiner Ärztin oder deinem Arzt und sagst Theresa vor Beginn Bescheid',
  ],
  essen: 'Vegetarisches Frühstück und Mittagessen, dazu Wasser und Tee. Das Abendessen ist nicht im Preis enthalten',
  unterkunft: 'Yogahaus Bella Spiaggia direkt am Meer: Mehrbettzimmer, Doppelzimmer oder Einzelzimmer. Im Mehrbettzimmer-Paket ist gegen Aufpreis und je nach Verfügbarkeit auch eine eigene Unterkunft im Nachbarort möglich',
  anforderung: 'Für alle Erfahrungsstufen, vom Einstieg bis zur geübten Praxis. Aerial Yoga teils kopfüber – bei Vorerkrankungen vorher ärztlich abklären',
  leitung: [{ name: 'Theresa Petschko', rolle: 'Yogalehrerin, Gründerin von Bella Spiaggia, leitet das Retreat', bio: 'Yoga begleitet Theresa seit ihrer Studienzeit. Über zehn Jahre war sie Führungskraft im Asset Management für Immobilien und erlebte dort, wie Stress und Verantwortung auf die Gesundheit wirken. Heute ist sie zertifizierte Yogalehrerin und Aerial-Yoga-Lehrerin, Achtsamkeits- und Meditationstrainerin sowie Longevity- und Biohacking-Coach und hat Kurse zu Lifestyle- und Wellness-Coaching und Ernährung bei der Harvard Medical School (Executive Education) belegt. Erfahrungen sammelte sie unter anderem auf Bali, in Thailand, in Japan und bei Workshops zu Qi Gong und Achtsamkeit im Shaolin-Tempel. Sie verbindet Lifestyle Medicine mit Yoga, Meditation, Achtsamkeit und Zen.', sprachen: ['Deutsch', 'Englisch'], foto: 'partner/theresa-petschko', fotoAlt: 'Theresa Petschko, Yogalehrerin' }],
  anbieter: { name: 'Bella Spiaggia', ueber: 'Bella Spiaggia ist das kleine Yogahaus von Theresa Petschko in einer Bucht bei Milna auf der kroatischen Insel Hvar. Dort leitet sie Yoga-Retreats für kleine Gruppen und auf Anfrage private Retreats für zwei bis vier Personen. Betreiberin ist die Bella Spiaggia j.d.o.o. mit Sitz in Zagreb.', eigenesAngebot: false, web: 'bella-spiaggia.com' },
  hinweis: 'Preise pro Person für die fünf Tage: Mehrbettzimmer 840 €, Doppelzimmer 980 €, Einzelzimmer 1.250 €. Online buchbar sind Doppel- und Einzelzimmer; einen Platz im Mehrbettzimmer fragst du unverbindlich über das Anfrageformular an. Außerhalb der Gruppenwoche kannst du von Mitte April bis Mitte Oktober einen eigenen Termin anfragen – als privates Retreat ab 2 Personen (bis 4 Personen), ab 980 € pro Person. Anreise: mit Flug, Zug, Bus oder Auto nach Split, von dort mit dem Katamaran direkt in die Altstadt von Hvar, wo du abgeholt wirst. Mit dem Auto nimmst du die Autofähre von Split nach Stari Grad und fährst selbst zum Yogahaus.',
});

// Partnerinserate SPIRITUP.TOURS (SPANDAFILM gemeinnützige UG, Berlin; Olga Dijk-Delane) – Zusage per Mail an hallo@ am 11.12.2026 11:15
// („Ich werde diesen gerne annehmen … ab März 2027 drei Reisen, kannst sie gerne reinstellen“). Fakten von spiritup.tours (Stand 14.12.2026).
// Pauschalreisen mit Kundengeldabsicherung + Sicherungsschein (AGB 3.1) → Online-Buchung mit Gebühr zulässig.
// Fotos: von spiritup.tours (Handyfotos der Weihnachtsreise 2025/26, ohne Gesichter im Vordergrund), Stephan 14.12. „Yes, build them“
// (live mit Website-Fotos); Olgas eigene Fotos (erbeten 11.12.) ersetzen sie, sobald sie kommen.
const spiritupAnbieter: Anbieter = { name: 'SPIRITUP.TOURS', ueber: 'SPIRITUP.TOURS ist das Reiseangebot der gemeinnützigen Berliner Filmgesellschaft SPANDAFILM. Gründerin Olga Delane bringt buddhistische und hinduistische Traditionen mit Filmen, Meditationen, Events und Reisen in den deutschsprachigen Raum; die Reisen führen zu den Orten ihrer Filmreihen auf SPIRITUP.VIDEO.', eigenesAngebot: false, web: 'spiritup.tours' };
const spiritupLeitung: Leitung[] = [{ name: 'Olga Delane', rolle: 'Dokumentarfilmerin, Gründerin von SPIRITUP.TOURS, leitet die Reise', bio: 'Olga Delane ist Dokumentarfilmerin und Gründerin der gemeinnützigen Gesellschaft SPANDAFILM und des Projekts SPIRITUP.WORLD. Seit fast zehn Jahren reist sie regelmäßig nach Indien und möchte mit ihren Reisen alle daran teilhaben lassen, die bereit sind, die Welt mit anderen Augen zu sehen.', sprachen: ['Deutsch'] }];
const spiritupBedingungen = (rest: string) => [
  `Anzahlung 500 € nach Vertragsschluss und Erhalt des Sicherungsscheins, ${rest}; Raten nach Absprache möglich – gezahlt wird direkt an den Veranstalter`,
  'Bei Rücktritt verlangt der Veranstalter nur die gesetzlich zulässige angemessene Entschädigung (keine feste Stornostaffel)',
  'Mindestteilnehmerzahl 5 Personen, wenn sie im Angebot vereinbart ist',
  'Pauschalreise mit Kundengeldabsicherung und Sicherungsschein (Reisebedingungen von SPIRITUP.TOURS)',
];
const spiritupVideo = 'Drei Monate kostenloser Zugang zu SPIRITUP.VIDEO (Filmreihen wie Ramayana, Adi Shakti und Karna auf Deutsch)';

alleReisen.push({
  slug: 'maha-shivaratri-puttaparthi',
  flugInklusive: true,
  titel: 'Maha Shivaratri im Ashram: zehn Tage in Puttaparthi',
  kurz: 'Die große Nacht Shivas im Ashram Prasanthi Nilayam erleben: zehn Tage mit Meditation, Mantras, Bhajans und gemeinsamer Nachtwache, dazu Tagesausflüge zu alten Tempeln wie Lepakshi – begleitet von der Dokumentarfilmerin Olga Delane.',
  arten: ['Pilgerreise', 'Meditation & Stille'],
  ziel: 'Indien',
  region: 'Andhra Pradesh',
  dauerTage: 10,
  sprachen: ['Deutsch'],
  bilder: ['partner/spiritup-prasanthi-nilayam-halle', 'partner/spiritup-lepakshi-nandi', 'partner/spiritup-puttaparthi-landschaft', 'partner/spiritup-tempel-ausflug', 'partner/spiritup-puttaparthi-tor'],
  beschreibung: [
    'Maha Shivaratri ist Shiva gewidmet, der Kraft, die Begrenzungen auflöst und Raum für Wandlung schafft. Im Ashram Prasanthi Nilayam in Puttaparthi erlebst du diese Nacht mit Meditation, Mantras, Bhajans und einer gemeinsamen Nachtwache; das offizielle Ashramprogramm steht im Mittelpunkt. Wer mag, fastet.',
    'Die ganze Reise über wohnst du im Ashram. So bleibt neben dem Fest Zeit zum Ankommen, Vertiefen und Nachwirken: Meditation, Bhajans, persönliche Zeit und Begegnungen in der Gruppe.',
    'Von Puttaparthi aus geht es an mindestens drei Tagen zu Orten, die mit den Filmen von SPIRITUP.VIDEO verbunden sind – zur Auswahl stehen die Nandi Hills, die Tempelkunst von Lepakshi, der Uma-Maheswara-Tempel in Yaganti, die Tempel von Tadipatri, die Horsley Hills und der Shani-Tempel in Pavagada. Welche es werden, richtet sich nach dem Ashramprogramm und den Bedingungen vor Ort.',
  ],
  verlauf: [
    { tag: '01.03.', titel: 'Ankommen', text: 'Anreise mit Lufthansa und Fahrt nach Puttaparthi, Einchecken im Ashram.' },
    { tag: '02.–09.03.', titel: 'Ashram und Maha Shivaratri', text: 'Meditation, Bhajans und das Ashramprogramm mit der großen Nacht Shivas; dazu mindestens drei Tagesausflüge zu Tempeln der Umgebung.' },
    { tag: '10.03.', titel: 'Abreise', text: 'Rückreise nach Deutschland.' },
  ],
  inklusive: ['Flug mit Lufthansa', 'Indien-Visum', 'Unterkunft im Ashram, Doppelzimmer', 'Alle Fahrten vor Ort, auch mit der Autorikscha', 'Alle Eintritte und die angegebenen Ausflüge', 'Gemeinsame Meditationen nach Wunsch', spiritupVideo],
  exklusive: ['Mahlzeiten', 'Private Rituale in Tempeln', 'Trinkgelder', 'Private Ausflüge außerhalb des Reiseplans'],
  termine: [{ von: '2027-03-01', bis: '2027-03-10', preisDZ: 2200 }],
  bedingungen: spiritupBedingungen('der Rest bis 01.02.2027'),
  unterkunft: 'Ashram Prasanthi Nilayam, Doppelzimmer',
  essen: 'Mahlzeiten nicht inklusive',
  leitung: spiritupLeitung,
  anbieter: spiritupAnbieter,
  hinweis: 'Preis pro Person im Doppelzimmer inklusive Lufthansa-Flug, Visum und Unterkunft.',
});

alleReisen.push({
  slug: 'weihnachten-suedindien-puttaparthi-arunachala',
  flugInklusive: true,
  titel: 'Weihnachten und Jahreswechsel in Südindien: Puttaparthi bis Arunachala',
  kurz: 'Gut zwei Wochen über Weihnachten und Silvester: Ashram-Tage in Puttaparthi, der Tempelberg Tirumala, Silvester in Tiruvannamalai am Arunachala und die Tempel von Kanchipuram und Mahabalipuram – begleitet von der Dokumentarfilmerin Olga Delane.',
  arten: ['Pilgerreise'],
  ziel: 'Indien',
  region: 'Andhra Pradesh und Tamil Nadu',
  dauerTage: 18,
  sprachen: ['Deutsch'],
  bilder: ['partner/spiritup-arunachaleswarar-tempel', 'partner/spiritup-prasanthi-nilayam-halle', 'partner/spiritup-puttaparthi-landschaft', 'partner/spiritup-lepakshi-nandi', 'partner/spiritup-zug-nach-tirupati'],
  beschreibung: [
    'Die Weihnachtstage verbringst du im Ashram Prasanthi Nilayam in Puttaparthi: täglich Bhajans, vedische Rezitationen und Meditation im Mandir, dazu das festliche Weihnachtsprogramm. Von dort geht es zu alten Tempeln der Umgebung – Lepakshi, Tadipatri und Kadiri.',
    'Danach fährst du mit dem Zug nach Tirupati und besuchst den Venkateshwara-Tempel in Tirumala. Den Jahreswechsel erlebst du in Tiruvannamalai am Arunachala, mit dem Arunachaleswarar-Tempel und dem Ramana-Ashram. Zum Abschluss: Kanchipuram und die Felsenheiligtümer von Mahabalipuram am Meer.',
    'Die Reise knüpft an die Filmreihen von SPIRITUP.VIDEO an (Ramayana, Adi Shakti, Karna); bei Buchung bekommst du drei Monate Zugang dazu.',
  ],
  verlauf: [
    { tag: '17.–27.12.', titel: 'Puttaparthi', text: 'Ankunft in Bangalore, Fahrt nach Puttaparthi. Ashram-Tage in Prasanthi Nilayam, Weihnachtsprogramm im Mandir, Ausflüge nach Lepakshi, Tadipatri und Kadiri.' },
    { tag: '27.–29.12.', titel: 'Tirupati und Tirumala', text: 'Zug nach Tirupati, Besuch des Venkateshwara-Tempels auf dem Tempelberg.' },
    { tag: '29.12.–01.01.', titel: 'Tiruvannamalai', text: 'Arunachaleswarar-Tempel, Ramana-Ashram und Silvester am Arunachala.' },
    { tag: '01.–02.01.', titel: 'Kanchipuram und Mahabalipuram', text: 'Tempel in Kanchipuram, danach die Felsenheiligtümer am Meer.' },
    { tag: '03.01.', titel: 'Abreise', text: 'Fahrt entlang der Küste zum Flughafen Chennai.' },
  ],
  inklusive: ['Flug mit Lufthansa', 'Indien-Visum', 'Unterkunft im 3-Sterne-Hotel oder im Ashram, Doppelzimmer', 'Alle Fahrten vor Ort (Zug, Taxi, Rikscha)', 'Alle Eintritte', spiritupVideo],
  exklusive: ['Mahlzeiten', 'Private Tempelrituale', 'Trinkgelder', 'Private Zusatzausflüge'],
  termine: [{ von: '2027-12-17', bis: '2028-01-03', preisDZ: 3490 }],
  bedingungen: spiritupBedingungen('der Rest vor Reisebeginn'),
  unterkunft: '3-Sterne-Hotels und Ashram, Doppelzimmer',
  essen: 'Mahlzeiten nicht inklusive',
  leitung: spiritupLeitung,
  anbieter: spiritupAnbieter,
  hinweis: 'Preis pro Person im Doppelzimmer inklusive Lufthansa-Flug.',
});

alleReisen.push({
  slug: 'buddhas-spuren-dharamsala-bodh-gaya',
  nurVorschau: true, // VERSTECKT, bis Olga ein eigenes Foto schickt – auf spiritup.tours gibt es für diese Reise nur ein Bild unklarer Herkunft
  titel: 'Auf Buddhas Spuren: von Dharamsala nach Bodh Gaya und Kushinagar',
  kurz: 'Zwei Wochen zu den großen buddhistischen Orten Nordindiens: das tibetische Exil in Dharamsala, Sarnath, Bodh Gaya, Rajgir mit dem Geiergipfel, die Klosteruniversität Nalanda und Kushinagar – begleitet von Olga Delane.',
  arten: ['Pilgerreise', 'Meditation & Stille'],
  ziel: 'Indien',
  region: 'Himachal Pradesh, Uttar Pradesh und Bihar',
  dauerTage: 14,
  sprachen: ['Deutsch'],
  bilder: [],
  beschreibung: [
    'Die Reise beginnt in Dharamsala, wo die tibetisch-buddhistische Tradition im Exil weiterlebt: im Tempelkomplex Tsuglagkhang und im Norbulingka Institute, wo Thangka-Malerei und andere Techniken weitergegeben werden.',
    'Von dort geht es zu den Orten aus Buddhas Leben: nach Sarnath zur ersten Lehrrede, nach Bodh Gaya an den Ort seines Erwachens, auf den Geiergipfel bei Rajgir, zu den Ruinen der Klosteruniversität Nalanda und nach Kushinagar, wo Buddha der Überlieferung nach starb.',
    'Inlandsflüge, Bahn und Transfers sind organisiert; den internationalen Flug buchst du selbst.',
  ],
  verlauf: [
    { tag: '02.–04.07.', titel: 'Dharamsala und McLeod Ganj', text: 'Tibetisches Exil, Tsuglagkhang, Norbulingka Institute; drei Nächte.' },
    { tag: '05.–07.07.', titel: 'Sarnath', text: 'Hirschpark, Dhamek-Stupa und Mulagandhakuti Vihara; drei Nächte.' },
    { tag: '08.–11.07.', titel: 'Bodh Gaya', text: 'Der Ort von Buddhas Erwachen; vier Nächte.' },
    { tag: '12.07.', titel: 'Rajgir und Nalanda', text: 'Geiergipfel am Vormittag, Klosteruniversität Nalanda am Nachmittag.' },
    { tag: '13.–14.07.', titel: 'Kushinagar', text: 'Mahaparinirvana-Tempel und Ramabhar-Stupa; zwei Nächte.' },
    { tag: '15.07.', titel: 'Rückreise', text: 'Nach Gorakhpur und mit dem Inlandsflug nach Delhi.' },
  ],
  inklusive: ['13 Nächte im Doppelzimmer in 3-Sterne-Hotels', 'Drei Inlandsflüge, Bahn und alle Transfers', 'Indien-Visum', 'Alle Eintritte', spiritupVideo],
  exklusive: ['Internationaler Flug nach Delhi und zurück', 'Mahlzeiten', 'Private Rituale in Tempeln', 'Trinkgelder'],
  termine: [{ von: '2027-07-02', bis: '2027-07-15', preisDZ: 2240, preisEZ: 2640 }],
  bedingungen: spiritupBedingungen('der Rest vor Reisebeginn'),
  unterkunft: '3-Sterne-Hotels, Doppelzimmer (Einzelzimmer gegen 400 € Zuschlag)',
  essen: 'Mahlzeiten nicht inklusive',
  leitung: spiritupLeitung,
  anbieter: spiritupAnbieter,
  hinweis: 'Preis pro Person im Doppelzimmer ohne internationalen Flug. Zu zweit 2.190 € pro Person, ab fünf Personen 2.140 € pro Person. Für den Rückflug ab Delhi am besten eine Puffernacht einplanen.',
});

// Essenzcoaching – zwei Programme am selben Ort. Der Preis gilt nur für den Kurs.
alleReisen.push({
  slug: 'essenzcoaching-neo-vipassana-huebenthal',
  titel: 'Meditation und Yoga auf Gut Hübenthal bei Witzenhausen',
  kurz: 'Im Februar lernst du bei „Die Kraft der Stille“ die Neo-Vipassana-Meditation kennen. Im Oktober steht Yoga im Mittelpunkt. Beide Wochenenden verbringst du mit Claudia Irion und Alfons Claes auf Gut Hübenthal.',
  arten: ['Meditation & Stille', 'Yoga-Retreat'],
  ziel: 'Deutschland',
  region: 'Witzenhausen, Nordhessen',
  dauerTage: 3,
  gruppeMax: 20,
  sprachen: ['Deutsch'],
  ohneUnterkunft: true,
  bilder: ['partner/huebenthal-hof', 'partner/huebenthal-bank', 'partner/huebenthal-speisesaal', 'partner/huebenthal-teich', 'partner/huebenthal-rosen'],
  beschreibung: [
    'Hinter dem Seminarhaus Parimal beginnt der Wald. Am Samstagnachmittag gehst du mit der Gruppe nach draußen. Beim achtsamen Gehen probierst du aus, wie sich die Aufmerksamkeit aus der Meditation mit in die Bewegung nehmen lässt.',
    'Vom 26. bis 28. Februar übst du, im Sitzen Gedanken, Gefühle und Körperempfindungen wahrzunehmen. Du wechselst zwischen stiller Meditation, Yoga und Kundalini-Bewegungsmeditation. Für Fragen zu deiner Praxis gibt es Zeit im Einzelgespräch. Du kannst auch ohne Vorerfahrung teilnehmen.',
    'Vom 15. bis 17. Oktober findet das Yoga-Wochenende „Juicy Yoga, Silence & The Joy of Life“ statt. Nach der Yogastunde am Morgen wechseln sich stilles Sitzen und Bewegung ab. Am Abend kommt die Gruppe wieder zusammen.',
  ],
  verlauf: [
    { tag: 'Freitag', titel: 'Ankommen auf dem Gut', text: 'Ab 15 Uhr kannst du einchecken. Im Februar beginnt das Wochenende mit Bewegungsmeditation, im Oktober mit Yoga. Nach dem Abendessen lernt ihr euch kennen und meditiert kurz zusammen.' },
    { tag: 'Samstag', titel: 'Vom Übungsraum in den Wald', text: 'Die erste Einheit beginnt vor dem Frühstück. Danach folgen Yoga und Meditation. Nachmittags geht ihr gemeinsam in den Wald. Im Februar folgt eine weitere Bewegungsmeditation. Den Abend verbringt ihr in der Gruppe.' },
    { tag: 'Sonntag', titel: 'Die Praxis vertiefen', text: 'Nach der Morgeneinheit und dem Frühstück hast du noch einmal Zeit für Yoga und Meditation. Nach dem Mittagessen endet die Abschlussrunde gegen 14 Uhr.' },
  ],
  inklusive: ['Angeleitete Meditation und Yoga', 'Achtsamkeitsspaziergang im Wald', 'Im Februar auch Einzelgespräche zur Meditationspraxis'],
  exklusive: ['Zwei Übernachtungen und vegetarische Vollpension im Parimal Gut Hübenthal', 'An- und Abreise'],
  termine: [
    { von: '2027-02-26', bis: '2027-02-28', preisDZ: 180 },
    { von: '2027-10-15', bis: '2027-10-17', preisDZ: 180 },
  ],
  bedingungen: [
    'Die Kursgebühr beträgt 180 € pro Person und Wochenende. Bei einer Absage berechnet Essenzcoaching dafür keine Stornogebühr.',
    'Unterkunft und Verpflegung buchst du separat beim Parimal Gut Hübenthal. Dafür gelten die Stornobedingungen des Hauses.',
  ],
  unterkunft: 'Parimal Gut Hübenthal, Einzel- bis Sechsbettzimmer separat buchbar',
  essen: 'Vegetarische Vollpension im Zimmerpreis enthalten',
  anforderung: 'Auch für den Einstieg in die Meditation geeignet',
  leitung: [
    { name: 'Raji Claudia Irion', rolle: 'Yoga', bio: 'Claudia unterrichtet Yoga in der Sivananda-Tradition und praktiziert auch Ashtanga und Jivamukti Yoga.', sprachen: ['Deutsch'] },
    { name: 'Kushad Alfons Claes', rolle: 'Meditation', bio: 'Alfons ist Diplom-Pädagoge, Coach und Meditationslehrer. Er begleitet dich bei der Neo-Vipassana-Praxis.', sprachen: ['Deutsch'] },
  ],
  anbieter: { name: 'Essenzcoaching', ueber: 'Claudia Irion und Alfons Claes leiten gemeinsam Yoga- und Meditationswochenenden auf Gut Hübenthal bei Witzenhausen.', eigenesAngebot: false, web: 'essenzcoaching.de' },
  buchung: { modus: 'anfrage' },
  hinweis: 'Zum Kurs für 180 € kommen je nach Zimmer etwa 82,50 bis 124 € pro Person und Nacht für Unterkunft und Vollpension hinzu. Mit zwei Nächten sind das insgesamt etwa 345 bis 428 € pro Person, zuzüglich Anreise. Den genauen Zimmerpreis bestätigt dir das Seminarhaus.',
});

alleReisen.push({
  "anbieter": {
    "eigenesAngebot": false,
    "name": "IKEBUNY",
    "ueber": "Regina Hörner beschäftigt sich seit rund 30 Jahren mit Philosophie, Meditation und Yoga und gestaltet seit 2020 unter dem Namen IKEBUNY Schweige- und Breathwork-Retreats. Ihre stillen Retreats orientieren sich am Jahreskreis und sind bewusst für Menschen mit wenig Vorerfahrung gedacht.",
    "web": "ikebuny.com"
  },
  "anforderung": "Auch ohne Meditationserfahrung geeignet",
  "arten": [
    "Meditation & Stille",
    "Yoga-Retreat"
  ],
  "bedingungen": [
    "Die Seminargebühr zahlst du per Rechnung nach der Buchung, Zahlfrist 7 Tage.",
    "Storno bis 30 Tage vor Beginn: Erstattung der Seminargebühr abzüglich 20 % Bearbeitungsgebühr. Für Unterkunft und Verpflegung gelten die Bedingungen des Seminarhauses.",
    "Bei zu wenigen Teilnehmenden kann das Retreat abgesagt werden. Dann bekommst du die Seminargebühr voll zurück."
  ],
  "beschreibung": [
    "Bevor das Jahr richtig Fahrt aufnimmt, lädt dieses Schweigeretreat dazu ein, nicht gleich wieder ins Tun zu gehen, sondern nach innen zu lauschen: Was ist dir wirklich wichtig, wohin möchtest du dich ausrichten? Aus dem, was sich in der Stille zeigt, darf eine persönliche Intention entstehen – kein starrer Vorsatz, sondern eine innere Richtung.",
    "Im Mittelpunkt stehen sanftes Yoga und eine gut dosierte Meditationspraxis, die auch ohne Vorerfahrung trägt: Ihr sitzt mehrmals täglich, meist nicht länger als 25 Minuten am Stück. Kurze Denkanstöße, Geschichten, Journaling und gemeinsame Spaziergänge ergänzen die Stille. Über weite Teile der Tage wird geschwiegen.",
    "Der Rosenwaldhof liegt still am Waldrand südlich von Berlin, direkt an einem Naturschutzgebiet: einfache Zimmer, teils mit eigenem Bad, ein heller Wintergarten, ein großer Garten und Wege in den Wald und zur Havel. Gekocht wird vegetarisch-vegan in Bio-Qualität. Von Berlin bist du in unter einer Stunde mit der Bahn am Bahnhof Götz, von dort fährt ein Shuttle bis vor die Tür."
  ],
  "bilder": [
    "partner/ikebuny-schweigeretreat-jahresbeginn-2-e2646dcfbbfd",
    "partner/ikebuny-schweigeretreat-jahresbeginn-1-3e72b1191338",
    "partner/ikebuny-schweigeretreat-jahresbeginn-3-3df947e79847",
    "partner/ikebuny-schweigeretreat-jahresbeginn-4-5d6477874865",
    "partner/ikebuny-schweigeretreat-jahresbeginn-5-95d90a539cee"
  ],
  "buchung": {
    "modus": "buchen_mit_gebuehr",
    "live": true
  },
  "dauerTage": 4,
  "essen": "Drei warme vegetarisch-vegane Bio-Mahlzeiten am Tag (im Preis für Unterkunft und Verpflegung)",
  "exklusive": [
    "Unterkunft und Verpflegung (rechnet der Rosenwaldhof direkt ab)",
    "Bettwäsche (mitbringen oder vor Ort leihen)",
    "Anreise und Shuttle ab Bahnhof Götz"
  ],
  "gruppeMax": 15,
  "hinweis": "Der Preis gilt für das Seminar. Unterkunft und drei Mahlzeiten am Tag rechnet der Rosenwaldhof direkt ab: für drei Nächte 294 € im Doppelzimmer oder Einzelzimmer mit geteiltem Bad, 354 € im Einzelzimmer mit eigenem Bad.",
  "inklusive": [
    "Angeleitete Meditation und sanftes Yoga",
    "Kontemplative Impulse, Journaling, gemeinsame Spaziergänge",
    "Raum für Austausch und Fragen",
    "Auf Wunsch ein Einzelgespräch"
  ],
  "kurz": "Vier stille Tage Anfang März im Rosenwaldhof südlich von Berlin: Meditation, sanftes Yoga und kontemplative Impulse, um dem Jahr eine bewusste Richtung zu geben – auch für Einsteiger.",
  "leitung": [
    {
      "bio": "Regina beschäftigt sich seit rund 30 Jahren mit Philosophie, Meditation und Yoga und leitet seit 2020 Schweige- und Breathwork-Retreats.",
      "name": "Regina Hörner",
      "rolle": "Leitet das Retreat",
      "sprachen": [
        "Deutsch"
      ]
    }
  ],
  "ohneUnterkunft": true,
  "region": "Brandenburg, südlich von Berlin",
  "slug": "ikebuny-schweigeretreat-jahresbeginn",
  "sprachen": [
    "Deutsch"
  ],
  "termine": [
    {
      "bis": "2027-03-08",
      "preisDZ": 245,
      "von": "2027-03-05"
    }
  ],
  "titel": "Intention setzen & Ausrichtung finden – Schweigeretreat am Waldrand",
  "unterkunft": "Rosenwaldhof: Doppelzimmer, Einzelzimmer mit geteiltem oder eigenem Bad",
  "verlauf": [
    {
      "tag": "Anreisetag",
      "text": "Anreise bis zum späten Nachmittag, Beginn gegen 16 bis 17 Uhr. Ihr lernt euch kurz kennen, dann beginnt die Stille.",
      "titel": "Ankommen und still werden"
    },
    {
      "tag": "Die Tage dazwischen",
      "text": "Mehrmals täglich Meditation und sanftes Yoga, dazu kurze Impulse, Journaling und Spaziergänge. Über weite Teile des Tages wird geschwiegen.",
      "titel": "Schweigen, sitzen, gehen"
    },
    {
      "tag": "Tag 4",
      "text": "Letzte gemeinsame Praxis und Austausch in der Gruppe. Das Retreat endet gegen 13 Uhr.",
      "titel": "Aus der Stille zurückkehren"
    }
  ],
  "ziel": "Deutschland"
});

alleReisen.push({
  "anbieter": {
    "eigenesAngebot": false,
    "name": "IKEBUNY",
    "ueber": "Regina Hörner beschäftigt sich seit rund 30 Jahren mit Philosophie, Meditation und Yoga und gestaltet seit 2020 unter dem Namen IKEBUNY Schweige- und Breathwork-Retreats. Ihre stillen Retreats orientieren sich am Jahreskreis und sind bewusst für Menschen mit wenig Vorerfahrung gedacht.",
    "web": "ikebuny.com"
  },
  "anforderung": "Auch ohne Meditationserfahrung geeignet",
  "arten": [
    "Meditation & Stille",
    "Yoga-Retreat"
  ],
  "bedingungen": [
    "Die Seminargebühr zahlst du per Rechnung nach der Buchung, Zahlfrist 7 Tage.",
    "Storno bis 30 Tage vor Beginn: Erstattung der Seminargebühr abzüglich 20 % Bearbeitungsgebühr. Für Unterkunft und Verpflegung gelten die Bedingungen des Seminarhauses."
  ],
  "beschreibung": [
    "Mitten im Jahr bewusst ins Schweigen zu gehen heißt, sich fernab vom Alltag selbst zu begegnen. Dieses Retreat lädt dazu ein, die eigene Mitte wiederzufinden und zu stärken – einen inneren Halt, von dem aus du mit mehr Klarheit, Gelassenheit und Vertrauen zurück in die Welt gehst.",
    "Im Mittelpunkt stehen sanftes Yoga und eine gut dosierte Meditationspraxis, die auch ohne Vorerfahrung trägt: Ihr sitzt mehrmals täglich, meist nicht länger als 25 Minuten am Stück. Kurze Denkanstöße, Geschichten, Journaling und gemeinsame Spaziergänge ergänzen die Stille. Über weite Teile der Tage wird geschwiegen.",
    "Der Rosenwaldhof liegt still am Waldrand südlich von Berlin, direkt an einem Naturschutzgebiet: einfache Zimmer, teils mit eigenem Bad, ein heller Wintergarten, ein großer Garten und Wege in den Wald und zur Havel. Gekocht wird vegetarisch-vegan in Bio-Qualität. Von Berlin bist du in unter einer Stunde mit der Bahn am Bahnhof Götz, von dort fährt ein Shuttle bis vor die Tür. Im Frühsommer laden Garten, Wald und Havelufer besonders zum stillen Draußensein ein."
  ],
  "bilder": [
    "partner/ikebuny-schweigeretreat-fruehsommer-2-3e72b1191338",
    "partner/ikebuny-schweigeretreat-fruehsommer-1-e2646dcfbbfd",
    "partner/ikebuny-schweigeretreat-fruehsommer-3-3df947e79847",
    "partner/ikebuny-schweigeretreat-fruehsommer-4-5d6477874865",
    "partner/ikebuny-schweigeretreat-fruehsommer-5-95d90a539cee"
  ],
  "buchung": {
    "modus": "buchen_mit_gebuehr",
    "live": true
  },
  "dauerTage": 5,
  "essen": "Drei warme vegetarisch-vegane Bio-Mahlzeiten am Tag (im Preis für Unterkunft und Verpflegung)",
  "exklusive": [
    "Unterkunft und Verpflegung (rechnet der Rosenwaldhof direkt ab)",
    "Bettwäsche (mitbringen oder vor Ort leihen)",
    "Anreise und Shuttle ab Bahnhof Götz"
  ],
  "gruppeMax": 12,
  "hinweis": "Der Preis gilt für das Seminar. Unterkunft und drei Mahlzeiten am Tag rechnet der Rosenwaldhof direkt ab: für vier Nächte 372 € im Doppelzimmer oder Einzelzimmer mit geteiltem Bad, 452 € im Einzelzimmer mit eigenem Bad, 272 € im eigenen Zelt oder Campervan.",
  "inklusive": [
    "Angeleitete Meditation und sanftes Yoga",
    "Kontemplative Impulse, Journaling, gemeinsame Spaziergänge",
    "Raum für Austausch und Fragen",
    "Auf Wunsch ein Einzelgespräch"
  ],
  "kurz": "Fünf stille Tage im Mai im Rosenwaldhof südlich von Berlin: Meditation, sanftes Yoga und Impulse, um zur eigenen Mitte zurückzufinden – auch ohne Meditationserfahrung.",
  "leitung": [
    {
      "bio": "Regina beschäftigt sich seit rund 30 Jahren mit Philosophie, Meditation und Yoga und leitet seit 2020 Schweige- und Breathwork-Retreats.",
      "name": "Regina Hörner",
      "rolle": "Leitet das Retreat",
      "sprachen": [
        "Deutsch"
      ]
    }
  ],
  "ohneUnterkunft": true,
  "region": "Brandenburg, südlich von Berlin",
  "slug": "ikebuny-schweigeretreat-fruehsommer",
  "sprachen": [
    "Deutsch"
  ],
  "termine": [
    {
      "bis": "2027-05-17",
      "preisDZ": 287,
      "von": "2027-05-13"
    }
  ],
  "titel": "Mitte stärken & Balance finden – Schweigeretreat im Frühsommer",
  "unterkunft": "Rosenwaldhof: Doppelzimmer, Einzelzimmer mit geteiltem oder eigenem Bad, auch Zelt oder Campervan",
  "verlauf": [
    {
      "tag": "Anreisetag",
      "text": "Anreise bis zum späten Nachmittag, Beginn gegen 16 bis 17 Uhr. Ihr lernt euch kurz kennen, dann beginnt die Stille.",
      "titel": "Ankommen und still werden"
    },
    {
      "tag": "Die Tage dazwischen",
      "text": "Mehrmals täglich Meditation und sanftes Yoga, dazu kurze Impulse, Journaling und Spaziergänge. Über weite Teile des Tages wird geschwiegen.",
      "titel": "Schweigen, sitzen, gehen"
    },
    {
      "tag": "Tag 5",
      "text": "Letzte gemeinsame Praxis und Austausch in der Gruppe. Das Retreat endet gegen 13 Uhr.",
      "titel": "Aus der Stille zurückkehren"
    }
  ],
  "ziel": "Deutschland"
});

alleReisen.push({
  "anbieter": {
    "eigenesAngebot": false,
    "name": "IKEBUNY",
    "ueber": "Regina Hörner beschäftigt sich seit rund 30 Jahren mit Philosophie, Meditation und Yoga und gestaltet seit 2020 unter dem Namen IKEBUNY Schweige- und Breathwork-Retreats. Ihre stillen Retreats orientieren sich am Jahreskreis und sind bewusst für Menschen mit wenig Vorerfahrung gedacht.",
    "web": "ikebuny.com"
  },
  "anforderung": "Auch ohne Meditationserfahrung geeignet. Etwa eine Stunde am Tag hilfst du beim Kochen mit.",
  "arten": [
    "Meditation & Stille",
    "Yoga-Retreat"
  ],
  "bedingungen": [
    "Die Seminargebühr zahlst du per Rechnung nach der Buchung, Zahlfrist 7 Tage.",
    "Storno bis 30 Tage vor Beginn: Erstattung der Seminargebühr abzüglich 20 % Bearbeitungsgebühr. Für Unterkunft und Verpflegung gelten die Bedingungen des Seminarhauses."
  ],
  "beschreibung": [
    "Festhalten fällt leicht, Loslassen schwer – an Menschen, Lebensphasen, Plänen oder Bildern von uns selbst. Wenn draußen die Blätter fallen, lädt dieses Schweigeretreat dazu ein, dem Wandel nicht mit Widerstand, sondern mit Offenheit zu begegnen und Vertrauen in die eigene Wandlungsfähigkeit zu fassen.",
    "Im Mittelpunkt stehen sanftes Yoga und eine gut dosierte Meditationspraxis, die auch ohne Vorerfahrung trägt: Ihr sitzt mehrmals täglich, meist nicht länger als 25 Minuten am Stück. Kurze Denkanstöße, Geschichten, Journaling und gemeinsame Spaziergänge ergänzen die Stille. Über weite Teile der Tage wird geschwiegen.",
    "Das Naturhaus Schorfheide ist ein liebevoll saniertes, denkmalgeschütztes Haus am Rand des Biosphärenreservats Schorfheide. Ihr wohnt in einfachen, gemütlichen Zimmern mit Gemeinschaftsbädern, ein Lehmofen heizt, und einmal wird die holzbeheizte Außensauna angefeuert. Es gibt zwei warme vegetarisch-vegane Bio-Mahlzeiten am Tag. Die Gruppe bereitet die Mahlzeiten gemeinsam zu. Das ist als achtsames Tun Teil des Programms und dauert etwa eine Stunde am Tag. Davor, dazwischen und danach gibt es individuelle Snack-Möglichkeiten. Vom Bahnhof Klandorf sind es nur wenige Minuten zu Fuß."
  ],
  "bilder": [
    "partner/ikebuny-schweigeretreat-herbst-1-7ab963a8fafb",
    "partner/ikebuny-schweigeretreat-herbst-2-ff0a28f62456",
    "partner/ikebuny-schweigeretreat-herbst-3-ffe4c7a050ac",
    "partner/ikebuny-schweigeretreat-herbst-4-5e1848c19485",
    "partner/ikebuny-schweigeretreat-herbst-5-d96c1601c14f"
  ],
  "buchung": {
    "modus": "buchen_mit_gebuehr",
    "live": true
  },
  "dauerTage": 4,
  "essen": "Zwei warme vegetarisch-vegane Bio-Mahlzeiten am Tag, gemeinsam zubereitet",
  "exklusive": [
    "Unterkunft und Verpflegung (225 € im Doppelzimmer, vor Ort bar)",
    "Einzelzimmer-Aufpreis 250 €",
    "Handtücher (bitte mitbringen)",
    "Anreise bis Bahnhof Klandorf"
  ],
  "gruppeMax": 12,
  "hinweis": "Der Preis gilt für das Seminar. Unterkunft und Verpflegung kosten 225 € für das ganze Retreat im Doppelzimmer und werden vor Ort bar bezahlt. Ein Einzelzimmer ist gegen 250 € Aufpreis möglich.",
  "inklusive": [
    "Angeleitete Meditation und sanftes Yoga",
    "Kontemplative Impulse, Journaling, gemeinsame Spaziergänge",
    "Raum für Austausch und Fragen",
    "Auf Wunsch ein Einzelgespräch",
    "Einmal Außensauna"
  ],
  "kurz": "Vier stille Herbsttage im Naturhaus Schorfheide nördlich von Berlin: Meditation, sanftes Yoga und Impulse rund um Wandel, Vergänglichkeit und die Kunst des Loslassens.",
  "leitung": [
    {
      "bio": "Regina beschäftigt sich seit rund 30 Jahren mit Philosophie, Meditation und Yoga und leitet seit 2020 Schweige- und Breathwork-Retreats.",
      "name": "Regina Hörner",
      "rolle": "Leitet das Retreat",
      "sprachen": [
        "Deutsch"
      ]
    }
  ],
  "ohneUnterkunft": true,
  "region": "Schorfheide, nördlich von Berlin",
  "slug": "ikebuny-schweigeretreat-herbst",
  "sprachen": [
    "Deutsch"
  ],
  "termine": [
    {
      "bis": "2027-10-10",
      "preisDZ": 245,
      "von": "2027-10-07"
    }
  ],
  "titel": "Wandel annehmen & loslassen – Schweigeretreat im Herbst",
  "unterkunft": "Naturhaus Schorfheide: Doppelzimmer mit Gemeinschaftsbad, Einzelzimmer gegen Aufpreis",
  "verlauf": [
    {
      "tag": "Anreisetag",
      "text": "Anreise bis zum späten Nachmittag, Beginn gegen 16 bis 17 Uhr. Ihr lernt euch kurz kennen, dann beginnt die Stille.",
      "titel": "Ankommen und still werden"
    },
    {
      "tag": "Die Tage dazwischen",
      "text": "Mehrmals täglich Meditation und sanftes Yoga, dazu kurze Impulse, Journaling und Spaziergänge. Über weite Teile des Tages wird geschwiegen.",
      "titel": "Schweigen, sitzen, gehen"
    },
    {
      "tag": "Tag 4",
      "text": "Letzte gemeinsame Praxis und Austausch in der Gruppe. Das Retreat endet gegen 13 Uhr.",
      "titel": "Aus der Stille zurückkehren"
    }
  ],
  "ziel": "Deutschland"
});

alleReisen.push({
  "anbieter": {
    "eigenesAngebot": false,
    "name": "IKEBUNY",
    "ueber": "Regina Hörner beschäftigt sich seit rund 30 Jahren mit Philosophie, Meditation und Yoga und gestaltet seit 2020 unter dem Namen IKEBUNY Schweige- und Breathwork-Retreats. Ihre stillen Retreats orientieren sich am Jahreskreis und sind bewusst für Menschen mit wenig Vorerfahrung gedacht.",
    "web": "ikebuny.com"
  },
  "anforderung": "Körperliche und psychische Stabilität. Etwa eine Stunde am Tag hilfst du beim Kochen mit.",
  "arten": [
    "Meditation & Stille"
  ],
  "bedingungen": [
    "Die Seminargebühr zahlst du per Rechnung nach der Buchung, Zahlfrist 7 Tage.",
    "Storno bis 30 Tage vor Beginn: Erstattung der Seminargebühr abzüglich 20 % Bearbeitungsgebühr. Für Unterkunft und Verpflegung gelten die Bedingungen des Seminarhauses.",
    "Breathwork ist intensiv und setzt körperliche und psychische Stabilität voraus. Bei Herz-Kreislauf-Erkrankungen, Bluthochdruck, Epilepsie, Schwangerschaft, psychiatrischen Diagnosen und einigen weiteren Erkrankungen sprich bitte vorher mit Regina."
  ],
  "beschreibung": [
    "Der Jahreswechsel ist eine Schwelle zwischen dem, was war, und dem, was werden will. In diesem Retreat nutzt ihr diesen Moment mit dem Atem: Der verbundene Atem bringt in Bewegung, was festsitzt, und öffnet zugleich für die eigene Intuition – wie ein inneres Aufräumen, das Platz für Neues macht.",
    "Ihr geht dreimal auf eine Atemreise mit Conscious Connected Breathwork, die Sessions werden langsam länger (jeweils ein bis zwei Stunden). Danach bleibt viel Zeit, um wieder anzukommen und das Erlebte mit Übungen und im Austausch zu verarbeiten. Kontemplative Körperarbeit, Meditation und Gespräche in der Gruppe rahmen die Atemarbeit. Die Gruppe bleibt mit höchstens sechs Menschen bewusst klein.",
    "Das Tonhaus Rhön ist ein kleines, familiengeführtes Haus am Rand der Rhön, schlicht und auf Gemeinschaft ausgelegt: warmer Seminarraum, Gästezimmer mit Gemeinschaftsbädern, offene Küche, Kamin und ein großer Garten mit Bachlauf. Wiesen und Waldwege beginnen direkt vor der Tür. Es gibt zwei warme vegetarisch-vegane Bio-Mahlzeiten am Tag. Die Gruppe bereitet die Mahlzeiten gemeinsam zu. Das ist als achtsames Tun Teil des Programms und dauert etwa eine Stunde am Tag. Davor, dazwischen und danach gibt es individuelle Snack-Möglichkeiten. Ohne Auto kommst du mit dem Bus ab Bahnhof Fulda."
  ],
  "bilder": [
    "partner/ikebuny-breathwork-neubeginn-rhoen-1-521618908436",
    "partner/ikebuny-breathwork-neubeginn-rhoen-2-973660bceed0",
    "partner/ikebuny-breathwork-neubeginn-rhoen-3-84aaa6ca93ed",
    "partner/ikebuny-breathwork-neubeginn-rhoen-4-bf4ee464b017",
    "partner/ikebuny-breathwork-neubeginn-rhoen-5-62024d48db65"
  ],
  "buchung": {
    "modus": "buchen_mit_gebuehr",
    "live": true
  },
  "dauerTage": 4,
  "essen": "Zwei warme vegetarisch-vegane Bio-Mahlzeiten am Tag, gemeinsam zubereitet",
  "exklusive": [
    "Unterkunft und Verpflegung (vor Ort bar)",
    "Bettwäsche und Handtücher (bitte mitbringen)",
    "Anreise (Bus ab Fulda)"
  ],
  "gruppeMax": 6,
  "hinweis": "Der Preis gilt für das Seminar. Unterkunft und Verpflegung zahlst du vor Ort bar: 295 € im Einzelzimmer, 180 € im Doppelzimmer (nur wenn alle Zimmer belegt sind).",
  "inklusive": [
    "Drei angeleitete Atemreisen (Conscious Connected Breathwork)",
    "Übungen zur Vorbereitung und Integration",
    "Kontemplative Körperarbeit und Meditation",
    "Raum für Austausch und Fragen",
    "Auf Wunsch ein Einzelgespräch"
  ],
  "kurz": "Vier Tage Atemarbeit in kleiner Gruppe im Tonhaus Rhön: drei Atemreisen, Körperarbeit und Meditation, um an der Schwelle zum neuen Jahr Altes abzugeben und Raum für Neues zu schaffen.",
  "leitung": [
    {
      "bio": "Regina beschäftigt sich seit rund 30 Jahren mit Philosophie, Meditation und Yoga und leitet seit 2020 Schweige- und Breathwork-Retreats.",
      "name": "Regina Hörner",
      "rolle": "Leitet das Retreat",
      "sprachen": [
        "Deutsch"
      ]
    }
  ],
  "nichtFuer": [
    "Atemarbeit ist kein Ersatz für eine Psychotherapie oder medizinische Behandlung."
  ],
  "ohneUnterkunft": true,
  "region": "Rhön, Hessen",
  "slug": "ikebuny-breathwork-neubeginn-rhoen",
  "sprachen": [
    "Deutsch"
  ],
  "termine": [
    {
      "bis": "2027-01-10",
      "preisDZ": 245,
      "von": "2027-01-07"
    }
  ],
  "titel": "Altes loslassen, Neues einladen – Breathwork-Retreat zum Jahresbeginn in der Rhön",
  "unterkunft": "Tonhaus Rhön: Einzelzimmer, Doppelzimmer nur wenn alle Zimmer belegt sind",
  "verlauf": [
    {
      "tag": "Anreisetag",
      "text": "Anreise ins Tonhaus Rhön, Beginn gegen 15 bis 16 Uhr. Ihr lernt euch kennen und bereitet euch mit ersten Übungen auf die Atemarbeit vor.",
      "titel": "Ankommen"
    },
    {
      "tag": "Tag 2 und 3",
      "text": "Atemreisen mit Conscious Connected Breathwork, die langsam länger werden. Dazwischen Körperarbeit, Meditation und viel Zeit zum Nachspüren und für den Austausch.",
      "titel": "Atemreisen und Integration"
    },
    {
      "tag": "Abreisetag",
      "text": "Die dritte Atemreise oder ihre Integration, Abschlussrunde. Das Retreat endet gegen 12 bis 13 Uhr.",
      "titel": "Abschluss"
    }
  ],
  "ziel": "Deutschland"
});

alleReisen.push({
  "anbieter": {
    "eigenesAngebot": false,
    "name": "IKEBUNY",
    "ueber": "Regina Hörner beschäftigt sich seit rund 30 Jahren mit Philosophie, Meditation und Yoga und gestaltet seit 2020 unter dem Namen IKEBUNY Schweige- und Breathwork-Retreats. Ihre stillen Retreats orientieren sich am Jahreskreis und sind bewusst für Menschen mit wenig Vorerfahrung gedacht.",
    "web": "ikebuny.com"
  },
  "anforderung": "Körperliche und psychische Stabilität",
  "arten": [
    "Meditation & Stille"
  ],
  "bedingungen": [
    "Die Seminargebühr zahlst du per Rechnung nach der Buchung, Zahlfrist 7 Tage.",
    "Storno bis 30 Tage vor Beginn: Erstattung der Seminargebühr abzüglich 20 % Bearbeitungsgebühr. Für Unterkunft und Verpflegung gelten die Bedingungen des Seminarhauses.",
    "Breathwork ist intensiv und setzt körperliche und psychische Stabilität voraus. Bei Herz-Kreislauf-Erkrankungen, Bluthochdruck, Epilepsie, Schwangerschaft, psychiatrischen Diagnosen und einigen weiteren Erkrankungen sprich bitte vorher mit Regina."
  ],
  "beschreibung": [
    "Jede Atemreise führt nach innen – mal still, mal stürmisch, oft überraschend. Dieses Retreat ist ein Raum zur Selbsterforschung: Gedanken, Erinnerungen, Gefühle und innere Anteile dürfen sich zeigen, jenseits von Rollen und Erwartungen. Es geht nicht darum, etwas zu erreichen, sondern bei dir zu sein und zu spüren, was du wirklich brauchst.",
    "Ihr geht dreimal auf eine Atemreise mit Conscious Connected Breathwork, die Sessions werden langsam länger (jeweils ein bis zwei Stunden). Danach bleibt viel Zeit, um wieder anzukommen und das Erlebte mit Übungen und im Austausch zu verarbeiten. Kontemplative Körperarbeit, Meditation und Gespräche in der Gruppe rahmen die Atemarbeit. Die Gruppe bleibt mit höchstens sechs Menschen bewusst klein.",
    "Ihr seid zu Gast bei Yoga Vidya in Bad Meinberg, einem großen spirituellen Seminarzentrum mit Ashram-Atmosphäre. Die Gruppe hat einen eigenen Seminarraum. Wer mag, geht morgens oder abends zum Satsang mit Meditation, Mantrasingen und Vortrag. Die Zimmer sind einfach, das Essen ist bio und vegan-vegetarisch: Brunch und Abendessen, dazu Obst und Snacks."
  ],
  "bilder": [
    "partner/ikebuny-breathwork-selbstfindung-bad-meinberg-1-f721bf766ec4",
    "partner/ikebuny-breathwork-selbstfindung-bad-meinberg-2-817f90a96a4a",
    "partner/ikebuny-breathwork-selbstfindung-bad-meinberg-3-887fce853683",
    "partner/ikebuny-breathwork-selbstfindung-bad-meinberg-4-1c401800ea5e",
    "partner/ikebuny-breathwork-selbstfindung-bad-meinberg-5-08c951c63d21"
  ],
  "buchung": {
    "modus": "buchen_mit_gebuehr",
    "live": true
  },
  "dauerTage": 4,
  "essen": "Bio, vegan-vegetarisch: Brunch und Abendessen, dazu Obst und Snacks",
  "exklusive": [
    "Unterkunft und Verpflegung (rechnet Yoga Vidya direkt ab)",
    "Bettwäsche und Handtücher (mitbringen oder vor Ort leihen)",
    "Anreise"
  ],
  "gruppeMax": 6,
  "hinweis": "Der Preis gilt für das Seminar. Unterkunft und Verpflegung rechnet Yoga Vidya nach der Buchung direkt ab, für den ganzen Aufenthalt: 243,50 € im Einzelzimmer, 177,25 € im Doppelzimmer, 141,25 € im Vierbettzimmer, 120 € mit Wohnmobil oder Zelt bzw. als Auswärtsgast.",
  "inklusive": [
    "Drei angeleitete Atemreisen (Conscious Connected Breathwork)",
    "Übungen zur Vorbereitung und Integration",
    "Kontemplative Körperarbeit und Meditation",
    "Raum für Austausch und Fragen",
    "Auf Wunsch ein Einzelgespräch",
    "Auf Wunsch Satsang bei Yoga Vidya"
  ],
  "kurz": "Vier Tage Atemarbeit in kleiner Gruppe bei Yoga Vidya in Bad Meinberg: drei Atemreisen, Körperarbeit und Meditation zur Selbsterforschung – mit der Möglichkeit, am Satsang im Ashram teilzunehmen.",
  "leitung": [
    {
      "bio": "Regina beschäftigt sich seit rund 30 Jahren mit Philosophie, Meditation und Yoga und leitet seit 2020 Schweige- und Breathwork-Retreats.",
      "name": "Regina Hörner",
      "rolle": "Leitet das Retreat",
      "sprachen": [
        "Deutsch"
      ]
    }
  ],
  "nichtFuer": [
    "Atemarbeit ist kein Ersatz für eine Psychotherapie oder medizinische Behandlung."
  ],
  "ohneUnterkunft": true,
  "region": "Teutoburger Wald, Nordrhein-Westfalen",
  "slug": "ikebuny-breathwork-selbstfindung-bad-meinberg",
  "sprachen": [
    "Deutsch"
  ],
  "termine": [
    {
      "bis": "2027-04-04",
      "preisDZ": 245,
      "von": "2027-04-01"
    }
  ],
  "titel": "Tauch tief ein in dein Selbst – Breathwork-Retreat bei Yoga Vidya",
  "unterkunft": "Yoga Vidya: Einzel-, Doppel- oder Vierbettzimmer, auch Wohnmobil oder Zelt",
  "verlauf": [
    {
      "tag": "Anreisetag",
      "text": "Anreise ins Yoga Vidya Bad Meinberg, Beginn gegen 15 bis 16 Uhr. Ihr lernt euch kennen und bereitet euch mit ersten Übungen auf die Atemarbeit vor.",
      "titel": "Ankommen"
    },
    {
      "tag": "Tag 2 und 3",
      "text": "Atemreisen mit Conscious Connected Breathwork, die langsam länger werden. Dazwischen Körperarbeit, Meditation und viel Zeit zum Nachspüren und für den Austausch.",
      "titel": "Atemreisen und Integration"
    },
    {
      "tag": "Abreisetag",
      "text": "Die dritte Atemreise oder ihre Integration, Abschlussrunde. Das Retreat endet gegen 12 bis 13 Uhr.",
      "titel": "Abschluss"
    }
  ],
  "ziel": "Deutschland"
});

alleReisen.push({
  "anbieter": {
    "eigenesAngebot": false,
    "name": "Yoga Waves and Bowls",
    "ueber": "Heike Schünemann und Imke Cyll entwickeln gemeinsam Retreats am Meer, die Yoga, Pilates und Klangentspannung verbinden.",
    "web": "yogawavesandbowls.com"
  },
  "anforderung": "Für Einsteigerinnen und Einsteiger wie für Geübte",
  "arten": [
    "Yoga-Retreat"
  ],
  "bedingungen": [
    "Veranstalter und Vertragspartner ist das Active Paradise. An das Active Paradise zahlst du auch den vollen Reisepreis.",
    "Die Zahlung wird bei der Buchung fällig.",
    "Für eine Stornierung gelten die Vertragsbedingungen des Active Paradise.",
    "Höchstens 16 Teilnehmende. Das Retreat findet auch mit einer kleineren Gruppe statt."
  ],
  "beschreibung": [
    "Das Active Paradise liegt auf der sonnigen Westseite La Palmas, eine Autostunde vom Flughafen. Du wohnst in einer von sechs Villen mit je zwei Doppelzimmern, eigenem Infinity-Pool und Meerblick. Die Sessions finden auf einer 110 m² großen Yogaterrasse über dem Atlantik statt.",
    "Heike unterrichtet Yoga und leitet Sound Baths mit Klangschalen, Imke bringt Pilates ein. Morgens gibt es täglich eine Yoga- oder Pilates-Session, nachmittags wechseln geführte Wanderungen, weitere Einheiten und Klangentspannung. Die Woche kreist um die Frage, was du loslassen und welche Routinen du ins neue Jahr mitnehmen möchtest.",
    "Vorkenntnisse brauchst du nicht. Alle Einheiten sind für Einsteigerinnen und Einsteiger wie für Geübte gestaltet."
  ],
  "bilder": [
    "partner/yoga-waves-bowls-la-palma-5-cf55b20753ee",
    "partner/yoga-waves-bowls-la-palma-1-731a1d2aab75",
    "partner/yoga-waves-bowls-la-palma-2-2b4c26a24444",
    "partner/yoga-waves-bowls-la-palma-3-3ba19aa6c013",
    "partner/yoga-waves-bowls-la-palma-4-bcb144f86015"
  ],
  "buchung": {
    "modus": "anfrage"
  },
  "dauerTage": 8,
  "essen": "Vegetarische Halbpension",
  "exklusive": [
    "Flug nach La Palma",
    "Mietwagen oder Transfer",
    "Mittagessen",
    "Zusatzangebote wie eine Körperhaltungsanalyse"
  ],
  "gruppeMax": 16,
  "hinweis": "Preis pro Person im geteilten Doppelzimmer mit vegetarischer Halbpension, im Einzelzimmer 1.990 €. Eine Begleitperson ohne Programm zahlt 1.190 €. Flug und Transfer sind nicht enthalten.",
  "inklusive": [
    "Yoga, Pilates und Sound Baths laut Programm",
    "Geführte Wanderungen",
    "Sieben Nächte in einer Villa mit Infinity-Pool und Meerblick",
    "Vegetarische Halbpension (Frühstück und Abendessen)",
    "Obst und Gemüse aus dem Garten",
    "Yoga-, Pilates- und Trainingsequipment"
  ],
  "kurz": "Eine Woche zum Jahresstart im Active Paradise: Yoga und Pilates mit Atlantikblick, Klangschalen-Entspannung, geführte Wanderungen und Villen mit Infinity-Pool.",
  "leitung": [
    {
      "bio": "Heike ist Yogalehrerin (200 Stunden, Yoga Alliance) aus Hamburg und leitet Klangentspannungen mit Klangschalen.",
      "name": "Heike Schünemann",
      "rolle": "Yoga und Sound Baths",
      "sprachen": [
        "Deutsch"
      ]
    },
    {
      "bio": "Imke ist ausgebildete STOTT-Pilates-Trainerin.",
      "name": "Imke Cyll",
      "rolle": "Pilates",
      "sprachen": [
        "Deutsch"
      ]
    }
  ],
  "region": "La Palma, Kanaren",
  "slug": "yoga-waves-bowls-la-palma",
  "sprachen": [
    "Deutsch"
  ],
  "termine": [
    {
      "bis": "2027-01-16",
      "preisDZ": 1590,
      "preisEZ": 1990,
      "von": "2027-01-09"
    }
  ],
  "titel": "Island Renew – Yoga, Pilates und Sound Baths auf La Palma",
  "unterkunft": "Villen mit je zwei Doppelzimmern, eigenem Infinity-Pool und Meerblick. Einzelzimmer gegen Aufpreis.",
  "verlauf": [
    {
      "tag": "Samstag",
      "text": "Check-in ab 15 Uhr, Willkommensmeditation, erste Yoga- oder Pilates-Session und gemeinsames Abendessen.",
      "titel": "Ankommen"
    },
    {
      "tag": "Sonntag bis Freitag",
      "text": "Um 8:30 Uhr Yoga oder Pilates, danach Frühstück. Mittags hast du frei. Ab 16 Uhr Wanderung, Yoga, Pilates oder Sound Bath, abends gemeinsames Essen.",
      "titel": "Bewegung, Klang und Natur"
    },
    {
      "tag": "Samstag",
      "text": "Letzte Session, Frühstück und Check-out bis 11 Uhr.",
      "titel": "Abschied"
    }
  ],
  "ziel": "Spanien"
});

alleReisen.push({
  "anbieter": {
    "eigenesAngebot": false,
    "name": "Celtic Ways Ireland",
    "ueber": "Phil und Elaine Brennan führen Celtic Ways Ireland selbst. Sie bieten Pilgerreisen in kleinen Gruppen und private Touren durch ganz Irland an.",
    "web": "celticwaysireland.com"
  },
  "anforderung": "Kein bestimmter Glaube nötig. Die Reise ist auf Englisch.",
  "arten": [
    "Pilgerreise"
  ],
  "bedingungen": [
    "Mit einer Anzahlung von 20 % ist dein Platz sicher. Der Rest ist drei Monate vor der Reise fällig.",
    "Die Stornobedingungen nennt dir Celtic Ways Ireland mit dem Angebot.",
    "Die Überfahrt nach Skellig Michael findet nur bei passendem Wetter statt."
  ],
  "beschreibung": [
    "Diese Reise folgt den Spuren der Ahnen Irlands. In Kildare besuchst du Brigids heilige Quelle und Solas Bhríde, auf dem Hill of Tara und dem Hill of Uisneach die alten Königs- und Versammlungsorte. Am Lough Gur stehst du in einem alten Steinkreis, mit dem Boot geht es nach Innisfallen und, wenn das Wetter es zulässt, hinaus nach Skellig Michael.",
    "Lorraine, Geschichtenerzählerin und Kulturvermittlerin, begleitet die ganze Reise. An zwei Tagen kommt die Folkloristin Heather dazu. Phil und Elaine Brennan sind Gastgeber und Begleiter. Phil führt an Orten wie Kildare in die christliche Tradition ein. Einen bestimmten Glauben setzt die Reise nicht voraus, sie lässt viel Raum zum Nachspüren.",
    "Dazwischen erlebst du das Irland von heute: einen Abend mit keltischer Musik und Tanz, einen Bauernhof und eine Schokoladenmanufaktur mit Verkostung, einen achtsamen Spaziergang in Gougane Barra und zum Abschluss die Klosterstadt Glendalough. Die Reise ist auf Englisch."
  ],
  "bilder": [
    "partner/celtic-ways-living-land-tour-1-1cf800c7a06b",
    "partner/celtic-ways-living-land-tour-2-fab7c7c00c6b",
    "partner/celtic-ways-living-land-tour-3-32ca4ea2e568",
    "partner/celtic-ways-living-land-tour-4-0611b3ddacc0",
    "partner/celtic-ways-living-land-tour-5-7793d6eaeed1"
  ],
  "buchung": {
    "modus": "anfrage"
  },
  "dauerTage": 12,
  "essen": "Frühstück und Abendessen. Vegetarisch, vegan und andere Ernährungsformen auf Anfrage.",
  "exklusive": [
    "Einzelzimmer-Zuschlag 1.200 €",
    "Flüge und Versicherung",
    "Mittagessen",
    "Getränke und Trinkgeld"
  ],
  "hinweis": "Preis pro Person im Doppelzimmer, Einzelzimmer 1.200 € Aufpreis, ohne Flug. Die Gruppe ist klein, ideal sind 6 bis 7 Personen. Größere Gruppen ab 12 Personen reisen im größeren Bus. Die Reise ist auf Englisch.",
  "inklusive": [
    "Elf Nächte mit Frühstück und jeden Abend ein Abendessen",
    "Phil und Elaine Brennan als Gastgeber und Begleiter",
    "Transfers im komfortablen Reisebus während der ganzen Reise",
    "Gastführerinnen, eigens zusammengestellte Führungen und kulturelle Erlebnisse",
    "Verkostung und Führung auf einer Farm und bei der Bean and Goose Chocolate Company",
    "Bootsfahrten nach Innisfallen und Skellig Michael",
    "Ein Abend mit irischem Tanz und ein keltischer Galaabend"
  ],
  "kurz": "Eine Kleingruppenreise mit Geschichtenerzählerinnen zu den alten und heiligen Stätten Irlands: von Kildare und dem Hill of Tara über Lough Gur und Skellig Michael bis nach Glendalough.",
  "leitung": [
    {
      "bio": "Lorraine erzählt die Geschichten und Mythen der Orte, die ihr besucht, und führt die Gruppe durch die ganze Reise.",
      "name": "Lorraine",
      "rolle": "Geschichtenerzählerin und Kulturvermittlerin, begleitet die ganze Reise",
      "sprachen": [
        "Englisch"
      ]
    },
    {
      "bio": "Phil und Elaine führen Celtic Ways Ireland. Phil hat in Spiritualität promoviert und führt an Orten wie Kildare in die christliche Tradition ein.",
      "name": "Phil und Elaine Brennan",
      "rolle": "Gastgeber und Begleiter",
      "sprachen": [
        "Englisch"
      ]
    },
    {
      "bio": "Heather ist Geschichtenerzählerin und Folkloristin und begleitet die Gruppe am vierten und fünften Tag.",
      "name": "Heather",
      "rolle": "Folkloristin, an zwei Tagen dabei",
      "sprachen": [
        "Englisch"
      ]
    }
  ],
  "region": "Von Dublin über Kerry und Cork nach Wicklow",
  "slug": "celtic-ways-living-land-tour",
  "sprachen": [
    "Englisch"
  ],
  "termine": [
    {
      "bis": "2027-04-17",
      "preisDZ": 6000,
      "preisEZ": 7200,
      "von": "2027-04-06"
    }
  ],
  "titel": "The Living Land Tour – zwölf Tage zu den heiligen Orten Irlands",
  "unterkunft": "Hotels und Gästehäuser, u. a. Royal Marine Hotel in Dún Laoghaire und Gougane Barra Hotel. Einzelzimmer gegen Aufpreis.",
  "verlauf": [
    {
      "tag": "Tag 1–2",
      "text": "Willkommensabendessen im Royal Marine Hotel in Dún Laoghaire. In Kildare Solas Bhríde, die St Brigid’s Cathedral, Brigids heilige Quelle und das Flechten eines Brigid-Kreuzes.",
      "titel": "Dún Laoghaire und Kildare"
    },
    {
      "tag": "Tag 3–4",
      "text": "Fourknocks, der Hill of Tara und der Hill of Uisneach, Übernachtung in Kilmallock. Am Lough Gur Steinkreis, Dolmen und frühchristliche Kirchenruinen.",
      "titel": "Tara, Uisneach und Lough Gur"
    },
    {
      "tag": "Tag 5–6",
      "text": "Muckross Abbey, Bootsfahrt nach Innisfallen und der Killarney National Park, zwei Nächte in Portmagee. Überfahrt nach Skellig Michael, wenn das Wetter es zulässt, sonst entlang der Skellig-Küste.",
      "titel": "Killarney und Skellig Michael"
    },
    {
      "tag": "Tag 7–8",
      "text": "Kerry Cliffs, Valentia Island und der Steinkreis von Kenmare. Zwei Nächte in Gougane Barra mit achtsamem Spaziergang zur Inselkapelle des heiligen Finbarr.",
      "titel": "Ring of Kerry und Gougane Barra"
    },
    {
      "tag": "Tag 9–11",
      "text": "Bootsfahrt bei Dunmore East, Bauernhof und Schokoladenmanufaktur mit Verkostung, Abschiedsessen. In Glendalough die Klosterstadt und freie Zeit.",
      "titel": "Waterford, Wexford und Glendalough"
    },
    {
      "tag": "Tag 12",
      "text": "Transfer zum Flughafen Dublin.",
      "titel": "Abreise"
    }
  ],
  "ziel": "Irland"
});

alleReisen.push({
  "buchung": {
    "modus": "buchen_mit_gebuehr",
    "live": true,
    "restzahlungTageVorher": 30
  },
  "anbieter": {
    "name": "Haus Gries (Deutsche Region der Jesuiten)",
    "ueber": "Haus Gries bei Wilhelmsthal im Frankenwald ist der Ursprungsort des Grieser Weges, den P. Franz Jalics SJ (1927–2021) entwickelt hat. Das Haus wird von den Jesuiten getragen und bietet das ganze Jahr über rund 22 meist zehntägige kontemplative Exerzitien an.",
    "eigenesAngebot": false,
    "web": "haus-gries.de"
  },
  "anforderung": "Keine Vorerfahrung nötig. Die Exerzitien sind christlich geprägt und führen zum Jesusgebet.",
  "arten": [
    "Meditation & Stille"
  ],
  "bedingungen": [
    "Du zahlst nach Erhalt der Teilnehmerliste per Überweisung, spätestens 30 Tage vor Kursbeginn.",
    "Absage weniger als vier Wochen vorher: 100 €, weniger als zwei Wochen vorher: 200 €. Ab dem Tag vor Kursbeginn wird die Kursgebühr fällig. Haus Gries empfiehlt eine Reiserücktrittsversicherung.",
    "Der Kurs wird ganz besucht: Spätere Anreise oder frühere Abreise ist nicht möglich.",
    "Eine Ermäßigung ist nach Rücksprache möglich."
  ],
  "beschreibung": [
    "Haus Gries im Frankenwald ist der Ort, an dem P. Franz Jalics SJ den Grieser Weg entwickelt hat. Seine kontemplativen Exerzitien führen dich Schritt für Schritt ins stille Verweilen vor Gott und zum Jesusgebet. Während des ganzen Kurses wird geschwiegen, über den Tag verteilt meditierst du vier bis fünf Stunden gemeinsam mit der Gruppe.",
    "Jeden Tag bist du zu einem Gespräch mit deiner Begleiterin oder deinem Begleiter eingeladen, dazu kommt ein Gottesdienst mit einer Ansprache zum kontemplativen Beten. Zum Ausgleich gibt es eine Stunde Übungen zur Körperwahrnehmung und Zeit für Spaziergänge in der Natur. Alle helfen täglich eine Stunde in Küche, Haus oder Garten mit.",
    "Die Kurse sind für Menschen gedacht, die diesen Weg kennenlernen möchten, und ebenso für alle, die ihn vertiefen wollen. Vorerfahrung brauchst du nicht. Das Leben im Haus ist einfach, du wohnst im Einzelzimmer."
  ],
  "bilder": [
    "partner/haus-gries-kontemplative-exerzitien-1-08b11c749804",
    "partner/haus-gries-kontemplative-exerzitien-2-16dc6a98a210",
    "partner/haus-gries-kontemplative-exerzitien-3-48896277e1f8",
    "partner/haus-gries-kontemplative-exerzitien-4-7f6a9bcd1e9b",
    "partner/haus-gries-kontemplative-exerzitien-5-b4a8093b4e5d"
  ],
  "dauerTage": 11,
  "eigenesZimmer": true,
  "essen": "Vegetarische Vollpension, mittags vegan, möglichst regional und biologisch. Unverträglichkeiten bitte bei der Anmeldung angeben.",
  "exklusive": [
    "Anreise (nächster Bahnhof Kronach, dann Rufbus bis Haus Gries, Bus nach Steinberg oder Taxi)"
  ],
  "faq": [
    {
      "frage": "Brauche ich Erfahrung für die Exerzitien in Haus Gries?",
      "antwort": "Nein, Vorerfahrung in Meditation oder kontemplativem Gebet ist laut Haus Gries nicht nötig. Ausgenommen sind die Kurse im Februar, vom 20. bis 31. Juli und im August, die sich an Geübte richten. Zur Vorbereitung empfiehlt das Haus das Buch „Kontemplative Exerzitien“ von Franz Jalics, Voraussetzung ist es nicht."
    },
    {
      "frage": "Was ist der Grieser Weg?",
      "antwort": "So heißt der kontemplative Gebetsweg, den P. Franz Jalics SJ in Haus Gries entwickelt hat, das er 1984 gründete. Er führt in kleinen Schritten in die Stille: Wahrnehmen in der Natur, Spüren des Atems, Aufmerksamkeit in den Händen, ein inneres Wort und schließlich das Jesusgebet. Im deutschsprachigen Raum üben mehr als 120 Meditationsgruppen diesen Weg."
    },
    {
      "frage": "Wie komme ich zu Haus Gries?",
      "antwort": "Der nächste Bahnhof ist Kronach. Von dort fährt ein Rufbus, der direkt am Haus Gries hält; du meldest ihn mindestens eine Stunde vorher telefonisch an. Oder du nimmst den Linienbus nach Steinberg und gehst etwa zwei Kilometer steil bergauf. Mit dem Auto fährst du über die B173 bis Kronach und weiter über Steinberg."
    },
    {
      "frage": "Bin ich während der Schweigetage erreichbar?",
      "antwort": "Für dringende Fälle hat Haus Gries ein Telefon mit Anrufbeantworter, auf dem Angehörige eine Nachricht für dich hinterlassen können. Die Nummer bekommst du vom Haus."
    }
  ],
  "hinweis": "Preis pro Person für Übernachtung, Vollpension und Kursgebühr. Du wohnst im Einzelzimmer, auf Wunsch gibt es zum selben Preis auch ein Doppelzimmer. Die Kurse im Februar und August sind für Geübte, der Kurs im Juli (20.–31.07.) ist für Menschen, die seit vielen Jahren täglich meditieren. Der Kurs im März ist der Osterkurs mit den Liturgien der Karwoche. Im Schnitt nehmen rund 26 Personen teil.",
  "inklusive": [
    "Übernachtung im Einzelzimmer mit Waschbecken (Dusche und WC auf dem Flur), im Neubau oder in einer Blockhütte nach Verfügbarkeit",
    "Vegetarische Vollpension, mittags vegan",
    "Kursgebühr und geistliche Begleitung durch das Team von Haus Gries",
    "Tägliches Begleitgespräch",
    "Meditationshocker, Sitzkissen und Decken, Bettwäsche und Handtücher"
  ],
  "kurz": "Zehn Tage Schweigen in Haus Gries, wo der Grieser Weg entstanden ist: Meditation in der Gruppe, Hinführung zum Jesusgebet und ein tägliches Begleitgespräch im Frankenwald.",
  "leitung": [
    {
      "name": "P. Lutz Müller SJ",
      "rolle": "Leiter von Haus Gries, begleitet selbst mehrere Kurse",
      "bio": "Lutz Müller ist Jesuit und leitet Haus Gries. Er begleitet unter anderem den Kurs über den Jahreswechsel 2026/27, den Osterkurs und den Kurs im Juli 2027.",
      "sprachen": [
        "Deutsch"
      ]
    },
    {
      "name": "Das Begleitteam von Haus Gries",
      "rolle": "Zwei bis drei geistliche Begleiterinnen und Begleiter je Kurs",
      "bio": "Jeder Kurs wird von einem geistlichen Begleiter und einer Begleiterin angeleitet, manche von drei Personen. Wer welchen Termin begleitet, steht im Kursprogramm von Haus Gries.",
      "sprachen": [
        "Deutsch"
      ]
    }
  ],
  "nichtFuer": [
    "Wer nur einen Teil des Kurses mitmachen möchte.",
    "Wer Komfort wie ein eigenes Bad erwartet."
  ],
  "passt": [
    "Du möchtest das kontemplative Beten kennenlernen oder einen begonnenen Weg vertiefen.",
    "Du suchst zehn Tage echtes Schweigen mit persönlicher Begleitung."
  ],
  "region": "Frankenwald, Oberfranken",
  "slug": "haus-gries-kontemplative-exerzitien",
  "sprachen": [
    "Deutsch"
  ],
  "termine": [
    {
      "von": "2026-12-27",
      "bis": "2027-01-06",
      "preisDZ": 900
    },
    {
      "von": "2027-02-16",
      "bis": "2027-02-27",
      "preisDZ": 990,
      "dauerTage": 12
    },
    {
      "von": "2027-03-18",
      "bis": "2027-03-28",
      "preisDZ": 900
    },
    {
      "von": "2027-04-29",
      "bis": "2027-05-09",
      "preisDZ": 900
    },
    {
      "von": "2027-06-04",
      "bis": "2027-06-12",
      "preisDZ": 720,
      "dauerTage": 9
    },
    {
      "von": "2027-06-18",
      "bis": "2027-06-26",
      "preisDZ": 720,
      "dauerTage": 9
    },
    {
      "von": "2027-07-01",
      "bis": "2027-07-10",
      "preisDZ": 810,
      "dauerTage": 10
    },
    {
      "von": "2027-07-20",
      "bis": "2027-07-31",
      "preisDZ": 990,
      "dauerTage": 12
    },
    {
      "von": "2027-08-20",
      "bis": "2027-08-31",
      "preisDZ": 990,
      "dauerTage": 12
    },
    {
      "von": "2027-09-17",
      "bis": "2027-09-26",
      "preisDZ": 810,
      "dauerTage": 10
    },
    {
      "von": "2027-10-01",
      "bis": "2027-10-10",
      "preisDZ": 810,
      "dauerTage": 10
    },
    {
      "von": "2027-11-25",
      "bis": "2027-12-04",
      "preisDZ": 810,
      "dauerTage": 10
    },
    {
      "von": "2027-12-27",
      "bis": "2028-01-06",
      "preisDZ": 900
    }
  ],
  "titel": "Haus Gries: Kontemplative Exerzitien – Schweigen und Jesusgebet nach Franz Jalics",
  "unterkunft": "Einfache Einzelzimmer mit Waschbecken im Haupthaus, im Neubau oder in einer Blockhütte. Rauchen ist im Haus und auf dem Gelände nicht erlaubt, Haustiere sind nicht möglich.",
  "verlauf": [
    {
      "tag": "Anreisetag",
      "titel": "Ankommen",
      "text": "Anreise zwischen 15 und 18 Uhr. Der Kurs beginnt um 18 Uhr mit dem Abendessen und einer Einführung."
    },
    {
      "tag": "Die Kurstage",
      "titel": "Schweigen und Meditation",
      "text": "Durchgehendes Schweigen, vier bis fünf Stunden Meditation in der Gruppe, Hinführung zum Jesusgebet, tägliches Begleitgespräch und Gottesdienst. Dazu Körperwahrnehmung, Spaziergänge und eine Stunde Mithilfe im Haus."
    },
    {
      "tag": "Abreisetag",
      "titel": "Abschluss",
      "text": "Der Kurs endet nach dem Frühstück gegen 9 Uhr."
    }
  ],
  "ziel": "Deutschland"
});

alleReisen.push({
  "buchung": {
    "modus": "buchen_mit_gebuehr",
    "live": true,
    "restzahlungTageVorher": 28
  },
  "anbieter": {
    "name": "MOSKITO Adventures",
    "ueber": "MOSKITO Adventures ist ein kleiner Reiseveranstalter bei Leipzig, gegründet und geleitet von Christian Hertel, der selbst als Reiseleiter in Tibet unterwegs ist. Seit über 20 Jahren führt MOSKITO Gruppenreisen in Tibet durch und hat mehr als 400 Gäste auf der Kailash-Kora begleitet.",
    "eigenesAngebot": false,
    "web": "moskito-adventures.de"
  },
  "anforderung": "Normale bis gute Kondition und Trittsicherheit. Die Kora führt bis auf 5.636 m, mit Etappen von bis zu zehn Stunden Gehzeit. 15 Tage Akklimatisierung vorher.",
  "arten": [
    "Pilgerreise"
  ],
  "bedingungen": [
    "Die Reise findet ab 8 Teilnehmenden statt. Ist diese Zahl 28 Tage vor Reisebeginn nicht erreicht, kann MOSKITO die Reise absagen.",
    "Anzahlung 20 % mit der Buchungsbestätigung von MOSKITO (per Rechnung); bei Online-Buchung sind 12 % davon schon bezahlt. Den Rest zahlst du bis 28 Tage vor Reisebeginn.",
    "Rücktritt: keine Pauschalstaffel. MOSKITO berechnet die Entschädigung einzeln nach dem Reisepreis abzüglich ersparter Aufwendungen und anderweitiger Verwendung der Leistungen und begründet sie auf Wunsch (Reisebedingungen 5.3–5.5). Du kannst nachweisen, dass sie niedriger ist.",
    "Die Reise ist für Menschen mit eingeschränkter Mobilität nicht geeignet."
  ],
  "beschreibung": [
    "Die Reise beginnt in Lhasa mit der Pilgerrunde auf dem Barkhor, dem Jokhang-Tempel, dem Potala und dem abgelegenen Höhlenkloster Drak Yerpa, in dem große Lehrer des tibetischen Buddhismus meditiert haben. Über den Yamdrok Tso, Gyantse mit dem Kumbum und Shigatse mit dem Kloster Tashilhunpo geht es zum Rongbuk-Kloster an der Nordwand des Everest.",
    "Im Westen Tibets besuchst du den heiligen See Manasarovar, Tirthapuri, das Garuda-Tal mit dem Bön-Kloster Gurugyam und die Ruinen der Königreiche Shangshung und Guge. Höhepunkt ist die dreitägige Kora um den Kailash, den Buddhisten, Hindus, Jains und Bön-Anhänger als Zentrum der Welt verehren: rund 51 Kilometer mit Übernachtungen an den Klöstern Diraphuk und Zutrulphuk und dem Dölma La auf 5.636 Metern.",
    "Bevor es auf die Kora geht, hast du 15 Tage Zeit, dich an die Höhe zu gewöhnen. Unterwegs bist du mit kleiner Gruppe, einer MOSKITO-Reiseleitung und einem tibetischen Team mit Fahrern, Koch und Yakleuten. Der Termin Ende Mai fällt in den Saga-Dawa-Monat, die heiligste Zeit des tibetischen Jahres."
  ],
  "bilder": [
    "partner/moskito-tibet-kailash-1-ea49d52f9a95",
    "partner/moskito-tibet-kailash-2-0a057b211a48",
    "partner/moskito-tibet-kailash-3-0b85bd67c056",
    "partner/moskito-tibet-kailash-4-33e578893fc9",
    "partner/moskito-tibet-kailash-5-fdca16bcae6e"
  ],
  "dauerTage": 25,
  "essen": "Frühstück an allen Tagen, Mittag- und Abendessen laut Programm. Unterwegs gibt es tibetische Küche, in den Camps kocht das eigene Team.",
  "exklusive": [
    "Zug zum Flughafen (Rail & Fly 94 €)",
    "Nicht genannte Mahlzeiten",
    "Trinkgeld für das tibetische Team (etwa 130 €)",
    "Schlafsack, Isomatte und persönliche Ausgaben",
    "China-Visum, falls nötig (etwa 190 €)"
  ],
  "flugInklusive": true,
  "gruppeMax": 12,
  "hinweis": "Stand 30.12.2026: nur noch 1 Platz am Termin ab 27. August, deshalb nur auf Anfrage. Preis pro Person im Doppelzimmer bzw. Zweierzelt, inklusive Flug ab Frankfurt. Einzelzimmer: 420 € Aufpreis für Hotels und Zelt, 75 € nur für das Zelt. Die Termine Ende April, Ende Mai und Ende Juni leitet Jack ab und bis Lhasa, auf Englisch mit guten Deutschkenntnissen. Die übrigen Termine leiten Christian Hertel und Matthias Lienert auf Deutsch.",
  "inklusive": [
    "Flüge Frankfurt – Chengdu – Lhasa und zurück, inklusive Steuern und Zuschläge",
    "9 Nächte in Mittelklassehotels, 8 in einfachen Gästehäusern (teils Mehrbettzimmer), 4 im Zweierzelt und 1 im Gemeinschaftszelt",
    "Mahlzeiten laut Programm: 22 × Frühstück, 16 × Mittagessen, 14 × Abendessen",
    "Alle Transfers, Fahrten, Eintritte und Führungen laut Programm",
    "MOSKITO-Reiseleitung und tibetisches Team mit Fahrer, Koch und Yakleuten",
    "Einreiseerlaubnis für Tibet und Campingausrüstung"
  ],
  "kurz": "Von den Klöstern Lhasas über Shigatse und die Everest-Nordseite bis zum heiligen Berg Kailash: mit dreitägiger Kora über den Dölma La und den alten Königreichen im Westen Tibets.",
  "leitung": [
    {
      "name": "Christian Hertel",
      "foto": "partner/moskito-leitung-1-bf650c3a1d1c",
      "fotoAlt": "Christian Hertel, Reiseleiter",
      "rolle": "Gründer von MOSKITO Adventures, leitet den Termin ab 27. August",
      "bio": "Christian hat in Hongkong studiert, spricht Chinesisch und etwas Tibetisch und bereist Asien seit 2003. Er hat MOSKITO Adventures gegründet und ist selbst als Reiseleiter in Tibet unterwegs.",
      "sprachen": [
        "Deutsch",
        "Englisch",
        "Chinesisch"
      ]
    },
    {
      "name": "Matthias Lienert",
      "foto": "partner/moskito-leitung-2-ebb0461e1080",
      "fotoAlt": "Matthias Lienert, Reiseleiter",
      "rolle": "Reiseleiter Himalaya, leitet die Termine ab 16. Juli und ab 17. September",
      "bio": "Matthias ist hauptberuflich Notfallsanitäter und in den Alpen auf Hochtouren unterwegs. Für MOSKITO leitet er Reisen in den Himalaya und den Karakorum.",
      "sprachen": [
        "Deutsch"
      ]
    },
    {
      "name": "Jack (Dhondrup)",
      "foto": "partner/moskito-leitung-3-3a74548dcbc3",
      "fotoAlt": "Jack (Dhondrup), Reiseleiter",
      "rolle": "Tibetischer Reiseleiter, leitet die ersten drei Termine ab und bis Lhasa",
      "bio": "Jack ist seit über 15 Jahren Reiseleiter und begleitet fast alle MOSKITO-Reisen in Tibet. Er spricht Tibetisch, Chinesisch und Englisch und hat in den letzten Jahren gut Deutsch gelernt.",
      "sprachen": [
        "Englisch",
        "Deutsch",
        "Tibetisch"
      ]
    }
  ],
  "region": "Lhasa, Shigatse, Westtibet und Kailash",
  "begleitungText": "Die Termine ab 16. Juli, 27. August und 17. September werden auf Deutsch geleitet, die übrigen auf Englisch mit guten Deutschkenntnissen.",
  "slug": "moskito-tibet-kailash",
  "sprachen": [
    "Deutsch",
    "Englisch"
  ],
  "termine": [
    {
      "von": "2027-04-30",
      "bis": "2027-05-24",
      "preisDZ": 5150,
      "preisEZ": 5570
    },
    {
      "von": "2027-05-28",
      "bis": "2027-06-21",
      "preisDZ": 5480,
      "preisEZ": 5900
    },
    {
      "von": "2027-06-25",
      "bis": "2027-07-19",
      "preisDZ": 5480,
      "preisEZ": 5900
    },
    {
      "von": "2027-07-16",
      "bis": "2027-08-09",
      "preisDZ": 5480,
      "preisEZ": 5900
    },
    {
      "von": "2027-08-27",
      "bis": "2027-09-20",
      "nurAnfrage": true,
      "preisDZ": 5480,
      "preisEZ": 5900
    },
    {
      "von": "2027-09-17",
      "bis": "2027-10-11",
      "preisDZ": 5480,
      "preisEZ": 5900
    }
  ],
  "titel": "Tibet und Kailash-Kora – 25 Tage auf Pilgerwegen über das Dach der Welt",
  "unterkunft": "Mittelklassehotels in den Städten, einfache Gästehäuser (teils Mehrbettzimmer, auf der Kora ohne Dusche) und Zelte. Einzelzimmer gegen Aufpreis, nicht in den Gästehäusern.",
  "verlauf": [
    {
      "tag": "Tag 1–2",
      "titel": "Flug nach Lhasa",
      "text": "Direktflug von Frankfurt nach Chengdu, weiter über das Hochplateau nach Lhasa (3.600 m). Erste Pilgerrunde auf dem Barkhor um den Jokhang."
    },
    {
      "tag": "Tag 3–5",
      "titel": "Lhasa",
      "text": "Jokhang-Tempel, Potala-Palast und ein Ausflug zum Höhlenkloster Drak Yerpa."
    },
    {
      "tag": "Tag 6–8",
      "titel": "Gyantse, Shigatse und Everest",
      "text": "Yamdrok Tso, der Kumbum in Gyantse, das Kloster Tashilhunpo in Shigatse und das Rongbuk-Kloster an der Everest-Nordwand."
    },
    {
      "tag": "Tag 9–11",
      "titel": "Hochland und Manasarovar",
      "text": "Zeltcamp am Peikutso-See, Sanddünen von Paryang und Ankunft am heiligen See Manasarovar."
    },
    {
      "tag": "Tag 12–15",
      "titel": "Westtibet",
      "text": "Tirthapuri, das Garuda-Tal, das Königreich Shangshung, der Sutlej-Canyon und die Ruinen von Tsaparang und Guge."
    },
    {
      "tag": "Tag 16–19",
      "titel": "Kailash-Kora",
      "text": "Fahrt nach Darchen (4.620 m), dann drei Tage um den Kailash: Diraphuk, der Dölma La (5.636 m) und Zutrulphuk mit der Meditationshöhle Milarepas. Danach Fahrt nach Saga."
    },
    {
      "tag": "Tag 20–23",
      "titel": "Sakya und zurück nach Lhasa",
      "text": "Das Kloster Sakya mit seiner großen Bibliothek, Shigatse und die Rückfahrt nach Lhasa."
    },
    {
      "tag": "Tag 24–25",
      "titel": "Heimreise",
      "text": "Rückflug über Peking oder Chengdu, Ankunft am Morgen des 25. Tages."
    }
  ],
  "ziel": "Tibet"
});

// Zenklausen 20.12.2026: nur Anfrage (Sonderabsprache 13.12.: 7,5 % nach Aufenthalt, Buchung/Zahlung direkt; Wunsch Wilsing uid 168).
// Live 19.12.2026 (Stephan Frage-Dialog „Build + send“): Zenklausen ×2 (Markus Wilsing, Freigabe + Fotos uid 158), Johanna Hector (Zusage uid 162, Fotos von ihrer Retreat-Seite auf ihr Angebot).
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "zenklausen-ostern-in-stille",
  "titel": "Ostern in Stille – Zen-Einkehr in den Zenklausen in der Eifel",
  "kurz": "Vier Tage Meditation, Schweigen und Natur über Ostern – in einer eigenen kleinen Klause, mit höchstens acht Gästen.",
  "arten": [
    "Meditation & Stille"
  ],
  "ziel": "Deutschland",
  "region": "Eifel, Rheinland-Pfalz",
  "dauerTage": 4,
  "gruppeMax": 8,
  "nurPaare": true,
  "sprachen": [
    "Deutsch"
  ],
  "bilder": [
    "partner/zenklausen-3-2e86cd41024f",
    "partner/zenklausen-1-fdcb9b137b6f",
    "partner/zenklausen-2-cf8e266b5469",
    "partner/zenklausen-4-0d4f1a37aa39",
    "partner/zenklausen-5-732f179c35a4",
    "partner/zenklausen-6-8551b5e91de0"
  ],
  "beschreibung": [
    "Über die Ostertage laden die Zenklausen zu einer meditativen Auszeit ein: geführte Meditationen im Zendo, achtsame Körperübungen, Schweigen und ruhige Zeiten für dich selbst. Der Ablauf folgt einem klaren Bogen vom Ankommen über Tage der Einkehr bis zum stillen Abschluss.",
    "Du wohnst in einer eigenen kleinen Klause mit Küche, Kaminofen, Bad und Garten. Die Anlage in Leidenborn liegt abgeschieden in der Eifel, mit Zen-Garten, Gongplatz und Wegen durch Wald und Wiesen.",
    "Das Seminar eignet sich auch ohne Meditationserfahrung. Auf Wunsch lässt sich ein persönliches Einzelgespräch einplanen."
  ],
  "verlauf": [
    {
      "tag": "Anreisetag",
      "titel": "Ankommen",
      "text": "Ankommen ab 15:30 Uhr, Beginn um 18 Uhr im Zendo mit einer ersten meditativen Praxis."
    },
    {
      "tag": "Tage der Einkehr",
      "titel": "Meditation und Stille",
      "text": "Meditation morgens und abends, achtsame Bewegung in der Natur, Schweigen und ruhige Mittagsphasen für den Rückzug."
    },
    {
      "tag": "Abschlusstag",
      "titel": "Abschluss",
      "text": "Abschließende Praxis, Zeit zur Integration und ruhige Abreise bis 11:30 Uhr."
    }
  ],
  "inklusive": [
    "3 Nächte in einer eigenen Klause (45 m²) mit Bad",
    "Vegetarische Vollverpflegung und Getränke",
    "Seminar und geführte Meditationen",
    "Meditationsmatten und -kissen",
    "Nutzung von Zendo und Zen-Anlage",
    "Endreinigung"
  ],
  "exklusive": [
    "Anreise",
    "Strom nach Verbrauch (etwa 1–2 € pro Tag)",
    "Heizzuschlag 10 € pro Klause und Nacht (1. November bis 31. März)",
    "Einzelgespräch auf Wunsch (80 € / 60 Minuten)"
  ],
  "termine": [
    {
      "von": "2027-03-26",
      "bis": "2027-03-29",
      "preisDZ": 658,
      "preisEZ": 744
    }
  ],
  "bedingungen": [
    "Buchung und Bezahlung direkt bei den Zenklausen, nach deren Rechnung im Voraus.",
    "Storno: bis 30 Tage vorher 75 % Erstattung, 29–15 Tage vorher 50 %, ab 14 Tagen vorher keine Erstattung; Umbuchung 50 €.",
    "Doppelklausen nur für Gäste, die sich kennen – wahlweise mit zwei getrennten Einzelbetten oder einem Doppelbett."
  ],
  "anbieter": {
    "name": "Zenklausen",
    "ueber": "Seit 1992 sind die Zenklausen ein Rückzugsort für Stille und Meditation in der Eifel. Sechs kleine Klausen, ein Zendo und ein naturnaher Zen-Garten bieten Raum für höchstens acht Gäste – für Seminare, individuelle Einkehr und längere Retreats. Geleitet werden sie von Markus Wilsing und Veronika Coumont.",
    "eigenesAngebot": false,
    "web": "zenklausen.com"
  },
  "hinweis": "Preis pro Person in der Doppelklause (für zwei Gäste, die sich kennen); Einzelklause 744 €. Unterkunft, vegetarische Vollverpflegung und Seminar sind enthalten.",
  "essen": "Vegetarische Vollverpflegung mit Getränken.",
  "unterkunft": "Eine eigene Klause (45 m²) mit Bad, Küche, Kaminofen und kleinem Garten – ohne Nachbarn hinter der Wand und ohne Fernseher. Einzelklause oder Doppelklause für zwei Gäste, die sich kennen."
});

alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "zenklausen-schweige-retreat",
  "titel": "Schweige-Retreat – sieben Tage Stille in den Zenklausen in der Eifel",
  "kurz": "Eine Woche gemeinsames Schweigen, Meditation und Natur – behutsam angeleitet, in einer eigenen kleinen Klause, mit höchstens acht Gästen.",
  "arten": [
    "Meditation & Stille"
  ],
  "ziel": "Deutschland",
  "region": "Eifel, Rheinland-Pfalz",
  "dauerTage": 7,
  "gruppeMax": 8,
  "nurPaare": true,
  "sprachen": [
    "Deutsch"
  ],
  "bilder": [
    "partner/zenklausen-2-cf8e266b5469",
    "partner/zenklausen-1-fdcb9b137b6f",
    "partner/zenklausen-3-2e86cd41024f",
    "partner/zenklausen-4-0d4f1a37aa39",
    "partner/zenklausen-5-732f179c35a4",
    "partner/zenklausen-6-8551b5e91de0"
  ],
  "beschreibung": [
    "Für ein paar Tage nichts erklären, auf nichts reagieren und nicht erreichbar sein: Dieses Retreat lädt dich ein, aus dem Alltag auszusteigen und dich der Stille anzuvertrauen. Meditation im Zendo, achtsame Bewegung, Zeit in der Natur und Phasen des Rückzugs geben den Tagen einen ruhigen Rahmen.",
    "Der Weg ins Schweigen geschieht Schritt für Schritt und angeleitet. Eine klare Tagesstruktur und die gemeinsame Praxis geben Halt – Schweigen heißt hier nicht, allein gelassen zu werden. Meditationserfahrung ist nicht nötig.",
    "Du wohnst in einer eigenen 45-m²-Klause mit Bad, abgeschieden in der Eifel, mit Zen-Garten und Wegen durch Wald und Wiesen. Auf Wunsch lässt sich ein persönliches Einzelgespräch einplanen. Wer mag, reist früher an oder bleibt länger."
  ],
  "verlauf": [
    {
      "tag": "Anreisetag",
      "titel": "Ankommen",
      "text": "Ankommen ab 15:30 Uhr, um 18 Uhr Beginn im Zendo: Einstimmung und bewusster Eintritt in die Zeit des Schweigens."
    },
    {
      "tag": "Tage der Stille",
      "titel": "Schweigen und Meditation",
      "text": "Meditation, achtsame Bewegung und Schweigen, dazu viel Raum für Ruhe, Natur und persönliche Einkehr."
    },
    {
      "tag": "Abreisetag",
      "titel": "Abschluss",
      "text": "Abschließende Meditation, sanfter Übergang aus der Stille und gemeinsamer Ausklang; Abreise gegen 11:30 Uhr."
    }
  ],
  "inklusive": [
    "6 Nächte in einer eigenen Klause (45 m²) mit Bad",
    "Vegetarische Verpflegung je nach gewählter Variante",
    "Seminar und geführte Meditationen",
    "Meditationsmatten und -kissen",
    "Nutzung von Zendo und Zen-Anlage",
    "Endreinigung"
  ],
  "exklusive": [
    "Anreise",
    "Strom nach Verbrauch (etwa 1–2 € pro Tag)",
    "Einzelgespräch auf Wunsch (80 € / 60 Minuten)"
  ],
  "termine": [
    {
      "von": "2027-10-25",
      "bis": "2027-10-31",
      "preisDZ": 769,
      "preisEZ": 933
    }
  ],
  "bedingungen": [
    "Buchung und Bezahlung direkt bei den Zenklausen, nach deren Rechnung im Voraus.",
    "Storno: bis 30 Tage vorher 75 % Erstattung, 29–15 Tage vorher 50 %, ab 14 Tagen vorher keine Erstattung; Umbuchung 50 €.",
    "Doppelklausen nur für Gäste, die sich kennen – wahlweise mit zwei getrennten Einzelbetten oder einem Doppelbett."
  ],
  "anbieter": {
    "name": "Zenklausen",
    "ueber": "Seit 1992 sind die Zenklausen ein Rückzugsort für Stille und Meditation in der Eifel. Sechs kleine Klausen, ein Zendo und ein naturnaher Zen-Garten bieten Raum für höchstens acht Gäste – für Seminare, individuelle Einkehr und längere Retreats. Geleitet werden sie von Markus Wilsing und Veronika Coumont.",
    "eigenesAngebot": false,
    "web": "zenklausen.com"
  },
  "hinweis": "Preis pro Person in der Doppelklause (für zwei Gäste, die sich kennen) mit Selbstversorgung; Einzelklause 933 €. Mit Frühstück und Abendbrot oder nur Mittagessen 889 € (Einzelklause 1.053 €), mit vegetarischer Vollverpflegung 1.033 € (Einzelklause 1.197 €).",
  "essen": "Wahlweise Selbstversorgung in deiner Klause, Frühstück und Abendbrot oder nur Mittagessen, oder vegetarische Vollverpflegung.",
  "unterkunft": "Eine eigene Klause (45 m²) mit Bad, Küche, Kaminofen und kleinem Garten – ohne Nachbarn hinter der Wand und ohne Fernseher. Einzelklause oder Doppelklause für zwei Gäste, die sich kennen."
});

alleReisen.push({
  "slug": "johanna-hector-algarve-embodiment",
  "titel": "Home Within – Yoga & Embodiment im Monte Velho an der Costa Vicentina",
  "kurz": "Fünf Nächte im Öko-Retreat Monte Velho mit Embodiment Yoga, kreativen Workshops und Zeit für Ruhe, hoch über dem Atlantik.",
  "arten": [
    "Yoga-Retreat",
    "Meditation & Stille"
  ],
  "ziel": "Portugal",
  "region": "Westalgarve, Naturpark Costa Vicentina",
  "dauerTage": 6,
  "gruppeMax": 16,
  "mehrbettAnfrage": true,
  "sprachen": [
    "Deutsch"
  ],
  "bilder": [
    "partner/johanna-hector-algarve-embodiment-2-438493ecb191",
    "partner/johanna-hector-algarve-embodiment-1-db0280ac5813",
    "partner/johanna-hector-algarve-embodiment-3-648956ec1e53",
    "partner/johanna-hector-algarve-embodiment-4-341f8934ff6d",
    "partner/johanna-hector-algarve-embodiment-5-9d7638e51ab9"
  ],
  "beschreibung": [
    "An der wilden Westalgarve verbringst du fünf Nächte im Monte Velho, einem familiengeführten, autarken Öko-Retreat auf einem Hügel mit Blick auf den Atlantik. Der Tag beginnt mit Yoga und Meditation; Embodiment Yoga lädt dich ein, die Yogaphilosophie ganz direkt im Körper zu erleben.",
    "Vier Workshops verbinden dich mit Intuition und Kreativität – mit freiem Malen, Schreiben, Singen, Tanzen und Austausch. Abends gibt es Yin Yoga, eine Teezeremonie oder Kirtan. Die Küche ist biologisch und vegetarisch, und am Nachmittag bleibt viel freie Zeit für Strand, Lesen oder Ruhe."
  ],
  "verlauf": [
    {
      "tag": "Beispieltag",
      "titel": "Ein Tag im Retreat",
      "text": "7:30 Yoga und Meditation, 9 Uhr Frühstück, 11 Uhr Workshop, 13 Uhr Mittagessen, 14–17:30 freie Zeit, 17:30 Yin Yoga, Teezeremonie oder Kirtan, 19 Uhr Abendessen."
    }
  ],
  "inklusive": [
    "5 Übernachtungen im Monte Velho",
    "Alle Mahlzeiten und Getränke, biologisch und vegetarisch",
    "1–2 Yogaeinheiten täglich",
    "4 kreative Workshops"
  ],
  "exklusive": [
    "An- und Abreise",
    "Einzelsitzungen und Massagen"
  ],
  "termine": [
    {
      "von": "2027-04-25",
      "bis": "2027-04-30",
      "preisDZ": 1450,
      "preisEZ": 1650
    }
  ],
  "bedingungen": [
    "Anmeldung verbindlich mit 50 % Anzahlung; Ratenzahlung möglich. Bei Online-Buchung sind 12 % schon als Anzahlung bezahlt und werden angerechnet.",
    "Storno bis 2 Monate vorher 50 %, bis 2 Wochen vorher 80 %, danach 100 % des Preises.",
    "Volle Rückerstattung, wenn der Platz nachbesetzt werden kann.",
    "Der Restbetrag muss spätestens 4 Wochen vor Retreat-Beginn bei Johanna eingegangen sein."
  ],
  "anbieter": {
    "name": "Johanna Hector – Yoga & Embodiment",
    "ueber": "Johanna Hector unterrichtet seit über zehn Jahren Yoga und begleitet Menschen im körperorientierten Coaching. Sie gibt Kurse in Freiburg und online und leitet Retreats, in denen Natur und Gemeinschaft eine große Rolle spielen.",
    "eigenesAngebot": false,
    "web": "johanna-hector-coaching.com"
  },
  "hinweis": "Preis pro Person im Doppel- oder geteilten Zweibettzimmer; Einzelbelegung 1.650 €. Ein Bett im 3er/4er-Zimmer kostet 1.350 € (bitte als Anfrage). Enthalten sind 5 Nächte, alle Mahlzeiten und Getränke, Yoga und 4 Workshops.",
  "essen": "Biologische, vegetarische Küche; alle Mahlzeiten und Getränke sind enthalten.",
  "unterkunft": "Monte Velho Retreat Centre, ein familiengeführtes, autarkes Öko-Retreat in Alleinlage im Naturpark Costa Vicentina. 3er/4er-Zimmer, Doppel- oder Zweibettzimmer oder Einzelbelegung.",
  "leitung": [
    {
      "name": "Johanna Hector",
      "rolle": "Yogalehrerin und Embodiment Coach, leitet das Retreat",
      "bio": "Johanna unterrichtet seit über zehn Jahren Yoga und begleitet Menschen im körperorientierten Coaching. Sie gibt Kurse in Freiburg und online.",
      "sprachen": [
        "Deutsch"
      ],
      "foto": "partner/johanna-hector-portrait-1-fbefcb94afe1",
      "fotoAlt": "Johanna Hector, Yogalehrerin"
    }
  ]
});

alleReisen.push({
  "slug": "cave-of-the-heart-karuna-3-days-silence",
  "titel": "Drei Tage Schweigen im Karuna Retreat Center, Monchique",
  "kurz": "Fünf Termine im Jahr 2027: ein kurzes Schweige-Retreat mit Hridaya-Meditation, Hatha Yoga und Vorträgen.",
  "arten": [
    "Meditation & Stille",
    "Yoga-Retreat"
  ],
  "buchung": {
    "modus": "anfrage"
  },
  "ziel": "Portugal",
  "region": "Algarve, Serra de Monchique",
  "dauerTage": 5,
  "gruppeMax": 33,
  "sprachen": [
    "Englisch"
  ],
  "bilder": [
    "partner/cave-of-the-heart-karuna-3-days-silence-4-26db5d3f47cd",
    "partner/cave-of-the-heart-karuna-3-days-silence-1-2ad0e7f0958c",
    "partner/cave-of-the-heart-karuna-3-days-silence-2-8a25e827b71d",
    "partner/cave-of-the-heart-karuna-3-days-silence-3-228136695702",
    "partner/cave-of-the-heart-karuna-3-days-silence-5-0f7e8c420c03"
  ],
  "beschreibung": [
    "Vier Nächte im Karuna Retreat Center in der Serra de Monchique an der westlichen Algarve, mit drei vollen Tagen im Schweigen zwischen An- und Abreise. Der Flughafen Faro ist gut eine Stunde Autofahrt entfernt.",
    "Im Mittelpunkt der Retreats steht die Hridaya-Meditation: Die Aufmerksamkeit richtet sich auf das Spirituelle Herz; Hridaya ist das Sanskrit-Wort für Herz. Die Lehren stammen zunächst aus der yogischen Tradition und von der Frage „Wer bin ich?“, wie Sri Ramana Maharshi sie gestellt hat, mit Fäden aus Advaita Vedanta und Kashmir-Shaivismus.",
    "Das Edle Schweigen gilt vom Morgen nach der Anreise bis zum Abschlusskreis: Niemand spricht, der Blickkontakt wird beiseitegelassen und die Handys bleiben aus. Du kannst den Lehrenden jederzeit eine Notiz schreiben.",
    "Wer zum ersten Mal dabei ist, sitzt neben langjährig Meditierenden, und du brauchst keine Vorerfahrung. Wenn du vor dem Ende abreisen müsstest, wähle besser einen anderen Termin, denn der Abschluss gehört zum Retreat."
  ],
  "verlauf": [
    {
      "tag": "Jeder volle Tag",
      "titel": "Meditation, Yoga und Vortrag",
      "text": "Vier Meditationen in der Halle, immer gemeinsam als eine Gruppe: vor dem Frühstück, spät am Vormittag, eine lange am Nachmittag und am Abend. Dazwischen gibt es eine Hridaya-Hatha-Yoga-Stunde und einen Vortrag, und nach dem Abendessen eine Runde, in der schriftlich eingereichte Fragen ohne Namen beantwortet werden. Lange Pausen bleiben für Ruhe und Spaziergänge im Freien."
    },
    {
      "tag": "Anreisetag",
      "titel": "Ankommen",
      "text": "Check-in zwischen 13:45 und 15:15 Uhr, um 16 Uhr die Orientierung. Das Edle Schweigen beginnt am nächsten Morgen."
    },
    {
      "tag": "Abschluss",
      "titel": "Abschlusskreis",
      "text": "Am letzten Morgen wird das Schweigen nach dem Frühstück mit einer Dankbarkeitsmeditation und einem Austauschkreis beendet; das Programm endet gegen 11:30 Uhr, und um 13 Uhr wird ein Mittagessen angeboten. Am 14.–18. April und 19.–23. Mai endet das Schweigen stattdessen am letzten Abend, und alle reisen nach dem Frühstück ab, ohne Mittagessen."
    }
  ],
  "inklusive": [
    "Unterkunft im Zimmer für zwei oder drei Personen, mit Gemeinschaftsbädern",
    "Vegane Mahlzeiten mit vegetarischen Optionen, vor Ort gekocht",
    "Hridaya-Meditationen, Hatha-Yoga-Stunden, Vorträge und die abendliche Fragenrunde"
  ],
  "exklusive": [
    "An- und Abreise zum Veranstaltungsort"
  ],
  "termine": [
    {
      "von": "2027-04-14",
      "bis": "2027-04-18",
      "preisDZ": 488
    },
    {
      "von": "2027-05-19",
      "bis": "2027-05-23",
      "preisDZ": 488
    },
    {
      "von": "2027-07-15",
      "bis": "2027-07-19",
      "preisDZ": 488
    },
    {
      "von": "2027-08-26",
      "bis": "2027-08-30",
      "preisDZ": 488
    },
    {
      "von": "2027-11-24",
      "bis": "2027-11-28",
      "preisDZ": 488
    }
  ],
  "bedingungen": [
    "Anmeldung und Bezahlung laufen direkt mit dem Veranstalter; den Rest zahlst du bei der Anreise in bar, in Euro.",
    "Bei Absage 28 Tage oder mehr vor Beginn werden 8 € einbehalten, der Rest der Anzahlung wird erstattet.",
    "Bei Absage 14 bis 27 Tage vorher werden 60 € einbehalten und der Rest erstattet, oder die Buchung wird kostenlos auf einen anderen Termin verschoben.",
    "Bei Absage 0 bis 13 Tage vorher bleibt die Anzahlung beim Veranstalter, oder die Buchung wird gegen 40 € auf einen anderen Termin verschoben.",
    "Bei vorzeitiger Abreise gibt es keine Erstattung.",
    "Bitte komm am ersten Tag im Check-in-Fenster von 13:45 bis 15:15 Uhr an und plane, bis zum Ende zu bleiben, denn der Abschluss gehört zum Retreat."
  ],
  "anbieter": {
    "name": "Cave of the Heart Retreats",
    "ueber": "Die meisten Retreats leitet Ricardo Marticorena, viele davon zusammen mit Juliana. Ricardo hat Cave of the Heart Retreats 2022 gegründet.",
    "eigenesAngebot": false,
    "web": "caveoftheheartretreats.com"
  },
  "hinweis": "Preis pro Person im Zimmer für zwei oder drei Personen mit Gemeinschaftsbädern. Gruppe bis zu 33 Personen. Der Flughafen Faro ist gut eine Stunde Autofahrt entfernt.",
  "essen": "Vegan mit vegetarischen Optionen, vor Ort gekocht.",
  "unterkunft": "Karuna Retreat Center in der Serra de Monchique: Zimmer für zwei oder drei Personen mit Gemeinschaftsbädern.",
  "leitung": [
    {
      "name": "Ricardo Marticorena",
      "rolle": "Gründer von Cave of the Heart Retreats, leitet die meisten Retreats",
      "bio": "Ricardo Marticorena hat Cave of the Heart Retreats 2022 gegründet. Die meisten Retreats leitet er, viele davon zusammen mit Juliana.",
      "sprachen": [
        "Englisch"
      ]
    }
  ]
});

alleReisen.push({
  "slug": "cave-of-the-heart-karuna-5-days-silence",
  "titel": "Fünf Tage Schweigen im Karuna Retreat Center, Monchique",
  "kurz": "Zwei Termine im Jahr 2027: ein Schweige-Retreat mit Hridaya-Meditation, Hatha Yoga und Vorträgen, fünf volle Tage.",
  "arten": [
    "Meditation & Stille",
    "Yoga-Retreat"
  ],
  "buchung": {
    "modus": "anfrage"
  },
  "ziel": "Portugal",
  "region": "Algarve, Serra de Monchique",
  "dauerTage": 7,
  "gruppeMax": 20,
  "sprachen": [
    "Englisch"
  ],
  "bilder": [
    "partner/cave-of-the-heart-silent-retreat-algarve-1-2ad0e7f0958c",
    "partner/cave-of-the-heart-silent-retreat-algarve-2-8a25e827b71d",
    "partner/cave-of-the-heart-silent-retreat-algarve-3-228136695702",
    "partner/cave-of-the-heart-silent-retreat-algarve-4-26db5d3f47cd",
    "partner/cave-of-the-heart-silent-retreat-algarve-5-0f7e8c420c03"
  ],
  "beschreibung": [
    "Sechs Nächte im Karuna Retreat Center in der Serra de Monchique an der westlichen Algarve, mit fünf vollen Tagen im Schweigen. Jeder Termin beginnt am selben Tag wie das Zehn-Tage-Retreat, und beide Gruppen teilen sich das Haus.",
    "Im Mittelpunkt der Retreats steht die Hridaya-Meditation: Die Aufmerksamkeit richtet sich auf das Spirituelle Herz; Hridaya ist das Sanskrit-Wort für Herz. Die Lehren stammen zunächst aus der yogischen Tradition und von der Frage „Wer bin ich?“, wie Sri Ramana Maharshi sie gestellt hat, mit Fäden aus Advaita Vedanta und Kashmir-Shaivismus.",
    "Das Edle Schweigen gilt vom Morgen nach der Anreise bis zum Abschlusskreis: Niemand spricht, der Blickkontakt wird beiseitegelassen und die Handys bleiben aus. Du kannst den Lehrenden jederzeit eine Notiz schreiben.",
    "Wer zum ersten Mal dabei ist, sitzt neben langjährig Meditierenden, und du brauchst keine Vorerfahrung. Wenn du vor dem Ende abreisen müsstest, wähle besser einen anderen Termin, denn der Abschluss gehört zum Retreat."
  ],
  "verlauf": [
    {
      "tag": "Jeder volle Tag",
      "titel": "Meditation, Yoga und Vortrag",
      "text": "Vier Meditationen in der Halle, immer gemeinsam als eine Gruppe: vor dem Frühstück, spät am Vormittag, eine lange am Nachmittag und am Abend. Dazwischen gibt es eine Hridaya-Hatha-Yoga-Stunde und einen Vortrag, und nach dem Abendessen eine Runde, in der schriftlich eingereichte Fragen ohne Namen beantwortet werden. Lange Pausen bleiben für Ruhe und Spaziergänge im Freien."
    },
    {
      "tag": "Anreisetag",
      "titel": "Ankommen",
      "text": "Check-in zwischen 13:45 und 15:15 Uhr, um 16 Uhr die Orientierung. Das Edle Schweigen beginnt am nächsten Morgen."
    },
    {
      "tag": "Abschluss",
      "titel": "Abschlusskreis",
      "text": "Das Schweigen wird am letzten Abend mit einer Dankbarkeitsmeditation und einem Austauschkreis beendet; am letzten Morgen gibt es Frühstück, und vor der Abreise wird ein Mittagessen angeboten."
    }
  ],
  "inklusive": [
    "Unterkunft im Zimmer für zwei oder drei Personen, mit Gemeinschaftsbädern",
    "Vegane Mahlzeiten mit vegetarischen Optionen, vor Ort gekocht",
    "Hridaya-Meditationen, Hatha-Yoga-Stunden, Vorträge und die abendliche Fragenrunde"
  ],
  "exklusive": [
    "An- und Abreise zum Veranstaltungsort"
  ],
  "termine": [
    {
      "von": "2027-05-05",
      "bis": "2027-05-11",
      "preisDZ": 648
    },
    {
      "von": "2027-10-04",
      "bis": "2027-10-10",
      "preisDZ": 648
    }
  ],
  "bedingungen": [
    "Anmeldung und Bezahlung laufen direkt mit dem Veranstalter; den Rest zahlst du bei der Anreise in bar, in Euro.",
    "Bei Absage 28 Tage oder mehr vor Beginn werden 8 € einbehalten, der Rest der Anzahlung wird erstattet.",
    "Bei Absage 14 bis 27 Tage vorher werden 60 € einbehalten und der Rest erstattet, oder die Buchung wird kostenlos auf einen anderen Termin verschoben.",
    "Bei Absage 0 bis 13 Tage vorher bleibt die Anzahlung beim Veranstalter, oder die Buchung wird gegen 40 € auf einen anderen Termin verschoben.",
    "Bei vorzeitiger Abreise gibt es keine Erstattung.",
    "Bitte komm am ersten Tag im Check-in-Fenster von 13:45 bis 15:15 Uhr an und plane, bis zum Ende zu bleiben, denn der Abschluss gehört zum Retreat."
  ],
  "anbieter": {
    "name": "Cave of the Heart Retreats",
    "ueber": "Die meisten Retreats leitet Ricardo Marticorena, viele davon zusammen mit Juliana. Ricardo hat Cave of the Heart Retreats 2022 gegründet.",
    "eigenesAngebot": false,
    "web": "caveoftheheartretreats.com"
  },
  "hinweis": "Preis pro Person im Zimmer für zwei oder drei Personen mit Gemeinschaftsbädern. Gruppe bis zu 20 Personen.",
  "essen": "Vegan mit vegetarischen Optionen, vor Ort gekocht.",
  "unterkunft": "Karuna Retreat Center in der Serra de Monchique: Zimmer für zwei oder drei Personen mit Gemeinschaftsbädern.",
  "leitung": [
    {
      "name": "Ricardo Marticorena",
      "rolle": "Gründer von Cave of the Heart Retreats, leitet die meisten Retreats",
      "bio": "Ricardo Marticorena hat Cave of the Heart Retreats 2022 gegründet. Die meisten Retreats leitet er, viele davon zusammen mit Juliana.",
      "sprachen": [
        "Englisch"
      ]
    }
  ]
});

alleReisen.push({
  "slug": "cave-of-the-heart-karuna-10-days-silence",
  "titel": "Zehn Tage Schweigen im Karuna Retreat Center, Monchique",
  "kurz": "Zwei Termine im Jahr 2027: ein Zehn-Tage-Schweige-Retreat mit der ganzen Abfolge der Lehren.",
  "arten": [
    "Meditation & Stille",
    "Yoga-Retreat"
  ],
  "buchung": {
    "modus": "anfrage"
  },
  "ziel": "Portugal",
  "region": "Algarve, Serra de Monchique",
  "dauerTage": 12,
  "gruppeMax": 33,
  "sprachen": [
    "Englisch"
  ],
  "bilder": [
    "partner/cave-of-the-heart-karuna-10-days-silence-3-228136695702",
    "partner/cave-of-the-heart-karuna-10-days-silence-1-2ad0e7f0958c",
    "partner/cave-of-the-heart-karuna-10-days-silence-2-8a25e827b71d",
    "partner/cave-of-the-heart-karuna-10-days-silence-4-26db5d3f47cd",
    "partner/cave-of-the-heart-karuna-10-days-silence-5-0f7e8c420c03"
  ],
  "beschreibung": [
    "Elf Nächte im Karuna Retreat Center in der Serra de Monchique an der westlichen Algarve, mit zehn vollen Tagen im Schweigen – genug Zeit für die ganze Abfolge der Lehren. Die Fünf-Tage-Gruppe beginnt am selben Tag und teilt sich das Haus.",
    "Im Mittelpunkt der Retreats steht die Hridaya-Meditation: Die Aufmerksamkeit richtet sich auf das Spirituelle Herz; Hridaya ist das Sanskrit-Wort für Herz. Die Lehren stammen zunächst aus der yogischen Tradition und von der Frage „Wer bin ich?“, wie Sri Ramana Maharshi sie gestellt hat, mit Fäden aus Advaita Vedanta und Kashmir-Shaivismus.",
    "Das Edle Schweigen gilt vom Morgen nach der Anreise bis zum Abschlusskreis: Niemand spricht, der Blickkontakt wird beiseitegelassen und die Handys bleiben aus. Du kannst den Lehrenden jederzeit eine Notiz schreiben.",
    "Wer zum ersten Mal dabei ist, sitzt neben langjährig Meditierenden, und du brauchst keine Vorerfahrung. Wenn du vor dem Ende abreisen müsstest, wähle besser einen anderen Termin, denn der Abschluss gehört zum Retreat."
  ],
  "verlauf": [
    {
      "tag": "Jeder volle Tag",
      "titel": "Meditation, Yoga und Vortrag",
      "text": "Vier Meditationen in der Halle, immer gemeinsam als eine Gruppe: vor dem Frühstück, spät am Vormittag, eine lange am Nachmittag und am Abend. Dazwischen gibt es eine Hridaya-Hatha-Yoga-Stunde und einen Vortrag, und nach dem Abendessen eine Runde, in der schriftlich eingereichte Fragen ohne Namen beantwortet werden. Lange Pausen bleiben für Ruhe und Spaziergänge im Freien."
    },
    {
      "tag": "Anreisetag",
      "titel": "Ankommen",
      "text": "Check-in zwischen 13:45 und 15:15 Uhr, um 16 Uhr die Orientierung. Das Edle Schweigen beginnt am nächsten Morgen."
    },
    {
      "tag": "Abschluss",
      "titel": "Abschlusskreis",
      "text": "Das Schweigen wird am letzten Abend mit einer Dankbarkeitsmeditation und einem Austauschkreis beendet. Im Mai wird am letzten Tag ein Mittagessen angeboten; im Oktober reisen alle nach dem Frühstück ab, ohne Mittagessen."
    }
  ],
  "inklusive": [
    "Unterkunft im Zimmer für zwei oder drei Personen, mit Gemeinschaftsbädern",
    "Vegane Mahlzeiten mit vegetarischen Optionen, vor Ort gekocht",
    "Hridaya-Meditationen, Hatha-Yoga-Stunden, Vorträge und die abendliche Fragenrunde"
  ],
  "exklusive": [
    "An- und Abreise zum Veranstaltungsort"
  ],
  "termine": [
    {
      "von": "2027-05-05",
      "bis": "2027-05-16",
      "preisDZ": 968
    },
    {
      "von": "2027-10-04",
      "bis": "2027-10-15",
      "preisDZ": 968
    }
  ],
  "bedingungen": [
    "Anmeldung und Bezahlung laufen direkt mit dem Veranstalter; den Rest zahlst du bei der Anreise in bar, in Euro.",
    "Bei Absage 28 Tage oder mehr vor Beginn werden 8 € einbehalten, der Rest der Anzahlung wird erstattet.",
    "Bei Absage 14 bis 27 Tage vorher werden 60 € einbehalten und der Rest erstattet, oder die Buchung wird kostenlos auf einen anderen Termin verschoben.",
    "Bei Absage 0 bis 13 Tage vorher bleibt die Anzahlung beim Veranstalter, oder die Buchung wird gegen 40 € auf einen anderen Termin verschoben.",
    "Bei vorzeitiger Abreise gibt es keine Erstattung.",
    "Bitte komm am ersten Tag im Check-in-Fenster von 13:45 bis 15:15 Uhr an und plane, bis zum Ende zu bleiben, denn der Abschluss gehört zum Retreat."
  ],
  "anbieter": {
    "name": "Cave of the Heart Retreats",
    "ueber": "Die meisten Retreats leitet Ricardo Marticorena, viele davon zusammen mit Juliana. Ricardo hat Cave of the Heart Retreats 2022 gegründet.",
    "eigenesAngebot": false,
    "web": "caveoftheheartretreats.com"
  },
  "hinweis": "Preis pro Person im Zimmer für zwei oder drei Personen mit Gemeinschaftsbädern. Gruppe bis zu 33 Personen, zusammen mit der Fünf-Tage-Gruppe, die am selben Tag beginnt.",
  "essen": "Vegan mit vegetarischen Optionen, vor Ort gekocht.",
  "unterkunft": "Karuna Retreat Center in der Serra de Monchique: Zimmer für zwei oder drei Personen mit Gemeinschaftsbädern.",
  "leitung": [
    {
      "name": "Ricardo Marticorena",
      "rolle": "Gründer von Cave of the Heart Retreats, leitet die meisten Retreats",
      "bio": "Ricardo Marticorena hat Cave of the Heart Retreats 2022 gegründet. Die meisten Retreats leitet er, viele davon zusammen mit Juliana.",
      "sprachen": [
        "Englisch"
      ]
    }
  ]
});

alleReisen.push({
  "slug": "cave-of-the-heart-retiro-do-bosque-january",
  "titel": "Fünf Tage Schweigen im Retiro do Bosque, Minde, im Januar",
  "kurz": "4.–10. Januar 2027: ein Schweige-Retreat in einem beheizten Haus mit Kamin.",
  "arten": [
    "Meditation & Stille",
    "Yoga-Retreat"
  ],
  "ziel": "Portugal",
  "region": "Zentralportugal, Minde",
  "dauerTage": 7,
  "gruppeMax": 18,
  "mehrbettAnfrage": true,
  "sprachen": [
    "Englisch"
  ],
  "bilder": [
    "partner/cave-of-the-heart-retiro-do-bosque-january-1-6e9344099bb3",
    "partner/cave-of-the-heart-retiro-do-bosque-january-2-6657599b58b5",
    "partner/cave-of-the-heart-retiro-do-bosque-january-3-5ccf57b004d3",
    "partner/cave-of-the-heart-retiro-do-bosque-january-4-3400210b1edd",
    "partner/cave-of-the-heart-retiro-do-bosque-january-5-b63e148edb0b"
  ],
  "beschreibung": [
    "Sechs Nächte im Retiro do Bosque, einem Retreathaus bei Minde in Zentralportugal, nicht weit von Fátima, mit fünf vollen Tagen im Schweigen. Das Haus ist beheizt und hat einen Kamin, was zum Winter passt.",
    "Im Mittelpunkt der Retreats steht die Hridaya-Meditation: Die Aufmerksamkeit richtet sich auf das Spirituelle Herz; Hridaya ist das Sanskrit-Wort für Herz. Die Lehren stammen zunächst aus der yogischen Tradition und von der Frage „Wer bin ich?“, wie Sri Ramana Maharshi sie gestellt hat, mit Fäden aus Advaita Vedanta und Kashmir-Shaivismus.",
    "Das Edle Schweigen gilt vom Morgen nach der Anreise bis zum Abschlusskreis: Niemand spricht, der Blickkontakt wird beiseitegelassen und die Handys bleiben aus. Du kannst den Lehrenden jederzeit eine Notiz schreiben.",
    "Wer zum ersten Mal dabei ist, sitzt neben langjährig Meditierenden, und du brauchst keine Vorerfahrung. Wenn du vor dem Ende abreisen müsstest, wähle besser einen anderen Termin, denn der Abschluss gehört zum Retreat."
  ],
  "verlauf": [
    {
      "tag": "Jeder volle Tag",
      "titel": "Meditation, Yoga und Vortrag",
      "text": "Vier Meditationen in der Halle, immer gemeinsam als eine Gruppe: vor dem Frühstück, spät am Vormittag, eine lange am Nachmittag und am Abend. Dazwischen gibt es eine Hridaya-Hatha-Yoga-Stunde und einen Vortrag, und nach dem Abendessen eine Runde, in der schriftlich eingereichte Fragen ohne Namen beantwortet werden. Lange Pausen bleiben für Ruhe und Spaziergänge im Freien."
    },
    {
      "tag": "Anreisetag",
      "titel": "Ankommen",
      "text": "Check-in zwischen 13:45 und 15:15 Uhr, um 16 Uhr die Orientierung. Das Edle Schweigen beginnt am nächsten Morgen."
    },
    {
      "tag": "Abschluss",
      "titel": "Abschlusskreis",
      "text": "Das Schweigen wird am letzten Abend, Samstag, 9. Januar, mit einer Dankbarkeitsmeditation und einem Austauschkreis beendet; am Sonntag, 10. Januar, reisen alle nach dem Frühstück ab, ohne Mittagessen."
    }
  ],
  "inklusive": [
    "Unterkunft im Doppelzimmer (oder im Zimmer für drei bis fünf Personen), jedes Zimmer mit eigenem Bad",
    "Vegane Mahlzeiten mit vegetarischen Optionen, vor Ort gekocht",
    "Hridaya-Meditationen, Hatha-Yoga-Stunden, Vorträge und die abendliche Fragenrunde"
  ],
  "exklusive": [
    "An- und Abreise zum Veranstaltungsort"
  ],
  "termine": [
    {
      "von": "2027-01-04",
      "bis": "2027-01-10",
      "preisDZ": 675
    }
  ],
  "bedingungen": [
    "Eine Anzahlung von 12 % zahlst du online über Retreatwelt; den Rest zahlst du bei der Anreise in bar, in Euro, an den Veranstalter.",
    "Bei Absage 28 Tage oder mehr vor Beginn werden 8 € einbehalten, der Rest der Anzahlung wird erstattet.",
    "Bei Absage 14 bis 27 Tage vorher werden 60 € einbehalten und der Rest erstattet, oder die Buchung wird kostenlos auf einen anderen Termin verschoben.",
    "Bei Absage 0 bis 13 Tage vorher bleibt die Anzahlung beim Veranstalter, oder die Buchung wird gegen 40 € auf einen anderen Termin verschoben.",
    "Bei vorzeitiger Abreise gibt es keine Erstattung.",
    "Bitte komm am ersten Tag im Check-in-Fenster von 13:45 bis 15:15 Uhr an und plane, bis zum Ende zu bleiben, denn der Abschluss gehört zum Retreat."
  ],
  "anbieter": {
    "name": "Cave of the Heart Retreats",
    "ueber": "Die meisten Retreats leitet Ricardo Marticorena, viele davon zusammen mit Juliana. Ricardo hat Cave of the Heart Retreats 2022 gegründet.",
    "eigenesAngebot": false,
    "web": "caveoftheheartretreats.com"
  },
  "hinweis": "Preis pro Person im Doppelzimmer; ein Bett im Zimmer für drei bis fünf Personen kostet 555 € und wird als Anfrage gebucht. Jedes Zimmer hat ein eigenes Bad. Gruppe bis zu 18 Personen. Der Flughafen Lissabon ist gut eine Stunde Autofahrt entfernt. Freie Plätze gibt es noch in Doppelzimmern und in Zimmern für drei bis fünf Personen.",
  "essen": "Vegan mit vegetarischen Optionen, vor Ort gekocht.",
  "unterkunft": "Retiro do Bosque bei Minde: Doppelzimmer oder Zimmer für drei bis fünf Personen, jedes mit eigenem Bad. Das Haus ist beheizt und hat einen Kamin.",
  "leitung": [
    {
      "name": "Ricardo Marticorena",
      "rolle": "Gründer von Cave of the Heart Retreats, leitet die meisten Retreats",
      "bio": "Ricardo Marticorena hat Cave of the Heart Retreats 2022 gegründet. Die meisten Retreats leitet er, viele davon zusammen mit Juliana.",
      "sprachen": [
        "Englisch"
      ]
    }
  ]
});

alleReisen.push({
  "slug": "cave-of-the-heart-retiro-do-bosque-june",
  "titel": "Drei Tage Schweigen im Retiro do Bosque, Minde, im Juni",
  "kurz": "16.–20. Juni 2027: ein kurzes Schweige-Retreat mit Wald rund ums Haus.",
  "arten": [
    "Meditation & Stille",
    "Yoga-Retreat"
  ],
  "ziel": "Portugal",
  "region": "Zentralportugal, Minde",
  "dauerTage": 5,
  "gruppeMax": 18,
  "mehrbettAnfrage": true,
  "sprachen": [
    "Englisch"
  ],
  "bilder": [
    "partner/cave-of-the-heart-retiro-do-bosque-june-3-5ccf57b004d3",
    "partner/cave-of-the-heart-retiro-do-bosque-june-1-6e9344099bb3",
    "partner/cave-of-the-heart-retiro-do-bosque-june-2-6657599b58b5",
    "partner/cave-of-the-heart-retiro-do-bosque-june-4-3400210b1edd",
    "partner/cave-of-the-heart-retiro-do-bosque-june-5-b63e148edb0b"
  ],
  "beschreibung": [
    "Vier Nächte im Retiro do Bosque bei Minde in Zentralportugal, mit drei vollen Tagen im Schweigen und Wald rund um das Haus für die Pausen.",
    "Im Mittelpunkt der Retreats steht die Hridaya-Meditation: Die Aufmerksamkeit richtet sich auf das Spirituelle Herz; Hridaya ist das Sanskrit-Wort für Herz. Die Lehren stammen zunächst aus der yogischen Tradition und von der Frage „Wer bin ich?“, wie Sri Ramana Maharshi sie gestellt hat, mit Fäden aus Advaita Vedanta und Kashmir-Shaivismus.",
    "Das Edle Schweigen gilt vom Morgen nach der Anreise bis zum Abschlusskreis: Niemand spricht, der Blickkontakt wird beiseitegelassen und die Handys bleiben aus. Du kannst den Lehrenden jederzeit eine Notiz schreiben.",
    "Wer zum ersten Mal dabei ist, sitzt neben langjährig Meditierenden, und du brauchst keine Vorerfahrung. Wenn du vor dem Ende abreisen müsstest, wähle besser einen anderen Termin, denn der Abschluss gehört zum Retreat."
  ],
  "verlauf": [
    {
      "tag": "Jeder volle Tag",
      "titel": "Meditation, Yoga und Vortrag",
      "text": "Vier Meditationen in der Halle, immer gemeinsam als eine Gruppe: vor dem Frühstück, spät am Vormittag, eine lange am Nachmittag und am Abend. Dazwischen gibt es eine Hridaya-Hatha-Yoga-Stunde und einen Vortrag, und nach dem Abendessen eine Runde, in der schriftlich eingereichte Fragen ohne Namen beantwortet werden. Lange Pausen bleiben für Ruhe und Spaziergänge im Freien."
    },
    {
      "tag": "Anreisetag",
      "titel": "Ankommen",
      "text": "Check-in zwischen 13:45 und 15:15 Uhr, um 16 Uhr die Orientierung. Das Edle Schweigen beginnt am nächsten Morgen."
    },
    {
      "tag": "Abschluss",
      "titel": "Abschlusskreis",
      "text": "Am letzten Morgen, Sonntag, 20. Juni, wird das Schweigen nach dem Frühstück mit einer Dankbarkeitsmeditation und einem Austauschkreis beendet; das Programm endet gegen 11:30 Uhr, ohne Mittagessen."
    }
  ],
  "inklusive": [
    "Unterkunft im Doppelzimmer (oder im Zimmer für drei bis fünf Personen), jedes Zimmer mit eigenem Bad",
    "Vegane Mahlzeiten mit vegetarischen Optionen, vor Ort gekocht",
    "Hridaya-Meditationen, Hatha-Yoga-Stunden, Vorträge und die abendliche Fragenrunde"
  ],
  "exklusive": [
    "An- und Abreise zum Veranstaltungsort"
  ],
  "termine": [
    {
      "von": "2027-06-16",
      "bis": "2027-06-20",
      "preisDZ": 584
    }
  ],
  "bedingungen": [
    "Eine Anzahlung von 12 % zahlst du online über Retreatwelt; den Rest zahlst du bei der Anreise in bar, in Euro, an den Veranstalter.",
    "Bei Absage 28 Tage oder mehr vor Beginn werden 8 € einbehalten, der Rest der Anzahlung wird erstattet.",
    "Bei Absage 14 bis 27 Tage vorher werden 60 € einbehalten und der Rest erstattet, oder die Buchung wird kostenlos auf einen anderen Termin verschoben.",
    "Bei Absage 0 bis 13 Tage vorher bleibt die Anzahlung beim Veranstalter, oder die Buchung wird gegen 40 € auf einen anderen Termin verschoben.",
    "Bei vorzeitiger Abreise gibt es keine Erstattung.",
    "Bitte komm am ersten Tag im Check-in-Fenster von 13:45 bis 15:15 Uhr an und plane, bis zum Ende zu bleiben, denn der Abschluss gehört zum Retreat."
  ],
  "anbieter": {
    "name": "Cave of the Heart Retreats",
    "ueber": "Die meisten Retreats leitet Ricardo Marticorena, viele davon zusammen mit Juliana. Ricardo hat Cave of the Heart Retreats 2022 gegründet.",
    "eigenesAngebot": false,
    "web": "caveoftheheartretreats.com"
  },
  "hinweis": "Preis pro Person im Doppelzimmer; ein Bett im Zimmer für drei bis fünf Personen kostet 488 € und wird als Anfrage gebucht. Jedes Zimmer hat ein eigenes Bad. Gruppe bis zu 18 Personen. Der Flughafen Lissabon ist gut eine Stunde Autofahrt entfernt.",
  "essen": "Vegan mit vegetarischen Optionen, vor Ort gekocht.",
  "unterkunft": "Retiro do Bosque bei Minde: Doppelzimmer oder Zimmer für drei bis fünf Personen, jedes mit eigenem Bad. Wald rund um das Haus.",
  "leitung": [
    {
      "name": "Ricardo Marticorena",
      "rolle": "Gründer von Cave of the Heart Retreats, leitet die meisten Retreats",
      "bio": "Ricardo Marticorena hat Cave of the Heart Retreats 2022 gegründet. Die meisten Retreats leitet er, viele davon zusammen mit Juliana.",
      "sprachen": [
        "Englisch"
      ]
    }
  ]
});

// Live 20.12.2026 (Stephan: „Live with the 2 photos“): Yogitrip Tarifa, Zusage Marion Bachinger uid 173, nur Anfrage (so im Anschreiben 14.12. zugesagt), 2 Fotos von yogitrip.com.
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "yogitrip-tarifa-yoga-wandern",
  "titel": "Yoga & Wandern in Tarifa – zwischen Atlantik und Mittelmeer",
  "kurz": "Eine Woche Yoga, Qigong und Atempraxis an der Südspitze Europas, mit vier Wanderungen über Strände, Dünen und Hügel mit Blick nach Afrika.",
  "arten": [
    "Yoga-Retreat",
    "Meditation & Stille"
  ],
  "ziel": "Spanien",
  "region": "Andalusien, Costa de la Luz",
  "dauerTage": 8,
  "sprachen": [
    "Deutsch"
  ],
  "bilder": [
    "partner/yogitrip-tarifa-yoga-wandern-1-ba73bd81c05b",
    "partner/yogitrip-tarifa-yoga-wandern-2-32024bc19392"
  ],
  "beschreibung": [
    "Tarifa ist der südlichste Punkt des europäischen Festlands: Von hier blickst du über die Straße von Gibraltar nach Afrika. Du wohnst im Cortijo las Piñas, einer Apart-Hotelanlage im Landhausstil im Naturpark del Estrecho, mit Palmengarten und Pool – der Strand von Valdevaqueros mit seinen großen Dünen liegt 800 m entfernt.",
    "Die Tage beginnen mit Yoga, Qigong oder Atempraxis und Meditation, am Abend folgt oft Yoga bei Sonnenuntergang. Vier mehrstündige Wanderungen führen dich über einsame Buchten, durch Pinienwälder und in die Hügel bei La Peña, einmal mit einer Naturmeditation unterwegs. Marion Bachinger bringt zudem ihren selbst entwickelten Yogawalk® am Strand ein.",
    "Dazwischen bleibt Zeit für Strand, Pool und einen Bummel durch die Altstadt von Tarifa."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Ankommen",
      "text": "Anreise über Málaga, Kennenlernen und Programmbesprechung."
    },
    {
      "tag": "Tag 2",
      "titel": "Buchten und Wälder",
      "text": "Morgenyoga, Strandwanderung über Buchten und durch Wälder, Yoga bei Sonnenuntergang."
    },
    {
      "tag": "Tag 3",
      "titel": "Hügel von La Peña",
      "text": "Qigong und Meditation bei Sonnenaufgang, Wanderung in den Hügeln von La Peña mit Naturmeditation, Flow am Abend."
    },
    {
      "tag": "Tag 4",
      "titel": "Tarifa",
      "text": "Yoga am Morgen, freier Ausflug nach Tarifa, Qigong vor dem Abendessen."
    },
    {
      "tag": "Tag 5",
      "titel": "Dünen und Pinien",
      "text": "Yoga zum Sonnenaufgang, etwa dreistündige Wanderung durch Dünen und Pinienwälder mit Blick auf die Meerenge."
    },
    {
      "tag": "Tag 6",
      "titel": "Yogawalk®",
      "text": "Morgenmeditation und Atempraxis, Yogawalk® am Strand, Yoga zum Sonnenuntergang."
    },
    {
      "tag": "Tag 7",
      "titel": "Valdevaqueros",
      "text": "Shaolin-Praxis am Morgen, Wanderung zur Düne von Valdevaqueros."
    },
    {
      "tag": "Tag 8",
      "titel": "Abreise",
      "text": "Frühstück und Abreise."
    }
  ],
  "inklusive": [
    "7 Übernachtungen im Cortijo las Piñas im Doppelzimmer",
    "Frühstücksbuffet",
    "Yoga, Qigong, Atempraxis und Meditationen laut Programm",
    "Geführte Wanderungen"
  ],
  "exklusive": [
    "Flug und Transfer ab/bis Málaga (Sammeltransfer auf Anfrage)",
    "Mittag- und Abendessen",
    "Einzelzimmerzuschlag 250 €"
  ],
  "termine": [
    {
      "von": "2027-11-14",
      "bis": "2027-11-21",
      "preisDZ": 1790,
      "preisEZ": 2040
    },
    {
      "von": "2027-12-26",
      "bis": "2028-01-01",
      "preisDZ": 1990,
      "preisEZ": 2240,
      "dauerTage": 7
    }
  ],
  "bedingungen": [
    "Storno: 50 % bis 12 Wochen vor Beginn, 80 % von 12 bis 8 Wochen, 100 % ab 8 Wochen vor Beginn; 50 € Bearbeitungsgebühr.",
    "Mindestteilnehmerzahl 8 Personen; Absage durch den Veranstalter bis 10 Tage vor Beginn möglich.",
    "Vertragspartner ist die TigerTrip Sarl, Agadir. Buchung und Zahlung laufen direkt über Yogitrip."
  ],
  "anbieter": {
    "name": "Yogitrip",
    "ueber": "Yogitrip ist ein österreichisch geführter Anbieter von Yogareisen mit über 15 Jahren Erfahrung, vor allem in Marokko (Sahara, Marrakesch, Atlantikküste) und in Tarifa. Organisatorin Marion Bachinger spricht Deutsch, Englisch und Französisch und hat die Walkiness®-Methode mit Yogawalk® entwickelt.",
    "eigenesAngebot": false,
    "web": "yogitrip.com"
  },
  "hinweis": "Preis pro Person im Doppelzimmer mit Frühstücksbuffet; Einzelzimmer 250 € Zuschlag. Mittag- und Abendessen sowie die Anreise sind nicht enthalten.",
  "essen": "Frühstücksbuffet inklusive; Mittag- und Abendessen nicht im Preis.",
  "unterkunft": "Cortijo las Piñas, Apart-Hotelanlage im Landhausstil im Naturpark del Estrecho mit Palmengarten und Pool, 800 m vom Strand von Valdevaqueros. Doppel- oder Einzelzimmer."
});

// Live 22.12.2026 (Stephan: „trotzdem freischalten“): Yoga Academy Winterthur, Freigabe Jasmin Clamor uid 222, nur Anfrage. CHF 1.750 zum EZB-Kurs 21.12.2026 (1 € = 0,9277 CHF), auf 10 € gerundet.
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "yoga-academy-winterthur-sri-lanka",
  "titel": "Tibetan Yoga, Meditation und Ayurveda-Küche im Soul House, Sri Lanka",
  "kurz": "Eine Woche an der Südküste Sri Lankas mit täglicher Yoga- und Meditationspraxis aus der tibetischen Tradition, ayurvedischer Küche und Kum-Nye-Massagen – das Haus gehört der Gruppe allein.",
  "arten": [
    "Yoga-Retreat",
    "Meditation & Stille",
    "Ayurveda"
  ],
  "ziel": "Sri Lanka",
  "region": "Südküste",
  "dauerTage": 8,
  "gruppeMax": 14,
  "sprachen": [
    "Deutsch"
  ],
  "bilder": [
    "partner/yoga-academy-winterthur-sri-lanka-1-484873d9ba49",
    "partner/yoga-academy-winterthur-sri-lanka-2-2db5a4c2e322",
    "partner/yoga-academy-winterthur-sri-lanka-3-62003bae81f5",
    "partner/yoga-academy-winterthur-sri-lanka-4-6b07c2e7166f",
    "partner/yoga-academy-winterthur-sri-lanka-5-a4c35c290f4f"
  ],
  "beschreibung": [
    "Im Februar zieht die Yoga Academy Winterthur für eine Woche ins Soul House in Sri Lanka, das in dieser Zeit exklusiv der Gruppe gehört. Morgens übst du Tibetan Yoga oder Hatha Yoga, am späten Nachmittag folgen ruhige, regenerierende Sequenzen, und jeder Abend endet mit einer Meditation – von der 5-Stufen-Atem-Meditation bis zur stillen Meditation.",
    "Dazwischen bleibt Zeit für Kum-Nye-Massagen mit warmem Kräuteröl, das Meer und ayurvedisch gekochte Mahlzeiten. Ausflüge führen in den Udawalawe-Nationalpark, zu Teeplantagen oder nach Galle Fort, zu einem Kochkurs und einem Batik-Workshop. Geleitet wird die Woche von Jasmin Clamor, Gründerin der Yoga Academy und Lehrerin für Lu Jong und Shiné-Meditation.",
    "Und falls du danach noch nicht abreisen möchtest: Eine individuelle Verlängerung ist jederzeit möglich. Die Yoga Academy bietet danach eine Rundreise an und berät dich gern."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Ankommen",
      "text": "Anreise ins Soul House, Restorative Yoga und Atem-Meditation am Abend."
    },
    {
      "tag": "Tag 2–3",
      "titel": "Yoga und Safari",
      "text": "Tibetan Yoga, Kum-Nye-Massage oder Strand; Safari im Udawalawe-Nationalpark."
    },
    {
      "tag": "Tag 4–6",
      "titel": "Üben und entdecken",
      "text": "Hatha-, Tibetan- und Faszien-Yoga, Ausflug zur Teeplantage oder nach Galle Fort, Kochkurs, Batik-Workshop und Soundbath."
    },
    {
      "tag": "Tag 7–8",
      "titel": "Ausklang",
      "text": "Yoga, freie Zeit und Ecstatic Dance am letzten Abend; Abreise oder individuelle Verlängerung."
    }
  ],
  "inklusive": [
    "7 Nächte im Soul House (Doppelzimmer mit zwei Einzelbetten)",
    "2 Mahlzeiten pro Tag, ayurvedisch zubereitet",
    "Tägliche Yoga- und Meditationseinheiten, Atemübungen",
    "Öl-Massage",
    "Ecstatic-Dance-Ausflug inkl. Transport und Abendessen im Restaurant"
  ],
  "exklusive": [
    "Flug nach Colombo (gemeinsamer Flug ab Zürich auf Wunsch buchbar)",
    "Transfer (etwa 40 € pro Strecke, Organisation auf Wunsch möglich)",
    "Ausflüge"
  ],
  "termine": [
    {
      "von": "2027-02-06",
      "bis": "2027-02-13",
      "preisDZ": 1890
    }
  ],
  "bedingungen": [
    "Nach der Anmeldung erhältst du eine Rechnung über die volle Pauschale (CHF 1.750) – gezahlt wird direkt an die Yoga Academy Winterthur",
    "Nach Zahlung der Rechnung ist eine Stornierung nicht mehr möglich; eine eigene Reiserücktrittsversicherung ist sinnvoll",
    "Die Yoga Academy Winterthur versteht sich nicht als Reiseveranstalter; eine Absicherung der Kundengelder besteht nach ihren Angaben nicht"
  ],
  "anbieter": {
    "name": "Yoga Academy Winterthur",
    "ueber": "Die Yoga Academy Winterthur ist eine Schule für Yoga und Meditation im Lokwerk-Areal mit einem Schwerpunkt auf der tibetischen Tradition, etwa Lu Jong, Tsa Lung und den Fünf-Elemente-Praktiken. Gegründet von Jasmin Clamor, bietet sie neben Kursen auch eine 300-Stunden-Ausbildung für Yoga und Meditation an.",
    "eigenesAngebot": false,
    "web": "yoga-academy-winterthur.ch"
  },
  "hinweis": "Der Preis gilt pro Person im Doppelzimmer und wird in Schweizer Franken berechnet: CHF 1.750. Der Euro-Betrag ist gerundet und kann mit dem Wechselkurs schwanken. Stand 22.12.2026 sind noch 2 Plätze frei.",
  "essen": "2 Mahlzeiten pro Tag, ayurvedisch zubereitet",
  "unterkunft": "Soul House an der Südküste, exklusiv für die Gruppe. Doppelzimmer mit zwei Einzelbetten, keine Einzelzimmer; je nach Anmeldungen können sich auch drei Personen ein Dreierzimmer teilen."
});

// Live 23.12.2026 (Stephan: „Publish and send“): Linden Institut, Freigabe Sarah Daum uid 227, nur Anfrage, 12 % nach Buchung per Rechnung.
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "linden-institut-retreat-schwarzwald",
  "titel": "Innehalten im Wandel – Natur-Retreat im Hochschwarzwald",
  "kurz": "Ein Winterwochenende auf einem abgelegenen Hof im Jostal: Solozeiten und Schwellengänge in der Natur, Council im Kreis und Arbeit mit den Qualitäten der Jahreszeiten.",
  "arten": [
    "Natur & Schamanismus"
  ],
  "ziel": "Deutschland",
  "region": "Hochschwarzwald, Jostal",
  "dauerTage": 3,
  "gruppeMax": 7,
  "sprachen": [
    "Deutsch"
  ],
  "ohneUnterkunft": true,
  "bilder": [
    "partner/linden-institut-retreat-schwarzwald-1-de53c57b9e31",
    "partner/linden-institut-retreat-schwarzwald-2-d2bf0f4d0be1",
    "partner/linden-institut-retreat-schwarzwald-3-019a6b89d0fe",
    "partner/linden-institut-retreat-schwarzwald-4-1cd2ea4aaf1d"
  ],
  "beschreibung": [
    "Dieses Wochenende ist für Menschen gedacht, die Verantwortung tragen – in Organisationen, in Bildung und Kultur oder einfach für das, was ihnen wichtig ist. Während der Winter zu Ende geht, haltet ihr gemeinsam inne und lauscht darauf, was als Nächstes kommen will.",
    "Du verbringst Solozeiten in der Natur des Hochschwarzwalds, gehst rituelle Spaziergänge mit inneren Fragen, sitzt im Council – ehrliches Sprechen und Zuhören im Kreis – und arbeitest mit der Qualität des Frühlings als Zeit des Neubeginns. Die Gruppe ist klein und geschützt.",
    "Ihr wohnt im Fallerhüsle im Jostal, einem einfachen Hof mit Quellwasser, Wald, Wiesen und Kachelofen in der Stube. Es leiten Sarah Daum, Ökologin und naturverbundene Prozessbegleiterin, und Adrian Wagner, der Wandelprozesse zwischen Politik, Wirtschaft und Zivilgesellschaft begleitet."
  ],
  "verlauf": [
    {
      "tag": "Freitag",
      "titel": "Ankommen",
      "text": "Beginn um 17 Uhr: Ankommen auf dem Hof, erster Kreis."
    },
    {
      "tag": "Samstag",
      "titel": "Solozeit und Council",
      "text": "Solozeiten und Schwellengänge in der Natur, Council und Social Witnessing."
    },
    {
      "tag": "Sonntag",
      "titel": "Abschluss",
      "text": "Abschluss und Ausblick, Ende um 14 Uhr."
    }
  ],
  "inklusive": [
    "Begleitung durch Sarah Daum und Adrian Wagner",
    "Naturrituale, Solozeiten und Council"
  ],
  "exklusive": [
    "Übernachtung (65 € im Matratzenlager oder im Gasthof nach Preis)",
    "Bioregionale Vollverpflegung (ca. 100 €)",
    "Anreise"
  ],
  "termine": [
    {
      "von": "2027-02-19",
      "bis": "2027-02-21",
      "preisDZ": 350
    }
  ],
  "bedingungen": [
    "Buchung und Bezahlung direkt beim Linden Institut",
    "Rücktritt bis 15 Tage vor Beginn: Erstattung abzüglich 100 € Anmeldegebühr; danach voller Preis",
    "Rücktritt schriftlich"
  ],
  "anbieter": {
    "name": "Linden Institut für Naturverbindung",
    "ueber": "Das Linden Institut von Sarah Daum in Freiburg verbindet Naturverbindung in der Tradition der School of Lost Borders mit Permakultur und Earth Care Leadership. Es bietet Retreats, Jahresgruppen, Prozessbegleitung sowie Permakultur-Kurse im Schwarzwald und in der Schweiz an.",
    "eigenesAngebot": false,
    "web": "linden-institut.org"
  },
  "hinweis": "Der Preis ist die Teilnahmegebühr. Dazu kommen 65 € für die Übernachtung im Matratzenlager (oder ein Gasthof nach Preis) und ca. 100 € für die bioregionale Vollverpflegung.",
  "essen": "Bioregionale Vollverpflegung (ca. 100 €, nicht im Preis)",
  "unterkunft": "Fallerhüsle im Jostal: einfacher Hof mit Kachelofen, Übernachtung im Matratzenlager (65 €) oder in einem Gasthof nach Preis; nicht im Preis enthalten."
});

// Live 23.12.2026 (Stephan: „Yes, do all“): Annette's Yoga, Freigabe Annette uid 240, nur Anfrage, 12 % nach Buchung per Rechnung.
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "annettes-yoga-makarska",
  "titel": "Yogawoche am Meer in Makarska, Kroatien",
  "kurz": "Sieben Tage Yoga, Meditation und Meer in kleiner Gruppe – du wohnst in einer familiären Pension an der Makarska Riviera und wirst auf Deutsch begleitet.",
  "arten": [
    "Yoga-Retreat"
  ],
  "ziel": "Kroatien",
  "region": "Makarska Riviera, Dalmatien",
  "dauerTage": 8,
  "gruppeMax": 8,
  "sprachen": [
    "Deutsch"
  ],
  "bilder": [
    "partner/annettes-yoga-makarska-4-73c6d4bacb05",
    "partner/annettes-yoga-makarska-1-136df3a88464",
    "partner/annettes-yoga-makarska-2-a5472316b0bd",
    "partner/annettes-yoga-makarska-3-d0edc0bfb220",
    "partner/annettes-yoga-makarska-5-7fa51d0b9bbf"
  ],
  "beschreibung": [
    "Annette lebt seit 2010 in Makarska und lädt dich in eine Yogawoche ein, in der es nicht um Perfektion geht. Du übst täglich Yoga mit Meditation in einer kleinen Gruppe, die Übungen werden an verschiedene Körper und Levels angepasst. Dazu kommen Atem, Achtsamkeit und ein Blick in die Yoga-Philosophie.",
    "Du wohnst in der familiären Pension Batošić, frühstückst auf der überdachten Terrasse und gehst zu Fuß ans Meer oder in die Altstadt. Zwischen den Einheiten bleibt viel freie Zeit; eine gemeinsame Wanderung und ein kreativer Malkurs runden die Woche ab."
  ],
  "verlauf": [
    {
      "tag": "Während der Woche",
      "titel": "Yoga, Meer und freie Zeit",
      "text": "Täglich Yogaeinheiten mit Meditation, dazwischen viel freie Zeit für Meer und Altstadt. Dazu kommen ein Faszien-Workshop, eine gemeinsame Wanderung und ein kreativer Malkurs."
    }
  ],
  "inklusive": [
    "7 Übernachtungen in der Pension Batošić",
    "7 x Frühstücksbuffet",
    "Mediterranes Welcome Dinner",
    "Tägliche Yogaeinheiten mit Meditation",
    "Yoga-Philosophie, Atmung und Achtsamkeit",
    "Faszien-Workshop, Pilates, leichtes Krafttraining",
    "Gemeinsame Wanderung und kreativer Malkurs"
  ],
  "exklusive": [
    "Anreise",
    "Mittag- und Abendessen (außer Welcome Dinner)"
  ],
  "termine": [
    {
      "von": "2027-05-15",
      "bis": "2027-05-22",
      "preisDZ": 779,
      "preisEZ": 899
    }
  ],
  "bedingungen": [
    "Buchung und Bezahlung direkt bei Annette",
    "Anzahlung 50 % auf das Konto der Anbieterin; der Rest bei Ankunft in bar oder per Überweisung",
    "Die Anzahlung wird bis 90 Tage vor Retreatbeginn erstattet",
    "Keine Mindestteilnehmerzahl, höchstens 8 Gäste"
  ],
  "anbieter": {
    "name": "Annette's Yoga",
    "ueber": "Annette stammt aus Deutschland, unterrichtet seit 2006 Yoga und lebt seit 2010 in Makarska. Sie ist in Tripada Yoga (530 h) und Yoga Tune Up ausgebildet und führt mit ihrer Familie die Pension Batošić, in der die Yogawochen stattfinden.",
    "eigenesAngebot": false,
    "web": "annettesyoga.com"
  },
  "hinweis": "Nur noch 2 Plätze frei (Stand Dezember 2026).",
  "essen": "Frühstücksbuffet und ein mediterranes Welcome Dinner; Mittag- und Abendessen auf eigene Rechnung",
  "unterkunft": "Familiäre Pension Batošić in Makarska, zu Fuß ans Meer und in die Altstadt; Doppel- oder Einzelzimmer."
});

// Live 23.12.2026 (Stephan: „Do all three“): Linden Institut Herbst, Freigabe Sarah Daum 23.12. 12:49, nur Anfrage, 12 % nach Buchung per Rechnung.
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "linden-institut-herbst-dahner-felsenland",
  "titel": "Herbstzeit der Wandlung – Natur-Retreat mit Solonacht im Dahner Felsenland",
  "kurz": "Fünf Herbsttage auf dem abgelegenen Reinighof: Naturübungen, Council im Kreis und eine 24-stündige Solozeit, allein und fastend in der Landschaft.",
  "arten": [
    "Natur & Schamanismus"
  ],
  "ziel": "Deutschland",
  "region": "Dahner Felsenland, Rheinland-Pfalz",
  "dauerTage": 5,
  "gruppeMax": 8,
  "sprachen": [
    "Deutsch"
  ],
  "ohneUnterkunft": true,
  "bilder": [
    "partner/linden-institut-herbst-dahner-felsenland-1-695b50d85251",
    "partner/linden-institut-herbst-dahner-felsenland-2-c39ec896b96c"
  ],
  "beschreibung": [
    "Dieses Retreat ist für Menschen, die mitten in einem Wandel stehen – persönlich, beruflich oder gesellschaftlich. Der Herbst gibt die Richtung vor: loslassen, was nicht mehr trägt, und Raum schaffen für das, was kommen will.",
    "Kern der Tage ist ein Übergangsritual: 24 Stunden allein und fastend in der Natur, mit einer Nacht draußen. Darauf wirst du sorgfältig vorbereitet, und danach geht es darum, das Erlebte in deinen Alltag mitzunehmen. Dazu kommen Übungen aus Visionssuche und Wildnispädagogik, Rituale und Council, das ehrliche Sprechen und Zuhören im Kreis.",
    "Der Reinighof ist ein gemeinschaftlich bewirtschafteter, energieautarker Hof mit Permakultur- und Kräutergärten, Sauna, Quellteich und Lagerfeuer. Du schläfst auf dem Naturzeltplatz, im eigenen Bus oder in einem Gästewagen. Es leiten Sarah Daum, Ökologin und naturverbundene Prozessbegleiterin, und Dominik Heise, Musiker, Wildnispädagoge und Hypnosecoach."
  ],
  "verlauf": [
    {
      "tag": "Mittwoch",
      "titel": "Ankommen",
      "text": "Beginn um 16 Uhr."
    },
    {
      "tag": "Dazwischen",
      "titel": "Solozeit und Council",
      "text": "Naturübungen, Council und Rituale; 24-stündige Solozeit mit Vorbereitung und Nachbereitung."
    },
    {
      "tag": "Sonntag",
      "titel": "Abschluss",
      "text": "Ende um 15 Uhr."
    }
  ],
  "inklusive": [
    "Begleitung durch Sarah Daum und Dominik Heise",
    "Vorbereitung und Begleitung der 24-stündigen Solozeit",
    "Naturübungen, Rituale und Council"
  ],
  "exklusive": [
    "Übernachtung (3 Nächte im Zelt 24 € oder im eigenen Bus 27 €, Bauwagen nach Preis des Hofs)",
    "Biologische Vollverpflegung (ca. 90 €)",
    "Anreise"
  ],
  "termine": [
    {
      "von": "2027-10-06",
      "bis": "2027-10-10",
      "preisDZ": 550
    }
  ],
  "bedingungen": [
    "Buchung und Bezahlung direkt beim Linden Institut",
    "Rücktritt bis 30 Tage vor Beginn: Erstattung abzüglich 100 € Anmeldegebühr; danach voller Kurspreis",
    "Rücktritt schriftlich",
    "Bei Absage durch das Institut wird die volle Kursgebühr erstattet"
  ],
  "anbieter": {
    "name": "Linden Institut für Naturverbindung",
    "ueber": "Das Linden Institut von Sarah Daum in Freiburg verbindet Naturverbindung in der Tradition der School of Lost Borders mit Permakultur und Earth Care Leadership. Es bietet Retreats, Jahresgruppen, Prozessbegleitung sowie Permakultur-Kurse im Schwarzwald und in der Schweiz an.",
    "eigenesAngebot": false,
    "web": "linden-institut.org"
  },
  "hinweis": "Der Preis ist die Teilnahmegebühr. Dazu kommen die Übernachtung (3 Nächte im Zelt 24 € oder im eigenen Bus 27 €, Bauwagen nach Preis des Hofs) und ca. 90 € für die biologische Vollverpflegung.",
  "essen": "Biologische Vollverpflegung (ca. 90 €, nicht im Preis)",
  "unterkunft": "Reinighof im Dahner Felsenland: Naturzeltplatz (24 €), eigener Bus (27 €) oder Bauwagen nach Preis des Hofs, jeweils für 3 Nächte; nicht im Preis enthalten."
});

// Live 27.12.2026 (Stephan im Fragefeld bestätigt): Seraina Steinemann, Freigabe 26.12., nur Anfrage, 12 % nach Buchung per Rechnung.
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "seraina-steinemann-bali-ubud",
  "titel": "Return to You: sechs Nächte Yoga, Atem und Stille in Ubud",
  "kurz": "Kleines Retreat auf Schweizerdeutsch in einer Villa bei Ubud – mit stiller Morgenmeditation, Yoga, Pilates, Atemarbeit und Journaling.",
  "arten": [
    "Yoga-Retreat",
    "Meditation & Stille"
  ],
  "ziel": "Indonesien",
  "region": "Ubud, Bali",
  "dauerTage": 7,
  "gruppeMax": 7,
  "sprachen": [
    "Deutsch"
  ],
  "bilder": [
    "partner/seraina-steinemann-bali-ubud-1-91439b4b8442",
    "partner/seraina-steinemann-bali-ubud-2-b470413c39ed",
    "partner/seraina-steinemann-bali-ubud-3-5a4f7b609396",
    "partner/seraina-steinemann-bali-ubud-4-66bbaf759d4f",
    "partner/seraina-steinemann-bali-ubud-5-256ad74ec50b"
  ],
  "beschreibung": [
    "Seraina Steinemann nimmt dich mit in ihre „zweite Heimat“: Sechs Nächte wohnt die kleine Gruppe in einer ruhigen Villa mit Pool im Grünen, nicht weit vom Zentrum Ubuds. Jeder Morgen beginnt mit stiller Meditation, danach folgen Yoga, Pilates oder Atemarbeit und Journaling.",
    "Die Nachmittage sind frei für Pool, Lesen oder eigene Entdeckungen. Gemeinsam geht es auf einen Tagesausflug zu Wasserfällen und Reisterrassen und zu einer Klangreise in den Pyramiden von Chi. Alle Einheiten sind freiwillig – du findest deinen eigenen Rhythmus."
  ],
  "verlauf": [
    {
      "tag": "Sonntag",
      "titel": "Ankommen",
      "text": "Check-in ab 16 Uhr, Eröffnungszeremonie, Abendessen, Meditation und Reflexion."
    },
    {
      "tag": "Montag–Freitag",
      "titel": "Üben und entdecken",
      "text": "Täglich um 7:40 Uhr stille Meditation, danach Yoga, Pilates, Breathwork und Journaling; Tagesausflug zu Wasserfällen und Reisterrassen, Yin Yoga, Klangreise in den Pyramiden von Chi, am Freitag Abschlusszeremonie."
    },
    {
      "tag": "Samstag",
      "titel": "Abreise",
      "text": "Frühstück und Check-out."
    }
  ],
  "inklusive": [
    "6 Nächte in einer privaten Villa mit Pool im Grünen bei Ubud",
    "Vegetarische Halbpension: täglich Frühstück und Abendessen",
    "Tägliche stille Meditation, Yoga, Pilates, Breathwork und Journaling",
    "Tagesausflug zu Wasserfällen und Reisterrassen",
    "Klangreise in den Pyramiden von Chi",
    "Eröffnungs- und Abschlusszeremonie"
  ],
  "exklusive": [
    "Anreise und Flug",
    "Flughafentransfer (ca. CHF 30)"
  ],
  "termine": [
    {
      "von": "2027-05-02",
      "bis": "2027-05-08",
      "preisDZ": 1946,
      "preisEZ": 2162
    }
  ],
  "bedingungen": [
    "Buchung und Bezahlung direkt bei Seraina Steinemann",
    "Mindestens 3, höchstens 7 Teilnehmende",
    "Der gesamte Betrag ist bei der Buchung fällig; Ratenzahlung auf Anfrage",
    "Storno: Mit der Bezahlung ist die Buchung definitiv, erstattet werden nur noch 10 %",
    "Eine Kundengeld-Absicherung ist nach Angaben der Anbieterin vorhanden"
  ],
  "anbieter": {
    "name": "Seraina Steinemann",
    "ueber": "Seraina Steinemann ist Yoga- und Mindfulness-Coach und leitet 2027 zahlreiche Retreats im Engadin sowie auf Kreta, in Apulien und auf Menorca. Bali nennt sie ihre zweite Heimat; das Retreat in Ubud bietet sie in dieser Form nur einmal an.",
    "eigenesAngebot": false,
    "web": "serainasteinemann.com"
  },
  "hinweis": "Preise pro Person, im Doppelzimmer 1.946 € und im Einzelzimmer 2.162 €. Berechnet wird in Schweizer Franken; die Euro-Beträge sind zum EZB-Referenzkurs vom 24.12.2026 umgerechnet und können mit dem Wechselkurs schwanken. Das Retreat wird auf Schweizerdeutsch geleitet.",
  "essen": "Vegetarische Halbpension (Frühstück und Abendessen)",
  "unterkunft": "Private Villa mit Pool im Grünen bei Ubud; Doppel- oder Einzelzimmer."
});

// Live 27.12.2026 (Stephan im Fragefeld bestätigt): Raphael Mousa, Freigabe 27.12., nur Anfrage, Sicherungsschein offen.
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "raphael-mousa-tiefe-regeneration",
  "titel": "Tiefe Regeneration: Ayurveda, Yoga & Yoga Nidra in Andalusien",
  "kurz": "Sechs Tage Ruhe in den Bergen von El Chorro: Mantra, sanftes Yoga, tägliches Yoga Nidra und ayurvedische Vorträge, dazu viel freie Zeit am Pool und in der Natur.",
  "arten": [
    "Yoga-Retreat",
    "Ayurveda",
    "Meditation & Stille"
  ],
  "ziel": "Spanien",
  "region": "El Chorro, Andalusien",
  "dauerTage": 6,
  "gruppeMax": 17,
  "sprachen": [
    "Deutsch"
  ],
  "bilder": [
    "partner/raphael-mousa-tiefe-regeneration-1-66bde02f1724",
    "partner/raphael-mousa-tiefe-regeneration-2-6c346491bb16",
    "partner/raphael-mousa-tiefe-regeneration-3-99f0465d28ad",
    "partner/raphael-mousa-tiefe-regeneration-4-3348b2adc2ed",
    "partner/raphael-mousa-tiefe-regeneration-5-ea5d60ae8391"
  ],
  "beschreibung": [
    "Dieses Retreat lädt dich ein, dein ganzes System für ein paar Tage zur Ruhe kommen zu lassen. Raphael Mousa verbindet Yoga, Ayurveda und Yoga Nidra zu einem klaren Tagesrhythmus mit viel Raum zum Nachspüren.",
    "Der Tag beginnt mit Om, alten Sanskrit-Mantras und Stille, danach folgen aktivierende Körper- und Atemübungen aus dem Hatha Yoga mit langer Entspannung und rund 20 Minuten Meditation. Nach dem ayurvedischen Brunch gibt es Austausch und Vorträge, in denen du die Doshas kennenlernst und erfährst, wie Ernährung und Lebensstil zu deinem Typ passen.",
    "Am Nachmittag bleiben mindestens vier Stunden frei, für Pool, Massage, Konsultation oder Ausflüge zum Klettern, Reiten und Wandern. Ab 16:30 Uhr folgen sanftes Yoga und Yoga Nidra, abends gibt es warme vegane ayurvedische Küche und einen Abschluss mit Austausch, Kirtan und wechselnden Inhalten.",
    "Das Retreat findet auf dem weitläufigen Anwesen The Olive Branch in den Bergen von El Chorro statt, etwa 45 Minuten von Málaga entfernt und per Zug erreichbar."
  ],
  "verlauf": [
    {
      "tag": "7:30–10:00",
      "titel": "Mantra und Yoga",
      "text": "Mantra und Meditation, danach Körper-, Atem- und Entspannungsübungen und eine kurze Meditation."
    },
    {
      "tag": "10:00–12:30",
      "titel": "Brunch und Vortrag",
      "text": "Ayurvedischer Brunch, anschließend Austausch und Vortrag."
    },
    {
      "tag": "12:30–16:30",
      "titel": "Freie Zeit",
      "text": "Freizeit mit Früchten und optionalen Aktivitäten."
    },
    {
      "tag": "16:30–18:30",
      "titel": "Yoga Nidra",
      "text": "Mantra, sanftes Yoga und Yoga Nidra."
    },
    {
      "tag": "18:30–20:30",
      "titel": "Abend",
      "text": "Ayurvedisches Abendessen, danach Austausch, Kirtan und wechselnde Inhalte."
    }
  ],
  "inklusive": [
    "5 Übernachtungen im gewählten Zimmer",
    "Verpflegung: ayurvedischer Brunch und veganes Abendessen",
    "Tägliches Yoga-, Mantra- und Meditationsprogramm mit Yoga Nidra",
    "Vorträge zu Ayurveda",
    "Nutzung von Pool, Yoga-Shala und Gelände"
  ],
  "exklusive": [
    "Anreise und Transfer ab Málaga bzw. El Chorro",
    "Ayurvedische Konsultation (ca. 90 Min., 108 €)",
    "Ayurvedische Massage (54 €, 72 € oder 108 €)",
    "Optionale Ausflüge wie Klettern, Reiten, Wandern"
  ],
  "termine": [
    {
      "von": "2027-05-13",
      "bis": "2027-05-18",
      "preisDZ": 765,
      "preisEZ": 810,
      "frueh": {
        "bis": "2027-01-31",
        "preisDZ": 720,
        "preisEZ": 765
      }
    }
  ],
  "bedingungen": [
    "Buchung und Bezahlung direkt bei Raphael Mousa",
    "Mindestens 5, höchstens 17 Teilnehmende",
    "Anzahlung 25 % bei Anmeldung, Restbetrag spätestens 60 Tage vor Beginn",
    "Erstattung bei Stornierung: bis 60 Tage vorher 85 %, bis 30 Tage vorher 70 %, danach 10 %; Übertragung auf eine Ersatzperson jederzeit möglich",
    "Eine Insolvenzabsicherung (Sicherungsschein) für vorab gezahlte Beträge ist noch nicht bestätigt"
  ],
  "anbieter": {
    "name": "Raphael Mousa",
    "ueber": "Raphael ist Ayurveda- und Yogatherapeut sowie Medizinanthropologe (M.A.). Er hat rund vier Jahre in Indien verbracht, wo er Yogalehrer- und Yogatherapieausbildungen, mehrere Meditationsretreats und ein Praktikum in der Yogaklinik Arogyadham absolvierte. Heute gibt er Einzelsitzungen, Ausbildungen, Seminare und Retreats.",
    "eigenesAngebot": false,
    "web": "raphaelmousa.com"
  },
  "hinweis": "Preise pro Person. Im Mehrbettzimmer (3–5 Personen) 675 €, als Early Bird 630 €; Einzelzimmer Deluxe 900 €, als Early Bird 840 €. Der Early Bird gilt für die ersten 10 Plätze oder bis 31.01.2027, je nachdem, was zuerst eintritt.",
  "essen": "Ayurvedischer Brunch und veganes Abendessen",
  "unterkunft": "The Olive Branch in El Chorro: Mehrbett-, Doppel- oder Einzelzimmer, Pool und Yoga-Shala mit Bergblick."
});

// Testreise für den Buchungsablauf mit Buchungsgebühr – erscheint nur in Test-Builds.
alleReisen.push({
  slug: 'testreise-stille-allgaeu',
  titel: 'TESTREISE – Stille-Wochenende im Allgäu',
  kurz: 'Nur für den Test der Online-Buchung. Diese Reise gibt es nicht.',
  arten: ['Meditation & Stille'],
  ziel: 'Deutschland',
  region: 'Allgäu',
  dauerTage: 3,
  gruppeMax: 12,
  sprachen: ['Deutsch'],
  bilder: ['frei/allgaeu-morgen'],
  beschreibung: ['Nur für den Test der Online-Buchung mit Buchungsgebühr. Diese Reise gibt es nicht.'],
  verlauf: [{ tag: 'Tag 1–3', titel: 'Test', text: 'Testablauf.' }],
  inklusive: ['2 Nächte im Einzel- oder Doppelzimmer', 'Vollpension, vegetarisch', 'Meditationsprogramm'],
  exklusive: ['Anreise'],
  termine: [{ von: '2027-03-12', bis: '2027-03-14', preisDZ: 390, preisEZ: 450 }],
  bedingungen: ['Testangebot – nicht buchbar.'],
  anbieter: { name: 'Testanbieter Stille-Haus', ueber: 'Testanbieter für die Vorschau.', eigenesAngebot: false },
  buchung: { modus: 'buchen_mit_gebuehr', restzahlungTageVorher: 30 },
  nurVorschau: true,
});

// Live 28.12.2026 (Stephan im Fragefeld bestätigt): yoga-anandareisen (Astrid Siegert), Freigabe 27.12., nur Anfrage.
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "ananda-reisen-ligurien-yoga-natur",
  "titel": "Yoga & Naturerlebnis an der ligurischen Riviera dei Fiori",
  "kurz": "Eine Woche im Agriturismo bei Andora: morgens zweieinhalb Stunden Hatha Yoga, Meditation und Yoga Nidra, danach Zeit für Wanderungen, das Meer und die Orte an der Küste.",
  "arten": [
    "Yoga-Retreat"
  ],
  "ziel": "Italien",
  "region": "Ligurien (Riviera dei Fiori)",
  "dauerTage": 7,
  "gruppeMax": 11,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Astrid Siegert und Klaus Wendel leben die meiste Zeit des Jahres im Hinterland von Ligurien und laden dich im Herbst in den Agriturismo Il Nido delle Rondini bei Andora ein. Du wohnst in geräumigen Appartements mit Küche und Balkon oder Garten, geübt wird in einem Yogaraum mit Blick in die grüne Landschaft der Riviera dei Fiori.",
    "Jeder Morgen beginnt mit einer zweieinhalbstündigen Einheit aus Hatha Yoga, Atemübungen und Meditation, dazu kommt Yoga Nidra. Danach geht es hinaus: Wanderungen mit Blick aufs Meer, Baden oder ein Bummel durch die alten Orte an der Küste. Das Ausflugsprogramm legen Astrid und Klaus bewusst nicht im Voraus fest. Abends esst ihr gemeinsam in Lokalen, die die beiden ausgesucht haben."
  ],
  "verlauf": [
    {
      "tag": "Morgens",
      "titel": "Yoga und Meditation",
      "text": "Zweieinhalb Stunden Hatha Yoga, Atemübungen und Meditation, dazu Yoga Nidra."
    },
    {
      "tag": "Tagsüber",
      "titel": "Natur und Küste",
      "text": "Gemeinsame Wanderungen und Ausflüge, Baden oder freie Zeit. Das genaue Programm steht nicht im Voraus fest."
    },
    {
      "tag": "Abends",
      "titel": "Gemeinsam essen",
      "text": "Abendessen in Lokalen, die Astrid und Klaus ausgesucht haben (nicht im Preis enthalten)."
    }
  ],
  "inklusive": [
    "Tägliche Yogaeinheit am Morgen mit Astrid und Klaus",
    "Meditation, Atemübungen und Yoga Nidra",
    "6 Nächte im Appartement mit Frühstück",
    "Gemeinsame Wanderungen und Ausflüge in der Umgebung",
    "Betreuung vor Ort"
  ],
  "exklusive": [
    "Abendessen in Restaurants",
    "Anreise; Abholung vom Bahnhof Alassio 45 €",
    "Weitere Ausflüge und Radverleih auf Wunsch"
  ],
  "termine": [
    {
      "von": "2027-09-26",
      "bis": "2027-10-02",
      "preisDZ": 825,
      "preisEZ": 915
    }
  ],
  "bedingungen": [
    "Buchung und Bezahlung direkt beim Anbieter",
    "Mindestens 4, höchstens 11 Teilnehmende",
    "Für die Unterkunft zahlst du 200 € an",
    "Die Yogagebühr (495 €) ist 6 Monate vor Beginn fällig",
    "Storno: bis 6 Monate vor Beginn kostenlos, danach wird die Yogagebühr (495 €) samt Anzahlung nicht mehr erstattet",
    "Das Appartement wird getrennt beim Anbieter vor Ort gebucht; Kontonummer und Infos bekommst du von Astrid",
    "Yogamatte bitte selbst mitbringen; Decken und Hilfsmittel sind vorhanden"
  ],
  "anbieter": {
    "name": "yoga-anandareisen",
    "ueber": "Astrid Siegert ist Yogalehrerin in der Sivananda-Tradition und Ayurvedaköchin, Klaus Wendel ist Heilpraktiker und Yogalehrer mit Schwerpunkt Meditation und Yoga Nidra. Das Paar lebt die meiste Zeit des Jahres in Ligurien.",
    "eigenesAngebot": false,
    "web": "yoga-anandareisen.de"
  },
  "hinweis": "Preise pro Person: 825 € zu zweit im Appartement, 915 € allein im Appartement. Darin stecken 495 € Yogagebühr mit Betreuung und 6 Nächte mit Frühstück.",
  "essen": "Frühstück inklusive; Abendessen gemeinsam in Restaurants, nicht im Preis enthalten",
  "unterkunft": "Appartement mit Küche und Balkon oder Garten im Agriturismo Il Nido delle Rondini bei Andora",
  "bilder": [
    "partner/ananda-reisen-ligurien-yoga-natur-2-f7a7d9447d1c",
    "partner/ananda-reisen-ligurien-yoga-natur-1-3043fd035c22",
    "partner/ananda-reisen-ligurien-yoga-natur-3-e5e7379cf117",
    "partner/ananda-reisen-ligurien-yoga-natur-4-36efa60d62a7",
    "partner/ananda-reisen-ligurien-yoga-natur-5-d2e0971c9085"
  ]
});

// Live 28.12.2026 (Stephan im Fragefeld bestätigt): ImproHotel Wilde Frauen, Freigabe 27.12., nur Anfrage, kein Sicherungsschein.
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "improhotel-wilde-frauen",
  "titel": "Wilde Frauen: ein Wochenende mit weiblichen Archetypen",
  "kurz": "Zwei Tage nur für Frauen in Bruck bei Ebersberg: Mit kreativen Übungen, Körperarbeit und der Resonanz der Gruppe probierst du Seiten an dir aus, die im Alltag oft zu kurz kommen.",
  "arten": [
    "Natur & Schamanismus"
  ],
  "ziel": "Deutschland",
  "region": "Oberbayern, Landkreis Ebersberg",
  "dauerTage": 2,
  "gruppeMax": 16,
  "sprachen": [
    "Deutsch"
  ],
  "ohneUnterkunft": true,
  "beschreibung": [
    "Die Vernünftige, die Kümmerin, die Perfektionistin: Oft zeigen wir im Alltag immer dieselbe Seite. An diesem Wochenende erkundest du gemeinsam mit Gaston Florin und Vaya Wieser-Weber weibliche Archetypen wie die Königin, die Rebellin oder die Schöpferin und erlebst, wie sich dabei Haltung, Ausdruck und Wirkung verändern.",
    "Gearbeitet wird mit kreativen Übungen, kleinen Experimenten, Körperarbeit und Rückmeldungen aus der Gruppe. Anders als bei den üblichen ImproHotel-Reisen stehen keine Spielszenen im Mittelpunkt, und Vorkenntnisse brauchst du nicht."
  ],
  "verlauf": [
    {
      "tag": "Samstag",
      "titel": "Workshop, erster Teil",
      "text": "10:00 bis 20:00 Uhr."
    },
    {
      "tag": "Sonntag",
      "titel": "Workshop, zweiter Teil",
      "text": "9:30 bis 14:30 Uhr."
    }
  ],
  "inklusive": [
    "Workshop an beiden Tagen mit Gaston Florin und Vaya Wieser-Weber",
    "Vegetarische und vegane Verpflegung"
  ],
  "exklusive": [
    "Übernachtung (ein Hotel in Gehweite buchst du selbst)",
    "Anreise"
  ],
  "termine": [
    {
      "von": "2027-07-03",
      "bis": "2027-07-04",
      "preisDZ": 599
    }
  ],
  "bedingungen": [
    "Buchung und Bezahlung direkt beim ImproHotel",
    "Höchstens 16 Teilnehmerinnen",
    "Storno laut AGB: bis 42 Tage vor Beginn 20 %, bis 31 Tage vorher 50 %, ab 30 Tage vorher 100 % des Preises",
    "Umbuchung auf eine andere Reise bis 31 Tage vorher für 100 €, danach für 200 €; ab 14 Tagen vorher nicht mehr möglich",
    "Ersatzperson bis 48 Stunden vor Beginn möglich, Bearbeitungsgebühr 250 €",
    "Der Anbieter stellt keinen Sicherungsschein aus; An- und Abreise organisierst du selbst"
  ],
  "anbieter": {
    "name": "ImproHotel (Impulspiloten GmbH)",
    "ueber": "Das ImproHotel gibt es seit 2003: Ralf Schmitt hat die Reisen rund ums Improtheater gegründet und leitet sie seit 2022 gemeinsam mit Vaya Wieser-Weber. Die kreativen Retreats arbeiten mit Methoden des Improtheaters; im Mittelpunkt stehen persönliche Entwicklung, Gemeinschaft, Leichtigkeit und Entspannung. Träger ist die Impulspiloten GmbH in Hamburg.",
    "eigenesAngebot": false,
    "web": "improhotel.de"
  },
  "hinweis": "599 € sind der Endpreis pro Person, inklusive vegetarischer und veganer Verpflegung, ohne Übernachtung. Das Wochenende ist nur für Frauen. Die Fotos zeigen andere Workshops des ImproHotels.",
  "essen": "Vegetarisch und vegan, im Preis enthalten",
  "unterkunft": "Nicht enthalten; ein Hotel in Gehweite buchst du selbst",
  "bilder": [
    "partner/improhotel-wilde-frauen-1-c2dc91621d3a",
    "partner/improhotel-wilde-frauen-2-3a52009f4331",
    "partner/improhotel-wilde-frauen-3-07e7919b6fe6"
  ]
});

// Live 28.12.2026 (Stephan im Fragefeld bestätigt): ImproHotel Wellness November, Freigabe 27.12., nur Anfrage, kein Sicherungsschein.
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "improhotel-wellness-hoevelhof",
  "titel": "Impro, Yoga & Sauna: langes Wochenende im Teutoburger Wald",
  "kurz": "Vier Tage Improtheater, Morgenyoga und Wellness im Hotel Victoria in Hövelhof. Vorerfahrung brauchst du keine.",
  "arten": [
    "Yoga-Retreat"
  ],
  "ziel": "Deutschland",
  "region": "Hövelhof, Teutoburger Wald",
  "dauerTage": 4,
  "gruppeMax": 50,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Vier Tage lang wechseln sich Improtheater und Erholung ab. Du spielst in Workshops, die nach Erfahrungsstufen eingeteilt sind, gehst zwischendurch in die Sauna, wandern oder machst Siesta und lässt die Abende am Lagerfeuer, beim Karaoke oder bei der Show der Trainer:innen ausklingen. Bühnenerfahrung brauchst du nicht, und wie viel du mitmachst, entscheidest du selbst.",
    "Insgesamt gibt es 15 verschiedene Workshops mit jeweils höchstens 16 Personen. Aus den ersten neun wählst du drei aus, am letzten Tag kommen im Barcamp zwei weitere dazu.",
    "Das Hotel Victoria liegt in Hövelhof direkt am Bahnhof, mit Sauna und Garten. Viele reisen allein an, die meisten Gäste sind zwischen Mitte 20 und Mitte 60."
  ],
  "verlauf": [
    {
      "tag": "Donnerstag",
      "titel": "Ankommen",
      "text": "Anreise ab 16 Uhr, um 18 Uhr Sektempfang und Abendessen, danach erster Workshop und Lagerfeuer."
    },
    {
      "tag": "Freitag und Samstag",
      "titel": "Impro und Wellness",
      "text": "Morgenyoga, Frühstück, Impro-Workshops, Mittagessen, Zeit für Sauna, Wanderung oder Siesta und ein Abendprogramm."
    },
    {
      "tag": "Sonntag",
      "titel": "Barcamp und Abreise",
      "text": "Yoga, Frühstück und ein Impro-Barcamp zum Mitgestalten, danach Abreise."
    }
  ],
  "inklusive": [
    "3 Übernachtungen im Hotel Victoria (bei Buchung mit Zimmer)",
    "Sektempfang, 3 Frühstücke, 2 Mittagessen, 3 Abendessen (vegetarisch, vegan oder mit Fleisch)",
    "Drei Impro-Workshops nach Wahl und zwei weitere im Barcamp",
    "Tägliches Morgenyoga",
    "Sauna, Wanderung und Eisbade-Workshop",
    "Abendprogramm mit Trainer:innen-Show, Karaoke, Lagerfeuer und Schaumparty im Pool"
  ],
  "exklusive": [
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-11-18",
      "bis": "2027-11-21",
      "preisDZ": 619,
      "preisEZ": 699
    }
  ],
  "bedingungen": [
    "Buchung und Bezahlung direkt beim ImproHotel; der gesamte Preis ist bei der Buchung fällig",
    "Höchstens 50 Teilnehmende, pro Workshop höchstens 16",
    "Storno laut AGB: bis 42 Tage vor Beginn 20 %, bis 31 Tage vorher 50 %, ab 30 Tage vorher 100 % des Gesamtpreises",
    "Umbuchung auf eine andere Reise: bis 31 Tage vorher 100 €, 30 bis 15 Tage vorher 200 €, danach nicht mehr. Ersatzperson bis 48 Stunden vorher für 250 €",
    "Laut AGB kann der Veranstalter bis 4 Wochen vor Beginn absagen, wenn weniger als 20 Personen angemeldet sind; der Preis wird dann erstattet",
    "Der Anbieter stellt keinen Sicherungsschein aus; An- und Abreise organisierst du selbst"
  ],
  "anbieter": {
    "name": "ImproHotel (Impulspiloten GmbH)",
    "ueber": "Das ImproHotel gibt es seit 2003: Ralf Schmitt hat die Reisen rund ums Improtheater gegründet und leitet sie seit 2022 gemeinsam mit Vaya Wieser-Weber. Die kreativen Retreats arbeiten mit Methoden des Improtheaters; im Mittelpunkt stehen persönliche Entwicklung, Gemeinschaft, Leichtigkeit und Entspannung. Träger ist die Impulspiloten GmbH in Hamburg.",
    "eigenesAngebot": false,
    "web": "improhotel.de"
  },
  "hinweis": "Endpreise pro Person mit 3 Übernachtungen: 619 € im Doppelzimmer Premium, Einzelzimmer ab 699 €. Ohne Übernachtung kostet das Wochenende 519 €. Verpflegung und Workshops sind enthalten.",
  "essen": "Vollverpflegung: vegetarisch, vegan oder mit Fleisch",
  "unterkunft": "Hotel Victoria in Hövelhof, direkt am Bahnhof, mit Sauna und Garten; Doppel- oder Einzelzimmer",
  "bilder": [
    "partner/improhotel-wellness-hoevelhof-1-cdc3d436fe93",
    "partner/improhotel-wellness-hoevelhof-2-677892170b21",
    "partner/improhotel-wellness-hoevelhof-3-c2dc91621d3a",
    "partner/improhotel-wellness-hoevelhof-4-3a52009f4331",
    "partner/improhotel-wellness-hoevelhof-5-07e7919b6fe6"
  ]
});

// Live 28.12.2026 (Stephan 27.12. „Send, then publish“, 28.12. „Do all of it“): Meka Retreats, Freigabe 27.12., Fotos von der Website 28.12. erlaubt, nur Anfrage.
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "meka-retreats-algarve-yogawoche",
  "titel": "Yogawoche an der Costa Vicentina, Algarve",
  "kurz": "Sieben Tage in einer Retreat-Villa bei Vila do Bispo: zweimal täglich Yoga, Bewegung, Meditation oder Atemübungen, vegetarisches Essen und viel Zeit an der Atlantikküste. Auf Englisch.",
  "arten": [
    "Yoga-Retreat"
  ],
  "ziel": "Portugal",
  "region": "Algarve, Naturpark Costa Vicentina",
  "dauerTage": 7,
  "gruppeMax": 12,
  "mehrbettAnfrage": true,
  "sprachen": [
    "Englisch"
  ],
  "beschreibung": [
    "Meka Retreats ist eine Retreat-Villa am Rand von Vila do Bispo, mitten im Naturpark Costa Vicentina an der Westalgarve. Die Woche geht von Samstag bis Freitag. Zweimal am Tag gibt es Yoga, Bewegung, Meditation oder Atemübungen, mit einer Mischung aus Hatha, Vinyasa, Yin und Restorative Yoga. Du nimmst nur an den Einheiten teil, auf die du Lust hast.",
    "Dazwischen bleibt viel freie Zeit für Pool und Garten, die Strände in der Nähe und die Wege über die Klippen. Die Küche ist vegetarisch und wird im Haus frisch zubereitet. Surfstunden, SUP-Touren und Massagen kannst du dazubuchen. Die Idee der Woche ist einfach: kein Ziel, kein Druck, Zeit zum Langsamwerden."
  ],
  "verlauf": [
    {
      "tag": "Samstag",
      "titel": "Ankommen",
      "text": "Anreise ab 16 Uhr in der Villa bei Vila do Bispo."
    },
    {
      "tag": "Sonntag bis Donnerstag",
      "titel": "Yoga und freie Zeit",
      "text": "Zweimal täglich Yoga, Bewegung, Meditation oder Atemübungen, alles freiwillig. Dazwischen Zeit für Pool, Strand, Surfen oder die geführte Wanderung an den Klippen."
    },
    {
      "tag": "Freitag",
      "titel": "Abreise",
      "text": "Abreise bis etwa 10 Uhr."
    }
  ],
  "inklusive": [
    "6 Übernachtungen im gewählten Zimmer, mit Bettwäsche und Handtüchern",
    "Yoga, Bewegung, Meditation und Atemübungen, zweimal täglich",
    "Vegetarisches Frühstück, Mittag- und Abendessen (an einem Abend isst du auswärts auf eigene Kosten)",
    "Snacks, Säfte, Tee und Obst",
    "Geführte Wanderungen an den Klippen"
  ],
  "exklusive": [
    "Flug und Transfer",
    "Ein Abendessen im Restaurant",
    "Surfstunden, SUP-Touren und Massagen (auf Wunsch vor Ort)",
    "Strandtücher"
  ],
  "termine": [
    {
      "von": "2027-04-03",
      "bis": "2027-04-09",
      "preisDZ": 1199,
      "preisEZ": 1499
    },
    {
      "von": "2027-04-10",
      "bis": "2027-04-16",
      "preisDZ": 1199,
      "preisEZ": 1499
    },
    {
      "von": "2027-04-17",
      "bis": "2027-04-23",
      "preisDZ": 1199,
      "preisEZ": 1499
    },
    {
      "von": "2027-05-08",
      "bis": "2027-05-14",
      "preisDZ": 1199,
      "preisEZ": 1499
    },
    {
      "von": "2027-05-15",
      "bis": "2027-05-21",
      "preisDZ": 1199,
      "preisEZ": 1499
    }
  ],
  "bedingungen": [
    "Buchung und Bezahlung direkt bei Meka Retreats",
    "500 € Anzahlung, der Rest ist 30 Tage vor Beginn fällig",
    "Storno mehr als 60 Tage vorher: Anzahlung zurück, abzüglich 40 € Bearbeitungsgebühr. Weniger als 60 Tage vorher wird die Anzahlung nicht erstattet, weniger als 30 Tage vorher der gesamte Preis nicht",
    "Die Woche findet ab 5 Teilnehmenden statt, höchstens 12",
    "Du kannst deinen Platz kostenlos an eine andere Person weitergeben; bitte schriftlich mitteilen",
    "Geteilte Zimmer sind für Frauen, außer es buchen genug Männer zusammen",
    "Mindestalter 18 Jahre"
  ],
  "anbieter": {
    "name": "Meka Retreats",
    "ueber": "Harmke Bijker hat das Retreat-Zentrum 2017 gegründet, nachdem sie ein Jahr lang im Campervan unterwegs war und sich in diesen Teil der Algarve verliebt hatte. Ein internationales Team aus Yoga- und Bewegungslehrenden und eigenen Köchinnen und Köchen gestaltet die Wochen.",
    "eigenesAngebot": false,
    "web": "mekayoga.com"
  },
  "hinweis": "Preise pro Person für die Woche: 1.199 € im geteilten Zweibettzimmer mit eigenem Bad, 1.499 € im Einzelzimmer mit geteiltem Bad. Ein Bett im Dreibettzimmer kostet 1.149 €, ein einfaches Einzelzimmer mit Vorhang statt Tür 1.349 €. Das große Doppelzimmer mit eigenem Bad kostet 1.949 €; frag bei einer Buchung zu zweit bitte nach dem Gesamtpreis. Die Woche vom 3. bis 9. April ist nur für Frauen.",
  "essen": "Vegetarisch: Frühstück, Mittag- und Abendessen, Snacks und Säfte; ein Abendessen auswärts auf eigene Kosten",
  "unterkunft": "Villa mit Pool, Garten und Yogadeck am Rand von Vila do Bispo. Dreibett-, Zweibett-, Einzel- und Doppelzimmer.",
  "anforderung": "Für alle Stufen, auch ohne Yogaerfahrung. Die Woche ist auf Englisch.",
  "bilder": [
    "partner/meka-retreats-algarve-yogawoche-1-d100c807584c",
    "partner/meka-retreats-algarve-yogawoche-2-aac4a71b5773",
    "partner/meka-retreats-algarve-yogawoche-3-baa9158dcdaf",
    "partner/meka-retreats-algarve-yogawoche-4-e035198ac4fe",
    "partner/meka-retreats-algarve-yogawoche-5-9ba906a9181b"
  ]
});

// Live 29.12.2026 (Stephan „Send three, publish“): Surya Sardinia, Freigabe Verena 29.12. mit drei Textänderungen, eigene Fotos, nur Anfrage.
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "surya-sardinia-summer-retreat",
  "titel": "Sommer-Yoga-Retreat in einer Villa im Süden Sardiniens (nahe Cagliari)",
  "kurz": "Sechs Tage Yoga, Meditation und Pranayama in einem kleinen Retreathaus mit Meerblick im Süden Sardiniens – mit viel Zeit für Strand und Entspannung, für höchstens zehn Teilnehmende.",
  "arten": [
    "Yoga-Retreat",
    "Meditation & Stille"
  ],
  "ziel": "Italien",
  "region": "Sardinien, Südküste",
  "dauerTage": 7,
  "gruppeMax": 10,
  "sprachen": [
    "Deutsch",
    "Englisch"
  ],
  "beschreibung": [
    "Die Villa Bella Salmagi liegt in der Hügellandschaft zwischen Cagliari und Villasimius, keine halbe Stunde von Cagliari entfernt. Verena und Harald führen das kleine Haus mit fünf Gästezimmern, mediterranem Garten und Dachterrasse mit Meerblick als familiären Retreatort.",
    "Der Tag beginnt mit Asana und Pranayama, einer Meditation oder gemeinsamem Morgenschwimmen im Meer, danach gibt es Brunch. Am Nachmittag bleibt genug Zeit für Strand, Massage oder zum Entspannen. An drei Nachmittagen gibt es Workshops zu Yogaprinzipien, Philosophie, Self Care und Yin Yoga, abends optional Meditation, Journaling oder Yoga Nidra. Am letzten Abend findet ein Abschlussritual mit einer Kakaozeremonie statt, gefolgt von einem gemeinsamen Abendessen in einem Restaurant im Ort.",
    "Das Retreat ist für alle Levels geeignet; etwas Yoga-Vorerfahrung ist von Vorteil.",
    "Wir empfehlen einen Mietwagen oder Scooter: So bist du unabhängig und kommst leicht zu den Stränden und Ausflugszielen der Umgebung. Verena und Harald bringen Teilnehmende gern zusammen, die sich ein Mietauto teilen möchten, oder helfen dir, einen Transfer ab Cagliari zu buchen (Flughafen oder Zentrum, ab 40 € pro Fahrt, direkt beim Fahrer zu bezahlen)."
  ],
  "verlauf": [
    {
      "tag": "Anreisetag",
      "titel": "Ankommen",
      "text": "Check-in ab 15 Uhr, gemeinsames Abendessen, Kennenlernen und eine Meditation zum Erden und Ankommen."
    },
    {
      "tag": "Retreattage",
      "titel": "Yoga, Meditation und freie Zeit",
      "text": "8 Uhr Morgenpraxis mit Meditation, Asana und Pranayama; 11 Uhr Brunch; danach Zeit für Strand, Massage oder Entspannung; an drei Nachmittagen Workshop 17:30–18:45; 19 Uhr Abendessen, danach optional Meditation, Journaling oder Yoga Nidra. Ein Nachmittag und Abend ganz frei. Der Ablauf wird an die Gruppe angepasst."
    },
    {
      "tag": "Letzter Abend",
      "titel": "Abschlussritual",
      "text": "Kakao-Zeremonie und Abschlussritual, Abendessen in einem Restaurant im Ort (auf eigene Rechnung)."
    },
    {
      "tag": "Abreisetag",
      "titel": "Abschied",
      "text": "Morgenpraxis, Frühstück und Abschied, Check-out bis 12 Uhr."
    }
  ],
  "inklusive": [
    "6 Nächte in der Villa Bella Salmagi",
    "6 Brunches, 4 Abendessen, Wasser und Nachmittagstee (vegetarisch)",
    "Asana, Pranayama, Meditation, Nachmittags-Workshops und Kakao-Zeremonie",
    "Leih-Yogamatte, Blöcke, Gurt, Meditationskissen und Decke"
  ],
  "exklusive": [
    "Anreise, Mietwagen und Transfers (ab 40 € pro Fahrt)",
    "Abendessen am Ausflugstag und am letzten Abend",
    "Massagen (Thai Nuad)"
  ],
  "termine": [
    {
      "von": "2027-07-25",
      "bis": "2027-07-31",
      "preisDZ": 1260,
      "preisEZ": 1560,
      "frueh": {
        "bis": "2027-02-25",
        "preisDZ": 1080,
        "preisEZ": 1380
      }
    }
  ],
  "bedingungen": [
    "Unterkunft wird bei Surya Sardinia gebucht: 500 € Anzahlung bei Reservierung, Rest spätestens 40 Tage vor Beginn",
    "Yogaprogramm wird separat direkt bei Verena gebucht und bezahlt",
    "Da es sich um ein internationales Yoga-Angebot mit einer sehr begrenzten Teilnehmerzahl von maximal 10 Personen handelt, bitten wir um Verständnis, dass bei einer Stornierung keine Rückerstattung der bereits geleisteten Zahlungen möglich ist.",
    "Bei Ersatzperson Erstattung abzüglich 50 € Bearbeitungsgebühr",
    "Empfehlung für alle Teilnehmenden: eine Reise- und Reiserücktrittsversicherung abschließen",
    "Mindestalter 16 Jahre, 4–10 Teilnehmende"
  ],
  "rechtshinweis": "Es gelten die individuellen Buchungs- und Teilnahmebedingungen von Surya Sardinia (Unterkunft) und der Yogalehrerin (Yogaprogramm). Retreatwelt vermittelt nur den Kontakt und ist nicht Vertragspartner.",
  "anbieter": {
    "name": "Surya Sardinia – Villa Bella Salmagi",
    "ueber": "Verena praktiziert seit über 25 Jahren Yoga und verbindet in ihrer Arbeit ganzheitliches Body & Soulwork mit Yoga, Thai Nuad Bodywork sowie Mental- und Kommunikationstraining. Ihr Ansatz vereint Körperbewusstsein, mentale Stärke und ganzheitliches Wohlbefinden. Harald, als erfahrener Gastronom und leidenschaftlicher Küchenchef, verwöhnt die Gäste mit ausgewogenem, frisch zubereitetem Brunch und Abendessen – inspiriert von der mediterranen Blue-Zone-Küche und ihrer Philosophie eines gesunden, genussvollen Lebensstils. Neben ihren eigenen Retreats laden die beiden Gastlehrende ein und bieten Yoga-Wandertage und Yoga mit Italienischkurs an.",
    "eigenesAngebot": false,
    "web": "surya-sardinia.com"
  },
  "hinweis": "Yogaprogramm und Unterkunft mit Verpflegung werden getrennt gebucht. Preise pro Person: 600 € Yoga + 660 € Unterkunft im Doppelzimmer / 960 € im Einzelzimmer. Early Bird bis 25.02.2027: −180 € auf den Gesamtpreis.",
  "essen": "Vegetarisch: täglich Brunch, 4 Abendessen, Wasser und Nachmittagstee",
  "unterkunft": "Villa Bella Salmagi mit fünf Gästezimmern, mediterranem Garten und Dachterrasse mit Meerblick. Doppel- oder Einzelzimmer.",
  "anforderung": "Für alle Levels; etwas Yoga-Vorerfahrung ist von Vorteil. Mindestalter 16 Jahre.",
  "bilder": [
    "partner/surya-sardinia-1-e66583231c0f",
    "partner/surya-sardinia-2-af7febb19989",
    "partner/surya-sardinia-6-3a216dddbd7d",
    "partner/surya-sardinia-4-9410c435ff80",
    "partner/surya-sardinia-5-019becf713e4"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "surya-sardinia-mini-retreat",
  "titel": "Vier Tage Yoga-Mini-Retreat in einer Villa im Süden Sardiniens (nahe Cagliari)",
  "kurz": "Vier Tage Yoga, Meditation und Pranayama in einem kleinen Retreathaus mit Meerblick im Süden Sardiniens – drei Termine 2027, höchstens zehn Teilnehmende.",
  "arten": [
    "Yoga-Retreat",
    "Meditation & Stille"
  ],
  "ziel": "Italien",
  "region": "Sardinien, Südküste",
  "dauerTage": 5,
  "gruppeMax": 10,
  "sprachen": [
    "Deutsch",
    "Englisch"
  ],
  "beschreibung": [
    "Die Villa Bella Salmagi liegt in der Hügellandschaft zwischen Cagliari und Villasimius, keine halbe Stunde von Cagliari entfernt. Verena und Harald führen das kleine Haus mit fünf Gästezimmern, mediterranem Garten und Dachterrasse mit Meerblick als familiären Retreatort.",
    "Der Tag beginnt mit Asana und Pranayama, einer Meditation oder gemeinsamem Morgenschwimmen im Meer, danach gibt es Brunch. Am Nachmittag bleibt genug Zeit für Strand, Massage oder zum Entspannen. An zwei Nachmittagen gibt es Workshops zu Yogaprinzipien, Philosophie, Self Care und Yin Yoga, abends optional Meditation, Journaling oder Yoga Nidra. Am letzten Abend findet ein Abschlussritual mit einer Kakaozeremonie statt, gefolgt von einem gemeinsamen Abendessen in einem Restaurant im Ort.",
    "Das Retreat ist für alle Levels geeignet; etwas Yoga-Vorerfahrung ist von Vorteil.",
    "Wir empfehlen einen Mietwagen oder Scooter: So bist du unabhängig und kommst leicht zu den Stränden und Ausflugszielen der Umgebung. Verena und Harald bringen Teilnehmende gern zusammen, die sich ein Mietauto teilen möchten, oder helfen dir, einen Transfer ab Cagliari zu buchen (Flughafen oder Zentrum, ab 40 € pro Fahrt, direkt beim Fahrer zu bezahlen)."
  ],
  "verlauf": [
    {
      "tag": "Anreisetag",
      "titel": "Ankommen",
      "text": "Check-in ab 15 Uhr, gemeinsames Abendessen, Kennenlernen und eine Meditation zum Erden und Ankommen."
    },
    {
      "tag": "Retreattage",
      "titel": "Yoga, Meditation und freie Zeit",
      "text": "8 Uhr Morgenpraxis mit Meditation, Asana und Pranayama; 11 Uhr Brunch; danach Zeit für Strand, Massage oder Entspannung; an zwei Nachmittagen Workshop 17:30–18:45; 19 Uhr Abendessen, danach optional Meditation, Journaling oder Yoga Nidra. Der Ablauf wird an die Gruppe angepasst."
    },
    {
      "tag": "Letzter Abend",
      "titel": "Abschlussritual",
      "text": "Kakao-Zeremonie und Abschlussritual, Abendessen in einem Restaurant im Ort (auf eigene Rechnung)."
    },
    {
      "tag": "Abreisetag",
      "titel": "Abschied",
      "text": "Morgenpraxis, Frühstück und Abschied, Check-out bis 12 Uhr."
    }
  ],
  "inklusive": [
    "4 Nächte in der Villa Bella Salmagi",
    "4 Brunches, 3 Abendessen, Wasser und Nachmittagstee (vegetarisch)",
    "Asana, Pranayama, Meditation, Nachmittags-Workshops und Kakao-Zeremonie",
    "Leih-Yogamatte, Blöcke, Gurt, Meditationskissen und Decke"
  ],
  "exklusive": [
    "Anreise, Mietwagen und Transfers (ab 40 € pro Fahrt)",
    "Abendessen am letzten Abend",
    "Massagen (Thai Nuad)"
  ],
  "termine": [
    {
      "von": "2027-06-15",
      "bis": "2027-06-19",
      "preisDZ": 840,
      "preisEZ": 1040,
      "frueh": {
        "bis": "2027-02-15",
        "preisDZ": 720,
        "preisEZ": 920
      }
    },
    {
      "von": "2027-08-25",
      "bis": "2027-08-29",
      "preisDZ": 840,
      "preisEZ": 1040,
      "frueh": {
        "bis": "2027-04-25",
        "preisDZ": 720,
        "preisEZ": 920
      }
    },
    {
      "von": "2027-09-15",
      "bis": "2027-09-19",
      "preisDZ": 840,
      "preisEZ": 1040,
      "frueh": {
        "bis": "2027-05-15",
        "preisDZ": 720,
        "preisEZ": 920
      }
    }
  ],
  "bedingungen": [
    "Unterkunft wird bei Surya Sardinia gebucht: 400 € Anzahlung bei Reservierung, Rest spätestens 40 Tage vor Beginn",
    "Yogaprogramm wird separat direkt bei Verena gebucht und bezahlt",
    "Da es sich um ein internationales Yoga-Angebot mit einer sehr begrenzten Teilnehmerzahl von maximal 10 Personen handelt, bitten wir um Verständnis, dass bei einer Stornierung keine Rückerstattung der bereits geleisteten Zahlungen möglich ist.",
    "Bei Ersatzperson Erstattung abzüglich 50 € Bearbeitungsgebühr",
    "Empfehlung für alle Teilnehmenden: eine Reise- und Reiserücktrittsversicherung abschließen",
    "Mindestalter 16 Jahre, 4–10 Teilnehmende"
  ],
  "rechtshinweis": "Es gelten die individuellen Buchungs- und Teilnahmebedingungen von Surya Sardinia (Unterkunft) und der Yogalehrerin (Yogaprogramm). Retreatwelt vermittelt nur den Kontakt und ist nicht Vertragspartner.",
  "anbieter": {
    "name": "Surya Sardinia – Villa Bella Salmagi",
    "ueber": "Verena praktiziert seit über 25 Jahren Yoga und verbindet in ihrer Arbeit ganzheitliches Body & Soulwork mit Yoga, Thai Nuad Bodywork sowie Mental- und Kommunikationstraining. Ihr Ansatz vereint Körperbewusstsein, mentale Stärke und ganzheitliches Wohlbefinden. Harald, als erfahrener Gastronom und leidenschaftlicher Küchenchef, verwöhnt die Gäste mit ausgewogenem, frisch zubereitetem Brunch und Abendessen – inspiriert von der mediterranen Blue-Zone-Küche und ihrer Philosophie eines gesunden, genussvollen Lebensstils. Neben ihren eigenen Retreats laden die beiden Gastlehrende ein und bieten Yoga-Wandertage und Yoga mit Italienischkurs an.",
    "eigenesAngebot": false,
    "web": "surya-sardinia.com"
  },
  "hinweis": "Yogaprogramm und Unterkunft mit Verpflegung werden getrennt gebucht. Preise pro Person: 400 € Yoga + 440 € Unterkunft im Doppelzimmer / 640 € im Einzelzimmer. Early Bird: −120 € auf den Gesamtpreis, für Juni bis 15.02.2027, für August bis 25.04.2027, für September bis 15.05.2027.",
  "essen": "Vegetarisch: 4 Brunches, 3 Abendessen, Wasser und Nachmittagstee",
  "unterkunft": "Villa Bella Salmagi mit fünf Gästezimmern, mediterranem Garten und Dachterrasse mit Meerblick. Doppel- oder Einzelzimmer.",
  "anforderung": "Für alle Levels; etwas Yoga-Vorerfahrung ist von Vorteil. Mindestalter 16 Jahre.",
  "bilder": [
    "partner/surya-sardinia-2-af7febb19989",
    "partner/surya-sardinia-1-e66583231c0f",
    "partner/surya-sardinia-6-3a216dddbd7d",
    "partner/surya-sardinia-5-019becf713e4",
    "partner/surya-sardinia-4-9410c435ff80"
  ]
});
// >>> Michaela Mayr GmbH 29.12.2026 (Stephan „Senden + online stellen“): 24 Retreats, Freigabe Klaus Schmidt 29.12., nur Anfrage, 10 % + USt. auf Rechnung.
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "yoga-schneeschuhwandern-firstalm-spitzingsee",
  "titel": "Yoga und Schneeschuhwandern auf der Oberen Firstalm am Spitzingsee",
  "kurz": "Ein Winterwochenende auf 1.300 Metern: zwei Yogaeinheiten, vier geführte Schneeschuhwanderungen und eine Hüttennacht.",
  "arten": [
    "Yoga-Retreat"
  ],
  "ziel": "Deutschland",
  "region": "Bayerische Alpen (Spitzingsee)",
  "dauerTage": 2,
  "gruppeMax": 10,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Am Samstagmorgen trefft ihr euch am Spitzingsattel, bekommt Schneeschuhe und Stöcke und steigt gemeinsam zur Oberen Firstalm auf; das Gepäck wird hinaufgebracht. Nach der Brotzeit geht es hinaus in den Schnee, am späten Nachmittag folgt eine Stunde Yoga und danach ein Hüttenabend.",
    "Der Sonntag beginnt mit Yoga vor dem Frühstück. Danach wandert ihr mit Schneeschuhen zum Bodenschneidhaus und zurück, bevor es am Nachmittag zu Fuß oder mit dem Rodel zurück zum Spitzingsattel geht.",
    "Termine und Leitung 2027: 27.–28.2. Rosalie Oktay; 13.–14.3. Matthias Nolz."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Aufstieg, Schnee und Yoga",
      "text": "9:30 Uhr Treffpunkt Parkplatz Spitzingsattel, Aufstieg, Brotzeit, Schneeschuhwanderung (13–15 Uhr), Zimmerbezug, Yoga (17–18 Uhr), Abendessen und Hüttenabend. Auf Wunsch Nachtrodeln und Glühwein."
    },
    {
      "tag": "Tag 2",
      "titel": "Morgen-Yoga und Winterwanderung",
      "text": "Yoga (7:30–8:30 Uhr), Frühstück, Schneeschuhwanderung zum Bodenschneidhaus mit Einkehr, Rückweg, Mittagessen. Ab 14 Uhr Abstieg oder Rodeln zum Spitzingsattel."
    }
  ],
  "inklusive": [
    "1 Übernachtung in der gebuchten Zimmerkategorie",
    "Frühstücksbuffet (vegetarisch und vegan möglich)",
    "2 Yogaeinheiten",
    "4 geführte Schneeschuhwanderungen",
    "Schneeschuhe und Stöcke",
    "Gepäcktransport zur Alm und WLAN",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Brotzeit, Mittagessen, Abendessen und Getränke",
    "Rodeln und Glühwein",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-02-27",
      "bis": "2027-02-28",
      "preisDZ": 349,
      "preisEZ": 399
    },
    {
      "von": "2027-03-13",
      "bis": "2027-03-14",
      "preisDZ": 349,
      "preisEZ": 399
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Mindestens 5 Teilnehmende; bei zu wenigen Anmeldungen kann der Veranstalter bis 21 Tage vorher absagen",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "hinweis": "Stand 29.12.2026: nur noch 1 Platz am 27.–28.2.",
  "essen": "Frühstücksbuffet inklusive, vegetarisch und vegan möglich; Mittag- und Abendessen zahlst du selbst",
  "unterkunft": "Renovierte Zimmer mit Hüttencharme auf der Oberen Firstalm auf 1.300 Metern",
  "anforderung": "Für Anfänger und Fortgeschrittene; keine Schneeschuh-Erfahrung nötig, aber genug Kondition für die Wanderungen",
  "bilder": [
    "partner/mayr-28-86969a0b372a",
    "partner/mayr-26-971929f9cd81",
    "partner/mayr-27-4e2301e1754a"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "yoga-kloster-arco-gardasee",
  "titel": "Yoga im historischen Klosterhotel in Arco am Gardasee",
  "kurz": "Vier Tage in einem historischen Klosterhotel: Yoga und Meditation, zwei gemeinsame Ausflüge und Zeit für Pool und Spa.",
  "arten": [
    "Yoga-Retreat"
  ],
  "ziel": "Italien",
  "region": "Gardasee (Arco)",
  "dauerTage": 4,
  "gruppeMax": 13,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Das Monastero Arx Vivendi in Arco ist ein ehemaliges Kloster und heute ein Hotel mit beheiztem Außenpool, Sauna, Hammam und Spa. Morgens übst du Yoga, am späten Nachmittag Yoga und Meditation. Dazwischen unternimmt die Gruppe zwei größere Ausflüge.",
    "Abends geht ihr gemeinsam in Arco essen. Dazwischen bleibt viel Zeit für Wellness und Ruhe.",
    "Termine und Leitung 2027: 29.4.–2.5. Bettina Bantleon; 17.–20.6. Sabine Hlous; 16.–19.9. Michaela Mayr."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Ankommen im Klosterhotel",
      "text": "Ankunft 14:30 Uhr und Zimmerbezug, Yoga und Meditation (16–17 Uhr), Wellness, gemeinsames Abendessen in Arco."
    },
    {
      "tag": "Tag 2",
      "titel": "Yoga, Ausflug und Spa",
      "text": "Morgen-Yoga, Frühstück, gemeinsamer Ausflug (10:30–14:30 Uhr), Ruhezeit, Yoga und Meditation (17–18:30 Uhr), Abendessen in Arco."
    },
    {
      "tag": "Tag 3",
      "titel": "Mediterrane Auszeit",
      "text": "Morgen-Yoga, Frühstück, zweiter Ausflug (10:30–14 Uhr), Wellness, Yoga und Meditation (17–18:30 Uhr), gemeinsames Abendessen."
    },
    {
      "tag": "Tag 4",
      "titel": "Abschluss",
      "text": "Yoga und Abschlussrunde (8–9 Uhr), Frühstück, Abreise ab 10:45 Uhr."
    }
  ],
  "inklusive": [
    "3 Nächte in der gebuchten Zimmerkategorie",
    "Tägliches Frühstück",
    "8 Yogaeinheiten à 45 Minuten",
    "3 Meditationseinheiten",
    "2 größere gemeinsame Ausflüge",
    "Außenpool, Sauna und Spa-Bereich",
    "WLAN und Tiefgaragenplatz",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Mittagessen und Abendessen",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-04-29",
      "bis": "2027-05-02",
      "preisDZ": 899,
      "preisEZ": 1119
    },
    {
      "von": "2027-06-17",
      "bis": "2027-06-20",
      "preisDZ": 899,
      "preisEZ": 1119
    },
    {
      "von": "2027-09-16",
      "bis": "2027-09-19",
      "preisDZ": 899,
      "preisEZ": 1119
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Mindestens 5 Teilnehmende; bei zu wenigen Anmeldungen kann der Veranstalter bis 21 Tage vorher absagen",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "hinweis": "Der Yogakurs ist laut Veranstalter als Präventionskurs zertifiziert. Je nach Krankenkasse bekommst du bis zu 200 € zurück, wenn du an mindestens 80 % des Kurses teilnimmst. Kläre das bitte vor der Buchung mit deiner Kasse, auch weil der Kurs im Ausland stattfindet.",
  "essen": "Frühstück inklusive; Abendessen in Arco und Mittagessen unterwegs zahlst du selbst",
  "unterkunft": "Monastero Arx Vivendi: historisches Klosterhotel mit beheiztem Außenpool, Sauna, Hammam und Spa",
  "anforderung": "Für Anfänger und Fortgeschrittene",
  "bilder": [
    "partner/mayr-31-16dc43b2b96b",
    "partner/mayr-33-5dce3563535c",
    "partner/mayr-32-8c792856f93d"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "yoga-wandern-koepfle-alpe-allgaeu",
  "titel": "Yoga und Wandern auf der Köpfle Alpe im Allgäu",
  "kurz": "Drei Tage auf knapp 1.300 Metern: Yoga, Meditation, drei Wanderungen und Wellness auf einer kleinen Boutique-Alpe – mit fünf Terminen von April bis Oktober.",
  "arten": [
    "Yoga-Retreat"
  ],
  "ziel": "Deutschland",
  "region": "Allgäu (Balderschwang)",
  "dauerTage": 3,
  "gruppeMax": 9,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Vom Tal bei Balderschwang steigt ihr gemeinsam zur Köpfle Alpe auf, das Gepäck fährt mit der Materialseilbahn. Oben warten Yogaraum, Sauna, Außenwhirlpool, ein Naturteich und eine Yogaplattform mit Bergblick.",
    "An allen drei Tagen übt ihr Yoga und Meditation. Am zweiten Tag seid ihr rund drei Stunden wandern, danach ist Zeit für Wellness und eine kleine Jause.",
    "Termine und Leitung 2027: 30.4.–2.5. Sina Münch; 26.–28.5. Michaela Mayr; 16.–18.7. Michaela Mayr; 10.–12.9. Sabine Hlous; 8.–10.10. Viktoria Wild."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Aufstieg und Ankommen",
      "text": "12:30 Uhr Treffen im Tal, Aufstieg, Zimmerbezug und Wellness, Yoga und Meditation (17:15–18:45 Uhr), Abendessen."
    },
    {
      "tag": "Tag 2",
      "titel": "Wandern, Yoga und Genuss",
      "text": "Morgen-Yoga, Frühstück, Wanderung (10–13 Uhr), Wellness mit kleiner Jause, Yoga und Meditation (17:15–18:45 Uhr), Abendessen."
    },
    {
      "tag": "Tag 3",
      "titel": "Yoga und Abstieg",
      "text": "Morgen-Yoga, Frühstück, Yoga mit Abschlussrunde (10:30–12 Uhr), gemeinsamer Abstieg um 14 Uhr."
    }
  ],
  "inklusive": [
    "2 Nächte in der gebuchten Zimmerkategorie",
    "Erweiterte Halbpension mit Frühstück, Nachmittagsjause und Abendessen",
    "8 Yogaeinheiten à 45 Minuten",
    "3 Wanderungen einschließlich Auf- und Abstieg",
    "Sauna, Außenwhirlpool und Ruheraum",
    "WLAN und Parkplatz im Tal",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Mittagessen und Brotzeit bei der Ankunft",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-04-30",
      "bis": "2027-05-02",
      "preisDZ": 679,
      "preisEZ": 779
    },
    {
      "von": "2027-05-26",
      "bis": "2027-05-28",
      "preisDZ": 679,
      "preisEZ": 779
    },
    {
      "von": "2027-07-16",
      "bis": "2027-07-18",
      "preisDZ": 679,
      "preisEZ": 779
    },
    {
      "von": "2027-09-10",
      "bis": "2027-09-12",
      "preisDZ": 679,
      "preisEZ": 779
    },
    {
      "von": "2027-10-08",
      "bis": "2027-10-10",
      "preisDZ": 679,
      "preisEZ": 779
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Mindestens 5 Teilnehmende; bei zu wenigen Anmeldungen kann der Veranstalter bis 21 Tage vorher absagen",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "hinweis": "Der Yogakurs ist laut Veranstalter als Präventionskurs zertifiziert. Je nach Krankenkasse bekommst du bis zu 200 € zurück, wenn du an mindestens 80 % des Kurses teilnimmst. Kläre das bitte vor der Buchung mit deiner Kasse. Stand 29.12.2026: nur noch 2 Plätze am 16.–18.7.",
  "essen": "Erweiterte Halbpension: Frühstück, kleine Nachmittagsjause und Abendessen; Mittagessen zahlst du selbst",
  "unterkunft": "Boutique-Alpe auf knapp 1.300 Metern mit Wellnessstadl, Sauna, Außenwhirlpool und Ruheraum",
  "anforderung": "Für Anfänger und Fortgeschrittene; Kondition für Auf- und Abstieg und eine dreistündige Wanderung",
  "bilder": [
    "partner/mayr-45-b5c8b43543e8",
    "partner/mayr-06-b948f8808471",
    "partner/mayr-07-2de070b297ec"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "yoga-wellness-gut-steinbach-chiemgau",
  "titel": "Yoga und Wellness im Gut Steinbach im Chiemgau",
  "kurz": "Drei Tage im Relais & Châteaux Hotel: acht Yogaeinheiten, Meditation, Gehmeditation im Freien und viel Zeit im Spa.",
  "arten": [
    "Yoga-Retreat"
  ],
  "ziel": "Deutschland",
  "region": "Chiemgau (Reit im Winkl)",
  "dauerTage": 3,
  "gruppeMax": 12,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Das Gut Steinbach liegt in Reit im Winkl im Chiemgau. Morgens gibt es Tee im Spa und eine erste Yogaeinheit, am Vormittag Yoga und Gehmeditation, am Abend Yoga und Meditation.",
    "Die Nachmittage sind frei für Pool, Sauna, Massage oder Ruhe. Ein Massagegutschein über 20 € ist enthalten.",
    "Termine und Leitung 2027: 23.–25.4. Bettina Hess; 18.–20.6. Michaela Mayr."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Ankommen und entspannen",
      "text": "Ankunft 14 Uhr mit Begrüßungstee, Wellness, Yoga (17:30–19 Uhr), Drei-Gänge-Menü."
    },
    {
      "tag": "Tag 2",
      "titel": "Yoga, Meditation und Spa",
      "text": "Tee im Spa, Morgen-Yoga, Frühstück, Yoga und Gehmeditation (10–12:30 Uhr), freier Nachmittag, Yoga und Meditation (17:30–19 Uhr), Abendessen."
    },
    {
      "tag": "Tag 3",
      "titel": "Morgenpraxis und Abschluss",
      "text": "Yoga, Frühstück, Yoga mit Atemübungen und Abschlussrunde (10:30–12 Uhr), Heimreise."
    }
  ],
  "inklusive": [
    "2 Nächte in der gebuchten Zimmerkategorie",
    "Halbpension mit Frühstück und Drei-Gänge-Menü",
    "8 Yogaeinheiten à 45 Minuten",
    "Meditation und Atemübungen",
    "Spa-Nutzung, 20 € Massagegutschein, WLAN und Parkplatz",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Mittagessen",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-04-23",
      "bis": "2027-04-25",
      "preisDZ": 759,
      "preisEZ": 879
    },
    {
      "von": "2027-06-18",
      "bis": "2027-06-20",
      "preisDZ": 759,
      "preisEZ": 879
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Mindestens 5 Teilnehmende; bei zu wenigen Anmeldungen kann der Veranstalter bis 21 Tage vorher absagen",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "hinweis": "Der Yogakurs ist laut Veranstalter als Präventionskurs zertifiziert. Je nach Krankenkasse bekommst du bis zu 200 € zurück, wenn du an mindestens 80 % des Kurses teilnimmst. Kläre das bitte vor der Buchung mit deiner Kasse.",
  "essen": "Halbpension: Frühstück und Drei-Gänge-Menü am Abend, auch vegetarisch; Mittagessen zahlst du selbst",
  "unterkunft": "Gut Steinbach, ein Relais & Châteaux Hotel mit Spa, Innenpool und Sauna",
  "anforderung": "Für Anfänger und Fortgeschrittene, keine Vorkenntnisse nötig",
  "bilder": [
    "partner/mayr-11-7dd4c94467ff",
    "partner/mayr-08-2fdf1570e6fd",
    "partner/mayr-14-39b32709255c"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "aerial-yoga-handpan-mallorca",
  "titel": "Aerial Yoga und Handpan auf einer Finca auf Mallorca",
  "kurz": "Fünf Tage Yoga im Tuch mit Meditation, Handpan-Klängen und Gesang, dazu Pool und Finca für eure Gruppe allein.",
  "arten": [
    "Yoga-Retreat"
  ],
  "ziel": "Spanien",
  "region": "Mallorca (Cala Ratjada)",
  "dauerTage": 5,
  "gruppeMax": 10,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Zweimal am Tag übst du im Yogatuch, jeweils 90 Minuten und zum Teil begleitet von Handpan und Gesang. Die Morgeneinheit beginnt mit einer Meditation.",
    "Dazwischen ist viel freie Zeit für Pool, Strand und Spaziergänge. Am letzten Abend gibt es ein Handpan-Konzert unter freiem Himmel.",
    "Bianca Sánchez leitet das Retreat und begleitet die Gruppe den ganzen Tag."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Ankommen",
      "text": "Individuelle Anreise, Begrüßung um 15 Uhr, Aerial Yoga (17–18:30 Uhr), gemeinsames Abendessen."
    },
    {
      "tag": "Tag 2–4",
      "titel": "Aerial Yoga und freie Zeit",
      "text": "Meditation und Aerial Yoga (8–9:30 Uhr), Frühstück, freie Zeit, Mittagsjause, Pool oder Strand, Aerial Yoga (17–18:30 Uhr), Abendessen. Am vierten Abend Handpan-Konzert."
    },
    {
      "tag": "Tag 5",
      "titel": "Abschied",
      "text": "Gemeinsames Frühstück, Check-out um 10 Uhr."
    }
  ],
  "inklusive": [
    "4 Nächte in der gebuchten Zimmerkategorie",
    "7 Aerial-Yoga-Einheiten à 90 Minuten mit Meditation",
    "Handpan-Konzert",
    "Finca, Pool und WLAN",
    "Frühstück, Mittagsjause und Abendessen (über die Essenspauschale, im angezeigten Preis berücksichtigt)",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Flug und Transfer"
  ],
  "termine": [
    {
      "von": "2027-06-09",
      "bis": "2027-06-13",
      "preisDZ": 1079,
      "preisEZ": 1289
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Mindestens 5 Teilnehmende; bei zu wenigen Anmeldungen kann der Veranstalter bis 21 Tage vorher absagen",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "hinweis": "Der angezeigte Preis enthält die verpflichtende Essenspauschale, die du vor Ort zahlst: 729 € Reisepreis im Standard-Doppelzimmer (939 € im Standard-Einzelzimmer) plus 300 bis 350 € je nach Gruppengröße, gerechnet mit dem Höchstbetrag. Reisepreis in anderen Kategorien, jeweils ohne Essen: Superior-Doppelzimmer 829 €, Superior-Einzelzimmer 1.039 €, Deluxe-Zimmer 979 € zu zweit oder 1.199 € allein. Stand 29.12.2026: nur noch 2 Plätze am 9.–13.6.",
  "essen": "Frühstück, Mittagsjause und Abendessen, vegetarisch oder mit Fisch, frisch von einer privaten Köchin",
  "unterkunft": "Finca mit Außenpool, die eure Gruppe für sich allein nutzt",
  "anforderung": "Aerial Yoga für Anfänger und Geübte; bei gesundheitlichen Einschränkungen bitte vorher beim Veranstalter nachfragen",
  "bilder": [
    "partner/mayr-00-c4392c759029",
    "partner/mayr-02-61d94b0b20cb",
    "partner/mayr-04-fa074c4431e4"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "aerial-yoga-finca-mallorca",
  "titel": "Aerial Yoga auf einer Finca auf Mallorca im Oktober",
  "kurz": "Fünf Tage Yoga im Tuch und Meditation auf einer Finca mit Pool, die eure Gruppe für sich allein hat.",
  "arten": [
    "Yoga-Retreat"
  ],
  "ziel": "Spanien",
  "region": "Mallorca (Cala Ratjada)",
  "dauerTage": 5,
  "gruppeMax": 10,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Morgens und am späten Nachmittag übst du eine Stunde im Yogatuch, der Tag beginnt mit einer Meditation. Das Tuch trägt dein Gewicht und hilft dir beim Loslassen.",
    "Am Vormittag kannst du Kräuterbrot, aromatisiertes Wasser oder Räucherbündel selbst machen. Der Nachmittag gehört dir: Pool, Strand oder ein Spaziergang.",
    "Sarah Schönrogg leitet das Retreat und begleitet die Gruppe den ganzen Tag."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Ankommen",
      "text": "Individuelle Anreise, Begrüßung um 15 Uhr, Aerial Yoga (17–18 Uhr), gemeinsames Abendessen."
    },
    {
      "tag": "Tag 2–4",
      "titel": "Aerial Yoga und freie Zeit",
      "text": "Meditation und Aerial Yoga (8–9 Uhr), Frühstück, Kräuterwerkstatt nach Lust und Laune, Mittagsjause, freie Zeit, Aerial Yoga (17–18 Uhr), Abendessen."
    },
    {
      "tag": "Tag 5",
      "titel": "Abschied",
      "text": "Aerial Yoga (8–9 Uhr), Frühstück, Check-out um 10 Uhr."
    }
  ],
  "inklusive": [
    "4 Nächte in der gebuchten Zimmerkategorie",
    "8 Aerial-Yoga-Einheiten",
    "3 Morgenmeditationen",
    "Finca, Pool und WLAN",
    "Frühstück, Mittagsjause und Abendessen (über die Essenspauschale, im angezeigten Preis berücksichtigt)",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Flug und Transfer"
  ],
  "termine": [
    {
      "von": "2027-10-02",
      "bis": "2027-10-06",
      "preisDZ": 959,
      "preisEZ": 1169
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Mindestens 5 Teilnehmende; bei zu wenigen Anmeldungen kann der Veranstalter bis 21 Tage vorher absagen",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "hinweis": "Der angezeigte Preis enthält die verpflichtende Essenspauschale von 230 €, die du vor Ort zahlst: 729 € Reisepreis im Standard-Doppelzimmer (939 € im Standard-Einzelzimmer) plus 230 €. Reisepreis in anderen Kategorien, jeweils ohne Essen: Superior-Doppelzimmer 829 €, Superior-Einzelzimmer 1.039 €, Deluxe-Zimmer 979 € zu zweit oder 1.199 € allein.",
  "essen": "Frühstück, Mittagsjause und Abendessen mit Fisch und Gemüse, vom eigenen Koch",
  "unterkunft": "Finca mit Außenpool, die eure Gruppe für sich allein nutzt",
  "anforderung": "Aerial Yoga für Anfänger und Geübte; bei gesundheitlichen Einschränkungen bitte vorher beim Veranstalter nachfragen",
  "bilder": [
    "partner/mayr-03-b61506071fd8",
    "partner/mayr-04-fa074c4431e4",
    "partner/mayr-02-61d94b0b20cb"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "alpen-auszeit-yoga-koepfle-alpe",
  "titel": "Sanftes Yoga und Wandern im Herbst auf der Köpfle Alpe im Allgäu",
  "kurz": "Drei Oktobertage mit sanftem Yoga, Meditation, drei gemeinsamen Wanderungen und Wellness auf knapp 1.300 Metern.",
  "arten": [
    "Yoga-Retreat"
  ],
  "ziel": "Deutschland",
  "region": "Allgäu (Balderschwang)",
  "dauerTage": 3,
  "gruppeMax": 9,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Ihr trefft euch an der Materialseilbahn, gebt das Gepäck ab und steigt in ein bis eineinhalb Stunden zur Köpfle Alpe auf. Am späten Nachmittag folgt die erste ruhige Yogaeinheit mit Meditation.",
    "Am zweiten Tag wandert ihr rund drei Stunden durch Wald und Wiesen. Danach ist Zeit für Sauna, Außenwhirlpool und Ruheraum.",
    "Rosalie Oktay leitet das Retreat und begleitet die Gruppe den ganzen Tag."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Aufstieg und Ankommen",
      "text": "12:30 Uhr Treffen an der Materialseilbahn, Aufstieg, Zimmerbezug, Wellness, sanftes Yoga und Meditation (17:15–18:45 Uhr), Abendessen."
    },
    {
      "tag": "Tag 2",
      "titel": "Wandern und Wellness",
      "text": "Morgenyoga, Frühstück, Wanderung (10–13 Uhr), Wellness mit kleinem Snack, Yoga und Meditation (17:15–18:45 Uhr), Abendessen."
    },
    {
      "tag": "Tag 3",
      "titel": "Abschluss und Abstieg",
      "text": "Morgenyoga, Frühstück, Yoga mit Abschlussrunde (10:30–12 Uhr), gemeinsamer Abstieg um 14 Uhr."
    }
  ],
  "inklusive": [
    "2 Nächte in der gebuchten Zimmerkategorie",
    "Erweiterte Halbpension mit Frühstück, Nachmittagsjause und Abendessen",
    "5 Yoga- und Meditationseinheiten",
    "3 Wanderungen einschließlich Auf- und Abstieg",
    "Sauna, Außenwhirlpool und Ruheraum",
    "WLAN",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Mittagessen und Brotzeit bei der Ankunft",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-10-15",
      "bis": "2027-10-17",
      "preisDZ": 679,
      "preisEZ": 779
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Mindestens 5 Teilnehmende; bei zu wenigen Anmeldungen kann der Veranstalter bis 21 Tage vorher absagen",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "essen": "Erweiterte Halbpension: Frühstück, kleine Nachmittagsjause und Abendessen; Mittagessen zahlst du selbst",
  "unterkunft": "Boutique-Alpe auf knapp 1.300 Metern mit Wellnessstadl, Sauna, Außenwhirlpool und Ruheraum",
  "anforderung": "Für Anfänger und Fortgeschrittene; Kondition für die Wanderungen nötig",
  "bilder": [
    "partner/mayr-05-6b6fb3864e67",
    "partner/mayr-06-b948f8808471",
    "partner/mayr-07-2de070b297ec"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "yin-yoga-jahresausklang-gut-steinbach",
  "titel": "Yin Yoga zum Jahresausklang im Gut Steinbach im Chiemgau",
  "kurz": "Drei ruhige Tage im November oder Dezember: Yin Yoga, Yoga Nidra bei Kerzenlicht, Gehmeditation und Zeit im Spa.",
  "arten": [
    "Yoga-Retreat",
    "Meditation & Stille"
  ],
  "ziel": "Deutschland",
  "region": "Chiemgau (Reit im Winkl)",
  "dauerTage": 3,
  "gruppeMax": 12,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Zum Ende des Jahres wird es still: lange, ruhige Yogaeinheiten am Abend, Meditation bei Kerzenlicht und morgens ein Tee im Spa, bevor der Tag beginnt.",
    "Am Nachmittag hast du frei für Pool, Sauna oder Massage. Im November verbindet das Programm Yin Yoga mit Pilates, im Dezember mit Meditation.",
    "Termine und Leitung 2027: 12.–14.11. Sabine Hlous (Yin Yoga und Pilates); 10.–12.12. Sabine Hlous (Yin Yoga und Meditation)."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Ankommen",
      "text": "Ankunft 14 Uhr mit Begrüßungstee, Wellness, lange Yogaeinheit (17:30–19 Uhr), Drei-Gänge-Menü."
    },
    {
      "tag": "Tag 2",
      "titel": "Yoga, Gehmeditation und Ruhe",
      "text": "Morgentee und Yoga, Frühstück, Yoga und Gehmeditation im Freien (10–12:30 Uhr), freier Nachmittag, Yin Yoga, Yoga Nidra und Meditation bei Kerzenlicht (17:30–19 Uhr), Abendessen."
    },
    {
      "tag": "Tag 3",
      "titel": "Abschluss",
      "text": "Morgentee und Yoga, Frühstück, Yoga mit Atemübungen und Abschlussrunde (10:30–12 Uhr), Heimreise."
    }
  ],
  "inklusive": [
    "2 Nächte in der gebuchten Zimmerkategorie",
    "Halbpension mit Frühstück und Drei-Gänge-Menü",
    "8 Yogaeinheiten à 45 Minuten",
    "2 Atem- und Meditationseinheiten",
    "Spa-Nutzung, 20 € Massagegutschein, WLAN und Parkplatz",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Mittagessen",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-11-12",
      "bis": "2027-11-14",
      "preisDZ": 759,
      "preisEZ": 879
    },
    {
      "von": "2027-12-10",
      "bis": "2027-12-12",
      "preisDZ": 759,
      "preisEZ": 879
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Mindestens 5 Teilnehmende; bei zu wenigen Anmeldungen kann der Veranstalter bis 21 Tage vorher absagen",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "hinweis": "Der Yogakurs ist laut Veranstalter als Präventionskurs zertifiziert. Je nach Krankenkasse bekommst du bis zu 200 € zurück, wenn du an mindestens 80 % des Kurses teilnimmst. Kläre das bitte vor der Buchung mit deiner Kasse.",
  "essen": "Halbpension: Frühstück und Drei-Gänge-Menü am Abend, auch vegetarisch; Mittagessen zahlst du selbst",
  "unterkunft": "Gut Steinbach, ein Relais & Châteaux Hotel mit Spa, Innenpool und Sauna",
  "anforderung": "Für Anfänger und Fortgeschrittene",
  "bilder": [
    "partner/mayr-08-2fdf1570e6fd",
    "partner/mayr-11-7dd4c94467ff",
    "partner/mayr-14-39b32709255c"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "longevity-auszeit-gut-steinbach",
  "titel": "Longevity-Auszeit im Gut Steinbach: Bewegung, Ruhe und Gesundheitswissen",
  "kurz": "Vier Tage im Chiemgau mit Morgenritualen, Bewegung in der Natur, Atemübungen, Körperreise und drei Vorträgen für den Alltag.",
  "arten": [
    "Meditation & Stille"
  ],
  "ziel": "Deutschland",
  "region": "Chiemgau (Reit im Winkl)",
  "dauerTage": 4,
  "gruppeMax": 12,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Jeder Tag beginnt mit einem achtsamen Morgenritual und Bewegung. Vormittags geht es in Vorträgen um Ernährung, Resilienz und einen gesunden Alltag, am späten Nachmittag um Übungen für Atem und Körper.",
    "Die Zeit dazwischen gehört dir: Natur, Pool, Sauna oder Ruhe.",
    "Frauke Bergemann-Gorski und Renate Nienaber leiten das Retreat und begleiten die Gruppe den ganzen Tag."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Ankommen",
      "text": "Ankunft und Kennenlernen um 13 Uhr, Fragebogen und persönlicher Check laut Programm, freie Zeit, Abendmenü."
    },
    {
      "tag": "Tag 2",
      "titel": "Gesundheit erleben",
      "text": "Morgenritual, Bewegung für den Rücken, Vortrag zu Ernährung und Resilienz, freier Nachmittag, Atemübungen und Meridianmassage (17:15–18:30 Uhr), Abendessen."
    },
    {
      "tag": "Tag 3",
      "titel": "Gesundheit erkennen",
      "text": "Morgenritual, Walking in der Natur, zweiter Vortrag, freie Zeit, Bewegung und Körperreise (17:15–19:15 Uhr), Abendessen."
    },
    {
      "tag": "Tag 4",
      "titel": "Abschluss",
      "text": "Morgenritual, Walking, Frühstück, Abschlussvortrag mit Tipps für zu Hause (10:30–12 Uhr), Heimreise."
    }
  ],
  "inklusive": [
    "3 Nächte in der gebuchten Zimmerkategorie",
    "Halbpension mit Frühstück und Drei-Gänge-Menü",
    "Morgenrituale und 2 Bewegungseinheiten in der Natur",
    "3 Vorträge und praktische Übungen",
    "Persönlicher Check mit Fragebogen",
    "Spa-Nutzung, 20 € Spa-Gutschein, WLAN und Parkplatz",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Mittagessen",
    "Zusätzliche Anwendungen auf Wunsch",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-10-21",
      "bis": "2027-10-24",
      "preisDZ": 1129,
      "preisEZ": 1349
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Mindestens 5 Teilnehmende; bei zu wenigen Anmeldungen kann der Veranstalter bis 21 Tage vorher absagen",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "hinweis": "Vorträge, Check und Anwendungen sind Teil des Programms und ersetzen keine ärztliche Beratung oder Behandlung.",
  "essen": "Halbpension: Frühstück und Drei-Gänge-Menü am Abend, auch vegetarisch; Mittagessen zahlst du selbst",
  "unterkunft": "Gut Steinbach, ein Relais & Châteaux Hotel mit Spa, Innenpool und Sauna",
  "anforderung": "Für Menschen, die sich für Gesundheit, Bewegung und Entspannung interessieren",
  "bilder": [
    "partner/mayr-11-7dd4c94467ff",
    "partner/mayr-08-2fdf1570e6fd",
    "partner/mayr-14-39b32709255c"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "frauen-auszeit-gut-steinbach-chiemgau",
  "titel": "NEXT YOU EXPANSION: Auszeit für Frauen im Gut Steinbach im Chiemgau",
  "kurz": "Vier Tage nur für Frauen: Vorträge und Workshops zu Stress, Hormonen und Selbstbestimmung, Meditation, Spaziergänge und Spa.",
  "arten": [
    "Meditation & Stille"
  ],
  "ziel": "Deutschland",
  "region": "Chiemgau (Reit im Winkl)",
  "dauerTage": 4,
  "gruppeMax": 12,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Im Gut Steinbach nehmt ihr euch vier Tage Zeit für die Fragen, die im Alltag oft untergehen: Was macht Stress mit mir, was prägt mich aus meiner Familie, und wie möchte ich leben?",
    "Dazu gibt es zwei Vorträge, zwei Workshops, gemeinsame Spaziergänge, Meditation und viel freie Zeit für Sauna und Ruhe.",
    "Ann-Katrin Kossendey-Koch leitet das Retreat und begleitet die Gruppe den ganzen Tag."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Ankommen",
      "text": "Begrüßung um 14 Uhr, Kennenlernen bei Kaffee und Kuchen, Vortrag zu Stress und Hormonen (17:15–18:15 Uhr), Meditation, Abendessen."
    },
    {
      "tag": "Tag 2",
      "titel": "Selbstbestimmt leben",
      "text": "Sanfte Bewegung, Frühstück, gemeinsamer Spaziergang, Workshop (13–14:30 Uhr), freie Zeit, Heilstrom-Einheit, Abendessen."
    },
    {
      "tag": "Tag 3",
      "titel": "Ahnenreise",
      "text": "Sanfte Bewegung, Frühstück, gemeinsamer Spaziergang, Vortrag „Ahnenreise“ (13–14:30 Uhr), freie Zeit, meditative Ahnenreise, Abendessen."
    },
    {
      "tag": "Tag 4",
      "titel": "Abschluss",
      "text": "Sanfte Bewegung, Frühstück, Workshop für den Alltag (9:30–10:45 Uhr), Verabschiedung gegen 12 Uhr."
    }
  ],
  "inklusive": [
    "3 Nächte in der gebuchten Zimmerkategorie",
    "Halbpension mit Frühstück und Drei-Gänge-Menü, Kaffee und Kuchen zur Begrüßung",
    "2 Vorträge und 2 Workshops",
    "2 Meditationen und 1 Heilstrom-Einheit",
    "2 gemeinsame Spaziergänge",
    "Spa-Nutzung, 20 € Massagegutschein, WLAN und Parkplatz",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Mittagessen",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-10-06",
      "bis": "2027-10-09",
      "preisDZ": 1049,
      "preisEZ": 1299
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Mindestens 5 Teilnehmende; bei zu wenigen Anmeldungen kann der Veranstalter bis 21 Tage vorher absagen",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "hinweis": "Das Programm gibt Impulse für den Alltag. Es ist keine medizinische Behandlung und ersetzt keine ärztliche Beratung.",
  "essen": "Halbpension: Frühstück und Drei-Gänge-Menü am Abend, auch vegetarisch; Mittagessen zahlst du selbst",
  "unterkunft": "Gut Steinbach, ein Relais & Châteaux Hotel mit Spa, Innenpool und Sauna",
  "anforderung": "Nur für Frauen, die sich für Gesundheit und persönliche Entwicklung interessieren",
  "bilder": [
    "partner/mayr-14-39b32709255c",
    "partner/mayr-08-2fdf1570e6fd",
    "partner/mayr-11-7dd4c94467ff"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "pilates-yoga-wandern-firstalm",
  "titel": "Almtage mit Pilates, Yin Yoga und Wandern auf der Oberen Firstalm",
  "kurz": "Ein Sommerwochenende auf der Alm: Pilates, Yin Yoga, drei Wanderungen und ein gemütlicher Hüttenabend.",
  "arten": [
    "Yoga-Retreat"
  ],
  "ziel": "Deutschland",
  "region": "Bayerische Alpen (Spitzingsee)",
  "dauerTage": 2,
  "gruppeMax": 10,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Am Samstagmorgen steigt ihr vom Spitzingsattel zur Oberen Firstalm auf, das Gepäck wird gebracht. Nach dem Mittagessen folgt eine längere Wanderung mit Einkehr, am Abend Pilates.",
    "Der Sonntag beginnt mit Pilates, bei gutem Wetter draußen. Eine ruhige Einheit aus Yin Yoga und Pilates schließt das Wochenende ab.",
    "Grit Härtel leitet das Retreat und begleitet die Gruppe den ganzen Tag."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Aufstieg, Wandern und Pilates",
      "text": "9:30 Uhr Treffpunkt Parkplatz Spitzingsattel, Aufstieg, Mittagessen, Wanderung mit Einkehr (13–16 Uhr), Pilates (17:30–18:30 Uhr), Hüttenabend."
    },
    {
      "tag": "Tag 2",
      "titel": "Pilates und Yin Yoga",
      "text": "Pilates (7:30–8:45 Uhr), Frühstück, Yin Yoga und Pilates mit Abschlussrunde (10:45–12:30 Uhr), Abstieg um 14 Uhr."
    }
  ],
  "inklusive": [
    "1 Nacht in der gebuchten Zimmerkategorie",
    "Frühstücksbuffet (vegetarisch und vegan möglich)",
    "2 Pilates-Einheiten",
    "1 Einheit Yin Yoga und Pilates",
    "3 Wanderungen einschließlich Auf- und Abstieg",
    "Gepäcktransport zur Alm und WLAN",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Mittagessen und Abendessen",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-07-03",
      "bis": "2027-07-04",
      "preisDZ": 359,
      "preisEZ": 399
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "essen": "Frühstücksbuffet inklusive, vegetarisch und vegan möglich; Mittag- und Abendessen zahlst du selbst",
  "unterkunft": "Renovierte Zimmer mit Hüttencharme auf der Oberen Firstalm auf 1.300 Metern",
  "anforderung": "Für Anfänger und Fortgeschrittene; mittlere Kondition für die Wanderungen",
  "bilder": [
    "partner/mayr-17-23bcaf719c64",
    "partner/mayr-16-4dd7da917e72",
    "partner/mayr-18-fdc044e37766"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "yin-yoga-waldbaden-firstalm",
  "titel": "ROOTS & WINGS: Yin Yoga und Waldbaden auf der Oberen Firstalm",
  "kurz": "Vier Sommertage mit Tanja Seehofer: Yin Yoga, somatische Übungen, Waldbaden, Meditation und Wandern in den Bergen.",
  "arten": [
    "Yoga-Retreat",
    "Meditation & Stille"
  ],
  "ziel": "Deutschland",
  "region": "Bayerische Alpen (Spitzingsee)",
  "dauerTage": 4,
  "gruppeMax": 10,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Morgens beginnt der Tag mit sanftem Achtsamkeitsyoga, bei gutem Wetter draußen. Danach geht es in den Wald: drei Stunden Waldbaden mit somatischen Übungen und Meditation.",
    "Die Nachmittage sind frei. Am frühen Abend folgt Yin Yoga, dann sitzt ihr gemeinsam in der Hütte.",
    "Tanja Seehofer leitet das Retreat und begleitet die Gruppe den ganzen Tag."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Aufstieg und Ankommen",
      "text": "9:30 Uhr Treffpunkt Parkplatz Spitzingsattel, Aufstieg, Mittagessen, kleine Wanderung oder freie Zeit, lange Yin-Yoga-Einheit mit Imaginationsreise (16:30–18:45 Uhr), Hüttenabend."
    },
    {
      "tag": "Tag 2–3",
      "titel": "Waldbaden und Yin Yoga",
      "text": "Achtsamkeitsyoga, Frühstück, Waldbaden mit somatischen Übungen (10:30–13:30 Uhr), Mittagessen, freie Zeit, Yin Yoga (17–18:30 Uhr), Hüttenabend."
    },
    {
      "tag": "Tag 4",
      "titel": "Abschluss und Abstieg",
      "text": "Yin-Yang-Yoga (7:30–9 Uhr), Frühstück, Wanderung mit Waldbaden, Mittagessen mit Abschlussrunde, Abstieg um 14 Uhr."
    }
  ],
  "inklusive": [
    "3 Nächte in der gebuchten Zimmerkategorie",
    "Frühstücksbuffet (vegetarisch und vegan möglich)",
    "6 Yogaeinheiten mit Imaginationsreise",
    "3 Einheiten Waldbaden mit somatischen Übungen",
    "4 Wanderungen einschließlich Auf- und Abstieg",
    "Gepäcktransport zur Alm und WLAN",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Mittagessen und Abendessen",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-08-18",
      "bis": "2027-08-21",
      "preisDZ": 689,
      "preisEZ": 799
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "essen": "Frühstücksbuffet inklusive, vegetarisch und vegan möglich; Mittag- und Abendessen zahlst du selbst",
  "unterkunft": "Renovierte Zimmer mit Hüttencharme auf der Oberen Firstalm auf 1.300 Metern",
  "anforderung": "Für Anfänger und Fortgeschrittene; mittlere Kondition für die Wanderungen",
  "bilder": [
    "partner/mayr-20-45f8cfadca53",
    "partner/mayr-30-52ee7e04189a",
    "partner/mayr-18-fdc044e37766"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "yoga-auszeit-labenbachhof-ruhpolding",
  "titel": "Still werden: Yoga und Meditation auf dem Labenbachhof bei Ruhpolding",
  "kurz": "Drei ruhige Tage im Bauernhaus mit Yoga, Atemübungen, Meditation, einem Spaziergang und Vollpension – im Oktober oder Dezember.",
  "arten": [
    "Yoga-Retreat",
    "Meditation & Stille"
  ],
  "ziel": "Deutschland",
  "region": "Chiemgau (Ruhpolding)",
  "dauerTage": 3,
  "gruppeMax": 18,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Der Labenbachhof ist ein Bauernhaus im Chiemgau mit renovierten Zimmern. Morgens beginnt der Tag mit Meditation oder Gehmeditation im Freien und Atemübungen, danach frühstückt ihr zusammen.",
    "Am zweiten Tag spaziert ihr nach dem Mittagessen gemeinsam zur Kesselalm. Am späten Nachmittag wartet die kleine Sauna. Im Oktober liegt der Schwerpunkt auf Hatha Yoga mit Pilates-Elementen, im Dezember auf Yin Yoga und Faszienyoga.",
    "Termine und Leitung 2027: 1.–3.10. Bettina Hess (Hatha Yoga mit Pilates-Elementen); 3.–5.12. Sabine Hlous (Yin Yoga und Faszienyoga)."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Ankommen",
      "text": "Zimmerbezug ab 15 Uhr, Kennenlernen, Yin Yoga und geführte Meditation (17–18:30 Uhr), Abendessen."
    },
    {
      "tag": "Tag 2",
      "titel": "Yoga, Spaziergang und Sauna",
      "text": "Meditation und Atemübungen, Frühstück, Yoga und Meditation (11–12:30 Uhr), Mittagessen, Spaziergang zur Kesselalm, Sauna oder Ruhe, Abendessen."
    },
    {
      "tag": "Tag 3",
      "titel": "Abschluss",
      "text": "Meditation und Atemübungen, Frühstück, Yoga und Meditation mit Abschlussgespräch (11–13 Uhr), Mittagessen, Heimreise."
    }
  ],
  "inklusive": [
    "2 Nächte in der gebuchten Zimmerkategorie",
    "Vollpension als Buffet, Wasser inklusive",
    "8 Yogaeinheiten à 45 Minuten",
    "Meditation und Atemübungen",
    "Gemeinsamer Spaziergang",
    "Kleine Sauna",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Weitere Getränke",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-10-01",
      "bis": "2027-10-03",
      "preisDZ": 449,
      "preisEZ": 569
    },
    {
      "von": "2027-12-03",
      "bis": "2027-12-05",
      "preisDZ": 449,
      "preisEZ": 569
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "hinweis": "Der Yogakurs ist laut Veranstalter als Präventionskurs zertifiziert. Je nach Krankenkasse bekommst du bis zu 200 € zurück, wenn du an mindestens 80 % des Kurses teilnimmst. Kläre das bitte vor der Buchung mit deiner Kasse.",
  "essen": "Vollpension als Buffet mit vegetarischen und veganen Optionen, Wasser inklusive; andere Getränke kosten extra",
  "unterkunft": "Renovierte Zimmer mit Bad und WC in einem Bauernhaus, dazu Gruppenräume und eine kleine Sauna",
  "anforderung": "Für Anfänger und Fortgeschrittene",
  "bilder": [
    "partner/mayr-21-3efd9c04afba",
    "partner/mayr-53-415c9c84d008",
    "partner/mayr-22-d4b02a1f57df"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "yin-yoga-kloster-sant-salvador-mallorca",
  "titel": "Stille Tage im Kloster Sant Salvador auf Mallorca mit Yin Yoga",
  "kurz": "Fünf Tage auf dem Klosterberg über Felanitx: sanftes Yin Yoga, Meditation, vegetarische Küche und ein weiter Blick über die Insel.",
  "arten": [
    "Yoga-Retreat",
    "Meditation & Stille"
  ],
  "ziel": "Spanien",
  "region": "Mallorca (Felanitx)",
  "dauerTage": 5,
  "gruppeMax": 10,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Ihr wohnt in einfach eingerichteten Klosterzimmern auf dem Berg Sant Salvador. Der Tag beginnt mit einer Morgen- oder Gehmeditation, danach frühstückt ihr gemeinsam.",
    "Mittags und am frühen Abend gibt es sanfte Yogaeinheiten. Dazwischen ist Zeit für Stille, einen Spaziergang, die Klosterkirche oder an einem Nachmittag einen Badeausflug.",
    "Termine und Leitung 2027: 2.–6.5. Sabine Hlous; 10.–14.10. Sabine Hlous."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Ankommen",
      "text": "Individuelle Anreise, Treffen und Vorstellungsrunde um 18 Uhr, Abendessen."
    },
    {
      "tag": "Tag 2–3",
      "titel": "Stille, Yoga und Meditation",
      "text": "Morgen- oder Gehmeditation, Frühstück, sanftes Yoga (11:45–12:30 Uhr), Mittagessen, freie Zeit, sanftes Yoga (17:30–19 Uhr), Abendessen. Am dritten Tag Spaziergang und Besuch der Klosterkirche."
    },
    {
      "tag": "Tag 4",
      "titel": "Yoga und freier Nachmittag",
      "text": "Meditation, Frühstück, sanftes Yoga (11:30–13 Uhr), Mittagessen, freier Nachmittag oder Badeausflug, Abendessen."
    },
    {
      "tag": "Tag 5",
      "titel": "Abschied",
      "text": "Morgenmeditation mit Abschlussrunde, gemeinsames Frühstück, Heimreise."
    }
  ],
  "inklusive": [
    "4 Nächte in der gebuchten Zimmerkategorie",
    "Vegetarische Vollpension",
    "8 Yogaeinheiten à 45 Minuten",
    "Morgen- und Gehmeditation",
    "WLAN und Parkplatz",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Flug und Transfer"
  ],
  "termine": [
    {
      "von": "2027-05-02",
      "bis": "2027-05-06",
      "preisDZ": 889,
      "preisEZ": 989
    },
    {
      "von": "2027-10-10",
      "bis": "2027-10-14",
      "preisDZ": 889,
      "preisEZ": 989
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Mindestens 5 Teilnehmende; bei zu wenigen Anmeldungen kann der Veranstalter bis 21 Tage vorher absagen",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "hinweis": "Für die Anmeldung im Kloster braucht der Veranstalter spätestens zwei Wochen vor der Anreise deine Passdaten. Schick sie bitte nur direkt an ihn, nicht über Retreatwelt. Der Yogakurs ist laut Veranstalter als Präventionskurs zertifiziert. Je nach Krankenkasse bekommst du bis zu 200 € zurück, wenn du an mindestens 80 % des Kurses teilnimmst. Kläre das bitte vor der Buchung mit deiner Kasse, auch weil der Kurs im Ausland stattfindet.",
  "essen": "Vegetarische Vollpension mit Frühstück, Mittag- und Abendessen",
  "unterkunft": "Einfach eingerichtete Klosterzimmer auf dem Berg Sant Salvador mit Panoramablick",
  "anforderung": "Für Anfänger und Fortgeschrittene, die Ruhe und Meditation suchen",
  "bilder": [
    "partner/mayr-24-53f708bb94de",
    "partner/mayr-23-05f91d8f34c1",
    "partner/mayr-25-b8fdb1ba5748"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "somatic-yin-yoga-gut-steinbach",
  "titel": "Somatic Yin Yoga mit Tanja Seehofer im Gut Steinbach im Chiemgau",
  "kurz": "Drei Frühlingstage mit Somatic Yin Yoga, achtsamem Yin-Yang-Flow, Walking mit Atemübungen und Lichtmeditation.",
  "arten": [
    "Yoga-Retreat",
    "Meditation & Stille"
  ],
  "ziel": "Deutschland",
  "region": "Chiemgau (Reit im Winkl)",
  "dauerTage": 3,
  "gruppeMax": 12,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Tanja Seehofer führt dich in Somatic Yin Yoga ein. Morgens übt ihr einen achtsamen Yin-Yang-Flow, bei gutem Wetter draußen.",
    "Am zweiten Tag geht ihr gemeinsam walken und verbindet das mit Atemübungen. Am Abend gibt es eine Lichtmeditation. Der Nachmittag ist frei für das Spa.",
    "Tanja Seehofer leitet das Retreat und begleitet die Gruppe den ganzen Tag."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Ankommen",
      "text": "Ankunft 14 Uhr mit Begrüßungstee, Wellness, Einführung in Somatic Yin Yoga (17:15–19:15 Uhr), Drei-Gänge-Menü."
    },
    {
      "tag": "Tag 2",
      "titel": "Flow, Walking und Lichtmeditation",
      "text": "Yin-Yang-Flow (7:15–8:45 Uhr), Frühstück, Walking mit Atemübungen, freier Nachmittag, Somatic Yin Yoga (17:15–18:45 Uhr), Abendessen, Lichtmeditation um 21 Uhr."
    },
    {
      "tag": "Tag 3",
      "titel": "Abschluss",
      "text": "Yin-Yang-Flow, Frühstück, mentale Reise zum Abschluss (10:30–12 Uhr), Abreise ab 13 Uhr."
    }
  ],
  "inklusive": [
    "2 Nächte in der gebuchten Zimmerkategorie",
    "Halbpension mit Frühstück und Drei-Gänge-Menü",
    "4 Yogaeinheiten und 1 Lichtmeditation",
    "Einführung in Somatic Yin Yoga",
    "Walking mit Atemübungen",
    "Spa-Nutzung, 20 € Massagegutschein, WLAN und Parkplatz",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Mittagessen",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-04-02",
      "bis": "2027-04-04",
      "preisDZ": 759,
      "preisEZ": 939
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Mindestens 5 Teilnehmende; bei zu wenigen Anmeldungen kann der Veranstalter bis 21 Tage vorher absagen",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "essen": "Halbpension: Frühstück und Drei-Gänge-Menü am Abend, auch vegetarisch; Mittagessen zahlst du selbst",
  "unterkunft": "Gut Steinbach, ein Relais & Châteaux Hotel mit Spa, Innenpool und Sauna",
  "anforderung": "Für Anfänger und Fortgeschrittene",
  "bilder": [
    "partner/mayr-30-52ee7e04189a",
    "partner/mayr-14-39b32709255c",
    "partner/mayr-08-2fdf1570e6fd"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "yoga-ayurveda-gut-steinbach",
  "titel": "Yoga und Ayurveda zum Kennenlernen im Gut Steinbach im Chiemgau",
  "kurz": "Drei Tage im Mai mit Yoga, zwei Ayurveda-Vorträgen, Tipps für Ernährung und Alltag, Fuß-Selbstmassage und Spa.",
  "arten": [
    "Yoga-Retreat",
    "Ayurveda"
  ],
  "ziel": "Deutschland",
  "region": "Chiemgau (Reit im Winkl)",
  "dauerTage": 3,
  "gruppeMax": 12,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Du lernst die Grundlagen des Ayurveda kennen, machst einen Konstitutionstest und erfährst, was das für dein Essen und deinen Alltag bedeuten kann. Vorkenntnisse brauchst du nicht.",
    "Dazu kommen sanfte Yogaeinheiten morgens und abends, eine angeleitete Fuß-Selbstmassage und freie Nachmittage im Spa.",
    "Nadine Rothfuss leitet das Retreat und begleitet die Gruppe den ganzen Tag."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Ankommen",
      "text": "Ankunft 14 Uhr, Begrüßungstee und erste Einführung, freie Zeit, sanftes Yoga (17:15–18:45 Uhr), Abendessen, ayurvedische Fuß-Selbstmassage."
    },
    {
      "tag": "Tag 2",
      "titel": "Ayurveda und Yoga",
      "text": "Morgen-Yoga, Frühstück, Yoga und Vortrag mit Konstitutionstest (10–12:30 Uhr), Vortrag zur Ernährung (14 Uhr), Wellness, sanftes Yoga (17:15–18:45 Uhr), Abendessen."
    },
    {
      "tag": "Tag 3",
      "titel": "Für zu Hause",
      "text": "Morgen-Yoga, Frühstück, Yoga und einfache Ayurveda-Werkzeuge für zu Hause (10:30–12:15 Uhr), Heimreise."
    }
  ],
  "inklusive": [
    "2 Nächte in der gebuchten Zimmerkategorie",
    "Halbpension mit Frühstück und Drei-Gänge-Menü",
    "8 Yogaeinheiten à 45 Minuten",
    "2 Ayurveda-Vorträge",
    "Angeleitete ayurvedische Fuß-Selbstmassage",
    "Spa-Nutzung, 20 € Massagegutschein, WLAN und Parkplatz",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Mittagessen",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-05-06",
      "bis": "2027-05-08",
      "preisDZ": 759,
      "preisEZ": 879
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Mindestens 5 Teilnehmende; bei zu wenigen Anmeldungen kann der Veranstalter bis 21 Tage vorher absagen",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "hinweis": "Ayurveda ist kein Ersatz für eine ärztliche Behandlung. Der Yogakurs ist laut Veranstalter als Präventionskurs zertifiziert. Je nach Krankenkasse bekommst du bis zu 200 € zurück, wenn du an mindestens 80 % des Kurses teilnimmst. Kläre das bitte vor der Buchung mit deiner Kasse.",
  "essen": "Halbpension: Frühstück und Drei-Gänge-Menü am Abend, auch vegetarisch; Mittagessen zahlst du selbst",
  "unterkunft": "Gut Steinbach, ein Relais & Châteaux Hotel mit Spa, Innenpool und Sauna",
  "anforderung": "Für Anfänger und Fortgeschrittene, keine Ayurveda-Vorkenntnisse nötig",
  "bilder": [
    "partner/mayr-11-7dd4c94467ff",
    "partner/mayr-14-39b32709255c",
    "partner/mayr-08-2fdf1570e6fd"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "yoga-sup-tegernsee",
  "titel": "Yoga auf dem SUP-Board am Tegernsee",
  "kurz": "Ein Sommerwochenende am See: Yoga am Ufer und auf dem Wasser, Balance-Training und eine gemeinsame SUP-Tour.",
  "arten": [
    "Yoga-Retreat"
  ],
  "ziel": "Deutschland",
  "region": "Tegernsee (Bad Wiessee)",
  "dauerTage": 2,
  "gruppeMax": 12,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Zuerst übt ihr Balance am Ufer, dann geht es mit dem Board aufs Wasser. Am späten Nachmittag macht ihr zusammen eine Tour über den Tegernsee; bei schlechtem Wetter wird daraus eine Wanderung.",
    "Du wohnst in einem Hotel direkt am See mit renovierten Zimmern und Wellnessbereich.",
    "Termine und Leitung 2027: 10.–11.7. Rosalie Oktay; 31.7.–1.8. Sina Münch."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Balance, Yoga und Tour",
      "text": "Ankunft 9 Uhr, Balance-Training und Yoga auf dem SUP (10–12 Uhr), Pause am See, Yoga auf dem SUP (15:30–16:30 Uhr), SUP-Tour bis 18 Uhr, Abendessen."
    },
    {
      "tag": "Tag 2",
      "titel": "Morgenyoga am See",
      "text": "Yoga am See (7:30–8:30 Uhr), Frühstück, Yoga auf dem SUP (11–13 Uhr), Abschied."
    }
  ],
  "inklusive": [
    "1 Nacht in der gebuchten Zimmerkategorie",
    "Großes Frühstücksbuffet",
    "2 Yogaeinheiten am See und 1 Balance-Training",
    "3 Yogaeinheiten auf dem SUP",
    "1 SUP-Tour (bei schlechtem Wetter Wanderung)",
    "Wellnessbereich und WLAN",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "SUP-Miete für beide Tage 120 €, oder du bringst dein eigenes Board mit",
    "Mittagessen und Abendessen",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-07-10",
      "bis": "2027-07-11",
      "preisDZ": 359,
      "preisEZ": 449
    },
    {
      "von": "2027-07-31",
      "bis": "2027-08-01",
      "preisDZ": 359,
      "preisEZ": 449
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Mindestens 5 Teilnehmende; bei zu wenigen Anmeldungen kann der Veranstalter bis 21 Tage vorher absagen",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "hinweis": "Ohne eigenes Board kommen 120 € SUP-Miete zum Preis dazu: 479 € im Doppelzimmer, 569 € im Einzelzimmer.",
  "essen": "Frühstücksbuffet inklusive; Mittag- und Abendessen zahlst du selbst",
  "unterkunft": "Hotel Terrassenhof direkt am Tegernsee mit renovierten Zimmern und Wellnessbereich",
  "anforderung": "Yoga für Anfänger und Fortgeschrittene; du musst schwimmen können. Der Veranstalter nennt außerdem Kondition und Vorkenntnisse auf dem SUP als Voraussetzung. Neu auf dem Board? Frag bitte vorher nach",
  "bilder": [
    "partner/mayr-34-9976948f8d6c",
    "partner/mayr-35-5d99380149ef",
    "partner/mayr-36-a3a3d20c0346"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "yoga-schneeschuhwandern-koepfle-alpe",
  "titel": "Yoga und Schneeschuhwandern auf der Köpfle Alpe im Allgäu",
  "kurz": "Drei Wintertage im Januar: mit Schneeschuhen zur Alpe, acht Yogaeinheiten, Sauna, Whirlpool und Abende am Kamin.",
  "arten": [
    "Yoga-Retreat"
  ],
  "ziel": "Deutschland",
  "region": "Allgäu (Balderschwang)",
  "dauerTage": 3,
  "gruppeMax": 9,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Ihr trefft euch im Tal, gebt das Gepäck an der Materialseilbahn ab und steigt mit Schneeschuhen zur Köpfle Alpe auf. Nach der Ankunft ist Zeit für Sauna und Whirlpool, dann folgt Yin Yoga.",
    "Der zweite Tag gehört dem Yoga und der Ruhe. Abends sitzt ihr am Kamin oder an der Feuerschale.",
    "Sabine Hlous leitet das Retreat und begleitet die Gruppe den ganzen Tag."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Mit Schneeschuhen hinauf",
      "text": "12:30 Uhr Treffen an der Materialseilbahn, Aufstieg mit Schneeschuhen, Zimmerbezug, Wellness, Yin Yoga (17:15–18:45 Uhr), Abendessen."
    },
    {
      "tag": "Tag 2",
      "titel": "Yoga und Winterruhe",
      "text": "Frühstück, Yoga Flow (11–12:30 Uhr), freie Zeit für Spaziergang oder Sauna, Yin Yoga (18–18:45 Uhr), Abendessen, Ausklang am Kamin."
    },
    {
      "tag": "Tag 3",
      "titel": "Abschluss und Abstieg",
      "text": "Morgenyoga, Frühstück, Yoga (11–12:30 Uhr), gemeinsamer Abstieg mit Schneeschuhen um 14 Uhr."
    }
  ],
  "inklusive": [
    "2 Nächte in der gebuchten Zimmerkategorie",
    "Erweiterte Halbpension mit Frühstück, Nachmittagsjause und Abendessen",
    "8 Yogaeinheiten à 45 Minuten",
    "2 Schneeschuhwanderungen (Auf- und Abstieg)",
    "Schneeschuhe und Stöcke",
    "Sauna, Whirlpool und Ruheraum",
    "WLAN und Parkplatz im Tal",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Mittagessen und Brotzeit bei der Ankunft",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-01-17",
      "bis": "2027-01-19",
      "preisDZ": 679,
      "preisEZ": 779
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Mindestens 5 Teilnehmende; bei zu wenigen Anmeldungen kann der Veranstalter bis 21 Tage vorher absagen",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "hinweis": "Der Yogakurs ist laut Veranstalter als Präventionskurs zertifiziert. Je nach Krankenkasse bekommst du bis zu 200 € zurück, wenn du an mindestens 80 % des Kurses teilnimmst. Kläre das bitte vor der Buchung mit deiner Kasse. Stand 29.12.2026: nur noch 2 Plätze am 17.–19.1.",
  "essen": "Erweiterte Halbpension: Frühstück, kleine Nachmittagsjause und Abendessen; Mittagessen zahlst du selbst",
  "unterkunft": "Boutique-Alpe auf knapp 1.300 Metern mit Wellnessstadl, Sauna, Außenwhirlpool und Ruheraum",
  "anforderung": "Für Anfänger und Fortgeschrittene; keine Schneeschuh-Erfahrung nötig, aber genug Kondition",
  "bilder": [
    "partner/mayr-37-aefe796d9f1d",
    "partner/mayr-38-20519cd3752b",
    "partner/mayr-39-6ffc7cc14100"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "yoga-skifahren-koepfle-alpe",
  "titel": "Yoga und Skifahren auf der Köpfle Alpe im Allgäu",
  "kurz": "Vier Tage im März: sanftes Yoga und Meditation, dazu freiwillige Skitage direkt ab der Alpe und Zeit für Sauna und Whirlpool.",
  "arten": [
    "Yoga-Retreat"
  ],
  "ziel": "Deutschland",
  "region": "Allgäu (Balderschwang)",
  "dauerTage": 4,
  "gruppeMax": 9,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Morgens beginnt der Tag mit sanftem Yoga. Danach fahrt ihr von der Köpfle Alpe aus Ski und kehrt unterwegs in Hütten ein. Das Skifahren ist freiwillig.",
    "Am Nachmittag wärmt dich die Sauna auf, am Abend gibt es Yin Yoga und geführte Meditation, danach ein gemeinsames Abendessen.",
    "Sabine Hlous leitet das Retreat und begleitet die Gruppe den ganzen Tag."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Ankommen auf Skiern",
      "text": "11:30 Uhr Treffen im Tal in Skikleidung, gemeinsames Skifahren, Ankunft auf der Alpe um 15:30 Uhr, Wellness, Yin Yoga (18:15–19 Uhr), Abendessen."
    },
    {
      "tag": "Tag 2–3",
      "titel": "Yoga und Skifahren",
      "text": "Sanftes Yoga (8–8:45 Uhr), Frühstück, Skifahren mit Einkehr (11–15 Uhr) oder freie Zeit, Sauna, Yin Yoga und Meditation (17:30–19 Uhr), Abendessen."
    },
    {
      "tag": "Tag 4",
      "titel": "Abschluss",
      "text": "Sanftes Yoga, Frühstück, noch einmal gemeinsam Skifahren, Abreise ab 15 Uhr vom Parkplatz."
    }
  ],
  "inklusive": [
    "3 Nächte in der gebuchten Zimmerkategorie",
    "Erweiterte Halbpension mit Frühstück, Nachmittagsjause und Abendessen",
    "8 Yogaeinheiten à 45 Minuten",
    "Geführte Meditation",
    "Sauna, Außenwhirlpool und Ruhebereich",
    "WLAN und Parkplatz im Tal",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Skipass und Skiausrüstung",
    "Mittagessen",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-03-04",
      "bis": "2027-03-07",
      "preisDZ": 829,
      "preisEZ": 929
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Mindestens 5 Teilnehmende; bei zu wenigen Anmeldungen kann der Veranstalter bis 21 Tage vorher absagen",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "hinweis": "Der Yogakurs ist laut Veranstalter als Präventionskurs zertifiziert. Je nach Krankenkasse bekommst du bis zu 200 € zurück, wenn du an mindestens 80 % des Kurses teilnimmst. Kläre das bitte vor der Buchung mit deiner Kasse. Stand 29.12.2026: nur noch 2 Plätze am 4.–7.3.",
  "essen": "Erweiterte Halbpension: Frühstück, kleine Nachmittagsjause und Abendessen; Mittagessen zahlst du selbst",
  "unterkunft": "Boutique-Alpe auf knapp 1.300 Metern mit Wellnessstadl, Sauna, Außenwhirlpool und Ruheraum",
  "anforderung": "Yoga für Anfänger und Fortgeschrittene; wer mitfährt, muss selbstständig Ski fahren können",
  "bilder": [
    "partner/mayr-41-c842d0401a36",
    "partner/mayr-40-2cee8fa160ba",
    "partner/mayr-39-6ffc7cc14100"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "yoga-wandern-ayurveda-firstalm",
  "titel": "Yoga, Wandern und Ayurveda auf der Oberen Firstalm am Spitzingsee",
  "kurz": "Drei Augusttage auf der Alm: acht Yoga- und Meditationseinheiten, drei Wanderungen und drei Vorträge über Ayurveda im Alltag.",
  "arten": [
    "Yoga-Retreat",
    "Ayurveda"
  ],
  "ziel": "Deutschland",
  "region": "Bayerische Alpen (Spitzingsee)",
  "dauerTage": 3,
  "gruppeMax": 10,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Nach dem Aufstieg vom Spitzingsattel beginnt ihr mit einer langen Yogapraxis. Am Abend folgen Yoga Nidra und eine angeleitete ayurvedische Fuß-Selbstmassage.",
    "Am zweiten Tag wandert ihr am Vormittag. Danach lernst du die Grundlagen des Ayurveda kennen, machst einen Konstitutionstest und hörst, wie sich Ayurveda beim Essen umsetzen lässt.",
    "Nadine Rothfuss leitet das Retreat und begleitet die Gruppe den ganzen Tag."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Aufstieg und Ankommen",
      "text": "10 Uhr Treffpunkt Parkplatz Spitzingsattel, Aufstieg, Mittagessen, Yoga (14–15:30 Uhr), Yoga Nidra (17:45–18:30 Uhr), Abendessen, Fuß-Selbstmassage."
    },
    {
      "tag": "Tag 2",
      "titel": "Wandern und Ayurveda",
      "text": "Yoga Flow, Frühstück, Wanderung (10–11:30 Uhr), Vortrag mit Konstitutionstest, freie Zeit, Vortrag zur Ernährung (16 Uhr), Yoga (17–18:30 Uhr), Abendessen."
    },
    {
      "tag": "Tag 3",
      "titel": "Abschluss und Abstieg",
      "text": "Yoga Flow, Frühstück, Yoga und Ayurveda für zu Hause (10:30–12 Uhr), Mittagessen, Abstieg um 13:30 Uhr."
    }
  ],
  "inklusive": [
    "2 Nächte in der gebuchten Zimmerkategorie",
    "Frühstücksbuffet (vegetarisch und vegan möglich)",
    "8 Yoga- und Meditationseinheiten à 45 Minuten",
    "3 Wanderungen einschließlich Auf- und Abstieg",
    "3 Ayurveda-Vorträge",
    "Angeleitete ayurvedische Selbstmassage",
    "Gepäcktransport zur Alm und WLAN",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Mittagessen und Abendessen",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-08-05",
      "bis": "2027-08-07",
      "preisDZ": 539,
      "preisEZ": 679
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "hinweis": "Ayurveda ist kein Ersatz für eine ärztliche Behandlung. Der Yogakurs ist laut Veranstalter als Präventionskurs zertifiziert. Je nach Krankenkasse bekommst du bis zu 200 € zurück, wenn du an mindestens 80 % des Kurses teilnimmst. Kläre das bitte vor der Buchung mit deiner Kasse.",
  "essen": "Frühstücksbuffet inklusive, vegetarisch und vegan möglich; Mittag- und Abendessen zahlst du selbst",
  "unterkunft": "Renovierte Zimmer mit Hüttencharme auf der Oberen Firstalm auf 1.300 Metern",
  "anforderung": "Für Anfänger und Fortgeschrittene; gute Grundkondition für die Wanderungen",
  "bilder": [
    "partner/mayr-43-6e0077a02513",
    "partner/mayr-20-45f8cfadca53",
    "partner/mayr-18-fdc044e37766"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "yoga-wandern-saalerwirt-suedtirol",
  "titel": "Yoga, Wandern und Naturspa im Saalerwirt in Südtirol",
  "kurz": "Fünf Tage in einem historischen Gasthof: Hatha und Yin Yoga, Meditation, eine lange Bergwanderung und viel Zeit im Naturspa.",
  "arten": [
    "Yoga-Retreat",
    "Meditation & Stille"
  ],
  "ziel": "Italien",
  "region": "Südtirol (Saalen bei St. Lorenzen)",
  "dauerTage": 5,
  "gruppeMax": 13,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Der Tag beginnt mit Kräutertee im Yogaraum, Atemübungen und Meditation. Mittags übt ihr sanftes Hatha Yoga, am frühen Abend Yin Yoga. Dazwischen hast du viel freie Zeit für Wellness, Lesen oder Spaziergänge.",
    "Am dritten Tag wandert ihr gemeinsam in den Südtiroler Bergen, mit zwei bis drei Stunden Gehzeit und einer Pause in der Hütte oder mit Proviant.",
    "Termine und Leitung 2027: 7.–11.7. Bettina Hess; 29.9.–3.10. Sabine Hlous."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Ankommen",
      "text": "Anreise ab 14 Uhr, Kennenlernen, erstes Yoga (16:15–17 Uhr), Wellness, Abendessen."
    },
    {
      "tag": "Tag 2",
      "titel": "Yoga und freie Zeit",
      "text": "Atemübungen und Meditation (8 Uhr), Frühstück, Hatha Yoga (12–12:45 Uhr), freie Zeit, Yin Yoga (17:30–19 Uhr), Abendessen."
    },
    {
      "tag": "Tag 3",
      "titel": "Wandern in den Bergen",
      "text": "Frühstück, lange Wanderung (9:30–15 Uhr), freie Zeit, Yin Yoga (18:15–19 Uhr), Abendessen."
    },
    {
      "tag": "Tag 4",
      "titel": "Yoga und Meditation",
      "text": "Atemübungen und Meditation, Frühstück, Hatha Yoga (12–12:45 Uhr), freie Zeit, Yin Yoga und geführte Meditation (17:30–19 Uhr), Abendessen."
    },
    {
      "tag": "Tag 5",
      "titel": "Abschied",
      "text": "Abschlussrunde bei Tee (7:30–8:30 Uhr), Frühstück, Abreise ab 10:30 Uhr."
    }
  ],
  "inklusive": [
    "4 Nächte in der gebuchten Zimmerkategorie",
    "Halbpension mit Frühstücksbuffet und Abendmenü",
    "8 Yogaeinheiten à 45 Minuten",
    "4 Meditationseinheiten",
    "1 lange Wanderung (2–3 Stunden Gehzeit)",
    "Wellnessbereich, WLAN und Parkplatz",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Mittagessen, Hütteneinkehr und Proviant",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-07-07",
      "bis": "2027-07-11",
      "preisDZ": 1089,
      "preisEZ": 1199
    },
    {
      "von": "2027-09-29",
      "bis": "2027-10-03",
      "preisDZ": 1089,
      "preisEZ": 1199
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Mindestens 5 Teilnehmende; bei zu wenigen Anmeldungen kann der Veranstalter bis 21 Tage vorher absagen",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "hinweis": "Der Yogakurs ist laut Veranstalter als Präventionskurs zertifiziert. Je nach Krankenkasse bekommst du bis zu 200 € zurück, wenn du an mindestens 80 % des Kurses teilnimmst. Kläre das bitte vor der Buchung mit deiner Kasse, auch weil der Kurs im Ausland stattfindet.",
  "essen": "Halbpension mit regionalem Frühstücksbuffet und Abendmenü, vegetarisch und vegan möglich",
  "unterkunft": "Der Saalerwirt, ein historischer Südtiroler Gasthof mit Naturspa, Sauna und Pool",
  "anforderung": "Für Anfänger und Fortgeschrittene; Kondition für die Wanderung",
  "bilder": [
    "partner/mayr-46-f1739679084d",
    "partner/mayr-47-6874f9f51448",
    "partner/mayr-48-ec58216e6644"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "yoga-wandern-firstalm-spitzingsee",
  "titel": "Yoga und Wandern auf der Oberen Firstalm am Spitzingsee",
  "kurz": "Drei Tage auf der Alm mit acht Yogaeinheiten und vier Wanderungen – sieben Termine von Mai bis Oktober mit verschiedenen Yogastilen.",
  "arten": [
    "Yoga-Retreat"
  ],
  "ziel": "Deutschland",
  "region": "Bayerische Alpen (Spitzingsee)",
  "dauerTage": 3,
  "gruppeMax": 10,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Vom Spitzingsattel steigt ihr gemeinsam zur Oberen Firstalm auf, das Gepäck wird gebracht. Nach dem Mittagessen könnt ihr wandern oder ausruhen, dann folgt die erste lange Yogaeinheit.",
    "Am zweiten Tag wandert ihr rund drei Stunden. Je nach Termin liegt der Schwerpunkt auf Hatha, Yin, Vinyasa oder Faszienyoga, an zwei Terminen kommt Waldbaden dazu. Beim Termin mit Sina Münch weicht der Ablauf etwas ab (Yoga in Blöcken von zweimal 45 Minuten).",
    "Termine und Leitung 2027: 27.–29.5. Matthias Nolz (Hatha Yoga mit Waldbaden); 10.–12.6. Viktoria Wild (Hatha und Yin Yoga); 9.–11.7. Matthias Nolz (Hatha Yoga mit Waldbaden); 15.–17.7. Sabine Hlous (Vinyasa und Yin Yoga); 22.–24.7. Viktoria Wild (Hatha und Yin Yoga); 13.–15.8. Bettina Hess (Hatha und Faszienyoga); 7.–9.10. Sina Münch (Vinyasa und Yin Yoga)."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Aufstieg und Yoga",
      "text": "9:30 Uhr Treffpunkt Parkplatz Spitzingsattel, Aufstieg, Mittagessen, Wanderung oder freie Zeit, lange Yogaeinheit (16:30–18:45 Uhr), Hüttenabend."
    },
    {
      "tag": "Tag 2",
      "titel": "Wandern und Yoga",
      "text": "Morgenyoga, Frühstück, Wanderung (10:30–13:30 Uhr), Mittagessen, freie Zeit, Yoga (17–18:30 Uhr), Hüttenabend."
    },
    {
      "tag": "Tag 3",
      "titel": "Abschluss und Abstieg",
      "text": "Morgenyoga (7:30–9 Uhr), Frühstück, freiwillige Wanderung, Mittagessen mit Abschlussrunde, Abstieg um 14 Uhr."
    }
  ],
  "inklusive": [
    "2 Nächte in der gebuchten Zimmerkategorie",
    "Frühstücksbuffet (vegetarisch und vegan möglich)",
    "8 Yogaeinheiten à 45 Minuten",
    "4 Wanderungen einschließlich Auf- und Abstieg",
    "Gepäcktransport zur Alm und WLAN",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Mittagessen und Abendessen",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-05-27",
      "bis": "2027-05-29",
      "preisDZ": 539,
      "preisEZ": 679
    },
    {
      "von": "2027-06-10",
      "bis": "2027-06-12",
      "preisDZ": 539,
      "preisEZ": 679
    },
    {
      "von": "2027-07-09",
      "bis": "2027-07-11",
      "preisDZ": 539,
      "preisEZ": 679
    },
    {
      "von": "2027-07-15",
      "bis": "2027-07-17",
      "preisDZ": 539,
      "preisEZ": 679
    },
    {
      "von": "2027-07-22",
      "bis": "2027-07-24",
      "preisDZ": 539,
      "preisEZ": 679
    },
    {
      "von": "2027-08-13",
      "bis": "2027-08-15",
      "preisDZ": 539,
      "preisEZ": 679
    },
    {
      "von": "2027-10-07",
      "bis": "2027-10-09",
      "preisDZ": 539,
      "preisEZ": 679
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Mindestens 5 Teilnehmende; bei zu wenigen Anmeldungen kann der Veranstalter bis 21 Tage vorher absagen",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "hinweis": "Der Yogakurs ist laut Veranstalter als Präventionskurs zertifiziert. Je nach Krankenkasse bekommst du bis zu 200 € zurück, wenn du an mindestens 80 % des Kurses teilnimmst. Kläre das bitte vor der Buchung mit deiner Kasse.",
  "essen": "Frühstücksbuffet inklusive, vegetarisch und vegan möglich; Mittag- und Abendessen zahlst du selbst",
  "unterkunft": "Renovierte Zimmer mit Hüttencharme auf der Oberen Firstalm auf 1.300 Metern",
  "anforderung": "Für Anfänger und Fortgeschrittene; mittlere Kondition für die Wanderungen",
  "bilder": [
    "partner/mayr-15-9ca698409352",
    "partner/mayr-43-6e0077a02513",
    "partner/mayr-20-45f8cfadca53"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "yoga-winter-saalerwirt-suedtirol",
  "titel": "Yoga und Winter im Saalerwirt in Südtirol, mit freiwilligen Skitagen",
  "kurz": "Fünf Wintertage mit Yoga, Meditation und Naturspa. An zwei Tagen kannst du am Kronplatz mit Ski fahren, rodeln oder einfach ausruhen.",
  "arten": [
    "Yoga-Retreat"
  ],
  "ziel": "Italien",
  "region": "Südtirol (Saalen bei St. Lorenzen)",
  "dauerTage": 5,
  "gruppeMax": 13,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Ihr startet mit einer langen Yogaeinheit und viel Zeit für Sauna und Pool. An zwei Tagen fährt die Gruppe zum Kronplatz; wer nicht Ski fährt, geht spazieren, rodeln oder ins Spa.",
    "Am Tag dazwischen gibt es Yoga am Morgen, am Mittag und am Abend. Dazu kommen freiwillige Vorträge über Longevity und Regeneration.",
    "Sabine Hlous leitet den zertifizierten Yogakurs, Michaela Mayr begleitet die Gruppe den ganzen Tag."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Ankommen",
      "text": "Anreise ab 14 Uhr, Yoga (15–16:45 Uhr), Wellness, Abendessen."
    },
    {
      "tag": "Tag 2",
      "titel": "Schnee oder Spa",
      "text": "Frühstück, freiwilliges Skifahren am Kronplatz oder freie Zeit, Vortrag zu Longevity, sanftes Yoga (18:30–19:15 Uhr), Abendessen."
    },
    {
      "tag": "Tag 3",
      "titel": "Yogatag",
      "text": "Morgenyoga, Frühstück, Hatha und Vinyasa (11:30–13 Uhr), Wellness, Yin Yoga (18:30–19:15 Uhr), Abendessen."
    },
    {
      "tag": "Tag 4",
      "titel": "Schnee und Regeneration",
      "text": "Frühstück, freiwilliges Skifahren oder freie Zeit, Vortrag zur Regeneration, sanftes Yin Yoga (18:30–19:15 Uhr), Abendessen."
    },
    {
      "tag": "Tag 5",
      "titel": "Abschied",
      "text": "Abschlussrunde mit Tee und sanftem Yoga (7:30–8:30 Uhr), Frühstück, Abreise ab 10:30 Uhr."
    }
  ],
  "inklusive": [
    "4 Nächte in der gebuchten Zimmerkategorie",
    "Halbpension mit Frühstücksbuffet und Abendmenü",
    "8 Yogaeinheiten à 45 Minuten",
    "Vorträge zu Longevity und Regeneration",
    "Wellnessbereich, WLAN und Parkplatz",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Mittagessen, Kaffee und Kuchen",
    "Skipass und Skiausrüstung",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-02-24",
      "bis": "2027-02-28",
      "preisDZ": 1089,
      "preisEZ": 1199
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Mindestens 5 Teilnehmende; bei zu wenigen Anmeldungen kann der Veranstalter bis 21 Tage vorher absagen",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "hinweis": "Die Preise gelten für Zimmer der Kategorie Klassik. In der Kategorie Landhaus kostet das Doppelzimmer 1.149 € pro Person, zur Einzelnutzung 1.259 €. Der Yogakurs ist laut Veranstalter als Präventionskurs zertifiziert. Je nach Krankenkasse bekommst du bis zu 200 € zurück, wenn du an mindestens 80 % des Kurses teilnimmst. Kläre das bitte vor der Buchung mit deiner Kasse, auch weil der Kurs im Ausland stattfindet. Stand 29.12.2026: nur noch 2 Plätze am 24.–28.2.",
  "essen": "Halbpension mit regionalem Frühstücksbuffet und Abendmenü, vegetarisch und vegan möglich",
  "unterkunft": "Der Saalerwirt, ein historischer Südtiroler Gasthof mit Naturspa, Sauna und Pool",
  "anforderung": "Yoga für Anfänger und Fortgeschrittene; wer mitfährt, muss selbstständig Ski fahren können",
  "bilder": [
    "partner/mayr-49-6eeb04504342",
    "partner/mayr-50-941c2dbb5766",
    "partner/mayr-51-48916d03c246"
  ]
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "yoga-zumba-labenbachhof-ruhpolding",
  "titel": "Yoga und Zumba auf dem Labenbachhof bei Ruhpolding",
  "kurz": "Drei Tage voller Bewegung im Chiemgau: Yoga am Morgen, Zumba am Nachmittag, eine leichte Wanderung und Vollpension.",
  "arten": [
    "Yoga-Retreat"
  ],
  "ziel": "Deutschland",
  "region": "Chiemgau (Ruhpolding)",
  "dauerTage": 3,
  "gruppeMax": 18,
  "zzglKurtaxe": true,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Der Tag beginnt mit Yoga, am Nachmittag wird getanzt: Zumba mit Musik und danach Stretching. Dazwischen geht ihr gemeinsam eine leichte Wanderung und habt Zeit für euch.",
    "Ihr wohnt in einem Bauernhaus mit renovierten Zimmern und kleiner Sauna. Alle Mahlzeiten sind inklusive.",
    "Termine und Leitung 2027: 16.–18.4. Rosalie Oktay; 12.–14.11. Rosalie Oktay."
  ],
  "verlauf": [
    {
      "tag": "Tag 1",
      "titel": "Ankommen und Zumba",
      "text": "Anreise ab 15:30 Uhr, Zumba (16:30–18 Uhr), Abendessen."
    },
    {
      "tag": "Tag 2",
      "titel": "Yoga, Wandern und Tanzen",
      "text": "Morgenyoga, Frühstück, leichte Wanderung (10–12 Uhr), Mittagessen, freie Zeit, Zumba und Stretching (16–18 Uhr), Abendessen."
    },
    {
      "tag": "Tag 3",
      "titel": "Abschluss",
      "text": "Morgenyoga, Frühstück, Yoga und Stretching mit Abschlussrunde (10:30–12:30 Uhr), Mittagessen, Heimreise."
    }
  ],
  "inklusive": [
    "2 Nächte in der gebuchten Zimmerkategorie",
    "Vollpension als Buffet, Wasser inklusive",
    "5 Yoga- und Zumba-Einheiten",
    "1 leichte Wanderung",
    "Sauna",
    "Ganztägige Begleitung durch die Leitung"
  ],
  "exklusive": [
    "Kurtaxe pro Person und Tag (den Betrag nennt dir der Veranstalter)",
    "Weitere Getränke",
    "An- und Abreise"
  ],
  "termine": [
    {
      "von": "2027-04-16",
      "bis": "2027-04-18",
      "preisDZ": 449,
      "preisEZ": 569
    },
    {
      "von": "2027-11-12",
      "bis": "2027-11-14",
      "preisDZ": 449,
      "preisEZ": 569
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt beim Veranstalter",
    "Anzahlung 20 % nach Reisebestätigung und Sicherungsschein, Rest 30 Tage vor Reiseantritt",
    "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    "Mindestens 5 Teilnehmende; bei zu wenigen Anmeldungen kann der Veranstalter bis 21 Tage vorher absagen",
    "Programmänderungen wegen des Wetters und ein Wechsel der Lehrkraft bei Krankheit sind möglich"
  ],
  "anbieter": {
    "name": "YOGA I ART I TRAVEL – Michaela Mayr GmbH",
    "ueber": "Die Michaela Mayr GmbH aus Bad Wiessee am Tegernsee veranstaltet unter der Marke YOGA I ART I TRAVEL Yoga-Retreats in Bayern, Österreich, Italien, auf Mallorca und in Asien. Eine erfahrene Lehrkraft begleitet jede Gruppe den ganzen Tag. In der eigenen Gästebefragung des Veranstalters über alle Retreats (September 2024 bis Dezember 2026) würden 97,3 % von 328 Gästen wieder mitreisen; die Yogalehrkräfte bekamen 4,90 von 5 Punkten (382 Antworten).",
    "eigenesAngebot": false,
    "web": "michaela-mayr.de"
  },
  "essen": "Vollpension als Buffet mit vegetarischen und veganen Optionen, Wasser inklusive; andere Getränke kosten extra",
  "unterkunft": "Renovierte Zimmer mit Bad und WC in einem Bauernhaus, dazu Gruppenräume und eine kleine Sauna",
  "anforderung": "Für Einsteiger und Erfahrene, die sich gern bewegen",
  "bilder": [
    "partner/mayr-53-415c9c84d008",
    "partner/mayr-52-a30c7d25c914",
    "partner/mayr-22-d4b02a1f57df"
  ]
});
// <<< Michaela Mayr GmbH
// Live 30.12.2026 (Stephan „Go live“): Kolumbien-Frauenreise, Freigabe Nadine Kahle 29.12., eigene Fotos, nur Anfrage.
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "frauenreise-kolumbien-yoga-karibik",
  "mehrbettAnfrage": true,
  "mehrbettPreis": true,
  "titel": "Frauenreise nach Kolumbien: Yoga, Dschungel und Karibik",
  "kurz": "Elf Tage in der Sierra Nevada de Santa Marta mit höchstens fünf Frauen: Yoga am Morgen, Baden im Fluss, ein Besuch in einem Kogi-Dorf und viel freie Zeit.",
  "arten": [
    "Yoga-Retreat"
  ],
  "ziel": "Kolumbien",
  "region": "Sierra Nevada de Santa Marta, Karibikküste",
  "dauerTage": 11,
  "gruppeMax": 5,
  "sprachen": [
    "Deutsch"
  ],
  "beschreibung": [
    "Diese Reise ist für Frauen ab 35, die gern in einer sehr kleinen Gruppe unterwegs sind und Erlebnisse mit Zeit für sich verbinden möchten. Der Morgen beginnt mit Yoga, wenn du magst. Danach wechseln sich gemeinsame Ausflüge mit freien Stunden am Fluss, am Strand oder in der Hängematte ab.",
    "Du wohnst an zwei Orten mitten in der Natur: im Namaste Eco Hostel in Palomino, einem früheren Fischerdorf am Rio Palomino, und in der Teiku Community in El Trompito, einer Gemeinschaft im Dschungel. Beide Unterkünfte sind einfach und liebevoll gestaltet.",
    "Unterwegs wanderst du durch den Regenwald zu einem Dorf der indigenen Kogi und bekommst dort Einblicke in ihr Handwerk und ihre Geschichten. Du begleitest Fischer aus der Region und machst auf einer Bio-Kakaofarm Schokolade selbst. Dazu kommen eine Kakao-Zeremonie, Ecstatic Dance, ein Sound Bath und Ausflüge zu Wasserfällen und Stränden.",
    "Nadine begleitet dich während der ganzen Reise und übersetzt, wenn etwas auf Spanisch oder Englisch stattfindet. Vorher lernt sich die Gruppe bei einem Zoom-Call kennen, nach der Rückkehr gibt es ein weiteres Treffen online."
  ],
  "verlauf": [
    {
      "tag": "Vor der Reise",
      "titel": "Kennenlernen",
      "text": "Zoom-Call mit der Gruppe und Packliste."
    },
    {
      "tag": "Erste Station",
      "titel": "Palomino",
      "text": "Treffpunkt in Santa Marta, von dort Transfer. Unterkunft im Namaste Eco Hostel; Dorf und Strand erreichst du zu Fuß."
    },
    {
      "tag": "Zweite Station",
      "titel": "El Trompito",
      "text": "Unterkunft in der Teiku Community, einer Gemeinschaft im Dschungel in der Nähe von Santa Marta."
    },
    {
      "tag": "Nach der Reise",
      "titel": "Wiedersehen",
      "text": "Weiteres Treffen der Gruppe per Zoom."
    }
  ],
  "inklusive": [
    "10 Übernachtungen in zwei Eco Hostels in der gebuchten Zimmerkategorie",
    "Vegetarische Vollverpflegung und Snacks unterwegs",
    "Transfers zwischen den Stationen, ab dem Treffpunkt in Santa Marta",
    "Yoga am Morgen",
    "Ausflug in ein Kogi-Dorf mit traditionellem Mittagessen",
    "Halbtagesausflug mit Fischern aus der Region",
    "Besuch einer Bio-Kakaofarm",
    "Kakao-Zeremonie, Ecstatic Dance und Sound Bath",
    "Ausflüge zu Wasserfällen und Stränden",
    "Persönliche Begleitung und Übersetzung ins Deutsche",
    "Zoom-Calls vor und nach der Reise, Packliste"
  ],
  "exklusive": [
    "Flüge nach Santa Marta und zurück",
    "Rückweg ab El Trompito (Nähe Santa Marta)",
    "Reiseversicherungen (Auslandskranken- und Reiserücktrittsversicherung)",
    "Persönliche Ausgaben"
  ],
  "termine": [
    {
      "von": "2027-03-12",
      "bis": "2027-03-22",
      "preisDZ": 2450,
      "preisEZ": 2950,
      "frueh": {
        "bis": "2027-01-10",
        "preisDZ": 2050,
        "preisEZ": 2550
      }
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt bei Nadine",
    "Anzahlung 30 % innerhalb von 14 Tagen nach der Buchung, der Rest in zwei Raten, vollständig bis 28. Februar 2027",
    "Rücktritt schriftlich per E-Mail: bis 1. Februar 2027 wird die Anzahlung einbehalten",
    "Rücktritt ab 2. Februar 2027: voller Preis; der Betrag über der Anzahlung kann erlassen werden, wenn eine andere Teilnehmerin den Platz verbindlich übernimmt",
    "Mindestens 2, höchstens 5 Teilnehmerinnen"
  ],
  "anbieter": {
    "name": "Nadine Kahle",
    "ueber": "Nadine Kahle ist Yogalehrerin und reist seit 2022 jedes Jahr nach Kolumbien. Auf dieser Reise zeigt sie ihre Lieblingsorte an der Karibikküste und stellt dir Menschen vor, die ihr dort wichtig sind.",
    "eigenesAngebot": false
  },
  "hinweis": "Preis pro Person mit Unterkunft, Vollverpflegung und Programm, ohne Flüge. Mehrbettzimmer (max. 4 Personen): 2.050 € bis 10. Januar 2027, danach 2.450 €. Einzelzimmer: 2.550 € bis 10. Januar 2027, danach 2.950 €. Doppelzimmer auf Anfrage.",
  "essen": "Vegetarische Vollverpflegung und Snacks unterwegs",
  "unterkunft": "Zwei einfache Eco Hostels in der Natur. Einzel- und Doppelzimmer mit eigenem Bad, im Mehrbettzimmer (max. 4 Personen) geteiltes Bad.",
  "anforderung": "Für Frauen ab 35. Yoga am Morgen ist freiwillig; zum Kogi-Dorf wanderst du durch den Regenwald.",
  "bilder": [
    "partner/nadine-kahle-kolumbien-2-f3010e5a96ee",
    "partner/nadine-kahle-kolumbien-3-abec39c0c68a",
    "partner/nadine-kahle-kolumbien-5-40dfe2041257",
    "partner/nadine-kahle-kolumbien-1-ec813fde4491",
    "partner/nadine-kahle-kolumbien-4-36ca189ec17a"
  ]
});
// Live 30.12.2026 (Stephan „Go live and send“): Fortunaoliva, Freigabe Maria Gildemeister 30.12., eigene Fotos, nur Anfrage.
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "basenfasten-ruegen-yoga-ostsee",
  "titel": "Basenfasten auf Rügen: eine Woche am Meer mit Yoga",
  "kurz": "Sieben Tage im Ostseebad Göhren mit basischer Küche, Yoga und Wanderungen an der Küste. Ihr seid höchstens zehn, Vorkenntnisse brauchst du keine.",
  "arten": [
    "Yoga-Retreat",
    "Meditation & Stille"
  ],
  "ziel": "Deutschland",
  "region": "Rügen, Ostseebad Göhren",
  "dauerTage": 7,
  "gruppeMax": 10,
  "sprachen": [
    "Deutsch"
  ],
  "ohneUnterkunft": true,
  "bilder": [
    "partner/fortunaoliva-ruegen-1-481b94e4ef9a",
    "partner/fortunaoliva-ruegen-2-14be1fa8a741",
    "partner/fortunaoliva-ruegen-3-f6e0d29a422d",
    "partner/fortunaoliva-ruegen-4-9ba404203c9f",
    "partner/fortunaoliva-ruegen-5-b5d7177f13ae"
  ],
  "beschreibung": [
    "Beim Basenfasten verzichtest du nicht auf feste Nahrung, sondern isst fünf Tage lang frisch und basisch. Dazu kommen sanfte Bewegung am Morgen, Yoga und Pilates, Meditation und Wanderungen durch Küste und Wald rund um Göhren. In Workshops und einem Kochkurs lernst du, wie du die basische Küche zu Hause weiterführst.",
    "Zwischen den Programmpunkten bleibt viel Zeit für dich: für die Sauna, einen Spaziergang am Meer oder ein Buch. Alles ist freiwillig, du kannst jederzeit etwas auslassen. Das familiengeführte Inselhotel liegt wenige Gehminuten vom Strand entfernt."
  ],
  "verlauf": [
    {
      "tag": "Vorab",
      "titel": "Online kennenlernen",
      "text": "Treffen per Zoom zum Kennenlernen und Vorbereiten: am 20.02.2027 für März, am 18.09.2027 für den Herbst, jeweils 10 bis 11:30 Uhr."
    },
    {
      "tag": "Montag",
      "titel": "Ankommen",
      "text": "Anreise ab 15 Uhr, um 16:30 Uhr Begrüßung, am Abend Yogilates und Entspannung."
    },
    {
      "tag": "Dienstag bis Samstag",
      "titel": "Fünf Fastentage",
      "text": "Morgens sanfte Bewegung, drei gemeinsame basische Mahlzeiten, Mittagsruhe, dazu im Wechsel Workshops, Kochkurs, Wanderungen, Yoga und Meditation."
    },
    {
      "tag": "Sonntag",
      "titel": "Abschied",
      "text": "Morgenaktivierung, gemeinsames Frühstück und Abreise."
    }
  ],
  "inklusive": [
    "Workshops rund um Basenfasten und Ernährung",
    "Basischer Kochkurs",
    "Yoga, Pilates und Bewegung am Morgen",
    "Meditation und Entspannung",
    "Geführte Küsten- und Waldwanderungen",
    "Online-Vorbereitung, Begleitunterlagen und Leberwickel",
    "Persönliche Begleitung in kleiner Gruppe"
  ],
  "exklusive": [
    "Übernachtung mit basischer Vollverpflegung, Sauna und Infrarotsauna (direkt beim Hotel gebucht)",
    "An- und Abreise",
    "Massagen"
  ],
  "termine": [
    {
      "von": "2027-03-01",
      "bis": "2027-03-07",
      "preisDZ": 445,
      "frueh": {
        "bis": "2027-01-15",
        "preisDZ": 390
      }
    },
    {
      "von": "2027-09-27",
      "bis": "2027-10-03",
      "preisDZ": 445
    }
  ],
  "bedingungen": [
    "Das Seminar buchst du bei Maria, das Zimmer getrennt und direkt beim Inselhotel Rügen",
    "Termin im März: Der Seminarpreis ist innerhalb von 10 Tagen nach der Buchungsbestätigung fällig",
    "Storno für den Termin im März (in Textform, z. B. per E-Mail): bis 8 Wochen vor Beginn 50 %, ab 8 bis 4 Wochen vor Beginn 75 %, ab 4 Wochen vor Beginn oder bei Nichterscheinen 100 % des Gesamtpreises",
    "Wird dein Platz neu vergeben oder stellst du eine Ersatzperson, kann Maria die Stornogebühr ganz oder teilweise erlassen; einen Anspruch darauf gibt es nicht",
    "Für den Termin im Herbst nennt dir Maria die Zahlungs- und Stornobedingungen, bevor du dich verbindlich anmeldest",
    "Höchstens 10 Teilnehmende"
  ],
  "anbieter": {
    "name": "Fortunaoliva – Maria Gildemeister",
    "ueber": "Maria Gildemeister ist Krankenschwester, Ernährungsberaterin, Fastenleiterin und Yoga- und Pilatestrainerin. In ihren kleinen Gruppen verbindet sie basische Ernährung mit Bewegung, Natur und Entspannung.",
    "eigenesAngebot": false,
    "web": "fortunaoliva.com"
  },
  "hinweis": "Seminarpreis pro Person, ohne Zimmer. Frühbucher 390 €: im März bei Anmeldung bis 15.01.2027, solange Plätze frei sind, im Herbst für die ersten vier verbindlichen Anmeldungen. Zimmer mit basischer Vollverpflegung kosten im Einzelzimmer 145 €, im Doppelzimmer 210 € pro Zimmer und Nacht. Im März sind es damit zum Frühbucherpreis ab 1.020 € pro Person im Doppelzimmer.",
  "essen": "Basische Vollverpflegung (im Zimmerpreis des Hotels enthalten)",
  "unterkunft": "Inselhotel Rügen in Göhren, familiengeführt, wenige Gehminuten vom Strand. Einzel- oder Doppelzimmer, direkt beim Hotel gebucht.",
  "anforderung": "Vorkenntnisse brauchst du keine. Alle Programmpunkte sind freiwillig."
});
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "basenfasten-wandern-caputh-schwielowsee",
  "titel": "Basenfasten & Wandern in Caputh am Schwielowsee",
  "kurz": "Fünf Tage mit basischer Küche, Wanderungen, Wildkräutern und Yoga zwischen Seen und Wäldern bei Potsdam. Ohne Übernachtung, Vorkenntnisse brauchst du keine.",
  "arten": [
    "Yoga-Retreat"
  ],
  "ziel": "Deutschland",
  "region": "Brandenburg, Schwielowsee bei Potsdam",
  "dauerTage": 5,
  "gruppeMax": 14,
  "sprachen": [
    "Deutsch"
  ],
  "ohneUnterkunft": true,
  "bilder": [
    "partner/fortunaoliva-caputh-1-55a0e885f32c",
    "partner/fortunaoliva-caputh-2-7f340601a663",
    "partner/fortunaoliva-caputh-3-46d62ea6c185",
    "partner/fortunaoliva-caputh-4-74e888240387"
  ],
  "beschreibung": [
    "Fünf Tage lang isst du frisch und basisch und bist viel draußen unterwegs. Ihr wandert durch die Seen- und Waldlandschaft rund um Caputh und Ferch, lauft barfuß durch den Barfußpark in Beelitz-Heilstätten und sammelt mit Kräuter-Heidi Wildkräuter, aus denen ihr zusammen ein Abendessen kocht. Yogilates, Yoga und Meditation sorgen für den ruhigen Ausgleich.",
    "Eine Mahlzeit am Tag genießt ihr gemeinsam, die übrigen bereitest du mit Rezepten und Mahlzeitenplänen selbst zu. So lernst du nebenbei, wie basische Küche in deinen Alltag passt. Das Programm beginnt jeweils mittags."
  ],
  "verlauf": [
    {
      "tag": "Mittwoch, 19. Mai",
      "titel": "Vorbereitung",
      "text": "Vorbereitungstreffen von 18 bis 20:15 Uhr in Caputh, mit Rezepten, Tagesplänen und Abendspaziergang."
    },
    {
      "tag": "Mittwoch, 26. Mai",
      "titel": "Seen und Wald",
      "text": "Gemeinsames Essen, Workshop zum Basenfasten und Waldwanderung (etwa 12 km)."
    },
    {
      "tag": "Donnerstag, 27. Mai",
      "titel": "Barfuß unterwegs",
      "text": "Basisches Picknick und Nachmittag im Barfußpark Beelitz-Heilstätten."
    },
    {
      "tag": "Freitag, 28. Mai",
      "titel": "Wildkräuter",
      "text": "Wanderung durch die Fercher Wälder (etwa 6 km), Kräuterwanderung und gemeinsames Kochen."
    },
    {
      "tag": "Samstag, 29. Mai",
      "titel": "Caputh und Yogilates",
      "text": "Gemeinsames Essen, Wanderung zur Aussichtsplattform (etwa 4 km), danach Yogilates und Entspannung."
    },
    {
      "tag": "Sonntag, 30. Mai",
      "titel": "Fastenbrechen",
      "text": "Gemeinsames Essen, Workshop zum Fastenbrechen, zum Abschluss Yoga, Atemübungen und Meditation."
    }
  ],
  "inklusive": [
    "Vorbereitungstreffen und persönliche Begleitung",
    "Eine gemeinsame basische Mahlzeit pro Tag",
    "Rezepte und Mahlzeitenpläne für die übrigen Mahlzeiten",
    "Geführte Wanderungen",
    "Kräuterwanderung mit Kräuter-Heidi",
    "Eintritt in den Barfußpark Beelitz-Heilstätten",
    "Yogilates, Yoga und Workshops",
    "Begleitunterlagen und Starterpaket mit basischen Produkten"
  ],
  "exklusive": [
    "Übernachtung",
    "Lebensmittel für die selbst zubereiteten Mahlzeiten",
    "An- und Abreise und Wege vor Ort"
  ],
  "termine": [
    {
      "von": "2027-05-26",
      "bis": "2027-05-30",
      "preisDZ": 495
    }
  ],
  "bedingungen": [
    "Anzahlung 150 € bei der Buchung, erst damit ist dein Platz reserviert; Restbetrag bis 31.01.2027, bei Buchung ab 01.02.2027 der gesamte Betrag sofort nach der Buchungsbestätigung",
    "Storno (in Textform, z. B. per E-Mail): bis einschließlich 31.01.2027 wird die Anzahlung von 150 € einbehalten, danach bis 8 Wochen vor Beginn 50 %, ab 8 bis 4 Wochen vor Beginn 75 %, ab 4 Wochen vor Beginn oder bei Nichterscheinen 100 % des Gesamtpreises",
    "Wird dein Platz neu vergeben oder stellst du eine Ersatzperson, kann Maria die Stornogebühr ganz oder teilweise erlassen; einen Anspruch darauf gibt es nicht",
    "Mindestens 7, höchstens 14 Teilnehmende"
  ],
  "anbieter": {
    "name": "Fortunaoliva – Maria Gildemeister",
    "ueber": "Maria Gildemeister ist Krankenschwester, Ernährungsberaterin, Fastenleiterin und Yoga- und Pilatestrainerin. In ihren kleinen Gruppen verbindet sie basische Ernährung mit Bewegung, Natur und Entspannung.",
    "eigenesAngebot": false,
    "web": "fortunaoliva.com"
  },
  "hinweis": "Preis pro Person ohne Übernachtung: 455 € für die ersten vier verbindlichen Anmeldungen, danach 495 €.",
  "essen": "Eine gemeinsame basische Mahlzeit pro Tag, die übrigen bereitest du nach Rezept selbst zu",
  "unterkunft": "Nicht enthalten. Das Programm beginnt jeweils mittags, du schläfst zu Hause oder in einer eigenen Unterkunft.",
  "anforderung": "Vorkenntnisse brauchst du keine. Die Wanderungen sind etwa 4 bis 12 km lang."
});
// Live 30.12.2026 (Stephan „Go live and send“): Sizilien, Freigabe Marija 29.12., Fotos von ihrer Website (erlaubt), nur Anfrage.
alleReisen.push({
  "buchung": {
    "modus": "anfrage"
  },
  "slug": "yoga-meditation-sizilien-syrakus",
  "titel": "Yoga und Meditation bei Syrakus auf Sizilien",
  "kurz": "Eine Woche mit Yoga und Meditation morgens und abends in einem ruhigen Landhaus bei Syrakus, dazu Ausflüge nach Pantalica, Ortigia, Catania und Ragusa, wenn du magst.",
  "arten": [
    "Yoga-Retreat",
    "Meditation & Stille"
  ],
  "ziel": "Italien",
  "region": "Sizilien, bei Syrakus",
  "dauerTage": 8,
  "gruppeMax": 15,
  "sprachen": [
    "Englisch"
  ],
  "bilder": [
    "partner/my-yogic-adventure-sizilien-1-6035ef056c02",
    "partner/my-yogic-adventure-sizilien-2-7573dfb396d3",
    "partner/my-yogic-adventure-sizilien-3-1bdd61393103",
    "partner/my-yogic-adventure-sizilien-4-92d6c633e2f1",
    "partner/my-yogic-adventure-sizilien-5-947200afc2da"
  ],
  "beschreibung": [
    "Das Thema der Woche heißt „Rising and Falling“: der Rhythmus von Ausdehnen und Zusammenziehen, der sich durch Atem, Körper und Leben zieht. Marija unterrichtet Hatha-Yoga. Dabei geht es um achtsame Bewegung, Körpergefühl und gute Ausrichtung, nicht um perfekte Haltungen. Zu den Stunden gehören auch Pranayama und Meditation. Geübt wird draußen im Garten unter Zitronenbäumen, und die Woche eignet sich für alle Levels.",
    "Ihr wohnt in einem abgeschiedenen Landhaus mit neun Zimmern, jedes mit eigenem Bad, mit Pool und großem Garten. Das Ionische Meer ist etwa 15 Autominuten entfernt, die Altstadt von Syrakus rund eine halbe Stunde. Die Unterkunft ist einfach und gemütlich.",
    "Zwischen den Stunden am Morgen und am Abend kannst du mit der Gruppe Ausflüge machen: durch die Felsengräber von Pantalica wandern, Ortigia und den Dom von Syrakus besuchen, durch die Barockgassen von Ragusa Ibla oder über die Märkte von Catania am Fuß des Ätna gehen. Die Fahrten organisiert Marija für die Gruppe, sie kosten extra. Alles ist freiwillig, du kannst auch einfach ausruhen."
  ],
  "verlauf": [
    {
      "tag": "Morgens",
      "titel": "Yoga im Garten",
      "text": "8 bis 9:30 Uhr Yoga, danach Frühstück."
    },
    {
      "tag": "Tagsüber",
      "titel": "Ausflug oder freie Zeit",
      "text": "Ab 10:30 Uhr Ausflug mit der Gruppe, Strand oder Zeit für dich am Pool."
    },
    {
      "tag": "Abends",
      "titel": "Yoga und Abendessen",
      "text": "18:30 bis 19:30 Uhr Yoga und Meditation, danach gemeinsames Abendessen."
    }
  ],
  "inklusive": [
    "7 Übernachtungen im Landhaus mit Pool",
    "Zwei vegetarische Mahlzeiten am Tag (vegan und glutenfrei auf Wunsch)",
    "Zwei Yoga- und Meditationsstunden am Tag"
  ],
  "exklusive": [
    "Flüge (nächster Flughafen: Catania)",
    "Ausflüge mit Transport und Eintrittskarten",
    "Weitere Speisen und Getränke",
    "Zusätzliche Nächte in Taormina auf Wunsch"
  ],
  "termine": [
    {
      "von": "2027-05-15",
      "bis": "2027-05-22",
      "preisDZ": 900,
      "preisEZ": 1300
    }
  ],
  "bedingungen": [
    "Du fragst unverbindlich über Retreatwelt an; Buchung und Zahlung laufen direkt bei Marija",
    "Die Zahlungs- und Stornobedingungen nennt dir Marija, bevor du dich verbindlich anmeldest",
    "Transfers ab Catania oder Palermo organisiert Marija auf Wunsch",
    "Höchstens 15 Teilnehmende"
  ],
  "anbieter": {
    "name": "My Yogic Adventure – Marija",
    "ueber": "My Yogic Adventure ist ein kleines Projekt der Yogalehrerin Marija. Seit 2016 organisiert sie Yoga- und Meditationsretreats an ruhigen Orten in der Natur, abseits der großen Touristenzentren. Gelernt hat sie bei Lehrerinnen und Lehrern in Indien, Nepal, Sri Lanka, den USA, der Türkei und Serbien.",
    "eigenesAngebot": false,
    "web": "myyogicadventure.com"
  },
  "hinweis": "Preis pro Person für 7 Nächte mit zwei Mahlzeiten und zwei Yogastunden am Tag: Dreibettzimmer 800 €, Doppelzimmer 900 €, Zweibettzimmer mit getrennten Betten 950 €, Einzelzimmer 1.300 €.",
  "essen": "Zwei vegetarische Mahlzeiten am Tag, vegan und glutenfrei auf Wunsch",
  "unterkunft": "Abgeschiedenes Landhaus mit neun Zimmern mit eigenem Bad, Pool und Garten. Einzel-, Doppel-, Zweibett- und Dreibettzimmer.",
  "anforderung": "Für alle Levels, auch wenn du neu anfängst. Alle Stunden und Ausflüge sind freiwillig."
});
// Online-Buchungsgebühr für ALLE Partnerreisen (Stephan 12.12.2026: „Online-Zahlung für alle“).
// Gast zahlt 12 % online an die Svaha (auf den Reisepreis angerechnet), den Rest direkt an den Anbieter.
// Neue Partnerreisen bekommen das automatisch, aber erst mit live: true wird es auf der Seite sichtbar.
// restzahlungTageVorher = Restzahlung laut Bedingungen des Anbieters.
const gebuehrPartner: Record<string, Partial<Buchung>> = {
  'yogareise-nepal-kathmandu-pokhara': { restzahlungTageVorher: 30 },
  'qigong-retreat-kreta-sougia': { restzahlungTageVorher: 30 },
  'qigong-retreat-korfu-arillas': { restzahlungTageVorher: 30 },
  'qigong-und-tanz-zagori': { restzahlungTageVorher: 30 },
  'yoga-retreat-hvar-kroatien': { restzahlungTageVorher: 7 },
  'maha-shivaratri-puttaparthi': { restzahlungTageVorher: 28 }, // spiritup.tours: Restzahlung bis 01.02.2027
  'weihnachten-suedindien-puttaparthi-arunachala': { restzahlungTageVorher: 28 }, // spiritup.tours: Rest ca. 4 Wochen vorher (2026: bis 20.11.)
  'johanna-hector-algarve-embodiment': { restzahlungTageVorher: 28 }, // Johanna per Mail 20.12.2026: Rest bis 4 Wochen vor Beginn
  'buddhas-spuren-dharamsala-bodh-gaya': { restzahlungTageVorher: 28 }, // AGB Bella Spiaggia: Rest spätestens 7 Tage vor Beginn
};
for (const r of alleReisen)
  // live: true für alle Partnerreisen (Stephan 14.12.2026: Anbieter werden informiert, keine Zustimmung abgewartet).
  if (!r.anbieter.eigenesAngebot && !r.buchung) r.buchung = { modus: 'buchen_mit_gebuehr', live: true, ...(gebuehrPartner[r.slug] ?? {}) };

// Abgereiste Termine verschwinden überall: Karten, Filter, Reiseseiten, Preisliste (29.12.2026). Stand = Tag des Builds;
// deploy.yml baut dafür jede Nacht neu. RW_HEUTE (JJJJ-MM-TT) stellt den Tag nur für Tests.
const buildTag = process.env.RW_HEUTE ? new Date(process.env.RW_HEUTE + 'T12:00:00Z') : new Date();
/** Tag des Builds in Berlin (JJJJ-MM-TT). */
export const heute = berlinDate(buildTag);
for (const r of alleReisen) r.termine = r.termine.filter((t) => upcoming(t, buildTag));
const sichtbar = (r: Reise) => !r.nurVorschau || import.meta.env.PUBLIC_BUCHUNG === '1';
/** Reisen ohne kommenden Termin: Ihre alten Adressen leiten auf die Übersicht weiter, bis es neue Termine gibt. */
export const vergangen: Reise[] = alleReisen.filter((r) => sichtbar(r) && r.termine.length === 0);

// Reihenfolge überall = nächster Reisebeginn zuerst (so steht es in den Partnerbedingungen und auf „So arbeiten wir“).
const ersterTermin = (r: Reise) => r.termine.map((t) => t.von).sort()[0];
export const reisen: Reise[] = alleReisen
  .filter((r) => sichtbar(r) && r.termine.length > 0)
  .sort((a, b) => ersterTermin(a).localeCompare(ersterTermin(b)));

// Zimmerangabe zum Preis: „im Doppelzimmer“ bzw. „im eigenen Zimmer“.
export const imZimmer = (r: Reise) => (r.ohneUnterkunft ? 'ohne Unterkunft' : r.eigenesZimmer ? 'im eigenen Zimmer' : r.mehrbettPreis ? 'im Mehrbettzimmer' : 'im Doppelzimmer');
// Kurzform für Karte und Terminliste: „im DZ“, „eigenes Zimmer“, „ohne Unterkunft“.
export const zimmerKurz = (r: Reise) => (r.ohneUnterkunft ? 'ohne Unterkunft' : r.eigenesZimmer ? 'eigenes Zimmer' : r.mehrbettPreis ? 'im Mehrbettzimmer' : 'im DZ');
// Sprachen mit Hauptsprache zuerst; Übersetzung als eigener Zusatz (Stephan 12.12.: Sprache je Reise per Flagge zeigen).
const dativ: Record<string, string> = { Deutsch: 'Deutsche', Englisch: 'Englische', Französisch: 'Französische', Spanisch: 'Spanische', Italienisch: 'Italienische' };
export const uebersetzungText = (r: Reise) => (r.uebersetzung ? `Übersetzung ins ${dativ[r.uebersetzung] ?? r.uebersetzung} auf Anfrage` : '');
export const preisAb = (r: Reise) => Math.min(...r.termine.map((t) => t.preisDZ));
// Public selection data. Never copy a translated price or accept amounts from a request.
export const bookingData = (r: Reise) => ({
  termine: r.termine, dauerTage: r.dauerTage, ohneUnterkunft: !!r.ohneUnterkunft,
  eigenesZimmer: !!r.eigenesZimmer, nurPaare: !!r.nurPaare,
});
export const inquiryDate = (t: Termin) => `${datum(t.von)} – ${datum(t.bis)}`;
export const euro = (n: number) => n.toLocaleString(TAG, { minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }) + ' €';
export const datum = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString(TAG, { day: '2-digit', month: '2-digit', year: 'numeric' });
export const monate = (r: Reise) => [...new Set(r.termine.map((t) => t.von.slice(0, 7)))];

// Kartenbild: wenn es eine 800-px-Fassung gibt (Datei „…-800.jpg“), die nehmen.
import { existsSync } from 'node:fs';
export const klein = (b: string) => (existsSync(`${process.cwd()}/public/img/${b}-800.jpg`) ? `${b}-800` : b);
export const modusVon = (r: Reise): Buchungsmodus => r.buchung?.modus ?? 'anfrage';
// Was die Seite tatsächlich anbietet: Test-Build (PUBLIC_BUCHUNG=1) zeigt alle Modi,
// live nur Reisen mit buchung.live UND gesetztem Live-Endpoint – sonst Anfrage.
export const modusAktiv = (r: Reise): Buchungsmodus => {
  const m = modusVon(r);
  if (site.buchungAktiv) return m;
  return r.buchung?.live && site.endpoints.buchungLive ? m : 'anfrage';
};
export const onlineGebuehrLive = () => reisen.some((r) => modusAktiv(r) === 'buchen_mit_gebuehr');
// Irgendeine Reise ist online buchbar → wir treten als Reisevermittler auf (Texte in Nutzungsbedingungen, FAQ).
export const onlineBuchungLive = () => reisen.some((r) => modusAktiv(r) !== 'anfrage');
export const zeitraum = (t: Termin) => {
  const a = new Date(t.von + 'T12:00:00'), b = new Date(t.bis + 'T12:00:00');
  const m = (d: Date) => d.toLocaleDateString(TAG, { month: 'long' });
  if (a.getFullYear() !== b.getFullYear())
    return `${a.getDate()}. ${m(a)} ${a.getFullYear()} – ${b.getDate()}. ${m(b)} ${b.getFullYear()}`;
  return a.getMonth() === b.getMonth()
    ? `${a.getDate()}.–${b.getDate()}. ${m(b)} ${b.getFullYear()}`
    : `${a.getDate()}. ${m(a)} – ${b.getDate()}. ${m(b)} ${b.getFullYear()}`;
};
export const wochentag = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString(TAG, { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });

for (const r of alleReisen) {
  const keys = new Set<string>();
  for (const t of r.termine) {
    const key = t.von + '/' + t.bis;
    if (keys.has(key) || t.von > t.bis) throw new Error(`Ungültiger Termin: ${r.slug} ${key}`);
    keys.add(key);
    if (t.frueh && (t.frueh.bis > t.von || !!t.frueh.preisEZ !== !!t.preisEZ)) throw new Error(`Frühbuchertarif prüfen: ${r.slug} ${key}`);
  }
}
// Regel: In Reiseangeboten nur echte Fotos – KI-Bilder (img/atmo/) brechen den Build ab.
for (const r of reisen) for (const b of r.bilder)
  if (b.startsWith('atmo/')) throw new Error(`KI-Bild in Reise "${r.slug}": ${b} – in Reiseangeboten sind nur echte Fotos erlaubt.`);
