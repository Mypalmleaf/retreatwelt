import { defineConfig } from 'astro/config';
import webpBilder from './src/integrations/webp-bilder.mjs';
import sprachPfade from './src/integrations/sprach-pfade.mjs';
// inlineStylesheets: CSS direkt ins HTML, spart eine blockierende Anfrage (schnellere erste Anzeige auf dem Handy).
// webpBilder: stellt nach dem Build alle /img/*.jpg auf WebP 800/1600 um (Dateien erzeugt scripts/bilder.mjs).
export default defineConfig({
  site: 'https://retreatwelt.de',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  // 21.12.2026 Cave of the Heart: 5-Tage-Seite umbenannt, alte Adressen leiten weiter.
  redirects: {
    '/reisen/cave-of-the-heart-silent-retreat-algarve/': '/reisen/cave-of-the-heart-karuna-5-days-silence/',
    '/reisen/cave-of-the-heart-silent-retreat-algarve/buchen/': '/reisen/cave-of-the-heart-karuna-5-days-silence/buchen/',
    '/en/trips/cave-of-the-heart-silent-retreat-algarve/': '/en/trips/cave-of-the-heart-karuna-5-days-silence/',
  },
  integrations: [webpBilder(), sprachPfade()],
});
