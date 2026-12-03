'use strict';

// A 360° photograph has one optical centre. Both eyes use the same view;
// sharing the live renderer also shares its full-resolution tiles and input.
function initTourStereo({viewer, assetIndex, currentScene}) {
  const eye = document.getElementById('tour-eye');
  const panorama = viewer.getContainer();
  const originalPlace = document.createComment('tour panorama');
  panorama.before(originalPlace);

  const copy = {
    de: ['VR-Doppelansicht · Zum Umsehen ziehen', 'Mit Handybewegung umsehen'],
    en: ['VR split view · Drag to look around', 'Look around with device motion'],
    fr: ['Vue VR double · Faites glisser pour regarder', 'Regarder en bougeant le téléphone'],
    it: ['Vista VR doppia · Trascina per guardarti intorno', 'Guarda muovendo il telefono'],
    es: ['Vista VR doble · Arrastra para mirar alrededor', 'Mirar moviendo el teléfono'],
    ar: ['عرض واقع افتراضي مزدوج · اسحب للنظر حولك', 'انظر حولك بتحريك الهاتف'],
    pt: ['Vista VR dupla · Arrasta para olhar à volta', 'Olhar movendo o telemóvel'],
    tr: ['Çift VR görünümü · Etrafa bakmak için sürükleyin', 'Telefonu hareket ettirerek etrafa bak']
  }[TOUR_LANG];

  const screen = document.createElement('dialog');
  screen.id = 'tour-stereo';
  screen.setAttribute('aria-label', t('eyeEnter'));
  screen.innerHTML = '<div class="stereo-right" aria-hidden="true"></div>' +
    '<div class="stereo-input" aria-hidden="true"></div>' +
    '<span class="stereo-focus left" aria-hidden="true"></span><span class="stereo-focus right" aria-hidden="true"></span>' +
    '<span class="stereo-hint"></span><div class="stereo-actions"><button type="button" class="stereo-motion" aria-pressed="false"></button>' +
    '<button type="button" class="stereo-exit" autofocus>×</button></div>';
  document.body.append(screen);
  const right = screen.querySelector('.stereo-right');
  const surface = screen.querySelector('.stereo-input');
  const closeButton = screen.querySelector('.stereo-exit');
  const motion = screen.querySelector('.stereo-motion');
  closeButton.setAttribute('aria-label', t('eyeExit'));
  closeButton.title = t('eyeExit');
  screen.querySelector('.stereo-hint').textContent = copy[0];
  motion.textContent = copy[1];
  motion.hidden = !window.isSecureContext || !window.DeviceOrientationEvent ||
    !matchMedia('(pointer: coarse)').matches;

  let releaseMirror;
  let drag = null;
  let originalFov;
  let motionGeneration = 0;
  let stopMotion = () => { ++motionGeneration; };
  const setEyeActive = active => {
    eye.setAttribute('aria-pressed', String(active));
    eye.setAttribute('aria-label', t(active ? 'eyeExit' : 'eyeEnter'));
  };
  const headset = createTourHeadset(() => assetIndex[currentScene()], () => viewer.getYaw(), setEyeActive);

  // The WebGL drawing buffer can be cleared as soon as a frame is presented.
  // Copy it directly after render, without an extra render or a tile request.
  function mirrorFrames() {
    const renderer = viewer.getRenderer();
    const render = renderer.render;
    const source = renderer.getCanvas();
    const world = panorama.querySelector('.pnlm-world');
    let copyFrame;
    if (world) {
      // Pannellum's CSS 3D fallback uses six transformed canvas faces.
      const twin = world.cloneNode(true);
      right.append(twin);
      const faces = Array.from(world.children);
      const twins = Array.from(twin.children);
      faces.forEach((face, i) => twins[i].getContext('2d').drawImage(face, 0, 0));
      copyFrame = () => faces.forEach((face, i) => {
        twins[i].style.transform = face.style.transform;
      });
    } else {
      const twin = document.createElement('canvas');
      right.append(twin);
      const context = twin.getContext('2d', {alpha: false});
      copyFrame = () => {
        if (!source.width || !source.height) return;
        if (twin.width !== source.width) twin.width = source.width;
        if (twin.height !== source.height) twin.height = source.height;
        context.drawImage(source, 0, 0);
      };
    }
    renderer.render = function (...args) {
      const result = render.apply(this, args);
      copyFrame();
      return result;
    };
    return () => {
      renderer.render = render;
      right.replaceChildren();
    };
  }

  function open() {
    if (screen.open || !viewer.isLoaded() || !viewer.getRenderer()) return;
    originalFov = viewer.getHfov();
    setEyeActive(true);
    viewer.stopMovement();
    screen.prepend(panorama);
    screen.showModal();
    releaseMirror = mirrorFrames();
    viewer.setHfov(78, 0);
    viewer.resize();
    closeButton.focus({preventScroll: true});
  }

  function close() {
    headset.end();
    if (!screen.open) return;
    releaseMirror();
    stopMotion();
    setEyeActive(false);
    drag = null;
    originalPlace.after(panorama);
    screen.close();
    viewer.setHfov(originalFov, 0);
    viewer.resize();
    eye.focus({preventScroll: true});
  }

  eye.addEventListener('click', async () => {
    if (headset.active) { headset.end(); return; }
    if (!viewer.isLoaded() || headset.pending) return;
    if (!await headset.start()) open();
  });
  closeButton.addEventListener('click', close);
  // Some touch browsers suppress the first synthetic click after a panorama
  // drag. Handle a release inside the close button in that same gesture.
  closeButton.addEventListener('touchend', event => {
    const touch = event.changedTouches[0];
    if (!touch || document.elementFromPoint(touch.clientX, touch.clientY) !== closeButton) return;
    event.preventDefault();
    close();
  }, {passive: false});
  screen.addEventListener('cancel', event => { event.preventDefault(); close(); });
  viewer.on('scenechange', close);
  viewer.on('error', close);
  panorama.addEventListener('webglcontextlost', close, true);

  surface.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    stopMotion();
    surface.setPointerCapture(event.pointerId);
    drag = {x: event.clientX, y: event.clientY, yaw: viewer.getYaw(), pitch: viewer.getPitch()};
  });
  surface.addEventListener('pointermove', event => {
    if (!drag || !event.isPrimary) return;
    const scale = viewer.getHfov() / Math.max(1, panorama.clientWidth);
    viewer.lookAt(drag.pitch + (event.clientY - drag.y) * scale,
      drag.yaw - (event.clientX - drag.x) * scale, undefined, 0);
  });
  surface.addEventListener('lostpointercapture', () => { drag = null; });
  screen.addEventListener('keydown', event => {
    const angles = {ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 8], ArrowDown: [0, -8]};
    const step = angles[event.key];
    if (!step) return;
    event.preventDefault();
    viewer.lookAt(viewer.getPitch() + step[1], viewer.getYaw() + step[0], undefined, 0);
  });

  motion.addEventListener('click', async () => {
    if (motion.getAttribute('aria-pressed') === 'true') { stopMotion(); return; }
    const generation = ++motionGeneration;
    try {
      const api = window.DeviceOrientationEvent;
      if (typeof api.requestPermission === 'function' && await api.requestPermission() !== 'granted') return;
      if (!screen.open || generation !== motionGeneration) return;
      let initialHeading;
      const startYaw = viewer.getYaw();
      // The camera points out of the back of the phone. Applying the W3C
      // Z-X'-Y'' rotation to that direction also works in landscape.
      const rad = Math.PI / 180;
      function orient(event) {
        if ([event.alpha, event.beta, event.gamma].some(value => !Number.isFinite(value))) return;
        const a = event.alpha * rad, b = event.beta * rad, g = event.gamma * rad;
        const x = -Math.cos(a) * Math.sin(g) - Math.sin(a) * Math.sin(b) * Math.cos(g);
        const y = -Math.sin(a) * Math.sin(g) + Math.cos(a) * Math.sin(b) * Math.cos(g);
        const z = -Math.cos(b) * Math.cos(g);
        const heading = Math.atan2(x, y) / rad;
        if (initialHeading === undefined) initialHeading = heading;
        viewer.lookAt(Math.asin(Math.max(-1, Math.min(1, z))) / rad,
          startYaw + heading - initialHeading, undefined, 0);
      }
      motion.setAttribute('aria-pressed', 'true');
      window.addEventListener('deviceorientation', orient);
      stopMotion = () => {
        ++motionGeneration;
        window.removeEventListener('deviceorientation', orient);
        motion.setAttribute('aria-pressed', 'false');
        stopMotion = () => { ++motionGeneration; };
      };
    } catch {
      motion.setAttribute('aria-pressed', 'false');
    }
  });
}

// Immersive headsets supply a projection and tracked pose per eye. Smartphones
// without an immersive runtime continue to use the split viewer above.
function createTourHeadset(photo, yaw, stateChanged) {
  const xr = navigator.xr;
  let supported = false, pending = false, session = null;
  xr?.isSessionSupported('immersive-vr').then(value => { supported = value; }).catch(() => {});

  async function start() {
    if (!supported) return false;
    pending = true;
    try {
      const active = await xr.requestSession('immersive-vr');
      session = active;
      const surface = document.createElement('canvas');
      const gl = surface.getContext('webgl', {alpha: false, depth: false, xrCompatible: true});
      let ended = false;
      const end = () => {
        ended = true;
        if (session === active) session = null;
        stateChanged(false);
        // This context belongs only to the headset. The tour keeps its own.
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
      };
      active.addEventListener('end', end, {once: true});
      if (!gl) throw Error('WebGL unavailable');
      const layer = new XRWebGLLayer(active, gl, {alpha: false, depth: false, stencil: false});
      active.updateRenderState({baseLayer: layer});
      const [space, scene] = await Promise.all([
        active.requestReferenceSpace('local'),
        prepareHeadsetScene(gl, photo(), () => ended)
      ]);
      if (ended) return true;
      const startYaw = yaw() * Math.PI / 180;
      let offset;
      function renderFrame(_time, frame) {
        if (ended) return;
        active.requestAnimationFrame(renderFrame);
        const pose = frame.getViewerPose(space);
        if (!pose) return;
        if (offset === undefined) {
          const basis = pose.transform.matrix;
          offset = startYaw - Math.atan2(-basis[8], basis[10]);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
        for (const view of pose.views) {
          const port = layer.getViewport(view);
          if (!port) continue;
          gl.viewport(port.x, port.y, port.width, port.height);
          scene.draw(view, offset);
        }
      }
      active.requestAnimationFrame(renderFrame);
      stateChanged(true);
      return true;
    } catch {
      if (session) await session.end().catch(() => {});
      return false;
    } finally {
      pending = false;
    }
  }
  return {
    start,
    end() { session?.end().catch(() => {}); },
    get active() { return Boolean(session); },
    get pending() { return pending; }
  };
}

async function prepareHeadsetScene(gl, photo, ended) {
  const program = gl.createProgram();
  const vertexShader = 'attribute vec2 pos; varying vec2 xy; void main() { xy = pos; gl_Position = vec4(pos, 0., 1.); }';
  const fragmentShader = `
    precision mediump float;
    varying vec2 xy;
    uniform mat4 eyePose;
    uniform vec4 lens;
    uniform vec2 turn;
    uniform samplerCube panorama;
    void main() {
      vec3 ray = mat3(eyePose) * vec3((xy + lens.zw) / lens.xy, -1.);
      vec3 d = vec3(ray.x, ray.y, -ray.z);
      gl_FragColor = textureCube(panorama, vec3(turn.y*d.x + turn.x*d.z, d.y, turn.y*d.z - turn.x*d.x));
    }`;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentShader]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('Headset renderer unavailable');
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'pos');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const cube = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_CUBE_MAP, cube);
  for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, axis, gl.CLAMP_TO_EDGE);
  for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, filter, gl.LINEAR);
  const pose = gl.getUniformLocation(program, 'eyePose');
  const lens = gl.getUniformLocation(program, 'lens');
  const turn = gl.getUniformLocation(program, 'turn');
  const faces = ['r', 'l', 'u', 'd', 'f', 'b'];
  const image = url => new Promise((resolve, reject) => {
    const tile = new Image();
    tile.onload = () => resolve(tile);
    tile.onerror = reject;
    window.biottosSetTourImage(tile, url);
  });
  function upload(images) {
    if (ended()) return;
    images.forEach((face, i) => gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, 0,
      gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, face));
  }
  upload(await Promise.all(faces.map(face => image('startbilder/' + photo + '/' + face + '.jpg'))));
  // Upgrade the entire cubemap together. The smaller originals stay visible
  // if the higher-resolution images cannot be fetched.
  async function refine() {
    const canvases = [];
    for (const face of faces) {
      if (ended()) return;
      const panel = document.createElement('canvas');
      panel.width = panel.height = 1024;
      const ctx = panel.getContext('2d');
      await Promise.all([0, 1, 2, 3].map(async index => {
        const x = index % 2, y = Math.floor(index / 2);
        const tile = await image('sz/' + photo + '/2/' + face + y + '_' + x + '.jpg');
        ctx.drawImage(tile, x * 512, y * 512);
      }));
      canvases.push(panel);
    }
    upload(canvases);
  }
  if (!ended()) refine().catch(() => {});
  return {
    draw(view, offset) {
      const p = view.projectionMatrix;
      gl.uniformMatrix4fv(pose, false, view.transform.matrix);
      gl.uniform4f(lens, p[0], p[5], p[8], p[9]);
      gl.uniform2f(turn, Math.sin(offset), Math.cos(offset));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
}
