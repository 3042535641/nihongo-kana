const BASE=self.registration.scope;
const CACHE='nihongo-kana-90f1a6f613', CORE=["index.html","icon-180.png","icon-192.png","icon-512.png","manifest.webmanifest"];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const bin=await caches.open(CACHE);await bin.addAll(CORE.map(p=>new Request(new URL(p,BASE),{cache:'reload'})));await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function fromCache(req){
 const cache=await caches.open(CACHE);
 const path=req.mode==='navigate'?new URL('index.html',BASE).href:req.url;
 let have=await cache.match(path);
 if(!have&&req.url.endsWith('.mp3')){
   const old=await caches.match(path);
   if(old&&old.status===200)have=old
 }
 if(!have)return fetch(req);
 let range=req.headers.get('range');
 if(!range||!req.url.endsWith('.mp3'))return have;
 const m=range.match(/^bytes=(\d*)-(\d*)$/i);if(!m)return have;
 const b=await have.arrayBuffer(),len=b.byteLength;
 const from=m[1]?Number(m[1]):Math.max(0,len-Number(m[2]));
 const to=m[1]&&m[2]?Math.min(Number(m[2]),len-1):len-1;
 if(from>to||from>=len)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+len}});
 return new Response(b.slice(from,to+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':String(to-from+1),'Content-Range':'bytes '+from+'-'+to+'/'+len}})
}
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(BASE))e.respondWith(fromCache(e.request))
});
