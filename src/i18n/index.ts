// Sprachen – Vorbereitung (Stephan 10.12.2026). Nur hier Sprache/Region festlegen, nie 'de-DE' direkt in Seiten.
// Stand: Retreatwelt ist NUR auf Deutsch. Eine zweite Sprache kommt frühestens nach der Ampel im März 2027
// (Marktbericht ~/Documents/retreatwelt-sprachmaerkte-2026/bericht.md: Kandidat Französisch).
// Regeln bis dahin:
//  - Keine Seiten unter /en/, /fr/, /it/, /es/, /nl/, /pl/ anlegen – die Pfade sind für Sprachversionen reserviert.
//    Deutsch bleibt ohne Präfix (retreatwelt.de/reisen/ …), neue Sprachen kommen als Unterordner derselben Adresse.
//  - Datum, Zahl, Preis: Helfer aus src/data/reisen.ts (euro, datum, zeitraum, wochentag) oder TAG von hier.
//  - Die Sprache der Begleitung einer Reise steht in reise.sprachen bzw. leitung[].sprachen (Filter „Begleitung“).
export const sprachen = {
  de: { lang: 'de', tag: 'de-DE', og: 'de_DE', name: 'Deutsch' },
} as const;
export type Sprache = keyof typeof sprachen;
export const STANDARD: Sprache = 'de';
export const RESERVIERT = ['en', 'fr', 'it', 'es', 'nl', 'pl'] as const;
export const AKTIV = sprachen[STANDARD];
export const TAG = AKTIV.tag;
