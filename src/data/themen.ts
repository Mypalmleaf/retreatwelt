import { icon } from '../lib/icons';
// Themenseiten: sammeln passende Reisen + Ratgeber zu einem Suchbegriff.
// Nur Themen anlegen, zu denen es echte Angebote gibt (leere Kategorieseiten schaden bei Google).
export type Thema = {
  slug: string; titel: string; h1: string; description: string;
  intro: string[]; filter: { art?: string; ziel?: string; region?: string; slugs?: string[]; zeitraeume?: { von: string; bis: string }[] }; ratgeber: string[];
  // slugs: genau diese Reisen. zeitraeume: nur Reisen mit einem Termin, der ein Zeitfenster berührt (Anlass-Seiten wie Silvester, Ostern).
  preisFrage?: string; // ersetzt „Was kostet eine begleitete {stichwort} …“, wenn der Artikel nicht passt
  // Optional: Abschnitte (HTML erlaubt, nur eigene Texte), „Ist das was für dich?“ und FAQ (→ FAQPage).
  abschnitte?: { h2: string; html: string }[];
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
<li><strong>Christliche Kontemplation</strong><span>Haus Gries im Frankenwald: 9 bis 12 Tage nach dem Grieser Weg, mit täglichem Begleitgespräch, 15 Termine 2027.</span></li>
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
];
