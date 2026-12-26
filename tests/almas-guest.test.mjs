import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chatURL,monarca,incoming,folio,fresh,currency,message} from '../dist/almas-viajeras/pilot.mjs';
import {tours} from '../dist/almas-viajeras/catalog.mjs';
test('Instagram entry and known tour selection',()=>{
 const trips=[monarca,...tours];
 for(const t of trips)assert.equal(incoming('?viaje='+t.id,trips).tour,t.id);
 assert.deepEqual(incoming('?viaje=monarca&utm_source=Instagram&utm_campaign=monarca20',trips),{tour:'monarca',source:'instagram',campaign:'monarca20'});
 assert.deepEqual(incoming('?viaje=unknown&utm_source=555&utm_campaign=+5215555555555',trips),{tour:'catalogo',source:'otro',campaign:'organico'});
});
test('Official wa.me URL round trip without any external call',()=>{
 const ref=folio(fresh()),body=message(monarca,2,'','Metro Oceanía',ref),url=new URL(chatURL(body));
 assert.match(ref,/^AV-[A-F0-9]{12}$/);
 assert.equal(url.origin+url.pathname,'https://wa.me/5215534946067');
 assert.equal(url.searchParams.get('text'),body);
 for(const item of ['2 lugares','20 de febrero','Metro Oceanía',ref])assert.ok(body.includes(item));
 assert.doesNotMatch(body.split(" · Folio")[0],/20[23][0-9]/);
 assert.equal(currency(2*1150),'$2,300 MXN');
 assert.equal(currency(2*500),'$1,000 MXN');
});
test('Singular, optional dates and no tracking without opt-in',()=>{
 for(const t of tours) {
  const body=message(t,1,'2027-02-08','');
  assert.ok(body.includes('un lugar'));assert.match(body,/8 de febrero de 2027/);
  assert.ok(!body.includes('Folio'));assert.ok(!body.includes('Metro'));
  assert.ok(message(t,1,'','').includes('próxima salida'));
 }
});
