// Ouverture immédiate depuis la copie du téléphone, sans attendre le réseau.
// Une nouvelle version change le numéro C : elle se télécharge en arrière-plan et s'affiche à l'ouverture suivante.
const C='apex-35',F=['./','exos.js?v=34','manifest.json','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('apex-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const key=r.mode==='navigate'?'./':r;
  e.respondWith((async()=>{
    const c=await caches.open(C),old=await c.match(key);if(old)return old;
    const n=await fetch(r);if(n.ok&&!r.url.includes('splash'))c.put(key,n.clone());return n;
  })());
});
