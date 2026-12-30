// Häufige Fragen auf den Reiseseiten. Die Antworten entstehen nur aus den Reisedaten in reisen.ts
// (Preis, Termine, Sprache, Gruppe, Leistungen, Hinweise) – keine zusätzlichen Versprechen.
import { type Reise, euro, datum, uebersetzungText, modusAktiv } from './reisen';
import { site, veranstalterFuer } from './site';
import type { Frage } from '../lib/seo';
import { durationText } from '../lib/duration';

const liste = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} und ${xs[xs.length - 1]}`);

export function reiseFaq(r: Reise): Frage[] {
  const f: Frage[] = [...(r.faq ?? [])];
  const t0 = r.termine[0];
  const frueh = r.termine.some((t) => t.frueh);
  const ezGleich = r.termine.every((t) => !t.preisEZ || t.preisEZ === t.preisDZ);
  // „je Termin“ nur, wenn alle Termine gleich viel kosten – sonst „ab“ (z. B. Mallorca Frühling/Herbst).
  const preiseGleich = r.termine.every((t) => t.preisDZ === t0.preisDZ && t.preisEZ === t0.preisEZ);
  const ab = preiseGleich ? '' : 'ab ';
  const jeTermin = r.termine.length > 1 && preiseGleich ? ' (je Termin)' : '';
  f.push({
    frage: `Was kostet die Reise „${r.titel}“?`,
    antwort: (frueh ? 'Reguläre Preise. ' : '') + (ezGleich
      ? `${ab}${euro(Math.min(...r.termine.map((t) => t.preisDZ)))} pro Person${jeTermin}, ${r.ohneUnterkunft ? 'ohne Unterkunft' : r.eigenesZimmer ? 'jede Person hat ein eigenes Zimmer' : r.termine.some((x) => x.preisEZ) ? 'im Einzel- und im Doppelzimmer gleich' : 'im Doppelzimmer'}. Nicht im Preis enthalten: ${liste(r.exklusive)}.`
      : `${ab}${euro(Math.min(...r.termine.map((t) => t.preisDZ)))} pro Person ${r.mehrbettPreis ? 'im Mehrbettzimmer' : 'im Doppelzimmer'}${r.nurPaare ? ' bei Buchung zu zweit' : ''}, ${ab}${euro(Math.min(...r.termine.filter((t) => t.preisEZ).map((t) => t.preisEZ!)))} im Einzelzimmer${jeTermin}. Nicht im Preis enthalten: ${liste(r.exklusive)}.`),
  });
  if (frueh) f.push({
    frage: 'Welche Frühbucherpreise gibt es?',
    antwort: r.termine.filter((t) => t.frueh).map((t) => {
      const rate = t.frueh!;
      const zimmer = r.ohneUnterkunft ? 'ohne Unterkunft' : r.eigenesZimmer ? 'im eigenen Zimmer' : r.mehrbettPreis ? 'im Mehrbettzimmer' : 'im Doppelzimmer';
      return `${datum(t.von)} bis ${datum(t.bis)} – bei Buchung bis ${datum(rate.bis)} zahlst du ${euro(rate.preisDZ)} pro Person ${zimmer}${r.nurPaare ? ' bei Buchung zu zweit' : ''}${rate.preisEZ ? `, im Einzelzimmer ${euro(rate.preisEZ)}` : ''}.`;
    }).join(' '),
  });
  f.push({
    frage: 'Wann findet die Reise statt?',
    antwort: `${r.termine.length === 1 ? 'Termin' : 'Termine'}: ${liste(r.termine.map((t) => `${datum(t.von)} bis ${datum(t.bis)}`))}. Die Reise dauert ${durationText(r)}.`,
  });
  f.push({
    frage: 'In welcher Sprache wird die Reise begleitet?',
    antwort: `${liste(r.sprachen)}${r.sprachen.length > 1 ? ` (Hauptsprache ${r.sprachen[0]})` : ''}.${r.uebersetzung ? ` ${uebersetzungText(r)}.` : ''}`,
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
      : modusAktiv(r) !== 'anfrage'
      ? `Veranstalter und dein Vertragspartner ist ${r.anbieter.name}. ${site.name} vermittelt die Buchung als Reisevermittler${modusAktiv(r) === 'buchen_mit_gebuehr' ? ` und nimmt die Anzahlung von ${site.provision} % im Namen von ${r.anbieter.name} an` : ''}.`
      : `Veranstalter ist ${r.anbieter.name}. ${site.name} stellt nur den Kontakt her und ist nicht Vertragspartner der Reise.`,
  });
  f.push({
    frage: 'Muss ich bei der Anfrage schon etwas bezahlen?',
    // Nicht blind bedingungen[0]: bei Partnerreisen steht dort z. B. die Gruppengröße.
    antwort: !r.anbieter.eigenesAngebot && modusAktiv(r) === 'buchen_mit_gebuehr'
      ? `Eine Anfrage ist kostenlos und unverbindlich. Bei der Onlinebuchung zahlst du ${site.provision} % des Reisepreises über ${site.name}, auf volle Euro gerundet. ${r.anbieter.name} rechnet diese Zahlung auf den Reisepreis und auf eine vereinbarte Anzahlung an. Den offenen Betrag zahlst du direkt an ${r.anbieter.name}.`
      : r.bedingungen.find((b) => b.startsWith('Du fragst')) ?? `Nein. Deine Anfrage ist kostenlos und unverbindlich. Bezahlt wird erst, wenn du verbindlich buchst – direkt an ${r.anbieter.name}.`,
  });
  if (r.hinweis) {
    if (/Palmblattlesung ist nicht Teil/.test(r.hinweis)) f.push({ frage: 'Ist eine Palmblattlesung in der Reise enthalten?', antwort: r.hinweis });
    else if (/Ayurveda ersetzt keine/.test(r.hinweis)) f.push({ frage: 'Ist das Ayurveda-Programm für jeden geeignet?', antwort: r.hinweis.split(' Der Preis ist')[0] });
    else if (/übersetzt/.test(r.hinweis)) f.push({ frage: 'In welcher Sprache wird die Palmblattlesung übersetzt?', antwort: r.hinweis });
  }
  return f;
}
