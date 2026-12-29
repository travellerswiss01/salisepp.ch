(() => {
  'use strict';
  if (document.documentElement.dataset.privateInvite === 'true') {
    // The house and courtyard use the same renderer. Only the active tour needs a WebGL context.
    window.addEventListener('private-tour-closed', () => {
      const courtyard = new URL('./', location.href);
      courtyard.searchParams.set('lang', document.documentElement.lang);
      location.replace(courtyard);
    }, {once:true});
    return;
  }
  for (const src of ['preise.js','tour-recovery.js?v=4-compact','packed-tiles.js?v=4-tisch',
    'tour-controls.js?v=2-loading',
    ...(document.documentElement.classList.contains('shop-embed') ? ['einbettung.js?v=3-garten'] : []),
    'hof.js?v=44-garten','tiny-world.js?v=1','tag-nacht.js?v=2']) {
    const script = document.createElement('script');
    script.async = false;
    script.src = src;
    document.body.append(script);
  }
})();
