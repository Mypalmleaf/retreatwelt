// Englische Fassungen der seitenbezogenen JSON-LD-Helfer aus src/lib/seo.ts (Stephan 12.12.2026).
// Sprachneutrale Teile (IDs, organisation, website, stephan, bildUrl) werden unverändert weitergereicht.
// Regel wie im Deutschen: keine Angabe, die nicht auch sichtbar auf der Seite steht.
import { veranstalterFuer, veranstalterDerReise } from '../../data/site';
import { type Reise, preisAb } from '../../data/reisen';
import { durationText } from '../duration';
import { TAG_EN } from '../../i18n';
import { BASIS, bildUrl, type Krume, type Frage } from '../seo';
import { euro } from '../../data/en/helfer';

export { BASIS, ORG_ID, SITE_ID, STEPHAN_ID, STAND, bildUrl, organisation, website, stephan } from '../seo';
export type { Krume, Frage } from '../seo';

const abs = (pfad: string) => new URL(pfad, BASIS).href;

/** Brotkrumen mit englischer Startseite (/en/). Pfade bitte als englische Pfade übergeben. */
export function brotkrumen(krumen: Krume[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', pfad: '/en/' }, ...krumen].map((k, i) => ({
      '@type': 'ListItem', position: i + 1, name: k.name, item: abs(k.pfad),
    })),
  };
}

export function faqSeite(fragen: Frage[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: TAG_EN,
    mainEntity: fragen.map((f) => ({ '@type': 'Question', name: f.frage, acceptedAnswer: { '@type': 'Answer', text: f.antwort } })),
  };
}

function veranstalter(r: Reise, von: string = r.termine[0].von) {
  return r.anbieter.eigenesAngebot
    ? (() => { const v = veranstalterFuer(von); return { '@type': 'Organization', name: v.firma, brand: { '@type': 'Brand', name: r.anbieter.name }, address: { '@type': 'PostalAddress', streetAddress: v.strasse, postalCode: v.ort.split(' ')[0], addressLocality: v.ort.split(' ').slice(1).join(' '), addressCountry: v.landCode }, url: `${BASIS}/en/` }; })()
    : { '@type': 'Organization', name: r.anbieter.name, ...(r.anbieter.web ? { url: /^https?:\/\//.test(r.anbieter.web) ? r.anbieter.web : `https://${r.anbieter.web}` } : {}) };
}

/** TouristTrip für eine englische Reiseseite; r kommt aus src/data/en/reisen.ts. */
export function reiseLd(r: Reise) {
  const url = abs(`/en/trips/${r.slug}/`);
  const angebot = (preis: number, name: string, von: string) => ({
    '@type': 'Offer', name: `${r.termine.some((t) => t.frueh) ? 'Standard rate · ' : ''}${name}`, price: preis, priceCurrency: 'EUR', url: `${url}#buchen`,
    validThrough: r.buchung?.buchungsschluss, eligibleRegion: ['DE', 'AT', 'CH'], seller: veranstalter(r, von),
  });
  const preise = r.termine.flatMap((t) => t.preisEZ && t.preisEZ !== t.preisDZ ? [t.preisDZ, t.preisEZ] : [t.preisDZ]);
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    '@id': `${url}#reise`,
    inLanguage: TAG_EN,
    name: r.titel,
    description: `${r.kurz} Duration: ${durationText(r, true)}. Language: ${r.sprachen.join(', ')}.${r.gruppeMax ? ` Maximum ${r.gruppeMax} people.` : ''}`,
    url,
    image: r.bilder.slice(0, 3).map(bildUrl),
    touristType: r.arten,
    ...(veranstalterDerReise(r.termine).length === 1 || !r.anbieter.eigenesAngebot ? { provider: veranstalter(r) } : {}),
    itinerary: {
      '@type': 'ItemList',
      numberOfItems: r.verlauf.length,
      itemListElement: r.verlauf.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: `${t.tag}: ${t.titel}`, description: t.text })),
    },
    offers: {
      '@type': 'AggregateOffer', priceCurrency: 'EUR', lowPrice: Math.min(...preise), highPrice: Math.max(...preise),
      offerCount: preise.length, url: `${url}#buchen`,
    },
    subTrip: r.termine.map((t) => ({
      '@type': 'Trip',
      name: `${r.titel} (${t.von} to ${t.bis})`,
      departureTime: t.von,
      arrivalTime: t.bis,
      offers: t.preisEZ && t.preisEZ !== t.preisDZ
        ? [angebot(t.preisDZ, r.nurPaare ? 'Double room for two, price per person' : r.eigenesZimmer ? 'Own room, price per person' : r.mehrbettPreis ? 'Shared room, price per person' : 'Double room, price per person', t.von), angebot(t.preisEZ, 'Single room', t.von)]
        : [angebot(t.preisDZ, r.ohneUnterkunft ? 'Price per person without accommodation' : r.eigenesZimmer ? 'Own room, price per person' : 'Price per person', t.von)],
    })),
  };
}

/** "from €1,560" */
export const preisText = (r: Reise) => `${r.termine.some((t) => t.frueh) ? 'standard rate ' : ''}from ${euro(preisAb(r))}`;

/** Meta description: hard facts first (duration, region, price), then the short text; max. ~160 characters. */
export function reiseBeschreibung(r: Reise) {
  const kopf = `${durationText(r, true)} ${r.region}, ${preisText(r)} per person${r.gruppeMax ? `, max. ${r.gruppeMax} people` : ''}. `;
  const rest = 158 - kopf.length;
  const kurz = r.kurz.length <= rest ? r.kurz : r.kurz.slice(0, rest - 2).replace(/\s\S*$/, '') + ' …';
  return kopf + kurz;
}
