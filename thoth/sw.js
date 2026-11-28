const CACHE='thoth-v180';
const SHELL=['./','./index.html','./update.js','./vendor/firebase-bundle.js','./logo-full.png','./manifest.json','./fonts.css','./bg.jpg','./icon-192.png','./icon-512.png','./icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(
  caches.open(CACHE).then(async c=>{
    await c.addAll(SHELL);
    const css=await (await fetch('./fonts.css')).text();
    const files=[...css.matchAll(/fonts\/[^)]+\.woff2/g)].map(m=>'./'+m[0]);
    await c.addAll([...new Set(files)]);
  }).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>clients.claim()))});
// pages, scripts and version.json: network first (so updates always show); fonts/images: cache first
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;
  const fresh=/\.(html|js|json|css)$/.test(u.pathname)||u.pathname.endsWith('/');
  if(fresh){
    e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(h=>h||caches.match('./index.html'))));
  }else{
    e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r})));
  }
});
