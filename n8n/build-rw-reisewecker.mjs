// Erzeugt n8n/rw-reisewecker.json: „Neue Reisen per E-Mail“ (Double-Opt-in, Abmeldung, Aufräumen).
//   node n8n/build-rw-reisewecker.mjs
// Zwei n8n-Tabellen (liegen in der n8n-Datenbank und damit in der täglichen Sicherung):
//   rw_reisewecker              eine Zeile je Eintragung; bestaetigt_am leer = noch nicht bestätigt
//   rw_abmeldungen              nur Prüfwert der Adresse + Zeitpunkte (Nachweis der Einwilligung, 3 Jahre)
// Achtung: n8n sucht Tabellen nach Namensteilen (LIKE %name%). Kein Tabellenname darf in einem anderen stecken.
// Benachrichtigungen zu neuen Reisen verschickt dieser Ablauf NICHT.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const TABELLE = 'rw_reisewecker', ABMELDUNGEN = 'rw_abmeldungen';
const SPALTEN = ['email', 'vorname', 'themen', 'region', 'sprache', 'seite', 'einwilligung', 'token', 'ab_token', 'angemeldet_am', 'verschickt_am', 'bestaetigt_am', 'letzte_mail_am'];
const SPALTEN_AB = ['email_hash', 'einwilligung', 'angemeldet_am', 'bestaetigt_am', 'abgemeldet_am'];
const HERKUNFT = 'https://retreatwelt.de,https://www.retreatwelt.de';

// ---- Rechenknoten (laufen in n8n; Tests in reisewecker.test.mjs) ----
export const PRUEFEN = String.raw`// Eingang prüfen. Die Antwort verrät nie, ob eine Adresse schon eingetragen ist.
const THEMEN = ['Pilgerreise', 'Yoga-Retreat', 'Meditation & Stille', 'Ayurveda', 'Natur & Schamanismus', 'Mantra & Kirtan'];
const REGIONEN = ['egal', 'Indien und Asien', 'Europa', 'Deutschland, Österreich, Schweiz'];
const SPRACHEN = ['egal', 'nur auf Deutsch'];
const b = ($json.body && typeof $json.body === 'object') ? $json.body : {};
const email = String(b.email || '').trim().toLowerCase();
const spam = String(b.website || '') !== '';
const ok = spam || (b.einwilligung === 'ja' && email.length <= 190
  && /^[^\s@<>"',;:()\\]+@[a-z0-9äöüß-]+(\.[a-z0-9äöüß-]+)*\.[a-z]{2,}$/.test(email));
// Der Vorname steht in einer Mail an eine noch unbestätigte Adresse: nur Buchstaben, sonst weglassen (kein Weg für Werbetexte).
const roh = String(b.vorname || '').trim();
const vorname = /^\p{L}[\p{L}\p{M}'’ -]{0,39}$/u.test(roh) ? roh : '';
const gewaehlt = THEMEN.filter((t) => String(b.themen || '').split(',').map((x) => x.trim()).includes(t));
const aus = (liste, wert) => (liste.includes(String(wert)) ? String(wert) : 'egal');
const seite = /^\/[a-z0-9/-]{0,120}$/.test(String(b.seite || '')) ? String(b.seite) : '';
return [{ json: { ok, spam, email, vorname, themen: gewaehlt.length ? gewaehlt.join(', ') : 'alle',
  region: aus(REGIONEN, b.region), sprache: aus(SPRACHEN, b.sprache), seite } }];`;

export const ENTSCHEIDEN = String.raw`// mail = neue Zeile + Bestätigungsmail · still = nichts tun, trotzdem „ok“ antworten · stop = Bremse
const EINWILLIGUNG = '2026-12-29'; // Stand des Einwilligungstextes in src/components/Reisewecker.astro
const PRO_STUNDE = 30, ABSTAND_MS = 15 * 60e3, MAX_OFFEN = 3;
const e = $('Prüfen').first().json;
const jetzt = Date.now();
const zeilen = $input.all().map((i) => i.json).filter((r) => r.id);
const alter = (r) => jetzt - Date.parse(r.angemeldet_am || 0);
// Nur Eintragungen, deren Mail wirklich raus ist. Sonst bekäme ein zweiter Versuch nach einer Störung nie eine Mail.
const offen = zeilen.filter((r) => r.email === e.email && r.verschickt_am && !r.bestaetigt_am);
let aktion = 'mail';
if (e.spam) aktion = 'still';
else if (offen.some((r) => alter(r) < ABSTAND_MS) || offen.filter((r) => alter(r) < 7 * 864e5).length >= MAX_OFFEN) aktion = 'still';
else if (zeilen.filter((r) => alter(r) < 36e5).length >= PRO_STUNDE) aktion = 'stop';
if (aktion !== 'mail') return [{ json: { aktion } }];

const token = $('Token').first().json.token, ab_token = $('Abmelde-Token').first().json.ab_token;
const link = 'https://retreatwelt.de/neue-reisen/bestaetigen/?t=' + token;
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const auswahl = [['Themen', e.themen === 'alle' ? 'alle Themen' : e.themen], ['Ziel', e.region], ['Begleitsprache', e.sprache]];
const vor = ['Hallo' + (e.vorname ? ' ' + e.vorname : '') + ',', 'du hast dich auf retreatwelt.de für E-Mails zu neuen Reisen eingetragen. Deine Auswahl:'];
const bitte = 'Bitte bestätige deine Adresse mit einem Klick:';
const knopf = 'Ja, ich möchte die E-Mails bekommen';
const nach = ['Wir schreiben dir höchstens einmal im Monat und nur, wenn etwas Passendes dazukommt. Abmelden kannst du dich jederzeit.',
  'Warst du das nicht? Dann ignorier diese E-Mail einfach. Ohne Bestätigung tragen wir dich nicht ein und löschen die Eintragung nach 30 Tagen.'];
const fuss = 'Retreatwelt · Svaha UG (haftungsbeschränkt) · Im Bissinger Pfad 11 · 71706 Markgröningen\nImpressum: https://retreatwelt.de/impressum/ · Datenschutz: https://retreatwelt.de/datenschutz/';
const text = [...vor, auswahl.map(([l, v]) => l + ': ' + v).join('\n'), bitte + '\n' + link, ...nach, 'Herzliche Grüße\nStephan von Retreatwelt', '-- \n' + fuss].join('\n\n');
const p = (t) => '<p style="margin:0 0 14px">' + t + '</p>';
const html = '<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0;padding:20px 14px;background:#ffffff">'
  + '<div style="font-family:Georgia,serif;font-size:16px;line-height:1.55;color:#1d2626;max-width:560px">'
  + vor.map((t) => p(esc(t))).join('')
  + '<table cellpadding="4" style="font-size:15px;border-collapse:collapse;margin:0 0 14px">' + auswahl.map(([l, v]) => '<tr><td style="color:#5b6564;vertical-align:top;padding-right:12px">' + l + '</td><td>' + esc(v) + '</td></tr>').join('') + '</table>'
  + p(bitte)
  + '<p style="margin:0 0 14px"><a href="' + link + '" style="display:inline-block;background:#24595A;color:#ffffff;text-decoration:none;padding:13px 22px;border-radius:8px;font-family:Arial,sans-serif;font-weight:bold">' + knopf + '</a></p>'
  + p('<small style="color:#5b6564">Falls der Knopf nicht geht, öffne diese Adresse:<br><a href="' + link + '" style="color:#5b6564;word-break:break-all">' + link + '</a></small>')
  + nach.map((t) => p(esc(t))).join('') + p('Herzliche Grüße<br>Stephan von Retreatwelt')
  + '<p style="font-family:Arial,sans-serif;font-size:12px;color:#5b6564;border-top:1px solid #dccfb7;padding-top:10px;margin-top:24px">' + esc(fuss).replace(/\n/g, '<br>') + '</p></div></body></html>';
return [{ json: { aktion, betreff: 'Bitte bestätige: neue Reisen per E-Mail', text, html,
  zeile: { email: e.email, vorname: e.vorname, themen: e.themen, region: e.region, sprache: e.sprache, seite: e.seite, einwilligung: EINWILLIGUNG,
    token, ab_token, angemeldet_am: new Date(jetzt).toISOString(), verschickt_am: '', bestaetigt_am: '', letzte_mail_am: '' } } }];`;

export const TOKEN_LESEN = String.raw`// Aus der Seite (JSON) oder per Ein-Klick-Abmeldung des Mailprogramms (?t=…, RFC 8058)
const b = ($json.body && typeof $json.body === 'object') ? $json.body : {};
const t = String(b.t || ($json.query || {}).t || '');
return [{ json: { t: /^[a-f0-9]{48}$/.test(t) ? t : '' } }];`;

export const BESTAETIGEN = String.raw`// Neue Bestätigung ersetzt ältere Eintragungen derselben Adresse. Abmelde-Link und Monatsgrenze ziehen mit um.
const t = $('Token lesen').first().json.t;
const zeilen = $input.all().map((i) => i.json).filter((r) => r.id);
const r = t ? zeilen.find((z) => z.token === t) : null;
if (!r) return [{ json: { ok: false, neu: false } }];
if (r.bestaetigt_am) return [{ json: { ok: true, neu: false } }];
const alt = zeilen.filter((z) => z.email === r.email && z.bestaetigt_am);
return [{ json: { ok: true, neu: true, token: t, email: r.email, ab_token: alt[0]?.ab_token || r.ab_token,
  bestaetigt_am: new Date().toISOString(), letzte_mail_am: alt.map((z) => z.letzte_mail_am || '').sort().at(-1) || '' } }];`;

export const ABMELDEN = String.raw`const t = $('Abmelde-Token lesen').first().json.t;
const r = t ? $input.all().map((i) => i.json).find((z) => z.id && z.ab_token === t) : null;
if (!r) return [{ json: { ok: false } }];
return [{ json: { ok: true, email: r.email, einwilligung: r.einwilligung, angemeldet_am: r.angemeldet_am, bestaetigt_am: r.bestaetigt_am, abgemeldet_am: new Date().toISOString() } }];`;

export const ALTE_OFFENE = String.raw`// Nicht bestätigt nach 30 Tagen → löschen
return $input.all().map((i) => i.json).filter((r) => r.id && !r.bestaetigt_am && Date.now() - Date.parse(r.angemeldet_am) > 30 * 864e5).map((r) => ({ json: { id: r.id } }));`;
export const ALTE_NACHWEISE = String.raw`// Nachweis der Einwilligung nach 3 Jahren → löschen
return $input.all().map((i) => i.json).filter((r) => r.id && Date.now() - Date.parse(r.abgemeldet_am) > 3 * 365.25 * 864e5).map((r) => ({ json: { id: r.id } }));`;

// ---- Knoten ----
const nodes = [], connections = {};
let nr = 0;
const add = (name, type, typeVersion, parameters, x, y, extra = {}) => {
  nodes.push({ parameters, id: `rwwecker-${String(++nr).padStart(2, '0')}`, name, type: `n8n-nodes-base.${type}`, typeVersion, position: [x * 220, y * 180], ...extra });
  return name;
};
const von = (a, b, ausgang = 0) => { const m = ((connections[a] ??= { main: [] }).main); while (m.length <= ausgang) m.push([]); m[ausgang].push({ node: b, type: 'main', index: 0 }); };
const kette = (...n) => n.reduce((a, b) => (von(a, b), b));
const webhook = (name, path, y) => add(name, 'webhook', 2, { httpMethod: 'POST', path, responseMode: 'responseNode', options: { allowedOrigins: HERKUNFT } }, 0, y, { webhookId: path });
const code = (name, jsCode, x, y) => add(name, 'code', 2, { jsCode }, x, y);
const wenn = (name, leftValue, x, y) => add(name, 'if', 2.2, { conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, conditions: [{ id: 'c1', leftValue, rightValue: '', operator: { type: 'boolean', operation: 'true', singleValue: true } }], combinator: 'and' }, options: {} }, x, y);
const antwort = (name, responseBody, responseCode, x, y) => add(name, 'respondToWebhook', 1.1, { respondWith: 'json', responseBody, options: { responseCode, responseHeaders: { entries: [{ name: 'Cache-Control', value: 'no-store' }] } } }, x, y);
const tab = (n) => ({ __rl: true, mode: 'name', value: n });
const anlegen = (name, tableName, spalten, x, y) => add(name, 'dataTable', 1.1, { resource: 'table', operation: 'create', tableName, columns: { column: spalten.map((s) => ({ name: s, type: 'string' })) }, options: { createIfNotExists: true } }, x, y, { executeOnce: true, alwaysOutputData: true });
const alle = (name, t, x, y) => add(name, 'dataTable', 1.1, { resource: 'row', operation: 'get', dataTableId: tab(t), returnAll: true }, x, y, { executeOnce: true, alwaysOutputData: true });
const felder = (werte) => ({ mappingMode: 'defineBelow', value: werte, matchingColumns: [], schema: Object.keys(werte).map((id) => ({ id, displayName: id, required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true })) });
const einfuegen = (name, t, werte, x, y) => add(name, 'dataTable', 1.1, { resource: 'row', operation: 'insert', dataTableId: tab(t), columns: felder(werte), options: {} }, x, y);
const bed = (...c) => ({ conditions: c.map(([keyName, condition, keyValue]) => ({ keyName, condition, keyValue })) });
const loeschen = (name, t, filters, x, y) => add(name, 'dataTable', 1.1, { resource: 'row', operation: 'deleteRows', dataTableId: tab(t), matchType: 'allConditions', filters, options: {} }, x, y, { alwaysOutputData: true });
const zufall = (name, feld, x, y) => add(name, 'crypto', 1, { action: 'generate', encodingType: 'hex', stringLength: 48, dataPropertyName: feld }, x, y);

// 1. Eintragen
webhook('Eintragen', 'rw-wecker-anmelden', 0);
code('Prüfen', PRUEFEN, 1, 0);
wenn('Eingabe ok?', '={{ $json.ok }}', 2, 0);
antwort('Antwort Eingabefehler', '={"ok": false}', 400, 3, 1);
anlegen('Tabelle sicherstellen', TABELLE, SPALTEN, 3, 0);
zufall('Token', 'token', 4, 0);
zufall('Abmelde-Token', 'ab_token', 5, 0);
alle('Alle Eintragungen', TABELLE, 6, 0);
code('Entscheiden', ENTSCHEIDEN, 7, 0);
wenn('Mail?', "={{ $json.aktion === 'mail' }}", 8, 0);
einfuegen('Zeile anlegen', TABELLE, Object.fromEntries(SPALTEN.map((s) => [s, `={{ $json.zeile.${s} }}`])), 9, 0);
add('Bestätigungsmail', 'emailSend', 2.1, {
  fromEmail: 'Retreatwelt <hallo@retreatwelt.de>', toEmail: "={{ $('Entscheiden').first().json.zeile.email }}", subject: "={{ $('Entscheiden').first().json.betreff }}",
  emailFormat: 'both', text: "={{ $('Entscheiden').first().json.text }}", html: "={{ $('Entscheiden').first().json.html }}",
  options: { appendAttribution: false, replyTo: 'hallo@retreatwelt.de' },
}, 10, 0, { credentials: { smtp: { id: 'rwSmtpHallo', name: 'rw-smtp-hallo' } }, onError: 'continueErrorOutput' });
add('Versand merken', 'dataTable', 1.1, { resource: 'row', operation: 'update', dataTableId: tab(TABELLE), matchType: 'allConditions', filters: bed(['token', 'eq', "={{ $('Token').first().json.token }}"]), columns: felder({ verschickt_am: '={{ new Date().toISOString() }}' }), options: {} }, 11, 0);
antwort('Antwort ok', '={"ok": true}', 200, 12, 0);
wenn('Bremse?', "={{ $json.aktion === 'stop' }}", 9, 1);
antwort('Antwort Störung', '={"ok": false}', 503, 12, 1);
kette('Eintragen', 'Prüfen', 'Eingabe ok?', 'Tabelle sicherstellen', 'Token', 'Abmelde-Token', 'Alle Eintragungen', 'Entscheiden', 'Mail?', 'Zeile anlegen', 'Bestätigungsmail', 'Versand merken', 'Antwort ok');
von('Eingabe ok?', 'Antwort Eingabefehler', 1);
von('Mail?', 'Bremse?', 1);
von('Bremse?', 'Antwort Störung', 0);
von('Bremse?', 'Antwort ok', 1);
von('Bestätigungsmail', 'Antwort Störung', 1);

// 2. Bestätigen
webhook('Bestätigungslink', 'rw-wecker-ok', 3);
code('Token lesen', TOKEN_LESEN, 1, 3);
anlegen('Tabelle sicherstellen 2', TABELLE, SPALTEN, 2, 3);
alle('Alle Eintragungen 2', TABELLE, 3, 3);
code('Bestätigen', BESTAETIGEN, 4, 3);
wenn('Neu bestätigt?', '={{ $json.neu }}', 5, 3);
add('Bestätigung speichern', 'dataTable', 1.1, { resource: 'row', operation: 'update', dataTableId: tab(TABELLE), matchType: 'allConditions', filters: bed(['token', 'eq', '={{ $json.token }}']), columns: felder({ bestaetigt_am: '={{ $json.bestaetigt_am }}', ab_token: '={{ $json.ab_token }}', letzte_mail_am: '={{ $json.letzte_mail_am }}' }), options: {} }, 6, 3);
loeschen('Ältere ersetzen', TABELLE, bed(['email', 'eq', "={{ $('Bestätigen').first().json.email }}"], ['token', 'neq', "={{ $('Bestätigen').first().json.token }}"]), 7, 3);
antwort('Antwort Bestätigung', "={{ JSON.stringify({ ok: $('Bestätigen').first().json.ok }) }}", 200, 8, 3);
kette('Bestätigungslink', 'Token lesen', 'Tabelle sicherstellen 2', 'Alle Eintragungen 2', 'Bestätigen', 'Neu bestätigt?', 'Bestätigung speichern', 'Ältere ersetzen', 'Antwort Bestätigung');
von('Neu bestätigt?', 'Antwort Bestätigung', 1);

// 3. Abmelden: erst Nachweis sichern, dann löschen
webhook('Abmeldelink', 'rw-wecker-ab', 5);
code('Abmelde-Token lesen', TOKEN_LESEN, 1, 5);
anlegen('Tabelle sicherstellen 3', TABELLE, SPALTEN, 2, 5);
alle('Alle Eintragungen 3', TABELLE, 3, 5);
code('Abmelden', ABMELDEN, 4, 5);
wenn('Gefunden?', '={{ $json.ok }}', 5, 5);
add('Prüfwert', 'crypto', 1, { action: 'hash', type: 'SHA256', value: '={{ $json.email }}', dataPropertyName: 'email_hash', encoding: 'hex' }, 6, 5);
anlegen('Nachweistabelle sicherstellen', ABMELDUNGEN, SPALTEN_AB, 7, 5);
einfuegen('Nachweis speichern', ABMELDUNGEN, Object.fromEntries(SPALTEN_AB.map((s) => [s, `={{ $('Prüfwert').first().json.${s} }}`])), 8, 5);
loeschen('Eintragung löschen', TABELLE, bed(['email', 'eq', "={{ $('Abmelden').first().json.email }}"]), 9, 5);
antwort('Antwort Abmeldung', "={{ JSON.stringify({ ok: $('Abmelden').first().json.ok }) }}", 200, 10, 5);
kette('Abmeldelink', 'Abmelde-Token lesen', 'Tabelle sicherstellen 3', 'Alle Eintragungen 3', 'Abmelden', 'Gefunden?', 'Prüfwert', 'Nachweistabelle sicherstellen', 'Nachweis speichern', 'Eintragung löschen', 'Antwort Abmeldung');
von('Gefunden?', 'Antwort Abmeldung', 1);

// 4. Aufräumen
add('Täglich 3:40', 'scheduleTrigger', 1.2, { rule: { interval: [{ field: 'days', daysInterval: 1, triggerAtHour: 3, triggerAtMinute: 40 }] } }, 0, 7);
anlegen('Tabelle sicherstellen 4', TABELLE, SPALTEN, 1, 7);
alle('Alle Eintragungen 4', TABELLE, 2, 7);
code('Alte offene', ALTE_OFFENE, 3, 7);
loeschen('Alte offene löschen', TABELLE, bed(['id', 'eq', '={{ $json.id }}']), 4, 7);
anlegen('Nachweistabelle sicherstellen 2', ABMELDUNGEN, SPALTEN_AB, 1, 8);
alle('Alle Nachweise', ABMELDUNGEN, 2, 8);
code('Alte Nachweise', ALTE_NACHWEISE, 3, 8);
loeschen('Alte Nachweise löschen', ABMELDUNGEN, bed(['id', 'eq', '={{ $json.id }}']), 4, 8);
kette('Täglich 3:40', 'Tabelle sicherstellen 4', 'Alle Eintragungen 4', 'Alte offene', 'Alte offene löschen');
kette('Täglich 3:40', 'Nachweistabelle sicherstellen 2', 'Alle Nachweise', 'Alte Nachweise', 'Alte Nachweise löschen');

export const workflow = {
  id: 'rwReisewecker', name: 'rw-reisewecker – Neue Reisen per E-Mail: eintragen, bestätigen, abmelden (verschickt keine Benachrichtigungen)', active: false,
  nodes, connections,
  settings: { executionOrder: 'v1', saveDataSuccessExecution: 'none', saveDataErrorExecution: 'all', saveManualExecutions: false, saveExecutionProgress: false, executionTimeout: 60, timezone: 'Europe/Berlin' },
};
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('rw-reisewecker.json', import.meta.url), JSON.stringify(workflow, null, 2) + '\n');
  console.log(`rw-reisewecker.json: ${nodes.length} Knoten`);
}
