// Interne Verlinkung Reise → passende Ratgeber (für Leser und Suchmaschinen). Slugs der Dateien unter src/pages/ratgeber/.
export const reiseRatgeber: Record<string, string[]> = {
  'suedindien-5-elemente-und-navagraha': ['fuenf-elemente-tempel-suedindien', 'navagraha-tempel-kumbakonam', 'tiruvannamalai-arunachala', 'pilgerreise-indien'],
  'suedindien-5-elemente-tempel': ['fuenf-elemente-tempel-suedindien', 'tiruvannamalai-arunachala', 'ashram-indien', 'pilgerreise-indien'],
  'navagraha-planetentempel-tamil-nadu': ['navagraha-tempel-kumbakonam', 'pilgerreise-indien', 'palmblattbibliothek-indien-besuchen'],
  'ayurveda-retreat-kerala-panchakarma': ['ayurveda-kur-kerala', 'ayurveda-indien-oder-sri-lanka', 'retreat-kosten', 'retreat-krankenkasse', 'serioeses-retreat-erkennen'],
  'palmblattlesung-chidambaram-reise': ['palmblattbibliothek-indien-besuchen', 'pilgerreise-indien', 'fuenf-elemente-tempel-suedindien'],
  // Partnerreisen (Ratgeber Dez. 2026): Alleinreisende, Kosten, Prüffragen
  'frauenwoche-ferragudo-algarve': ['allein-ins-retreat', 'serioeses-retreat-erkennen', 'retreat-kosten'],
  'jivamukti-yoga-retreat-mallorca': ['yogareise-mallorca', 'allein-ins-retreat', 'retreat-kosten'],
  'yogareise-nepal-kathmandu-pokhara': ['allein-ins-retreat', 'serioeses-retreat-erkennen', 'retreat-kosten'],
};
// Immer passend, falls oben nichts eingetragen ist
export const standardRatgeber = ['erstes-retreat', 'serioeses-retreat-erkennen', 'retreat-kosten'];
