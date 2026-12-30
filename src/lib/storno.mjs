// Stornoregeln der Veranstalter als einfache Stufen (Stephan 29.12.2026: ehrlich und einfach zeigen).
// Schlüssel ist der genaue Satz aus „bedingungen“ in src/data/reisen.ts. Ändert sich der Satz, passt er hier nicht
// mehr und die Seite zeigt wieder nur den Text – nie eine alte Tabelle. Neue Reise: Satz hier eintragen.
// Fristen im Zweifel zu Lasten der Anzeige: lieber eine teurere Stufe zeigen als zu viel versprechen.
const p = (n) => [`Du zahlst ${n} % des Preises`, `You pay ${n}% of the price`];
const z = (n) => [`Du bekommst ${n} % zurück`, `You get ${n}% back`];
const t = (tage, was) => ({ tage, was });
const frei = ['Kostenlos', 'Free of charge'];
const voll = ['Du zahlst den vollen Preis', 'You pay the full price'];
const nichts = ['Keine Erstattung', 'No refund'];
const offen = ['Nicht angegeben – frag vor der Buchung nach', 'Not stated – ask before you book'];
const anmeldegebuehr = ['100 € Anmeldegebühr, der Rest kommt zurück', '€100 registration fee, the rest is refunded'];

export const staffeln = [
  {
    satz: "Stornokosten: bis 30. Tag vorher 45 % des Reisepreises, 29–7 Tage 80 %, 6–2 Tage 90 %, danach 100 %",
    stufen: [t(30, p(45)), t(7, p(80)), t(2, p(90))],
    danach: voll,
  },
  {
    satz: "Storno bis 30 Tage vor Beginn: Erstattung der Seminargebühr abzüglich 20 % Bearbeitungsgebühr. Für Unterkunft und Verpflegung gelten die Bedingungen des Seminarhauses.",
    stufen: [t(30, ['20 % Bearbeitungsgebühr, der Rest kommt zurück', '20% handling fee, the rest is refunded'])],
    danach: offen,
    gilt: ["Gilt für die Seminargebühr.", "Applies to the programme fee."],
  },
  {
    satz: "Bei Absage 28 Tage oder mehr vor Beginn werden 8 € einbehalten, der Rest der Anzahlung wird erstattet.",
    weitere: ["Bei Absage 14 bis 27 Tage vorher werden 60 € einbehalten und der Rest erstattet, oder die Buchung wird kostenlos auf einen anderen Termin verschoben.", "Bei Absage 0 bis 13 Tage vorher bleibt die Anzahlung beim Veranstalter, oder die Buchung wird gegen 40 € auf einen anderen Termin verschoben."],
    stufen: [t(28, ['8 € Gebühr, der Rest der Anzahlung kommt zurück', '€8 fee, the rest of the deposit is refunded']), t(14, ['60 € Gebühr, oder du buchst kostenlos um', '€60 fee, or you change the date for free'])],
    danach: ['Die Anzahlung bekommst du nicht zurück, oder du buchst für 40 € um', 'You lose the deposit, or you change the date for €40'],
  },
  {
    satz: "Rücktritt: bis 30 Tage vorher 25 %, 29.–19. Tag 30 %, 19.–15. Tag 65 %, ab dem 14. Tag 80 %, ab 30 Stunden vorher und bei Nichtantritt 100 % des Reisepreises",
    stufen: [t(30, p(25)), t(20, p(30)), t(15, p(65)), t(2, p(80))],
    danach: voll,
  },
  {
    satz: "Storno: bis 30 Tage vorher 75 % Erstattung, 29–15 Tage vorher 50 %, ab 14 Tagen vorher keine Erstattung; Umbuchung 50 €.",
    stufen: [t(30, z(75)), t(15, z(50))],
    danach: nichts,
  },
  {
    satz: "Storno in den letzten 30 Tagen: 30–15 Tage vorher 50 %, 14–7 Tage 75 %, ab 6 Tagen oder bei Nichtanreise 100 % des Gesamtbetrags",
    stufen: [t(31, offen), t(15, p(50)), t(7, p(75))],
    danach: voll,
  },
  {
    satz: "Absage weniger als vier Wochen vorher: 100 €, weniger als zwei Wochen vorher: 200 €. Ab dem Tag vor Kursbeginn wird die Kursgebühr fällig. Haus Gries empfiehlt eine Reiserücktrittsversicherung.",
    stufen: [t(28, ['Keine Gebühr genannt', 'No fee stated']), t(14, ['Du zahlst 100 €', 'You pay €100']), t(2, ['Du zahlst 200 €', 'You pay €200'])],
    danach: ['Du zahlst die volle Kursgebühr', 'You pay the full course fee'],
  },
  {
    satz: "Storno bis 95 Tage vor Reiseantritt 15 %, danach gestaffelt bis 90 % (laut Reise-AGB des Veranstalters)",
    stufen: [t(95, p(15))],
    danach: ['Du zahlst mehr als 15 %, schrittweise bis 90 % des Preises', 'You pay more than 15%, rising in steps to 90% of the price'],
  },
  {
    satz: "Rücktritt bis 15 Tage vor Beginn: Erstattung abzüglich 100 € Anmeldegebühr; danach voller Preis",
    weitere: ["Rücktritt schriftlich"],
    stufen: [t(15, anmeldegebuehr)],
    danach: voll,
  },
  {
    satz: "Rücktritt bis 30 Tage vor Beginn: Erstattung abzüglich 100 € Anmeldegebühr; danach voller Kurspreis",
    weitere: ["Rücktritt schriftlich"],
    stufen: [t(30, anmeldegebuehr)],
    danach: voll,
  },
  {
    satz: "Storno: bis 90 Tage vorher volle Rückerstattung, 89–40 Tage vorher 40 % Rückerstattung, weniger als 40 Tage vorher keine Rückerstattung (die Anzahlung ist in jedem Fall nicht rückerstattbar)",
    stufen: [t(90, ['Alles zurück bis auf die Anzahlung (200 CHF)', 'Everything back except the deposit (CHF 200)']), t(40, ['Du bekommst 40 % zurück, die Anzahlung nicht', 'You get 40% back, but not the deposit'])],
    danach: nichts,
  },
  {
    satz: "Storno (schriftlich): mehr als 60 Tage vorher keine weitere Gebühr, 60–29 Tage vorher 80 %, ab 28 Tagen vorher oder bei Nichtanreise 100 % des Seminarpreises. Nach Absprache kann eine Ersatzperson ohne Aufpreis deinen Platz übernehmen",
    stufen: [t(61, ['Du verlierst nur die Anzahlung von 400 €', 'You lose only the €400 deposit']), t(29, p(80))],
    danach: voll,
  },
  {
    satz: "Storno mehr als 60 Tage vorher: Anzahlung zurück, abzüglich 40 € Bearbeitungsgebühr. Weniger als 60 Tage vorher wird die Anzahlung nicht erstattet, weniger als 30 Tage vorher der gesamte Preis nicht",
    stufen: [t(61, ['40 € Gebühr, der Rest der Anzahlung kommt zurück', '€40 fee, the rest of the deposit is refunded']), t(30, ['Die Anzahlung bekommst du nicht zurück', 'You lose the deposit'])],
    danach: nichts,
  },
  {
    satz: "Storno des Seminars: bis 14 Tage vorher kostenfrei, 13–7 Tage vorher 50 %, weniger als 7 Tage vorher keine Erstattung; Umbuchung auf einen späteren Termin möglich",
    stufen: [t(14, frei), t(7, p(50))],
    danach: nichts,
    gilt: ["Gilt für das Seminar, nicht für das Zimmer im Seminarhaus.", "Applies to the seminar, not to the room at the venue."],
  },
  {
    satz: "Storno bis 2 Monate vorher 50 %, bis 2 Wochen vorher 80 %, danach 100 % des Preises.",
    weitere: ["Volle Rückerstattung, wenn der Platz nachbesetzt werden kann."],
    stufen: [{ monate: 2, was: p(50) }, t(14, p(80))],
    danach: voll,
  },
  {
    satz: "Erstattung bei Stornierung: bis 60 Tage vorher 85 %, bis 30 Tage vorher 70 %, danach 10 %; Übertragung auf eine Ersatzperson jederzeit möglich",
    stufen: [t(60, z(85)), t(30, z(70))],
    danach: z(10),
  },
  {
    satz: "Die Anzahlung wird bis 90 Tage vor Retreatbeginn erstattet",
    stufen: [t(90, ['Du bekommst die Anzahlung zurück', 'You get the deposit back'])],
    danach: offen,
  },
  {
    satz: "Storno laut AGB: bis 42 Tage vor Beginn 20 %, bis 31 Tage vorher 50 %, ab 30 Tage vorher 100 % des Preises",
    weitere: ["Umbuchung auf eine andere Reise bis 31 Tage vorher für 100 €, danach für 200 €; ab 14 Tagen vorher nicht mehr möglich"],
    stufen: [t(42, p(20)), t(31, p(50))],
    danach: voll,
  },
  {
    satz: "Storno laut AGB: bis 42 Tage vor Beginn 20 %, bis 31 Tage vorher 50 %, ab 30 Tage vorher 100 % des Gesamtpreises",
    weitere: ["Umbuchung auf eine andere Reise: bis 31 Tage vorher 100 €, 30 bis 15 Tage vorher 200 €, danach nicht mehr. Ersatzperson bis 48 Stunden vorher für 250 €"],
    stufen: [t(42, p(20)), t(31, p(50))],
    danach: voll,
  },
  {
    satz: "Storno per E-Mail: bis 7 Tage vor Beginn 50 % des Gesamtpreises, danach oder bei Nichterscheinen 100 %",
    stufen: [t(7, p(50))],
    danach: voll,
  },
  {
    satz: "Storno des Yogaprogramms in Textform (z. B. per E-Mail): bis einschließlich 20.06.2027 kostenfrei, bis 20.07.2027 25 %, bis 19.08.2027 50 %, ab 20.08.2027 oder bei Nichterscheinen 90 % der Teilnahmegebühr. Findest du eine Ersatzperson oder wird dein Platz neu vergeben, fallen keine Stornogebühren an",
    stufen: [{ datum: '2027-06-20', was: frei }, { datum: '2027-07-20', was: p(25) }, { datum: '2027-08-19', was: p(50) }],
    danach: p(90),
    gilt: ["Gilt für das Yogaprogramm. Für die Unterkunft gelten die Regeln des Hauses.", "Applies to the yoga programme. The venue’s own terms apply to accommodation."],
  },
  {
    satz: "Storno: bis 6 Monate vor Beginn kostenlos, danach wird die Yogagebühr (495 €) samt Anzahlung nicht mehr erstattet",
    stufen: [{ monate: 6, was: frei }],
    danach: ['Yogagebühr (495 €) und Anzahlung kommen nicht zurück', 'The yoga fee (€495) and the deposit are not refunded'],
  },
  {
    satz: "Storno: 50 % bis 12 Wochen vor Beginn, 80 % von 12 bis 8 Wochen, 100 % ab 8 Wochen vor Beginn; 50 € Bearbeitungsgebühr.",
    stufen: [t(84, p(50)), t(57, p(80))],
    danach: voll,
    gilt: ["Dazu kommen 50 € Bearbeitungsgebühr.", "A €50 handling fee is added."],
  },
  {
    satz: "Storno (in Textform, z. B. per E-Mail): bis einschließlich 31.01.2027 wird die Anzahlung von 150 € einbehalten, danach bis 8 Wochen vor Beginn 50 %, ab 8 bis 4 Wochen vor Beginn 75 %, ab 4 Wochen vor Beginn oder bei Nichterscheinen 100 % des Gesamtpreises",
    weitere: ["Wird dein Platz neu vergeben oder stellst du eine Ersatzperson, kann Maria die Stornogebühr ganz oder teilweise erlassen; einen Anspruch darauf gibt es nicht"],
    stufen: [{ datum: '2027-01-31', was: ['Du verlierst nur die Anzahlung von 150 €', 'You lose only the €150 deposit'] }, t(57, p(50)), t(29, p(75))],
    danach: voll,
  },
];

// Ohne feste Staffel: Hier steht nur der Satz des Veranstalters.
export const ohneStaffel = [
  ["Storno für den Termin im März (in Textform, z. B. per E-Mail): bis 8 Wochen vor Beginn 50 %, ab 8 bis 4 Wochen vor Beginn 75 %, ab 4 Wochen vor Beginn oder bei Nichterscheinen 100 % des Gesamtpreises", "Für den Termin im Herbst nennt dir Maria die Zahlungs- und Stornobedingungen, bevor du dich verbindlich anmeldest"],
  ["Die Zahlungs- und Stornobedingungen nennt dir Marija, bevor du dich verbindlich anmeldest"],
  ["Bei Rücktritt verlangt der Veranstalter nur die gesetzlich zulässige angemessene Entschädigung (keine feste Stornostaffel)"],
  ["Die Stornobedingungen erfährst du direkt von Annette, bevor du dich verbindlich anmeldest"],
  ["Da es sich um ein internationales Yoga-Angebot mit einer sehr begrenzten Teilnehmerzahl von maximal 10 Personen handelt, bitten wir um Verständnis, dass bei einer Stornierung keine Rückerstattung der bereits geleisteten Zahlungen möglich ist.", "Bei Ersatzperson Erstattung abzüglich 50 € Bearbeitungsgebühr"],
  ["Für eine Stornierung gelten die Vertragsbedingungen des Active Paradise."],
  ["Nach Zahlung der Rechnung ist eine Stornierung nicht mehr möglich; eine eigene Reiserücktrittsversicherung ist sinnvoll"],
  ["Die Kursgebühr beträgt 180 € pro Person und Wochenende. Bei einer Absage berechnet Essenzcoaching dafür keine Stornogebühr.", "Unterkunft und Verpflegung buchst du separat beim Parimal Gut Hübenthal. Dafür gelten die Stornobedingungen des Hauses."],
  ["Die Stornobedingungen nennt dir Celtic Ways Ireland mit dem Angebot."],
  ["Rücktritt: keine Pauschalstaffel. MOSKITO berechnet die Entschädigung einzeln nach dem Reisepreis abzüglich ersparter Aufwendungen und anderweitiger Verwendung der Leistungen und begründet sie auf Wunsch (Reisebedingungen 5.3–5.5). Du kannst nachweisen, dass sie niedriger ist."],
  ["Storno: Mit der Bezahlung ist die Buchung definitiv, erstattet werden nur noch 10 %"],
  ["Storno der Zimmerbuchung laut Hotel: bis 14 Tage vor Anreise kostenlos, ab 13 Tagen vorher 90 % des Buchungswertes"],
  ["Die Stornobedingungen für das Yogaprogramm erfährst du direkt von Regina, bevor du dich verbindlich anmeldest"],
];

const minus = (iso, { tage = 0, monate = 0 }) => {
  const [j, m, d] = iso.split('-').map(Number);
  const letzter = new Date(Date.UTC(j, m - monate, 0)).getUTCDate(); // 31.08. minus 6 Monate = 28.02.
  return new Date(Date.UTC(j, m - 1 - monate, Math.min(d, letzter) - tage)).toISOString().slice(0, 10);
};

/** Regel zu den Bedingungen einer Reise (deutsche Sätze). null = unbekannt, dann bleibt die alte Darstellung. */
export function stornoRegel(bedingungen) {
  const s = staffeln.find((x) => bedingungen.includes(x.satz));
  if (s) return { ...s, saetze: [s.satz, ...(s.weitere ?? [])].map((x) => bedingungen.indexOf(x)).filter((i) => i >= 0) };
  const o = ohneStaffel.flat().map((x) => bedingungen.indexOf(x)).filter((i) => i >= 0).sort((a, b) => a - b);
  return o.length ? { saetze: o } : null;
}

/** Stufen für einen Reisebeginn. Abgelaufene Stufen fallen weg. bis: null = danach bzw. ab jetzt. */
export function stornoStufen(regel, von, heute, en = false) {
  const i = en ? 1 : 0;
  const zeilen = regel.stufen
    .map((s) => ({ bis: s.datum ?? minus(von, s), was: s.was[i], frei: s.was === frei }))
    .filter((s) => s.bis >= heute);
  return [...zeilen, { bis: null, was: regel.danach[i], frei: regel.danach === frei }];
}
