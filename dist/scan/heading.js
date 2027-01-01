/* One reference frame per scan. No compass calibration or geolocation needed. */
(function () {
  'use strict';
  const rad = Math.PI / 180;
  const normal = 'deviceorientation', absolute = 'deviceorientationabsolute';

  window.trackHeading = function (callback) {
    let stopped = false, source = '', yaw, last, timer, pending;

    function receive(event) {
      if (stopped || (source && event.type !== source)) return;
      const {alpha, beta, gamma} = event;
      if (![alpha, beta, gamma].every(Number.isFinite)) return;

      // Prefer the relative gyro stream. Some Android browsers only supply
      // absolute events. Mixing both would jump between different norths.
      if (!source && event.type === absolute) {
        pending = event;
        if (timer === undefined) timer = setTimeout(() => {
          if (!source && !stopped) {
            source = absolute;
            receive(pending);
          }
        }, 400);
        return;
      }
      source = event.type;
      const a = alpha * rad, b = beta * rad, g = gamma * rad;
      const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b);
      const sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g);

      // W3C Device Orientation, Appendix A.1: Rz Rx Ry applied to the
      // rear camera's -Z vector. Alpha alone jumps near upright phones.
      const east = -ca * sg - sa * sb * cg;
      const north = -sa * sg + ca * sb * cg;
      const horizontal = Math.hypot(east, north);
      const pitch = Math.atan2(-cb * cg, horizontal) / rad;
      const valid = horizontal > 0.1;
      if (valid) {
        const heading = Math.atan2(east, north) / rad;
        // A succession of signed shortest arcs gives continuous turns.
        yaw = last === undefined ? heading : yaw + ((heading - last + 540) % 360 - 180);
        last = heading;
      }

      // Project vertical onto the screen's current right and top axes.
      const info = window.screen && window.screen.orientation;
      const angle = (info && Number.isFinite(info.angle) ? info.angle : window.orientation || 0) * rad;
      const rightZ = -cb * sg, topZ = sb;
      const roll = Math.atan2(topZ * Math.sin(angle) - rightZ * Math.cos(angle),
                              topZ * Math.cos(angle) + rightZ * Math.sin(angle)) / rad;
      callback({yaw: yaw === undefined ? 0 : yaw, pitch, roll, valid});
    }

    function start() {
      if (stopped) return;
      window.addEventListener(normal, receive);
      window.addEventListener(absolute, receive);
    }
    const Orientation = window.DeviceOrientationEvent;
    if (Orientation && typeof Orientation.requestPermission === 'function') {
      // iOS requires the request to run within the originating tap.
      try {
        Orientation.requestPermission().then(result => {
          if (result === 'granted') start();
        }).catch(() => {});
      } catch (_) { /* no samples: the scanner offers manual capture */ }
    } else start();

    return function stop() {
      stopped = true;
      clearTimeout(timer);
      window.removeEventListener(normal, receive);
      window.removeEventListener(absolute, receive);
    };
  };
})();
