const V='akpi-v1';
const SHELL=['./','index.html','app.js','firebase-config.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL).catch(()=>{})).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 // данные Firestore и вход не кэшируем: ими занимается сам Firebase
 if(/firestore\.googleapis\.com|identitytoolkit|securetoken|googleapis\.com\/v1|firebaseinstallations/.test(u.host+u.pathname))return;
 const own=u.origin===location.origin;
 if(own){ // сначала сеть, чтобы обновления приходили сразу; без сети берём из кэша
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));return}
 if(/gstatic\.com|fonts\.googleapis\.com/.test(u.host)){ // библиотеки и шрифты: кэш, затем обновление
  e.respondWith(caches.match(r).then(m=>{const n=fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(()=>m);return m||n}))}});
