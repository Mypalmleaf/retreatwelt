// Verhalten der Reiseseiten (deutsch und englisch): Formular als Blatt, Kurzkasten am Computer, Leiste am Handy.
import { setupSelection } from './selection';

export function setupTripPage() {
  setupSelection();
  const side = document.getElementById('buchen');
  const box = side?.querySelector<HTMLElement>('.box');
  if (!side || !box) return;

  // Leiste (Handy) und Kurzkasten (Computer) nur zeigen, solange das Formular nicht zu sehen ist.
  const bar = document.querySelector<HTMLElement>('.bar');
  const kurz = side.querySelector<HTMLElement>('.kurz');
  // Bewusst beim Scrollen gemessen: Ein IntersectionObserver meldet nichts, wenn man per Sprungleiste am Formular
  // vorbeispringt (vorher unsichtbar, nachher unsichtbar), und der Kurzkasten bliebe weg.
  let wartet = false;
  const messen = () => {
    wartet = false;
    if (side.classList.contains('sheet')) return;
    const { top, bottom } = box.getBoundingClientRect();
    bar?.classList.toggle('weg', top < innerHeight && bottom > 0);
    kurz?.classList.toggle('da', bottom < 60);
  };
  const spaeter = () => { if (!wartet) { wartet = true; requestAnimationFrame(messen); } };
  addEventListener('scroll', spaeter, { passive: true });
  addEventListener('resize', spaeter);
  messen();

  // „Anfragen“ öffnet das Formular über der Seite, die Lesestelle bleibt erhalten.
  // Ohne JavaScript bleibt der normale Sprung zu #buchen.
  const handy = matchMedia('(max-width: 919px)');
  const rest = [...document.querySelectorAll<HTMLElement>('.top, .top-block, .sprung, .layout > .main, .mehr-reisen, .bar, .foot')];
  let vorher: HTMLElement | null = null;
  const zu = () => {
    if (!side.classList.contains('sheet')) return;
    side.classList.remove('sheet');
    side.removeAttribute('role');
    side.removeAttribute('aria-modal');
    rest.forEach((el) => { el.inert = false; });
    document.documentElement.classList.remove('noscroll');
    vorher?.focus({ preventScroll: true });
  };
  const auf = (von: HTMLElement) => {
    vorher = von;
    side.classList.add('sheet');
    side.setAttribute('role', 'dialog');
    side.setAttribute('aria-modal', 'true');
    rest.forEach((el) => { el.inert = true; });
    document.documentElement.classList.add('noscroll');
    side.scrollTop = 0;
    box.scrollTop = 0;
    side.querySelector<HTMLElement>('.sheet-zu')?.focus();
  };
  document.querySelectorAll<HTMLAnchorElement>('a[href="#buchen"]').forEach((a) => a.addEventListener('click', (e) => {
    // Termin oben angetippt: im Formular gleich vorwählen.
    if (a.dataset.termin) {
      const i = Number(a.dataset.termin);
      const radio = side.querySelectorAll<HTMLInputElement>('input[name="auswahl"]')[i];
      if (radio) { radio.checked = true; radio.dispatchEvent(new Event('change', { bubbles: true })); }
      const wahl = side.querySelector<HTMLSelectElement>('select[name="termin"]');
      if (wahl) wahl.selectedIndex = i;
    }
    // Am Computer springt der Knopf im Kopf zum Formular daneben; nur der Kurzkasten öffnet es über der Seite.
    if (!handy.matches && !a.closest('.kurz')) return;
    e.preventDefault();
    auf(a);
  }));
  side.querySelector('.sheet-zu')?.addEventListener('click', zu);
  side.querySelector('a[href="#storno"]')?.addEventListener('click', zu);
  side.addEventListener('click', (e) => { if (e.target === side) zu(); }); // Klick auf den dunklen Rand
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') zu(); });
  handy.addEventListener('change', zu);

  // "Unverbindlich fragen" klappt das Anfrageformular auf.
  side.querySelector('.toggle-anfrage')?.addEventListener('click', () => document.getElementById('anfrage')?.classList.remove('zu'));
}
