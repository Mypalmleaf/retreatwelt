import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { staffeln, ohneStaffel, stornoRegel, stornoStufen } from './storno.mjs';

const daten = readFileSync(new URL('../data/reisen.ts', import.meta.url), 'utf8');

test('jeder Stornosatz steht genau so in den Reisedaten', () => {
  for (const s of [...staffeln.flatMap((x) => [x.satz, ...(x.weitere ?? [])]), ...ohneStaffel.flat()]) assert.ok(daten.includes(s), `fehlt in reisen.ts: ${s.slice(0, 90)}`);
});

test('kein Satz ist doppelt vergeben, alle Texte gibt es in beiden Sprachen', () => {
  const saetze = [...staffeln.map((x) => x.satz), ...ohneStaffel.flat()];
  assert.equal(new Set(saetze).size, saetze.length);
  for (const s of staffeln) for (const x of [...s.stufen.map((y) => y.was), s.danach, ...(s.gilt ? [s.gilt] : [])]) assert.ok(x.length === 2 && x[0] && x[1], s.satz.slice(0, 60));
});

test('Prozentzahlen und Beträge der Anzeige kommen alle im Satz des Veranstalters vor', () => {
  for (const s of staffeln) {
    const quelle = [s.satz, ...(s.weitere ?? [])].join(' ');
    for (const x of [...s.stufen.map((y) => y.was), s.danach]) for (const z of x[0].match(/\d+(?= %| €)/g) ?? []) {
      if (s.satz.startsWith('Storno (schriftlich): mehr als 60') && z === '400') { assert.ok(daten.includes('Anzahlung 400 € (nicht rückerstattbar)')); continue; }
      assert.ok(quelle.includes(z), `${z} fehlt in: ${s.satz.slice(0, 70)}`);
    }
  }
});

test('Stufen laufen der Reihe nach ab und werden nur teurer datiert', () => {
  for (const s of staffeln) {
    const d = stornoStufen(s, '2027-11-14', '2020-01-01').filter((x) => x.bis).map((x) => x.bis);
    assert.deepEqual(d, [...d].sort(), s.satz.slice(0, 60));
    assert.equal(new Set(d).size, d.length);
  }
});

test('Fristen: Tage, Monate, Monatsende, letzter Tag zählt noch', () => {
  const r = { stufen: [{ monate: 6, was: ['a', 'a'] }, { tage: 30, was: ['b', 'b'] }], danach: ['c', 'c'] };
  assert.deepEqual(stornoStufen(r, '2027-08-31', '2026-12-29').map((x) => x.bis), ['2027-02-28', '2027-08-01', null]);
  assert.equal(stornoStufen(r, '2027-08-31', '2027-08-01').length, 2);
  assert.equal(stornoStufen(r, '2027-08-31', '2027-08-02').length, 1);
});

test('geänderter Satz: keine Tabelle, sondern alte Darstellung', () => {
  assert.equal(stornoRegel([staffeln[0].satz + ' (neu)']), null);
  assert.deepEqual(stornoRegel(['x', staffeln[0].satz]).saetze, [1]);
});
