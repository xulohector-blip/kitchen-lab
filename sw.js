// Kitchen Lab Alfa 8. Only the public application shell is cached, never authenticated API responses.
const CACHE='kitchen-lab-shell-v8';
const ROOT=new URL('./',self.location.href).href;
const ASSETS=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'].map(x=>new URL(x,ROOT).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('kitchen-lab-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const r=event.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(ROOT))return;const canonical=new URL(u.pathname,u.origin).href;if(r.mode==='navigate'&&(canonical===ROOT||canonical===ASSETS[0])){event.respondWith(fetch(r,{cache:'no-store'}).then(async response=>{if(response.ok){const c=await caches.open(CACHE);await c.put(ASSETS[0],response.clone());}return response;}).catch(()=>caches.match(ASSETS[0])));return;}if(ASSETS.slice(1).includes(canonical))event.respondWith(fetch(r).catch(()=>caches.match(canonical)));});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{const existing=list.find(c=>c.url.startsWith(ROOT));return existing?existing.focus():self.clients.openWindow(ROOT);}));});

// Firebase handles notification payloads in the background; no second push listener.
let kl8FCMReady=false;
try {
 importScripts("https://www.gstatic.com/firebasejs/12.6.0/firebase-app-compat.js","https://www.gstatic.com/firebasejs/12.6.0/firebase-messaging-compat.js");
 firebase.initializeApp({apiKey:'AIzaSyAQ0a8h1qDNnC2WV701C1Nd8wdp4SRFwYE',authDomain:'gen-lang-client-0224110942.firebaseapp.com',projectId:'gen-lang-client-0224110942',storageBucket:'gen-lang-client-0224110942.firebasestorage.app',messagingSenderId:'117129808839',appId:'1:117129808839:web:07645570d7e21defd067e2'});
 firebase.messaging().onBackgroundMessage(payload=>{if(payload.notification)return;return self.registration.showNotification("Kitchen Lab",{body:"Tienes avisos de tu hogar. Abre Kitchen Lab.",icon:new URL("icon-192.png",ROOT).href,tag:"kl8-message"});});
 kl8FCMReady=true;
} catch { console.warn("Kitchen Lab: FCM SDK unavailable; app shell remains available."); }

self.addEventListener("message",e=>{if(e.data?.type==="KL8_VERSION")e.ports[0]?.postMessage({version:8,fcm:kl8FCMReady});});
