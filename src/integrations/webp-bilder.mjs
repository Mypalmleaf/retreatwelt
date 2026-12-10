// Nach dem Build: jedes <img src="/img/….jpg"> bekommt automatisch die WebP-Fassung (800/1600 px, erzeugt von
// scripts/bilder.mjs). Vorteil: Seiten und Komponenten bleiben unverändert, neue Bilder werden ohne Zutun schneller.
// og:image und andere Meta-Angaben bleiben JPG (bessere Vorschau in Messengern).
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const htmlDateien = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? htmlDateien(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : []);

export default function webpBilder() {
  return {
    name: 'webp-bilder',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const root = dir.pathname;
        const masse = JSON.parse(readFileSync(new URL('../data/bildmasse.json', import.meta.url), 'utf8'));
        let n = 0;
        for (const datei of htmlDateien(root)) {
          const alt = readFileSync(datei, 'utf8');
          const neu = alt.replace(/<img\b[^>]*>/g, (tag) => {
            const m = tag.match(/\ssrc="\/img\/([^"]+?)\.jpg"/);
            if (!m || /\ssrcset=/.test(tag)) return tag;
            const basis = m[1].replace(/-800$/, '');
            const klein = `${basis}-800.webp`, gross = `${basis}.webp`;
            if (!existsSync(join(root, 'img', klein)) || !existsSync(join(root, 'img', gross))) return tag;
            const breite = Number(tag.match(/\swidth="(\d+)"/)?.[1] ?? 0);
            const echt = masse[basis]?.[0] ?? 1600;
            n++;
            // Kleine Darstellung oder ausdrücklich die 800er-Fassung: nur die kleine WebP-Datei.
            if (m[1].endsWith('-800') || (breite && breite <= 800) || echt <= 800) return tag.replace(m[0], ` src="/img/${klein}"`);
            // Ohne width-Angabe (z. B. Galerie, Breite kommt aus CSS) nie "0px" schreiben: Browser setzen das Bild dann auf
            // 0 px Eigenbreite und malen nichts (Fehler 10.12.2026, leere Fotogalerie auf allen Reiseseiten am Desktop).
            const desktop = breite >= 1600 ? '100vw' : breite > 0 ? `${breite}px` : '50vw';
            const sizes = /\ssizes=/.test(tag) ? '' : ` sizes="${desktop === '100vw' ? '100vw' : `(max-width: 800px) 100vw, ${desktop}`}"`;
            return tag.replace(m[0], ` src="/img/${klein}" srcset="/img/${klein} 800w, /img/${gross} ${echt}w"${sizes}`);
          });
          // Wächter: ein sizes-Wert mit 0px macht Bilder unsichtbar → Build abbrechen statt still kaputt ausliefern.
          const kaputt = neu.match(/\ssizes="[^"]*\b0px[^"]*"/);
          if (kaputt) throw new Error(`webp-bilder: unsichtbares Bild (sizes mit 0px) in ${datei}: ${kaputt[0]}`);
          if (neu !== alt) writeFileSync(datei, neu);
        }
        logger.info(`${n} Bilder auf WebP umgestellt`);
      },
    },
  };
}
