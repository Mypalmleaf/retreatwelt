// „Auf einen Blick“ und „Passt die Reise zu dir?“ – alles aus den Reisedaten abgeleitet, nichts erfunden.
import { type Reise, euro, preisAb, imZimmer, uebersetzungText } from '../data/reisen';
import { durationText } from './duration';

export function aufEinenBlick(r: Reise) {
  const ez = r.termine.filter((t) => t.preisEZ).map((t) => t.preisEZ!);
  const zeilen: [string, string][] = [
    ['Dauer', durationText(r)],
    ['Preis', `${r.termine.some((t) => t.frueh) ? 'Regulär ' : ''}ab ${euro(preisAb(r))} p. P. ${imZimmer(r)}${r.nurPaare ? ' bei Buchung zu zweit' : ''}${ez.length ? `, Einzelzimmer ab ${euro(Math.min(...ez))}` : ''} – ${r.zzglKurtaxe ? 'zzgl. Kurtaxe' : 'inkl. aller Steuern'}${r.flugInklusive ? ', Flug inklusive' : ''}`],
    ['Begleitung', r.sprachen.join(' und ') + (r.uebersetzung ? ` (${uebersetzungText(r)})` : '')],
  ];
  if (r.gruppeMax) zeilen.push(['Gruppe', `höchstens ${r.gruppeMax} Personen`]);
  if (r.essen) zeilen.push(['Essen', r.essen]);
  if (r.unterkunft) zeilen.push(['Unterkunft', r.unterkunft]);
  if (r.anforderung) zeilen.push(['Unterwegs', r.anforderung]);
  const ohne = r.termine.filter((t) => t.ohneVorkasse);
  if (ohne.length && ohne.length < r.termine.length) zeilen.push(['Bezahlen', `Beim Termin ab ${ohne.map((t) => t.von.split('-').reverse().join('.')).join(', ')} zahlst du erst nach der Reise – keine Vorauszahlung.`]);
  return zeilen;
}

export function passtZuDir(r: Reise) {
  const ja: string[] = [];
  const t = r.termine[0];
  const inkl = r.inklusive.join(' ');
  const aufpreise = r.termine.filter((x) => x.preisEZ).map((x) => x.preisEZ! - x.preisDZ);
  const minAuf = aufpreise.length ? Math.min(...aufpreise) : 0;
  const abAuf = aufpreise.some((a) => a !== minAuf) ? 'ab ' : '';
  if (t.preisEZ && minAuf > 0) ja.push(`Du reist allein? Ein Einzelzimmer ist buchbar (${r.termine.some((x) => x.frueh) ? 'regulärer ' : ''}Aufpreis ${abAuf}${euro(minAuf)}).`);
  else if (t.preisEZ) ja.push('Du reist allein? Das Einzelzimmer kostet nicht mehr als das Doppelzimmer.');
  if (r.ziel === 'Indien' && /Flughafentransfer/.test(inkl))
    ja.push(`Zum ersten Mal in Indien? Du wirst am Flughafen abgeholt und wieder hingebracht${/Begleitung|Reisebegleitung/.test(inkl) ? ', und eine Begleitung ist die ganze Zeit dabei' : ''}.`);
  // Nur zusagen, wenn Deutsch die Hauptsprache ist (z. B. Mallorca: Klassen auf Englisch, Erklärungen auf Deutsch).
  ja.push(r.begleitungText ? `Dir ist Begleitung auf Deutsch wichtig? ${r.begleitungText}` : r.sprachen[0] === 'Deutsch' ? 'Dir ist Begleitung auf Deutsch wichtig? Diese Reise wird auf Deutsch begleitet.' : `Die Begleitung ist auf ${r.sprachen.join(' und ')}${r.sprachen.includes('Deutsch') ? ' – frag gern nach, was genau auf Deutsch läuft' : r.uebersetzung ? ` – ${uebersetzungText(r)}` : ''}.`);
  if (r.gruppeMax && r.gruppeMax <= 12) ja.push(`Du magst kleine Gruppen? Höchstens ${r.gruppeMax} Personen reisen mit.`);
  return { ja: [...ja, ...(r.passt ?? [])], nein: r.nichtFuer ?? [] };
}
