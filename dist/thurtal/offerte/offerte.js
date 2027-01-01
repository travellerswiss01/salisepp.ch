(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const versions = [by('alt'), by('neu')];
  const shots = [...document.querySelectorAll('.shot img')];
  const modal = by('large');
  const viewButtons = [...modal.querySelectorAll('[data-show]')];
  const select = i => {
    versions[i].checked = true;
    if (!modal.open) return;
    by('zoomed').src = shots[i].src;
    by('zoomed').alt = shots[i].alt;
    by('full').href = shots[i].src;
    by('mode').textContent = i ? 'Direktlink · Vorschlag' : 'Heutiger Link';
    viewButtons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
  };

  if (typeof modal.showModal === 'function') {
    document.querySelectorAll('.zoom').forEach((btn, i) => {
      btn.hidden = false;
      btn.addEventListener('click', () => {
        modal.showModal();
        select(i);
      });
    });
    viewButtons.forEach((b, i) => b.addEventListener('click', () => select(i)));
    modal.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const i = Number(e.key === 'ArrowRight');
        select(i);
        viewButtons[i].focus();
      }
    });
    modal.addEventListener('close', () => versions[Number(versions[1].checked)].focus({preventScroll:true}));
    modal.addEventListener('click', e => {
      if (e.target !== modal) return;
      const rect=modal.getBoundingClientRect();
      if (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) modal.close();
    });
  }
  // An intentional horizontal swipe changes the photograph. Leave page scrolling and zoom alone.
  document.querySelectorAll('.shot').forEach(area => {
    let point;
    area.addEventListener('touchstart', e => { point = e.touches.length === 1 ? e.touches[0] : null; }, {passive:true});
    area.addEventListener('touchcancel', () => {point=null;});
    area.addEventListener('touchend', e => {
      if (!point || e.touches.length || !e.changedTouches.length) return;
      const dx=e.changedTouches[0].clientX-point.clientX, dy=e.changedTouches[0].clientY-point.clientY;
      if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.5)) select(Number(dx<0));
      point=null;
    },{passive:true});
  });

  const text = {
    eigen: ['Ich kläre mit dir den Redaktionszugang. Du siehst den Text vor der Veröffentlichung und gibst ihn frei.', 'Wir pflegen unsere Website selbst. Lass uns den Zugang und den Starttermin klären.'],
    agentur: ['Wir stimmen die Aufgaben mit deiner Agentur ab. Mögliche Kosten der Agentur klären wir vor dem Auftrag mit dir.', 'Unsere Agentur pflegt die Website. Lass uns klären, wer welche Änderungen übernimmt und ob für uns weitere Kosten entstehen.'],
    offen: ['Das klären wir vor dem Auftrag. Du brauchst hier keine Zugangsdaten einzugeben.', 'Können wir kurz besprechen, wer die Seite ändern kann und wann wir starten könnten?']
  };
  const form=by('personal');
  function personalize() {
    const expired=Date.now()>=Date.parse('2027-02-01T00:00:00+01:00');
    const [explanation, line] = text[form.elements.pflege.value] || text.offen;
    by('hint').textContent=explanation;
    const topic = expired ? 'Ist deine Offerte TH-01 für den Frauenfelder Ratgeber noch aktuell?' : 'Ich möchte deine Offerte für den Frauenfelder Ratgeber für CHF 490 mit dir besprechen.';
    const content = ['Hoi Sepp','','Danke für den Vergleich. '+topic+' '+line,'','Liebe Grüsse','Monika'].join('\n');
    const suffix=encodeURIComponent(content);
    by('wa').href='https://wa.me/41762552256?text='+suffix;
    by('email').href='mailto:sepp@salisepp.ch?subject='+encodeURIComponent('Thurtal Immobilien · Offerte TH-01')+'&body='+suffix;
    if (expired) {
      by('date').textContent='Gültigkeit am 31. Januar 2027 abgelaufen';
      by('quote').textContent='Die Offerte ist abgelaufen. Frag mich gerne nach den aktuellen Konditionen.';
      document.querySelector('.price span').textContent='Offerte abgelaufen · Preis bitte bestätigen lassen';
    }
  }
  form.addEventListener('change',personalize);
  window.addEventListener('pageshow',personalize);
  personalize();
  form.hidden=false;
})();
