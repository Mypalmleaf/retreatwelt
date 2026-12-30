import type { bookingData } from '../data/reisen';
import { onBookingDayChange } from './bookingDay';
import { quote, rates, roomKeys } from './booking.mjs';

type Trip = ReturnType<typeof bookingData>;
const en = document.documentElement.lang.startsWith('en');
const locale = en ? 'en-GB' : 'de-DE';
export const money = (n: number) => {
  const num = n.toLocaleString(locale, { minimumFractionDigits: Number.isInteger(n) ? 0 : 2 });
  return en ? '€' + num : num + ' €';
};
const date = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString(locale);
export function roomText(code: string, p: number): string {
  const rooms: Record<string, string> = en ? {
    kurs: 'Programme only, accommodation separate', eigen: 'Own room for each guest',
    ez: p === 1 ? 'Single room' : p + ' single rooms',
    dz: p === 2 ? 'One double room for two' : 'Double rooms',
    'dz-teilen': 'Place in a shared double room, subject to confirmation',
  } : {
    kurs: 'Programm ohne Unterkunft', eigen: 'Eigenes Zimmer pro Person',
    ez: p === 1 ? 'Einzelzimmer' : p + ' Einzelzimmer',
    dz: p === 2 ? 'Ein Doppelzimmer für zwei' : 'Doppelzimmer',
    'dz-teilen': 'Platz im geteilten Doppelzimmer, vorbehaltlich Bestätigung',
  };
  return rooms[code];
}

export function setupSelection() {
  const box = document.querySelector<HTMLElement>('#buchen')!;
  const trip: Trip = JSON.parse(box.dataset.trip!);
  const inquiry = box.querySelector<HTMLFormElement>('form[data-formular="anfrage"]')!;
  const select = (name: string) => inquiry.querySelector<HTMLSelectElement>('select[name="' + name + '"]');
  const rooms = select('zimmer');
  const people = select('personen')!;
  // A full double requires two guests. For a party of 4+ ask about room allocation.
  const limitRooms = () => {
    if (!rooms || !trip.nurPaare) return;
    const dz = rooms.querySelector<HTMLOptionElement>('option[value="Doppelzimmer"]')!;
    dz.disabled = people.value === '1' || people.value === '3';
    if (dz.disabled && rooms.value === dz.value) rooms.value = 'Einzelzimmer';
  };
  people.addEventListener('change', limitRooms);
  limitRooms();

  const form = box.querySelector<HTMLFormElement>('form.wahl');
  let now = new Date();
  const showFrom = () => {
    const from = Math.min(...trip.termine.map(t => rates(t, now).preisDZ));
    document.querySelectorAll<HTMLElement>('[data-from]').forEach(node => node.textContent = money(from));
  };
  showFrom();
  if (trip.termine.some(t => t.frueh)) onBookingDayChange(time => {
    now = time;
    showFrom();
    if (form) render();
  });
  if (!form) return;
  const dates = Array.from(form.querySelectorAll<HTMLInputElement>('input[name="auswahl"]'));
  const opts = form.querySelector<HTMLElement>('.zimmer-opts')!;
  const group = form.querySelector<HTMLElement>('.gruppe')!;
  const onRequest = form.querySelector<HTMLElement>('.nur-anfrage')!;
  const submit = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const sum = form.querySelector<HTMLElement>('.sum')!;
  const persons = form.querySelector<HTMLInputElement>('input[name=p]')!;
  const selected = () => trip.termine[dates.findIndex(d => d.checked)];
  const chosenRoom = () => opts.querySelector<HTMLInputElement>('input:checked')?.value;
  let p = 1;
  let currentSum = 0;
  const panel = document.getElementById('anfrage')!;
  function syncInquiry(field: 'date' | 'room' | 'party' | 'all') {
    if (field !== 'all' && panel.classList.contains('zu')) return;
    if (field === 'date' || field === 'all') select('termin')!.selectedIndex = dates.findIndex(d => d.checked);
    if (field === 'date') return;
    if (field !== 'room') people.value = p >= 4 ? '4+' : String(p);
    if (rooms) rooms.value = p > 4 ? 'Noch offen' : chosenRoom() === 'ez' ? 'Einzelzimmer' : 'Doppelzimmer';
    limitRooms();
  }
  function updateDatePrices() {
    // Show prices for the chosen room on all dates, so a solo guest never
    // sees a double-room quote next to an unavoidable single-room total.
    dates.forEach((radio, i) => {
      const term = trip.termine[i];
      const offer = quote(trip, term.von, term.bis, p, chosenRoom(), now);
      const badge = offer?.frueh ? ' · ' + (en ? 'Early rate until ' : 'Frühbucherpreis bis ') + date(term.frueh!.bis) : '';
      const room = chosenRoom() === 'ez' ? (en ? ' single room' : ' im EZ') :
        chosenRoom()?.startsWith('dz') ? (en ? ' double room' : ' im DZ') : '';
      radio.closest('label')!.querySelector<HTMLElement>('.date-price')!.textContent =
        offer ? money(offer.einzel) + (p > 1 ? (en ? ' per person' : ' p. P.') : '') + room + badge :
        (en ? 'Enquire for a price' : 'Preis auf Anfrage');
    });
  }
  function total() {
    const t = selected();
    const result = t && quote(trip, t.von, t.bis, p, chosenRoom(), now);
    currentSum = result?.sum ?? 0;
    sum.textContent = !result ? '–' : money(result.sum) + (p > 1 ? ' (' + p + ' × ' + money(result.einzel) + ')' : '');
    submit.disabled = !result || !!t.nurAnfrage;
    updateDatePrices();
  }
  function render(resetRoom = false) {
    const t = selected();
    const prev = resetRoom ? undefined : chosenRoom();
    opts.replaceChildren();
    for (const code of roomKeys(trip, t, p)) {
      const rate = rates(t, now);
      const label = document.createElement('label');
      label.className = 'opt';
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'zimmer';
      radio.value = code;
      radio.checked = code === prev;
      const title = document.createElement('span');
      title.textContent = roomText(code, p);
      const amount = document.createElement('span');
      amount.className = 'opt-p';
      amount.textContent = money(code === 'ez' ? rate.preisEZ : rate.preisDZ) + (en ? ' per person' : ' p. P.');
      label.append(radio, title, amount);
      opts.append(label);
    }
    const first = opts.querySelector<HTMLInputElement>('input');
    if (first && !chosenRoom()) first.checked = true;
    form!.querySelector<HTMLElement>('.zimmer')!.hidden = p > 4;
    group.hidden = p <= 4;
    // A date by enquiry only: no booking button, the enquiry form opens with this date chosen.
    onRequest.hidden = !t.nurAnfrage || p > 4;
    submit.hidden = p > 4 || !!t.nurAnfrage;
    persons.value = String(p);
    form!.querySelector('output')!.textContent = p > 4 ? '5+' : String(p);
    total();
    if (p > 4 || t.nurAnfrage) {
      if (panel.classList.contains('zu')) syncInquiry('all');
      panel.classList.remove('zu');
    }
  }
  form.querySelectorAll<HTMLButtonElement>('[data-d]').forEach(btn => btn.addEventListener('click', () => {
    p = Math.max(1, Math.min(5, p + Number(btn.dataset.d)));
    render(true);
    syncInquiry('party');
  }));
  form.addEventListener('change', e => {
    if ((e.target as HTMLInputElement).name === 'auswahl') {
      render();
      syncInquiry('date');
    } else {
      total();
      syncInquiry('room');
    }
  });
  form.querySelector('.toggle-anfrage')!.addEventListener('click', () => syncInquiry('all'));
  form.addEventListener('formdata', e => {
    const t = selected();
    e.formData.delete('auswahl');
    e.formData.set('termin', t.von);
    e.formData.set('bis', t.bis);
    e.formData.set('preis', String(currentSum));
  });
  render();
}
