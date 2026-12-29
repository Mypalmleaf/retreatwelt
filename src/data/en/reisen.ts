// Englische Reisedaten (Stephan 12.12.2026). Je Reise eine Datei src/data/en/reisen/<slug>.json mit den
// übersetzten Textfeldern; alles andere (Termine, Preise, Bilder, Buchung) kommt aus src/data/reisen.ts.
// Neue deutsche Reise ohne englische Datei → erscheint nicht auf /en/ und der Build meldet es (Warnung).
import { reisen as reisenDe, vergangen as vergangenDe, type Reise, type Tag, type Leitung } from '../reisen';
import { wortEn } from '../../i18n';

export type ReiseEn = {
  titel: string; kurz: string; region?: string; beschreibung: string[];
  verlauf: Tag[]; inklusive: string[]; exklusive: string[]; bedingungen: string[];
  anbieterUeber: string; hinweis?: string; rechtshinweis?: string; essen?: string; unterkunft?: string; anforderung?: string; begleitungText?: string;
  passt?: string[]; nichtFuer?: string[];
  leitung?: { rolle: string; bio: string; fotoAlt?: string }[];
  bildAlt?: string[];
  faq?: { frage: string; antwort: string }[];
};

const dateien = import.meta.glob<ReiseEn>('./reisen/*.json', { eager: true, import: 'default' });
const text: Record<string, ReiseEn> = Object.fromEntries(
  Object.entries(dateien).map(([f, d]) => [f.split('/').pop()!.replace('.json', ''), d]),
);

const uebersetzen = (r: Reise, e: ReiseEn): Reise => ({
  ...r,
  titel: e.titel,
  kurz: e.kurz,
  region: e.region ?? r.region,
  ziel: wortEn(r.ziel),
  arten: r.arten.map(wortEn),
  sprachen: r.sprachen.map(wortEn),
  beschreibung: e.beschreibung,
  verlauf: e.verlauf,
  inklusive: e.inklusive,
  exklusive: e.exklusive,
  bedingungen: e.bedingungen,
  hinweis: e.hinweis,
  rechtshinweis: e.rechtshinweis,
  essen: e.essen ?? undefined,
  unterkunft: e.unterkunft ?? undefined,
  anforderung: e.anforderung ?? undefined,
  begleitungText: e.begleitungText,
  passt: e.passt,
  nichtFuer: e.nichtFuer,
  faq: e.faq,
  anbieter: { ...r.anbieter, ueber: e.anbieterUeber },
  leitung: r.leitung?.map((l: Leitung, i) => ({
    ...l,
    rolle: e.leitung?.[i]?.rolle ?? l.rolle,
    bio: e.leitung?.[i]?.bio ?? l.bio,
    fotoAlt: e.leitung?.[i]?.fotoAlt ?? l.fotoAlt,
    sprachen: l.sprachen.map(wortEn),
  })),
});

const fehlend = reisenDe.filter((r) => !text[r.slug]).map((r) => r.slug);
if (fehlend.length) console.warn(`[en] Reisen ohne englische Fassung (nicht auf /en/): ${fehlend.join(', ')}`);

/** Reisen mit englischer Fassung, gleiche Reihenfolge wie Deutsch. */
export const reisen: Reise[] = reisenDe.filter((r) => text[r.slug]).map((r) => uebersetzen(r, text[r.slug]));
/** Ohne kommenden Termin: die englische Adresse leitet auf die Übersicht weiter. */
export const vergangen: Reise[] = vergangenDe.filter((r) => text[r.slug]);
/** Hat diese (deutsche) Reise eine englische Seite? */
export const hatEn = (slug: string) => Boolean(text[slug]);
