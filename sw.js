// 電波がなくても起動できるように、アプリの部品を端末に保存する（曲は含まない）
const CACHE='mymusic-app-v1';
const CORE=['./','sheep.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function put(key,res){if(res.ok||res.type==='opaque')(await caches.open(CACHE)).put(key,res.clone());return res}
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET')return;
 const u=new URL(req.url);
 // サブフォルダ（例：prompt/）の別アプリはここで扱わない
 if(u.origin===location.origin&&/\//.test(u.pathname.slice(new URL(self.registration.scope).pathname.length)))return;
 if(req.mode==='navigate'){ // 画面は新しい版を優先し、つながらなければ保存版
  const net=fetch(req.url,{cache:'no-cache'}).then(r=>put('./',r));
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
   const old=await caches.match('./');
   if(!old)return net;
   const slow=new Promise(ok=>setTimeout(()=>ok(old),3000));
   return Promise.race([net.then(r=>r.ok?r:old).catch(()=>old),slow]);
  })());
 }else if(u.origin===location.origin||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
  e.respondWith((async()=>{
   const old=await caches.match(req);
   const net=fetch(req).then(r=>put(req,r));
   if(old){e.waitUntil(net.catch(()=>{}));return old}
   return net;
  })());
 }
});
