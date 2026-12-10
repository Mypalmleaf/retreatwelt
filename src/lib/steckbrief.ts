// „Auf einen Blick“ und „Passt die Reise zu dir?“ – alles aus den Reisedaten abgeleitet, nichts erfunden.
import { type Reise, euro, preisAb } from '../data/reisen';

export function aufEinenBlick(r: Reise) {
  const ez = r.termine.filter((t) => t.preisEZ).map((t) => t.preisEZ!);
  const zeilen: [string, string][] = [
    ['Dauer', `${r.dauerTage} Tage, ${r.dauerTage - 1} Nächte`],
    ['Preis', `ab ${euro(preisAb(r))} p. P. im Doppelzimmer${ez.length ? `, Einzelzimmer ab ${euro(Math.min(...ez))}` : ''} – Gesamtpreis inkl. aller Steuern, ohne Flug`],
    ['Begleitung', r.sprachen.join(' und ')],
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
  if (t.preisEZ && t.preisEZ > t.preisDZ) ja.push(`Du reist allein? Ein Einzelzimmer ist buchbar (Aufpreis ${euro(t.preisEZ - t.preisDZ)}).`);
  else if (t.preisEZ) ja.push('Du reist allein? Das Einzelzimmer kostet nicht mehr als das Doppelzimmer.');
  if (r.ziel === 'Indien' && /Flughafentransfer/.test(inkl))
    ja.push(`Zum ersten Mal in Indien? Du wirst am Flughafen abgeholt und wieder hingebracht${/Begleitung|Reisebegleitung/.test(inkl) ? ', und eine Begleitung ist die ganze Zeit dabei' : ''}.`);
  ja.push(r.sprachen.includes('Deutsch') ? 'Dir ist Begleitung auf Deutsch wichtig? Diese Reise wird auf Deutsch begleitet.' : `Die Begleitung ist auf ${r.sprachen.join(' und ')}.`);
  if (r.gruppeMax && r.gruppeMax <= 12) ja.push(`Du magst kleine Gruppen? Höchstens ${r.gruppeMax} Personen reisen mit.`);
  return { ja: [...ja, ...(r.passt ?? [])], nein: r.nichtFuer ?? [] };
}
