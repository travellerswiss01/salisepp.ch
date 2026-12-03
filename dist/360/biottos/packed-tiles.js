/* Load the same JPEGs as the private reference, stored in range-readable bundles.
   The viewer keeps its normal progressive loading and existing image callbacks. */
(() => {
 const root=new URL('./',document.currentScript.src);
 let directory, noRange=false;
 const cache=new Map();
 const getIndex=()=>directory??=fetch(new URL('packs/index.json',root)).then(r=>{if(!r.ok)throw Error('Panorama index not available');return r.json()});
 function retain(url,promise){
   cache.set(url,promise);
   if(cache.size>5)cache.delete(cache.keys().next().value);
   return promise;
 }
 const getFull=url=>cache.get(url)??retain(url,fetch(url).then(r=>{if(!r.ok)throw Error('Panorama not available');return r.arrayBuffer()}));
 async function tile(key){
   const tuple=(await getIndex())[key];
   if(!tuple)throw Error('Panorama tile not available');
   const [pack,start,size]=tuple;
   const url=new URL('packs/tiles-'+String(pack).padStart(2,'0')+'.bin',root).href;
   let jpg;
   if(noRange||cache.has(url)){
     const buffer=await getFull(url);jpg=buffer.slice(start,start+size);
   }else{
     const r=await fetch(url,{headers:{Range:'bytes='+start+'-'+(start+size-1)}});
     if(r.status===206){jpg=await r.arrayBuffer();}
     else if(r.status===200){
       noRange=true;const buffer=await retain(url,r.arrayBuffer());jpg=buffer.slice(start,start+size);
     }else throw Error('Panorama not available');
   }
   if(jpg.byteLength!==size)throw Error('Incomplete panorama image');
   return URL.createObjectURL(new Blob([jpg],{type:'image/jpeg'}));
 }
 window.biottosSetTourImage=(img,source)=>{
   const p=new URL(source,document.baseURI),prefix=new URL('sz/',root).pathname;
   if(p.origin!==root.origin||!p.pathname.startsWith(prefix)){img.src=source;return;}
   tile(p.pathname.slice(prefix.length)).then(url=>{
     const free=()=>{img.removeEventListener('load',free);img.removeEventListener('error',free);URL.revokeObjectURL(url);};
     img.addEventListener('load',free);img.addEventListener('error',free);img.src=url;
   }).catch(()=>img.dispatchEvent(new Event('error')));
 };
})();
