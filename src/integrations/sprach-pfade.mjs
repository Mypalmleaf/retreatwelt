// Build-Wächter: /en/, /fr/ … sind für spätere Sprachversionen reserviert (siehe src/i18n/index.ts).
// Retreatwelt ist bis zur Entscheidung im März 2027 nur auf Deutsch – eine Seite dort bricht den Build ab.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const RESERVIERT = ['en', 'fr', 'it', 'es', 'nl', 'pl'];
export default function sprachPfade() {
  return {
    name: 'sprach-pfade',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const root = fileURLToPath(dir);
        const treffer = RESERVIERT.filter((s) => existsSync(`${root}${s}`));
        if (treffer.length) throw new Error(`Reservierte Sprachpfade belegt: /${treffer.join('/, /')}/ – erst nach Sprachentscheidung (src/i18n/index.ts).`);
      },
    },
  };
}
