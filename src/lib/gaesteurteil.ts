// Gästeurteil für den Seitenkopf. Die Zahlen kommen aus dem geprüften Anbietertext, damit oben nie etwas anderes
// steht als unten. Es bleibt eine Angabe des Veranstalters und wird auch so bezeichnet (§ 5b Abs. 3 UWG).
export type Gaesteurteil = { zahl: string; quelle: string };

export function gaesteurteil(ueber: string): Gaesteurteil | null {
  const m = ueber.match(/eigenen Gästebefragung des Veranstalters über alle Retreats \(([^)]+)\) würden ([\d,]+) % von (\d+) Gästen wieder mitreisen/);
  return m && {
    zahl: `${m[2]} % von ${m[3]} Gästen würden wieder mitreisen`,
    quelle: `Eigene Umfrage des Veranstalters über alle seine Retreats, ${m[1]}. Von uns nicht geprüft.`,
  };
}

export function gaesteurteilEn(ueber: string): Gaesteurteil | null {
  const m = ueber.match(/organiser's own guest survey across all its retreats \(([^)]+)\), ([\d.]+)% of (\d+) guests said they would travel with them again/);
  return m && {
    zahl: `${m[2]}% of ${m[3]} guests would travel with them again`,
    quelle: `The organiser's own survey across all its retreats, ${m[1]}. Not verified by us.`,
  };
}
