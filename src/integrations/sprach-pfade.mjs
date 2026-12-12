// Build-Wächter: /en/, /fr/ … sind für spätere Sprachversionen reserviert (siehe src/i18n/index.ts).
// Deutsch + Englisch (/en/) seit 12.12.2026 (Stephan). Weitere Sprachpfade brechen den Build ab.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const RESERVIERT = ['fr', 'it', 'es', 'nl', 'pl'];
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
