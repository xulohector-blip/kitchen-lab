// Prueba aislada, sin acceso a datos del hogar.
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil(self.clients.openWindow(new URL('./fcm-prueba.html',self.location.href).href));});
importScripts('https://www.gstatic.com/firebasejs/12.6.0/firebase-app-compat.js','https://www.gstatic.com/firebasejs/12.6.0/firebase-messaging-compat.js');
firebase.initializeApp({apiKey:'AIzaSyAQ0a8h1qDNnC2WV701C1Nd8wdp4SRFwYE',authDomain:'gen-lang-client-0224110942.firebaseapp.com',projectId:'gen-lang-client-0224110942',storageBucket:'gen-lang-client-0224110942.firebasestorage.app',messagingSenderId:'117129808839',appId:'1:117129808839:web:07645570d7e21defd067e2'});
const messaging=firebase.messaging();
messaging.onBackgroundMessage(payload=>{if(payload.notification)return;return self.registration.showNotification('Kitchen Lab',{body:'Notificación de prueba recibida.',tag:'kl8-prueba',icon:'./icon-192.png'});});
