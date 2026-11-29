const zones=[
  ['northwest',12.15,37.15,250],
  ['north',13.65,39.35,250],
  ['central',9.00,39.00,250],
  ['east',9.30,43.00,250],
  ['south',5.70,39.20,250]
];
const UA='OlBright-Ethiopia-Flight-Monitor/2.0 (+https://flight-monitor.yonamoha.workers.dev; educational live map)';
async function zoneData(zone,apiKey){
  const [name,lat,lon,radius]=zone;
  const cache=await caches.open('adsb-lol-ethiopia-v2');
  const key=new Request(`https://cache.local/ethiopia/${name}`);
  let res=await cache.match(key);
  if(res) return res.json();
  const headers={Accept:'application/json','User-Agent':UA};
  if(apiKey) headers['x-api-key']=apiKey;
  const upstream=await fetch(`https://api.adsb.lol/v2/point/${lat}/${lon}/${radius}`,{headers});
  if(!upstream.ok) return {ac:[],zone,error:upstream.status};
  const data=await upstream.json();
  const cached=new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json','Cache-Control':'public,max-age=900'}});
  await cache.put(key,cached.clone());
  return data;
}
export default{async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname==='/api/nationwide'){
    const results=await Promise.all(zones.map(z=>zoneData(z,env.ADSB_LOL_API_KEY)));
    const byHex=new Map();
    const land=a=>a.lat>=3.0&&a.lat<=15.6&&a.lon>=32.7&&a.lon<=48.3;
    for(const result of results) for(const a of (result.ac||[])) if(a.lat!=null&&a.lon!=null&&land(a)){
      const id=a.hex||`${a.flight||''}-${a.lat}-${a.lon}`;
      const old=byHex.get(id);
      if(!old||Number(a.seen??999)<Number(old.seen??999)) byHex.set(id,a);
    }
    return Response.json({ac:[...byHex.values()],total:byHex.size,zones:zones.length,source:'adsb.lol',generated:Date.now()},{headers:{'Cache-Control':'public,max-age=25','Access-Control-Allow-Origin':'*'}});
  }
  return env.ASSETS.fetch(request);
}};
