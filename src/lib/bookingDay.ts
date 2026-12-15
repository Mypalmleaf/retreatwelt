import { berlinDate } from './booking.mjs';

// Re-evaluate rates at the start of the next day in Berlin, including after a
// suspended tab wakes or a shopper returns via the browser's back button.
export function onBookingDayChange(update: (now: Date) => void) {
  let today = berlinDate();
  let timer: number;
  function refresh() {
    const now = new Date();
    const day = berlinDate(now);
    if (day !== today) {
      today = day;
      update(now);
    }
    const summer = Date.parse(day + 'T22:00:00Z');
    const midnight = berlinDate(new Date(summer)) === day ? summer + 3600000 : summer;
    clearTimeout(timer);
    timer = window.setTimeout(refresh, midnight - now.getTime() + 50);
  }
  refresh();
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', refresh);
}
