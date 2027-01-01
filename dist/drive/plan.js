(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const de = document.documentElement.lang.startsWith('de');
  const label = (en, german) => de ? german : en;
  const canonical = document.querySelector('link[rel="canonical"]').href;
  const language = byId('lang-switch');
  const alternate = language.href.split('#')[0];
  const feedback = byId('feedback');
  const field = byId('copy-field');
  const months = [...document.querySelectorAll('.month')];
  const day = 86400000;
  // All dates in this January–February pilot use Zurich winter time (UTC+1).
  const end = Date.parse('2027-03-01T00:00:00+01:00');
  const weekends = [...document.querySelectorAll('.slot')].map(link => {
    const date = link.dataset.start;
    const start = Date.parse(date + 'T18:00:00+01:00');
    const first = new Date(start).getUTCDate();
    const month = new Date(start).toLocaleString(de ? 'de-CH' : 'en-GB', {month:'long', timeZone:'Europe/Zurich'});
    const name = label(first + '–' + (first+1), first + '.–' + (first+1) + '.') + ' ' + month + ' 2027';
    return {link, date, start, name, url: canonical + '#' + date};
  });

  let chosen, timer, requested;
  function refresh() {
    const now = Date.now();
    // The compare link scrolls to the planner without changing a deliberate choice.
    if (location.hash !== '#dates') requested = weekends.find(w => '#' + w.date === location.hash);
    const available = weekends.filter(w => now < w.start && now < end);
    const next = requested || available[0];
    const active = available.includes(next) ? next : null;
    if (active !== chosen) {
      feedback.textContent = '';
      field.hidden = true;
      field.value = '';
    }
    chosen = active;
    for (const w of weekends) {
      w.link.hidden = !available.includes(w);
      if (w === chosen) w.link.setAttribute('aria-current', 'true');
      else w.link.removeAttribute('aria-current');
    }
    for (const row of months) row.hidden = !row.querySelector('.slot:not([hidden])');
    for (const part of document.querySelectorAll('[data-active]')) part.hidden = !available.length;
    byId('closed').hidden = !!available.length;
    byId('outdated').hidden = !available.length || !!chosen;
    byId('tools').hidden = !chosen;
    byId('chosen').textContent = chosen ? chosen.name : '';
    const preview = byId('quick-date');
    preview.hidden = !requested;
    preview.textContent = !requested ? '' : chosen
      ? chosen.name + label(' · Select again on DriveLab', ' · Bei DriveLab nochmals wählen')
      : label('This weekend has started. Check the other dates.', 'Dieser Kurs hat begonnen. Prüfe die anderen Termine.');
    language.href = alternate + (requested ? '#' + requested.date : '');
    clearTimeout(timer);
    // Keep an open tab current and stay below the timer's signed integer limit.
    if (available.length) timer = setTimeout(refresh, Math.min(day, available[0].start - now + 50, end - now + 50));
    return chosen;
  }

  for (const w of weekends) {
    w.link.addEventListener('click', event => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      history.pushState(null, '', '#' + w.date);
      event.preventDefault();
      refresh();
    });
  }
  window.addEventListener('hashchange', refresh);
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', refresh);

  byId('share').addEventListener('click', async () => {
    const w = refresh();
    if (!w) return;
    const title = label('First aid in English near Zurich HB', 'Nothelferkurs auf Englisch in Zürich');
    const text = [
      label('Ad', 'Werbung') + ' · ' + title + ' · ' + w.name,
      label('Fri 18:00–21:00 + Sat 08:00–16:00 · Both days required', 'Fr 18:00–21:00 + Sa 08:00–16:00 · Beide Tage obligatorisch'),
      'PH Zürich LAB · Lagerstrasse 2 · CHF 128 · ' + label('English B2+', 'Englisch B2+'),
      label('Check places on DriveLab. SALISEPP earns a commission for paid attendance via the partner link.',
            'Freie Plätze bei DriveLab prüfen. SALISEPP erhält für bezahlte und besuchte Kurse über den Partnerlink eine Provision.')
    ].join('\n');
    feedback.textContent = '';
    field.hidden = true;
    if (navigator.share) {
      try {
        await navigator.share({title, text, url:w.url});
        return;
      } catch (error) {
        if (error.name === 'AbortError' || chosen !== w) return;
      }
    }
    try {
      await navigator.clipboard.writeText(text + '\n' + w.url);
      if (chosen === w) feedback.textContent = label('Course details and link copied.', 'Kursdetails und Link kopiert.');
    } catch {
      if (chosen !== w) return;
      field.value = text.replace(/\n/g, ' · ') + ' ' + w.url;
      field.hidden = false;
      field.focus();
      field.select();
      feedback.textContent = label('Copy the selected text to share.', 'Zum Teilen den markierten Text kopieren.');
    }
  });

  const utc = ms => new Date(ms).toISOString().replace(/[-:]/g,'').slice(0,15) + 'Z';
  byId('calendar').addEventListener('click', () => {
    const w = refresh();
    if (!w) return;
    const stamp = utc(Date.now());
    const hour = 3600000;
    const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SALISEPP DRIVE//Weekend planner//EN'];
    // Friday 18–21 and Saturday 08–16 in Zurich. No organiser or invitations.
    for (const [part, offset, duration] of [[1,0,3],[2,14,8]]) {
      lines.push('BEGIN:VEVENT',
        'UID:drive-' + w.date + '-' + part + '@salisepp.ch',
        'DTSTAMP:' + stamp,
        'DTSTART:' + utc(w.start + offset * hour),
        'DTEND:' + utc(w.start + (offset + duration) * hour),
        'STATUS:TENTATIVE',
        'SUMMARY:' + label('First aid in English', 'Nothelferkurs auf Englisch') + ' (' + part + '/2) · ' + label('Plan only','Vormerkung'),
        'LOCATION:PH Zürich LAB\\, Lagerstrasse 2\\, 8004 Zürich',
        'DESCRIPTION:' + label('No booking. Attend both sessions. Arrive 10 min early.', 'Keine Buchung. Beide Teile besuchen. 10 Min. früher da sein.'),
        'URL:' + w.url,
        'END:VEVENT');
    }
    lines.push('END:VCALENDAR','');
    const url = URL.createObjectURL(new Blob([lines.join('\r\n')], {type:'text/calendar;charset=utf-8'}));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'SALISEPP-DRIVE-' + w.date + '.ics';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    feedback.textContent = label('Calendar file for both days. No place has been booked.', 'Kalenderdatei für beide Tage. Damit ist kein Platz gebucht.');
  });


  // The card only links back to our course finder. A visitor initiates printing.
  const flyerButton = byId('print-card');
  if (flyerButton && typeof window.print === 'function') {
    flyerButton.hidden = false;
    const resetPrint = () => document.body.classList.remove('card-only');
    window.addEventListener('afterprint', resetPrint);
    flyerButton.addEventListener('click', () => {
      refresh();
      if (byId('course-card').hidden) return;
      document.body.classList.add('card-only');
      try { window.print(); } finally { setTimeout(resetPrint, 30000); }
    });
  }
  refresh();
})();
