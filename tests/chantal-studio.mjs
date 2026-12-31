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
 history:{pushState(a,b,u){origin.href=u}},addEventListener:on,scrollTo(){},
 fetch:async()=>({ok:online,json:async()=>({offers})})};
env.window=env;
const ctx=vm.createContext(env);
for (const n of ['season.js','stage.js','sphere.js','concert.js']) vm.runInContext(read(n),ctx,{filename:n});
vm.runInContext(html.split('<script>').pop().split('</script>')[0],ctx,{filename:'index.html'});
const q=(s)=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const fire=s=>{const b=q(s); assert(b,'No such button '+s);b.dispatchEvent(new W.Event('click',{bubbles:true}))};
const click=(s)=>{const b=q(s);assert(b,'No such button '+s);if(b.onclick)b.onclick({target:b});else fire(s)};
const tab=s=>fire('.bottom-app-nav [data-val='+s+']');
const settle=()=>new Promise(resolve=>setTimeout(resolve,1));
assert(q('#home-title'));
assert.match(q('.cs-next').textContent,/Infinity.*Brunnen/);
tab('concert');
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
