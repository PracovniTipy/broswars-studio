const C="rally-1";
self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{const q=e.request,u=new URL(q.url);if(q.method!=="GET"||u.origin!==location.origin)return;
const key=q.mode==="navigate"?new URL("./",self.registration.scope).href:q.url;
e.respondWith(caches.open(C).then(async c=>{const old=await c.match(key);const net=fetch(key,{cache:"no-cache"}).then(r=>{if(r.ok)return c.put(key,r.clone()).then(()=>r);return r});if(old){e.waitUntil(net.catch(()=>{}));return old}return net}))});
