export async function onRequest({request}) {
  if(request.method!=='POST')return new Response(null,{status:405})
  if(request.headers.get('content-type')!=='application/json'||Number(request.headers.get('content-length'))>4096)return new Response(null,{status:400})
  const body=await request.text()
  if(body.length>4096)return new Response(null,{status:413})
  try{
    const r=await fetch('https://sootel-genova.biottoslaedeli.chatgpt.site/risposte',{method:'POST',headers:{'Content-Type':'application/json'},body,redirect:'manual'})
    if(r.ok&&(await r.json()).ok===true)return Response.json({ok:true})
  }catch{}
  return Response.json({ok:false},{status:502})
}