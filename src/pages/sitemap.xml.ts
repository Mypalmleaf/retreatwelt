import { reisen } from '../data/reisen';
import { themen } from '../data/themen';
import { STAND, bildUrl } from '../lib/seo';
// Ratgeber mit Datum (geaendert oder datum) und Titelbild für die Bildersuche
const ratgeber = Object.entries(import.meta.glob('./ratgeber/*.md', { eager: true }) as Record<string, any>).map(([f, m]) => ({
  pfad: `ratgeber/${f.split('/').pop()!.replace('.md', '')}/`,
  lastmod: m.frontmatter.geaendert || m.frontmatter.datum || STAND,
  bilder: m.frontmatter.bild ? [m.frontmatter.bild] : [],
}));

const statisch = ['', 'reisen/', 'so-funktionierts/', 'so-arbeiten-wir/', 'fuer-anbieter/', 'ueber-uns/', 'ratgeber/', 'impressum/', 'datenschutz/', 'nutzungsbedingungen/', 'partnerbedingungen/'];
const neuester = [STAND, ...ratgeber.map((r) => r.lastmod)].sort().at(-1)!;

type Eintrag = { pfad: string; lastmod: string; bilder: string[] };
const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function GET() {
  const urls: Eintrag[] = [
    ...statisch.map((p) => ({ pfad: p, lastmod: p === '' || p === 'ratgeber/' ? neuester : STAND, bilder: [] })),
    ...reisen.map((r) => ({ pfad: `reisen/${r.slug}/`, lastmod: (r as any).geaendert || STAND, bilder: r.bilder.slice(0, 5) })),
    ...themen.map((t) => ({ pfad: `${t.slug}/`, lastmod: STAND, bilder: [] })),
    ...ratgeber,
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map((u) => `  <url><loc>https://retreatwelt.de/${u.pfad}</loc><lastmod>${u.lastmod}</lastmod>${u.bilder.map((b) => `<image:image><image:loc>${xml(bildUrl(b))}</image:loc></image:image>`).join('')}</url>`).join('\n')}
</urlset>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
