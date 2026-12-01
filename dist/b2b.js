(() => {
  const form = document.querySelector('#b2b-form');
  if (!form) return;
  const messages = {
    'Hotelgruppe': 'Zeigen Sie Zimmer, Tagungsräume und Anlagen vor der Buchung. Verlinken Sie direkt zu Ihrem bestehenden Buchungssystem.',
    'Immobilienunternehmen': 'Machen Sie Räume vor einer Besichtigung verständlich. Interessenten können sich selbst orientieren und das passende Objekt gezielt anfragen.',
    'Autohausgruppe': 'Machen Sie Ihre Ausstellungen online zugänglich. Verknüpfen Sie ausgewählte Bereiche mit vorhandenen Fahrzeugangeboten oder einer Beratungsanfrage.',
    'Showroom / Detailhandel': 'Lassen Sie Kunden Ausstellungsstücke entdecken und gezielt anfragen. Nutzen Sie einen abgestimmten Auftritt für mehrere Filialen.'
  };
  document.querySelectorAll('[data-sector]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('[data-sector]').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    document.querySelector('#b2b-usecase').textContent = messages[button.dataset.sector];
    document.querySelector('#b2b-sector').value = button.dataset.sector;
  }));
  document.querySelectorAll('[data-b2b-package]').forEach(link => link.addEventListener('click', () => {
    document.querySelector('#b2b-package').value = link.dataset.b2bPackage;
  }));
  function clearPreview() { document.querySelector('#b2b-result').hidden = true; }
  form.addEventListener('input', clearPreview);
  form.addEventListener('change', clearPreview);
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const fields = [['company','Unternehmen'],['role','Rolle'],['sector','Branche'],['locations','Standorte / Objekte'],['budget','Budget'],['timing','Start'],['package','Interesse'],['place','Pilotort'],['goal','Ziel / Website']];
    const body = 'Guten Tag Herr Zehnder\n\nWir interessieren uns für Salisepp 360.\n\n' + fields.map(([key,label]) => label + ': ' + data.get(key)).join('\n') + '\n\nBitte kontaktieren Sie uns für eine unverbindliche Einschätzung.';
    document.querySelector('#b2b-preview').value = body;
    document.querySelector('#b2b-email').href = 'mailto:sepp@salisepp.ch?subject=' + encodeURIComponent('Salisepp 360 | ' + data.get('package')) + '&body=' + encodeURIComponent(body);
    document.querySelector('#b2b-result').hidden = false;
    document.querySelector('#b2b-preview').focus();
  });
})();

(() => {
  const scene = document.querySelector('#b2b-scene-name');
  if (!scene) return;
  const content = {
    'Hotelgruppe': ['Ihr Hotel. Schon vor der Anreise.', 'Raum entdecken: Hier könnten Zimmerausstattung, Raumgrösse oder Tagungsmöglichkeiten stehen.', 'Direkt weiter: Ein Buchungslink führt Gäste zu Ihrem bestehenden Reservierungssystem.'],
    'Immobilienunternehmen': ['Der erste Eindruck. Vor der Besichtigung.', 'Objekt verstehen: Hier könnten Ausstattung, Flächenangaben aus Ihren Unterlagen oder ein Exposé verlinkt sein.', 'Gezielt anfragen: Interessenten gelangen direkt zur bestehenden Objektanfrage.'],
    'Autohausgruppe': ['Ihr Showroom. Jederzeit zugänglich.', 'Ausstellung entdecken: Ein Infopunkt könnte zu einem Fahrzeug oder einer Modellseite führen.', 'Kontakt aufnehmen: Ein Link führt zur bestehenden Probefahrt- oder Beratungsanfrage.'],
    'Showroom / Detailhandel': ['Ihre Ausstellung. Zum Weiterentdecken.', 'Details entdecken: Materialien, Varianten und Produktinformationen lassen sich am passenden Ort zeigen.', 'Interesse nutzen: Verlinken Sie auf die Produktseite, den bestehenden Shop oder eine Beratungsanfrage.']
  };
  let sector = 'Hotelgruppe';
  let action = null;
  const copy = document.querySelector('#b2b-hotspot-copy');
  document.querySelectorAll('[data-sector]').forEach(button => button.addEventListener('click', () => {
    sector = button.dataset.sector;
    scene.textContent = content[sector][0];
    if (action) copy.textContent = content[sector][action === 'info' ? 1 : 2];
    document.querySelector('#b2b-result').hidden = true;
  }));
  document.querySelectorAll('[data-tour-action]').forEach(button => {
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      action = button.dataset.tourAction;
      copy.textContent = content[sector][action === 'info' ? 1 : 2];
      document.querySelectorAll('[data-tour-action]').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    });
  });
  document.querySelectorAll('[data-install]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('[data-install]').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    document.querySelector('#b2b-install-copy').textContent = button.dataset.install === 'direct' ? 'Mit dem passenden Websitezugang übernehmen wir die Einbindung auf Ihrer Standortseite.' : 'Ihre Agentur erhält den Einbettungscode. Wir stimmen die Integration gemeinsam ab; deren Aufwand wird separat vereinbart.';
  }));
  const grid = document.querySelector('.b2b-location-grid');
  for (let i=0;i<20;i++) {
    const tile = document.createElement('span');
    tile.className = 'b2b-location';
    tile.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 21V4h14v17M2 21h20M9 8h1m4 0h1M9 12h1m4 0h1M10 21v-5h4v5"/></svg>';
    grid.append(tile);
  }
  const range = document.querySelector('#b2b-range');
  function update() {
    document.querySelector('#b2b-count').value = range.value;
    grid.querySelectorAll('.b2b-location').forEach((tile,i) => tile.classList.toggle('is-active', i < Number(range.value)));
  }
  range.addEventListener('input', update);
  update();
})();

(() => {
  const stage = document.querySelector('.b2b-explain-stage');
  if (!stage) return;
  const texts = [
    'Interessenten sehen Ihre Räume schon vor dem Besuch. So können sie besser einschätzen, ob Ihr Standort zu ihren Vorstellungen passt.',
    'Informationen erscheinen dort, wo sie relevant sind: direkt im Raum. Das kann wiederkehrende Fragen zur Ausstattung oder Nutzung vorab beantworten.',
    'Ein passender Link führt zur bestehenden Anfrage oder Buchung. Interessenten müssen den nächsten Schritt nicht erst auf Ihrer Website suchen.'
  ];
  const labels = ['Ein erster Eindruck – jederzeit online', 'Die passende Information am passenden Ort', 'Weiter zu Ihrem bestehenden System'];
  let current = 0;
  function show(step) {
    current = step;
    stage.dataset.step = String(step);
    document.querySelector('#b2b-explain-copy').textContent = texts[step];
    document.querySelector('.b2b-explain-stage-label').textContent = labels[step];
    document.querySelectorAll('[data-explain]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.explain) === step)));
    document.querySelector('.b2b-explain-next').textContent = step === 2 ? 'Noch einmal ansehen →' : 'Nächsten Schritt zeigen →';
  }
  document.querySelectorAll('[data-explain]').forEach(button => button.addEventListener('click', () => show(Number(button.dataset.explain))));
  document.querySelector('.b2b-explain-next').addEventListener('click', () => show((current + 1) % 3));
})();
