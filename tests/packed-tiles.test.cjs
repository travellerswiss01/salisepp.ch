const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync(process.argv[2] || path.join(__dirname, '../dist/360/biottos/packed-tiles.js'), 'utf8');
const base = 'https://example.test/360/biottos/';
const jpeg = Uint8Array.from([255, 216, 255, 217]);
const pack = Uint8Array.from([1, 2, ...jpeg, 3, 4]);
const key = '0/2/f0_0.jpg';
async function fixture(respond) {
  const blobs = [], requests = [];
  class Image extends EventTarget {
    width = 512; height = 512; _src = 'previous-tile.jpg';
    set src(value) {
      this._src = value;
      if (value === 'data:image/jpeg;base64,') {
        this.width = 0; this.height = 0;
        queueMicrotask(() => this.dispatchEvent(new Event('error')));
      } else {
        this.width = 512; this.height = 512;
        queueMicrotask(() => this.dispatchEvent(new Event('load')));
      }
    }
    get src() { return this._src; }
  }
  class TestURL extends URL {
    static createObjectURL(blob) { blobs.push(blob); return 'blob:tile-' + blobs.length; }
    static revokeObjectURL() {}
  }
  const sandbox = {
    window: {}, document: {currentScript: {src: base + 'packed-tiles.js'}, baseURI: base},
    URL: TestURL, AbortController, setTimeout, clearTimeout, TextDecoder, Blob, Event,
    fetch: async (url, options = {}) => {
      requests.push({url: String(url), range: options.headers?.Range});
      if (String(url).endsWith('index.json')) return new Response(JSON.stringify({[key]: [0, 2, 4]}));
      return respond(url, options);
    }
  };
  vm.runInNewContext(source, sandbox);
  async function load(path = 'sz/' + key) {
    const img = new Image();
    const done = new Promise(resolve => {
      img.addEventListener('load', () => resolve({type: 'load', width: img.width, img}));
      img.addEventListener('error', () => resolve({type: 'error', width: img.width, img}));
    });
    sandbox.window.biottosSetTourImage(img, base + path);
    return done;
  }
  return {load, blobs, requests};
}
(async () => {
  let f = await fixture(() => new Response(jpeg, {status: 206, headers: {'Content-Range': 'bytes 2-5/8'}}));
  assert.equal((await f.load()).type, 'load');
  assert.deepEqual(new Uint8Array(await f.blobs[0].arrayBuffer()), jpeg);
  assert.equal(f.requests[1].range, 'bytes=2-5');
  console.log('PASS range-response extracts exact tile');

  f = await fixture(() => new Response(pack, {status: 200}));
  await f.load(); await f.load();
  assert.deepEqual(new Uint8Array(await f.blobs[0].arrayBuffer()), jpeg);
  assert.equal(f.requests.filter(x => x.url.endsWith('.bin')).length, 1);
  console.log('PASS whole-pack response extracts and reuses cache');

  f = await fixture((_, options) => { if (options.headers?.Range) throw Error('range unavailable'); return new Response(pack); });
  assert.equal((await f.load()).type, 'load');
  assert.deepEqual(new Uint8Array(await f.blobs[0].arrayBuffer()), jpeg);
  console.log('PASS range failure recovers from whole pack');

  f = await fixture(() => {throw Error('network unavailable');});
  assert.equal((await f.load()).width, 0);
  assert.equal(f.blobs.length, 0);
  console.log('PASS failed fetch clears recycled image, preventing previous-tile upload');

  f = await fixture(() => new Response(Uint8Array.from([7, 8, 9, 10]), {status: 206, headers: {'Content-Range': 'bytes 2-5/8'}}));
  const broken = await f.load();
  assert.equal(broken.type, 'error'); assert.equal(broken.width, 0);
  console.log('PASS corrupt tile fails without painting old image');

  f = await fixture(() => {throw Error('should not fetch');});
  const first = await f.load('sz/0/1/f0_0.jpg');
  assert.equal(first.img.src, base + 'startbilder/0/f.jpg');
  assert.equal(f.requests.length, 0);
  console.log('PASS first-resolution tile retains direct fast-loading image');

  const product = await f.load('sz/4/3/f2_1.jpg');
  assert.equal(product.img.src, base + 'tisch/3/f2_1.jpg');
  assert.equal(f.requests.length, 0);
  console.log('PASS label detail loads without index or byte ranges');
})().catch(error => { console.error(error); process.exitCode = 1; });
