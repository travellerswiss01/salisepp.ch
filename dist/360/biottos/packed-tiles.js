/* Load the same JPEGs as the private reference, stored in range-readable bundles.
   The viewer keeps its normal progressive loading and existing image callbacks. */
(() => {
 const root=new URL('./',document.currentScript.src);
 let directory, noRange=false;
 const fetchTimed=(where, options={}, timeout=4500)=>{
   const controller=new AbortController();
   const timer=setTimeout(()=>controller.abort(),timeout);
   return fetch(where,{...options,signal:controller.signal}).then(async response=>{
     if(!response.ok)throw Error('Panorama image could not be loaded');
     return {response, bytes:await response.arrayBuffer()};
   }).finally(()=>clearTimeout(timer));
 };
 const cache=new Map();
 const getIndex=()=>directory??=fetchTimed(new URL('packs/index.json',root)).then(({bytes})=>JSON.parse(new TextDecoder().decode(bytes))).catch(error=>{directory=undefined;throw error});
 function retain(url,promise){
   cache.set(url,promise);
   if(cache.size>5)cache.delete(cache.keys().next().value);
   return promise;
 }
 const getFull=url=>cache.get(url)??retain(url,fetchTimed(url).then(({bytes})=>bytes).catch(error=>{cache.delete(url);throw error}));
 async function tile(key){
   const tuple=(await getIndex())[key];
   if(!tuple)throw Error('Panorama tile not available');
   const [pack,start,size]=tuple;
   const url=new URL('packs/tiles-'+String(pack).padStart(2,'0')+'.bin',root).href;
   let jpg;
   if(noRange||cache.has(url)){
     const buffer=await getFull(url);jpg=buffer.slice(start,start+size);
   }else{
     const end=start+size-1;
     try{
       const {response:r,bytes}=await fetchTimed(url,{headers:{Range:'bytes='+start+'-'+end}});
       if(r.status===206&&r.headers.get('Content-Range')?.startsWith('bytes '+start+'-'+end+'/')) jpg=bytes;
       else if(r.status===200&&bytes.byteLength>=start+size){
         noRange=true;retain(url,Promise.resolve(bytes));jpg=bytes.slice(start,start+size);
       }
     }catch{}
     if(!jpg){const bytes=await getFull(url);jpg=bytes.slice(start,start+size);}
   }
   const head=new Uint8Array(jpg,0,Math.min(2,jpg.byteLength));
   if(jpg.byteLength!==size||head[0]!==255||head[1]!==216)throw Error('Incomplete panorama image');
   return URL.createObjectURL(new Blob([jpg],{type:'image/jpeg'}));
 }
 window.biottosSetTourImage=(img,source)=>{
   const p=new URL(source,document.baseURI),prefix=new URL('sz/',root).pathname;
   if(p.origin!==root.origin||!p.pathname.startsWith(prefix)){img.src=source;return;}
   const key=p.pathname.slice(prefix.length);
   const base=key.match(/^([0-5])\/(?:1\/([frblud])0_0|fallback\/([frblud]))\.jpg$/);
   if(base){img.src=new URL('startbilder/'+base[1]+'/'+(base[2]||base[3])+'.jpg',root).href;return;}
   // The shop opens on this face. Serve its original JPEGs directly so a
   // mobile first view needs neither the index nor a multi-megabyte range fallback.
   if(/^4\/(?:2|3)\/f\d_\d\.jpg$/.test(key)){
     img.src=new URL('tisch/'+key.slice(2),root).href;return;
   }
   tile(key).then(url=>{
     const free=()=>{img.removeEventListener('load',free);img.removeEventListener('error',free);URL.revokeObjectURL(url);};
     img.addEventListener('load',free);img.addEventListener('error',free);img.src=url;
   }).catch(()=>{
     // Pannellum reuses Image objects and inspects their dimensions on error.
     // A synthetic error leaves the previous tile decoded and can paint it in
     // the failed tile's position. A real decode error clears those dimensions.
     img.src='data:image/jpeg;base64,';
   });
 };
})();
