const ALLOWED = new Set(['lamin','lomin','lamax','lomax','icao24','extended']);

export async function onRequestGet(context) {
  const incoming = new URL(context.request.url);
  const upstream = new URL('https://opensky-network.org/api/states/all');
  for (const [key, value] of incoming.searchParams) {
    if (ALLOWED.has(key)) upstream.searchParams.append(key, value);
  }
  try {
    const response = await fetch(upstream.toString(), {
      headers: { 'Accept': 'application/json', 'User-Agent': 'OlBright-Flight-Monitor/1.0' }
    });
    const body = await response.arrayBuffer();
    return new Response(body, {
      status: response.status,
      headers: {
        'Content-Type': response.headers.get('Content-Type') || 'application/json',
        'Cache-Control': 'public, max-age=10',
        'Access-Control-Allow-Origin': '*'
      }
    });
  } catch (error) {
    return Response.json({ error: 'Upstream flight-data request failed', detail: String(error) }, { status: 502 });
  }
}

export function onRequestOptions() {
  return new Response(null, { status: 204, headers: {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Max-Age': '86400'
  }});
}
