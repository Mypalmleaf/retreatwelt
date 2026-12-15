# Erzeugt n8n/rw-buchung.json (Workflow für die Svaha-n8n). Aufruf: python3 n8n/build-rw-buchung.py
# Online-Buchung mit Anzahlung (Stephan 10.12.2026; seit 14.12. „Anzahlung“ statt „Buchungsgebühr“): Gast zahlt online 12 % (= Provision),
# den Rest direkt an den Anbieter. Stripe-Testmodus.
# Mails (Texte von Stephan freigegeben 10.12.2026, Fassung „Anzahlung“ freigegeben 14.12.2026): nach bestätigter Zahlung je 1 Mail an Gast, Anbieter, intern,
# von hallo@retreatwelt.de (SMTP-Credential rwSmtpHallo, NIE Brevo). Testbuchungen gehen komplett nur an hallo@.
# Anbieter-Adressen liegen NUR auf dem Server (/home/node/.n8n-files/retreatwelt/anbieter.json) – das Repo ist öffentlich.
import json, os, sys
from pathlib import Path

# Live-Fassung: python3 n8n/build-rw-buchung.py --live → n8n/rw-buchung-live.json
# (eigener Webhook retreatwelt-buchung-live, Stripe-LIVE-Credential rwStripeLive, nur Reisen mit live: true, keine Testreise).
LIVE = '--live' in sys.argv

WH = 'Buchung (retreatwelt.de)'
CRED = ({'httpHeaderAuth': {'id': 'rwStripeLive', 'name': 'rw-stripe-live-checkout'}} if LIVE
        else {'httpHeaderAuth': {'id': 'nvStripeTestRead', 'name': 'nv-stripe-test-checkout-lesen'}})
STRIPE_NODE = 'Stripe-Bezahlseite anlegen' + ('' if LIVE else ' (Testmodus)')
SMTP = {'smtp': {'id': 'rwSmtpHallo', 'name': 'rw-smtp-hallo'}}
DIR = '/home/node/.n8n-files/retreatwelt/'
NOSTORE = {'responseHeaders': {'entries': [{'name': 'Cache-Control', 'value': 'no-store'}]}}


def ifnode(name, expr, pos):
    return {'parameters': {'conditions': {'options': {'caseSensitive': True, 'leftValue': '', 'typeValidation': 'loose', 'version': 2},
            'conditions': [{'id': 'c1', 'leftValue': '={{ ' + expr + ' }}', 'rightValue': '', 'operator': {'type': 'boolean', 'operation': 'true', 'singleValue': True}}],
            'combinator': 'and'}, 'options': {}}, 'name': name, 'type': 'n8n-nodes-base.if', 'typeVersion': 2.2, 'position': pos}


def code(name, js, pos):
    return {'parameters': {'jsCode': js.replace('__WH__', WH).replace('__LIVE__', 'true' if LIVE else 'false')}, 'name': name, 'type': 'n8n-nodes-base.code', 'typeVersion': 2, 'position': pos}


def resp(name, body, pos, nr=200):
    o = dict(NOSTORE) if nr == 200 else {'responseCode': nr, **NOSTORE}
    return {'parameters': {'respondWith': 'json', 'responseBody': body, 'options': o}, 'name': name, 'type': 'n8n-nodes-base.respondToWebhook', 'typeVersion': 1.1, 'position': pos}


def tofile(name, fn, pos):
    return {'parameters': {'operation': 'toJson', 'mode': 'each', 'options': {'fileName': fn}}, 'name': name, 'type': 'n8n-nodes-base.convertToFile', 'typeVersion': 1.1, 'position': pos}


def write(name, pos):
    return {'parameters': {'operation': 'write', 'fileName': '=/home/node/.n8n-files/retreatwelt/{{ $binary.data.fileName }}', 'options': {}},
            'name': name, 'type': 'n8n-nodes-base.readWriteFile', 'typeVersion': 1, 'position': pos}


def http(name, pos, url, post=False):
    p = {'url': url, 'authentication': 'genericCredentialType', 'genericAuthType': 'httpHeaderAuth',
         'options': {'response': {'response': {'fullResponse': True, 'neverError': True}}, 'timeout': 12000}}
    if post:
        p = {'method': 'POST', **p, 'sendHeaders': True, 'headerParameters': {'parameters': [{'name': 'Idempotency-Key', 'value': '={{ $json.idemKey }}'}]},
             'sendBody': True, 'contentType': 'raw', 'rawContentType': 'application/x-www-form-urlencoded', 'body': '={{ $json.stripeForm }}'}
    return {'parameters': p, 'name': name, 'type': 'n8n-nodes-base.httpRequest', 'typeVersion': 4.2, 'position': pos, 'credentials': CRED}


# Dieselbe Auswahl- und Preislogik wie im Browser. Der n8n-Code-Node kann das Modul nicht importieren.
BOOKING = (Path(__file__).resolve().parents[1] / 'src/lib/booking.mjs').read_text(encoding='utf-8')
assert 'export function quote(' in BOOKING
PRUEFEN = BOOKING.replace('export ', '') + r"""
// Alles Wichtige rechnet der Server selbst – aus der Preisliste auf retreatwelt.de, nicht aus dem Browser.
const w = $('__WH__').first().json;
const b = w.body || {}, h = w.headers || {};
const r = $json || {};
const P = (r.body && typeof r.body === 'object') ? r.body : {};
const nein = (grund) => [{ json: { ok: false, grund } }];
const s = (v, n = 200) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
if (Number(r.statusCode) !== 200 || !Array.isArray(P.reisen) || !(P.provisionProzent > 0)) return nein('preisliste');
if (b.formular !== 'buchung' || b.modus !== 'buchen_mit_gebuehr') return nein('modus');
const reise = P.reisen.find((x) => x.slug === b.reise);
if (!reise) return nein('reise');
if (__LIVE__ && (reise.test || !reise.live)) return nein('reise');
const termine = reise.termineV2 ?? reise.termine;
if (!Array.isArray(termine)) return nein('preisliste');
// Neue Formulare senden von/bis. Ein alter Workflow erwartet termin und kann sie
// daher auch mit zwischengespeicherten Preisen nicht versehentlich abrechnen.
const modern = b.von !== undefined;
if (modern && (!Array.isArray(reise.termineV2) || b.termin !== undefined || !b.bis)) return nein('termin');
const von = modern ? b.von : b.termin;
const starts = termine.filter((x) => x.von === von);
// Alte Seiten schicken nur den Beginn. Bei Mehrdeutigkeit nie den ersten Treffer buchen.
if (!modern && starts.length !== 1) return nein('termin');
const bis = b.bis === undefined ? starts[0]?.bis : b.bis;
if (typeof bis !== 'string' || starts.filter((x) => x.bis === bis).length !== 1) return nein('termin');
const p = typeof b.personen === 'string' && /^[1-4]$/.test(b.personen) ? Number(b.personen) : b.personen;
if (!Number.isInteger(p) || p < 1 || p > 4) return nein('personen');
const zimmer = b.zimmer;
const angebot = quote({ ...reise, termine }, von, bis, p, zimmer);
if (!angebot) return nein('auswahl');
const { t, sum: gesamt } = angebot;
if (!Number.isFinite(gesamt) || gesamt <= 0 || b.preisAnzeige !== gesamt) return nein('preis');
const gebuehr = Math.round(gesamt * P.provisionProzent / 100);
const rest = gesamt - gebuehr;
const email = s(b.email, 200);
if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return nein('email');
const vorname = s(b.vorname, 80), nachname = s(b.nachname, 80);
if (!vorname || !nachname) return nein('name');
const reisende = [`${vorname} ${nachname}`];
for (let i = 2; i <= p; i++) reisende.push(`${s(b['vorname' + i], 80)} ${s(b['nachname' + i], 80)}`.trim());
const ORIGINS = __LIVE__ ? ['https://retreatwelt.de', 'https://www.retreatwelt.de'] : ['https://retreatwelt.de', 'https://www.retreatwelt.de', 'http://localhost:4327'];
const origin = ORIGINS.includes(h.origin) ? h.origin : 'https://retreatwelt.de';
const idem = s(b.idempotenz, 80).replace(/[^A-Za-z0-9-]/g, '');
if (idem.length < 6) return nein('idempotenz');
const jetzt = new Date();
const nr = 'RW-' + jetzt.toISOString().slice(2, 10).replace(/-/g, '') + '-' + idem.replace(/-/g, '').slice(0, 6).toUpperCase();
// n8n-Task-Runner: kein URLSearchParams, evtl. keine Locale-Daten – darum von Hand.
const eur = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €';
const dt = (iso) => iso.split('-').reverse().join('.');
const teile = [];
const f = { set: (k, v) => teile.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(v))) };
f.set('mode', 'payment');
f.set('locale', 'de');
f.set('customer_email', email);
f.set('client_reference_id', nr);
f.set('line_items[0][quantity]', '1');
f.set('line_items[0][price_data][currency]', 'eur');
f.set('line_items[0][price_data][unit_amount]', String(gebuehr * 100));
f.set('line_items[0][price_data][product_data][name]', `Anzahlung ${P.provisionProzent} % – ${reise.titel}`);
f.set('line_items[0][price_data][product_data][description]', `${dt(t.von)}–${dt(t.bis)}, ${p} ${p === 1 ? 'Person' : 'Personen'}. Teil des Reisepreises von ${eur(gesamt)}, angenommen im Namen von ${reise.anbieter}; den Rest von ${eur(rest)} zahlst du direkt an ${reise.anbieter}.`);
f.set('payment_intent_data[description]', `Retreatwelt ${nr} – Anzahlung ${reise.titel}`);
const meta = { buchungsnr: nr, reise: reise.slug, termin: t.von, bis: t.bis, personen: String(p), zimmer, gesamtpreis: String(gesamt), gebuehr: String(gebuehr), rest: String(rest), anbieter: reise.anbieter, test: String(!!reise.test) };
for (const [k, v] of Object.entries(meta)) { f.set(`metadata[${k}]`, v); f.set(`payment_intent_data[metadata][${k}]`, v); }
f.set('success_url', `${origin}/buchung/danke/?nr=${nr}&bezahlt=1&session_id={CHECKOUT_SESSION_ID}`);
f.set('cancel_url', `${origin}/reisen/${reise.slug}/buchen/?termin=${t.von}&bis=${t.bis}&p=${p}&zimmer=${zimmer}&preis=${gesamt}&abgebrochen=1`);
const idemKey = ['rw', idem, reise.slug, t.von, t.bis, p, zimmer, gesamt, encodeURIComponent(email)].join('_').slice(0, 250);
return [{ json: {
  ok: true, nr, idemKey, stripeForm: teile.join('&'),
  buchung: { buchungsnr: nr, zeit: jetzt.toISOString(), status: 'offen', reise: reise.slug, titel: reise.titel, anbieter: reise.anbieter, test: !!reise.test,
    termin: t.von, bis: t.bis, personen: p, zimmer, reisende, gesamtpreis: gesamt, gebuehr, rest, provisionProzent: P.provisionProzent, restTage: reise.restzahlungTageVorher ?? null,
    kontakt: { vorname, nachname, email, telefon: s(b.telefon, 40), strasse: s(b.strasse, 120), plz: s(b.plz, 12), ort: s(b.ort, 80), land: s(b.land, 40) },
    nachricht: s(b.nachricht, 2000) },
} }];"""

ERGEBNIS = r"""const r = $json || {};
const s = (r.body && typeof r.body === 'object') ? r.body : {};
const vorher = $('Prüfen und rechnen').first().json;
const ok = Number(r.statusCode) === 200 && s.object === 'checkout.session' && typeof s.url === 'string' && s.url.startsWith('https://checkout.stripe.com/');
return [{ json: { ok, checkoutUrl: ok ? s.url : '', code: Number(r.statusCode || 0), stripeFehler: ok ? '' : String((s.error && (s.error.code || s.error.type)) || ''),
  datei: { ...vorher.buchung, stripeSession: ok ? s.id : '' }, buchungsnr: vorher.nr } }];"""

SITZUNG = r"""const b = $('__WH__').first().json.body || {};
const id = String(b.session_id || ''), nr = String(b.nr || '');
const ok = /^cs_(test|live)_[A-Za-z0-9]{10,250}$/.test(id) && /^RW-\d{6}-[A-Z0-9]{4,8}$/.test(nr);
return [{ json: { ok, id, nr } }];"""

BEWERTEN = r"""// Bezahlt nur, wenn Stripe es sagt – und die Sitzung zu genau dieser Buchungsnummer gehört.
const r = $json || {};
const s = (r.body && typeof r.body === 'object') ? r.body : {};
const nr = $('Sitzung prüfen').first().json.nr;
const m = s.metadata || {};
const bezahlt = Number(r.statusCode) === 200 && s.object === 'checkout.session' && s.status === 'complete' && s.payment_status === 'paid' && s.client_reference_id === nr && m.buchungsnr === nr;
return [{ json: { bezahlt, datei: { buchungsnr: nr, zeit: new Date().toISOString(), status: bezahlt ? 'gebuehr_bezahlt' : 'nicht_bezahlt', stripeSession: s.id || '', betrag: (s.amount_total || 0) / 100, waehrung: s.currency || '', email: (s.customer_details && s.customer_details.email) || s.customer_email || '', test: s.livemode === false, metadata: m } } }];"""


MAILS = r"""// Baut die 3 freigegebenen Mails (Texte: Stephan 10.12.2026). Schickt nur, was noch nicht raus ist.
const INTERN = 'hallo@retreatwelt.de';
const nr = $('Sitzung prüfen').first().json.nr;
const zahlung = $('Bewerten').first().json.datei;
let buchung = null, schon = {}, anbieterListe = {};
// Extract-from-File legt den Inhalt je nach Version unter .data ab.
const inhalt = (it) => { const j = (it && it.json) || {}; return (j.data && typeof j.data === 'object' && !Array.isArray(j.data)) ? j.data : j; };
for (const it of $input.all()) {
  const j = inhalt(it);
  if (j.buchungsnr === nr && j.kontakt) buchung = j;
  else if (j.buchungsnr === nr && j.mails) schon = j.mails;
  else if (j.anbieter && typeof j.anbieter === 'object') anbieterListe = j.anbieter;
}
if (!buchung) return [{ json: { senden: false, grund: 'buchung_fehlt', nr } }];
const B = buchung, K = B.kontakt;
const test = !!B.test || zahlung.test === true;
const eur = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €';
const dt = (iso) => iso.split('-').reverse().join('.');
// Berliner Zeit ohne Intl (MEZ/MESZ: letzter Sonntag im März/Oktober, 01:00 UTC).
const lastSun = (y, m) => { const d = new Date(Date.UTC(y, m + 1, 0)); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return d; };
const berlin = (d) => { const y = d.getUTCFullYear(); const a = lastSun(y, 2), b = lastSun(y, 9); a.setUTCHours(1); b.setUTCHours(1);
  return new Date(d.getTime() + ((d >= a && d < b) ? 2 : 1) * 3600e3); };
const TAGE = ['So.', 'Mo.', 'Di.', 'Mi.', 'Do.', 'Fr.', 'Sa.'];
const pad = (n) => String(n).padStart(2, '0');
const f = berlin(new Date(new Date(zahlung.zeit).getTime() + 48 * 3600e3));
const frist = `${TAGE[f.getUTCDay()]} ${pad(f.getUTCDate())}.${pad(f.getUTCMonth() + 1)}., ${pad(f.getUTCHours())}:${pad(f.getUTCMinutes())} Uhr`;
const p = B.personen;
const zimmer = { ez: p === 1 ? 'Einzelzimmer' : `${p} Einzelzimmer`, dz: p === 2 ? '1 Doppelzimmer' : 'Doppelzimmer', 'dz-teilen': 'Doppelzimmer teilen', kurs: 'ohne Unterkunft', eigen: 'eigenes Zimmer pro Person' }[B.zimmer] || 'Doppelzimmer';
const reisende = B.reisende.join(', ');
const restFrist = B.restTage ? `spätestens ${B.restTage} Tage vor Reisebeginn` : 'rechtzeitig vor Reisebeginn';
const A = anbieterListe[B.anbieter] || {};
const anbieterMail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(A.email || '') ? A.email : '';
const FUSS_GAST = '—\nRetreatwelt ist ein Angebot der Svaha UG (haftungsbeschränkt), Im Bissinger Pfad 11, 71706 Markgröningen · Amtsgericht Stuttgart, HRB 808874 · hallo@retreatwelt.de';
const FUSS_ANB = '—\nSvaha UG (haftungsbeschränkt), Im Bissinger Pfad 11, 71706 Markgröningen · Amtsgericht Stuttgart, HRB 808874';
const gast = {
  key: 'gast', to: K.email,
  subject: `Deine Buchung ${nr}: ${B.titel} – Anzahlung ist angekommen`,
  text: [`Hallo ${K.vorname},`, '', 'danke für deine Buchung! Hier hast du alles auf einen Blick:', '',
    `Reise: ${B.titel}`, `Termin: ${dt(B.termin)} – ${dt(B.bis)}`, `Reisende: ${reisende}`, `Zimmer: ${zimmer}`,
    `Veranstalter: ${B.anbieter}`, `Gesamtpreis: ${eur(B.gesamtpreis)}`, `Buchungsnummer: ${nr}`, '',
    'So läuft die Zahlung',
    `- ${eur(B.gebuehr)} Anzahlung hast du eben bezahlt. Retreatwelt hat sie im Namen von ${B.anbieter} angenommen; sie ist Teil deines Reisepreises.`,
    `- ${eur(B.rest)} Rest zahlst du direkt an ${B.anbieter}, ${restFrist}.`, '',
    'Wie es weitergeht',
    `1. ${B.anbieter} bestätigt deine Buchung innerhalb von 48 Stunden, also bis ${frist}. Mit der Bestätigung bekommst du die Reisebedingungen und die Zahlungsdaten für den Rest.`,
    `2. Kommt bis dahin keine Bestätigung, bekommst du die ${eur(B.gebuehr)} komplett zurück. Dafür musst du nichts tun.`, '',
    'Den Zahlungsbeleg für die Anzahlung bekommst du von Stripe in einer eigenen Mail.', '',
    `Fragen zum Programm, zur Anreise oder zum Essen klärst du am besten direkt mit ${B.anbieter}. Bei allem anderen antworte einfach auf diese Mail.`, '',
    'Ich wünsche dir eine schöne Vorfreude!', 'Stephan von Retreatwelt', '', FUSS_GAST].join('\n'),
};
const anbieter = {
  key: 'anbieter', to: anbieterMail || INTERN,
  subject: `${anbieterMail ? '' : '[ANBIETER-ADRESSE FEHLT – bitte weiterleiten] '}Neue Buchung ${nr} für ${B.titel} am ${dt(B.termin)}: bitte bis ${frist} bestätigen`,
  text: [`Hallo ${A.kontakt || ''}`.trim() + ',', '', 'über Retreatwelt ist eine neue Buchung für deine Reise eingegangen.', '',
    'Die Buchung', `Buchungsnummer: ${nr}`, `Reise: ${B.titel}`, `Termin: ${dt(B.termin)} – ${dt(B.bis)}`,
    `Reisende (Namen wie im Ausweis): ${reisende}`, `Zimmer: ${zimmer}`, `Gesamtpreis: ${eur(B.gesamtpreis)}`, '',
    'Kontakt des Gastes', `${K.vorname} ${K.nachname}`, [K.email, K.telefon].filter(Boolean).join(', '),
    [K.strasse, [K.plz, K.ort].filter(Boolean).join(' '), K.land].filter(Boolean).join(', '), '',
    `Nachricht des Gastes: ${B.nachricht || 'keine'}`, '',
    'Das Geld',
    `- ${eur(B.gebuehr)} (${B.provisionProzent} %) hat der Gast schon als Anzahlung an Retreatwelt gezahlt. Wir haben sie in deinem Namen angenommen und behalten sie als unsere Provision; sie ist Teil des Reisepreises.`,
    `- ${eur(B.rest)} zahlt der Gast direkt an dich, ${restFrist}.`, '',
    `Bitte bis ${frist} (48 Stunden):`,
    '1. Antworte kurz auf diese Mail mit „Bestätigt“. Ist der Platz nicht mehr frei, schreib „Nicht möglich“.',
    '2. Schick dem Gast deine Buchungsbestätigung mit deinen Reisebedingungen und den Zahlungsdaten für den Rest. Wenn du vor Reiseende Geld annimmst, gehört der Sicherungsschein dazu.', '',
    `Bekommen wir bis ${frist} keine Bestätigung, erstatten wir dem Gast die Anzahlung, und die Buchung entfällt.`, '',
    'Danke dir, und eine schöne Reise mit der Gruppe!', 'Stephan von Retreatwelt', '', FUSS_ANB].join('\n'),
};
const anbieterSie = {
  key: 'anbieter', to: anbieterMail || INTERN,
  subject: `${anbieterMail ? '' : '[ANBIETER-ADRESSE FEHLT – bitte weiterleiten] '}Neue Buchung ${nr} für ${B.titel} am ${dt(B.termin)}: bitte bis ${frist} bestätigen`,
  text: [`Hallo ${A.kontakt || ''}`.trim() + ',', '', 'über Retreatwelt ist eine neue Buchung für Ihre Reise eingegangen.', '',
    'Die Buchung', `Buchungsnummer: ${nr}`, `Reise: ${B.titel}`, `Termin: ${dt(B.termin)} – ${dt(B.bis)}`,
    `Reisende (Namen wie im Ausweis): ${reisende}`, `Zimmer: ${zimmer}`, `Gesamtpreis: ${eur(B.gesamtpreis)}`, '',
    'Kontakt des Gastes', `${K.vorname} ${K.nachname}`, [K.email, K.telefon].filter(Boolean).join(', '),
    [K.strasse, [K.plz, K.ort].filter(Boolean).join(' '), K.land].filter(Boolean).join(', '), '',
    `Nachricht des Gastes: ${B.nachricht || 'keine'}`, '',
    'Das Geld',
    `- ${eur(B.gebuehr)} (${B.provisionProzent} %) hat der Gast schon als Anzahlung an Retreatwelt gezahlt. Wir haben sie in Ihrem Namen angenommen und behalten sie als unsere Provision; sie ist Teil des Reisepreises.`,
    `- ${eur(B.rest)} zahlt der Gast direkt an Sie, ${restFrist}.`, '',
    `Bitte bis ${frist} (48 Stunden):`,
    '1. Antworten Sie kurz auf diese Mail mit „Bestätigt“. Ist der Platz nicht mehr frei, schreiben Sie „Nicht möglich“.',
    '2. Schicken Sie dem Gast Ihre Buchungsbestätigung mit Ihren Reisebedingungen und den Zahlungsdaten für den Rest. Wenn Sie vor Reiseende Geld annehmen, gehört der Sicherungsschein dazu.', '',
    `Bekommen wir bis ${frist} keine Bestätigung, erstatten wir dem Gast die Anzahlung, und die Buchung entfällt.`, '',
    'Vielen Dank, und eine schöne Reise mit der Gruppe!', 'Stephan von Retreatwelt', '', FUSS_ANB].join('\n'),
};
if (A.anrede === 'sie') Object.assign(anbieter, anbieterSie);
const stripeLink = `https://dashboard.stripe.com/${test ? 'test/' : ''}search?query=${encodeURIComponent(nr)}`;
const intern = {
  key: 'intern', to: INTERN,
  subject: `[Buchung] ${nr} – ${eur(B.gebuehr)} bezahlt – ${B.anbieter} muss bis ${frist} bestätigen`,
  text: [`Reise: ${B.titel}, ${dt(B.termin)} – ${dt(B.bis)}`,
    `Anbieter: ${B.anbieter}; ${anbieterMail ? 'die Mail an ihn ist raus (' + anbieterMail + ')' : 'KEINE Mail-Adresse hinterlegt – die Anbieter-Mail ist an hallo@ gegangen, bitte weiterleiten'}`,
    `Gast: ${K.vorname} ${K.nachname}, ${K.email}${K.telefon ? ', ' + K.telefon : ''}`,
    `Reisende / Zimmer: ${reisende} / ${zimmer}`,
    `Gesamt: ${eur(B.gesamtpreis)}; Anzahlung ${eur(B.gebuehr)} bezahlt; Rest ${eur(B.rest)} geht an den Anbieter`,
    `Stripe: ${stripeLink} (Sitzung ${zahlung.stripeSession})`,
    `Testbuchung: ${test ? 'ja' : 'nein'}`, '',
    `Zu tun: Bis ${frist} die Bestätigung vom Anbieter abwarten. Kommt keine, die Anzahlung in Stripe erstatten und dem Gast Bescheid geben.`].join('\n'),
};
const out = [];
for (const m of [gast, anbieter, intern]) {
  if (schon[m.key]) continue;
  // Testbuchung: alles nur an hallo@, deutlich markiert – nie an Gast- oder Anbieter-Adressen.
  const to = test ? INTERN : m.to;
  out.push({ json: { senden: true, nr, key: m.key, to, subject: (test ? `[TEST an ${m.to}] ` : '') + m.subject, text: m.text } });
}
return out.length ? out : [{ json: { senden: false, grund: 'schon_gesendet', nr } }];"""

MERKEN = r"""// Merkt, welche Mails raus sind – beim nächsten Aufruf geht keine doppelt.
const nr = $('Sitzung prüfen').first().json.nr;
let schon = {};
const inhalt = (it) => { const j = (it && it.json) || {}; return (j.data && typeof j.data === 'object' && !Array.isArray(j.data)) ? j.data : j; };
for (const it of $('Dateien auslesen').all()) { const j = inhalt(it); if (j.buchungsnr === nr && j.mails) schon = j.mails; }
const vorher = $('Mails bauen').all().map((i) => i.json);
const ergebnisse = $input.all().map((i) => i.json);
const mails = { ...schon };
vorher.forEach((m, i) => { const e = ergebnisse[i] || {}; if (!e.error) mails[m.key] = new Date().toISOString(); });
return [{ json: { buchungsnr: nr, mails, fehler: ergebnisse.filter((e) => e && e.error).map((e) => String(e.error.message || e.error).slice(0, 300)) } }];"""

ER = "$('Ergebnis').first().json"
nodes = [
    {'parameters': {'httpMethod': 'POST', 'path': 'retreatwelt-buchung-live' if LIVE else 'retreatwelt-buchung', 'responseMode': 'responseNode',
                    'options': {'allowedOrigins': 'https://retreatwelt.de,https://www.retreatwelt.de' + ('' if LIVE else ',http://localhost:4327')}},
     'name': WH, 'type': 'n8n-nodes-base.webhook', 'typeVersion': 2, 'position': [0, 300], 'webhookId': 'c4a9e2f1-7b3d-4f6a-8e1c-2d5b9a0f3e71' if LIVE else 'b7e3c1d2-4a5f-4e8b-9c0d-1e2f3a4b5c6d'},
    ifnode('Bestätigen?', "$json.body && $json.body.aktion === 'bestaetigen'", [220, 300]),
    # Buchen
    {'parameters': {'url': 'https://retreatwelt.de/buchung/preise.json', 'options': {'response': {'response': {'fullResponse': True, 'neverError': True}}, 'timeout': 8000}},
     'name': 'Preisliste laden', 'type': 'n8n-nodes-base.httpRequest', 'typeVersion': 4.2, 'position': [440, 460]},
    code('Prüfen und rechnen', PRUEFEN, [660, 460]),
    ifnode('Gültig?', '$json.ok', [880, 460]),
    http(STRIPE_NODE, [1100, 400], 'https://api.stripe.com/v1/checkout/sessions', post=True),
    code('Ergebnis', ERGEBNIS, [1320, 400]),
    ifnode('Angelegt?', '$json.ok', [1540, 400]),
    code('Buchung für Datei', 'return [{ json: $json.datei }];', [1760, 340]),
    tofile('Als Datei (Buchung)', '=buchung-{{ $json.buchungsnr }}.json', [1980, 340]),
    write('Speichern (Buchung)', [2200, 340]),
    resp('Antwort Bezahlseite', '={{ JSON.stringify({ ok: true, buchungsnr: ' + ER + '.buchungsnr, checkoutUrl: ' + ER + '.checkoutUrl }) }}', [2420, 340]),
    resp('Antwort Stripe-Fehler', '={{ JSON.stringify({ ok: false, grund: "zahlung", stripe: $json.stripeFehler, code: $json.code }) }}', [1760, 520], 502),
    resp('Antwort ungültig', '={{ JSON.stringify({ ok: false, grund: $json.grund }) }}', [1100, 600], 400),
    # Bestätigen
    code('Sitzung prüfen', SITZUNG, [440, 140]),
    ifnode('Sitzung gültig?', '$json.ok', [660, 140]),
    http('Bei Stripe nachfragen', [880, 80], '=https://api.stripe.com/v1/checkout/sessions/{{ $json.id }}'),
    code('Bewerten', BEWERTEN, [1100, 80]),
    ifnode('Bezahlt?', '$json.bezahlt', [1320, 80]),
    code('Zahlung für Datei', 'return [{ json: $json.datei }];', [1540, 20]),
    tofile('Als Datei (Zahlung)', '=zahlung-{{ $json.buchungsnr }}.json', [1760, 20]),
    write('Speichern (Zahlung)', [1980, 20]),
    resp('Antwort bezahlt', '={"ok": true, "bezahlt": true}', [3300, 20]),
    # Mails nach bestätigter Zahlung
    {'parameters': {'fileSelector': "=" + DIR + "{buchung-{{ $('Sitzung prüfen').first().json.nr }},mails-{{ $('Sitzung prüfen').first().json.nr }},anbieter}.json", 'options': {}},
     'name': 'Dateien lesen', 'type': 'n8n-nodes-base.readWriteFile', 'typeVersion': 1, 'position': [2200, 20], 'alwaysOutputData': True, 'onError': 'continueRegularOutput'},
    {'parameters': {'operation': 'fromJson', 'options': {}}, 'name': 'Dateien auslesen', 'type': 'n8n-nodes-base.extractFromFile', 'typeVersion': 1, 'position': [2420, 20],
     'alwaysOutputData': True, 'onError': 'continueRegularOutput'},
    code('Mails bauen', MAILS, [2640, 20]),
    ifnode('Senden?', '$json.senden', [2860, 20]),
    {'parameters': {'fromEmail': 'Stephan von Retreatwelt <hallo@retreatwelt.de>', 'toEmail': '={{ $json.to }}', 'subject': '={{ $json.subject }}',
                    'emailFormat': 'text', 'text': '={{ $json.text }}', 'options': {'appendAttribution': False, 'replyTo': 'hallo@retreatwelt.de'}},
     'name': 'Mail senden', 'type': 'n8n-nodes-base.emailSend', 'typeVersion': 2.1, 'position': [3080, -80], 'credentials': SMTP, 'onError': 'continueRegularOutput'},
    code('Gesendet merken', MERKEN, [3300, -80]),
    tofile('Als Datei (Mails)', '=mails-{{ $json.buchungsnr }}.json', [3520, -80]),
    write('Speichern (Mails)', [3740, -80]),
    resp('Antwort nicht bezahlt', '={"ok": true, "bezahlt": false}', [1540, 180]),
]


def C(*targets):
    return {'main': [[{'node': t, 'type': 'main', 'index': 0}] if t else [] for t in targets]}


conns = {
    WH: C('Bestätigen?'),
    'Bestätigen?': C('Sitzung prüfen', 'Preisliste laden'),
    'Preisliste laden': C('Prüfen und rechnen'),
    'Prüfen und rechnen': C('Gültig?'),
    'Gültig?': C(STRIPE_NODE, 'Antwort ungültig'),
    STRIPE_NODE: C('Ergebnis'),
    'Ergebnis': C('Angelegt?'),
    'Angelegt?': C('Buchung für Datei', 'Antwort Stripe-Fehler'),
    'Buchung für Datei': C('Als Datei (Buchung)'),
    'Als Datei (Buchung)': C('Speichern (Buchung)'),
    'Speichern (Buchung)': C('Antwort Bezahlseite'),
    'Sitzung prüfen': C('Sitzung gültig?'),
    'Sitzung gültig?': C('Bei Stripe nachfragen', 'Antwort nicht bezahlt'),
    'Bei Stripe nachfragen': C('Bewerten'),
    'Bewerten': C('Bezahlt?'),
    'Bezahlt?': C('Zahlung für Datei', 'Antwort nicht bezahlt'),
    'Zahlung für Datei': C('Als Datei (Zahlung)'),
    'Als Datei (Zahlung)': C('Speichern (Zahlung)'),
    'Speichern (Zahlung)': C('Dateien lesen'),
    'Dateien lesen': C('Dateien auslesen'),
    'Dateien auslesen': C('Mails bauen'),
    'Mails bauen': C('Senden?'),
    'Senden?': C('Mail senden', 'Antwort bezahlt'),
    'Mail senden': C('Gesendet merken'),
    'Gesendet merken': C('Als Datei (Mails)'),
    'Als Datei (Mails)': C('Speichern (Mails)'),
    'Speichern (Mails)': C('Antwort bezahlt'),
}
names = {n['name'] for n in nodes}
for k, v in conns.items():
    assert k in names, k
    for outs in v['main']:
        for o in outs:
            assert o['node'] in names, o['node']

wf = {'id': 'rwBuchungLive' if LIVE else 'rwBuchung',
      'name': 'rw-buchung-live – Retreatwelt Online-Buchung mit Anzahlung 12 % (STRIPE LIVE, echte Zahlungen; Mails an Gast und Anbieter)' if LIVE
              else 'rw-buchung – Retreatwelt Online-Buchung mit Anzahlung 12 % (STRIPE-TESTMODUS; Mails an, Testbuchungen nur an hallo@)',
      'active': False, 'nodes': nodes, 'connections': conns, 'pinData': {},
      'settings': {'executionOrder': 'v1', 'saveDataSuccessExecution': 'all', 'saveDataErrorExecution': 'all', 'executionTimeout': 30}}
out = os.path.join(os.path.dirname(__file__), 'rw-buchung-live.json' if LIVE else 'rw-buchung.json')
json.dump(wf, open(out, 'w'), ensure_ascii=False, indent=1)
print('geschrieben:', out, len(nodes), 'Knoten')
