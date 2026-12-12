// English theme pages (Stephan 12.12.2026) – translation of src/data/themen.ts.
// slug = English slug (THEMEN_SLUGS in src/i18n), de = German slug. Which trips appear is decided by the German
// theme's filter on the German trip data (same slug), so filters never depend on translated words.
// ratgeber: German guide slugs – the page maps them to English guides via RATGEBER_SLUGS.
import { icon } from '../../lib/icons';
import { THEMEN_SLUGS } from '../../i18n';
import type { Thema } from '../themen';

export type ThemaEn = Omit<Thema, 'filter'> & { de: string };

const en = (de: string) => THEMEN_SLUGS[de];

export const themen: ThemaEn[] = [
  {
    de: 'pilgerreisen',
    slug: en('pilgerreisen'),
    titel: 'Guided pilgrimages',
    h1: 'Pilgrimages',
    description: 'Guided spiritual pilgrimages: fixed dates, clear prices, the language of guidance stated for every trip, enquire directly with the organiser without obligation.',
    intro: [
      'A pilgrimage is more than sightseeing: you visit places that people have revered as sacred for centuries, and you take time for what they stir in you. Here you will find guided pilgrimages with fixed dates and clearly described inclusions. Every trip states which language it is led in.',
      'You enquire directly with the organiser, free of charge and without obligation. The organiser is your contractual partner; we only put you in touch.',
    ],
    bild: '13-temples26038', bildAlt: 'Colourful temple tower (gopuram) in South India against a blue sky', bildCap: 'Temple tower in Tamil Nadu · real photo from one of our trips', bildPos: 'center 30%',
    ratgeber: ['pilgerreise-indien', 'fuenf-elemente-tempel-suedindien', 'navagraha-tempel-kumbakonam', 'tiruvannamalai-arunachala', 'palmblattbibliothek-indien-besuchen', 'serioeses-retreat-erkennen'],
  },
  {
    de: 'indien',
    slug: en('indien'),
    titel: 'Spiritual journeys to India',
    h1: 'Spiritual journeys to India',
    description: 'Spiritual journeys and pilgrimages to India: temples in South India, Ayurveda in Kerala, fixed dates, enquire without obligation.',
    intro: [
      'For many people, India is the land of spiritual longing – and at the same time overwhelmingly loud, crowded and different. A guided trip takes care of the organisation and the language for you, so that you can open yourself to the places.',
      'Here you will find guided trips to India, mainly to the great temples of South India, and an Ayurveda retreat in Kerala. Every trip states which language it is led in. You enquire directly with the organiser, free of charge and without obligation.',
    ],
    bild: '06-temples26003', bildAlt: 'Stone lion pillars at an old temple in Tamil Nadu', bildCap: 'Old stone temple in Tamil Nadu · real photo from one of our trips',
    abschnitte: [
      {
        h2: 'Pilgrimage or Ayurveda cure?',
        html: `<ul class="media-cards zwei">
<li><a href="/en/pilgrimage-south-india/"><img src="/img/02-temples26008.jpg" alt="Temple towers in Tamil Nadu" loading="lazy" width="800" height="450" /><p class="mc-eye">Tamil Nadu</p><h3>Pilgrimage to South India</h3><p>For temples, rituals and silence.</p></a></li>
<li><a href="/en/ayurveda-cure-india/"><img src="/img/ayurveda-pavillon.jpg" alt="Treatment pavilion in an Ayurveda centre in Kerala" loading="lazy" width="800" height="450" /><p class="mc-eye">Kerala</p><h3>Ayurveda cure in India</h3><p>For two weeks of Panchakarma.</p></a></li>
</ul>`,
      },
    ],
    ratgeber: ['pilgerreise-indien', 'ayurveda-kur-kerala', 'palmblattbibliothek-indien-besuchen', 'fuenf-elemente-tempel-suedindien', 'navagraha-tempel-kumbakonam', 'tiruvannamalai-arunachala'],
  },
  {
    de: 'pilgerreise-suedindien',
    slug: en('pilgerreise-suedindien'),
    titel: 'Pilgrimage to South India: guided temple journeys',
    h1: 'Pilgrimage to South India',
    description: 'Guided pilgrimage to South India: the element temples, the Navagraha temples, Arunachala and Chidambaram in Tamil Nadu. Fixed dates, small groups.',
    intro: [
      'Many pilgrimages to South India lead to Tamil Nadu. Many important Shiva and Vishnu temples lie close together here: centuries-old places that are still fully alive today. For many people, December to February is the most pleasant time to travel.',
      'Here you will find guided pilgrimages to South India with fixed dates, small groups and clear prices. Every trip states which language it is led in. You enquire directly with the organiser, free of charge and without obligation.',
    ],
    abschnitte: [
      {
        h2: 'The most important pilgrimage sites in Tamil Nadu',
        html: `<ul class="media-cards">
<li><a href="/en/guides/five-elements-temples-south-india/"><img src="/img/02-temples26008.jpg" alt="Temple towers in Tamil Nadu" loading="lazy" width="800" height="450" /><p class="mc-eye">Pancha Bhoota Sthalam</p><h3>The five element temples</h3><p>Shiva temples for earth, water, fire, air and space. Four are in Tamil Nadu, one in Andhra Pradesh.</p></a></li>
<li><a href="/en/guides/navagraha-temples-kumbakonam/"><img src="/img/05-temples26030.jpg" alt="Temple complex in Tamil Nadu" loading="lazy" width="800" height="450" /><p class="mc-eye">Around Kumbakonam</p><h3>The nine Navagraha temples</h3><p>Each dedicated to one of the nine “planets”. You don’t have to believe in astrology to experience them as living places of prayer.</p></a></li>
<li><a href="/en/guides/tiruvannamalai-arunachala/"><img src="/img/frei/arunachala-see.jpg" alt="Mount Arunachala above a still lake" loading="lazy" width="800" height="450" /><p class="mc-eye">Arunachala</p><h3>Tiruvannamalai</h3><p>The ashram of Ramana Maharshi and Girivalam, the walk of about 14 kilometres around the mountain.</p></a></li>
<li><a href="/en/guides/visiting-palm-leaf-library-india/"><img src="/img/chidambaram-nadi-bibliothek.jpg" alt="Entrance of a Nadi palm-leaf library" loading="lazy" width="800" height="600" /><p class="mc-eye">Space temple</p><h3>Chidambaram</h3><p>About 27 kilometres away lies Vaitheeswarankoil, the best-known place for palm-leaf libraries.</p></a></li>
</ul>
<p class="small muted">Photo Arunachala: Arunachala Photos / Unsplash · all others: real photos from our trips</p>`,
      },
      {
        h2: 'Before the trip: visa, travel season, temple rules',
        html: `<ul class="fact-row">
<li><span class="fact-ic">${icon('pass')}</span><strong>Visa required</strong><span>Usually an e-Tourist Visa, only via indianvisaonline.gov.in</span></li>
<li><span class="fact-ic">${icon('sonne')}</span><strong>December–February</strong><span>for many the most pleasant time to travel</span></li>
<li><span class="fact-ic">${icon('schuhe')}</span><strong>Shoes off</strong><span>shoulders and knees covered</span></li>
<li><span class="fact-ic">${icon('handy')}</span><strong>No mobile phones</strong><span>in large temples since September 2026</span></li>
</ul>
<p>As a German citizen you need a visa for India. For a pilgrimage, the e-Tourist Visa is usually enough. You apply for it online in advance, and only via the official website indianvisaonline.gov.in. From October to December the north-east monsoon brings rain; from April to June it is very hot.</p>
<p>In the temples, shoes stay outside, and shoulders and knees are covered. Since September 2026, mobile phones are no longer allowed in the large temples of Tamil Nadu, and some temples require non-Hindus to sign a written declaration. Everything else is in the guide <a href="/en/guides/pilgrimage-india/">Pilgrimage to India</a>.</p>`,
      },
    ],
    passt: {
      ja: [
        'You want to do more than look at the great temples of South India – you want to take part in rituals and spend time in silence.',
        'You prefer to travel in a small, guided group rather than sorting out drivers, accommodation and temple rules yourself.',
        'You can cope with heat and long car journeys. Stretches of three hours or more are normal on Indian roads.',
        'You are open to a religion that is foreign to you, without having to be a Hindu yourself.',
      ],
      nein: [
        'You are looking for a beach holiday or a spa hotel. A temple journey is crowded and loud, and some days start early.',
        'You want to plan every day freely. Guided trips have a fixed programme.',
        'Walking barefoot over hot stone floors is a problem for you. In the temples you take your shoes off.',
      ],
    },
    faq: [
      { frage: 'When is the best time for a pilgrimage to South India?', antwort: 'For many people, December to February is the most pleasant. From October to December the north-east monsoon brings rain; from April to June it is very hot.' },
      { frage: 'Do I need a visa for South India?', antwort: 'Yes. As a German citizen you need a visa for India; for a pilgrimage the e-Tourist Visa is usually enough. You apply for it online in advance, only via the official website indianvisaonline.gov.in, no later than four days before entry.' },
      { frage: 'Is Tamil Nadu safe?', antwort: 'The German Federal Foreign Office (Auswärtiges Amt) has no partial travel warning for Tamil Nadu. Its partial travel warning covers Jammu and Kashmir, Manipur and the area directly bordering Pakistan. Still, read the current advice shortly before you leave; the Federal Foreign Office’s general safety advice, for example on road traffic, applies there too.' },
      { frage: 'Can I enter the temples as a non-Hindu?', antwort: 'Most temples, yes – usually at least the outer area. In Tamil Nadu, temple administrations can ask non-Hindus for a written declaration that they approach the deity with reverence and respect the customs of the temple. Without a declaration, the way usually ends at the flagpost (kodimaram). According to a court ruling from October 2026, anyone who wears visible signs of another religion and does not declare reverence may not even enter the temple grounds. As a rule, only the priests enter the innermost sanctum anyway. Never photograph images of the deities without explicit permission.' },
      { frage: 'How many days do I need for the five element temples?', antwort: 'At least five to six days; seven to eight days are more comfortable, for example from Chennai to Trichy.' },
    ],
    bild: '15-temples26004', bildAlt: 'Old stone temple with a Nandi figure in Tamil Nadu', bildCap: 'Stone temple in Tamil Nadu · real photo from one of our trips', bildPos: 'center 40%',
    band: { bild: '12-homa007', alt: 'A priest lights a fire ritual (homa) in a temple courtyard', cap: 'Fire ritual (homa) on one of our trips · real photo' },
    stichwort: 'pilgrimage to South India',
    ratgeber: ['pilgerreise-indien', 'fuenf-elemente-tempel-suedindien', 'navagraha-tempel-kumbakonam', 'tiruvannamalai-arunachala', 'palmblattbibliothek-indien-besuchen', 'serioeses-retreat-erkennen'],
  },
  {
    de: 'ayurveda-kur-indien',
    slug: en('ayurveda-kur-indien'),
    titel: 'Ayurveda cure in India: Panchakarma in Kerala',
    h1: 'Ayurveda cure in India',
    description: 'Ayurveda cure in India: what happens during Panchakarma, how long it takes, what it costs and what a guided cure in a small group looks like.',
    intro: [
      'If you are looking for an Ayurveda cure in India, you often end up in Kerala. The state on the south-west coast calls itself the “Home of Ayurveda”, and its tourism authority awards its own classifications to Ayurveda centres. At the heart of a classic cure is Panchakarma: preparation with oil and heat, cleansing procedures and aftercare with a slowly built-up diet.',
      'Here you will find a guided Ayurveda cure in India with fixed dates and a clear price; more offers will follow. Ayurveda is no substitute for medical treatment. Whether a cure is right for you is something to discuss beforehand with your doctor and, on site, with the Ayurvedic doctor.',
    ],
    abschnitte: [
      {
        h2: 'How Panchakarma works',
        html: `<ol class="photo-steps">
<li><img src="/img/ayurveda-pavillon.jpg" alt="Open treatment pavilion in an Ayurveda centre" loading="lazy" width="800" height="450" /><span class="ps-num"></span><h3>Preparation</h3><p>Oil treatments and heat prepare the body.</p></li>
<li><img src="/img/ayurveda-innenhof.jpg" alt="Quiet inner courtyard of an Ayurveda centre" loading="lazy" width="800" height="450" /><span class="ps-num"></span><h3>Cleansing</h3><p>The Ayurvedic doctor chooses the cleansing procedures for you.</p></li>
<li><img src="/img/ayurveda-garten.jpg" alt="Garden of an Ayurveda centre in Kerala" loading="lazy" width="800" height="450" /><span class="ps-num"></span><h3>Aftercare</h3><p>A slowly built-up diet over three to seven days.</p></li>
</ol>
<p class="small muted">Photos: the Ayurveda centre by the lake where the retreat on this page takes place · real photos</p>`,
      },
      {
        h2: 'How long does an Ayurveda cure take, and what does it cost?',
        html: `<ul class="fact-row">
<li><p class="fact-num">14+</p><strong>days to plan for</strong><span>for preparation, cleansing and aftercare</span></li>
<li><p class="fact-num">from €1,755</p><strong>without flights</strong><span>examples with starting prices up to €7,490 per person, as of 12/2026</span></li>
<li><p class="fact-num">usually €0</p><strong>from health insurance</strong><span>German health insurers usually don’t pay for Panchakarma</span></li>
</ul>
<p>Plan for at least 14 days. Shorter stays leave hardly any room for preparation, cleansing and aftercare. Without flights, the examples in our guide have starting prices from around €1,755 to €7,490 per person, as of December 2026. Flights, visa and insurance come on top. Health insurance usually does not pay for a Panchakarma cure (this applies to people insured in Germany).</p>`,
      },
      {
        h2: 'How to recognise a good Ayurveda centre',
        html: `<div class="split rev">
<figure><img src="/img/frei/kerala-hausboot.jpg" alt="Houseboat on a calm canal between coconut palms in Kerala" loading="lazy" width="800" height="533" /><figcaption>Backwaters in Kerala · Photo: Abhishek Prasad / Unsplash</figcaption></figure>
<div><p>Look for registered doctors, a valid classification from Kerala Tourism and honest answers to your questions.</p><p>What a day of the cure looks like, which season is suitable and what participants also report about the unpleasant parts – you can read all that in the guide <a href="/en/guides/ayurveda-cure-kerala/">Ayurveda cure in Kerala</a>.</p></div>
</div>`,
      },
    ],
    passt: {
      ja: [
        'You can take two weeks or more and want to find some calm during that time.',
        'You are willing to stick to a fixed daily routine, simple food and the advice of the Ayurvedic doctor.',
        'You don’t want to travel alone to an unfamiliar cure centre, but in a small group.',
      ],
      nein: [
        'You are mainly looking for excursions and variety. During the cure, some centres deliberately do not plan any excursions.',
        'You are pregnant or acutely ill. In that case, for example, the Ayurveda retreat by the lake on this page is not recommended. In any case, talk to your doctor beforehand.',
        'You expect a cure to heal an illness. Ayurveda is no substitute for medical treatment.',
      ],
    },
    faq: [
      { frage: 'How long should an Ayurveda cure in India last?', antwort: 'At least 14 days. Some programmes are only available from 21 nights. The aftercare with a built-up diet alone takes three to seven days after a cleansing procedure.' },
      { frage: 'When is the best time for an Ayurveda cure in Kerala?', antwort: 'For travellers, the time from December onwards is usually more pleasant because the rain then eases off considerably. According to Ayurvedic tradition, however, the monsoon – especially July and August – is considered the ideal time for a cure.' },
      { frage: 'What happens during a Panchakarma cure?', antwort: 'First, oil treatments and sweating treatments prepare the body. Then come the cleansing procedures the doctor chooses for you, followed by aftercare with a slowly built-up diet.' },
      { frage: 'Does health insurance pay for an Ayurveda cure in India?', antwort: 'Usually not (this applies to people insured in Germany). At Techniker Krankenkasse, for example, Panchakarma cures are not among the covered services. If in doubt, ask your own insurer.' },
      { frage: 'Which visa do I need for an Ayurveda cure?', antwort: 'India’s official e-Visa portal lists an e-Medical Visa for Ayush purposes, for which you need a letter from the clinic. Before applying, check with the centre which type of visa suits your stay.' },
    ],
    bild: 'ayurveda-sitzplatz-am-see', bildAlt: 'Stone benches under trees on the shore of a lake', bildCap: 'The seating area by the lake at the Ayurveda centre of this trip · real photo',
    stichwort: 'Ayurveda cure in India',
    ratgeber: ['ayurveda-kur-kerala', 'pilgerreise-indien', 'serioeses-retreat-erkennen', 'retreat-kosten'],
  },
];
