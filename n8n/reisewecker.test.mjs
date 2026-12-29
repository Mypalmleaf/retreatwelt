// node --test n8n/reisewecker.test.mjs
// Rechenknoten von „Neue Reisen per E-Mail“ mit Beispieldaten, ohne n8n und ohne Mailversand.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { workflow, PRUEFEN, ENTSCHEIDEN, TOKEN_LESEN, BESTAETIGEN, ABMELDEN, ALTE_OFFENE, ALTE_NACHWEISE } from './build-rw-reisewecker.mjs';

const lies = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const T = 'a'.repeat(48), AB = 'b'.repeat(48), T2 = 'c'.repeat(48), AB2 = 'd'.repeat(48);
const lauf = (code, { json = {}, items = [], knoten = {} } = {}) => new Function('$', '$json', '$input', code)(
  (n) => ({ first: () => ({ json: knoten[n] }) }), json, { all: () => items.map((j) => ({ json: j })), first: () => ({ json: items[0] }) }).map((i) => i.json);
const gut = { email: ' Gast@Example.org ', vorname: 'Änne-Marie', themen: 'Yoga-Retreat, Meditation & Stille', region: 'Europa', sprache: 'nur auf Deutsch', einwilligung: 'ja', seite: '/reisen/' };
const pruefen = (body) => lauf(PRUEFEN, { json: { body } })[0];
const vor = (min) => new Date(Date.now() - min * 60e3).toISOString();
const entscheiden = (items, e = pruefen(gut)) => lauf(ENTSCHEIDEN, { items, knoten: { 'Prüfen': e, Token: { token: T }, 'Abmelde-Token': { ab_token: AB } } })[0];

test('Workflow-Datei ist aktuell', () => assert.deepEqual(JSON.parse(lies('rw-reisewecker.json')), JSON.parse(JSON.stringify(workflow))));

test('Tabellennamen: keiner steckt in einem anderen (n8n sucht nach Namensteilen)', () => {
  const namen = [...new Set(workflow.nodes.filter((n) => n.type.endsWith('.dataTable')).map((n) => n.parameters.tableName ?? n.parameters.dataTableId.value)), 'nv_frist_anmeldungen', 'nv_widerrufe'];
  assert.equal(namen.length, 4);
  for (const a of namen) for (const b of namen) assert.ok(a === b || !b.includes(a), `${a} steckt in ${b}`);
});

test('Auswahl im Formular und im Workflow stimmen überein', () => {
  const liste = (name) => new Function(`return ${PRUEFEN.match(new RegExp(`const ${name} = (\\[.*?\\]);`))[1]}`)();
  const arten = new Function(`return ${lies('../src/data/site.ts').match(/export const arten = (\[[\s\S]*?\]) as const/)[1]}`)();
  const form = lies('../src/components/Reisewecker.astro');
  const optionen = (feld) => [...form.match(new RegExp(`<select name="${feld}">(.*?)</select>`))[1].matchAll(/<option>(.*?)<\/option>/g)].map((m) => m[1]);
  assert.deepEqual(liste('THEMEN'), arten);
  assert.deepEqual(liste('REGIONEN'), optionen('region'));
  assert.deepEqual(liste('SPRACHEN'), optionen('sprache'));
});

test('Eingabe: gute Daten bleiben, schlechte fliegen raus', () => {
  assert.deepEqual(pruefen(gut), { ok: true, spam: false, email: 'gast@example.org', vorname: 'Änne-Marie', themen: 'Yoga-Retreat, Meditation & Stille', region: 'Europa', sprache: 'nur auf Deutsch', seite: '/reisen/' });
  for (const email of ['', 'gast', 'a@b', 'a b@c.de', 'a@c.de,b@c.de', 'a@c.de\nBcc: x@y.de', '<a@c.de>', 'x'.repeat(190) + '@c.de']) assert.equal(pruefen({ ...gut, email }).ok, false, email);
  assert.equal(pruefen({ ...gut, einwilligung: undefined }).ok, false);
  assert.equal(pruefen(undefined).ok, false);
  for (const vorname of ['Gewinne http://x.de', 'www.x.de', 'Eva 100', '<b>Eva</b>', 'x'.repeat(41)]) assert.equal(pruefen({ ...gut, vorname }).vorname, '', vorname);
  const fremd = pruefen({ ...gut, themen: 'Casino', region: 'Mond', sprache: 'x', seite: 'https://boese.de' });
  assert.deepEqual([fremd.themen, fremd.region, fremd.sprache, fremd.seite], ['alle', 'egal', 'egal', '']);
});

test('Neue Adresse: Zeile und Mail mit Bestätigungslink, kein Abmelde-Token in der Mail', () => {
  const r = entscheiden([{}]);
  assert.equal(r.aktion, 'mail');
  assert.equal(r.zeile.bestaetigt_am, '');
  for (const s of [r.text, r.html]) { assert.ok(s.includes('https://retreatwelt.de/neue-reisen/bestaetigen/?t=' + T)); assert.ok(!s.includes(AB)); assert.ok(!/undefined|null|\{\{/.test(s)); }
  assert.ok(r.text.startsWith('Hallo Änne-Marie,'));
  assert.ok(r.html.includes('Meditation &amp; Stille'));
  assert.ok(entscheiden([{}], pruefen({ ...gut, vorname: '' })).text.startsWith('Hallo,'));
});

test('Bremsen: Doppelklick, Dauerfeuer, Massenanmeldung, Bot', () => {
  const offen = (min, email = 'gast@example.org') => ({ id: 1, email, angemeldet_am: vor(min), verschickt_am: vor(min), bestaetigt_am: '' });
  assert.equal(entscheiden([offen(5)]).aktion, 'still');
  assert.equal(entscheiden([offen(20)]).aktion, 'mail');
  // Mail ging nicht raus: ein zweiter Versuch muss sofort eine bekommen
  assert.equal(entscheiden([{ ...offen(1), verschickt_am: '' }]).aktion, 'mail');
  assert.equal(entscheiden([offen(100), offen(200), offen(300)]).aktion, 'still');
  assert.equal(entscheiden(Array.from({ length: 30 }, (_, i) => offen(10, `n${i}@example.org`))).aktion, 'stop');
  assert.equal(entscheiden([{}], pruefen({ ...gut, website: 'x' })).aktion, 'still');
  // schon bestätigt: gleiche Mail wie bei neuen Adressen, damit niemand Eintragungen ausforschen kann
  assert.equal(entscheiden([{ ...offen(5000), bestaetigt_am: vor(4000) }]).aktion, 'mail');
});

test('Token: nur 48 Hex-Zeichen, aus Seite oder Ein-Klick-Abmeldung', () => {
  assert.equal(lauf(TOKEN_LESEN, { json: { body: { t: T } } })[0].t, T);
  assert.equal(lauf(TOKEN_LESEN, { json: { body: { 'List-Unsubscribe': 'One-Click' }, query: { t: AB } } })[0].t, AB);
  for (const t of ['', T.slice(1), T + 'a', 'g'.repeat(48), { a: 1 }]) assert.equal(lauf(TOKEN_LESEN, { json: { body: { t } } })[0].t, '');
});

test('Bestätigen: neu, doppelt, unbekannt, ersetzt ältere Eintragung', () => {
  const b = (items, t = T) => lauf(BESTAETIGEN, { items, knoten: { 'Token lesen': { t } } })[0];
  const neu = { id: 2, email: 'g@example.org', token: T, ab_token: AB, angemeldet_am: vor(10), bestaetigt_am: '', letzte_mail_am: '' };
  const alt = { id: 1, email: 'g@example.org', token: T2, ab_token: AB2, angemeldet_am: vor(9000), bestaetigt_am: vor(8999), letzte_mail_am: '2026-12-01T00:00:00.000Z' };
  assert.deepEqual([b([neu]).neu, b([neu]).ab_token], [true, AB]);
  assert.deepEqual([b([alt, neu]).ab_token, b([alt, neu]).letzte_mail_am], [AB2, '2026-12-01T00:00:00.000Z']);
  assert.deepEqual(b([alt], T2), { ok: true, neu: false });
  assert.deepEqual(b([neu], ''), { ok: false, neu: false });
  assert.deepEqual(b([{}]), { ok: false, neu: false });
});

test('Abmelden: nur mit Abmelde-Token, nicht mit dem Bestätigungstoken', () => {
  const zeile = { id: 1, email: 'g@example.org', token: T, ab_token: AB, bestaetigt_am: vor(9) };
  const ab = (t, items = [zeile]) => lauf(ABMELDEN, { items, knoten: { 'Abmelde-Token lesen': { t } } })[0];
  assert.equal(ab(AB).email, 'g@example.org');
  for (const t of [T, '', T2]) assert.deepEqual(ab(t), { ok: false });
  assert.deepEqual(ab('', [{ id: 1, ab_token: '' }]), { ok: false });
});

test('Aufräumen: nur Unbestätigte nach 30 Tagen, Nachweise nach 3 Jahren', () => {
  const tage = (n) => vor(n * 1440);
  assert.deepEqual(lauf(ALTE_OFFENE, { items: [{ id: 1, angemeldet_am: tage(31), bestaetigt_am: '' }, { id: 2, angemeldet_am: tage(29), bestaetigt_am: '' }, { id: 3, angemeldet_am: tage(400), bestaetigt_am: tage(399) }, {}] }), [{ id: 1 }]);
  assert.deepEqual(lauf(ALTE_NACHWEISE, { items: [{ id: 1, abgemeldet_am: tage(1097) }, { id: 2, abgemeldet_am: tage(1000) }, {}] }), [{ id: 1 }]);
});
