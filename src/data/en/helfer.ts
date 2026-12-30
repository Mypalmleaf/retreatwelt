// Englische Fassungen der Datums-/Preis-Helfer aus src/data/reisen.ts (en-GB: 18 January 2027, 1,560 €).
import { TAG_EN, wortEn } from '../../i18n';
import type { Reise, Termin } from '../reisen';

export const euro = (n: number) => '€' + n.toLocaleString(TAG_EN, { minimumFractionDigits: Number.isInteger(n) ? 0 : 2 });
export const datum = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString(TAG_EN, { day: 'numeric', month: 'short', year: 'numeric' });
export const zeitraum = (t: Termin) => {
  const a = new Date(t.von + 'T12:00:00'), b = new Date(t.bis + 'T12:00:00');
  const m = (d: Date) => d.toLocaleDateString(TAG_EN, { month: 'long' });
  return a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()
    ? `${a.getDate()}–${b.getDate()} ${m(b)} ${b.getFullYear()}`
    : a.getFullYear() === b.getFullYear()
      ? `${a.getDate()} ${m(a)} – ${b.getDate()} ${m(b)} ${b.getFullYear()}`
      : `${a.getDate()} ${m(a)} ${a.getFullYear()} – ${b.getDate()} ${m(b)} ${b.getFullYear()}`;
};
export const wochentag = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString(TAG_EN, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
export const imZimmer = (r: Reise) => (r.ohneUnterkunft ? 'without accommodation' : r.eigenesZimmer ? 'in your own room' : r.mehrbettPreis ? 'in a shared room' : 'in a double room');
export const zimmerKurz = (r: Reise) => (r.ohneUnterkunft ? 'no accommodation' : r.eigenesZimmer ? 'own room' : r.mehrbettPreis ? 'shared room' : 'double room');
export const uebersetzungText = (r: Reise) => (r.uebersetzung ? `${wortEn(r.uebersetzung)} translation on request` : '');
export const sprachenText = (s: string[]) => s.map(wortEn).join(' and ');
