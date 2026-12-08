(() => {
  'use strict';
  const usePilot = new URL(location.href).searchParams.get('pilot') === '1' || location.protocol === 'file:';
  if (!usePilot) return;

  const copy = {
    fr: ['Mesure locale de la visite', 'Votre navigateur conserve les résultats jusqu’au rechargement de la page.',
      'Démarrer', 'Arrêter', 'Réinitialiser', 'Pièce', 'Temps visible (s)', 'Passages', ['Entrée', 'Salon', 'Cuisine']],
    de: ['Lokale Rundgang-Messung', 'Die Werte bleiben bis zum Neuladen der Seite in diesem Browser.',
      'Starten', 'Stoppen', 'Zurücksetzen', 'Raum', 'Sichtbare Zeit (s)', 'Aufrufe', ['Eingang', 'Wohnzimmer', 'Küche']],
    en: ['Local tour measurement', 'Your browser retains the results until the page is reloaded.',
      'Start', 'Stop', 'Reset', 'Room', 'Visible time (s)', 'Visits', ['Entrance', 'Living room', 'Kitchen']]
  };
  const panel = document.getElementById('pilot-metrics');
  const stage = document.getElementById('stage');
  const selection = document.getElementById('room-select');
  const title = document.getElementById('pilot-title');
  const description = document.getElementById('pilot-description');
  const start = document.getElementById('pilot-start');
  const stop = document.getElementById('pilot-stop');
  const reset = document.getElementById('pilot-reset');
  const rows = [...panel.querySelectorAll('[data-pilot-room]')].map(element => ({
    id:element.dataset.pilotRoom, name:element.querySelector('th'),
    seconds:element.querySelector('[data-pilot-seconds]'), visits:element.querySelector('[data-pilot-visits]'),
    time:0, entries:0
  }));
  const states = new Set(['ready', 'photo']);
  let running = false;
  let previousRoom;
  let activeRoom;
  let since = 0;
  let timer;

  function showTotals() {
    const format = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits:1});
    for (const room of rows) {
      room.seconds.textContent = format.format(Math.floor(room.time / 100) / 10);
      room.visits.textContent = String(room.entries);
    }
  }

  function update() {
    const now = performance.now();
    if (activeRoom) activeRoom.time += now - since;
    activeRoom = running && !document.hidden && states.has(stage.dataset.state)
      ? rows.find(room => room.id === selection.value) : null;
    if (activeRoom && activeRoom !== previousRoom) {
      activeRoom.entries++;
      previousRoom = activeRoom;
    }
    since = now;
    showTotals();
  }

  function labels() {
    const [titleText, descriptionText, startText, stopText, resetText, ...columns] = copy[document.documentElement.lang] || copy.fr;
    title.textContent = titleText;
    description.textContent = descriptionText;
    start.textContent = startText;
    stop.textContent = stopText;
    reset.textContent = resetText;
    panel.querySelectorAll('thead th').forEach((cell,i) => {cell.textContent = columns[i];});
    rows.forEach((room,i) => {room.name.textContent = columns[3][i];});
    showTotals();
  }

  function setRunning(next) {
    running = next;
    previousRoom = null;
    start.disabled = next;
    stop.disabled = !next;
    clearInterval(timer);
    update();
    if (next) timer = setInterval(update, 500);
  }

  start.addEventListener('click', () => {
    setRunning(true);
    stop.focus({preventScroll:true});
  });
  stop.addEventListener('click', () => {
    setRunning(false);
    start.focus({preventScroll:true});
  });
  reset.addEventListener('click', () => {
    setRunning(false);
    for (const room of rows) {room.entries = 0; room.time = 0;}
    showTotals();
  });
  new MutationObserver(update).observe(stage, {attributeFilter:['data-state']});
  new MutationObserver(labels).observe(document.documentElement, {attributeFilter:['lang']});
  document.addEventListener('visibilitychange', update);
  window.addEventListener('pagehide', () => setRunning(false));
  labels();
  panel.hidden = false;
})();
