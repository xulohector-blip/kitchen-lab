// Kitchen Lab 1.0 RC17. Cache only the public application shell; never replace it with an older release.
const VERSION=17;
const CACHE='kitchen-lab-shell-1rc17';
const ROOT=new URL('./',self.location.href).href;
const ASSETS=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png','beta3.css','brand-pot.webp','pot-motion.webp','art-inventory.webp','art-shopping.webp','art-cook.webp','art-assistant.webp','pdf.min.mjs','pdf.worker.min.mjs'].map(x=>new URL(x,ROOT).href);
async function shellVersion(response){if(!response?.ok)return 0;try{const html=await response.clone().text();return Number(html.match(/<title>Kitchen Lab\s*·\s*1\.0 RC(\d+)<\/title>/i)?.[1]||0);}catch{return 0;}}
async function fetchShell(){const u=new URL(ASSETS[0]);u.searchParams.set('kl-shell',String(VERSION));return fetch(new Request(u.href,{cache:'no-store',credentials:'same-origin'}));}
// Inspect only this application's public shell caches. A newer cached publication must never be replaced by an older one.
async function newestShell(){
  let best=null,version=0;
  for(const key of await caches.keys()){
    if(!key.startsWith('kitchen-lab-shell-'))continue;
    const candidate=await (await caches.open(key)).match(ASSETS[0]),v=await shellVersion(candidate);
    if(v>version){best=candidate;version=v;}
  }
  return {best,version};
}
// Serialize shell updates to prevent concurrent navigation from overwriting a newer response.
let shellQueue=Promise.resolve();
function navigateShell(){const run=async()=>{const c=await caches.open(CACHE),{best:saved,version:old}=await newestShell();try{const fresh=await fetchShell(),v=await shellVersion(fresh);if(v>=Math.max(VERSION,old)){try{await c.put(ASSETS[0],fresh.clone());}catch{}return fresh;}}catch{}if(old>=VERSION)return saved;return new Response('Kitchen Lab: no se pudo cargar una versión actualizada. Comprueba la conexión y vuelve a abrir la aplicación.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});};const result=shellQueue.then(run,run);shellQueue=result.then(()=>{},()=>{});return result;}
self.addEventListener('install',event=>event.waitUntil((async()=>{const c=await caches.open(CACHE),fresh=await fetchShell();if(await shellVersion(fresh)<Math.max(VERSION,(await newestShell()).version))throw new Error('Publicación incompleta: index.html antiguo');await c.addAll(ASSETS.slice(1).map(u=>new Request(u,{cache:'reload'})));await c.put(ASSETS[0],fresh);await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('kitchen-lab-shell-')&&k!==CACHE&&(!/rc(\d+)$/.test(k)||Number(k.match(/rc(\d+)$/)?.[1])<=VERSION)).map(k=>caches.delete(k)));await self.clients.claim();})()));
self.addEventListener('fetch',event=>{const r=event.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(ROOT))return;const canonical=new URL(u.pathname,u.origin).href;if(r.mode==='navigate'&&(canonical===ROOT||canonical===ASSETS[0])){event.respondWith(navigateShell());return;}if(ASSETS.slice(1).includes(canonical))event.respondWith(fetch(canonical.endsWith('/beta3.css')?new Request(r,{cache:'no-store'}):r).then(async response=>{if(response.ok)return response;return (await caches.open(CACHE)).match(canonical).then(c=>c||response);}).catch(async()=>await (await caches.open(CACHE)).match(canonical)||Response.error()));});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{const existing=list.find(c=>c.url.startsWith(ROOT));return existing?existing.focus():self.clients.openWindow(ROOT);}));});
