import { defineConfig } from 'astro/config';
// inlineStylesheets: CSS direkt ins HTML, spart eine blockierende Anfrage (schnellere erste Anzeige auf dem Handy).
export default defineConfig({ site: 'https://retreatwelt.de', trailingSlash: 'always', build: { inlineStylesheets: 'always' } });
