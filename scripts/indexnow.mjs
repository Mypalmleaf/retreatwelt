// Meldet alle URLs aus der Sitemap an IndexNow (Bing, Yandex, Seznam, Naver u. a. teilen sich die Meldung).
// Läuft nach jedem Deploy in GitHub Actions (siehe .github/workflows/deploy.yml). Der Schlüssel ist absichtlich öffentlich:
// IndexNow prüft ihn über die Datei https://retreatwelt.de/<schlüssel>.txt.
import { readdirSync, readFileSync } from 'node:fs';
// Der Schlüssel steht in der öffentlichen Datei public/<schlüssel>.txt (32 Hex-Zeichen).
const datei = readdirSync(new URL('../public/', import.meta.url)).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
const KEY = readFileSync(new URL(`../public/${datei}`, import.meta.url), 'utf8').trim();
const HOST = 'retreatwelt.de';
const res = await fetch(`https://${HOST}/sitemap.xml`, { headers: { 'cache-control': 'no-cache' } });
const urls = [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
});
console.log(`IndexNow: ${urls.length} URLs gemeldet, Antwort ${r.status}`);
if (r.status >= 400 && r.status !== 429) process.exit(1);
