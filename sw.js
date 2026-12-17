// Kitchen Lab 1.0 RC2. Only the public application shell is cached, never authenticated API responses.
const CACHE='kitchen-lab-shell-1rc2';
const ROOT=new URL('./',self.location.href).href;
const ASSETS=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png','beta3.css','brand-pot.webp','pot-motion.webp','art-inventory.webp','art-shopping.webp','art-cook.webp','art-assistant.webp'].map(x=>new URL(x,ROOT).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('kitchen-lab-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const r=event.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(ROOT))return;const canonical=new URL(u.pathname,u.origin).href;if(r.mode==='navigate'&&(canonical===ROOT||canonical===ASSETS[0])){event.respondWith(fetch(r,{cache:'no-store'}).then(async response=>{if(response.ok){const c=await caches.open(CACHE);await c.put(ASSETS[0],response.clone());}return response;}).catch(()=>caches.match(ASSETS[0])));return;}if(ASSETS.slice(1).includes(canonical))event.respondWith(fetch(r).catch(()=>caches.match(canonical)));});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{const existing=list.find(c=>c.url.startsWith(ROOT));return existing?existing.focus():self.clients.openWindow(ROOT);}));});

