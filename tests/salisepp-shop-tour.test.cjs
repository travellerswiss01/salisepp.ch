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
    if (markets.includes(dir)) {
      const shopUrl = src.replace('v=23','einbettung=startseite&amp;ansicht=shop');
      assert.ok(html.replace(/&amp;v=[\w-]+#station-4/g,'#station-4').includes('src="'+shopUrl+'"'), dir);
      assert.equal((html.match(/<iframe[^>]+einbettung=startseite/g)||[]).length, 1, dir);
      assert.doesNotMatch(html,/<template class="tour-embed">/);
    } else if (embeds.includes(dir)) {
      assert.ok(html.includes('src="'+src+'"'), dir);
      assert.ok(html.includes('/360/biottos/startbilder/4/f.jpg'),dir);
      assert.ok(html.includes('/tour-entry.js'),dir);
    }
  }
  assert.match(read(''),/Bünzlimarketing/);
  assert.match(read(''),/Kässli zum Schwitzen/);
});

test('Property pages keep their separate cover behaviour', () => {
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

test('German hero contains a live iframe outside links and collapsed panels', () => {
  const section = read('').split('id="salisepp-positionierung"')[1].split('</section>')[0];
  const frame = section.split('<figure id="biottos-rundgang"')[1].split('</figure>')[0];
  assert.ok(frame.includes('loading="eager"'));
  assert.doesNotMatch(frame.split('<iframe')[0].replace(/<figcaption>[\s\S]*?<\/figcaption>/,''),/<a\s|<template|<details/);
  assert.match(frame,/einbettung=startseite.+#station-4/);
  assert.match(source('360/biottos/einbettung.css'),/touch-action:pan-y pinch-zoom/);
});

test('A single business enquiry opens directly under the real shop, with an email fallback', () => {
  const html = read('');
  const hero = html.split('id="salisepp-positionierung"')[1].split('</section>')[0];
  assert.match(hero, /Dreh mich mit dem Finger[\s\S]*?<\/figcaption>\s*<iframe/);
  assert.match(hero, /<\/figure>\s*<details [^>]*id="standort-anfrage">\s*<summary>[\s\S]*?360°-Rundgang anfragen[\s\S]*?<\/summary>\s*<div data-callback-quiz="tour"><a [^>]*href="mailto:sepp@salisepp.ch/);
  assert.equal(html.match(/id="standort-anfrage"/g).length,1);
  assert.equal(html.match(/data-callback-quiz="tour"/g).length,1);
  assert.match(html, /href="#standort-anfrage" data-quiz-start="tour"/);
});

function dragHarness({type='touch', full=false}={}) {
  const handlers = {}, camera = {
    x:0, y:0, getYaw(){return this.x},getHfov:()=>72,getPitch(){return this.y},
    setPitch(y){this.y=y},setYaw(x){this.x=x},stopMovement(){},on(){},
  };
  const pano = {clientWidth:360,classList:{remove(){},add(){}},addEventListener(key,fn){handlers[key]=fn}};
  const ctx={window:{addEventListener(){}}};
  vm.runInNewContext(source('360/biottos/einbettung.js'),ctx);
  ctx.bindShopDrag(pano,camera,()=>true,()=>true,()=>full);
  const event=(name,x=0,y=0)=>handlers[name]({pointerId:5,isPrimary:true,button:0,pointerType:type,clientX:x,clientY:y});
  event('pointerdown',100,100);
  return {event,camera};
}
test('A tap or vertical scroll does not rotate. A swipe turns the tour, then releasing stops it.', () => {
  const {event,camera}=dragHarness();
  event('pointermove',105,102); event('pointerup',105,102);
  assert.equal(camera.x,0);
  event('pointerdown',100,100); event('pointermove',101,148);event('pointermove',200,201);
  assert.equal(camera.x,0); assert.equal(camera.y,0);
  event('pointerdown',100,100);event('pointermove',250,105);
  assert.equal(camera.x,-30);assert.equal(camera.y,0);
  event('pointercancel');event('pointermove',320,100);assert.equal(camera.x,-30);
  event('pointerdown',200,100);event('pointermove',50,110);event('pointerup');event('pointermove',20,100);
  assert.equal(camera.x,0);
});
test('Fullscreen and mouse drag permit vertical rotation',()=>{
  for (const options of [{type:'mouse'},{full:true}]) {
    const {event,camera}=dragHarness(options);
    event('pointermove',200,200);
    assert.equal(camera.x,-20);assert.equal(camera.y,20);
  }
});
test('Tapping the bottle opens sizes directly only in the inline shop',()=>{
  const code=source('360/biottos/hof.js');
  const scope={shopEmbed:true,bottleFocusing:false,busy:false,current:4,last:4,
    document:{hidden:false,querySelector:()=>null}, reduced:true,
    chooseSize:()=>scope.opened='sizes',openProduct:()=>scope.opened='product'};
  vm.runInNewContext(code.slice(code.indexOf('function activateBottle()'),code.indexOf('function setTracePath(')),scope);
  scope.activateBottle();assert.equal(scope.opened,'sizes');
  scope.shopEmbed=false;scope.activateBottle();assert.equal(scope.opened,'product');
});

test('The garden framing keeps the bottle selectable and fullscreen centres it', () => {
  const scope = {};
  vm.runInNewContext(source('360/biottos/einbettung.js'), scope);
  const hof = source('360/biottos/hof.js');
  const geometry = hof.slice(hof.indexOf('const tracePx'), hof.indexOf('// Ink boundary')) +
    hof.slice(hof.indexOf('function projectObject'), hof.indexOf('function updatePoster'));
  const outline = vm.runInNewContext(geometry + '\noutline', scope);
  const start = hof.slice(hof.indexOf('function sceneFov('),hof.indexOf('function pin('));
  Object.assign(scope,{shopEmbed:true,starts:[],last:4});
  vm.runInNewContext(start,scope);
  for (const [width, height, full=false] of [[280,314],[320,318],[352,367],[366,361],[625,536],[712,546],[390,740,true],[675,525,true],[844,326,true]]) {
    scope.pano={clientWidth:width,clientHeight:height};
    scope.shopFullscreen=()=>full;
    scope.setBottleStart();
    const [yaw,pitch] = scope.starts[4];
    const fov = scope.sceneFov(4);
    const points = scope.projectObject(outline, yaw, pitch, fov, width, height);
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    const fraction = (Math.max(...ys) - Math.min(...ys)) / height;
    if (full) {
      assert.ok(fraction > .52 && fraction < .63);
      assert.ok(Math.abs((Math.min(...xs) + Math.max(...xs)) / 2 - width / 2) < 3);
      assert.ok(Math.min(...ys) > .16 * height && Math.max(...ys) < .84 * height);
    } else {
      assert.ok(fraction > .75 && fraction < .83);
      assert.ok(Math.min(...xs) > .12 * width && Math.max(...xs) < .44 * width);
      assert.ok(Math.min(...ys) > .09 * height && Math.max(...ys) < .93 * height);
      // The bins end at x=185 on the original 512 px front face.
      const edge = [260,300].map(y=>[Math.atan2(185-256,256),Math.atan2(256-y,Math.hypot(185-256,256))]);
      assert.ok(scope.projectObject(edge,yaw,pitch,fov,width,height).every(([x])=>x<0));
    }
    assert.equal(scope.projectObject(outline, yaw + 180, pitch, fov, width, height), null);
  }
  const css = source('360/biottos/einbettung.css');
  assert.match(css, /#bottle-line,#bottle-gloss,#bottle-spark\{visibility:hidden\}/);
  assert.doesNotMatch(css, /#bottle-edge[^}]*display:none/);
});

test('Non-WebGL viewers keep their current face on failure or navigation and use real tiles on success', async () => {
  const drawn = [];
  let replacement, fail = true, active = true;
  const face = {
    width:516, dataset:{}, isConnected:true,
    cloneNode:()=>({dataset:{},getContext:()=>({drawImage:(...args)=>drawn.push(args)})}),
    replaceWith:node=>{replacement=node;}
  };
  const pano={querySelector:()=>face};
  const scope={navigator:{connection:{}},Image:class {
    async decode(){if(fail && this.src==='tisch/3/f2_1.jpg')throw Error('offline');}
  }};
  vm.runInNewContext(source('360/biottos/einbettung.js'),scope);
  const load=()=>scope.loadShopFace(pano,()=>active);
  await load();
  assert.equal(replacement,undefined);
  fail=false;
  const pending=load();
  active=false;
  await pending;
  assert.equal(replacement,undefined);
  active=true;
  scope.navigator.connection.saveData=true;
  await load();
  assert.equal(replacement,undefined);
  scope.navigator.connection.saveData=false;
  await load();
  assert.equal(replacement.width,2064);
  assert.equal(drawn.length,17);
  assert.equal(drawn[0][0],face);
  for (const [image,x,y] of drawn.slice(1)) {
    assert.equal(image.src,'tisch/3/f'+((y-8)/512)+'_'+((x-8)/512)+'.jpg');
  }
});

test('The embedded product uses the original front tiles through 2048 px', () => {
  const index = JSON.parse(source('360/biottos/packs/index.json'));
  const root = path.join(__dirname, '../dist/360/biottos');
  const packs = new Map();
  for (const level of [2,3]) {
    const side = 2 ** (level-1);
    for(let y=0;y<side;y++) for(let x=0;x<side;x++){
      const key = level+'/f'+y+'_'+x+'.jpg';
      const [id,offset,bytes] = index['4/'+key];
      if (!packs.has(id)) packs.set(id, fs.readFileSync(path.join(root, 'packs/tiles-'+String(id).padStart(2,'0')+'.bin')));
      assert.deepEqual(fs.readFileSync(path.join(root,'tisch',key)),packs.get(id).subarray(offset,offset+bytes));
    }
  }
});
