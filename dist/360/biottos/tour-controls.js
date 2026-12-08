'use strict';

function initTourControls({viewer, names, assetIndex, currentScene, navigate, ready, reducedMotion}) {
  const element = id => document.getElementById(id);
  const controls = element('tour-controls');
  const gallery = element('stops');
  const galleryToggle = element('tour-gallery');
  const collapse = element('tour-collapse');
  const fullscreen = element('tour-fullscreen');
  const last = names.length - 1;

  function label(button, text) {
    button.setAttribute('aria-label', text);
    button.title = text;
  }

  function showGallery(show) {
    gallery.hidden = !show;
    galleryToggle.setAttribute('aria-expanded', String(show));
    if (show) revealCurrent();
  }

  function revealCurrent() {
    if (gallery.hidden) return;
    const thumb = thumbnails[currentScene()];
    const rect = thumb.getBoundingClientRect();
    const viewport = gallery.getBoundingClientRect();
    // Only scroll the filmstrip, including when the tour is embedded on a page.
    const delta = Math.min(0, rect.left - viewport.left) + Math.max(0, rect.right - viewport.right);
    if (delta) gallery.scrollBy({left: delta, behavior: 'instant'});
  }

  const thumbnails = names.map((name, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    label(button, name);
    const image = document.createElement('img');
    image.src = 'vorschaubilder/' + assetIndex[index] + '.jpg';
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    const caption = document.createElement('span');
    caption.textContent = name;
    button.append(image, caption);
    button.addEventListener('click', () => navigate(index));
    gallery.append(button);
    return button;
  });

  galleryToggle.addEventListener('click', () => showGallery(gallery.hidden));
  function setCollapsed(collapsed) {
    if (collapsed) showGallery(false);
    controls.toggleAttribute('data-collapsed', collapsed);
    collapse.setAttribute('aria-expanded', String(!collapsed));
    label(collapse, t(collapsed ? 'expand' : 'collapse'));
  }
  collapse.addEventListener('click', () => setCollapsed(!controls.hasAttribute('data-collapsed')));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
    if (!gallery.hidden) {
      showGallery(false);
      galleryToggle.focus();
    } else if (controls.hasAttribute('data-collapsed')) {
      setCollapsed(false);
      collapse.focus();
    }
  });

  let sceneState = 'loading';
  function renderScene(index, state = sceneState) {
    sceneState = state;
    const loading = state === 'loading';
    controls.setAttribute('aria-busy', String(loading));
    element('previous').disabled = loading || index === 0;
    element('next').disabled = loading || index === last;
    label(element('previous'), t('prev') + (index > 0 ? ': ' + names[index - 1] : ''));
    label(element('next'), t('next') + (index < last ? ': ' + names[index + 1] : ''));
    element('tour-shop').hidden = index !== last;
    thumbnails.forEach((button, i) => {
      button.disabled = loading;
      button.setAttribute('aria-current', i === index ? 'location' : 'false');
    });
    for (const id of ['left', 'right', 'up', 'down', 'zoom-in', 'zoom-out']) {
      element('tour-' + id).disabled = state !== 'ready';
    }
    if (state !== 'ready') stopHold();
    revealCurrent();
  }
  element('previous').addEventListener('click', () => navigate(currentScene() - 1));
  element('next').addEventListener('click', () => navigate(currentScene() + 1));

  const moveCamera = {
    yaw: (delta, duration) => viewer.setYaw(viewer.getYaw() + delta, duration),
    pitch: (delta, duration) => viewer.setPitch(Math.max(-90, Math.min(90, viewer.getPitch() + delta)), duration),
    zoom: (delta, duration) => viewer.setHfov(viewer.getHfov() + delta, duration)
  };

  // A short press moves one step. Holding travels continuously until release.
  let holdTimer = 0, frame = 0;
  function stopHold() {
    clearTimeout(holdTimer);
    cancelAnimationFrame(frame);
  }
  const directions = [
    ['left', 'yaw', -12], ['right', 'yaw', 12], ['up', 'pitch', 10],
    ['down', 'pitch', -10], ['zoom-in', 'zoom', -9], ['zoom-out', 'zoom', 9]
  ];
  for (const [id, axis, step] of directions) {
    const button = element('tour-' + id);
    let held = false;
    button.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary) return;
      stopHold();
      held = false;
      button.setPointerCapture(event.pointerId);
      holdTimer = setTimeout(() => {
        held = true;
        let previous = performance.now();
        const tick = now => {
          const elapsed = Math.min(50, now - previous);
          previous = now;
          if (ready()) moveCamera[axis](step * elapsed / 190, 0);
          frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      }, 280);
    });
    button.addEventListener('lostpointercapture', stopHold);
    button.addEventListener('pointerup', stopHold);
    button.addEventListener('pointercancel', stopHold);
    button.addEventListener('click', event => {
      if (ready() && (!held || event.detail === 0)) moveCamera[axis](step, reducedMotion ? 0 : 180);
      held = false;
    });
  }
  window.addEventListener('blur', stopHold);
  document.addEventListener('visibilitychange', stopHold);

  const page = document.documentElement;
  const request = page.requestFullscreen || page.webkitRequestFullscreen;
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  const embedded = window.self !== window.top;
  let supportsFullscreen = !!(request && exit && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled ?? true));
  const isFullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function fullscreenChanged() {
    const active = isFullscreen();
    fullscreen.setAttribute('aria-pressed', String(active));
    label(fullscreen, t(active ? 'fullExit' : supportsFullscreen ? 'fullEnter' : 'fullOpen'));
    fullscreen.hidden = !supportsFullscreen && !embedded;
    viewer.resize();
  }
  fullscreen.addEventListener('click', async () => {
    if (!supportsFullscreen) {
      window.open(location.href, '_blank', 'noopener,noreferrer');
      return;
    }
    try {
      if (isFullscreen()) await exit.call(document);
      else await request.call(page);
    } catch {
      // A restricted embedding may decline fullscreen even when the API exists.
      supportsFullscreen = false;
      fullscreenChanged();
    }
  });
  document.addEventListener('fullscreenchange', fullscreenChanged);
  document.addEventListener('webkitfullscreenchange', fullscreenChanged);
  fullscreenChanged();
  for (const button of controls.querySelectorAll('button[aria-label]')) {
    button.title = button.getAttribute('aria-label');
  }
  return {renderScene};
}
