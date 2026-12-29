'use strict';
// Keep cap and shadow in frame. Fullscreen retains the wider, centred view.
function shopFov(width, height, atBottle, fullscreen = false) {
  const scale = atBottle ? (fullscreen ? .57 : .42) : .75;
  const degrees = 2 * Math.atan(scale * width / Math.max(1, height)) * 180 / Math.PI;
  return Math.max(30, Math.min(112, degrees));
}

// Measured from the original front cube face. The garden starts to the
// right of -13.7 degrees. Move the camera, never the photo or its hit area.
function shopBottleYaw(hfov, fullscreen = false) {
  if (fullscreen) return -2.62;
  return Math.max(-2.62, Math.min(16, hfov / 2 - 13.7));
}

// The embedded view hands vertical touch gestures to the surrounding page.
// The standalone viewer retains Pannellum's own pan, pinch and zoom handlers.
function bindShopDrag(surface, camera, isReady, isSurface, fullscreen) {
  let drag;
  const clear = () => { drag = null; surface.classList.remove('dragging'); };
  surface.addEventListener('pointerdown', event => {
    clear();
    if (!isReady() || !event.isPrimary || event.button !== 0 || !isSurface(event)) return;
    drag = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      horizontalOnly: event.pointerType !== 'mouse' && !fullscreen(),
      yaw: camera.getYaw(), pitch: camera.getPitch(), degrees: camera.getHfov() / Math.max(1, surface.clientWidth)
    };
    surface.setPointerCapture?.(event.pointerId);
  });
  surface.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId || !isReady()) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.moving) {
      if (Math.hypot(dx, dy) <= 8) return;
      if (drag.horizontalOnly && Math.abs(dx) <= Math.abs(dy)) { clear(); return; }
      drag.moving = true;
      camera.stopMovement();
      surface.classList.add('dragging');
    }
    camera.setYaw(drag.yaw - dx * drag.degrees, 0);
    if (!drag.horizontalOnly) camera.setPitch(Math.max(-85, Math.min(85, drag.pitch + dy * drag.degrees)), 0);
  });
  for (const type of ['pointerup','lostpointercapture','pointercancel']) {
    surface.addEventListener(type, event => { if (drag?.id === event.pointerId) clear(); });
  }
  window.addEventListener('blur', clear);
  camera.on('scenechange', clear);
}

// Pannellum's non-WebGL viewer uses 512 px faces. Keep its camera, CSS size
// and padded seam intact. Swap only after all original tiles are decoded.
async function loadShopFace(pano, atBottle) {
  if (!atBottle() || navigator.connection?.saveData) return;
  const face = pano.querySelector('canvas.pnlm-fface');
  if (!face || face.width !== 516 || face.dataset.detail) return;
  face.dataset.detail = 'loading';
  try {
    const tiles = await Promise.all(Array.from({length:16}, async (_, i) => {
      const tile = new Image();
      tile.src = 'tisch/3/f' + Math.floor(i / 4) + '_' + (i % 4) + '.jpg';
      await tile.decode();
      return tile;
    }));
    if (!atBottle() || !face.isConnected) return;
    const detail = face.cloneNode(false);
    detail.width = detail.height = face.width * 4;
    const ctx = detail.getContext('2d');
    ctx.drawImage(face, 0, 0, detail.width, detail.height);
    tiles.forEach((tile, i) => ctx.drawImage(tile, 8 + (i % 4) * 512, 8 + Math.floor(i / 4) * 512));
    detail.dataset.detail = 'ready';
    face.replaceWith(detail);
  } catch {
    // A missing tile must never interrupt the working low-resolution tour.
  } finally {
    delete face.dataset.detail;
  }
}

function initShopEmbed({viewer, pano, ready, panoSurface, reset, choose, atBottle}) {
  const get = id => document.getElementById(id);
  const fullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  bindShopDrag(pano, viewer, ready, panoSurface, fullscreen);
  viewer.on('load', () => loadShopFace(pano, atBottle));

  // Reuse the tour's accessible controls and station picker rather than starting a second viewer.
  const toolbar = get('tour-toolbar');
  const resetButton = document.createElement('button');
  resetButton.type = 'button';
  resetButton.id = 'hof-origin';
  resetButton.innerHTML = '<span>360°</span><svg aria-hidden="true" viewBox="0 0 42 13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 2C-6 10 39 14 40 5.5Q40 3 35 2M17 6l4 4-4 2"/></svg>';
  resetButton.title = TOUR_LANG === 'de' ? 'Zurück zur Flasche' : t('bottle');
  resetButton.setAttribute('aria-label', '360° · '+resetButton.title);
  const gallery = get('tour-gallery');
  const fullscreenButton = get('tour-fullscreen');
  gallery.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>';
  fullscreenButton.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/><path d="M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6"/></svg>';
  const closeGallery = () => {
    if (!get('stops').hidden) gallery.click();
  };
  resetButton.onclick = () => { closeGallery(); reset(); };
  get('stops').addEventListener('click', event => {
    if (event.target.closest('button:not(:disabled)')) {
      closeGallery();
      gallery.focus({preventScroll:true});
    }
  }, true);
  pano.addEventListener('pointerdown', closeGallery);
  const order = document.createElement('button');
  order.type = 'button';
  order.id = 'hof-buy';
  order.setAttribute('aria-controls', 'quick-buy');
  order.setAttribute('aria-haspopup', 'dialog');
  order.setAttribute('aria-label', t('buyApple'));
  order.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M5 8h14l1.5 13h-17Z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></svg>';
  if (TOUR_LANG === 'de') {
    const label = document.createElement('span');
    label.innerHTML = '<span class="hof-product">Balsamico </span>bestellen';
    order.append(label);
  } else {
    order.append(document.createTextNode(t('buy')));
  }
  const strip = document.createElement('div');
  strip.id = 'hof-direction';
  strip.append(resetButton, get('tour-left'), gallery, get('tour-right'), fullscreenButton);
  // Keep the remaining controls in the DOM for scene updates and keyboard navigation.
  for (const group of toolbar.querySelectorAll('.tour-control-group')) group.hidden = true;
  toolbar.append(strip, order);
  order.onclick = () => { closeGallery(); choose(); };
  get('quick-buy').addEventListener('close', closeGallery);
}
