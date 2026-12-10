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
  // Veranstalter der eigenen Reisen (Marke MyPalmLeaf) bei Buchung über Retreatwelt.
  // Stephan 10.12.2026: schon jetzt die Svaha UG (MyPalmLeaf wechselt am 01.01.2027 von der CIL OÜ zur Svaha).
  veranstalterEigen: {
    firma: 'Svaha UG (haftungsbeschränkt)',
    strasse: 'Im Bissinger Pfad 11',
    ort: '71706 Markgröningen',
    land: 'Deutschland',
    register: 'Amtsgericht Stuttgart, HRB 808874',
  },
  // n8n-Webhook auf dem Svaha-Server (Workflow rwFormular). Leer = Mailprogramm-Ersatz.
  telefon: '', // TODO Stephan: Telefonnummer für Rückfragen (Expertenrat: Pflicht für Vertrauen)
  // Direktbuchung: nur sichtbar, wenn beim Build PUBLIC_BUCHUNG=1 gesetzt ist (lokale Vorschau).
  // Live bleibt es beim Anfrage-Modus, bis Stephan Stornobedingungen, Reisebedingungen, Formblatt
  // und Rechnungsablauf freigegeben hat.
  buchungAktiv: import.meta.env.PUBLIC_BUCHUNG === '1',
  endpoints: {
    buchung: '', // leer = Testmodus: nichts wird gesendet

    anfrage: 'https://n8n.svaha-digital.de/webhook/retreatwelt-formular',
    anbieter: 'https://n8n.svaha-digital.de/webhook/retreatwelt-formular',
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
