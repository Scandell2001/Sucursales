// Guarda la app para que abra sin internet. Los datos no pasan por aqui.
const V='sucursal-v92';
const FILES=['./','index.html','config.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-192.webp','badge-tienda.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('sucursal-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(u.searchParams.has('_net')||u.pathname.endsWith('.apk'))return;
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(V).then(async c=>{
  const old=await c.match(e.request,{ignoreSearch:true});
  const fresh=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
  /* config.js: primero la red; lo demas: primero la copia y se renueva por detras */
  if(u.pathname.endsWith('config.js'))return fresh.catch(()=>old);
  if(old){e.waitUntil(fresh.catch(()=>{}));return old}
  return fresh;
 }));
});
/* avisos al teléfono (Web Push sin texto) */
self.addEventListener('push',e=>e.waitUntil(self.registration.showNotification('Panel Sucursal',{body:'Tienes algo nuevo. Toca para verlo.',icon:'icon-192.png',badge:'badge-tienda.png',tag:'suc-aviso',renotify:true})));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if('focus' in c)return c.focus()}return self.clients.openWindow('./#solicitudes')}))});
