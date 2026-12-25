// Interne Verlinkung Reise → passende Ratgeber (für Leser und Suchmaschinen). Slugs der Dateien unter src/pages/ratgeber/.
export const reiseRatgeber: Record<string, string[]> = {
  'suedindien-5-elemente-und-navagraha': ['fuenf-elemente-tempel-suedindien', 'navagraha-tempel-kumbakonam', 'tiruvannamalai-arunachala', 'pilgerreise-indien', 'packliste-pilgerreise-indien'],
  'suedindien-5-elemente-tempel': ['fuenf-elemente-tempel-suedindien', 'tiruvannamalai-arunachala', 'ashram-indien', 'pilgerreise-indien', 'auroville-besuchen', 'packliste-pilgerreise-indien'],
  'navagraha-planetentempel-tamil-nadu': ['navagraha-tempel-kumbakonam', 'pilgerreise-indien', 'palmblattbibliothek-indien-besuchen', 'auroville-besuchen', 'packliste-pilgerreise-indien'],
  'ayurveda-retreat-kerala-panchakarma': ['ayurveda-kur-kerala', 'ayurveda-indien-oder-sri-lanka', 'amritapuri-ashram', 'retreat-kosten', 'retreat-krankenkasse', 'serioeses-retreat-erkennen'],
  'palmblattlesung-chidambaram-reise': ['palmblattbibliothek-indien-besuchen', 'pilgerreise-indien', 'fuenf-elemente-tempel-suedindien', 'auroville-besuchen', 'packliste-pilgerreise-indien'],
  // Partnerreisen (Ratgeber Dez. 2026): Alleinreisende, Kosten, Prüffragen
  'essenzcoaching-neo-vipassana-huebenthal': ['schweigeretreat-wochenende', 'erstes-retreat', 'retreat-kosten'],
  'frauenwoche-ferragudo-algarve': ['allein-ins-retreat', 'serioeses-retreat-erkennen', 'retreat-kosten'],
  'jivamukti-yoga-retreat-mallorca': ['yogareise-mallorca', 'allein-ins-retreat', 'retreat-kosten'],
  'qigong-wochenende-lindwedel-hannover': ['schweigeretreat-wochenende', 'erstes-retreat', 'digital-detox-retreat', 'retreat-kosten'],
  'haus-gries-kontemplative-exerzitien': ['schweigeretreat-deutschland', 'kloster-auf-zeit', 'erstes-retreat', 'retreat-kosten'],
  'yogareise-nepal-kathmandu-pokhara': ['allein-ins-retreat', 'serioeses-retreat-erkennen', 'retreat-kosten'],
};
// Immer passend, falls oben nichts eingetragen ist
export const standardRatgeber = ['erstes-retreat', 'serioeses-retreat-erkennen', 'retreat-kosten'];
