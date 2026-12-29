const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = name => fs.readFileSync(path.join(__dirname, '../dist', name), 'utf8');
const read = dir => source(dir + 'index.html');
const markets = ['', 'en/', 'fr/', 'it/', 'es/', 'pt/', 'ar/', 'tr/'];
const embeds = [...markets,'360-rundgang-immobilien/', 'showroom/'];
const pages = [...embeds,'webdesign-thurgau/','fallstudien/','360/lago/'];

test('Public marketing links and social cards use the photographed tour', () => {
  for (const dir of pages) {
    const html = read(dir);
    assert.doesNotMatch(html,/seevill|\/360\/lago\/|3D-Visualisierung|href="\/showroom\/"|\/360\/biottos\/demo\//i,dir);
    const lang = markets.includes(dir) && dir ? dir.slice(0,-1) : 'de';
    const src = '/360/biottos/?lang=' + lang + '&amp;geschenkplakat=0&amp;v=23#station-4';
    assert.ok(html.includes('href="'+src+'"'), dir);
    if (embeds.includes(dir)) {
      assert.ok(html.includes('src="'+src+'"'), dir);
      assert.ok(html.includes('/360/biottos/startbilder/4/f.jpg'),dir);
      assert.ok(html.includes('/tour-entry.js'),dir);
    }
  }
  assert.match(read(''),/Bünzlimarketing/);
  assert.match(read(''),/Kässli zum Schwitzen/);
});

test('Touch screens keep a full-page tour link, desktop mounts the same tour only once', () => {
  let onChange, mounted = 0;
  const wide = {matches:false, addEventListener(type, cb){onChange=cb}};
  const cover = {hidden:false};
  const template = {content:{firstElementChild:{cloneNode:()=>({remove(){mounted--}})}}};
  const entry = {
    querySelector(selector){return selector === '.tour-start' ? cover : template},
    append(){mounted++},classList:{add(){},remove(){}}
  };
  vm.runInNewContext(source('tour-entry.js'),{matchMedia:()=>wide, document:{querySelectorAll:()=>[entry]}});
  assert.equal(cover.hidden,false);
  assert.equal(mounted,0);
  wide.matches=true; onChange(); onChange();
  assert.equal(mounted,1);
  assert.equal(cover.hidden,true);
  wide.matches=false; onChange();
  assert.equal(mounted,0);
  assert.equal(cover.hidden,false);
});

test('The pictured 500 ml bottle, cart and fallback all lead to Biottos', () => {
  const page = read('360/biottos/');
  const variants = vm.runInNewContext(source('360/biottos/preise.js')+'\nBIOTTOS_BUY');
  const bottle = variants.find(v => v.size === '500 ml');
  assert.ok(page.includes('https://biottoslaedeli.ch/produkte/apfelbalsamico?variant='+bottle.id+'#bestellen'));
  assert.ok(page.includes('https://biottoslaedeli.myshopify.com/cart/'+bottle.id+':1'));
  assert.match(source('360/biottos/bilder.html'), /https:\/\/biottoslaedeli\.ch\/produkte\/apfelbalsamico/);
});
