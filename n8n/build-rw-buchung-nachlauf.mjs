// Erzeugt n8n/rw-buchung-nachlauf.json: Sicherheitsnetz für „Fenster nach dem Bezahlen geschlossen“.
//   node n8n/build-rw-buchung-nachlauf.mjs
// Die Buchungsmails hängen am Aufruf der Danke-Seite. Kommt der Gast dort nie an, geht keine Mail raus.
// Dieser Ablauf sucht alle 10 Minuten bezahlte Buchungen ohne Mails und ruft dafür den Buchungs-Ablauf
// (rwBuchungLive, „bestaetigen“) genauso auf wie die Danke-Seite. Mailtexte und Zahlungsprüfung bleiben dort.
// Eigene Mail: nur die Warnung an hallo@, wenn nach einem Versuch noch Mails fehlen.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const DIR = '/home/node/.n8n-files/retreatwelt/';
const STRIPE = { httpHeaderAuth: { id: 'rwStripeLive', name: 'rw-stripe-live-checkout' } };
// Bewusst nicht rwSmtpHallo: Fällt der Versand über hallo@ aus, muss die Warnung trotzdem ankommen.
const SMTP_WARNUNG = { smtp: { id: 'nvSmtpBrevo', name: 'nv-smtp-brevo' } };

// ---- Rechenknoten (laufen in n8n; Tests in buchung-nachlauf.test.mjs) ----
const LESEN = String.raw`const PFLICHT = ['gast', 'anbieter', 'intern'];
// Extract-from-File legt den Inhalt je nach Version unter .data ab.
const inhalt = (it) => { const j = (it && it.json) || {}; return (j.data && typeof j.data === 'object' && !Array.isArray(j.data)) ? j.data : j; };
const buchungen = {};
for (const it of $input.all()) {
  const j = inhalt(it), nr = String(j.buchungsnr || '');
  if (!/^RW-\d{6}-[A-Z0-9]{4,8}$/.test(nr)) continue;
  const b = buchungen[nr] = buchungen[nr] || { nr, mails: {}, versuche: 0, letzter: '', zahlung: '' };
  if (j.kontakt) { b.session = String(j.stripeSession || ''); b.zeit = j.zeit; b.test = !!j.test; }
  else if (j.mails) b.mails = j.mails;
  else if (j.versuche) { b.versuche = j.versuche; b.letzter = j.letzter; }
  else if (j.stripeSession) b.zahlung = j.zeit;
}
const fehlt = (b) => PFLICHT.filter((k) => !b.mails[k]);
const alter = (iso) => Date.now() - Date.parse(iso);
`;

export const ZEITRAUM = String.raw`// Nur die Dateien der letzten 16 Tage (Lastschrift kann Tage dauern).
const tage = [];
for (let i = 0; i < 16; i++) tage.push(new Date(Date.now() - i * 864e5).toISOString().slice(2, 10).replace(/-/g, ''));
return [{ json: { dateien: '${DIR}{buchung,zahlung,mails,nachlauf}-RW-{' + tage.join(',') + '}-*.json' } }];`;

export const OFFENE = LESEN + String.raw`// Buchungen, bei denen noch mindestens eine der drei Mails fehlt.
const PAUSE_MIN = [0, 30, 120, 480]; // Abstand vor Versuch 1 bis 4, danach ist Schluss (die Warnung ist dann raus)
const jetzt = new Date();
const seltenDran = jetzt.getUTCHours() % 6 === 0 && jetzt.getUTCMinutes() < 10;
return Object.values(buchungen).filter((b) => /^cs_live_[A-Za-z0-9]{10,250}$/.test(b.session || '') && !b.test && fehlt(b).length
  && b.versuche < PAUSE_MIN.length && (!b.versuche || alter(b.letzter) >= PAUSE_MIN[b.versuche] * 60e3)
  // Nach 26 Stunden ist die Bezahlseite abgelaufen. Danach nur noch viermal am Tag nachsehen (späte Lastschrift).
  && (alter(b.zeit) < 26 * 36e5 || seltenDran)
).map((b) => ({ json: { nr: b.nr, session: b.session } }));`;

export const BEZAHLT = String.raw`// Nur weiter, was laut Stripe wirklich bezahlt ist.
const offene = $('Offene Buchungen').all().map((i) => i.json);
const antworten = $input.all().map((i) => i.json);
if (antworten.length && antworten.every((r) => [401, 403].includes(Number(r.statusCode)))) throw new Error('Stripe lehnt den Schlüssel ab');
return offene.filter((o, i) => {
  const r = antworten[i] || {}, s = (r.body && typeof r.body === 'object') ? r.body : {};
  return Number(r.statusCode) === 200 && s.id === o.session && s.status === 'complete' && s.payment_status === 'paid' && s.client_reference_id === o.nr;
}).map((json) => ({ json }));`;

export const NOCH_OFFEN = LESEN + String.raw`// Nach der Wartezeit neu gelesen: Ist der Gast inzwischen auf der Danke-Seite angekommen, macht die Seite den Rest.
const FRISCH_MS = 120e3;
return $('Bezahlt').all().map((i) => ({ ...i.json, b: buchungen[i.json.nr] }))
  .filter(({ b }) => b && fehlt(b).length && !(b.zahlung && alter(b.zahlung) < FRISCH_MS))
  .map(({ nr, session, b }) => ({ json: { buchungsnr: nr, session, versuche: b.versuche + 1, letzter: new Date().toISOString() } }));`;

export const WARNUNG = LESEN + String.raw`// Fehlt nach dem Versuch noch eine Mail? Dann eine kurze Warnung an uns, ohne Gastdaten.
const MAX = 4, WER = { gast: 'Gast', anbieter: 'Veranstalter', intern: 'interne Kopie' };
return $('Noch offen').all().map((i) => i.json).map((v) => {
  const b = buchungen[v.buchungsnr], liste = b ? fehlt(b) : [];
  if (!liste.length) return null;
  const letzter = v.versuche >= MAX;
  return { json: { subject: '[Buchung] ' + v.buchungsnr + ' ist bezahlt, aber Mails fehlen',
    text: ['Die Buchung ' + v.buchungsnr + ' ist bei Stripe bezahlt. Diese Mails sind nicht raus: ' + liste.map((k) => WER[k]).join(', ') + '.', '',
      'Versuch ' + v.versuche + ' von ' + MAX + '. ' + (letzter ? 'Es gibt keinen weiteren automatischen Versuch. Bitte jetzt von Hand schreiben.' : 'Der nächste Versuch kommt automatisch.'), '',
      'Der Veranstalter hat 48 Stunden Zeit zum Bestätigen. Weiß er noch nichts von der Buchung, bitte direkt anschreiben.',
      'Stripe: https://dashboard.stripe.com/search?query=' + v.buchungsnr].join('\n') } };
}).filter(Boolean);`;

// ---- Knoten ----
let x = 0;
const node = (name, type, typeVersion, parameters, extra = {}) => ({ parameters, name, type: 'n8n-nodes-base.' + type, typeVersion, position: [(x++) * 220, 300], ...extra });
const code = (name, jsCode) => node(name, 'code', 2, { jsCode });
const weich = { alwaysOutputData: true, onError: 'continueRegularOutput' };
const lesen = (nr) => [
  node('Dateien lesen ' + nr, 'readWriteFile', 1, { fileSelector: "={{ $('Zeitraum').first().json.dateien }}", options: {} }, { ...weich, executeOnce: true }),
  node('Dateien auslesen ' + nr, 'extractFromFile', 1, { operation: 'fromJson', options: {} }, weich),
];
const antwort = { response: { response: { fullResponse: true, neverError: true } }, batching: { batch: { batchSize: 1, batchInterval: 500 } } };

const nodes = [
  node('Alle 10 Minuten', 'scheduleTrigger', 1.2, { rule: { interval: [{ field: 'minutes', minutesInterval: 10 }] } }),
  code('Zeitraum', ZEITRAUM),
  ...lesen(1),
  code('Offene Buchungen', OFFENE),
  node('Bei Stripe nachfragen', 'httpRequest', 4.2, { url: '=https://api.stripe.com/v1/checkout/sessions/{{ $json.session }}', authentication: 'genericCredentialType',
    genericAuthType: 'httpHeaderAuth', options: { ...antwort, timeout: 12000 } }, { credentials: STRIPE, onError: 'continueRegularOutput' }),
  code('Bezahlt', BEZAHLT),
  node('Dem Gast Vortritt lassen', 'wait', 1.1, { amount: 90, unit: 'seconds' }, { webhookId: '5e0b7a94-3c1f-4d28-a6b5-91f0c7d2e843' }),
  ...lesen(2),
  code('Noch offen', NOCH_OFFEN),
  // Erst den Versuch festhalten, dann aufrufen: Klappt das Schreiben nicht, bricht der Ablauf hier ab, statt endlos zu mailen.
  node('Als Datei (Versuch)', 'convertToFile', 1.1, { operation: 'toJson', mode: 'each', options: { fileName: '=nachlauf-{{ $json.buchungsnr }}.json' } }),
  node('Speichern (Versuch)', 'readWriteFile', 1, { operation: 'write', fileName: '=' + DIR + '{{ $binary.data.fileName }}', options: {} }),
  code('Versuche', "return $('Noch offen').all().map((i) => ({ json: i.json }));"),
  node('Buchungsmails auslösen', 'httpRequest', 4.2, { method: 'POST', url: 'http://127.0.0.1:5678/webhook/retreatwelt-buchung-live', sendBody: true, specifyBody: 'json',
    jsonBody: "={{ JSON.stringify({ aktion: 'bestaetigen', nr: $json.buchungsnr, session_id: $json.session }) }}", options: { ...antwort, timeout: 40000 } }, { onError: 'continueRegularOutput' }),
  ...lesen(3),
  code('Fehlt noch etwas', WARNUNG),
  node('Warnung an uns', 'emailSend', 2.1, { fromEmail: 'Retreatwelt Formular <info@nichtsverschenkt.de>', toEmail: 'hallo@retreatwelt.de', subject: '={{ $json.subject }}',
    emailFormat: 'text', text: '={{ $json.text }}', options: { appendAttribution: false } }, { credentials: SMTP_WARNUNG }),
];

export const workflow = {
  id: 'rwBuchungNachlauf',
  name: 'rw-buchung-nachlauf – Buchungsmails nachholen, wenn der Gast die Danke-Seite nie erreicht (STRIPE LIVE, nur lesend)',
  active: false, nodes,
  connections: Object.fromEntries(nodes.slice(0, -1).map((n, i) => [n.name, { main: [[{ node: nodes[i + 1].name, type: 'main', index: 0 }]] }])),
  pinData: {},
  settings: { executionOrder: 'v1', saveDataSuccessExecution: 'none', saveDataErrorExecution: 'all', executionTimeout: 480, timezone: 'Europe/Berlin' },
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('rw-buchung-nachlauf.json', import.meta.url), JSON.stringify(workflow, null, 1));
  console.log('geschrieben: rw-buchung-nachlauf.json', nodes.length, 'Knoten');
}
