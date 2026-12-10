// Interne Verlinkung Reise → passende Ratgeber (für Leser und Suchmaschinen). Slugs der Dateien unter src/pages/ratgeber/.
export const reiseRatgeber: Record<string, string[]> = {
  'suedindien-5-elemente-und-navagraha': ['fuenf-elemente-tempel-suedindien', 'navagraha-tempel-kumbakonam', 'tiruvannamalai-arunachala', 'pilgerreise-indien'],
  'suedindien-5-elemente-tempel': ['fuenf-elemente-tempel-suedindien', 'tiruvannamalai-arunachala', 'pilgerreise-indien'],
  'navagraha-planetentempel-tamil-nadu': ['navagraha-tempel-kumbakonam', 'pilgerreise-indien', 'palmblattbibliothek-indien-besuchen'],
  'ayurveda-retreat-kerala-panchakarma': ['ayurveda-kur-kerala', 'retreat-kosten', 'serioeses-retreat-erkennen'],
  'palmblattlesung-chidambaram-reise': ['palmblattbibliothek-indien-besuchen', 'pilgerreise-indien', 'fuenf-elemente-tempel-suedindien'],
};
// Immer passend, falls oben nichts eingetragen ist
export const standardRatgeber = ['serioeses-retreat-erkennen', 'retreat-kosten'];
