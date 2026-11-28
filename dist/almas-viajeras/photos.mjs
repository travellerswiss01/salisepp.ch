const entry=(file,alt,original,author,license,version,edited=true)=>Object.freeze({
  file,alt,source:'https://commons.wikimedia.org/wiki/File:'+original,author,
  license:`CC ${license==='by'?'BY':'BY-SA'} ${version}`,
  licenseURL:`https://creativecommons.org/licenses/${license}/${version}/`,edited
});
export const photos=Object.freeze({
  merida:entry('chichen-itza.webp','Templo de Kukulcán en Chichén Itzá, Yucatán','Chichen_Itza_(2026).jpg','Gage Skidmore','by-sa','4.0'),
  holbox:entry('tour-holbox.webp','Playa en la isla de Holbox, Quintana Roo','A_beach_of_Holbox_Island,_Mexico.jpg','Bruno Rijsman','by-sa','2.0'),
  zipolite:entry('tour-zipolite.webp','Vista de la playa Zipolite, Oaxaca','Zipolite_View.jpg','Saharalyn','by-sa','4.0'),
  isla:entry('tour-isla.webp','Costa al norte de Isla Mujeres, Quintana Roo','Cielo_azul_en_isla_mujeres.jpg','Ithamalfonso,melog','by-sa','4.0'),
  taxco:entry('tour-taxco.webp','Templo de Santa Prisca en Taxco, Guerrero','Santa_Prisca._Taxco.jpg','Paco Baeza','by-sa','3.0')
});
export const withPhoto=(tours,ready)=>tours.filter(t=>Object.hasOwn(photos,t.id)&&ready.has(t.id));
export const loadPhoto=async (id,doc=globalThis.document)=>{
 const photo=Object.hasOwn(photos,id)&&photos[id];
 if(!photo)return null;
 const img=doc.createElement('img');
 img.alt=photo.alt;
 img.src=new URL('./media/'+photo.file,import.meta.url).href;
 try{await img.decode();return img.naturalWidth>0&&img.naturalHeight>0?img:null}catch{return null}
};
