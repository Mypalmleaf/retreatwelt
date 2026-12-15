// Inhalte für /llms.txt und /llms-full.txt: eine klare, sachliche Beschreibung für KI-Assistenten.
import { site, veranstalterFuer } from '../data/site';
import { reisen, euro, datum, preisAb, imZimmer, type Reise } from '../data/reisen';
import { themen } from '../data/themen';
import { durationText } from './duration';

const B = 'https://retreatwelt.de';
export const ratgeber = () =>
  Object.entries(import.meta.glob('../pages/ratgeber/*.md', { eager: true }) as Record<string, any>)
    .map(([f, m]) => ({ slug: f.split('/').pop()!.replace('.md', ''), fm: m.frontmatter, roh: m.rawContent?.() ?? '' }))
    .sort((a, b) => (a.fm.reihenfolge ?? 99) - (b.fm.reihenfolge ?? 99));

export const kopf = () => `# ${site.name}

> ${site.name} (${site.domain}) ist ein deutschsprachiges Verzeichnis spiritueller Reisen und Retreats: Pilgerreisen, Ayurveda, Meditation und Stille, Yoga. Jede Reise steht mit festen Terminen, klaren Preisen, Leistungen und der Begleitsprache auf der Seite. Reisende fragen kostenlos und unverbindlich direkt beim Veranstalter an. ${site.name} vermittelt je nach Angebot eine Anfrage oder eine Buchung. Vertragspartner ist der jeweilige Veranstalter. Bei eigenen, als „Eigenes Angebot“ gekennzeichneten Reisen der Marke MyPalmLeaf ist bei Reisebeginn bis 31.01.2027 die ${site.veranstalterEigen.firma} (Tallinn) Veranstalter, bei späteren Terminen die ${site.veranstalterEigenNeu.firma}; hinter MyPalmLeaf und ${site.name} steht Stephan Oesterreicher.

Betreiber: ${site.betreiber.firma}, ${site.betreiber.strasse}, ${site.betreiber.ort}, ${site.betreiber.land}. Geschäftsführer: Stephan Oesterreicher. Kontakt: ${site.betreiber.email}. Stand: ${new Date().toISOString().slice(0, 10)}.
Grundsätze: keine Heilversprechen, Begleitsprache bei jeder Reise angegeben, Reihenfolge nach Reisedatum (keine gekaufte Platzierung), Anbieter zahlen ${site.provision} % Provision nur bei Buchung; für Reisende ist die Vermittlung kostenlos.`;

const reiseZeile = (r: Reise) =>
  `- [${r.titel}](${B}/reisen/${r.slug}/): ${durationText(r)}, ${r.region} (${r.ziel}), ${r.termine.some((t) => t.frueh) ? 'regulär ' : ''}ab ${euro(preisAb(r))} p. P. ${imZimmer(r)}, Termine ${r.termine.map((t) => `${datum(t.von)}–${datum(t.bis)}`).join(', ')}, Begleitsprache ${r.sprachen.join('/')}${r.gruppeMax ? `, max. ${r.gruppeMax} Personen` : ''}, Veranstalter ${r.anbieter.eigenesAngebot ? `${[...new Set(r.termine.map((t) => veranstalterFuer(t.von).firma))].join(' bzw. ')}, Angebot von ${r.anbieter.name}` : r.anbieter.name}.`;

export function kurzfassung() {
  return `${kopf()}

## Reisen
${reisen.map(reiseZeile).join('\n')}

## Themen
${themen.map((t) => `- [${t.titel}](${B}/${t.slug}/): ${t.description}`).join('\n')}
- [Alle Reisen](${B}/reisen/): Übersicht mit Filter nach Art, Ziel, Monat und Preis

## Ratgeber
${ratgeber().map((a) => `- [${a.fm.title}](${B}/ratgeber/${a.slug}/): ${a.fm.description}`).join('\n')}

## Über Retreatwelt
- [So funktioniert's](${B}/so-funktionierts/): Anfrage, Buchung beim Veranstalter, häufige Fragen
- [Wer steckt dahinter](${B}/ueber-uns/): Stephan Oesterreicher, Gründer von MyPalmLeaf
- [So arbeiten wir](${B}/so-arbeiten-wir/): Wer hinter Retreatwelt steht, wie Angebote geprüft werden, wie die Reihenfolge entsteht und wie Retreatwelt Geld verdient
- [Für Anbieter](${B}/fuer-anbieter/): Angebot eintragen, ${site.provision} % Provision, keine Grundgebühr
- [Impressum](${B}/impressum/)

## Optional
- [Ausführliche Fassung mit allen Reisedetails und Ratgebertexten](${B}/llms-full.txt)
`;
}

export function vollfassung() {
  const reiseText = reisen.map((r) => `### ${r.titel}
URL: ${B}/reisen/${r.slug}/
${reiseZeile(r).slice(2)}
${r.kurz}
${r.beschreibung.join('\n\n')}
${r.hinweis ? `\nHinweis: ${r.hinweis}\n` : ''}
Reiseverlauf:
${r.verlauf.map((t) => `- ${t.tag} – ${t.titel}: ${t.text}`).join('\n')}

Inklusive: ${r.inklusive.join('; ')}.
Nicht inklusive: ${r.exklusive.join('; ')}.
Preise: ${r.termine.map((t) => `${datum(t.von)}–${datum(t.bis)}: ${t.frueh ? 'regulär ' : ''}${euro(t.preisDZ)} p. P. ${imZimmer(r)}${r.nurPaare ? ' bei Buchung zu zweit' : ''}${t.preisEZ ? `, ${euro(t.preisEZ)} im Einzelzimmer` : ''}${t.frueh ? `, Frühbucherpreis bis ${datum(t.frueh.bis)} ${euro(t.frueh.preisDZ)} p. P. ${imZimmer(r)}${t.frueh.preisEZ ? `, ${euro(t.frueh.preisEZ)} im Einzelzimmer` : ''}` : ''}`).join('; ')}.
Bedingungen: ${r.bedingungen.join(' ')}
Über den Anbieter: ${r.anbieter.ueber}`).join('\n\n');
  const ratgeberText = ratgeber().map((a) => `### ${a.fm.title}
URL: ${B}/ratgeber/${a.slug}/ · Autor: ${a.fm.autor || 'Stephan Oesterreicher'} · Stand: ${a.fm.geaendert || a.fm.datum}

${a.roh.trim()}
${a.fm.quellen?.length ? `\nQuellen:\n${a.fm.quellen.map((q: string) => `- ${q}`).join('\n')}` : ''}`).join('\n\n');
  return `${kopf()}

## Reisen

${reiseText}

## Ratgeber

${ratgeberText}
`;
}
