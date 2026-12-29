const NAME='cozi-dc267fe8febe',FILES=["index.html","assets/game.js","assets/art.js","manifest.webmanifest","icon.png"];
addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'no-cache'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('cozi-')&&k!==NAME).map(k=>caches.delete(k)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;e.respondWith(caches.open(NAME).then(c=>c.match(q.mode==='navigate'?'index.html':q,{ignoreSearch:true})).then(r=>r||fetch(q)))});
