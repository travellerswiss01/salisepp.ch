// Run from the repository root with Node 20+ and the dev dependency linkedom 0.18.12.
// Uses an isolated test DOM. No network, purchase, database, mail or share activity.
import {parseHTML} from 'linkedom';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const base='dist/chantal';
const read=n=>readFileSync(base+'/'+n,'utf8');
const html=read('index.html');
const {document,window:W}=parseHTML(html);
const language=process.env.LANG_TEST||'de';
let href='https://www.salisepp.ch/chantal/?lang='+language;
const root=document.querySelector('#root');
const listeners={};
const origin=new URL(href);
const on=(name,cb)=>{(listeners[name]??=[]).push(cb)};
const mql=q=>({matches: q.includes('max-width'),addEventListener(){}});
W.HTMLElement.prototype.scrollIntoView=()=>{};
W.HTMLElement.prototype.showModal=function(){this.open=true;this.setAttribute('open','')};
W.HTMLElement.prototype.close=function(){this.open=false;this.removeAttribute('open')};
W.HTMLElement.prototype.pause=function(){this.paused=true};
W.HTMLElement.prototype.play=async function(){this.paused=false};
class FormData{
 constructor(form){this.items=[...form.querySelectorAll('input,textarea')].map(e=>[e.name,e.value||''])}
 [Symbol.iterator](){return this.items[Symbol.iterator]()}
}
let offers={};let shared;let online=true;
let now=Date.parse('2026-12-31T12:00:00+01:00');
class TestDate extends Date { constructor(...args){super(...(args.length?args:[now]))} static now(){return now} }
const env={Date:TestDate,console,document,URL,URLSearchParams,FormData,AbortController,Event:W.Event,
 HTMLVideoElement:W.HTMLVideoElement,matchMedia:mql,setTimeout,clearTimeout,setInterval:()=>1,clearInterval(){},
 location:origin,navigator:{userAgent:'Mozilla/5.0 (Android)',share:async v=>{shared=v}},
 history:{pushState(a,b,u){origin.href=u},replaceState(a,b,u){origin.href=u}},addEventListener:on,scrollTo(){},
 fetch:async()=>({ok:online,json:async()=>({offers})})};
env.window=env;
const ctx=vm.createContext(env);
for (const n of ['season.js','edition.js','stage.js','sphere.js','concert.js']) vm.runInContext(read(n),ctx,{filename:n});
vm.runInContext(html.split('<script>').pop().split('</script>')[0],ctx,{filename:'index.html'});
const q=(s)=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const fire=s=>{const b=q(s); assert(b,'No such button '+s);b.dispatchEvent(new W.Event('click',{bubbles:true}))};
const click=(s)=>{const b=q(s);assert(b,'No such button '+s);if(b.onclick)b.onclick({target:b});else fire(s)};
const tab=s=>fire('.bottom-app-nav [data-val='+s+']');
const settle=()=>new Promise(resolve=>setTimeout(resolve,1));
assert(q('#home-title'));
assert.match(q('.in-scene').textContent,/Infinity[\s\S]*Brunnen/);
assert.equal(q('.fan').firstElementChild,q('.in-scene'));
assert.equal(q('.in-buy').href,env.Season.shows[0].href);
assert.equal(q('.in-buy').target,'_blank');
assert.match(q('.in-buy').textContent,/CHF 32/);
fire('.ec-ticket');
assert.equal(q('.ec-ticket').getAttribute('aria-pressed'),'true');
fire('.ec-ticket');
assert.equal(q('.ec-ticket').getAttribute('aria-pressed'),'false');
tab('concert');
assert.equal(all('[data-preview-kind]').length,3);
const shops=all('.cs-sale a.cs-button');
assert.deepEqual(shops.map(a=>new URL(a.href).hostname),['eventfrog.ch','eventfrog.ch','pianorevenge.art','www.fauteuil.ch']);
assert.equal(q('.cs-sale small a').href,'tel:+41612612610');
assert.equal(all('.cs-events [datetime]').length,3);
assert.match(q('.tour-memory').textContent,/Snowflakes/);
assert.equal(all('.cs-tour details').length,0);
assert.match(q('.cs-events .cs-code').textContent,/19.*22.*2027/);
assert.match(q('.cs-sale small').textContent,/CHF 48.*CHF 32/);
for(const button of all('[data-share-show]')){
 await button.onclick();
 assert.equal(shared.url,button.closest('article').querySelector('.cs-sale a').href);
 assert.match(shared.text,/Chantal Largier.*2027/s);
}
const share=q('[data-share-show]');
env.navigator.share=undefined;let copied='';
env.navigator.clipboard={writeText:async text=>{copied=text}};
await share.onclick();assert(copied.includes(shops[0].href));
tab('music');
assert.equal(all('.release-card').length,9);
assert.equal(all('.library-section.salon-index li').length,27);
assert.equal(all('.salon details').length,0);
click('.release-card');
assert.match(q('#releasePanel a').href,/life-single/);
click('#pianoShortcut');assert.equal(all('.keytone').length,13);
click('[data-piano=ticket]');
click('.cs-line [data-val=live]');await settle();
click('[data-edition=vip]');q('#cs-buy').onclick({target:q('[data-ask]')});
assert.match(q('#cs-intent').textContent,/VIP/);
q('[name=note]').value='VIP ONLY';q('#cs-form').oninput();
tab('home');tab('offers');assert(!q('#cs-intent').textContent.includes('VIP'));
assert.equal(q('[name=note]').value,'');
const form=q('#cs-form');
Object.defineProperty(form,'elements',{value:{namedItem:n=>q('[name='+n+']')}});
q('[name=note]').value='Family & friends';form.oninput();
const choose=index=>q('#cs-choices').onclick({target:q('[data-enquiry="'+index+'"]')});
choose(1);assert.equal(q('[name=note]').value,'');
choose(0);assert.equal(q('[name=note]').value,'Family & friends');
form.onsubmit({preventDefault(){}});
assert.match(q('#cs-send').href,/^mailto:info@chantallargier.com/);
assert.match(new URL(q('#cs-send').getAttribute('href')).searchParams.get('body'),/Family & friends/);
assert(!q('#cs-send').href.includes('VIP'));
offers={vip:{price:'42.00',url:'https://example.org/vip'},live:{price:'10.00',url:'https://'}};
tab('concert');click('.cs-line [data-val=live]');await settle();
click('[data-edition=vip]');assert.equal(q('#cs-buy a').href,'https://example.org/vip');
q('#cs-player-box').dispatchEvent(new W.Event('toggle'));
click('[data-edition=live]');assert(q('[data-ask]'));
click('[data-edition=vip]');assert.equal(q('#cs-buy a').href,'https://example.org/vip');
online=false;document.dispatchEvent(new W.Event('visibilitychange'));await settle();
assert(q('[data-ask]'));assert(!q('#cs-buy a'));const warning=q('#cs-availability').textContent;
click('[data-edition=live]');assert.equal(q('#cs-availability').textContent,warning);
// Hosted checkout on an authorised merchant account. No browser navigation or live call.
online=true;
const orderPosts=[],redirects=[];
env.crypto=globalThis.crypto;
origin.assign=url=>redirects.push(url);
offers=Object.fromEntries(['live','replay','vip'].map((edition,i)=>[edition,{price:(i+1)+'.50',native:true,
 seller:{legal:'Test Seller',terms:'https://example.org/terms'},salesEnd:'2027-02-01T10:00:00.000Z',
 title:'Local '+edition,delivery:'By email <test>'}]));
env.fetch=async(path,opts)=>{
 if(path.endsWith('/offers'))return {ok:true,json:async()=>({offers,version:18})};
 assert.equal(path,'/api/chantal/checkout');assert.equal(opts.credentials,'omit');
 orderPosts.push(JSON.parse(opts.body));return {ok:true,json:async()=>({url:'https://checkout.stripe.com/c/pay/fixture'})}
};
tab('live');await settle();
for(const k of ['live','replay','vip']){
 click('[data-edition='+k+']');
 assert.equal(q('#cs-offer-title').textContent,'Local '+k);assert(!q('#cs-seller').hidden);
 assert.equal(q('#hall-description').textContent,'By email <test>');
 const btn=q('#cs-buy [data-buy]');assert(btn);
 const p=q('#cs-buy').onclick({target:btn});assert(btn.disabled);
 await q('#cs-buy').onclick({target:btn});await p;
 assert(!btn.disabled);assert.equal(orderPosts.at(-1).edition,k);assert.equal(orderPosts.at(-1).price,offers[k].price);
 assert.equal(orderPosts.at(-1).version,18);assert.equal(orderPosts.at(-1).locale,language);
 assert.match(orderPosts.at(-1).ref,/^[a-f0-9]{32}$/);
}
assert.equal(redirects.length,3);assert.equal(orderPosts.length,3);
offers={vip:{price:'12.00',url:'https://buy.stripe.com/test_offline'}};
tab('live');await settle();click('[data-edition=vip]');assert(q('[data-ask]'));
now=Date.parse('2027-02-13T19:01:00+01:00');tab('concert');
assert(!q('.cs-events .cs-sale a').classList.contains('cs-gold'));
now=Date.parse('2027-04-15T12:00:00+02:00');tab('home');assert.match(q('.cs-next').textContent,/Festival.*Paris/);
now=Date.parse('2027-04-23T12:00:00+02:00');tab('concert');assert.equal(all('.cs-events article').length,1);
now=Date.parse('2027-04-29T12:00:00+02:00');tab('home');tab('concert');assert.equal(all('.cs-events article').length,0);
console.log('Chantal Studio',language,'passed');

// Private VIP activation and OAuth redirect handling, isolated from the fan view.
{
 const {document:studio}=parseHTML('<main id="host"></main>');
 const host=studio.querySelector('#host'),calls=[],navigations=[];
 const proto=Object.getPrototypeOf(studio.createElement('form'));
 const previous=Object.getOwnPropertyDescriptor(proto,'elements');
 Object.defineProperty(proto,'elements',{configurable:true,get(){
  const nodes=[...this.querySelectorAll('input,textarea,button')];
  nodes.namedItem=n=>this.querySelector('[name="'+n+'"]');return nodes;
 }});
 const c={document:studio,URL,URLSearchParams,addEventListener(){},removeEventListener(){},confirm:()=>true,
  location:{assign:dest=>navigations.push(dest)}};
 c.window=c;
 const run=vm.createContext(c);
 for(const name of ['atelier.js','vip.js'])vm.runInContext(read('atelier/'+name),run,{filename:name});
 const find=sel=>host.querySelector(sel),field=n=>find('[name="'+n+'"]');
 const fill=values=>Object.entries(values).forEach(([name,value])=>{
  const input=field(name);
  if(typeof value==='boolean')input.checked=value;else input.value=value;
  input.closest('form').oninput({target:input})
 });
 const send=(sel='.cv-form')=>find(sel).onsubmit({preventDefault(){}});
 const start={version:3,offers:{live:{},replay:{},vip:{}},stripe:{configured:false,issue:'setup'},checkoutReady:false};
 const ok={...start,checkoutReady:true,stripe:{configured:true,connected:true,details:true,card:true,twint:true,payouts:true,issue:'ready'}};
 let cleanup,stored,fail=0,authUrl='',refreshed;
 function open(initial,result=''){
  cleanup?.();stored=structuredClone(initial);calls.length=0;fail=0;
  cleanup=c.VipStudio.mount(host,{initial,result,orderList:n=>n.append('Direct orders'),logout:async()=>{},
   request:async(path,payload)=>{
    calls.push({path,payload});
    if(fail)throw {status:fail};
    if(path==='connect')return {url:authUrl};
    if(path==='session')return refreshed||stored;
    if(path==='profile')return {...stored,stripe:{...stored.stripe,details:true,profile:payload}};
    assert.equal(path,'vip');
    const vp=payload.action==='pause'?stored.offers.vip:payload;
    stored={...stored,version:stored.version+1,offers:{...stored.offers,vip:{...vp,active:payload.action==='publish'}}};
    return stored
   }
  })
 }
 open(start,'connected');
 assert.match(find('.cv-banner').textContent,/nicht bestätigt/);
 assert(find('[data-connect]').hidden&&find('.cv-route').hidden&&!find('[data-link]').hidden);
 fill({price:'9,50',days:'3'});
 for(const url of ['https://buy.stripe.com/test_abc','https://checkout.stripe.com/c/pay/mock','https://buy.stripe.com.unknown.invalid/order']){
  fill({url,confirmed:true});await send();assert.equal(calls.length,0);
 }
 const url='https://buy.stripe.com/fixtureOnly';
 fill({url});await send();assert.equal(calls.length,0);
 fill({confirmed:true});await send();
 assert.deepEqual(JSON.parse(JSON.stringify(calls[0])),{path:'vip',payload:{version:3,action:'publish',price:'9.50',days:3,native:false,url,confirmed:true}});
 assert(find('[data-draft]').hidden);await find('[data-draft]').onclick();assert.equal(calls.length,1);
 await find('[data-pause]').onclick();
 assert.deepEqual(JSON.parse(JSON.stringify(calls.at(-1).payload)),{version:4,action:'pause'});
 open(ok);assert(find('[data-link]').hidden);assert.equal(find('.cv-checks').children.length,4);
 fill({price:'0.49',days:'7',confirmed:true});await send();assert.equal(calls.length,0);
 fill({price:'5000.01',confirmed:true});await send();assert.equal(calls.length,0);
 fill({price:'0.50',days:'91',confirmed:true});await send();assert.equal(calls.length,0);
 fill({days:'1'});await find('[data-draft]').onclick();
 assert.equal(calls[0].payload.action,'draft');assert.equal(calls[0].payload.confirmed,false);
 assert.match(find('[data-delivery]').textContent,/1 Tag per E-Mail/);
 fill({confirmed:true});await send();
 assert.equal(calls.length,2);assert.equal(calls[1].payload.native,true);assert.equal(calls[1].payload.url,'');
 find('[data-screen=all]').onclick();find('[data-edit=vip]').onclick();
 assert(!find('[data-id=vip] [data-optional]').hidden);assert(!find('[data-id=vip]').hidden);
 find('[data-screen=orders]').onclick();assert.match(host.textContent,/Direct orders/);
 open({...start,offers:{vip:{price:'25.00',title:'Special',delivery:'Custom',active:true,url}}});
 fill({days:'3',confirmed:true});await send();assert.equal(calls.length,0);
 fill({overwrite:true});await send();assert.equal(calls.length,1);
 const connectable={...start,stripe:{configured:true,connected:false,issue:'connect'}};
 open(connectable);
 assert(!find('[data-connect]').hidden);assert(!find('.cv-profile').hidden);
 fill({legal:'Private Testdaten, Musterstrasse 1, 1234 Testort',terms:'https://example.org/?test=1',profileConfirmed:true});
 await send('.cv-pro-form');assert.equal(calls.length,0);
 fill({terms:'https://example.org/terms',profileConfirmed:true});await send('.cv-pro-form');
 assert.equal(calls[0].path,'profile');assert.equal(calls[0].payload.confirmed,true);
 for(const u of ['https://connect.stripe.com.invalid/oauth/authorize','http://connect.stripe.com/oauth/authorize','https://connect.stripe.com/other']){
  authUrl=u;await find('[data-connect]').onclick();assert.equal(navigations.length,0)
 }
 authUrl='https://connect.stripe.com/oauth/authorize?state=mock';
 await find('[data-connect]').onclick();assert.deepEqual(navigations,[authUrl]);
 open(connectable,'cancelled');assert.match(find('.cv-banner').textContent,/abgebrochen/);
 refreshed=ok;await find('[data-refresh]').onclick();assert(find('[data-link]').hidden);
 fill({days:'7',price:'19.90',confirmed:true});fail=409;await send();
 assert(find('[data-publish]').disabled&&!find('[data-reload]').hidden);
 cleanup();assert(!host.firstChild);
 if(previous)Object.defineProperty(proto,'elements',previous);else delete proto.elements;
 console.log('Private VIP, seller profile, link fallback, OAuth and conflict handling passed.');
}

