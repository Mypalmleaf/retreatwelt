// Sprachen (Stephan 12.12.2026: Retreatwelt zweisprachig Deutsch + Englisch, Marke bleibt „Retreatwelt“).
// Deutsch bleibt ohne Präfix (retreatwelt.de/reisen/ …), Englisch unter /en/ mit englischen Pfaden.
// Regeln:
//  - Sprache/Region nur hier festlegen, nie 'de-DE' / 'en-GB' direkt in Seiten.
//  - Jede deutsche Seite hat ihr Gegenstück über gegenstueck(); neue Seiten unten in PFADE eintragen.
//  - /fr/, /it/, /es/, /nl/, /pl/ bleiben reserviert (Build-Wächter src/integrations/sprach-pfade.mjs).
//  - Datum, Zahl, Preis: Helfer aus src/data/reisen.ts (Deutsch) bzw. src/data/en/helfer.ts (Englisch).
export const sprachen = {
  de: { lang: 'de', tag: 'de-DE', og: 'de_DE', name: 'Deutsch', kurz: 'DE' },
  en: { lang: 'en', tag: 'en-GB', og: 'en_GB', name: 'English', kurz: 'EN' },
} as const;
export type Sprache = keyof typeof sprachen;
export const STANDARD: Sprache = 'de';
export const RESERVIERT = ['fr', 'it', 'es', 'nl', 'pl'] as const;
export const AKTIV = sprachen[STANDARD];
export const TAG = AKTIV.tag;
export const TAG_EN = sprachen.en.tag;

/** Sprache einer Seite aus ihrem Pfad. */
export const spracheVon = (pfad: string): Sprache => (pfad === '/en' || pfad.startsWith('/en/') ? 'en' : 'de');

// Feste Seiten: deutscher Pfad → englischer Pfad.
export const PFADE: Record<string, string> = {
  '/': '/en/',
  '/reisen/': '/en/trips/',
  '/ratgeber/': '/en/guides/',
  '/so-funktionierts/': '/en/how-it-works/',
  '/so-arbeiten-wir/': '/en/how-we-work/',
  '/ueber-uns/': '/en/about/',
  '/fuer-anbieter/': '/en/for-providers/',
  '/partnerbedingungen/': '/en/partner-terms/',
  '/impressum/': '/en/imprint/',
  '/datenschutz/': '/en/privacy/',
  '/nutzungsbedingungen/': '/en/terms/',
  '/buchung/danke/': '/en/booking/thank-you/',
  '/retreat-finder/': '/en/retreat-finder/',
};
// Themenseiten (src/data/themen.ts ↔ src/data/en/themen.ts): deutscher Slug → englischer Slug.
export const THEMEN_SLUGS: Record<string, string> = {
  pilgerreisen: 'pilgrimages',
  indien: 'india',
  'pilgerreise-suedindien': 'pilgrimage-south-india',
  'ayurveda-kur-indien': 'ayurveda-cure-india',
};
// Ratgeber (src/pages/ratgeber/*.md ↔ src/pages/en/guides/*.md): deutscher Slug → englischer Slug.
export const RATGEBER_SLUGS: Record<string, string> = {
  'allein-ins-retreat': 'solo-retreat',
  'ashram-indien': 'ashram-india',
  'ayurveda-indien-oder-sri-lanka': 'ayurveda-india-or-sri-lanka',
  'ayurveda-kur-kerala': 'ayurveda-cure-kerala',
  'erstes-retreat': 'first-retreat',
  'fuenf-elemente-tempel-suedindien': 'five-elements-temples-south-india',
  'kloster-auf-zeit': 'monastery-stay',
  'navagraha-tempel-kumbakonam': 'navagraha-temples-kumbakonam',
  'palmblattbibliothek-indien-besuchen': 'visiting-palm-leaf-library-india',
  'pilgerreise-indien': 'pilgrimage-india',
  'retreat-auf-spende': 'donation-based-retreats',
  'retreat-kosten': 'retreat-costs',
  'schweigeretreat-deutschland': 'silent-retreat-germany',
  'serioeses-retreat-erkennen': 'how-to-spot-a-trustworthy-retreat',
  'tiruvannamalai-arunachala': 'tiruvannamalai-arunachala',
  visionssuche: 'vision-quest',
  'yogareise-mallorca': 'yoga-retreat-mallorca',
};
const umkehren = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).map(([a, b]) => [b, a]));
const PFADE_DE = umkehren(PFADE), THEMEN_DE = umkehren(THEMEN_SLUGS), RATGEBER_DE = umkehren(RATGEBER_SLUGS);

/** Englischer Pfad zu einem deutschen Pfad (oder null, wenn es keine englische Fassung gibt). */
export function pfadEn(de: string): string | null {
  if (PFADE[de]) return PFADE[de];
  let m = de.match(/^\/reisen\/([^/]+)\/$/);
  if (m) return `/en/trips/${m[1]}/`;
  m = de.match(/^\/ratgeber\/([^/]+)\/$/);
  if (m) return RATGEBER_SLUGS[m[1]] ? `/en/guides/${RATGEBER_SLUGS[m[1]]}/` : null;
  m = de.match(/^\/([^/]+)\/$/);
  if (m && THEMEN_SLUGS[m[1]]) return `/en/${THEMEN_SLUGS[m[1]]}/`;
  return null;
}
/** Deutscher Pfad zu einem englischen Pfad (oder null). */
export function pfadDe(en: string): string | null {
  if (PFADE_DE[en]) return PFADE_DE[en];
  let m = en.match(/^\/en\/trips\/([^/]+)\/$/);
  if (m) return `/reisen/${m[1]}/`;
  m = en.match(/^\/en\/guides\/([^/]+)\/$/);
  if (m) return RATGEBER_DE[m[1]] ? `/ratgeber/${RATGEBER_DE[m[1]]}/` : null;
  m = en.match(/^\/en\/([^/]+)\/$/);
  if (m && THEMEN_DE[m[1]]) return `/${THEMEN_DE[m[1]]}/`;
  return null;
}
/** Gegenstück einer Seite in der anderen Sprache. */
export const gegenstueck = (pfad: string) => (spracheVon(pfad) === 'en' ? pfadDe(pfad) : pfadEn(pfad));
/** Link in der Zielsprache für einen deutschen Pfad – fällt auf die Startseite zurück. */
export const link = (de: string, s: Sprache) => (s === 'de' ? de : pfadEn(de) ?? '/en/');

// Werte aus den Reisedaten (Art, Land, Sprache) auf Englisch. Fehlt ein Wort, bleibt das deutsche stehen
// – der Build-Wächter in src/data/en/reisen.ts meldet es.
export const WOERTER_EN: Record<string, string> = {
  // Arten (src/data/site.ts arten)
  Pilgerreise: 'Pilgrimage', 'Yoga-Retreat': 'Yoga retreat', 'Meditation & Stille': 'Meditation & silence',
  Ayurveda: 'Ayurveda', 'Natur & Schamanismus': 'Nature & shamanism', 'Mantra & Kirtan': 'Mantra & kirtan',
  // Sprachen
  Deutsch: 'German', Englisch: 'English', Französisch: 'French', Spanisch: 'Spanish', Italienisch: 'Italian',
  Griechisch: 'Greek', Nepali: 'Nepali', Tamil: 'Tamil', Hindi: 'Hindi',
  // Länder
  Indien: 'India', Spanien: 'Spain', Portugal: 'Portugal', Nepal: 'Nepal', Griechenland: 'Greece',
  Deutschland: 'Germany', Ägypten: 'Egypt', Irland: 'Ireland', Österreich: 'Austria', Schweiz: 'Switzerland',
  Italien: 'Italy', Frankreich: 'France', Kroatien: 'Croatia', Sri: 'Sri', 'Sri Lanka': 'Sri Lanka', Bali: 'Bali', Indonesien: 'Indonesia', Tibet: 'Tibet', Kolumbien: 'Colombia', Chinesisch: 'Chinese', Tibetisch: 'Tibetan',
};
export const wortEn = (w: string) => WOERTER_EN[w] ?? w;
