// Run against the same static price feed that will ship with the checkout.
// Offline only. No n8n instance, Stripe account or customer data required.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { quote } from '../src/lib/booking.mjs';

const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
const feed = read('../dist/buchung/preise.json');
const trips = feed.reisen.filter(trip => trip.live && !trip.test);
const rooms = ['dz', 'ez', 'dz-teilen', 'kurs', 'eigen'];
const term = (slug, end) => trips.find(r => r.slug === slug).termineV2.find(t => t.bis === end);

test('Anfrageangebote bleiben außerhalb der Online-Zahlung', () => {
  for (const slug of ['frauenwoche-ferragudo-algarve', 'essenzcoaching-neo-vipassana-huebenthal']) {
    assert.ok(!feed.reisen.some(r => r.slug === slug), slug);
    const page = readFileSync(new URL('../dist/reisen/' + slug + '/index.html', import.meta.url), 'utf8');
    assert.match(page, /data-formular="anfrage"/);
    assert.ok(!page.includes('/reisen/' + slug + '/buchen/'), slug);
  }
});

test('Kailash ab 27. August: sichtbar, aber nur auf Anfrage', () => {
  const trip = trips.find(r => r.slug === 'moskito-tibet-kailash');
  for (const liste of [trip.termine, trip.termineV2]) {
    assert.equal(liste.length, 5);
    assert.ok(!liste.some(t => t.von === '2027-08-27'));
  }
  const page = path => readFileSync(new URL('../dist/' + path + '/moskito-tibet-kailash/index.html', import.meta.url), 'utf8');
  assert.match(page('reisen'), /value="2027-08-27\/2027-09-20"/);
  assert.ok(page('reisen').includes(' · nur auf Anfrage'));
  // Englische Seiten haben noch keine Online-Buchung: dort ist jeder Termin eine Anfrage.
  assert.ok(page('en/trips').includes('value="27.08.2027'));
  assert.ok(!page('en/trips').includes('name="auswahl"'));
  const checkout = readFileSync(new URL('../dist/reisen/moskito-tibet-kailash/buchen/index.html', import.meta.url), 'utf8');
  assert.ok(!checkout.includes('2027-08-27'));
  // Der Server lehnt den Termin auch bei einer direkten Anfrage ab, die anderen Termine nicht.
  const code = read('rw-buchung-live.json').nodes.find(n => n.name === 'Prüfen und rechnen').parameters.jsCode;
  const calculate = new Function('$', '$json', code);
  const run = (von, bis) => calculate(() => ({ first: () => ({ json: { body: {
    formular: 'buchung', modus: 'buchen_mit_gebuehr', reise: trip.slug, von, bis, personen: 1, zimmer: 'ez', preisAnzeige: 5900,
    vorname: 'Test', nachname: 'Gast', email: 'gast@example.invalid', idempotenz: 'test-123456' } } }) }), { statusCode: 200, body: feed })[0].json;
  assert.deepEqual(run('2027-08-27', '2027-09-20'), { ok: false, grund: 'termin' });
  assert.equal(run('2027-09-17', '2027-10-11').ok, true);
});

// npm test baut mit RW_HEUTE=2026-12-29: Nepal (26.12.) und Haus Gries (27.12.) sind da schon abgereist.
test('Abgereiste Termine stehen weder auf der Seite noch in der Preisliste', () => {
  const heute = '2026-12-29';
  for (const r of feed.reisen) for (const t of [...r.termine, ...r.termineV2]) assert.ok(t.von >= heute, r.slug + ' ' + t.von);
  for (const [slug, weg, tag] of [['yogareise-nepal-kathmandu-pokhara', '2026-12-26', '26.12.2026'], ['haus-gries-kontemplative-exerzitien', '2026-12-27', '27.12.2026']]) {
    for (const path of ['reisen/' + slug, 'en/trips/' + slug]) {
      const page = readFileSync(new URL('../dist/' + path + '/index.html', import.meta.url), 'utf8');
      assert.ok(!page.includes(weg), path);
      assert.ok(!page.includes('value="' + tag), path);
    }
  }
  const home = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  assert.ok(!home.includes('2026-12'), 'Startseite zeigt keinen Monat mehr, in dem nichts mehr beginnt');
});

test('Programme, Pauschalpreise und beide Frühbucherfristen', () => {
  const fixtures = [
    // slug, departure end, early and regular prices per double room (or programme), single prices
    ['qigong-retreat-korfu-arillas', '2027-07-06', 2129, 2459, 1359, 1559],
    ['qigong-retreat-korfu-arillas', '2027-07-08', 2699, 3349, 1799, 1999],
    ['qigong-retreat-korfu-arillas', '2027-09-02', 2129, 2459, 1359, 1559],
    ['qigong-retreat-kreta-sougia', '2027-06-08', 2649, 2899, 1699, 1889],
    ['qigong-und-tanz-zagori', '2027-09-09', 2249, 2469, 1289, 1399],
    ['qigong-wochenende-lindwedel-hannover', '2027-04-11', 668, 728, 374, 404],
    ['yoga-retreat-iraklia-kykladen', '2027-09-25', 600, 650],
  ];
  for (const [slug, end, early, normal, singleEarly, single] of fixtures) {
    const trip = trips.find(r => r.slug === slug);
    const t = term(slug, end);
    const r = { ...trip, termine: trip.termineV2 };
    const summer = !single;
    const cutoff = Date.parse(summer ? '2027-05-31T22:00Z' : '2027-01-31T23:00Z');
    for (const [now, price, ez] of [[cutoff - 1, early, singleEarly], [cutoff, normal, single]]) {
      const offer = (p, z) => quote(r, t.von, end, p, z, new Date(now));
      assert.equal((summer ? offer(1, 'kurs') : offer(2, 'dz')).sum, price, slug);
      assert.equal(offer(1, 'ez')?.sum, ez, slug);
      if (trip.nurPaare) {
        assert.equal(offer(1, 'dz-teilen'), null);
        assert.equal(offer(3, 'dz'), null);
      }
    }
  }
  assert.equal(term('weihnachten-suedindien-puttaparthi-arunachala', '2028-01-03').preisDZ, 3490);
});

for (const file of ['rw-buchung.json', 'rw-buchung-live.json']) {
  test(file + ' — alle buchbaren Termine, Zimmer und Gruppengrößen gegen die veröffentlichte Preisliste', () => {
    const code = read(file).nodes.find(n => n.name === 'Prüfen und rechnen').parameters.jsCode;
    const calculate = new Function('$', '$json', 'Date', code);
    class Clock extends Date {
      constructor(...args) { super(...(args.length ? args : ['2026-12-15T12:00Z'])); }
    }
    assert.ok(trips.length);
    let valid = 0, rejected = 0;
    for (const trip of trips) {
      const r = { ...trip, termine: trip.termineV2 };
      for (const t of r.termine) {
        if (t.frueh || r.nurPaare || r.eigenesZimmer || r.ohneUnterkunft) {
          assert.ok(!trip.termine.some(x => x.von === t.von), 'Alte Preisabfrage darf keine Ersatzrate liefern');
        }
        for (const personen of [1, 2, 3, 4]) for (const zimmer of rooms) {
          const price = quote(r, t.von, t.bis, personen, zimmer, new Clock());
          const body = {
            formular: 'buchung', modus: 'buchen_mit_gebuehr', reise: r.slug, von: t.von, bis: t.bis,
            personen, zimmer, preisAnzeige: price?.sum ?? t.preisDZ * personen,
            vorname: 'Test', nachname: 'Gast', email: 'gast@example.invalid', idempotenz: 'test-123456',
          };
          const request = () => ({ first: () => ({ json: { body } }) });
          const result = calculate(request, { statusCode: 200, body: feed }, Clock)[0].json;
          const label = [r.slug, t.bis, personen, zimmer].join(' ');
          assert.equal(result.ok, !!price, label);
          if (!price) { rejected++; continue; }
          valid++;
          const fee = Math.round(price.sum * feed.provisionProzent / 100);
          const b = result.buchung;
          assert.deepEqual([b.termin, b.bis, b.gesamtpreis, b.gebuehr, b.rest],
            [t.von, t.bis, price.sum, fee, price.sum - fee], label);
          const stripe = new URLSearchParams(result.stripeForm);
          assert.equal(stripe.get('line_items[0][price_data][unit_amount]'), String(fee * 100), label);
        }
      }
    }
    console.log(file, { valid, rejected });
  });
}
