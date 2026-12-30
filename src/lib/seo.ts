// Strukturierte Daten (JSON-LD) für Google, Bing und KI-Assistenten.
// Alles wird aus den vorhandenen Daten erzeugt – keine Angabe, die nicht auch sichtbar auf der Seite steht.
import { site, veranstalterFuer, veranstalterDerReise } from '../data/site';
import { type Reise, euro, preisAb } from '../data/reisen';
import { durationText } from './duration';
import { TAG } from '../i18n';

export const BASIS = 'https://retreatwelt.de';
export const ORG_ID = `${BASIS}/#organisation`;
export const SITE_ID = `${BASIS}/#website`;
export const STEPHAN_ID = `${BASIS}/ueber-uns/#stephan`;
// Stand der Seiten ohne eigenes Datum (für sitemap lastmod). Bei inhaltlichen Änderungen hochsetzen.
export const STAND = '2026-12-10';

const abs = (pfad: string) => new URL(pfad, BASIS).href;
export const bildUrl = (name: string) => abs(`/img/${name}.jpg`);

export function organisation() {
  const b = site.betreiber;
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: site.name,
    legalName: b.firma,
    url: `${BASIS}/`,
    logo: { '@type': 'ImageObject', url: abs('/logo.png'), width: 512, height: 512 },
    description: 'Verzeichnis spiritueller Reisen und Retreats auf Deutsch: Pilgerreisen, Ayurveda, Meditation, Yoga. Retreatwelt vermittelt den Kontakt zum Veranstalter; bei eigenen Angeboten der Marke MyPalmLeaf ist je nach Termin die Conscious Innovation Lab OÜ oder die Svaha UG Veranstalter.',
    email: b.email,
    address: { '@type': 'PostalAddress', streetAddress: b.strasse, postalCode: b.ort.split(' ')[0], addressLocality: b.ort.split(' ').slice(1).join(' '), addressCountry: 'DE' },
    founder: { '@id': STEPHAN_ID },
    areaServed: ['DE', 'AT', 'CH'],
    knowsLanguage: 'de',
  };
}

export function website() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': SITE_ID,
    name: site.name,
    alternateName: site.domain,
    url: `${BASIS}/`,
    inLanguage: TAG,
    description: site.claim,
    publisher: { '@id': ORG_ID },
  };
}

export function stephan() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': STEPHAN_ID,
    name: 'Stephan Oesterreicher',
    jobTitle: 'Gründer',
    image: abs('/img/stephan.jpg'),
    url: abs('/ueber-uns/'),
    worksFor: { '@id': ORG_ID },
    sameAs: ['https://mypalmleaf.com/'],
  };
}

export type Krume = { name: string; pfad: string };
export function brotkrumen(krumen: Krume[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Startseite', pfad: '/' }, ...krumen].map((k, i) => ({
      '@type': 'ListItem', position: i + 1, name: k.name, item: abs(k.pfad),
    })),
  };
}

export type Frage = { frage: string; antwort: string };
export function faqSeite(fragen: Frage[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: fragen.map((f) => ({ '@type': 'Question', name: f.frage, acceptedAnswer: { '@type': 'Answer', text: f.antwort } })),
  };
}

// Veranstalter: bei eigenen Angeboten (Marke MyPalmLeaf) site.veranstalterEigen, sonst der Anbieter selbst.
// von = Reisebeginn des Termins: eigene Reisen haben je Termin einen anderen Veranstalter (OÜ bis Januar 2027, danach Svaha).
function veranstalter(r: Reise, von: string = r.termine[0].von) {
  return r.anbieter.eigenesAngebot
    ? (() => { const v = veranstalterFuer(von); return { '@type': 'Organization', name: v.firma, brand: { '@type': 'Brand', name: r.anbieter.name }, address: { '@type': 'PostalAddress', streetAddress: v.strasse, postalCode: v.ort.split(' ')[0], addressLocality: v.ort.split(' ').slice(1).join(' '), addressCountry: v.landCode }, url: `${BASIS}/` }; })()
    : { '@type': 'Organization', name: r.anbieter.name, ...(r.anbieter.web ? { url: /^https?:\/\//.test(r.anbieter.web) ? r.anbieter.web : `https://${r.anbieter.web}` } : {}) };
}

export function reiseLd(r: Reise) {
  const url = abs(`/reisen/${r.slug}/`);
  const angebot = (preis: number, name: string, von: string) => ({
    '@type': 'Offer', name: `${r.termine.some((t) => t.frueh) ? 'Regulär · ' : ''}${name}`, price: preis, priceCurrency: 'EUR', url: `${url}#buchen`,
    validThrough: r.buchung?.buchungsschluss, eligibleRegion: ['DE', 'AT', 'CH'], seller: veranstalter(r, von),
  });
  const preise = r.termine.flatMap((t) => t.preisEZ && t.preisEZ !== t.preisDZ ? [t.preisDZ, t.preisEZ] : [t.preisDZ]);
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    '@id': `${url}#reise`,
    name: r.titel,
    description: `${r.kurz} Dauer: ${durationText(r)}. Begleitsprache: ${r.sprachen.join(', ')}.${r.gruppeMax ? ` Höchstens ${r.gruppeMax} Personen.` : ''}`,
    url,
    image: r.bilder.slice(0, 3).map(bildUrl),
    touristType: r.arten,
    // Wechselt der Veranstalter zwischen den Terminen, steht er nur bei den einzelnen Angeboten (seller).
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
      name: `${r.titel} (${t.von} bis ${t.bis})`,
      departureTime: t.von,
      arrivalTime: t.bis,
      offers: t.preisEZ && t.preisEZ !== t.preisDZ
        ? [angebot(t.preisDZ, r.nurPaare ? 'Doppelzimmer für zwei, Preis pro Person' : r.eigenesZimmer ? 'Eigenes Zimmer, Preis pro Person' : r.mehrbettPreis ? 'Mehrbettzimmer, Preis pro Person' : 'Doppelzimmer, Preis pro Person', t.von), angebot(t.preisEZ, 'Einzelzimmer', t.von)]
        : [angebot(t.preisDZ, r.ohneUnterkunft ? 'Preis pro Person ohne Unterkunft' : r.eigenesZimmer ? 'Eigenes Zimmer, Preis pro Person' : 'Preis pro Person', t.von)],
    })),
  };
}

// Gesamtpreis-Spanne für die Kurzbeschreibung in Suchergebnissen
export const preisText = (r: Reise) => `${r.termine.some((t) => t.frueh) ? 'regulär ' : ''}ab ${euro(preisAb(r))}`;

// Meta-Description für Reiseseiten: harte Fakten zuerst (Dauer, Region, Preis), dann der Kurztext; max. ~160 Zeichen.
export function reiseBeschreibung(r: Reise) {
  const kopf = `${durationText(r)} ${r.region}, ${preisText(r)} p. P.${r.gruppeMax ? `, max. ${r.gruppeMax} Personen` : ''}. `;
  const rest = 158 - kopf.length;
  const kurz = r.kurz.length <= rest ? r.kurz : r.kurz.slice(0, rest - 2).replace(/\s\S*$/, '') + ' …';
  return kopf + kurz;
}
