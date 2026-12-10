import { reisen } from '../data/reisen';

const statisch = ['', 'reisen/', 'so-funktionierts/', 'fuer-anbieter/', 'ueber-uns/', 'impressum/', 'datenschutz/', 'nutzungsbedingungen/', 'partnerbedingungen/'];

export function GET() {
  const urls = [...statisch, ...reisen.map((r) => `reisen/${r.slug}/`)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>https://retreatwelt.de/${u}</loc></url>`).join('\n')}
</urlset>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
