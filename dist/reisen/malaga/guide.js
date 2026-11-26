document.documentElement.classList.add('js');
const player = document.getElementById('player');
const screen = document.getElementById('film');
const statusMessage = document.getElementById('player-status');
const playlist = './movie/film.m3u8';
let stream;
let pendingSeek = null;

function playbackError() {
  statusMessage.textContent = 'Der Film lässt sich hier gerade nicht abspielen. Die Reisestationen und den Hostel-Tipp findest du weiter unten.';
  statusMessage.hidden = false;
}
function startAt(seconds) {
  pendingSeek = seconds;
  screen.classList.add('playing');
  statusMessage.hidden = true;
  if (window.Hls?.isSupported() && !stream) {
    stream = new Hls({startPosition: seconds});
    stream.on(Hls.Events.ERROR, (_event, data) => {
      if (data.fatal) playbackError();
    });
    stream.loadSource(playlist);
    stream.attachMedia(player);
  } else if (!stream && !player.canPlayType('application/vnd.apple.mpegurl')) {
    playbackError();
    return;
  }
  if (player.readyState >= HTMLMediaElement.HAVE_METADATA) {
    player.currentTime = seconds;
    pendingSeek = null;
  }
  player.play().catch(() => {
    // The native controls remain available if the browser requires another gesture.
  });
  screen.scrollIntoView({block: 'start'});
  player.focus({preventScroll: true});
}
player.addEventListener('loadedmetadata', () => {
  if (pendingSeek !== null) {
    player.currentTime = pendingSeek;
    pendingSeek = null;
  }
});
player.addEventListener('playing', () => { statusMessage.hidden = true; });
player.addEventListener('error', () => {
  if (screen.classList.contains('playing')) playbackError();
});
document.querySelectorAll('[data-seek]').forEach(control => {
  control.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    startAt(Number(control.dataset.seek));
  });
});
document.getElementById('booking').addEventListener('click', () => {
  window.dataLayer?.push({event: 'hostel_booking_click', guide: 'malaga', property: 'good_vibes_only'});
});
