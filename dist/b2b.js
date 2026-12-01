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
