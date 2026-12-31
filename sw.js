/* Copyright (c) 2026 aerojg. All rights reserved. See LICENSE. */
// 인터넷이 되면 새 파일을 받고, 안 되거나 3초 넘게 걸리면 저장해 둔 것으로 엽니다.
const CACHE='balgil-v1';
const FILES=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('balgil-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
  const net=fetch(req).then(r=>{if(r.ok){const copy=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(req,copy)));}return r;});
  const saved=()=>caches.match(req,{ignoreSearch:true});
  const slow=new Promise(res=>setTimeout(res,3000)).then(saved);
  e.respondWith(Promise.race([net,slow]).then(r=>r||net).catch(()=>saved().then(r=>r||Response.error())));
});
