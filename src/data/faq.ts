// Häufige Fragen auf den Reiseseiten. Die Antworten entstehen nur aus den Reisedaten in reisen.ts
// (Preis, Termine, Sprache, Gruppe, Leistungen, Hinweise) – keine zusätzlichen Versprechen.
import { type Reise, euro, datum } from './reisen';
import { site, veranstalterFuer } from './site';
import type { Frage } from '../lib/seo';

const liste = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} und ${xs[xs.length - 1]}`);

export function reiseFaq(r: Reise): Frage[] {
  const f: Frage[] = [];
  const t0 = r.termine[0];
  const ezGleich = r.termine.every((t) => !t.preisEZ || t.preisEZ === t.preisDZ);
  f.push({
    frage: `Was kostet die Reise „${r.titel}“?`,
    antwort: ezGleich
      ? `${euro(t0.preisDZ)} pro Person${r.termine.length > 1 ? ' (je Termin)' : ''}, im Einzel- und im Doppelzimmer gleich. Nicht im Preis enthalten: ${liste(r.exklusive)}.`
      : `${euro(t0.preisDZ)} pro Person im Doppelzimmer, ${euro(t0.preisEZ!)} im Einzelzimmer${r.termine.length > 1 ? ' (je Termin)' : ''}. Nicht im Preis enthalten: ${liste(r.exklusive)}.`,
  });
  f.push({
    frage: 'Wann findet die Reise statt?',
    antwort: `${r.termine.length === 1 ? 'Termin' : 'Termine'}: ${liste(r.termine.map((t) => `${datum(t.von)} bis ${datum(t.bis)}`))}. Die Reise dauert ${r.dauerTage} Tage.`,
  });
  f.push({
    frage: 'In welcher Sprache wird die Reise begleitet?',
    antwort: `${liste(r.sprachen)}.`,
  });
  if (r.gruppeMax) f.push({ frage: 'Wie groß ist die Gruppe?', antwort: `Höchstens ${r.gruppeMax} Personen.` });
  f.push({
    frage: 'Was ist im Preis enthalten?',
    antwort: `${liste(r.inklusive)}.`,
  });
  f.push({
    frage: 'Wer veranstaltet die Reise?',
    antwort: r.anbieter.eigenesAngebot
      ? `Angeboten wird die Reise von ${r.anbieter.name}. Veranstalter: ${r.termine.map((t) => (r.termine.length > 1 ? `Termin ab ${t.von.split('-').reverse().join('.')}: ` : '') + veranstalterFuer(t.von).firma).join('; ')}. Hinter ${r.anbieter.name} und ${site.name} steht Stephan Oesterreicher; deshalb ist die Reise als „Eigenes Angebot“ gekennzeichnet.`
      : `Veranstalter ist ${r.anbieter.name}. ${site.name} stellt nur den Kontakt her und ist nicht Vertragspartner der Reise.`,
  });
  f.push({
    frage: 'Muss ich bei der Anfrage schon etwas bezahlen?',
    antwort: r.bedingungen[0],
  });
  if (r.hinweis) {
    if (/Palmblattlesung ist nicht Teil/.test(r.hinweis)) f.push({ frage: 'Ist eine Palmblattlesung in der Reise enthalten?', antwort: r.hinweis });
    else if (/Ayurveda ersetzt keine/.test(r.hinweis)) f.push({ frage: 'Ist das Ayurveda-Programm für jeden geeignet?', antwort: r.hinweis.split(' Der Preis ist')[0] });
    else if (/übersetzt/.test(r.hinweis)) f.push({ frage: 'In welcher Sprache wird die Palmblattlesung übersetzt?', antwort: r.hinweis });
  }
  return f;
}
