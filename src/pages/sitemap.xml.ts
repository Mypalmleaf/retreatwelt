import { reisen } from '../data/reisen';
import { themen } from '../data/themen';
const ratgeber = Object.keys(import.meta.glob('./ratgeber/*.md')).map((f) => `ratgeber/${f.split('/').pop()!.replace('.md', '')}/`);

const statisch = ['', 'reisen/', 'so-funktionierts/', 'fuer-anbieter/', 'ueber-uns/', 'ratgeber/', 'impressum/', 'datenschutz/', 'nutzungsbedingungen/', 'partnerbedingungen/'];

export function GET() {
  const urls = [...statisch, ...reisen.map((r) => `reisen/${r.slug}/`), ...themen.map((t) => `${t.slug}/`), ...ratgeber];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>https://retreatwelt.de/${u}</loc></url>`).join('\n')}
</urlset>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
