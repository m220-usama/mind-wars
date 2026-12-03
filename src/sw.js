const C='mw-v8',F=['data/flags.js','./','icon-192.png','icon-512.png','index.html','style.css','i18n.js','game.js','online.js','sound.js','data/questions.js','data/q_batch1.js','data/q_batch2.js','data/q_batch3.js','data/flags2.js','data/world.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='mw-flags').map(x=>caches.delete(x))).then(()=>self.clients.claim()))));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;if(/^https:\/\/flagcdn\.com\//.test(e.request.url)){e.respondWith(caches.open('mw-flags').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{try{c.put(e.request,n.clone())}catch(x){}return n}))));return}e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
