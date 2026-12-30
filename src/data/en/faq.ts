// Frequently asked questions on the English trip pages – English version of src/data/faq.ts.
// Answers come only from the trip data (price, dates, language, group, inclusions, notes) – no extra promises.
// r comes from src/data/en/reisen.ts. Where the German version matches German wording (conditions, notes),
// we match on the German trip (same slug) and take the English text at the same position.
import { type Reise, reisen as reisenDe } from '../reisen';
import { euro, datum, uebersetzungText } from './helfer';
import { site, veranstalterFuer } from '../site';
import type { Frage } from '../../lib/seo';
import { durationText } from '../../lib/duration';

const liste = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const deVon = (r: Reise) => reisenDe.find((x) => x.slug === r.slug) ?? r;
// Sentences of a text (for cutting the English note at the same place as the German one).
const saetze = (s: string) => s.match(/[^.!?]+[.!?]+(\s+|$)/g) ?? [s];

export function reiseFaq(r: Reise): Frage[] {
  const de = deVon(r);
  const modus = site.buchungAktiv ? r.buchung?.modus ?? 'anfrage' : 'anfrage';
  const f: Frage[] = [...(r.faq ?? [])];
  const t0 = r.termine[0];
  const frueh = r.termine.some((t) => t.frueh);
  const ezGleich = r.termine.every((t) => !t.preisEZ || t.preisEZ === t.preisDZ);
  // "per date" only if all dates cost the same – otherwise "from" (e.g. Mallorca spring/autumn).
  const preiseGleich = r.termine.every((t) => t.preisDZ === t0.preisDZ && t.preisEZ === t0.preisEZ);
  const ab = preiseGleich ? '' : 'from ';
  const jeTermin = r.termine.length > 1 && preiseGleich ? ' (per date)' : '';
  const Ab = ab ? 'From ' : '';
  f.push({
    frage: `How much does the trip “${r.titel}” cost?`,
    antwort: (frueh ? 'Standard rates. ' : '') + (ezGleich
      ? `${Ab}${euro(Math.min(...r.termine.map((t) => t.preisDZ)))} per person${jeTermin}, ${r.ohneUnterkunft ? 'without accommodation' : r.eigenesZimmer ? 'everyone has their own room' : r.termine.some((x) => x.preisEZ) ? 'the same in a single or a double room' : 'in a double room'}. Not included in the price: ${liste(r.exklusive)}.`
      : `${Ab}${euro(Math.min(...r.termine.map((t) => t.preisDZ)))} per person ${r.mehrbettPreis ? 'in a shared room' : 'in a double room'}${r.nurPaare ? ' for two people booking together' : ''}, ${ab}${euro(Math.min(...r.termine.filter((t) => t.preisEZ).map((t) => t.preisEZ!)))} in a single room${jeTermin}. Not included in the price: ${liste(r.exklusive)}.`),
  });
  if (frueh) f.push({
    frage: 'Are there early booking rates?',
    antwort: r.termine.filter((t) => t.frueh).map((t) => {
      const rate = t.frueh!;
      const room = r.ohneUnterkunft ? 'without accommodation' : r.eigenesZimmer ? 'in your own room' : r.mehrbettPreis ? 'in a shared room' : 'sharing a double room';
      return `${datum(t.von)} to ${datum(t.bis)} – book by ${datum(rate.bis)} for ${euro(rate.preisDZ)} per person ${room}${r.nurPaare ? ' when booking together' : ''}${rate.preisEZ ? `, or ${euro(rate.preisEZ)} in a single room` : ''}.`;
    }).join(' '),
  });
  f.push({
    frage: 'When does the trip take place?',
    antwort: `${r.termine.length === 1 ? 'Date' : 'Dates'}: ${liste(r.termine.map((t) => `${datum(t.von)} to ${datum(t.bis)}`))}. The trip lasts ${durationText(r, true)}.`,
  });
  f.push({
    frage: 'In which language is the trip led?',
    antwort: `${liste(r.sprachen)}${r.sprachen.length > 1 ? ` (main language ${r.sprachen[0]})` : ''}.${r.uebersetzung ? ` ${uebersetzungText(r)}.` : ''}`,
  });
  if (r.gruppeMax) f.push({ frage: 'How big is the group?', antwort: `No more than ${r.gruppeMax} people.` });
  f.push({
    frage: 'What is included in the price?',
    antwort: `${liste(r.inklusive)}.`,
  });
  f.push({
    frage: 'Who organises the trip?',
    antwort: r.anbieter.eigenesAngebot
      ? `The trip is offered by ${r.anbieter.name}. Organiser: ${r.termine.map((t) => (r.termine.length > 1 ? `date starting ${datum(t.von)}: ` : '') + veranstalterFuer(t.von).firma).join('; ')}. Stephan Oesterreicher is behind both ${r.anbieter.name} and ${site.name}; that is why the trip is marked as “Our own trip”.`
      : modus !== 'anfrage'
      ? `You book through ${site.name}. Your contract is with the organiser, ${r.anbieter.name}.`
      : `The organiser is ${r.anbieter.name}. ${site.name} only puts you in touch and is not a party to the travel contract.`,
  });
  // Not blindly bedingungen[0]: for partner trips that can be e.g. the group size.
  const iFrag = de.bedingungen.findIndex((b) => b.startsWith('Du fragst'));
  f.push({
    frage: 'Do I have to pay anything when I send an enquiry?',
    antwort: modus === 'buchen_mit_gebuehr'
      ? `Enquiries are free and non-binding. When you book online, you pay ${site.provision}% of the trip price through ${site.name}, rounded to the nearest euro. This counts towards the trip price and any deposit required by ${r.anbieter.name}. You pay the balance directly to ${r.anbieter.name}.`
      : (iFrag >= 0 ? r.bedingungen[iFrag] : undefined) ?? `No. Your enquiry is free and non-binding. You only pay once you make a binding booking – directly to ${r.anbieter.name}.`,
  });
  if (r.hinweis && de.hinweis) {
    if (/Palmblattlesung ist nicht Teil/.test(de.hinweis)) f.push({ frage: 'Is a palm-leaf reading included in the trip?', antwort: r.hinweis });
    else if (/Ayurveda ersetzt keine/.test(de.hinweis)) {
      // German answer stops before "Der Preis ist …" – cut the English note after the same number of sentences.
      const n = saetze(de.hinweis.split(' Der Preis ist')[0]).length;
      f.push({ frage: 'Is the Ayurveda programme suitable for everyone?', antwort: saetze(r.hinweis).slice(0, n).join('').trim() });
    }
    else if (/übersetzt/.test(de.hinweis)) f.push({ frage: 'Into which language is the palm-leaf reading translated?', antwort: r.hinweis });
  }
  return f;
}
