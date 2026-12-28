// En ligne : toujours la dernière version. Hors ligne : la copie gardée sur le téléphone.
const C='apex-32',F=['./','exos.js?v=32','manifest.json','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('apex-')&&n!==C).map(n=>caches.delete(n)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const key=r.mode==='navigate'?'./':r;
  e.respondWith((async()=>{
    const c=await caches.open(C),old=await c.match(key);
    const net=fetch(r,{cache:'no-cache'}).then(n=>{if(n.ok)c.put(key,n.clone());return n});
    if(!old)return net;
    net.catch(()=>{});
    // Réseau lent en salle : au bout de 2 s, on ouvre la copie.
    return Promise.race([net.catch(()=>old),new Promise(k=>setTimeout(()=>k(old),2000))]);
  })());
});
