// node --test n8n/buchung-nachlauf.test.mjs
// Rechenknoten des Nachlaufs mit Beispieldaten, ohne n8n, Stripe oder Mailversand.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { workflow, ZEITRAUM, OFFENE, BEZAHLT, NOCH_OFFEN, WARNUNG } from './build-rw-buchung-nachlauf.mjs';

const lies = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const JETZT = '2027-01-15T13:20:00Z', NR = 'RW-270115-ABC123', S = 'cs_live_a1B2c3D4e5F6';
const vor = (min, ab = JETZT) => new Date(Date.parse(ab) - min * 60e3).toISOString();
const lauf = (code, items = [], knoten = {}, jetzt = JETZT) => {
  class Uhr extends Date { constructor(...a) { super(...(a.length ? a : [jetzt])); } static now() { return Date.parse(jetzt); } }
  const wrap = (l) => l.map((json) => ({ json }));
  return new Function('$', '$input', 'Date', code)((n) => ({ all: () => wrap(knoten[n]), first: () => wrap(knoten[n])[0] }), { all: () => wrap(items) }, Uhr).map((i) => i.json);
};
const buchung = (o = {}) => ({ data: { buchungsnr: NR, zeit: vor(20), kontakt: { email: 'gast@example.invalid' }, stripeSession: S, ...o } });
const mails = (...k) => ({ data: { buchungsnr: NR, mails: Object.fromEntries(k.map((x) => [x, JETZT])) } });
const zahlung = (min) => ({ data: { buchungsnr: NR, zeit: vor(min), status: 'gebuehr_bezahlt', stripeSession: S, metadata: {} } });
const versuch = (versuche, min) => ({ data: { buchungsnr: NR, session: S, versuche, letzter: vor(min) } });
const offen = (items, jetzt) => lauf(OFFENE, items, {}, jetzt).length;

test('Workflow-Datei ist aktuell', () => assert.deepEqual(lies('rw-buchung-nachlauf.json'), JSON.parse(JSON.stringify(workflow))));

test('Passt zum Live-Ablauf: Webhook, Stripe-Zugang, Pflichtmails, Dateinamen', () => {
  const live = lies('rw-buchung-live.json').nodes, k = (n, l = workflow.nodes) => l.find((x) => x.name === n);
  assert.ok(k('Buchungsmails auslösen').parameters.url.endsWith('/webhook/' + k('Buchung (retreatwelt.de)', live).parameters.path));
  assert.deepEqual(k('Bei Stripe nachfragen').credentials, k('Bei Stripe nachfragen', live).credentials);
  assert.deepEqual([...k('Mails bauen', live).parameters.jsCode.matchAll(/key: '(\w+)'/g)].map((m) => m[1]).filter((v, i, a) => a.indexOf(v) === i), ['gast', 'anbieter', 'intern']);
  for (const [n, art] of [['Buchung', 'buchung'], ['Zahlung', 'zahlung'], ['Mails', 'mails']]) assert.ok(k(`Als Datei (${n})`, live).parameters.options.fileName.startsWith(`=${art}-`));
  assert.match(lauf(ZEITRAUM)[0].dateien, /\{buchung,zahlung,mails,nachlauf\}-RW-\{270115,270114,.*,261231\}-\*\.json$/);
});

test('Offen ist nur, wo wirklich Mails fehlen', () => {
  assert.equal(offen([buchung()]), 1);
  assert.equal(offen([buchung(), mails('gast', 'intern')]), 1);
  assert.equal(offen([buchung(), mails('gast', 'anbieter', 'intern')]), 0);
  assert.equal(offen([buchung({ stripeSession: 'cs_test_a1B2c3D4e5F6' })]), 0);
  assert.equal(offen([buchung({ test: true })]), 0);
  assert.equal(offen([buchung({ stripeSession: '' })]), 0);
  assert.equal(offen([{}, { error: 'keine Dateien' }, { data: [1] }]), 0);
});

test('Vier Versuche mit wachsendem Abstand, dann Schluss', () => {
  for (const [n, min, erwartet] of [[1, 29, 0], [1, 30, 1], [2, 119, 0], [2, 120, 1], [3, 479, 0], [3, 480, 1], [4, 9999, 0]])
    assert.equal(offen([buchung(), versuch(n, min)]), erwartet, `${n} Versuche, ${min} min`);
});

test('Abgelaufene Bezahlseiten nur viermal am Tag', () => {
  const alt = [buchung({ zeit: '2027-01-10T08:00:00Z' })];
  assert.equal(offen(alt), 0);
  assert.equal(offen(alt, '2027-01-15T12:05:00Z'), 1);
  assert.equal(offen(alt, '2027-01-15T12:15:00Z'), 0);
});

test('Bezahlt nur laut Stripe und nur für genau diese Buchung', () => {
  const o = { nr: NR, session: S }, gut = { id: S, status: 'complete', payment_status: 'paid', client_reference_id: NR };
  const n = (body, statusCode = 200) => lauf(BEZAHLT, [{ statusCode, body }], { 'Offene Buchungen': [o] }).length;
  assert.equal(n(gut), 1);
  for (const falsch of [{ status: 'open' }, { status: 'expired' }, { payment_status: 'unpaid' }, { client_reference_id: 'RW-270115-ANDERE' }, { id: 'cs_live_anderesitzung' }]) assert.equal(n({ ...gut, ...falsch }), 0, JSON.stringify(falsch));
  assert.equal(n(gut, 500), 0);
  assert.equal(lauf(BEZAHLT, [{ error: 'timeout' }], { 'Offene Buchungen': [o] }).length, 0);
  assert.throws(() => n({}, 401), /Schlüssel/);
  const zwei = lauf(BEZAHLT, [{ statusCode: 200, body: { ...gut, status: 'open' } }, { statusCode: 200, body: { ...gut, id: S + 'x', client_reference_id: 'RW-270115-ZWEI22' } }],
    { 'Offene Buchungen': [o, { nr: 'RW-270115-ZWEI22', session: S + 'x' }] });
  assert.deepEqual(zwei.map((b) => b.nr), ['RW-270115-ZWEI22']);
});

test('Gast kommt in der Wartezeit doch noch auf die Danke-Seite: kein zweiter Satz Mails', () => {
  const n = (...items) => lauf(NOCH_OFFEN, items, { Bezahlt: [{ nr: NR, session: S }] });
  assert.equal(n(buchung(), zahlung(0.1), mails('gast', 'anbieter', 'intern')).length, 0);
  assert.equal(n(buchung(), zahlung(0.1)).length, 0);
  assert.deepEqual(n(buchung()), [{ buchungsnr: NR, session: S, versuche: 1, letzter: new Date(JETZT).toISOString() }]);
  assert.equal(n(buchung(), zahlung(31), mails('gast'), versuch(1, 31))[0].versuche, 2);
});

test('Warnung nur, wenn etwas fehlt, und ohne Gastdaten', () => {
  const w = (versuche, ...items) => lauf(WARNUNG, items, { 'Noch offen': [{ buchungsnr: NR, session: S, versuche }] });
  assert.equal(w(1, buchung(), mails('gast', 'anbieter', 'intern')).length, 0);
  const [m] = w(1, buchung(), mails('gast', 'intern'));
  assert.match(m.text, /nicht raus: Veranstalter\./);
  assert.match(m.text, /nächste Versuch kommt automatisch/);
  assert.doesNotMatch(m.text + m.subject, /example\.invalid/);
  assert.match(w(4, buchung())[0].text, /von Hand/);
});
