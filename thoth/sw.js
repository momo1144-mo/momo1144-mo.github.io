const CACHE='thoth-v3';
const FONTS=['amiri','tajawal'];
const SHELL=['./','./index.html','./manifest.json','./fonts.css','./bg.jpg','./icon-192.png','./icon-512.png','./icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(
  caches.open(CACHE).then(async c=>{
    await c.addAll(SHELL);
    const css=await (await fetch('./fonts.css')).text();
    const files=[...css.matchAll(/fonts\/[^)]+\.woff2/g)].map(m=>'./'+m[0]);
    await c.addAll([...new Set(files)]);
  }).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(clients.claim())});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{
    const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r;
  }).catch(()=>caches.match('./index.html'))));
});
