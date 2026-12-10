import { defineConfig } from 'astro/config';
import webpBilder from './src/integrations/webp-bilder.mjs';
import sprachPfade from './src/integrations/sprach-pfade.mjs';
// inlineStylesheets: CSS direkt ins HTML, spart eine blockierende Anfrage (schnellere erste Anzeige auf dem Handy).
// webpBilder: stellt nach dem Build alle /img/*.jpg auf WebP 800/1600 um (Dateien erzeugt scripts/bilder.mjs).
export default defineConfig({
  site: 'https://retreatwelt.de',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  integrations: [webpBilder(), sprachPfade()],
});
