// node --test n8n/booking.test.mjs
// Nur den Rechenknoten mit Beispieldaten ausführen, ohne n8n, Stripe oder Mailversand.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');
const shared = read('../src/lib/booking.mjs').replaceAll('export ', '');
const first = { von: '2027-06-29', bis: '2027-07-06', preisDZ: 1229.50, preisEZ: 1559,
  frueh: { bis: '2027-01-31', preisDZ: 1064.50, preisEZ: 1359 } };
const long = { von: first.von, bis: '2027-07-08', preisDZ: 1674.50, preisEZ: 1999,
  frueh: { bis: '2027-01-31', preisDZ: 1349.50, preisEZ: 1799 } };
const trip = { slug: 'korfu', titel: 'Korfu', anbieter: 'Test', live: true, nurPaare: true, termine: [], termineV2: [first, long] };
const payload = { formular: 'buchung', modus: 'buchen_mit_gebuehr', reise: trip.slug, von: first.von,
  bis: long.bis, zimmer: 'ez', personen: 1, preisAnzeige: 1799, idempotenz: 'test-123456',
  vorname: 'Test', nachname: 'Gast', email: 'gast@example.invalid' };

for (const file of ['rw-buchung.json', 'rw-buchung-live.json']) {
  const { nodes } = JSON.parse(read(file));
  const code = nodes.find(n => n.name === 'Prüfen und rechnen').parameters.jsCode;
  const calculate = new Function('$', '$json', 'Date', code);
  const run = (data = {}, prices = {}, date = '2027-01-31T22:59:59Z') => {
    class Clock extends Date {
      constructor(...args) { super(...(args.length ? args : [date])); }
      static now() { return Date.parse(date); }
    }
    const request = () => ({ first: () => ({ json: { body: { ...payload, ...data } } }) });
    const feed = { statusCode: 200, body: { provisionProzent: 12, reisen: [{ ...trip, ...prices }] } };
    return calculate(request, feed, Clock)[0].json;
  };
  test(file + ' — beide Enddaten, Stripe und Rücksprung', () => {
    assert.ok(code.startsWith(shared), 'Workflow mit build-rw-buchung.py neu erzeugen');
    const a = run({ bis: first.bis, preisAnzeige: 1359 });
    const b = run();
    assert.equal(a.ok, true);
    assert.equal(b.ok, true);
    assert.notEqual(a.idemKey, b.idemKey);
    assert.equal(b.idemKey, run().idemKey);
    for (const [result, bis, total, fee] of [[a, first.bis, 1359, 163], [b, long.bis, 1799, 216]]) {
      const form = new URLSearchParams(result.stripeForm);
      assert.equal(result.buchung.bis, bis);
      assert.equal(result.buchung.gesamtpreis, total);
      assert.equal(result.buchung.rest, total - fee);
      assert.equal(form.get('line_items[0][price_data][unit_amount]'), String(fee * 100));
      assert.equal(form.get('metadata[bis]'), bis);
      assert.equal(form.get('payment_intent_data[metadata][bis]'), bis);
      const back = new URL(form.get('cancel_url')).searchParams;
      assert.equal(back.get('termin'), first.von);
      assert.equal(back.get('bis'), bis);
      assert.equal(back.get('zimmer'), 'ez');
      assert.equal(back.get('p'), '1');
      assert.equal(back.get('preis'), String(total));
    }
  });
  test(file + ' — Preise serverseitig, Frist in Berlin, keine stille Ersatzauswahl', () => {
    const pair = { personen: '2', zimmer: 'dz', preisAnzeige: 2699 };
    assert.equal(run(pair).buchung.gesamtpreis, 2699);
    const after = '2027-01-31T23:00:00Z';
    assert.equal(run(pair, {}, after).grund, 'preis');
    assert.equal(run({ ...pair, preisAnzeige: 3349 }, {}, after).buchung.gesamtpreis, 3349);
    for (const bad of [{ bis: undefined }, { bis: '2027-07-07' }, { von: '2027-06-28' }, { termin: first.von },
      { preisAnzeige: 1359 }, { preisAnzeige: undefined }, { personen: '1abc' }, { zimmer: 'dz-teilen' }]) {
      assert.equal(run(bad).ok, false);
    }
    const legacy = { termineV2: undefined, termine: [first, long] };
    assert.equal(run({}, legacy).ok, false);
    const oldPage = { von: undefined, termin: first.von, bis: undefined, preisAnzeige: 1559 };
    assert.equal(run(oldPage, {}, after).ok, false);
    assert.equal(run(oldPage, { ...legacy, termine: [first] }, after).ok, true);
    assert.equal(run({ bis: first.bis, preisAnzeige: 1559 }, { ...legacy, termine: [first] }, after).ok, false);
    if (file.includes('live')) assert.equal(run({}, { test: true }).ok, false);
  });
  test(file + ' — abgereister Termin wird nicht mehr angenommen', () => {
    const offer = { bis: first.bis, preisAnzeige: 1559 };
    // Letzte Sekunde des Anreisetags in Berlin (Sommerzeit), dann der Tag danach.
    assert.equal(run(offer, {}, '2027-06-29T21:59:59Z').ok, true);
    assert.deepEqual(run(offer, {}, '2027-06-29T22:00:00Z'), { ok: false, grund: 'auswahl' });
    assert.equal(run({ ...offer, von: undefined, termin: first.von, bis: undefined }, { termineV2: undefined, termine: [first] }, '2027-06-30T10:00:00Z').ok, false);
  });
  test(file + ' — Kurs oder eigenes Zimmer ohne erfundene Zimmerwahl', () => {
    for (const [flag, zimmer] of [['ohneUnterkunft', 'kurs'], ['eigenesZimmer', 'eigen']]) {
      const prices = { [flag]: true, nurPaare: false, termineV2: [{ von: first.von, bis: long.bis, preisDZ: 600 }] };
      const result = run({ zimmer, preisAnzeige: 600 }, prices);
      assert.equal(result.buchung.zimmer, zimmer);
      assert.equal(result.buchung.gebuehr, 72);
      assert.equal(run({ zimmer: 'dz-teilen', preisAnzeige: 600 }, prices).ok, false);
    }
  });
}
