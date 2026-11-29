export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/aircraft') {
      const lat = Number(url.searchParams.get('lat'));
      const lon = Number(url.searchParams.get('lon'));
      const radius = Math.min(250, Math.max(1, Number(url.searchParams.get('radius')) || 100));
      if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lon) || lon < -180 || lon > 180) return Response.json({error:'Invalid coordinates'},{status:400});
      const upstream = `https://api.adsb.lol/v2/point/${lat}/${lon}/${radius}`;
      try {
        const r = await fetch(upstream,{headers:{Accept:'application/json','User-Agent':'OlBright-Flight-Monitor/1.0 (+Cloudflare Worker; educational live map)'}});
        const body = await r.arrayBuffer();
        const headers = new Headers({'Content-Type':r.headers.get('Content-Type')||'application/json','Cache-Control':'public, max-age=15','Access-Control-Allow-Origin':'*'});
        return new Response(body,{status:r.status,headers});
      } catch(e) { return Response.json({error:'ADSB.lol request failed',detail:String(e)},{status:502}); }
    }
    return env.ASSETS.fetch(request);
  }
};
