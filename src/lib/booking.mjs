// Shared by the trip selector, the confirmation page and the n8n price check.
// The n8n generator embeds these functions verbatim. Keep this module dependency free.
export function berlinDate(now = new Date()) {
  // EU summer time starts and ends at 01:00 UTC on the last Sunday of March / October.
  // The workflow runner does not guarantee Intl time-zone data.
  const y = now.getUTCFullYear();
  const transition = month => {
    const last = new Date(Date.UTC(y, month + 1, 0, 1));
    return last.getTime() - last.getUTCDay() * 86400000;
  };
  const hours = now >= transition(2) && now < transition(9) ? 2 : 1;
  return new Date(now.getTime() + hours * 3600000).toISOString().slice(0, 10);
}

export function departure(reise, von, bis) {
  // Only an unambiguous old link may omit its end date.
  const matches = reise.termine.filter(t => t.von === von && (bis == null || t.bis === bis));
  return matches.length === 1 ? matches[0] : null;
}

// A departure counts until the end of its first day in Berlin. After that it is neither shown nor booked.
export function upcoming(t, now = new Date()) {
  return t.von >= berlinDate(now);
}

export function rates(t, now = new Date()) {
  return t.frueh && berlinDate(now) <= t.frueh.bis ? t.frueh : t;
}

export function roomKeys(reise, t, personen) {
  if (!Number.isInteger(personen) || personen < 1 || personen > 4) return [];
  if (reise.ohneUnterkunft) return ['kurs'];
  if (reise.eigenesZimmer) return ['eigen'];
  const shared = reise.nurPaare && personen % 2 !== 0 ? [] : [personen === 1 ? 'dz-teilen' : 'dz'];
  if (t.preisEZ == null) return shared;
  return personen === 1 ? ['ez', ...shared] : [...shared, 'ez'];
}

export function quote(reise, von, bis, personen, zimmer, now = new Date()) {
  const t = departure(reise, von, bis);
  if (!t || !upcoming(t, now) || !roomKeys(reise, t, personen).includes(zimmer)) return null;
  const price = rates(t, now);
  const einzel = zimmer === 'ez' ? price.preisEZ : price.preisDZ;
  const cents = Math.round(einzel * 100);
  if (!Number.isSafeInteger(cents) || cents <= 0 || !Number.isSafeInteger(cents * personen)) return null;
  return { t, einzel, sum: cents * personen / 100, frueh: price === t.frueh };
}
