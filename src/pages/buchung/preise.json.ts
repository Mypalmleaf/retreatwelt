// Preisliste für den Buchungs-Workflow (n8n): der Server rechnet Gebühr und Rest selbst nach
// und vertraut keinem Betrag aus dem Browser. Enthält nur online buchbare Partnerreisen.
import { alleReisen } from '../../data/reisen';
import { site } from '../../data/site';

export function GET() {
  // alleReisen: auch die Testreise (nurVorschau), damit der Testablauf gegen die Live-Preisliste läuft.
  const liste = alleReisen
    .filter((r) => r.buchung?.modus === 'buchen_mit_gebuehr')
    .map((r) => ({ slug: r.slug, titel: r.titel, anbieter: r.anbieter.name, restzahlungTageVorher: r.buchung?.restzahlungTageVorher ?? null, termine: r.termine, test: !!r.nurVorschau, live: !!r.buchung?.live }));
  return new Response(JSON.stringify({ provisionProzent: site.provision, stand: new Date().toISOString(), reisen: liste }, null, 1), { headers: { 'Content-Type': 'application/json' } });
}
