// Fixed same-origin Swissduo gateway. Forward only the fields used by the game.
const backend = 'https://lugano-duo.biottoslaedeli.chatgpt.site/api/';
const allowed = /^(?:checkout|pass|duo|feedback|lightning|bitcoin(?:\/(?:renew|status))?|photo\/(?:list|mine|theirs|delete|put\/(?:[0-9]|1[01])))$/;
const privateHeaders = {'cache-control':'private, no-store', 'x-content-type-options':'nosniff'};
const result = (data,status) => Response.json(data,{status,headers:privateHeaders});
const fail = status => result({},status);
export async function onRequest({request}) {
  const url = new URL(request.url);
  if (!['https://www.salisepp.ch','https://salisepp.ch'].includes(url.origin)) return fail(404);
  const target = url.pathname.slice('/lugano/api/'.length);
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin && !(origin === 'null' && request.headers.get('Sec-Fetch-Site') === 'same-origin')) return fail(403);
  if (request.headers.get('Sec-Fetch-Site') === 'cross-site') return fail(403);
  const check = target === 'status' && request.method === 'GET';
  if (!check && !allowed.test(target)) return fail(404);
  if (!check && request.method !== 'POST') return fail(405);
  const headers = new Headers({'Origin':url.origin});
  if (!check) {
    for(const key of ['content-type','X-Duo-Pass','X-Duo-Checkout']) {
      const field=request.headers.get(key);
      if(field) headers.set(key,field);
    }
    const limit=target.startsWith('photo/put/')?524288:4096;
    if(Number(request.headers.get('content-length'))>limit)return fail(413);
  }
  try {
    const upstream=await fetch(backend+(check?'pass':target),{
      method:'POST',headers,body:check?null:request.body,redirect:'error'
    });
    if(check) {
      // Unauthenticated pass checks are read-only and always rejected by the game.
      const ok=upstream.status===400&&(await upstream.json()).error==='invalid';
      return result({service:'Swissduo',online:ok},ok?200:503);
    }
    const type=upstream.headers.get('Content-Type')||'';
    if(!/^application\/json\b|^image\/jpeg\b/i.test(type))return fail(502);
    return new Response(upstream.body,{status:upstream.status,headers:{
      ...privateHeaders,'Content-Type':type,'Content-Security-Policy':"default-src 'none'; sandbox"
    }});
  }catch{return fail(502)}
}
