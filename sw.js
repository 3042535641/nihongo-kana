const scope=self.registration.scope;
const key='nihongo-kana-entry-v1';
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const bin=await caches.open(key);await bin.add(new Request(new URL('index.html',scope),{cache:'reload'}));await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 if(e.request.mode==='navigate'&&e.request.url.startsWith(scope))
  e.respondWith(caches.open(key).then(b=>b.match(new URL('index.html',scope))).then(v=>v||fetch(e.request)));
 else if(e.request.url.startsWith(scope+'audio/'))e.respondWith(caches.match(e.request).then(v=>v||fetch(e.request)))
})
