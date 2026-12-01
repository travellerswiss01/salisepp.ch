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

(() => {
  const icons = {"hotel": "<svg class=\"motion-icon motion-hotel\" viewBox=\"0 0 100 100\" aria-hidden=\"true\"><ellipse class=\"mi-shadow\" cx=\"49\" cy=\"83\" rx=\"33\" ry=\"6\"/><g class=\"mi-build\"><path class=\"mi-side\" d=\"m63 22 17 10v47L63 88z\"/><path class=\"mi-face\" d=\"M22 22h41v66H22z\"/><path class=\"mi-roof\" d=\"m18 22 22-12 40 22H63L42 20z\"/><g class=\"mi-windows\"><path d=\"M30 33h9v10h-9zM47 33h9v10h-9zM30 50h9v10h-9zM47 50h9v10h-9z\"/></g><path class=\"mi-door\" d=\"M38 69h13v19H38z\"/><path class=\"mi-detail\" d=\"M71 41v9m0 9v9\"/></g></svg>", "house": "<svg class=\"motion-icon motion-house\" viewBox=\"0 0 100 100\" aria-hidden=\"true\"><ellipse class=\"mi-shadow\" cx=\"49\" cy=\"83\" rx=\"36\" ry=\"6\"/><g class=\"mi-build\"><path class=\"mi-side\" d=\"m60 43 23-10v42L60 87z\"/><path class=\"mi-face\" d=\"M18 43 39 22 60 43v44H18z\"/><path class=\"mi-roof\" d=\"m12 43 27-29 49 15-5 9-44-13-21 23z\"/><path class=\"mi-window\" d=\"M25 47h13v14H25z\"/><path class=\"mi-detail\" d=\"M31.5 47v14M25 54h13\"/><path class=\"mi-door\" d=\"M43 64h12v23H43z\"/><path class=\"mi-window\" d=\"m68 47 9-4v12l-9 4z\"/></g></svg>", "car": "<svg class=\"motion-icon motion-car\" viewBox=\"0 0 100 100\" aria-hidden=\"true\"><ellipse class=\"mi-shadow\" cx=\"49\" cy=\"83\" rx=\"38\" ry=\"6\"/><g class=\"mi-build\"><path class=\"mi-side\" d=\"m67 28 20-9v57L67 87z\"/><path class=\"mi-face\" d=\"M11 28h56v59H11z\"/><path class=\"mi-roof\" d=\"m11 28 19-9h57l-20 9z\"/><path class=\"mi-glass\" d=\"M18 37h42v35H18z\"/><path class=\"mi-detail\" d=\"M39 37v35\"/></g><g class=\"mi-car\"><path class=\"mi-car-body\" d=\"m20 70 7-11h23l11 11 8 3v10H13V73z\"/><path class=\"mi-glass\" d=\"m29 62-5 8h30l-7-8z\"/><circle cx=\"25\" cy=\"83\" r=\"6\" class=\"mi-wheel\"/><circle cx=\"57\" cy=\"83\" r=\"6\" class=\"mi-wheel\"/><path class=\"mi-detail\" d=\"M16 76h7m37 0h6\"/></g></svg>", "shop": "<svg class=\"motion-icon motion-shop\" viewBox=\"0 0 100 100\" aria-hidden=\"true\"><ellipse class=\"mi-shadow\" cx=\"49\" cy=\"83\" rx=\"35\" ry=\"6\"/><g class=\"mi-build\"><path class=\"mi-side\" d=\"m63 31 19-10v54L63 87z\"/><path class=\"mi-face\" d=\"M17 31h46v56H17z\"/><path class=\"mi-glass\" d=\"M23 47h18v31H23zM47 47h10v40H47z\"/><g class=\"mi-awning\"><path class=\"mi-roof\" d=\"M17 31h46l7 13H10z\"/><path class=\"mi-detail\" d=\"m26 31-3 13m15-13v13m12-13 3 13\"/></g><g class=\"mi-product\"><path d=\"M27 67h10v11H27z\"/><path class=\"mi-detail\" d=\"M29 67v-4h6v4\"/></g></g></svg>"};
  const keys = {'Hotelgruppe':'hotel','Immobilienunternehmen':'house','Autohausgruppe':'car','Showroom / Detailhandel':'shop'};
  const buttons = document.querySelectorAll('[data-sector]');
  const building = document.querySelector('.b2b-explain-building');
  if (!building) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  function play(el) {
    if (reduced.matches) return;
    el.classList.remove('mi-play');
    void el.getBoundingClientRect();
    el.classList.add('mi-play');
  }
  buttons.forEach(button => {
    button.addEventListener('click', () => {
      building.innerHTML = icons[keys[button.dataset.sector]];
      play(button); play(building);
    });
    button.addEventListener('pointerenter', () => play(button));
    button.addEventListener('focus', () => play(button));
  });
  document.querySelectorAll('[data-explain],.b2b-explain-next').forEach(button => button.addEventListener('click', () => play(building)));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { play(entry.target); observer.unobserve(entry.target); }
    }), {threshold:0.6});
    buttons.forEach(button => observer.observe(button));
    observer.observe(building);
  }
})();
