'use strict';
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

function initShopEmbed({viewer, pano, ready, panoSurface, reset, choose}) {
  const get = id => document.getElementById(id);
  const fullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  bindShopDrag(pano, viewer, ready, panoSurface, fullscreen);

  // Reuse the tour's accessible controls and station picker rather than starting a second viewer.
  const toolbar = get('tour-toolbar');
  const top = document.createElement('div');
  top.id = 'hof-top';
  const resetButton = document.createElement('button');
  resetButton.type = 'button';
  resetButton.id = 'hof-origin';
  resetButton.innerHTML = '<b>360°</b> Biottos Lädeli';
  resetButton.title = t('bottle');
  resetButton.setAttribute('aria-label','Biottos Lädeli · 360° · '+t('bottle'));
  resetButton.onclick = reset;
  top.append(resetButton, get('tour-fullscreen'));
  document.body.append(top);
  const order = document.createElement('button');
  order.type = 'button';
  order.id = 'hof-buy';
  order.setAttribute('aria-controls', 'quick-buy');
  order.setAttribute('aria-haspopup', 'dialog');
  order.setAttribute('aria-label', t('buyApple'));
  order.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M5 8h14l1.5 13h-17Z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></svg>';
  order.append(document.createTextNode(TOUR_LANG === 'de' ? 'Bestellen' : t('buy')));
  const strip = document.createElement('div');
  strip.id = 'hof-direction';
  strip.append(get('tour-left'),get('tour-gallery'),get('tour-right'));
  // Keep the remaining controls in the DOM for scene updates and keyboard navigation.
  for (const group of toolbar.querySelectorAll('.tour-control-group')) group.hidden = true;
  toolbar.append(strip, order);
  order.onclick = choose;
  get('quick-buy').addEventListener('close', () => {if (get('stops').hidden === false) get('tour-gallery').click();});
}
