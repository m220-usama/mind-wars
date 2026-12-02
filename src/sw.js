const C='mw-v5',F=['data/flags.js','./','icon-192.png','icon-512.png','index.html','style.css','i18n.js','game.js','online.js','data/questions.js','data/world.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x))).then(()=>self.clients.claim()))));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));
