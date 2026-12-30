// Preisliste für den Buchungs-Workflow (n8n): der Server rechnet Gebühr und Rest selbst nach
// und vertraut keinem Betrag aus dem Browser. Enthält nur online buchbare Partnerreisen.
import { alleReisen, bookingData } from '../../data/reisen';
import { site } from '../../data/site';

export function GET() {
  // alleReisen: auch die Testreise (nurVorschau), damit der Testablauf gegen die Live-Preisliste läuft.
  const liste = alleReisen
    .filter((r) => r.buchung?.modus === 'buchen_mit_gebuehr')
    .map((r) => {
      const { termine: alle, ...rules } = bookingData(r);
      const termine = alle.filter((t) => !t.nurAnfrage);
      // Old workflows match only the start date and silently substitute the regular
      // double rate for unknown rooms. Do not let them charge those departures.
      const legacy = termine.filter((t) =>
        !t.frueh && !r.nurPaare && !r.eigenesZimmer && !r.ohneUnterkunft &&
        termine.filter((other) => other.von === t.von).length === 1);
      return {
        slug: r.slug, titel: r.titel, anbieter: r.anbieter.name, ...rules,
        restzahlungTageVorher: r.buchung?.restzahlungTageVorher ?? null,
        termine: legacy, termineV2: termine, test: !!r.nurVorschau, live: !!r.buchung?.live,
      };
    });
  return new Response(JSON.stringify({ provisionProzent: site.provision, stand: new Date().toISOString(), reisen: liste }, null, 1), { headers: { 'Content-Type': 'application/json' } });
}
