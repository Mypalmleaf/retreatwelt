import { icon } from '../lib/icons';
// Themenseiten: sammeln passende Reisen + Ratgeber zu einem Suchbegriff.
// Nur Themen anlegen, zu denen es echte Angebote gibt (leere Kategorieseiten schaden bei Google).
export type Thema = {
  slug: string; titel: string; h1: string; description: string;
  intro: string[]; filter: { art?: string; ziel?: string; region?: string; slugs?: string[]; zeitraeume?: { von: string; bis: string }[] }; ratgeber: string[];
  // slugs: genau diese Reisen. zeitraeume: nur Reisen mit einem Termin, der ein Zeitfenster berührt (Anlass-Seiten wie Silvester, Ostern).
  preisFrage?: string; // ersetzt „Was kostet eine begleitete {stichwort} …“, wenn der Artikel nicht passt
  ohneTerminliste?: boolean; // Seiten mit vielen Reisen: Preisantwort nur mit „ab“-Preis, ohne alle Termine und Sprachen aufzuzählen
  // Optional: Abschnitte (HTML erlaubt, nur eigene Texte), „Ist das was für dich?“ und FAQ (→ FAQPage).
  abschnitte?: { h2: string; html: string }[]; // {ab:slug,slug} im HTML wird zum aktuellen „ab“-Preis dieser Reisen, so veraltet kein Preis im Text
  passt?: { ja: string[]; nein: string[] };
  faq?: { frage: string; antwort: string }[];
  // Bild oben (echtes Foto bevorzugt) und optional ein Bildband zwischen den Abschnitten.
  bild?: string; bildAlt?: string; bildCap?: string; bildPos?: string;
  band?: { bild: string; alt: string; cap: string };
  stichwort?: string; // für die automatische Preis-/Termin-Frage, z. B. „Pilgerreise nach Südindien“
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
    bild: '13-temples26038', bildAlt: 'Farbenprächtiger Tempelturm (Gopuram) in Südindien vor blauem Himmel', bildCap: 'Tempelturm in Tamil Nadu · echtes Foto einer unserer Reisen', bildPos: 'center 30%',
    filter: { art: 'Pilgerreise' },
    ratgeber: ['pilgerreise-indien', 'fuenf-elemente-tempel-suedindien', 'navagraha-tempel-kumbakonam', 'tiruvannamalai-arunachala', 'ashram-indien', 'packliste-pilgerreise-indien', 'auroville-besuchen', 'palmblattbibliothek-indien-besuchen', 'serioeses-retreat-erkennen'],
  },
  {
    slug: 'indien',
    titel: 'Spirituelle Reisen & Retreats in Indien',
    h1: 'Spirituelle Reisen nach Indien',
    description: 'Spirituelle Reisen und Pilgerreisen nach Indien: Tempel in Südindien, Ayurveda in Kerala, feste Termine, unverbindlich anfragen.',
    intro: [
      'Indien ist für viele das Land der spirituellen Sehnsucht, und zugleich überwältigend laut, voll und anders. Eine begleitete Reise nimmt dir Organisation und Sprache ab, damit du dich auf die Orte einlassen kannst.',
      'Hier findest du begleitete Reisen nach Indien, vor allem zu den großen Tempeln Südindiens, und ein Ayurveda-Retreat in Kerala. Bei jeder Reise steht, in welcher Sprache sie begleitet wird. Du fragst kostenlos und unverbindlich direkt beim Veranstalter an.',
    ],
    bild: '06-temples26003', bildAlt: 'Steinerne Löwensäulen an einem alten Tempel in Tamil Nadu', bildCap: 'Alter Steintempel in Tamil Nadu · echtes Foto einer unserer Reisen',
    abschnitte: [
      {
        h2: 'Pilgerreise oder Ayurveda-Kur?',
        html: `<ul class="media-cards zwei">
<li><a href="/pilgerreise-suedindien/"><img src="/img/02-temples26008.jpg" alt="Tempeltürme in Tamil Nadu" loading="lazy" width="800" height="450" /><p class="mc-eye">Tamil Nadu</p><h3>Pilgerreise nach Südindien</h3><p>Für Tempel, Rituale und Stille.</p></a></li>
<li><a href="/ayurveda-kur-indien/"><img src="/img/ayurveda-pavillon.jpg" alt="Behandlungspavillon in einem Ayurveda-Zentrum in Kerala" loading="lazy" width="800" height="450" /><p class="mc-eye">Kerala</p><h3>Ayurveda-Kur in Indien</h3><p>Für zwei Wochen Panchakarma.</p></a></li>
</ul>`,
      },
    ],
    filter: { ziel: 'Indien' },
    ratgeber: ['pilgerreise-indien', 'ayurveda-kur-kerala', 'ashram-indien', 'amritapuri-ashram', 'auroville-besuchen', 'packliste-pilgerreise-indien', 'ayurveda-indien-oder-sri-lanka', 'palmblattbibliothek-indien-besuchen', 'fuenf-elemente-tempel-suedindien', 'navagraha-tempel-kumbakonam', 'tiruvannamalai-arunachala'],
  },
  {
    slug: 'pilgerreise-suedindien',
    titel: 'Pilgerreise Südindien: begleitete Tempelreisen',
    h1: 'Pilgerreise nach Südindien',
    description: 'Begleitete Pilgerreise nach Südindien: Elemente-Tempel, Navagraha-Tempel, Arunachala und Chidambaram in Tamil Nadu. Feste Termine, kleine Gruppen.',
    intro: [
      'Viele Pilgerreisen nach Südindien führen nach Tamil Nadu. Hier liegen viele bedeutende Shiva- und Vishnu-Tempel nah beieinander: jahrhundertealte Orte, die bis heute voll gelebt werden. Für viele sind Dezember bis Februar die angenehmste Reisezeit.',
      'Hier findest du begleitete Pilgerreisen nach Südindien mit festen Terminen, kleinen Gruppen und klaren Preisen. Bei jeder Reise steht, in welcher Sprache sie begleitet wird. Du fragst kostenlos und unverbindlich direkt beim Veranstalter an.',
    ],
    abschnitte: [
      {
        h2: 'Die wichtigsten Pilgerziele in Tamil Nadu',
        html: `<ul class="media-cards">
<li><a href="/ratgeber/fuenf-elemente-tempel-suedindien/"><img src="/img/02-temples26008.jpg" alt="Tempeltürme in Tamil Nadu" loading="lazy" width="800" height="450" /><p class="mc-eye">Pancha Bhoota Sthalam</p><h3>Die fünf Elemente-Tempel</h3><p>Shiva-Tempel für Erde, Wasser, Feuer, Luft und Raum. Vier liegen in Tamil Nadu, einer in Andhra Pradesh.</p></a></li>
<li><a href="/ratgeber/navagraha-tempel-kumbakonam/"><img src="/img/05-temples26030.jpg" alt="Tempelanlage in Tamil Nadu" loading="lazy" width="800" height="450" /><p class="mc-eye">Rund um Kumbakonam</p><h3>Die neun Navagraha-Tempel</h3><p>Je einem der neun „Planeten“ zugeordnet. Du musst nicht an Astrologie glauben, um sie als lebendige Orte des Gebets zu erleben.</p></a></li>
<li><a href="/ratgeber/tiruvannamalai-arunachala/"><img src="/img/frei/arunachala-see.jpg" alt="Der Berg Arunachala über einem stillen See" loading="lazy" width="800" height="450" /><p class="mc-eye">Arunachala</p><h3>Tiruvannamalai</h3><p>Der Ashram von Ramana Maharshi und das Girivalam, die etwa 14 Kilometer lange Umrundung des Berges.</p></a></li>
<li><a href="/ratgeber/palmblattbibliothek-indien-besuchen/"><img src="/img/chidambaram-nadi-bibliothek.jpg" alt="Eingang einer Nadi-Palmblattbibliothek" loading="lazy" width="800" height="600" /><p class="mc-eye">Raum-Tempel</p><h3>Chidambaram</h3><p>Rund 27 Kilometer entfernt liegt Vaitheeswarankoil, der bekannteste Ort mit Palmblattbibliotheken.</p></a></li>
</ul>
<p class="small muted">Foto Arunachala: Arunachala Photos / Unsplash · alle anderen: echte Fotos unserer Reisen</p>`,
      },
      {
        h2: 'Vor der Reise: Visum, Reisezeit, Tempelregeln',
        html: `<ul class="fact-row">
<li><span class="fact-ic">${icon('pass')}</span><strong>Visum nötig</strong><span>Meist e-Tourist-Visum, nur über indianvisaonline.gov.in</span></li>
<li><span class="fact-ic">${icon('sonne')}</span><strong>Dezember–Februar</strong><span>für viele die angenehmste Reisezeit</span></li>
<li><span class="fact-ic">${icon('schuhe')}</span><strong>Schuhe aus</strong><span>Schultern und Knie bedeckt</span></li>
<li><span class="fact-ic">${icon('handy')}</span><strong>Kein Handy</strong><span>in großen Tempeln seit September 2026</span></li>
</ul>
<p>Als Deutsche brauchst du für Indien ein Visum. Für eine Pilgerreise reicht in der Regel das e-Tourist-Visum, das du vorher online beantragst, und zwar ausschließlich über die offizielle Seite indianvisaonline.gov.in. Von Oktober bis Dezember bringt der Nordost-Monsun Regen, von April bis Juni ist es sehr heiß.</p>
<p>In den Tempeln bleiben die Schuhe draußen, Schultern und Knie sind bedeckt. In großen Tempeln Tamil Nadus sind Handys seit September 2026 nicht mehr erlaubt, und manche Tempel verlangen von Nicht-Hindus eine schriftliche Erklärung. Alles Weitere steht im Ratgeber <a href="/ratgeber/pilgerreise-indien/">Pilgerreise nach Indien</a>.</p>`,
      },
    ],
    passt: {
      ja: [
        'Du möchtest die großen Tempel Südindiens nicht nur ansehen, sondern an Ritualen teilnehmen und Zeit in Stille verbringen.',
        'Du reist lieber in einer kleinen, begleiteten Gruppe, statt dich selbst um Fahrer, Unterkünfte und Tempelregeln zu kümmern.',
        'Du kommst mit Hitze und langen Autofahrten zurecht. Etappen von drei Stunden und mehr sind auf indischen Straßen normal.',
        'Du bist offen für eine fremde Religion, ohne selbst Hindu sein zu müssen.',
      ],
      nein: [
        'Du suchst Erholung am Strand oder ein Wellnesshotel. Eine Tempelreise ist voll und laut, und manche Tage beginnen früh.',
        'Du möchtest jeden Tag frei planen. Begleitete Reisen haben ein festes Programm.',
        'Barfuß über heiße Steinböden zu gehen, ist für dich ein Problem. In den Tempeln ziehst du die Schuhe aus.',
      ],
    },
    faq: [
      { frage: 'Wann ist die beste Reisezeit für eine Pilgerreise nach Südindien?', antwort: 'Für viele sind Dezember bis Februar am angenehmsten. Von Oktober bis Dezember bringt der Nordost-Monsun Regen, von April bis Juni ist es sehr heiß.' },
      { frage: 'Brauche ich für Südindien ein Visum?', antwort: 'Ja. Als Deutsche brauchst du für Indien ein Visum, für eine Pilgerreise reicht in der Regel das e-Tourist-Visum. Du beantragst es vorher online, und zwar ausschließlich über die offizielle Seite indianvisaonline.gov.in, spätestens vier Tage vor der Einreise.' },
      { frage: 'Ist Tamil Nadu sicher?', antwort: 'Für Tamil Nadu gibt es keine Teilreisewarnung des Auswärtigen Amts. Sie betrifft Jammu und Kaschmir, Manipur und das unmittelbare Grenzgebiet zu Pakistan. Lies die aktuellen Hinweise trotzdem kurz vor der Abreise; die allgemeinen Sicherheitshinweise des Auswärtigen Amts, etwa zum Straßenverkehr, gelten auch dort.' },
      { frage: 'Darf ich als Nicht-Hindu in die Tempel?', antwort: 'In die meisten Tempel ja, meist zumindest in den äußeren Bereich. In Tamil Nadu können Tempelverwaltungen von Nicht-Hindus eine schriftliche Erklärung verlangen, dass sie der Gottheit mit Ehrfurcht begegnen und die Bräuche des Tempels achten. Ohne Erklärung endet der Weg in der Regel am Flaggenmast (Kodimaram). Wer sichtbare Zeichen einer anderen Religion trägt und keine Ehrfurcht bekundet, darf nach einem Gerichtsurteil vom Oktober 2026 nicht einmal aufs Tempelgelände. Das Allerheiligste betreten ohnehin in der Regel nur die Priester. Götterbilder fotografierst du nie ohne ausdrückliche Erlaubnis.' },
      { frage: 'Wie viele Tage brauche ich für die fünf Elemente-Tempel?', antwort: 'Mindestens fünf bis sechs Tage, angenehmer sind sieben bis acht Tage, etwa von Chennai nach Trichy.' },
    ],
    bild: '15-temples26004', bildAlt: 'Alter Steintempel mit Nandi-Figur in Tamil Nadu', bildCap: 'Steintempel in Tamil Nadu · echtes Foto einer unserer Reisen', bildPos: 'center 40%',
    band: { bild: '12-homa007', alt: 'Ein Priester entzündet ein Feuerritual (Homa) in einem Tempelhof', cap: 'Feuerritual (Homa) auf einer unserer Reisen · echtes Foto' },
    stichwort: 'Pilgerreise nach Südindien',
    filter: { art: 'Pilgerreise', ziel: 'Indien', region: 'Tamil Nadu' },
    ratgeber: ['pilgerreise-indien', 'fuenf-elemente-tempel-suedindien', 'navagraha-tempel-kumbakonam', 'tiruvannamalai-arunachala', 'ashram-indien', 'packliste-pilgerreise-indien', 'auroville-besuchen', 'palmblattbibliothek-indien-besuchen', 'serioeses-retreat-erkennen'],
  },
  {
    slug: 'ayurveda-kur-indien',
    titel: 'Ayurveda-Kur in Indien mit Begleitung (Kerala)',
    h1: 'Ayurveda-Kur in Indien',
    description: 'Begleitete Ayurveda-Kur in Indien: 16 Tage Panchakarma in Kerala, kleine Gruppe, feste Termine, 4.500 €. Dazu Ablauf, Dauer und Kosten kurz erklärt.',
    intro: [
      'Wer eine Ayurveda-Kur in Indien sucht, landet oft in Kerala. Der Bundesstaat an der Südwestküste nennt sich selbst „Home of Ayurveda“, und seine Tourismusbehörde vergibt eigene Klassifizierungen für Ayurveda-Zentren. Im Mittelpunkt einer klassischen Kur steht Panchakarma: Vorbereitung mit Öl und Wärme, ausleitende Verfahren und eine Nachsorge mit langsam aufbauender Kost.',
      'Hier findest du eine begleitete Ayurveda-Kur in Indien mit festen Terminen und klarem Preis, weitere Angebote kommen dazu. Ayurveda ersetzt keine ärztliche Behandlung. Ob eine Kur für dich passt, besprichst du vorher mit deiner Ärztin oder deinem Arzt und vor Ort mit dem Ayurveda-Arzt.',
    ],
    abschnitte: [
      {
        h2: 'So läuft Panchakarma ab',
        html: `<ol class="photo-steps">
<li><img src="/img/ayurveda-pavillon.jpg" alt="Offener Behandlungspavillon in einem Ayurveda-Zentrum" loading="lazy" width="800" height="450" /><span class="ps-num"></span><h3>Vorbereitung</h3><p>Ölanwendungen und Wärme bereiten den Körper vor.</p></li>
<li><img src="/img/ayurveda-innenhof.jpg" alt="Ruhiger Innenhof eines Ayurveda-Zentrums" loading="lazy" width="800" height="450" /><span class="ps-num"></span><h3>Ausleitung</h3><p>Die ausleitenden Verfahren wählt der Ayurveda-Arzt für dich aus.</p></li>
<li><img src="/img/ayurveda-garten.jpg" alt="Garten eines Ayurveda-Zentrums in Kerala" loading="lazy" width="800" height="450" /><span class="ps-num"></span><h3>Nachsorge</h3><p>Langsam aufbauende Kost über drei bis sieben Tage.</p></li>
</ol>
<p class="small muted">Fotos: das Ayurveda-Zentrum am See, in dem das Retreat auf dieser Seite stattfindet · echte Fotos</p>`,
      },
      {
        h2: 'Wie lange dauert eine Ayurveda-Kur, und was kostet sie?',
        html: `<ul class="fact-row">
<li><p class="fact-num">14+</p><strong>Tage einplanen</strong><span>für Vorbereitung, Ausleitung und Nachsorge</span></li>
<li><p class="fact-num">ab 1.755 €</p><strong>ohne Flug</strong><span>Beispiele bis ab 7.490 € p. P., Stand 12/2026</span></li>
<li><p class="fact-num">meist 0 €</p><strong>von der Krankenkasse</strong><span>Panchakarma zahlt sie in der Regel nicht</span></li>
</ul>
<p>Plane mindestens 14 Tage ein. Kürzere Aufenthalte lassen kaum Raum für Vorbereitung, Ausleitung und Nachsorge. Die Beispiele in unserem Ratgeber kosten ohne Flug ab etwa 1.755 bis ab 7.490 Euro pro Person, Stand Dezember 2026. Dazu kommen Flug, Visum und Versicherung. Die Krankenkasse zahlt eine Panchakarma-Kur in der Regel nicht.</p>`,
      },
      {
        h2: 'Woran du ein gutes Ayurveda-Zentrum erkennst',
        html: `<div class="split rev">
<figure><img src="/img/frei/kerala-hausboot.jpg" alt="Hausboot auf einem ruhigen Kanal zwischen Kokospalmen in Kerala" loading="lazy" width="800" height="533" /><figcaption>Backwaters in Kerala · Foto: Abhishek Prasad / Unsplash</figcaption></figure>
<div><p>Achte auf registrierte Ärztinnen und Ärzte, eine gültige Klassifizierung von Kerala Tourism und ehrliche Antworten auf deine Fragen.</p><p>Wie ein Kurtag aussieht, welche Reisezeit sich eignet und was Teilnehmende auch an Unangenehmem berichten, liest du im Ratgeber <a href="/ratgeber/ayurveda-kur-kerala/">Ayurveda-Kur in Kerala</a>.</p></div>
</div>`,
      },
    ],
    passt: {
      ja: [
        'Du kannst dir zwei Wochen oder mehr nehmen und möchtest in dieser Zeit zur Ruhe kommen.',
        'Du bist bereit, dich an einen festen Tagesablauf, einfache Kost und den Rat des Ayurveda-Arztes zu halten.',
        'Du möchtest nicht allein in ein fremdes Kurzentrum reisen, sondern in einer kleinen Gruppe.',
      ],
      nein: [
        'Du suchst vor allem Ausflüge und Abwechslung. Während der Kur sind Ausflüge in manchen Häusern bewusst nicht vorgesehen.',
        'Du bist schwanger oder akut krank. In diesem Fall wird zum Beispiel das Ayurveda-Retreat am See auf dieser Seite nicht empfohlen. Sprich in jedem Fall vorher mit deiner Ärztin oder deinem Arzt.',
        'Du erwartest, dass eine Kur eine Krankheit heilt. Ayurveda ersetzt keine ärztliche Behandlung.',
      ],
    },
    faq: [
      { frage: 'Wie lange sollte eine Ayurveda-Kur in Indien dauern?', antwort: 'Mindestens 14 Tage. Manche Programme gibt es erst ab 21 Nächten. Allein die Nachsorge mit aufbauender Kost dauert nach einem ausleitenden Verfahren drei bis sieben Tage.' },
      { frage: 'Wann ist die beste Zeit für eine Ayurveda-Kur in Kerala?', antwort: 'Für Reisende ist die Zeit ab Dezember meist angenehmer, weil der Regen dann deutlich nachlässt. Nach ayurvedischer Tradition gilt dagegen der Monsun, vor allem Juli und August, als ideale Zeit für eine Kur.' },
      { frage: 'Was passiert bei einer Panchakarma-Kur?', antwort: 'Zuerst bereiten Ölanwendungen und Schwitzbehandlungen den Körper vor. Dann folgen die ausleitenden Verfahren, die der Arzt für dich auswählt, und danach eine Nachsorge mit langsam aufbauender Kost.' },
      { frage: 'Zahlt die Krankenkasse eine Ayurveda-Kur in Indien?', antwort: 'In der Regel nicht. Bei der Techniker Krankenkasse etwa gehören Panchakarma-Kuren nicht zum Leistungskatalog. Frag im Zweifel bei deiner eigenen Kasse nach.' },
      { frage: 'Welches Visum brauche ich für eine Ayurveda-Kur?', antwort: 'Das offizielle e-Visa-Portal Indiens führt ein e-Medical-Visum für Ayush-Zwecke, für das du ein Schreiben der Klinik brauchst. Kläre vor dem Antrag mit dem Zentrum, welche Visumart zu deinem Aufenthalt passt.' },
    ],
    bild: 'ayurveda-sitzplatz-am-see', bildAlt: 'Steinbänke unter Bäumen am Ufer eines Sees', bildCap: 'Der Sitzplatz am See im Ayurveda-Zentrum dieser Reise · echtes Foto',
    stichwort: 'Ayurveda-Kur in Indien',
    filter: { art: 'Ayurveda', ziel: 'Indien' },
    ratgeber: ['ayurveda-kur-kerala', 'ayurveda-indien-oder-sri-lanka', 'amritapuri-ashram', 'pilgerreise-indien', 'retreat-krankenkasse', 'serioeses-retreat-erkennen', 'retreat-kosten'],
  },
  {
    slug: 'schweigeretreat',
    titel: 'Schweigeretreat buchen: Termine 2027 in Deutschland',
    h1: 'Schweigeretreats in Deutschland',
    description: 'Schweigeretreats in Deutschland mit festen Terminen 2027: Exerzitien im Frankenwald, Zen in der Eifel, Schweigetage südlich von Berlin. Ab 245 €, direkt buchen oder anfragen.',
    intro: [
      'Ein Schweigeretreat ist eine begleitete Zeit, in der du mit anderen zusammen still bist: Meditation, Gehen, Essen, alles ohne Gespräche. Hier findest du Schweigeretreats in Deutschland mit festen Terminen, vom langen Wochenende bis zu zwölf Tagen.',
      'Bei jeder Reise stehen Preis, Leistungen und Begleitsprache. Ob du direkt online buchst oder unverbindlich anfragst, steht ebenfalls dabei.',
    ],
    abschnitte: [
      {
        h2: 'Welches Schweigeretreat passt zu dir?',
        html: `<ul class="fact-row">
<li><strong>Christliche Kontemplation</strong><span>Haus Gries im Frankenwald: 9 bis 12 Tage nach dem Grieser Weg, mit täglichem Begleitgespräch, 12 Termine 2027.</span></li>
<li><strong>Zen</strong><span>Zenklausen in der Eifel: sieben Tage Schweigen im Oktober oder Ostern in Stille.</span></li>
<li><strong>Zum Einstieg</strong><span>Rosenwaldhof südlich von Berlin: vier bis fünf Tage mit Meditation, sanftem Yoga und Impulsen, ab 245 €.</span></li>
</ul>
<p>Wie ein Tag im Schweigen abläuft, welche Regeln gelten und wann ein Retreat gerade nicht passt, liest du im Ratgeber <a href="/ratgeber/schweigeretreat-deutschland/">Schweigeretreat in Deutschland</a>. Für ein kurzes erstes Mal: <a href="/ratgeber/schweigeretreat-wochenende/">Schweigeretreat am Wochenende</a>.</p>`,
      },
    ],
    faq: [
      { frage: 'Wie lange dauert ein Schweigeretreat?', antwort: 'Von einem langen Wochenende bis zu zehn Tagen und mehr. Die Retreats auf dieser Seite dauern vier bis zwölf Tage.' },
      { frage: 'Ist ein Schweigeretreat für Anfänger geeignet?', antwort: 'Ja, wenn du ein kurzes, angeleitetes Format wählst. Das Schweigeretreat im Frühsommer im Rosenwaldhof etwa ist ausdrücklich auch ohne Meditationserfahrung offen. Längere Exerzitien und Zen-Retreats setzen teils Erfahrung voraus; frag im Zweifel beim Veranstalter nach.' },
      { frage: 'Darf ich während des Schweigeretreats mit der Leitung sprechen?', antwort: 'In den meisten Formaten ja, etwa in kurzen Einzelgesprächen. Im Haus Gries gehört ein tägliches Begleitgespräch dazu. Untereinander sprechen die Teilnehmenden nicht.' },
    ],
    filter: { slugs: ['haus-gries-kontemplative-exerzitien', 'zenklausen-schweige-retreat', 'zenklausen-ostern-in-stille', 'ikebuny-schweigeretreat-jahresbeginn', 'ikebuny-schweigeretreat-fruehsommer', 'ikebuny-schweigeretreat-herbst'] },
    preisFrage: 'Was kostet ein Schweigeretreat, und wann sind die Termine?',
    ratgeber: ['schweigeretreat-deutschland', 'schweigeretreat-wochenende', 'kloster-auf-zeit', 'erstes-retreat', 'retreat-kosten'],
  },
  {
    slug: 'retreat-silvester',
    titel: 'Retreat über Silvester & zum Jahresbeginn',
    h1: 'Retreats über Silvester und zum Jahresbeginn',
    description: 'Retreats über Silvester und zum Jahresbeginn: Stille, Yoga, Breathwork und Pilgerreisen von Deutschland bis Nepal und Indien. Feste Termine, klare Preise.',
    intro: [
      'Den Jahreswechsel bewusst begehen statt feiern: Hier findest du Retreats und begleitete Reisen, die über Silvester laufen oder direkt zum Jahresbeginn starten.',
      'Bei jeder Reise stehen Termine, Preis, Leistungen und Begleitsprache. Ob du direkt online buchst oder unverbindlich anfragst, steht ebenfalls dabei.',
    ],
    filter: { zeitraeume: [{ von: '2026-12-20', bis: '2027-01-10' }, { von: '2027-12-20', bis: '2028-01-10' }] },
    preisFrage: 'Was kostet ein Retreat über Silvester, und wann sind die Termine?',
    ratgeber: ['rauhnaechte-retreat', 'schweigeretreat-deutschland', 'allein-ins-retreat', 'retreat-kosten'],
  },
  {
    slug: 'retreat-ostern',
    titel: 'Retreat an Ostern 2027: Termine & Preise',
    h1: 'Retreats rund um Ostern 2027',
    description: 'Retreats rund um Ostern 2027: Osterkurs im Schweigen, Breathwork, Ritualtheater in Ägypten, heilige Orte Irlands, Qigong. Feste Termine, klare Preise.',
    intro: [
      'Ostersonntag ist 2027 am 28. März. Hier findest du Retreats und begleitete Reisen, die in der Zeit davor und in den zwei Wochen danach stattfinden. In vielen Bundesländern liegen die Osterferien in diesem Zeitraum, prüf die Termine deines Bundeslands.',
      'Bei jeder Reise stehen Preis, Leistungen und Begleitsprache. Ob du direkt online buchst oder unverbindlich anfragst, steht ebenfalls dabei.',
    ],
    filter: { zeitraeume: [{ von: '2027-03-19', bis: '2027-04-11' }] },
    preisFrage: 'Was kostet ein Retreat an Ostern 2027, und wann sind die Termine?',
    ratgeber: ['erstes-retreat', 'allein-ins-retreat', 'retreat-kosten', 'serioeses-retreat-erkennen'],
  },
  {
    slug: 'retreat-pfingsten',
    titel: 'Retreat an Pfingsten & Himmelfahrt 2027: Termine',
    h1: 'Retreats an Himmelfahrt, Pfingsten und Fronleichnam 2027',
    description: 'Retreats an Himmelfahrt, Pfingsten und Fronleichnam 2027: Yoga, Schweigen und Wandern, vom langen Wochenende bis zur Yogawoche. Mit Preisen und Urlaubstagen.',
    intro: [
      'Der Mai 2027 hat drei Feiertage, die sich gut verlängern lassen: Christi Himmelfahrt am Donnerstag, 6. Mai, Pfingsten am 16. und 17. Mai und Fronleichnam am Donnerstag, 27. Mai. Hier findest du Retreats und begleitete Reisen, die an diesen Tagen stattfinden.',
      'Bei jeder Reise stehen Preis, Leistungen und Begleitsprache. Ob du direkt online buchst oder unverbindlich anfragst, steht ebenfalls dabei.',
    ],
    abschnitte: [
      {
        h2: 'Himmelfahrt: 6. bis 9. Mai 2027',
        html: `<p>Mit dem Freitag als Brückentag hast du vier Tage frei.</p>
<ul class="fact-row">
<li><strong>Yoga und Ayurveda im Chiemgau</strong><span><a href="/reisen/yoga-ayurveda-gut-steinbach/">Gut Steinbach</a> in Reit im Winkl, 6. bis 8. Mai: acht kurze Yogaeinheiten, zwei Ayurveda-Vorträge, Halbpension und Spa, {ab:yoga-ayurveda-gut-steinbach}.</span></li>
<li><strong>Schweigen an der Algarve</strong><span>Karuna Retreat Center in Monchique, auf Englisch: <a href="/reisen/cave-of-the-heart-karuna-5-days-silence/">fünf volle Tage</a> vom 5. bis 11. Mai, {ab:cave-of-the-heart-karuna-5-days-silence}, oder <a href="/reisen/cave-of-the-heart-karuna-10-days-silence/">zehn volle Tage</a> bis 16. Mai, {ab:cave-of-the-heart-karuna-10-days-silence}.</span></li>
<li><strong>Schon in der Woche davor</strong><span><a href="/reisen/yin-yoga-kloster-sant-salvador-mallorca/">Yin Yoga im Kloster auf Mallorca</a>, 2. bis 6. Mai, {ab:yin-yoga-kloster-sant-salvador-mallorca}. <a href="/reisen/haus-gries-kontemplative-exerzitien/">Exerzitien im Schweigen</a> im Frankenwald, 29. April bis 9. Mai, {ab:haus-gries-kontemplative-exerzitien}.</span></li>
</ul>`,
      },
      {
        h2: 'Pfingsten: 15. bis 17. Mai 2027',
        html: `<ul class="fact-row">
<li><strong>Schweigen bei Berlin</strong><span><a href="/reisen/ikebuny-schweigeretreat-fruehsommer/">Rosenwaldhof</a>, 13. bis 17. Mai: Meditation und sanftes Yoga, auch ohne Erfahrung, {ab:ikebuny-schweigeretreat-fruehsommer}. Unterkunft und Essen kommen dazu.</span></li>
<li><strong>Ayurveda und Yoga Nidra in Andalusien</strong><span><a href="/reisen/raphael-mousa-tiefe-regeneration/">El Chorro</a>, 13. bis 18. Mai: sanftes Yoga, Vorträge und viel freie Zeit in den Bergen, {ab:raphael-mousa-tiefe-regeneration}.</span></li>
<li><strong>Yogawoche am Meer, auf Deutsch</strong><span><a href="/reisen/annettes-yoga-makarska/">Makarska in Kroatien</a>, 15. bis 22. Mai: kleine Gruppe mit höchstens 8 Personen, Frühstück inklusive, {ab:annettes-yoga-makarska}.</span></li>
<li><strong>Yogawoche im Süden, auf Englisch</strong><span><a href="/reisen/yoga-meditation-sizilien-syrakus/">Bei Syrakus auf Sizilien</a>, 15. bis 22. Mai, {ab:yoga-meditation-sizilien-syrakus}. <a href="/reisen/meka-retreats-algarve-yogawoche/">An der Algarve</a>, 15. bis 21. Mai, {ab:meka-retreats-algarve-yogawoche}.</span></li>
</ul>`,
      },
      {
        h2: 'Fronleichnam: 27. bis 30. Mai 2027',
        html: `<p>Fronleichnam ist gesetzlicher Feiertag in Baden-Württemberg, Bayern, Hessen, Nordrhein-Westfalen, Rheinland-Pfalz und im Saarland, dazu in einzelnen Gemeinden in Sachsen und Thüringen.</p>
<ul class="fact-row">
<li><strong>Yoga und Wandern am Spitzingsee</strong><span><a href="/reisen/yoga-wandern-firstalm-spitzingsee/">Obere Firstalm</a>, 27. bis 29. Mai: acht kurze Yogaeinheiten, vier Wanderungen, Frühstück, {ab:yoga-wandern-firstalm-spitzingsee}.</span></li>
<li><strong>Yoga und Wandern im Allgäu</strong><span><a href="/reisen/yoga-wandern-koepfle-alpe-allgaeu/">Köpfle Alpe</a>, 26. bis 28. Mai: drei Wanderungen, Sauna und Außenwhirlpool, höchstens 9 Personen, {ab:yoga-wandern-koepfle-alpe-allgaeu}.</span></li>
<li><strong>Basenfasten bei Potsdam</strong><span><a href="/reisen/basenfasten-wandern-caputh-schwielowsee/">Caputh am Schwielowsee</a>, 26. bis 30. Mai: Wanderungen, Wildkräuter und Yoga, {ab:basenfasten-wandern-caputh-schwielowsee} ohne Übernachtung.</span></li>
</ul>`,
      },
      {
        h2: 'Wie viele Urlaubstage brauchst du?',
        html: `<p>So viele Tage gehen vom Urlaub ab, wenn du von Montag bis Freitag arbeitest. Zusätzliche Reisetage sind nicht mitgezählt.</p>
<ul>
<li><strong>1 Tag:</strong> Gut Steinbach an Himmelfahrt. Obere Firstalm, wenn du an Fronleichnam frei hast.</li>
<li><strong>2 Tage:</strong> Rosenwaldhof an Pfingsten. Köpfle Alpe und Caputh, wenn du an Fronleichnam frei hast.</li>
<li><strong>3 Tage:</strong> El Chorro an Pfingsten. Das Kloster auf Mallorca vor Himmelfahrt.</li>
<li><strong>4 Tage:</strong> die Wochen in Makarska, bei Syrakus und an der Algarve ab 15. Mai. Fünf Tage Schweigen in Monchique.</li>
</ul>
<p>Ist Fronleichnam bei dir ein Arbeitstag, brauchst du für die drei Retreats Ende Mai je einen Tag mehr.</p>`,
      },
    ],
    faq: [
      { frage: 'Wann sind Himmelfahrt, Pfingsten und Fronleichnam 2027?', antwort: 'Christi Himmelfahrt ist am Donnerstag, 6. Mai 2027. Pfingstsonntag ist am 16. Mai, Pfingstmontag am 17. Mai. Fronleichnam fällt auf Donnerstag, 27. Mai 2027.' },
      { frage: 'Wann sind 2027 Pfingstferien?', antwort: 'In Bayern vom 18. bis 28. Mai 2027, in Baden-Württemberg vom 18. bis 29. Mai 2027. In anderen Bundesländern ist es unterschiedlich, prüf die Termine deines Bundeslands.' },
      { frage: 'Gibt es an Pfingsten ein Retreat für Anfänger?', antwort: 'Ja. Das Schweigeretreat im Rosenwaldhof ist auch ohne Meditationserfahrung offen. Die Yogawochen bei Syrakus und an der Algarve richten sich an alle Stufen, beide sind auf Englisch.' },
      { frage: 'Was ist im Preis enthalten?', antwort: 'Das ist verschieden. Beim Rosenwaldhof und in Caputh zahlst du die Unterkunft extra, bei den Yogawochen ist sie dabei. An- und Abreise bezahlst du bei fast allen Reisen selbst. Die genaue Liste steht bei jeder Reise.' },
    ],
    bild: 'partner/mayr-43-6e0077a02513', bildAlt: 'Wandergruppe auf einem Bergpfad mit Blick über die Bayerischen Alpen', bildCap: 'Unterwegs in den Bayerischen Alpen · echtes Foto des Veranstalters',
    ohneTerminliste: true,
    // Zwei Fenster statt slugs: neue Reisen an diesen Feiertagen erscheinen von selbst.
    filter: { zeitraeume: [{ von: '2027-05-05', bis: '2027-05-17' }, { von: '2027-05-26', bis: '2027-05-27' }] },
    preisFrage: 'Was kostet ein Retreat an Himmelfahrt oder Pfingsten 2027?',
    ratgeber: ['schweigeretreat-wochenende', 'erstes-retreat', 'allein-ins-retreat', 'retreat-kosten'],
  },
  {
    slug: 'qigong-retreat',
    titel: 'Qigong-Retreat & Qigong-Reise 2027',
    h1: 'Qigong-Retreats und Qigong-Reisen',
    description: 'Qigong-Retreats 2027 auf Kreta, Korfu und in Zagori (Griechenland) sowie ein Qigong-Wochenende bei Hannover. Feste Termine, klare Preise, Begleitsprache angegeben.',
    intro: [
      'Qigong verbindet langsame Bewegung, Atem und Aufmerksamkeit. Auf einer Qigong-Reise übst du täglich in der Gruppe, oft draußen, und hast dazwischen Zeit für den Ort.',
      'Hier findest du Qigong-Retreats mit festen Terminen in Griechenland und Deutschland. Bei jeder Reise stehen Preis, Leistungen und Begleitsprache.',
    ],
    filter: { slugs: ['qigong-retreat-kreta-sougia', 'qigong-retreat-korfu-arillas', 'qigong-und-tanz-zagori', 'qigong-wochenende-lindwedel-hannover'] },
    preisFrage: 'Was kostet ein Qigong-Retreat, und wann sind die Termine?',
    ratgeber: ['erstes-retreat', 'retreat-kosten', 'allein-ins-retreat', 'serioeses-retreat-erkennen'],
  },
  {
    slug: 'yoga-retreat-bayern',
    titel: 'Yoga-Retreat Bayern 2027: Allgäu, Chiemgau, Spitzingsee',
    h1: 'Yoga-Retreats in Bayern',
    description: 'Yoga-Retreat in Bayern: im Allgäu, am Spitzingsee, im Chiemgau oder am Tegernsee. Vom Wochenende bis zu vier Tagen, mit Terminen, Preisen und Leistungen.',
    intro: [
      'Hier findest du Yoga-Retreats in Bayern mit festen Terminen: auf der Alpe im Allgäu, auf der Alm am Spitzingsee, im Chiemgau und am Tegernsee. Manche dauern nur ein Wochenende, andere bis zu vier Tage. Alle werden auf Deutsch geleitet.',
      'Du buchst diese Retreats derzeit nicht online, sondern fragst sie unverbindlich an. Alle stammen zurzeit von einem Veranstalter, bei dem auch Buchung und Zahlung laufen.',
    ],
    abschnitte: [
      {
        h2: 'Allgäu, Spitzingsee, Chiemgau oder Tegernsee?',
        html: `<ul class="fact-row">
<li><strong>Köpfle Alpe im Allgäu</strong><span>Boutique-Alpe bei Balderschwang auf knapp 1.300 Metern mit Sauna und Außenwhirlpool. Höchstens 9 Personen, erweiterte Halbpension, {ab:yoga-schneeschuhwandern-koepfle-alpe,yoga-skifahren-koepfle-alpe,yoga-wandern-koepfle-alpe-allgaeu,alpen-auszeit-yoga-koepfle-alpe}.</span></li>
<li><strong>Obere Firstalm am Spitzingsee</strong><span>Zimmer mit Hüttencharme auf 1.300 Metern, hinauf geht es zu Fuß. Höchstens 10 Personen, Frühstücksbuffet. Zwei Tage {ab:yoga-schneeschuhwandern-firstalm-spitzingsee,pilates-yoga-wandern-firstalm}, drei Tage {ab:yoga-wandern-firstalm-spitzingsee,yoga-wandern-ayurveda-firstalm}.</span></li>
<li><strong>Chiemgau</strong><span>Gut Steinbach in Reit im Winkl, ein Relais &amp; Châteaux Hotel mit Spa und Innenpool: höchstens 12 Personen, Halbpension, {ab:somatic-yin-yoga-gut-steinbach,yoga-wellness-gut-steinbach-chiemgau,yoga-ayurveda-gut-steinbach,yin-yoga-jahresausklang-gut-steinbach}. Labenbachhof bei Ruhpolding, ein Bauernhaus mit renovierten Zimmern: höchstens 18 Personen, Vollpension, {ab:yoga-zumba-labenbachhof-ruhpolding,yoga-auszeit-labenbachhof-ruhpolding}.</span></li>
<li><strong>Tegernsee</strong><span>Hotel Terrassenhof in Bad Wiessee, direkt am See, Yoga am Ufer und auf dem SUP-Board. Höchstens 12 Personen, Frühstücksbuffet, {ab:yoga-sup-tegernsee} ohne Board-Miete.</span></li>
</ul>`,
      },
      {
        h2: 'Zahlt die Krankenkasse etwas dazu?',
        html: `<p>Bei mehreren Retreats auf dieser Seite ist der Yogakurs laut Veranstalter als Präventionskurs zertifiziert. Ob das so ist, steht bei der jeweiligen Reise. Laut Veranstalter bekommst du je nach Kasse bis zu 200 € zurück, wenn du an mindestens 80 % des Kurses teilnimmst.</p>
<p>Ein Anspruch auf einen bestimmten Betrag ist das nicht. Bezuschusst wird höchstens der Kursanteil. Unterkunft, Verpflegung und Anreise bezahlst du selbst. Die TK zahlt zum Beispiel 80 % der Kursgebühr, höchstens 150 €, die Barmer bis 75 € je Präsenzkurs (Stand Dezember 2026). Frag vor der Buchung bei deiner Kasse nach. Mehr dazu im Ratgeber <a href="/ratgeber/retreat-krankenkasse/">Retreat und Krankenkasse</a>.</p>`,
      },
    ],
    passt: {
      ja: [
        'Du möchtest für ein paar Tage in die Berge oder an den See, ohne ins Ausland zu reisen.',
        'Du übst gern in einer überschaubaren Gruppe mit einer Leitung, die das Retreat begleitet.',
        'Du hast Lust, Yoga mit etwas anderem zu verbinden, etwa Wandern, Wellness, Ayurveda-Vorträgen oder Stand-up-Paddling.',
      ],
      nein: [
        'Du möchtest sofort online buchen. Diese Retreats fragst du derzeit erst an.',
        'Du erwartest, dass jede Mahlzeit im Preis steckt. Das ist von Haus zu Haus verschieden.',
        'Längere Fußwege fallen dir schwer und du hast eine Alm im Blick. Zur Köpfle Alpe und zur Firstalm kommst du zu Fuß oder beim Skitermin auf Skiern.',
      ],
    },
    faq: [
      { frage: 'Was ist im Preis enthalten, und was nicht?', antwort: 'Übernachtung, Yogaprogramm und Begleitung sind dabei. Beim Essen unterscheiden sich die Häuser: Vollpension auf dem Labenbachhof, Halbpension im Gut Steinbach, erweiterte Halbpension auf der Köpfle Alpe, nur Frühstück auf der Firstalm und am Tegernsee. An- und Abreise und die Kurtaxe zahlst du überall selbst.' },
      { frage: 'Sind die Yoga-Retreats für Anfänger geeignet?', antwort: 'Das Yoga richtet sich an Einsteiger wie an Geübte. Achte auf die übrigen Voraussetzungen: Für Wanderungen brauchst du Kondition, beim Retreat mit Skifahren musst du selbstständig Ski fahren können, und auf dem SUP musst du schwimmen können. Dort nennt der Veranstalter außerdem Kondition und Vorkenntnisse auf dem Board.' },
      { frage: 'Gibt es ein Yoga-Wochenende in Bayern?', antwort: 'Ja. Auf der Oberen Firstalm und am Tegernsee gibt es Retreats über zwei Tage mit einer Übernachtung.' },
      { frage: 'Gibt es einen Zuschuss der Krankenkasse?', antwort: 'Möglich ist er nur bei Retreats mit zertifiziertem Präventionskurs und nur für den Kursanteil. Ob und wie viel gezahlt wird, entscheidet deine Kasse. Frag vor der Buchung dort nach.' },
      { frage: 'Wann ist die passende Zeit für ein Retreat in den bayerischen Bergen?', antwort: 'Das hängt davon ab, was du vorhast. Die Termine mit Schneeschuhen und Ski liegen im Winter und Vorfrühling, die Wanderretreats von Frühling bis Herbst, die SUP-Wochenenden im Sommer. Ruhige Yogatage gibt es auch im November und Dezember.' },
    ],
    bild: 'partner/mayr-14-39b32709255c', bildAlt: 'See mit Blumenwiese vor den Häusern von Gut Steinbach in den Chiemgauer Alpen', bildCap: 'Gut Steinbach im Chiemgau · echtes Foto des Veranstalters',
    ohneTerminliste: true,
    filter: { slugs: ['yoga-schneeschuhwandern-koepfle-alpe', 'yoga-skifahren-koepfle-alpe', 'yoga-wandern-koepfle-alpe-allgaeu', 'alpen-auszeit-yoga-koepfle-alpe', 'yoga-schneeschuhwandern-firstalm-spitzingsee', 'yoga-wandern-firstalm-spitzingsee', 'pilates-yoga-wandern-firstalm', 'yoga-wandern-ayurveda-firstalm', 'yin-yoga-waldbaden-firstalm', 'somatic-yin-yoga-gut-steinbach', 'yoga-wellness-gut-steinbach-chiemgau', 'yoga-ayurveda-gut-steinbach', 'yin-yoga-jahresausklang-gut-steinbach', 'yoga-zumba-labenbachhof-ruhpolding', 'yoga-auszeit-labenbachhof-ruhpolding', 'yoga-sup-tegernsee'] },
    preisFrage: 'Was kostet ein Yoga-Retreat in Bayern?',
    ratgeber: ['retreat-krankenkasse', 'erstes-retreat', 'retreat-kosten', 'allein-ins-retreat'],
  },
  {
    slug: 'yoga-und-wandern',
    titel: 'Yoga und Wandern: Retreats in den Bergen und am Meer',
    h1: 'Yoga und Wandern',
    description: 'Yoga und Wandern als Retreat: im Allgäu, in Südtirol, am Meer oder in Nepal. Mit festen Terminen, Angaben zur Kondition und klar genannten Leistungen.',
    intro: [
      'Auf dieser Seite stehen Reisen, die Yoga mit Wanderungen verbinden: in den Bayerischen Alpen, in Südtirol, an Mittelmeer und Atlantik und in Nepal. Du siehst bei jeder, wie viel gewandert wird, was der Preis enthält und wann es losgeht.',
      'Ob du direkt online buchst oder unverbindlich anfragst, steht bei jeder Reise. Vom Wochenende auf der Alm bis zu zwei Wochen im Himalaya ist die Spanne groß.',
    ],
    abschnitte: [
      {
        h2: 'Berge, Meer oder Himalaya?',
        html: `<ul class="fact-row">
<li><strong>Bayerische Alpen</strong><span>Köpfle Alpe und Obere Firstalm auf rund 1.300 Metern. Je nach Retreat 2 bis 4 Wanderungen, Auf- und Abstieg oft mitgezählt, im Winter mit Schneeschuhen, {ab:yoga-schneeschuhwandern-koepfle-alpe,yoga-wandern-koepfle-alpe-allgaeu,alpen-auszeit-yoga-koepfle-alpe,yoga-schneeschuhwandern-firstalm-spitzingsee,yoga-wandern-firstalm-spitzingsee,pilates-yoga-wandern-firstalm,yoga-wandern-ayurveda-firstalm,yin-yoga-waldbaden-firstalm}.</span></li>
<li><strong>Südtirol</strong><span>Fünf Tage im Saalerwirt, einem historischen Gasthof mit Naturspa. Eine lange Bergwanderung mit 2–3 Stunden Gehzeit, {ab:yoga-wandern-saalerwirt-suedtirol}.</span></li>
<li><strong>Am Meer</strong><span>In Tarifa vier mehrstündige Wanderungen, in Ligurien gemeinsame Touren ohne festes Programm, auf Iraklia eine geführte Inselwanderung, auf Hvar Küstenwege je nach Wetter. Mit Unterkunft {ab:ananda-reisen-ligurien-yoga-natur,yogitrip-tarifa-yoga-wandern,yoga-retreat-hvar-kroatien}.</span></li>
<li><strong>Nepal</strong><span>15 Tage mit Kathmandutal, Pokhara und leichten Wanderungen im Annapurna-Vorland, {ab:yogareise-nepal-kathmandu-pokhara} ohne internationalen Flug.</span></li>
</ul>`,
      },
      {
        h2: 'Wie fit musst du sein?',
        html: `<p>Die Veranstalter beschreiben die Anforderungen unterschiedlich genau. Von leicht nach fordernd lässt sich das so lesen:</p>
<ul>
<li><strong>Leichte Wanderungen</strong> auf Pilger- und Panoramawegen nennt die Nepalreise.</li>
<li><strong>Mittlere Kondition</strong> brauchst du für die meisten Sommerretreats auf der Firstalm.</li>
<li><strong>Kondition für Auf- und Abstieg und rund drei Stunden Wandern</strong> verlangt die Köpfle Alpe im Allgäu. Beim Herbstretreat dort dauert der Aufstieg ein bis eineinhalb Stunden.</li>
<li><strong>Gute Grundkondition</strong> wird beim Retreat mit Ayurveda auf der Firstalm genannt.</li>
<li><strong>Mit Schneeschuhen</strong> brauchst du keine Erfahrung, aber genug Kondition.</li>
</ul>
<p>Zu den Reisen am Meer gibt es keine feste Konditionsstufe. Wenn du unsicher bist, frag vorher nach Länge und Höhenmetern.</p>`,
      },
    ],
    passt: {
      ja: [
        'Du willst dich draußen bewegen und zwischendurch auf der Matte zur Ruhe kommen.',
        'Du gehst lieber in einer Gruppe los, als Wege und Unterkunft selbst zu planen.',
        'Ein paar Stunden zu Fuß am Stück machen dir Freude.',
      ],
      nein: [
        'Du suchst eine reine Wanderreise mit langen Etappen jeden Tag. Hier teilt sich die Zeit zwischen Yoga, Wandern und Pausen.',
        'Längeres Gehen fällt dir schwer. Dann ist ein Retreat ohne Wanderprogramm die bessere Wahl.',
      ],
    },
    faq: [
      { frage: 'Brauche ich Yoga-Vorkenntnisse?', antwort: 'In der Regel nicht. Die Häuser in den Alpen und in Südtirol sprechen Anfänger und Fortgeschrittene an, auch Iraklia und Hvar sind für verschiedene Erfahrungsstufen offen. Zu Tarifa, Ligurien und Nepal fragst du im Zweifel vorher nach.' },
      { frage: 'Muss ich Schneeschuhe mitbringen?', antwort: 'Nein. Bei den Schneeschuhretreats auf der Köpfle Alpe und der Oberen Firstalm sind Schneeschuhe und Stöcke im Preis enthalten.' },
      { frage: 'Kann ich allein mitfahren?', antwort: 'Ja. Die Preise gelten pro Person, und ein Einzelzimmer gibt es in der Regel gegen Aufpreis. Manche Retreats brauchen eine Mindestzahl an Anmeldungen, damit sie stattfinden.' },
      { frage: 'Geht Yoga und Wandern auch am Meer?', antwort: 'Ja, zum Beispiel in Tarifa, in Ligurien, auf Iraklia oder auf Hvar. Wie viel dort gewandert wird, ist sehr verschieden, von einer Inselwanderung bis zu vier mehrstündigen Touren.' },
      { frage: 'Gibt es Yoga und Wandern als Wochenende?', antwort: 'Ja. Auf der Oberen Firstalm am Spitzingsee gibt es Retreats über zwei Tage mit einer Nacht auf der Alm.' },
    ],
    bild: 'partner/mayr-20-45f8cfadca53', bildAlt: 'Wandergruppe auf einer grünen Almwiese vor bewaldeten Bergen', bildCap: 'Unterwegs auf der Alm · echtes Foto des Veranstalters',
    ohneTerminliste: true,
    filter: { slugs: ['yoga-schneeschuhwandern-koepfle-alpe', 'yoga-wandern-koepfle-alpe-allgaeu', 'alpen-auszeit-yoga-koepfle-alpe', 'yoga-schneeschuhwandern-firstalm-spitzingsee', 'yoga-wandern-firstalm-spitzingsee', 'pilates-yoga-wandern-firstalm', 'yoga-wandern-ayurveda-firstalm', 'yin-yoga-waldbaden-firstalm', 'yoga-wandern-saalerwirt-suedtirol', 'yogitrip-tarifa-yoga-wandern', 'ananda-reisen-ligurien-yoga-natur', 'yoga-retreat-iraklia-kykladen', 'yoga-waves-bowls-la-palma', 'yogareise-nepal-kathmandu-pokhara', 'yoga-retreat-hvar-kroatien'] },
    preisFrage: 'Was kostet eine Reise mit Yoga und Wandern?',
    ratgeber: ['erstes-retreat', 'allein-ins-retreat', 'retreat-kosten', 'retreat-krankenkasse'],
  },
  {
    slug: 'yoga-retreat-portugal',
    titel: 'Yoga-Retreat Portugal 2027: Algarve, auch auf Deutsch',
    h1: 'Yoga-Retreats in Portugal',
    description: 'Yoga-Retreat in Portugal: an der Algarve und in Zentralportugal, auf Deutsch oder Englisch. Yogawoche, Frauenwoche oder Schweigen, mit Terminen 2027.',
    intro: [
      'Hier findest du Retreats in Portugal mit Terminen und Preisen: eine Yogawoche an der Westalgarve, eine Frauenwoche in Ferragudo, Yoga und Embodiment im Naturpark und Schweige-Retreats mit täglicher Yogastunde.',
      'Die Angebote unterscheiden sich stark darin, wie viel Yoga sie enthalten und in welcher Sprache sie geleitet werden. Beides liest du unten, bevor du dich für eine Reise entscheidest.',
    ],
    abschnitte: [
      {
        h2: 'Welches Retreat in Portugal passt zu dir?',
        html: `<ul class="fact-row">
<li><strong>Yogawoche an der Atlantikküste</strong><span>Meka Retreats bei Vila do Bispo: zweimal täglich Yoga, Bewegung, Meditation oder Atemübungen, alles freiwillig. Vegetarisches Essen, höchstens 12 Personen, {ab:meka-retreats-algarve-yogawoche}.</span></li>
<li><strong>Frauenwoche in Ferragudo</strong><span>Vormittags von 9 bis 13 Uhr Meditation, Vijnana Yoga, Atmen, etwas Portugiesisch und Austausch, nachmittags frei. Höchstens 6 Frauen, eigenes Schlafzimmer, {ab:frauenwoche-ferragudo-algarve} mit Frühstück.</span></li>
<li><strong>Yoga und Embodiment im Naturpark</strong><span>Monte Velho an der Costa Vicentina: 1–2 Yogaeinheiten täglich und vier kreative Workshops. Alle Mahlzeiten inklusive, höchstens 16 Personen, {ab:johanna-hector-algarve-embodiment}.</span></li>
<li><strong>Schweigen mit Meditation</strong><span>Karuna Retreat Center in der Serra de Monchique und Retiro do Bosque bei Minde: drei bis zehn volle Tage in Stille. Vier Meditationen und eine Hatha-Yoga-Stunde pro vollem Tag, veganes Essen, Gruppen bis 33 Personen, {ab:cave-of-the-heart-karuna-3-days-silence,cave-of-the-heart-karuna-5-days-silence,cave-of-the-heart-karuna-10-days-silence,cave-of-the-heart-retiro-do-bosque-june}.</span></li>
</ul>
<p>Die Schweige-Retreats sind keine Yogawoche. Im Mittelpunkt steht die Hridaya-Meditation. Niemand spricht, die Handys bleiben aus, und du planst am besten, bis zum Abschluss zu bleiben.</p>`,
      },
      {
        h2: 'Auf Deutsch oder auf Englisch?',
        html: `<p><strong>Auf Deutsch</strong> laufen die Frauenwoche in Ferragudo und das Retreat mit Yoga und Embodiment im Monte Velho.</p>
<p><strong>Auf Englisch</strong> laufen die Yogawoche von Meka Retreats und die Schweige-Retreats in der Serra de Monchique und bei Minde. Die Sprache steht bei jeder Reise.</p>`,
      },
      {
        h2: 'Anreise nach Portugal',
        html: `<p>Die Anreise organisierst und bezahlst du selbst. Flug und Transfer sind in den Preisen nicht enthalten.</p>
<p>Zum Karuna Retreat Center ist der Flughafen Faro gut eine Stunde Autofahrt entfernt. Zum Retiro do Bosque bei Minde ist es vom Flughafen Lissabon gut eine Stunde. Für die anderen Häuser klärst du den Weg vor der Buchung mit dem Veranstalter.</p>`,
      },
    ],
    passt: {
      ja: [
        'Du möchtest Yoga an der Algarve mit freier Zeit verbinden.',
        'Du übst gern in einer Gruppe und gestaltest einen Teil des Tages selbst.',
        'Du suchst Stille und Meditation und freust dich über eine Yogastunde am Tag dazu.',
      ],
      nein: [
        'Du suchst ein Yoga-Programm auf Deutsch und möchtest aus vielen Häusern wählen. Auf Deutsch ist die Auswahl hier klein.',
        'Du möchtest ein Rundum-Paket mit Flug und Transfer.',
      ],
    },
    faq: [
      { frage: 'Gibt es ein Yoga-Retreat in Portugal auf Deutsch?', antwort: 'Ja. Die Frauenwoche in Ferragudo und das Embodiment-Retreat im Monte Velho werden auf Deutsch geleitet. Die Yogawoche von Meka Retreats und die Schweige-Retreats sind auf Englisch.' },
      { frage: 'Was ist im Preis enthalten, und was nicht?', antwort: 'Unterkunft und Programm sind dabei, Flug und Transfer nicht. Beim Essen gibt es Unterschiede: In Ferragudo ist das Frühstück enthalten, im Monte Velho und bei den Schweige-Retreats sind es die Mahlzeiten, bei Meka Retreats ebenfalls, bis auf ein Abendessen auswärts.' },
      { frage: 'Sind die Retreats für Anfänger geeignet?', antwort: 'Die Yogawoche von Meka Retreats ist auch ohne Yogaerfahrung offen. Für die Schweige-Retreats brauchst du keine Vorerfahrung, das Schweigen über mehrere Tage solltest du aber wirklich wollen. Bei der Frauenwoche und beim Embodiment-Retreat fragst du im Zweifel vorher nach.' },
      { frage: 'Kann ich ein Einzelzimmer bekommen?', antwort: 'In Ferragudo hast du ein eigenes Schlafzimmer ohne Aufpreis, Bäder und Küche teilst du. Bei Meka Retreats und im Monte Velho gibt es Einzelzimmer oder Einzelbelegung gegen Aufpreis. Bei den Schweige-Retreats schläfst du in Zimmern für zwei oder mehr Personen.' },
      { frage: 'Wie komme ich zu den Retreats?', antwort: 'Du reist selbst an. Faro liegt gut eine Autostunde vom Karuna Retreat Center entfernt, Lissabon gut eine Autostunde vom Retiro do Bosque. Transfers sind in den Preisen nicht enthalten.' },
    ],
    bild: 'partner/johanna-hector-algarve-embodiment-3-648956ec1e53', bildAlt: 'Menschen sitzen und stehen im Abendlicht unter einem großen Baum', bildCap: 'Im Naturpark an der Algarve · echtes Foto des Veranstalters',
    ohneTerminliste: true,
    filter: { art: 'Yoga-Retreat', ziel: 'Portugal' },
    preisFrage: 'Was kostet ein Yoga-Retreat in Portugal?',
    ratgeber: ['erstes-retreat', 'schweigeretreat-wochenende', 'allein-ins-retreat', 'retreat-kosten'],
  },
  {
    slug: 'yoga-retreat-italien',
    titel: 'Yoga-Retreat Italien 2027: Südtirol, Gardasee, Sardinien',
    h1: 'Yoga-Retreats in Italien',
    description: 'Yoga-Retreat in Italien 2027: Südtirol, Gardasee, Ligurien, Sardinien oder Sizilien. Mit Terminen, Preisen, Sprache und Angaben zum Weg ans Meer.',
    intro: [
      'Italien heißt hier sehr Verschiedenes: ein Gasthof oder Hotel in Südtirol, ein früheres Kloster am Gardasee, Appartements in Ligurien, eine Villa auf Sardinien oder ein Landhaus auf Sizilien.',
      'Die meisten dieser Retreats fragst du erst an. Ob eine Reise auch online buchbar ist, siehst du bei der Reise selbst. Dort stehen auch die genauen Termine.',
    ],
    abschnitte: [
      {
        h2: 'Berge, See oder Insel?',
        html: `<ul class="fact-row">
<li><strong>Südtirol</strong><span>Der Saalerwirt bei St. Lorenzen hat Naturspa, Sauna und Pool, das Essen ist Halbpension. Im Februar mit freiwilligen Skitagen, {ab:yoga-winter-saalerwirt-suedtirol}. Im Juli und Herbst mit einer langen Wanderung, {ab:yoga-wandern-saalerwirt-suedtirol}. Oberhalb von Brixen übst du im Oktober im Hotel Fischer, {ab:yoga-retreat-brixen-suedtirol} ohne Unterkunft und Verpflegung.</span></li>
<li><strong>Gardasee</strong><span>Vier Tage in einem historischen Klosterhotel in Arco mit Außenpool und Spa, dazu zwei Ausflüge. Termine im April, Juni und September, Frühstück inklusive, {ab:yoga-kloster-arco-gardasee}.</span></li>
<li><strong>Ligurien</strong><span>Eine Herbstwoche im Agriturismo bei Andora: morgens Yoga, danach Wandern, Baden oder freie Zeit. Frühstück ist dabei, abends zahlst du im Restaurant selbst, {ab:ananda-reisen-ligurien-yoga-natur}.</span></li>
<li><strong>Sardinien</strong><span>Kleine Villa zwischen Cagliari und Villasimius, höchstens 10 Personen, vegetarischer Brunch und einige Abendessen. Fünf Tage {ab:surya-sardinia-mini-retreat}, sieben Tage {ab:surya-sardinia-summer-retreat}. Yoga und Unterkunft werden getrennt gebucht, der Preis hier rechnet beides zusammen.</span></li>
<li><strong>Sizilien</strong><span>Acht Tage in einem Landhaus mit Pool bei Syrakus, im Mai. Zwei vegetarische Mahlzeiten am Tag, Ausflüge kosten extra, {ab:yoga-meditation-sizilien-syrakus}.</span></li>
</ul>`,
      },
      {
        h2: 'Wie nah ist das Meer?',
        html: `<p>Auf <strong>Sizilien</strong> fährst du vom Landhaus etwa 15 Minuten mit dem Auto zum Ionischen Meer. Auf <strong>Sardinien</strong> siehst du das Meer von der Dachterrasse, für die Strände empfehlen die Gastgeber einen Mietwagen oder Roller. In <strong>Ligurien</strong> gehört Baden zu den Möglichkeiten am Tag. Wie weit es vom Haus ans Wasser ist, fragst du am besten beim Veranstalter nach.</p>
<p>Südtirol und der Gardasee sind die Wahl für Berge oder See, nicht fürs Meer.</p>`,
      },
      {
        h2: 'September oder Oktober in Italien',
        html: `<p>Für den <strong>September</strong> stehen Termine am Gardasee und auf Sardinien an. Ende September beginnen außerdem die Woche in Ligurien und das Wanderretreat im Saalerwirt, beide reichen in den Oktober. Mitte <strong>Oktober</strong> folgt das Retreat oberhalb von Brixen.</p>
<p>Wenn du früher im Jahr fahren willst: Am Gardasee gibt es Termine im April und Juni, auf Sizilien im Mai und auf Sardinien ab Juni.</p>`,
      },
    ],
    passt: {
      ja: [
        'Du möchtest Yoga in Italien mit etwas Zweitem verbinden, etwa Wandern, Spa, Ausflügen oder Baden.',
        'Dir ist eine kleinere Gruppe lieber als ein großer Kurs.',
        'Du planst deine Anreise selbst.',
      ],
      nein: [
        'Du suchst ein Paket mit Flug. Die Anreise ist in den Preisen nicht enthalten.',
        'Du erwartest Vollpension. Welche Mahlzeiten dabei sind, ist von Haus zu Haus verschieden.',
      ],
    },
    faq: [
      { frage: 'Warum ist ein Angebot in Südtirol deutlich günstiger?', antwort: 'Beim Retreat oberhalb von Brixen gilt der Preis ohne Unterkunft und Verpflegung, er deckt das Yogaprogramm ab. Das Zimmer mit Halbpension buchst du direkt beim Hotel Fischer und zahlst es zusätzlich. Vergleiche deshalb die Gesamtkosten.' },
      { frage: 'In welcher Sprache werden die Retreats geleitet?', antwort: 'In Südtirol, am Gardasee und in Ligurien auf Deutsch. Auf Sardinien auf Deutsch und Englisch. Die Woche bei Syrakus auf Sizilien ist auf Englisch.' },
      { frage: 'Wie komme ich hin?', antwort: 'Du reist selbst an. Nach Brixen geht es auch mit dem Zug über München. Für Sizilien ist Catania der nächste Flughafen. Auf Sardinien helfen die Gastgeber bei einem Transfer ab Cagliari, den du extra zahlst. In Ligurien ist eine Abholung am Bahnhof Alassio gegen Aufpreis möglich.' },
      { frage: 'Zahlt die Krankenkasse etwas dazu?', antwort: 'Für das Retreat am Gardasee und die beiden im Saalerwirt gibt der Veranstalter an, dass der Yogakurs als Präventionskurs zertifiziert ist. Ob deine Kasse etwas erstattet, klärst du vor der Buchung mit ihr, auch weil der Kurs im Ausland stattfindet.' },
    ],
    bild: 'partner/mayr-46-f1739679084d', bildAlt: 'Häuser und Kapelle auf einer Wiese vor bewaldeten Bergen in Südtirol', bildCap: 'Saalen in Südtirol · echtes Foto des Veranstalters',
    ohneTerminliste: true,
    filter: { art: 'Yoga-Retreat', ziel: 'Italien' },
    preisFrage: 'Was kostet ein Yoga-Retreat in Italien?',
    ratgeber: ['retreat-kosten', 'erstes-retreat', 'allein-ins-retreat', 'retreat-krankenkasse'],
  },
  {
    slug: 'yoga-retreat-spanien',
    titel: 'Yoga-Retreat Spanien 2027: Mallorca und Andalusien',
    h1: 'Yoga-Retreats in Spanien',
    description: 'Yoga-Retreat in Spanien auf Deutsch: Mallorca oder Andalusien, 2027 auch im Oktober und November. Mit Preisen, Verpflegung, Sprache und Anreise.',
    intro: [
      'Auf Mallorca übst du im Kloster, auf einer Finca oder in einem Resort mit Gärten. In Andalusien wohnst du in den Bergen von El Chorro oder in der Nähe des Strandes bei Tarifa.',
      'Viele dieser Retreats werden auf Deutsch geleitet. Was im Preis steckt, vor allem beim Essen, unterscheidet sich deutlich. Darum lohnt sich der Vergleich.',
    ],
    abschnitte: [
      {
        h2: 'Mallorca oder Andalusien?',
        html: `<ul class="fact-row">
<li><strong>Kloster Sant Salvador, Mallorca</strong><span>Schlichte Klosterzimmer auf dem Berg bei Felanitx, sanftes Yoga und Meditation. Höchstens 10 Personen, vegetarische Vollpension, {ab:yin-yoga-kloster-sant-salvador-mallorca}.</span></li>
<li><strong>Finca bei Cala Ratjada, Mallorca</strong><span>Aerial Yoga im Tuch, die Gruppe hat die Finca mit Pool für sich. Im Juni mit Handpan {ab:aerial-yoga-handpan-mallorca}, im Oktober {ab:aerial-yoga-finca-mallorca}. Ein Teil des Preises ist eine Essenspauschale, die du vor Ort zahlst.</span></li>
<li><strong>Cal Reiet, Mallorca</strong><span>Jivamukti Yoga mit stillem Vormittag, höchstens 16 Personen, vegetarisch-vegane Vollpension, {ab:jivamukti-yoga-retreat-mallorca}. Abgerechnet wird in Schweizer Franken, der Eurobetrag kann schwanken.</span></li>
<li><strong>El Chorro, Andalusien</strong><span>Sechs Tage mit Yoga, Yoga Nidra und Vorträgen zu Ayurveda. Ayurvedischer Brunch und veganes Abendessen, {ab:raphael-mousa-tiefe-regeneration}.</span></li>
<li><strong>Tarifa, Andalusien</strong><span>Yoga, Qigong und vier Wanderungen, die Unterkunft liegt 800 Meter vom Strand Valdevaqueros. Nur das Frühstück ist dabei, {ab:yogitrip-tarifa-yoga-wandern}.</span></li>
</ul>
<p>Zur Insel selbst, zu Reisezeit und Regionen, liest du mehr im Ratgeber <a href="/ratgeber/yogareise-mallorca/">Yogareise nach Mallorca</a>.</p>`,
      },
      {
        h2: 'Termine: Frühling, Oktober oder November?',
        html: `<p>Im Frühling und Frühsommer gibt es Termine auf Mallorca, im Mai auch in El Chorro.</p>
<p>Im <strong>Oktober</strong> kannst du zwischen der Finca und dem Kloster wählen. Ende Oktober beginnt außerdem das Jivamukti-Retreat, das bis Anfang November geht. Mitte <strong>November</strong> startet die Woche in Tarifa, dort gibt es auch einen Termin über den Jahreswechsel.</p>`,
      },
      {
        h2: 'Wie kommst du hin?',
        html: `<p>Flug und Transfer planst und zahlst du in der Regel selbst. Nach Cal Reiet fährst du vom Flughafen Palma etwa 45 Minuten mit Mietauto oder Taxi. El Chorro ist rund 45 Minuten von Málaga entfernt und auch mit dem Zug erreichbar. Nach Tarifa reist du über Málaga an, einen Sammeltransfer gibt es auf Anfrage. Für die übrigen Häuser fragst du den Veranstalter nach dem besten Weg.</p>`,
      },
    ],
    passt: {
      ja: [
        'Du suchst ein Yoga-Retreat in Spanien, bei dem du Deutsch sprechen kannst.',
        'Du möchtest im Frühling oder Herbst für einige Tage in den Süden.',
        'Neben den Yogastunden willst du freie Zeit am Pool, zu Fuß oder am Meer.',
      ],
      nein: [
        'Du möchtest online buchen. Diese Retreats fragst du derzeit erst an.',
        'Du willst sicher direkt am Wasser wohnen. Eine Lage direkt am Strand wird bei diesen Häusern nicht genannt.',
      ],
    },
    faq: [
      { frage: 'Gibt es Yoga-Retreats in Spanien auf Deutsch?', antwort: 'Ja. Das Kloster Sant Salvador, die beiden Aerial-Retreats bei Cala Ratjada, die Tage in El Chorro und die Woche in Tarifa sind auf Deutsch. Beim Jivamukti-Retreat sind die Yogaklassen auf Englisch, mit einigen Erklärungen auf Deutsch. Zwischen den Klassen wird Deutsch gesprochen.' },
      { frage: 'Ist das Essen im Preis enthalten?', antwort: 'Das ist verschieden. Vollpension gibt es im Kloster und in Cal Reiet. Auf der Finca ist das Essen als Pauschale eingerechnet, die du vor Ort zahlst. In El Chorro gibt es Brunch und Abendessen, in Tarifa nur Frühstück.' },
      { frage: 'Brauche ich Erfahrung mit Yoga?', antwort: 'Im Kloster und beim Aerial Yoga sind Anfänger angesprochen. Für das Jivamukti-Retreat wird etwas Erfahrung empfohlen. Zu El Chorro und Tarifa fragst du im Zweifel nach. Bei gesundheitlichen Einschränkungen kläre Aerial Yoga vorher mit dem Veranstalter.' },
      { frage: 'Was kommt zum Preis noch dazu?', antwort: 'In der Regel Flug und Transfer. Bei den Retreats im Kloster und auf der Finca kommt außerdem die Kurtaxe dazu, den Betrag nennt dir der Veranstalter.' },
    ],
    bild: 'partner/mayr-24-53f708bb94de', bildAlt: 'Vier Menschen üben Yoga auf der Terrasse des Klosters Sant Salvador', bildCap: 'Kloster Sant Salvador auf Mallorca · echtes Foto des Veranstalters',
    ohneTerminliste: true,
    filter: { art: 'Yoga-Retreat', ziel: 'Spanien' },
    preisFrage: 'Was kostet ein Yoga-Retreat in Spanien?',
    ratgeber: ['yogareise-mallorca', 'erstes-retreat', 'allein-ins-retreat', 'retreat-kosten'],
  },
  {
    slug: 'yoga-am-meer',
    titel: 'Yoga am Meer: Retreats in Kroatien, Portugal und mehr',
    h1: 'Yoga am Meer',
    description: 'Yoga am Meer in Europa: Retreats in Kroatien, Griechenland, Portugal oder an der Ostsee. Du siehst, wie nah der Strand ist, mit Terminen und Preisen.',
    intro: [
      'Am Meer kann vieles bedeuten: ein Haus direkt in der Bucht, ein Strand ein paar Gehminuten entfernt oder eine Villa mit Meerblick, von der du zum Baden fährst.',
      'Deshalb steht hier zu jedem Ort, was über den Weg zum Wasser bekannt ist. Alle Ziele liegen in Europa, von der Ostsee bis zur Algarve.',
    ],
    abschnitte: [
      {
        h2: 'Kroatien, Ostsee, Ägäis oder Atlantik?',
        html: `<ul class="fact-row">
<li><strong>Kroatien</strong><span>Auf Hvar ein Yogahaus in einer Bucht, höchstens 6 Personen, im August, {ab:yoga-retreat-hvar-kroatien}. In Makarska eine Pension in kleiner Gruppe, im Mai, {ab:annettes-yoga-makarska}.</span></li>
<li><strong>Ostsee</strong><span>Basenfasten mit Yoga in Göhren auf Rügen, im März und im Herbst. Seminar {ab:basenfasten-ruegen-yoga-ostsee} ohne Unterkunft, das Zimmer mit basischer Verpflegung buchst du beim Hotel.</span></li>
<li><strong>Griechenland</strong><span>Eine Septemberwoche auf der kleinen Insel Iraklia, {ab:yoga-retreat-iraklia-kykladen} ohne Unterkunft und Brunch.</span></li>
<li><strong>Sardinien und Tarifa</strong><span>Sardinische Villa mit Meerblick von der Dachterrasse, Termine von Juni bis September, {ab:surya-sardinia-mini-retreat,surya-sardinia-summer-retreat}. In Tarifa Yoga und Wandern im November und zum Jahreswechsel, {ab:yogitrip-tarifa-yoga-wandern}.</span></li>
<li><strong>Portugal</strong><span>An der Algarve eine Frauenwoche in Ferragudo {ab:frauenwoche-ferragudo-algarve}, eine englischsprachige Yogawoche bei Vila do Bispo {ab:meka-retreats-algarve-yogawoche} und fünf Nächte Yoga und Embodiment im Monte Velho {ab:johanna-hector-algarve-embodiment}.</span></li>
</ul>`,
      },
      {
        h2: 'Wie weit ist es wirklich zum Wasser?',
        html: `<ul>
<li><strong>Direkt am Meer:</strong> das Yogahaus auf Hvar. Geübt wird auf einer Terrasse mit Blick aufs Wasser.</li>
<li><strong>Zu Fuß:</strong> in Makarska von der Pension aus, auf Rügen in wenigen Gehminuten, auf Iraklia in rund 10 Minuten zum nächsten Strand. In Tarifa sind es 800 Meter.</li>
<li><strong>Nah am Strand, ohne Meterangabe:</strong> die Hotelanlage in Ferragudo und die Villa bei Vila do Bispo.</li>
<li><strong>Besser mit Fahrzeug:</strong> auf Sardinien empfehlen die Gastgeber Mietwagen oder Roller für die Strände.</li>
<li><strong>Vorher nachfragen:</strong> Das Monte Velho liegt auf einem Hügel mit Blick auf den Atlantik. Wie du von dort zum Strand kommst, sagt dir die Veranstalterin.</li>
</ul>`,
      },
      {
        h2: 'Auf Deutsch oder auf Englisch?',
        html: `<p>Die Yogawoche von Meka Retreats bei Vila do Bispo läuft auf Englisch. Auf Sardinien wird auf Deutsch und Englisch geleitet, auf Hvar auf Deutsch und auf Wunsch auch auf Englisch. Die anderen Reisen auf dieser Seite sind deutschsprachig.</p>`,
      },
    ],
    passt: {
      ja: [
        'Du möchtest zwischen den Yogaeinheiten ans Wasser gehen oder aufs Meer schauen.',
        'Du bist bereit, den Ort danach auszusuchen, wie du zum Strand kommst.',
        'Du reist gern selbst an.',
      ],
      nein: [
        'Du willst bei jeder Reise direkt vor der Tür baden. Das trifft nur auf wenige zu.',
        'Du suchst ein Komplettpaket mit Flug. Flüge sind nicht enthalten, und auch die Mahlzeiten oft nur teilweise.',
      ],
    },
    faq: [
      { frage: 'Bei welchen Preisen fehlt die Unterkunft?', antwort: 'Auf Rügen und auf Iraklia. Dort zahlst du mit dem angezeigten Preis das Seminar oder das Yogaprogramm. Das Zimmer buchst und bezahlst du zusätzlich direkt beim Hotel oder bei der Unterkunft.' },
      { frage: 'Gibt es Yoga am Meer in Deutschland?', antwort: 'Ja, auf dieser Seite das Basenfasten mit Yoga und Pilates in Göhren auf Rügen. Die Küche dort ist basisch, alle Programmpunkte sind freiwillig.' },
      { frage: 'Kann ich auch im Herbst oder Winter ans Meer?', antwort: 'Ja. Im Herbst gibt es Termine auf Sardinien, Iraklia und Rügen, in Ferragudo und in Tarifa, zum Jahreswechsel ebenfalls in Tarifa. Zum Wetter und zum Baden fragst du am besten den Veranstalter.' },
      { frage: 'Sind die Retreats für Anfänger geeignet?', antwort: 'Hvar, Iraklia und die Woche von Meka Retreats sind für alle Stufen offen, und für das Basenfasten auf Rügen brauchst du keine Vorkenntnisse. Auf Sardinien ist etwas Vorerfahrung von Vorteil, das Mindestalter ist 16 Jahre. Bei den übrigen Reisen fragst du im Zweifel nach.' },
      { frage: 'Kann ich online buchen?', antwort: 'Nur bei einem Teil der Reisen. Die anderen fragst du unverbindlich an. Was bei einer Reise möglich ist, steht auf ihrer Seite.' },
    ],
    bild: 'partner/bella-spiaggia-strand-meditation', bildAlt: 'Gruppe meditiert im Abendlicht auf einem Kiesstrand', bildCap: 'Meditation am Strand auf Hvar · echtes Foto der Veranstalterin',
    ohneTerminliste: true,
    filter: { slugs: ['yoga-retreat-hvar-kroatien', 'annettes-yoga-makarska', 'yoga-retreat-iraklia-kykladen', 'surya-sardinia-mini-retreat', 'surya-sardinia-summer-retreat', 'yogitrip-tarifa-yoga-wandern', 'meka-retreats-algarve-yogawoche', 'johanna-hector-algarve-embodiment', 'frauenwoche-ferragudo-algarve', 'basenfasten-ruegen-yoga-ostsee'] },
    preisFrage: 'Was kostet ein Yoga-Retreat am Meer?',
    ratgeber: ['erstes-retreat', 'allein-ins-retreat', 'retreat-kosten', 'serioeses-retreat-erkennen'],
  },
];
