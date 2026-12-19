// プロンプト工房を電波がなくても開けるように、画面の部品を端末に保存する
const CACHE='promptkobo-v3';
const CORE=['./','icon.png'];
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function put(key,res){if(res.ok||res.type==='opaque')(await caches.open(CACHE)).put(key,res.clone());return res}
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET')return;
 const u=new URL(req.url);
 if(req.mode==='navigate'){
  e.respondWith(fetch(req.url,{cache:'no-cache'}).then(r=>put('./',r)).catch(async()=>(await caches.match('./'))||Response.error()));
 }else if(u.origin===location.origin||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
  e.respondWith((async()=>{
   const old=await caches.match(req);
   const net=fetch(req).then(r=>put(req,r));
   if(old){e.waitUntil(net.catch(()=>{}));return old}
   return net;
  })());
 }
});
