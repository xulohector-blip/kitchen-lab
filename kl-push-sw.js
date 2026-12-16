const ROOT=new URL('./',self.location.href).href;
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{const c=list.find(c=>c.url.startsWith(ROOT)&&!c.url.includes('fcm-prueba'));return c?c.focus():self.clients.openWindow(ROOT);}));});
// Firebase handles notification payloads in the background; no second push listener.
let kl8FCMReady=false;
try {
 importScripts("https://www.gstatic.com/firebasejs/12.6.0/firebase-app-compat.js","https://www.gstatic.com/firebasejs/12.6.0/firebase-messaging-compat.js");
 firebase.initializeApp({apiKey:'AIzaSyAQ0a8h1qDNnC2WV701C1Nd8wdp4SRFwYE',authDomain:'gen-lang-client-0224110942.firebaseapp.com',projectId:'gen-lang-client-0224110942',storageBucket:'gen-lang-client-0224110942.firebasestorage.app',messagingSenderId:'117129808839',appId:'1:117129808839:web:07645570d7e21defd067e2'});
 firebase.messaging().onBackgroundMessage(payload=>{if(payload.notification)return;return self.registration.showNotification("Kitchen Lab",{body:"Tienes avisos de tu hogar. Abre Kitchen Lab.",icon:new URL("icon-192.png",ROOT).href,tag:"kl8-message"});});
 kl8FCMReady=true;
} catch { console.warn("Kitchen Lab: FCM SDK unavailable; app shell remains available."); }

self.addEventListener("message",e=>{if(e.data?.type==="KL8_VERSION")e.ports[0]?.postMessage({version:9,fcm:kl8FCMReady});});
