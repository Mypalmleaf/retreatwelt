// Zentrale Einstellungen. Name und Domain sind Platzhalter, bis Stephan entscheidet.
export const site = {
  name: 'Retreatwelt',
  domain: 'retreatwelt.de',
  claim: 'Spirituelle Reisen und Retreats – auf Deutsch begleitet',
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
  // n8n-Webhooks. Leer = Testmodus: Formulare werden nicht verschickt.
  endpoints: {
    anfrage: '',
    anbieter: '',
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
