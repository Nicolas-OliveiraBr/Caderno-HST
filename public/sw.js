const cacheName='caderno-hst-v3-6';
const assets=['/','/app.js','/style.css','/normas.json','/manifest.webmanifest','/icon192.png','/icon512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(assets))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('caderno-hst-')&&k!==cacheName).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method==='GET'&&u.origin===location.origin&&assets.includes(u.pathname))e.respondWith(caches.open(cacheName).then(async c=>(await c.match(u.pathname))||fetch(e.request)))});
