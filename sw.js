const C='smashlog-v17';
const A=['./','index.html','nostr.bundle.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  const isPage=e.request.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('/index.html');
  if(isPage){
    // Cache-bust the page itself: GitHub Pages CDN + iOS Safari can keep
    // serving the previous index.html for minutes after an update, which
    // left users tapping buttons from the old build. Always try fresh.
    const fresh=new URL(url.href);fresh.searchParams.set('v','35');
    e.respondWith(fetch(fresh.href,{cache:'no-store'}).then(r=>{
      const c=r.clone();caches.open(C).then(x=>x.put('index.html',c));return r;
    }).catch(()=>caches.match('index.html').then(m=>m||caches.match(e.request))));
    return;
  }
  e.respondWith(fetch(e.request).then(r=>{
    const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r;
  }).catch(()=>caches.match(e.request)));
});
