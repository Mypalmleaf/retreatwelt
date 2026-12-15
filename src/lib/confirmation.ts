// Stripe returns the booking number and session ID in the success URL.
// Use them for server confirmation even when browser storage is unavailable.
// Stored data is only needed for a personalised summary and optional tracking.
export async function showConfirmation() {
  const en = document.documentElement.lang.startsWith('en');
  const el = (id: string) => document.getElementById(id)!;
  const endpoint = el('d-zahlung').dataset.endpoint;
  const qs = new URLSearchParams(location.search);
  const nr = qs.get('nr');
  const session = qs.get('session_id');
  const heading = el('d-h');
  const status = el('d-zahlung');
  const thanks = en ? 'Thank you' : 'Danke';
  const unavailable = en
    ? 'We could not confirm the payment. Please check your emails or contact us before paying again.'
    : 'Wir konnten die Zahlung nicht bestätigen. Bitte prüfe deine E-Mails oder schreib uns, bevor du erneut zahlst.';
  status.textContent = unavailable;
  if (!nr) return;
  el('d-nr').textContent = nr;
  let d;
  try {
    const saved = JSON.parse(sessionStorage.getItem('rw-danke') || 'null');
    if (saved?.nr === nr) d = saved;
  } catch {}
  const track = (ev: string, value: number) => {
    if (!d || d.test) return;
    try {
      if (sessionStorage.getItem('rw-gemessen-' + nr)) return;
      sessionStorage.setItem('rw-gemessen-' + nr, '1');
    } catch { return; }
    window.rwTrack?.(ev, { nr, id: d.slug, name: d.titel, anbieter: d.anbieter, value, formular: ev === 'generate_lead' ? 'buchung' : undefined });
  };
  if (d) {
    const people = d.personen === 1 ? (en ? 'person' : 'Person') : (en ? 'people' : 'Personen');
    el('d-reise').textContent = [d.titel, d.termin, d.personen + ' ' + people, d.sum].join(' · ');
    el('d-test').hidden = !d.test;
  }
  const salutation = d ? thanks + ', ' + d.vorname : thanks;
  if (d && d.modus !== 'buchen_mit_gebuehr') {
    heading.textContent = salutation + (en ? ' – we received your booking!' : ' – deine Buchung ist angekommen!');
    el('next-std').hidden = false;
    status.textContent = d.modus === 'buchen_ohne_vorkasse'
      ? (en ? 'You pay by invoice after your trip.' : 'Du zahlst nach deiner Reise per Rechnung.')
      : (en ? 'Please pay your deposit to complete your booking.' : 'Bitte bezahle deine Anzahlung, um die Buchung abzuschließen.');
    if (d.checkoutUrl?.startsWith('https://checkout.stripe.com/')) {
      const link = el('d-pay') as HTMLAnchorElement;
      link.href = d.checkoutUrl;
      link.hidden = false;
    }
    track('generate_lead', d.wert);
    return;
  }
  if (!endpoint || !session || qs.get('bezahlt') !== '1') return;
  status.textContent = en ? 'We are checking your payment …' : 'Wir prüfen deine Zahlung …';
  try {
    const response = await fetch(endpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ aktion: 'bestaetigen', nr, session_id: session }),
    });
    if (!response.ok || (await response.json()).bezahlt !== true) {
      status.textContent = unavailable;
      return;
    }
  } catch {
    status.textContent = unavailable;
    return;
  }
  heading.textContent = salutation + (en ? ' – we received your booking!' : ' – deine Buchung ist angekommen!');
  el('status-symbol').textContent = '✓';
  el('next-geb').hidden = false;
  status.textContent = en
    ? 'Your deposit has been paid. If the organiser does not confirm your booking within 48 hours, you will receive a full refund of the deposit.'
    : 'Deine Anzahlung ist bezahlt. Bestätigt der Anbieter deine Buchung nicht innerhalb von 48 Stunden, bekommst du die Anzahlung vollständig zurück.';
  if (d) track('purchase', d.geb);
}
