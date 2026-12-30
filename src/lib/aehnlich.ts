// „Das könnte dich auch interessieren“: erst Land und Gegend, dann das Thema. Vorher zählte nur das Thema,
// so standen unter den Südindien-Reisen Portugal und die Rhön.
// Verglichen werden immer die deutschen Daten; die englische Seite übersetzt danach über den slug.
import type { Reise } from '../data/reisen';

const RAUM: Record<string, string> = {
  Deutschland: 'Alpenraum', Österreich: 'Alpenraum', Schweiz: 'Alpenraum',
  Spanien: 'Süden', Portugal: 'Süden', Italien: 'Süden', Griechenland: 'Süden', Kroatien: 'Süden',
  Indien: 'Asien', Nepal: 'Asien', Tibet: 'Asien', 'Sri Lanka': 'Asien', Indonesien: 'Asien',
};

export function punkte(a: Reise, b: Reise): number {
  const gemeinsam = a.arten.filter((x) => b.arten.includes(x)).length;
  const gleicherRaum = RAUM[a.ziel] && RAUM[a.ziel] === RAUM[b.ziel];
  return (a.ziel === b.ziel ? 4 : gleicherRaum ? 2 : 0)
    + (a.region === b.region ? 1 : 0)
    + Math.min(gemeinsam, 2) * 2
    + (a.arten[0] === b.arten[0] ? 1 : 0);
}

/** Die ähnlichsten Reisen, bei Gleichstand die frühere. Höchstens zwei vom selben Partner, damit nicht einer alles füllt. */
export function aehnliche(r: Reise, alle: Reise[], anzahl = 3): Reise[] {
  const sortiert = alle
    .filter((x) => x.slug !== r.slug && x.termine.length > 0)
    .map((x) => ({ x, p: punkte(r, x) }))
    .sort((a, b) => b.p - a.p || a.x.termine[0].von.localeCompare(b.x.termine[0].von));
  const wahl: Reise[] = [];
  const jePartner = new Map<string, number>();
  for (const { x } of sortiert) {
    const n = jePartner.get(x.anbieter.name) ?? 0;
    if (!x.anbieter.eigenesAngebot && n >= 2) continue;
    jePartner.set(x.anbieter.name, n + 1);
    wahl.push(x);
    if (wahl.length === anzahl) break;
  }
  return wahl;
}
