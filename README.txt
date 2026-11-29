FIXED CLOUDFLARE PAGES VERSION

This version sends browser requests to /api/states on the same website. A Cloudflare Pages Function then requests OpenSky server-to-server and returns the response. This avoids direct browser-to-OpenSky CORS failures.

IMPORTANT DEPLOYMENT METHOD
Use GitHub-connected Cloudflare Pages deployment, not dashboard ZIP drag-and-drop, so the functions/api/states.js Pages Function is deployed.

Structure
index.html
functions/api/states.js

Cloudflare Pages settings
Framework preset: None
Build command: leave blank
Build output directory: /
Root directory: /
