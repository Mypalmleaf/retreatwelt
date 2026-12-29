// "At a glance" and "Is this trip right for you?" – English version of src/lib/steckbrief.ts.
// Everything comes from the trip data, nothing invented. r comes from src/data/en/reisen.ts (English texts,
// English values for ziel/sprachen); text checks that look for German words use the German trip (same slug).
import { type Reise, preisAb, reisen as reisenDe } from '../../data/reisen';
import { euro, datum, imZimmer, uebersetzungText } from '../../data/en/helfer';
import { durationText } from '../duration';

const deVon = (r: Reise) => reisenDe.find((x) => x.slug === r.slug) ?? r;

export function aufEinenBlick(r: Reise) {
  const ez = r.termine.filter((t) => t.preisEZ).map((t) => t.preisEZ!);
  const zeilen: [string, string][] = [
    ['Duration', durationText(r, true)],
    ['Price', `${r.termine.some((t) => t.frueh) ? 'Standard rate ' : ''}from ${euro(preisAb(r))} per person ${imZimmer(r)}${r.nurPaare ? ' when booking together' : ''}${ez.length ? `, single room from ${euro(Math.min(...ez))}` : ''} – ${r.zzglKurtaxe ? "plus local visitor's tax" : 'taxes included'}${r.flugInklusive ? ', including flights' : ''}`],
    ['Language', r.sprachen.join(' and ') + (r.uebersetzung ? ` (${uebersetzungText(r)})` : '')],
  ];
  if (r.gruppeMax) zeilen.push(['Group', `maximum ${r.gruppeMax} people`]);
  if (r.essen) zeilen.push(['Food', r.essen]);
  if (r.unterkunft) zeilen.push(['Accommodation', r.unterkunft]);
  if (r.anforderung) zeilen.push(['On the way', r.anforderung]);
  const ohne = r.termine.filter((t) => t.ohneVorkasse);
  if (ohne.length && ohne.length < r.termine.length) zeilen.push(['Payment', `For the date starting ${ohne.map((t) => datum(t.von)).join(', ')} you only pay after the trip – no prepayment.`]);
  return zeilen;
}

export function passtZuDir(r: Reise) {
  const de = deVon(r);
  const ja: string[] = [];
  const t = r.termine[0];
  const inkl = de.inklusive.join(' ');
  const aufpreise = r.termine.filter((x) => x.preisEZ).map((x) => x.preisEZ! - x.preisDZ);
  const minAuf = aufpreise.length ? Math.min(...aufpreise) : 0;
  const abAuf = aufpreise.some((a) => a !== minAuf) ? 'from ' : '';
  if (t.preisEZ && minAuf > 0) ja.push(`Travelling alone? You can book a single room (${r.termine.some((x) => x.frueh) ? 'standard ' : ''}supplement ${abAuf}${euro(minAuf)}).`);
  else if (t.preisEZ) ja.push('Travelling alone? The single room costs no more than the double room.');
  if (de.ziel === 'Indien' && /Flughafentransfer/.test(inkl))
    ja.push(`First time in India? You are picked up at the airport and taken back again${/Begleitung|Reisebegleitung/.test(inkl) ? ', and a guide is with you the whole time' : ''}.`);
  // Only promise this when German is the main language (e.g. Mallorca: classes in English, explanations in German).
  ja.push(r.begleitungText ? `Is German-speaking guidance important to you? ${r.begleitungText}` : de.sprachen[0] === 'Deutsch'
    ? 'Is German-speaking guidance important to you? This trip is led in German.'
    : `The trip is led in ${r.sprachen.join(' and ')}${de.sprachen.includes('Deutsch') ? ' – feel free to ask what exactly happens in German' : r.uebersetzung ? ` – ${uebersetzungText(r)}` : ''}.`);
  if (r.gruppeMax && r.gruppeMax <= 12) ja.push(`Do you like small groups? No more than ${r.gruppeMax} people travel together.`);
  return { ja: [...ja, ...(r.passt ?? [])], nein: r.nichtFuer ?? [] };
}
