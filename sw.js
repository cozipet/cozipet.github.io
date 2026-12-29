const NAME='cozi-95529a6c859b',FILES=["index.html","assets/game.js","assets/art-house.js","assets/art-places.js","assets/map.js","assets/map-green.webp","assets/map-autumn.webp","assets/map-winter.webp","assets/map-sheet.webp","assets/map-cat.webp","baloo-700.woff2","baloo-800.woff2","manifest.webmanifest","icon.png"];
addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'no-cache'}))))));
addEventListener('install',e=>e.waitUntil(caches.match('assets/art.js').then(r=>r&&skipWaiting())));
addEventListener('message',e=>{if(e.data==='go')skipWaiting()});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('cozi-')&&k!==NAME).map(k=>caches.delete(k))))));
addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;e.respondWith(caches.open(NAME).then(c=>c.match(q.mode==='navigate'?'index.html':q,{ignoreSearch:true})).then(r=>r||fetch(q)))});
