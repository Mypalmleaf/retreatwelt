// Live-Buchung (Stephan 14.12.2026): Workflow rw-buchung-live in der Svaha-n8n, Stripe-LIVE.
// Erst pushen, wenn der Workflow eingespielt und aktiv ist und das Stripe-Live-Credential steht.
const LIVE_BUCHUNG = 'https://n8n.svaha-digital.de/webhook/retreatwelt-buchung-live';

const ALARM = import.meta.env.PUBLIC_ALARM_BASIS || 'https://n8n.svaha-digital.de/webhook';

// Zentrale Einstellungen. Name und Domain sind Platzhalter, bis Stephan entscheidet.
export const site = {
  name: 'Retreatwelt',
  domain: 'retreatwelt.de',
  claim: 'Spirituelle Reisen und Retreats – ausgewählt und ehrlich beschrieben',
  provision: 12, // Prozent vom Reisepreis, nur bei Buchung
  betreiber: {
    firma: 'Svaha UG (haftungsbeschränkt)',
    strasse: 'Im Bissinger Pfad 11',
    ort: '71706 Markgröningen',
    land: 'Deutschland',
    vertreten: 'Stephan Oesterreicher (Geschäftsführer)',
    register: 'Amtsgericht Stuttgart, HRB 808874',
    ustid: '', // noch keine USt-IdNr. (Stand 10.12.2026)
    email: 'hallo@retreatwelt.de', // Porkbun-Weiterleitung → info@svaha-digital.de
  },
  // Veranstalter der eigenen Reisen (Marke MyPalmLeaf), je nach Reisebeginn.
  // Stephan 10.12.2026: Reisen mit Beginn im Januar 2027 wickelt noch die estnische OÜ ab,
  // spätere Termine die Svaha UG (MyPalmLeaf wechselt zur Svaha). Abfrage über veranstalterFuer(von).
  wechselAb: '2027-02-01',
  veranstalterEigen: {
    firma: 'Conscious Innovation Lab OÜ',
    kurz: 'Conscious Innovation Lab OÜ, Tallinn',
    strasse: 'Tööstuse tn 48',
    ort: '10416 Tallinn',
    land: 'Estland',
    landCode: 'EE',
    register: 'Estnisches Handelsregister (Äriregister), Reg.-Nr. 14825448',
  },
  veranstalterEigenNeu: {
    firma: 'Svaha UG (haftungsbeschränkt)',
    kurz: 'Svaha UG, Markgröningen',
    strasse: 'Im Bissinger Pfad 11',
    ort: '71706 Markgröningen',
    land: 'Deutschland',
    landCode: 'DE',
    register: 'Amtsgericht Stuttgart, HRB 808874',
  },
  // n8n-Webhook auf dem Svaha-Server (Workflow rwFormular). Leer = Mailprogramm-Ersatz.
  telefon: '', // TODO Stephan: Telefonnummer für Rückfragen (Expertenrat: Pflicht für Vertrauen)
  // Direktbuchung: nur sichtbar, wenn beim Build PUBLIC_BUCHUNG=1 gesetzt ist (lokale Vorschau).
  // Live bleibt es beim Anfrage-Modus, bis Stephan Stornobedingungen, Reisebedingungen, Formblatt
  // und Rechnungsablauf freigegeben hat.
  buchungAktiv: import.meta.env.PUBLIC_BUCHUNG === '1',
  endpoints: {
    // leer = Testmodus: nichts wird gesendet. Test-Build mit Stripe-Testmodus: PUBLIC_BUCHUNG_ENDPOINT setzen.
    buchung: import.meta.env.PUBLIC_BUCHUNG === '1' ? (import.meta.env.PUBLIC_BUCHUNG_ENDPOINT ?? '') : LIVE_BUCHUNG,
    // Live-Webhook (n8n rwBuchung mit Stripe-LIVE-Schlüssel). Leer = auf retreatwelt.de nirgends Online-Buchung.
    buchungLive: LIVE_BUCHUNG,

    anfrage: 'https://n8n.svaha-digital.de/webhook/retreatwelt-formular',
    anbieter: 'https://n8n.svaha-digital.de/webhook/retreatwelt-formular',
    // „Neue Reisen per E-Mail“ (Workflow rwReisewecker): eintragen, bestätigen, abmelden. PUBLIC_ALARM_BASIS nur für lokale Tests.
    alarm: `${ALARM}/rw-wecker-anmelden`,
    alarmOk: `${ALARM}/rw-wecker-ok`,
    alarmAb: `${ALARM}/rw-wecker-ab`,
  },
};

export const arten = [
  'Pilgerreise',
  'Yoga-Retreat',
  'Meditation & Stille',
  'Ayurveda',
  'Natur & Schamanismus',
  'Mantra & Kirtan',
] as const;

/** Veranstalter eines eigenen Angebots (Marke MyPalmLeaf) für einen Termin mit Beginn `von` (YYYY-MM-DD). */
export const veranstalterFuer = (von: string) => (von < site.wechselAb ? site.veranstalterEigen : site.veranstalterEigenNeu);
/** Alle Veranstalter, die bei den Terminen einer eigenen Reise vorkommen (meist einer). */
export const veranstalterDerReise = (termine: { von: string }[]) => [...new Set(termine.map((t) => veranstalterFuer(t.von)))];
