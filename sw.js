const C="ledgrid-v16",F=["./","index.html","app.html","assist.js","flow.js","register.html","register.js","bills.js","due.js","alerts.js","auto.js","billing.html","compliance.html","gstin.js","gstr.js","save.js","insights.js","rules.json","manifest.json","icon.svg","app.css","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||!r.url.startsWith(self.location.origin))return;
e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x}).catch(()=>caches.match(r,{ignoreSearch:true})))});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.openWindow("compliance.html"))});
