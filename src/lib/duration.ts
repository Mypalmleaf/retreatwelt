import type { Reise } from '../data/reisen';

// A course can have gaps or online sessions. Use the advertised teaching days,
// never the calendar span between the first and last session.
export const durations = (r: Reise) =>
  [...new Set(r.termine.map((t) => t.dauerTage ?? r.dauerTage))].sort((a, b) => a - b);

export function durationText(r: Reise, en = false): string {
  const days = durations(r);
  const values = new Intl.ListFormat(en ? 'en-GB' : 'de-DE', { type: 'disjunction' }).format(days.map(String));
  const single = days.length === 1 && days[0] === 1;
  return values + (en ? (single ? ' day' : ' days') : (single ? ' Tag' : ' Tage'));
}
