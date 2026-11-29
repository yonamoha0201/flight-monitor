const allowed = new Set(['lamin','lomin','lamax','lomax','icao24','extended']);
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/states') {
      const upstream = new URL('https://opensky-network.org/api/states/all');
      for (const [key,value] of url.searchParams) if (allowed.has(key)) upstream.searchParams.append(key,value);
      try {
        const r = await fetch(upstream, {headers:{Accept:'application/json'}});
        const headers = new Headers(r.headers);
        headers.set('Cache-Control','public, max-age=10');
        headers.set('Access-Control-Allow-Origin','*');
        return new Response(r.body,{status:r.status,headers});
      } catch (e) {
        return Response.json({error:'OpenSky request failed',detail:String(e)},{status:502});
      }
    }
    return env.ASSETS.fetch(request);
  }
};
