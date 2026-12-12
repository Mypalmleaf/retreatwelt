// Reads the frontmatter of all English guides (src/pages/en/guides/*.md) – for the overview, "Keep reading" and the English home page.
// English copy of src/data/ratgeber.ts. `thema` must be exactly one of themenReihenfolge below.
import { existsSync, readdirSync, readFileSync } from 'node:fs';

export type Artikel = {
  slug: string; url: string; title: string; description: string;
  bild?: string; bildAlt?: string; thema: string; lesezeit?: number; reihenfolge: number; kurztitel?: string;
  /** German slug of the article this guide translates. */
  de?: string;
};

const dir = `${process.cwd()}/src/pages/en/guides`;
const feld = (fm: string, k: string) => fm.match(new RegExp(`^${k}:\\s*"?(.*?)"?\\s*$`, 'm'))?.[1];

export const artikel: Artikel[] = (existsSync(dir) ? readdirSync(dir) : [])
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const fm = readFileSync(`${dir}/${f}`, 'utf8').split('\n---')[0];
    const slug = f.replace(/\.md$/, '');
    return {
      slug, url: `/en/guides/${slug}/`,
      title: feld(fm, 'title') || slug,
      kurztitel: feld(fm, 'kurztitel'),
      description: feld(fm, 'description') || '',
      bild: feld(fm, 'bild'), bildAlt: feld(fm, 'bildAlt'),
      thema: feld(fm, 'thema') || 'Guides',
      lesezeit: Number(feld(fm, 'lesezeit')) || undefined,
      reihenfolge: Number(feld(fm, 'reihenfolge')) || 99,
      de: feld(fm, 'de'),
    };
  })
  .sort((a, b) => a.reihenfolge - b.reihenfolge);

export const themenReihenfolge = ['India & pilgrimage', 'Silence & nature', 'Yoga', 'Planning well'];
export const kurz = (a: Artikel) => a.kurztitel || a.title.split(/[:–]/)[0].trim();

const falsch = artikel.filter((a) => !themenReihenfolge.includes(a.thema)).map((a) => a.slug);
if (falsch.length) console.warn(`[en] Guides with unknown thema (must be one of ${themenReihenfolge.join(' | ')}): ${falsch.join(', ')}`);
