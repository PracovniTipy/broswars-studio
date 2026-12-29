const C="rally-14";
self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const q=e.request,u=new URL(q.url);if(q.method!=="GET"||u.origin!==location.origin)return;
const key=q.mode==="navigate"?new URL("./",self.registration.scope).href:q.url;
e.respondWith(caches.open(C).then(async c=>{const net=fetch(key,{cache:"no-cache"}).then(async r=>{if(r.ok)await c.put(key,r.clone());return r});const old=await c.match(key);if(!old)return net;e.waitUntil(net.catch(()=>{}));return Promise.race([net.catch(()=>old),new Promise(k=>setTimeout(()=>k(old),6000))])}))});
