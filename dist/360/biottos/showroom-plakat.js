/* The three corners are measured on the right cube face of the bottle table.
   Using its original image plane keeps the print flush with the wall at any zoom. */
(() => {
  'use strict';
  const faceSize = 720;
  const corners = [[72, 47], [195, 48], [72, 220]];
  const product = 'https://biottoslaedeli.myshopify.com/products/apfelbalsamico?variant=53952274006282';
  const art = new URL('apfelbalsamico-plakat.webp', document.currentScript.src);
  const width = 210, height = 297, rad = Math.PI / 180;

  function mount(stage, viewer, signal) {
    const link = document.createElement('a');
    link.className = 'showroom-product-poster';
    link.href = product;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.hidden = true;
    const img = document.createElement('img');
    img.src = art.href;
    img.alt = 'Biottos Lädeli · Apfelbalsamico · 100 ml · CHF 9.90';
    img.draggable = link.draggable = false;
    link.append(img);
    stage.append(link);
    let start, dragged = false;
    link.addEventListener('pointerdown', event => {
      start = [event.clientX, event.clientY];
      dragged = false;
    });
    link.addEventListener('pointerup', event => {
      if (start) dragged = Math.hypot(event.clientX-start[0], event.clientY-start[1]) > 8;
      start = null;
    });
    link.addEventListener('pointercancel', () => { dragged = true; start = null; });
    link.addEventListener('click', event => {
      if (dragged && event.detail) event.preventDefault();
      dragged = false;
    });

    let frame, previous = '';
    function position() {
      const w = stage.clientWidth, h = stage.clientHeight;
      // The still fallback uses the original right face, fitted as a square.
      const yaw = viewer ? viewer.getYaw() : 90, pitch = viewer ? viewer.getPitch() : 0;
      const fov = viewer ? viewer.getHfov() : 90;
      const state = [w, h, yaw, pitch, fov].join('|');
      if (previous === state) return;
      previous = state;
      const focal = viewer ? w / (2 * Math.tan(fov * rad / 2)) : Math.min(w,h) / 2;
      const cy = Math.cos(yaw*rad), sy = Math.sin(yaw*rad);
      const cp = Math.cos(pitch*rad), sp = Math.sin(pitch*rad);
      function project([u,v]) {
        const y = 1-2*v/faceSize, z = 1-2*u/faceSize;
        const forward = sy + cy*z, depth = sp*y + cp*forward;
        return [w/2*depth + focal*(cy-sy*z), h/2*depth - focal*(cp*y-sp*forward), depth];
      }
      const [origin, right, bottom] = corners.map(project);
      const far = right.map((value,i) => value+bottom[i]-origin[i]);
      const points = [origin, right, bottom, far];
      if (!w || !h || points.some(p => p[2] <= 0.07) ||
          points.every(p => p[0] < 0) || points.every(p => p[0] > w*p[2]) ||
          points.every(p => p[1] < 0) || points.every(p => p[1] > h*p[2])) {
        link.hidden = true;
        return;
      }
      const column = (end, size) => [(end[0]-origin[0])/size,(end[1]-origin[1])/size,0,(end[2]-origin[2])/size];
      const matrix = [...column(right,width),...column(bottom,height),0,0,1,0,origin[0],origin[1],0,origin[2]];
      link.style.transform = 'matrix3d('+matrix.join(',')+')';
      link.hidden = false;
    }
    function animate() {
      if (signal.aborted || !link.isConnected) return;
      position();
      frame = requestAnimationFrame(animate);
    }
    const observer = new ResizeObserver(position);
    observer.observe(stage);
    if (viewer) animate(); else position();
    signal.addEventListener('abort', () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      link.remove();
    }, {once:true});
  }
  window.biottosShowroomPoster = {scene: '5000d6454b7a8528', mount};
})();
