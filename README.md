# Flight Monitor — ADSB.lol edition
The browser calls /api/aircraft on the same Worker. The Worker requests ADSB.lol /v2/point/{lat}/{lon}/{radius} with a descriptive User-Agent. Radius is capped at 250 nautical miles.
