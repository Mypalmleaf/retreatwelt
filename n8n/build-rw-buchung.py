# Erzeugt n8n/rw-buchung.json (Workflow für die Svaha-n8n). Aufruf: python3 n8n/build-rw-buchung.py
# Online-Buchung mit Buchungsgebühr (Stephan 10.12.2026): Gast zahlt online nur die Gebühr (= Provision),
# den Rest direkt an den Anbieter. Stripe-Testmodus; Mails sind noch nicht eingebaut (Texte brauchen Stephans OK).
import json, os

WH = 'Buchung (retreatwelt.de)'
CRED = {'httpHeaderAuth': {'id': 'nvStripeTestRead', 'name': 'nv-stripe-test-checkout-lesen'}}
NOSTORE = {'responseHeaders': {'entries': [{'name': 'Cache-Control', 'value': 'no-store'}]}}


def ifnode(name, expr, pos):
    return {'parameters': {'conditions': {'options': {'caseSensitive': True, 'leftValue': '', 'typeValidation': 'loose', 'version': 2},
            'conditions': [{'id': 'c1', 'leftValue': '={{ ' + expr + ' }}', 'rightValue': '', 'operator': {'type': 'boolean', 'operation': 'true', 'singleValue': True}}],
            'combinator': 'and'}, 'options': {}}, 'name': name, 'type': 'n8n-nodes-base.if', 'typeVersion': 2.2, 'position': pos}


def code(name, js, pos):
    return {'parameters': {'jsCode': js.replace('__WH__', WH)}, 'name': name, 'type': 'n8n-nodes-base.code', 'typeVersion': 2, 'position': pos}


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


PRUEFEN = r"""// Alles Wichtige rechnet der Server selbst – aus der Preisliste auf retreatwelt.de, nicht aus dem Browser.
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
const t = reise.termine.find((x) => x.von === b.termin);
if (!t) return nein('termin');
const p = parseInt(b.personen, 10);
if (!(p >= 1 && p <= 4)) return nein('personen');
const zimmer = ['ez', 'dz', 'dz-teilen'].includes(b.zimmer) ? b.zimmer : 'dz';
const einzel = zimmer === 'ez' && t.preisEZ ? t.preisEZ : t.preisDZ;
const gesamt = einzel * p;
const gebuehr = Math.round(gesamt * P.provisionProzent / 100);
const rest = gesamt - gebuehr;
const email = s(b.email, 200);
if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return nein('email');
const vorname = s(b.vorname, 80), nachname = s(b.nachname, 80);
if (!vorname || !nachname) return nein('name');
const reisende = [`${vorname} ${nachname}`];
for (let i = 2; i <= p; i++) reisende.push(`${s(b['vorname' + i], 80)} ${s(b['nachname' + i], 80)}`.trim());
const ORIGINS = ['https://retreatwelt.de', 'https://www.retreatwelt.de', 'http://localhost:4327'];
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
f.set('line_items[0][price_data][product_data][name]', `Buchungsgebühr ${P.provisionProzent} % – ${reise.titel}`);
f.set('line_items[0][price_data][product_data][description]', `${dt(t.von)}–${dt(t.bis)}, ${p} ${p === 1 ? 'Person' : 'Personen'}. Wird auf den Reisepreis von ${eur(gesamt)} angerechnet; den Rest von ${eur(rest)} zahlst du direkt an ${reise.anbieter}.`);
f.set('payment_intent_data[description]', `Retreatwelt ${nr} – Buchungsgebühr ${reise.titel}`);
const meta = { buchungsnr: nr, reise: reise.slug, termin: t.von, personen: String(p), zimmer, gesamtpreis: String(gesamt), gebuehr: String(gebuehr), rest: String(rest), anbieter: reise.anbieter, test: String(!!reise.test) };
for (const [k, v] of Object.entries(meta)) { f.set(`metadata[${k}]`, v); f.set(`payment_intent_data[metadata][${k}]`, v); }
f.set('success_url', `${origin}/buchung/danke/?nr=${nr}&bezahlt=1&session_id={CHECKOUT_SESSION_ID}`);
f.set('cancel_url', `${origin}/reisen/${reise.slug}/buchen/?termin=${t.von}&p=${p}&zimmer=${zimmer}&abgebrochen=1`);
const idemKey = ['rw', idem, reise.slug, t.von, p, zimmer, encodeURIComponent(email)].join('_').slice(0, 250);
return [{ json: {
  ok: true, nr, idemKey, stripeForm: teile.join('&'),
  buchung: { buchungsnr: nr, zeit: jetzt.toISOString(), status: 'offen', reise: reise.slug, titel: reise.titel, anbieter: reise.anbieter, test: !!reise.test,
    termin: t.von, bis: t.bis, personen: p, zimmer, reisende, gesamtpreis: gesamt, gebuehr, rest, provisionProzent: P.provisionProzent,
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

ER = "$('Ergebnis').first().json"
nodes = [
    {'parameters': {'httpMethod': 'POST', 'path': 'retreatwelt-buchung', 'responseMode': 'responseNode',
                    'options': {'allowedOrigins': 'https://retreatwelt.de,https://www.retreatwelt.de,http://localhost:4327'}},
     'name': WH, 'type': 'n8n-nodes-base.webhook', 'typeVersion': 2, 'position': [0, 300], 'webhookId': 'b7e3c1d2-4a5f-4e8b-9c0d-1e2f3a4b5c6d'},
    ifnode('Bestätigen?', "$json.body && $json.body.aktion === 'bestaetigen'", [220, 300]),
    # Buchen
    {'parameters': {'url': 'https://retreatwelt.de/buchung/preise.json', 'options': {'response': {'response': {'fullResponse': True, 'neverError': True}}, 'timeout': 8000}},
     'name': 'Preisliste laden', 'type': 'n8n-nodes-base.httpRequest', 'typeVersion': 4.2, 'position': [440, 460]},
    code('Prüfen und rechnen', PRUEFEN, [660, 460]),
    ifnode('Gültig?', '$json.ok', [880, 460]),
    http('Stripe-Bezahlseite anlegen (Testmodus)', [1100, 400], 'https://api.stripe.com/v1/checkout/sessions', post=True),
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
    resp('Antwort bezahlt', '={"ok": true, "bezahlt": true}', [2200, 20]),
    resp('Antwort nicht bezahlt', '={"ok": true, "bezahlt": false}', [1540, 180]),
]


def C(*targets):
    return {'main': [[{'node': t, 'type': 'main', 'index': 0}] if t else [] for t in targets]}


conns = {
    WH: C('Bestätigen?'),
    'Bestätigen?': C('Sitzung prüfen', 'Preisliste laden'),
    'Preisliste laden': C('Prüfen und rechnen'),
    'Prüfen und rechnen': C('Gültig?'),
    'Gültig?': C('Stripe-Bezahlseite anlegen (Testmodus)', 'Antwort ungültig'),
    'Stripe-Bezahlseite anlegen (Testmodus)': C('Ergebnis'),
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
    'Speichern (Zahlung)': C('Antwort bezahlt'),
}
names = {n['name'] for n in nodes}
for k, v in conns.items():
    assert k in names, k
    for outs in v['main']:
        for o in outs:
            assert o['node'] in names, o['node']

wf = {'id': 'rwBuchung',
      'name': 'rw-buchung – Retreatwelt Online-Buchung mit Buchungsgebühr (STRIPE-TESTMODUS; Mails noch aus, Texte brauchen Stephans OK)',
      'active': False, 'nodes': nodes, 'connections': conns, 'pinData': {},
      'settings': {'executionOrder': 'v1', 'saveDataSuccessExecution': 'all', 'saveDataErrorExecution': 'all', 'executionTimeout': 30}}
out = os.path.join(os.path.dirname(__file__), 'rw-buchung.json')
json.dump(wf, open(out, 'w'), ensure_ascii=False, indent=1)
print('geschrieben:', out, len(nodes), 'Knoten')
