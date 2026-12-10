// Liest die Kopfdaten aller Ratgeber-Artikel (für Übersicht, "Weiterlesen" und Startseite).
import { readdirSync, readFileSync } from 'node:fs';

export type Artikel = {
  slug: string; url: string; title: string; description: string;
  bild?: string; bildAlt?: string; thema: string; lesezeit?: number; reihenfolge: number; kurztitel?: string;
};

const dir = `${process.cwd()}/src/pages/ratgeber`;
const feld = (fm: string, k: string) => fm.match(new RegExp(`^${k}:\\s*"?(.*?)"?\\s*$`, 'm'))?.[1];

export const artikel: Artikel[] = readdirSync(dir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const fm = readFileSync(`${dir}/${f}`, 'utf8').split('\n---')[0];
    const slug = f.replace(/\.md$/, '');
    return {
      slug, url: `/ratgeber/${slug}/`,
      title: feld(fm, 'title') || slug,
      kurztitel: feld(fm, 'kurztitel'),
      description: feld(fm, 'description') || '',
      bild: feld(fm, 'bild'), bildAlt: feld(fm, 'bildAlt'),
      thema: feld(fm, 'thema') || 'Ratgeber',
      lesezeit: Number(feld(fm, 'lesezeit')) || undefined,
      reihenfolge: Number(feld(fm, 'reihenfolge')) || 99,
    };
  })
  .sort((a, b) => a.reihenfolge - b.reihenfolge);

export const themenReihenfolge = ['Indien & Pilgern', 'Stille & Natur', 'Yoga', 'Gut planen'];
export const kurz = (a: Artikel) => a.kurztitel || a.title.split(/[:–]/)[0].trim();
