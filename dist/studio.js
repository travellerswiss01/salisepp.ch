const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
function closeMenu() {
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    closeMenu();
    menu.focus();
  }
});

// Load the existing booking provider only after the visitor requests it.
document.querySelectorAll('a[href="#kennenlernen"]').forEach(link => link.addEventListener('click', () => {
  document.querySelector('.booking-details').open = true;
}));
const calendarButton = document.querySelector('#load-calendar');
const calendarHost = document.querySelector('#calendly-embed');
const bookingStatus = document.querySelector('#booking-status');
calendarButton.addEventListener('click', () => {
  calendarButton.disabled = true;
  bookingStatus.textContent = 'Kalender wird geladen …';
  const showCalendar = () => {
    document.querySelector('#booking-start').hidden = true;
    calendarHost.hidden = false;
    calendarButton.setAttribute('aria-expanded', 'true');
    window.Calendly.initInlineWidget({ url: 'https://calendly.com/sepp-salisepp/30min?hide_event_type_details=1', parentElement: calendarHost, resize: true });
    const frame = calendarHost.querySelector('iframe');
    if (frame) frame.title = 'Kostenloses Kennenlerngespräch mit Sepp buchen';
    bookingStatus.textContent = 'Falls der Kalender nicht erscheint, öffne ihn über den Link unten.';
  };
  if (window.Calendly) { showCalendar(); return; }
  const script = document.createElement('script');
  script.src = 'https://assets.calendly.com/assets/external/widget.js';
  script.async = true;
  script.onload = showCalendar;
  script.onerror = () => {
    bookingStatus.textContent = 'Der Kalender konnte hier nicht geladen werden. Bitte nutze den direkten Buchungslink unten.';
    calendarButton.disabled = false;
    script.remove();
  };
  document.head.appendChild(script);
});
document.querySelectorAll('a[href="#umfang"]').forEach(link => link.addEventListener('click', () => {
  document.querySelector('#umfang').open = true;
}));
