const CACHE='thoth-v344';
const FONTS=['amiri','tajawal'];
const SHELL=['./','./index.html','./manifest.json','./fonts.css','./bg.jpg','./wall.png','./icon-192.png','./icon-512.png','./icon-180.png','./vendor/firebase-bundle.js'];
self.addEventListener('install',e=>{e.waitUntil(
  caches.open(CACHE).then(async c=>{
    await c.addAll(SHELL);
    const css=await (await fetch('./fonts.css')).text();
    const files=[...css.matchAll(/fonts\/[^)]+\.woff2/g)].map(m=>'./'+m[0]);
    await c.addAll([...new Set(files)]);
  }).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})())});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;
  // v3.4.4 web fix: update.js is the file that knows which version this is, so it must never be
  // served from the cache. It used to be cache-first, which pinned the old version file (and its
  // "new version available" banner) on every returning visitor.
  if(u.pathname.endsWith('/update.js')){
    e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request)));
    return;
  }
  // the page itself is network-first so a new version lands on the next open
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request).then(r=>{
      const cp=r.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp));return r;
    }).catch(()=>caches.match('./index.html',{cacheName:CACHE})));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{
    const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r;
  }).catch(()=>caches.match('./index.html'))));
});
