const C='flousy-v5';
const PAGE='./index.html';
const A=[PAGE,'./manifest.webmanifest','./icon-192.png','./apple-touch-icon.png','./fonts/readex-arabic.woff2','./fonts/readex-latin.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// fetch from the network and store good responses only (never a 404 or a redirect)
const refresh=(req,key,opt)=>fetch(req,opt).then(async res=>{
  if(res.ok&&!res.redirected){const cp=res.clone();try{await(await caches.open(C)).put(key,cp)}catch(_){}}
  return res;
});
const cached=key=>caches.open(C).then(c=>c.match(key,{ignoreSearch:true}));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  if(r.mode==='navigate'||u.pathname.endsWith('.html')){
    // open instantly from the saved copy; the fresh one is stored quietly for the next launch
    const hit=cached(PAGE);
    e.waitUntil(hit.then(h=>h&&refresh(PAGE,PAGE,{cache:'no-cache'})).catch(()=>{}));
    e.respondWith(hit.then(h=>h||refresh(PAGE,PAGE,{cache:'no-cache'})));
    return;
  }
  // icons and fonts don't change within a version: no network once saved
  e.respondWith(cached(r).then(h=>h||refresh(r,r)));
});
