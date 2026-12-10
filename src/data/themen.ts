// Themenseiten: sammeln passende Reisen + Ratgeber zu einem Suchbegriff.
// Nur Themen anlegen, zu denen es echte Angebote gibt (leere Kategorieseiten schaden bei Google).
export type Thema = {
  slug: string; titel: string; h1: string; description: string;
  intro: string[]; filter: { art?: string; ziel?: string }; ratgeber: string[];
};

export const themen: Thema[] = [
  {
    slug: 'pilgerreisen',
    titel: 'Begleitete Pilgerreisen',
    h1: 'Pilgerreisen',
    description: 'Begleitete spirituelle Pilgerreisen: feste Termine, klare Preise, die Begleitsprache bei jeder Reise angegeben, direkt beim Veranstalter unverbindlich anfragen.',
    intro: [
      'Eine Pilgerreise ist mehr als Sightseeing: Du besuchst Orte, die Menschen seit Jahrhunderten als heilig verehren, und nimmst dir Zeit für das, was sie in dir auslösen. Hier findest du begleitete Pilgerreisen mit festen Terminen und klar beschriebenen Leistungen. Bei jeder Reise steht, in welcher Sprache sie begleitet wird.',
      'Du fragst kostenlos und unverbindlich direkt beim Veranstalter an. Er ist dein Vertragspartner; wir stellen nur den Kontakt her.',
    ],
    filter: { art: 'Pilgerreise' },
    ratgeber: ['pilgerreise-indien', 'fuenf-elemente-tempel-suedindien', 'navagraha-tempel-kumbakonam', 'tiruvannamalai-arunachala', 'palmblattbibliothek-indien-besuchen', 'serioeses-retreat-erkennen'],
  },
  {
    slug: 'indien',
    titel: 'Spirituelle Reisen nach Indien',
    h1: 'Spirituelle Reisen nach Indien',
    description: 'Spirituelle Reisen und Pilgerreisen nach Indien: Tempel in Südindien, Ayurveda in Kerala, feste Termine, unverbindlich anfragen.',
    intro: [
      'Indien ist für viele das Land der spirituellen Sehnsucht, und zugleich überwältigend laut, voll und anders. Eine begleitete Reise nimmt dir Organisation und Sprache ab, damit du dich auf die Orte einlassen kannst.',
      'Hier findest du begleitete Reisen nach Indien, vor allem zu den großen Tempeln Südindiens, und ein Ayurveda-Retreat in Kerala. Bei jeder Reise steht, in welcher Sprache sie begleitet wird. Du fragst kostenlos und unverbindlich direkt beim Veranstalter an.',
    ],
    filter: { ziel: 'Indien' },
    ratgeber: ['pilgerreise-indien', 'ayurveda-kur-kerala', 'palmblattbibliothek-indien-besuchen', 'fuenf-elemente-tempel-suedindien', 'navagraha-tempel-kumbakonam', 'tiruvannamalai-arunachala'],
  },
];
