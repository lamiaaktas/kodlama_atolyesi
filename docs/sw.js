/* Kodlama Atölyesi kapı sayfası: uygulama olarak kurulabilmesi için gereken en küçük hizmet çalışanı.
   Hiçbir şeyi önbelleğe almaz; her istek doğrudan internetten gelir. */
self.addEventListener('install',function(){ self.skipWaiting(); });
self.addEventListener('activate',function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch',function(){});
