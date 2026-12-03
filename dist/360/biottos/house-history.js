'use strict';

// The original photograph is from Maischhausen 912–2012, 2nd expanded edition
// (2014), printed p. 80 / PDF p. 41, by Helgard Bozian-Stralau and
// Florian Jacot-Descombes. Its capture date is not specified.
// Two calibrated facade planes share the house corner. The current roof and
// surroundings remain visible; no historical pixels have been generated.
function initHouseHistory({viewer, screenRays, projectSurface, invalidate, language, reducedMotion}) {
  const words = {
    de: ['Heute', 'Früher', 'Historische Fassade · Dach und Hof heute', 'Foto einblenden', 'Originalfoto', 'Chronik Maischhausen, S. 80', 'Foto wird geladen …', 'Das historische Foto konnte nicht geladen werden. Bitte nochmals versuchen.'],
    en: ['Today', 'Then', 'Historic facade · present-day roof and courtyard', 'Photo opacity', 'Original photo', 'Maischhausen chronicle, p. 80', 'Loading photo …', 'The historic photo could not be loaded. Please try again.'],
    fr: ['Aujourd’hui', 'Autrefois', 'Façade ancienne · toit et cour actuels', 'Opacité de la photo', 'Photo originale', 'Chronique de Maischhausen, p. 80', 'Chargement de la photo …', 'La photo ancienne n’a pas pu être chargée. Veuillez réessayer.'],
    it: ['Oggi', 'Un tempo', 'Facciata storica · tetto e cortile attuali', 'Opacità della foto', 'Foto originale', 'Cronaca di Maischhausen, p. 80', 'Caricamento della foto …', 'Impossibile caricare la foto storica. Riprova.'],
    es: ['Hoy', 'Antes', 'Fachada histórica · tejado y patio actuales', 'Opacidad de la foto', 'Foto original', 'Crónica de Maischhausen, p. 80', 'Cargando foto …', 'No se pudo cargar la foto histórica. Inténtalo de nuevo.'],
    ar: ['اليوم', 'قديماً', 'الواجهة التاريخية · السقف والساحة الحاليان', 'شفافية الصورة', 'الصورة الأصلية', 'تاريخ Maischhausen، ص. 80', 'جارٍ تحميل الصورة …', 'تعذّر تحميل الصورة التاريخية. يرجى المحاولة مجدداً.'],
    pt: ['Hoje', 'Antigamente', 'Fachada histórica · telhado e pátio atuais', 'Opacidade da foto', 'Foto original', 'Crónica de Maischhausen, p. 80', 'A carregar a foto …', 'Não foi possível carregar a foto histórica. Tente novamente.'],
    tr: ['Bugün', 'Eskiden', 'Tarihî cephe · bugünkü çatı ve avlu', 'Fotoğraf görünürlüğü', 'Orijinal fotoğraf', 'Maischhausen kroniği, s. 80', 'Fotoğraf yükleniyor …', 'Tarihî fotoğraf yüklenemedi. Lütfen tekrar deneyin.']
  };
  const copy = words[language] || words.de;
  const byId = id => document.getElementById(id);
  const panel = byId('house-history-controls');
  const layer = byId('house-history-layer');
  const today = byId('house-history-today');
  const then = byId('house-history-then');
  const details = byId('house-history-details');
  const opacity = byId('house-history-opacity');
  const status = byId('house-history-status');
  today.textContent = copy[0]; then.textContent = copy[1];
  byId('house-history-caption').textContent = copy[2];
  byId('house-history-opacity-label').textContent = copy[3];
  byId('house-history-original').textContent = copy[4];
  byId('house-history-source').textContent = copy[5];
  byId('house-history-more-label').textContent = ({de:'Foto & Quelle',en:'Photo & source',fr:'Photo et source',it:'Foto e fonte',es:'Foto y fuente',ar:'الصورة والمصدر',pt:'Foto e fonte',tr:'Fotoğraf ve kaynak'})[language] || 'Foto & Quelle';

  // Homographies map the original 612×428 image into a 1363×936 reference
  // panorama at yaw 35°, pitch 10°, HFOV 85°. A one-pixel overlap at the
  // shared corner avoids a hairline gap after browser rasterisation.
  const calibration = [
    {
      bounds: [87, 5, 147, 365],
      polygon: [[144,5],[233,94],[234,370],[100,358],[101,174],[87,170]],
      h: [2.7098982183068734,-0.3013292802909529,143.5395010173434,0.14381170422335252,1.349969869561053,108.447174134447,0.00035670620187387854,-0.00044412792140648485,1]
    },
    {
      bounds: [231, 94, 300, 276],
      polygon: [[231,94],[531,177],[530,352],[232,370]],
      h: [1.600163344655992,-0.14437027009076417,452.70421232464855,0.3897025403181471,1.6581269269557704,42.02440195985363,0.0006901933640685297,-0.000248794195069747,1]
    }
  ];
  const planes = calibration.map(({bounds, polygon, h}) => {
    const [left, top, width, height] = bounds;
    const surface = document.createElement('div');
    surface.className = 'history-facade'; surface.hidden = true;
    surface.style.width = width + 'px'; surface.style.height = height + 'px';
    surface.style.clipPath = 'polygon(' + polygon.map(([x,y]) =>
      ((x-left)/width*100) + '% ' + ((y-top)/height*100) + '%').join(',') + ')';
    const image = document.createElement('img');
    image.alt = ''; image.width = 612; image.height = 428;
    image.draggable = false; image.decoding = 'async';
    image.style.left = -left + 'px'; image.style.top = -top + 'px';
    surface.append(image); layer.append(surface);
    const corners = [[left,top],[left+width,top],[left+width,top+height],[left,top+height]];
    const target = corners.map(([x,y]) => {
      const d = h[6]*x+h[7]*y+h[8];
      return [(h[0]*x+h[1]*y+h[2])/d,(h[3]*x+h[4]*y+h[5])/d];
    });
    return {surface, image, width, height, rays: screenRays(target,35,10,85)};
  });

  let enabled = false, ready = false, loading = false, amount = 1;
  let pendingLink = new URL(location.href).searchParams.get('zeitreise') === '1';
  let loadPromise;
  function loadPhoto() {
    if (!loadPromise) loadPromise = Promise.all(planes.map(({image}) => new Promise((resolve,reject) => {
      image.onload = resolve; image.onerror = reject;
      image.src = 'geschichte/spezereien-original.png';
      if (image.complete && image.naturalWidth) resolve();
    }))).then(() => {ready = true;}).catch(error => {loadPromise = null; throw error;});
    return loadPromise;
  }
  function reflect() {
    today.setAttribute('aria-pressed', String(!enabled));
    then.setAttribute('aria-pressed', String(enabled));
    then.disabled = loading;
    then.setAttribute('aria-busy', String(loading));
    details.hidden = !enabled;
    layer.style.opacity = String(amount);
    byId('house-history-value').textContent = Math.round(amount*100) + '%';
    invalidate();
  }
  function remember() {
    const url = new URL(location.href);
    if (enabled) url.searchParams.set('zeitreise','1');
    else url.searchParams.delete('zeitreise');
    history.replaceState(null,'',url.href);
  }
  function focusHouse(animate) {
    const pano = byId('panorama');
    // Fit both facades and the gable on portrait and wide landscape screens.
    const fit = 2*Math.atan(pano.clientWidth/pano.clientHeight*Math.tan(Math.PI/6))*180/Math.PI;
    viewer.lookAt(10,35,Math.max(70,Math.min(115,fit)),animate&&!reducedMotion?650:0);
  }
  async function showHistory(animate = true) {
    if (loading) return;
    enabled = true; loading = !ready; status.textContent = ready?'':copy[6];
    reflect();
    try {
      await loadPhoto();
      // A switch to Today or another station while loading must win.
      if (enabled && viewer.getScene() === 's0') focusHouse(animate);
      status.textContent = '';
    } catch {
      if (enabled) {enabled = false; status.textContent = copy[7];}
    } finally {
      loading = false; remember(); reflect();
    }
  }
  today.onclick = () => {enabled=false; status.textContent=''; remember(); reflect();};
  then.onclick = () => {
    if (enabled && ready) focusHouse(true);
    else showHistory();
  };
  opacity.addEventListener('input', () => {amount=Number(opacity.value)/100; reflect();});

  return {
    get active() {return enabled && ready && amount>0;},
    render(yaw, available) {
      panel.hidden = !available;
      layer.hidden = !available || !enabled || !ready;
      for (const {surface,rays,width,height} of planes)
        projectSurface(yaw,surface,rays,width,height,available&&enabled&&ready);
    },
    onLoad() {
      if (pendingLink && viewer.getScene() === 's0') {
        pendingLink = false;
        showHistory(false);
      }
    }
  };
}
