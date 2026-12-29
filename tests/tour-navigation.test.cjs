const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = name => fs.readFileSync(path.join(__dirname, '../dist/360/biottos/', name), 'utf8');

class Element {
  hidden = true;
  disabled = false;
  attributes = new Map();
  children = [];
  listeners = {};
  setAttribute(key, value) { this.attributes.set(key, value); }
  getAttribute(key) { return this.attributes.get(key); }
  addEventListener(name, listener) { this.listeners[name] = listener; }
  append(...children) { this.children.push(...children); }
  querySelectorAll() { return []; }
  click() { if (!this.disabled) this.listeners.click?.({detail: 1}); }
}

test('navigation exposes loading, preserves boundary buttons, and permits recovery after failure', () => {
  const elements = new Map();
  const element = id => elements.get(id) || (elements.set(id, new Element()), elements.get(id));
  const visited = [];
  let current = 3;
  const window = {addEventListener() {}};
  window.self = window.top = window;
  const scope = {
    document: {
      getElementById: element, createElement: () => new Element(),
      addEventListener() {}, documentElement: {}
    },
    window, t: value => value, clearTimeout, cancelAnimationFrame() {},
    location: {href: 'https://example.test/360/biottos/'},
  };
  vm.runInNewContext(source('tour-controls.js'), scope);
  const controls = scope.initTourControls({
    viewer: {resize() {}}, names: ['A', 'B', 'C', 'D', 'E'], assetIndex: [0, 1, 2, 3, 4],
    currentScene: () => current, navigate: index => visited.push(index),
    ready: () => true, reducedMotion: true
  });
  controls.renderScene(current, 'loading');
  assert.equal(element('tour-controls').getAttribute('aria-busy'), 'true');
  assert.equal(element('next').disabled, true);
  assert.equal(element('previous').disabled, true);
  element('next').click();
  assert.deepEqual(visited, []);
  assert.ok(element('stops').children.every(button => button.disabled));

  controls.renderScene(current, 'ready');
  assert.equal(element('tour-controls').getAttribute('aria-busy'), 'false');
  element('next').click();
  assert.deepEqual(visited, [4]);
  assert.equal(element('tour-left').disabled, false);
  current = 4;
  controls.renderScene(current);
  assert.equal(element('next').disabled, true);
  assert.equal(element('previous').disabled, false);

  controls.renderScene(current, 'failed');
  assert.equal(element('previous').disabled, false);
  assert.equal(element('tour-left').disabled, true);
  element('stops').children[4].click();
  assert.deepEqual(visited, [4, 4]);
});

test('station four starts final scene once; loading is synchronous and failed scene can be retried', () => {
  const hof = source('hof.js');
  const goSource = hof.slice(hof.indexOf('function go('), hof.indexOf('const controls = initTourControls'));
  const events = [];
  const scope = {
    current: 3, busy: false, loadFailed: false,
    names: ['A', 'B', 'C', 'D', 'E'], starts: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4]],
    route: [0, 1, 2, 4, 5], floorMarks: [], sceneFov: () => 70, reduced: false,
    cancelBottle() {}, alignArrows() {}, t: value => value,
    tourState: state => events.push(state),
    viewer: {loadScene: id => events.push(id), lookAt: () => events.push('lookAt')}
  };
  vm.runInNewContext(goSource, scope);
  scope.go(4);
  assert.equal(scope.busy, true);
  assert.deepEqual(events, ['loading', 's4']);
  scope.go(4);
  assert.deepEqual(events, ['loading', 's4']);
  scope.current = 4;
  scope.loadFailed = true;
  scope.go(4);
  assert.deepEqual(events, ['loading', 's4', 'loading', 's4']);
  assert.equal(scope.loadFailed, false);
  scope.busy = false;
  scope.viewer.loadScene = () => { throw new Error('Renderer unavailable'); };
  scope.failTour = () => { scope.loadFailed = true; events.push('failed'); };
  scope.go(3);
  assert.equal(scope.loadFailed, true);
  assert.equal(events.at(-1), 'failed');
});

test('personal stable recovery activates compact renderer while retaining the guest entry', () => {
  const rescue = new Element();
  const status = {dataset: {state: 'failed'}};
  const timers = [];
  const scope = {
    URL, location: {
      href: 'https://example.test/360/biottos/?demo=monika&einladung=guest-test&haus=1&lang=de&qualitaet=stabil#station-2',
      replace() { throw new Error('Personal demo must not auto-redirect'); }
    },
    document: {
      getElementById: id => id === 'feedback' ? status : rescue,
      documentElement: {lang: 'de'}, body: {dataset: {}}
    },
    MutationObserver: class {observe() {}},
    setTimeout: callback => timers.push(callback), clearTimeout() {}
  };
  vm.runInNewContext(source('tour-recovery.js'), scope);
  const target = new URL(rescue.href);
  assert.equal(target.searchParams.get('ansicht'), 'kompakt');
  assert.equal(target.searchParams.get('demo'), 'monika');
  assert.equal(target.searchParams.get('einladung'), 'guest-test');
  assert.equal(target.searchParams.get('haus'), '1');
  assert.equal(target.hash, '#station-2');
  assert.equal(target.searchParams.has('qualitaet'), false);
  assert.equal(timers.length, 0);
});


test('private room navigation identifies destinations and position in French and German', () => {
  const house = source('hauszugang.js');
  const helper = house.slice(house.indexOf('function describeRoomNavigation('), house.indexOf('  function activateHouse('));
  const scope = {};
  vm.runInNewContext(helper, scope);
  const scenes = [{names:{de:'Wohnstube',fr:'Salon'}},{names:{de:'Küche',fr:'Cuisine'}},{names:{de:'Showroom'}}];
  const first = scope.describeRoomNavigation(scenes,0,'fr',['','','','Précédent','Suivant']);
  assert.equal(first.heading,'Salon · 1 / 3');
  assert.equal(first.previous,'Précédent');
  assert.equal(first.next,'Suivant: Cuisine');
  const last = scope.describeRoomNavigation(scenes,2,'de',['','','','Vorher','Weiter']);
  assert.equal(last.heading,'Showroom · 3 / 3');
  assert.equal(last.previous,'Vorher: Küche');
  assert.equal(last.next,'Weiter');
  assert.equal(scope.describeRoomNavigation(scenes,2,'fr',['','','','Précédent','Suivant']).heading,'Showroom · 3 / 3');
});
