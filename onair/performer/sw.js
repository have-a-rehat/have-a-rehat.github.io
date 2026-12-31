const SHELL='onair-performer-shell-v1', DATA='onair-performer-cipher-v1';
const root=new URL(self.registration.scope), shell=['./','./index.html','./style.css','./app.js','./manifest.webmanifest','./icon.png','./icon-512.png'].map(p=>new URL(p,root).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(shell))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('onair-performer-')&&k!==SHELL&&k!==DATA)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return;
 if(/^releases\/[123]\.json$/.test(u.pathname.slice(root.pathname.length))){
  e.respondWith((async()=>{const c=await caches.open(DATA),key=u.origin+u.pathname;try{const r=await fetch(e.request,{signal:AbortSignal.timeout(4500),cache:'no-store'});if(!r.ok)throw Error();const x=await r.clone().json();if(x.alg!=='AES-256-GCM'||typeof x.iv!=='string'||typeof x.ciphertext!=='string')throw Error();await c.put(key,r.clone());return r}catch{const old=await c.match(key);if(old)return old;return new Response('',{status:503})}})());return;
 }
 if(e.request.mode==='navigate'){e.respondWith(caches.open(SHELL).then(c=>c.match(new URL('./',root).href)).then(r=>r||fetch(e.request)));return}
 if(shell.includes(u.href))e.respondWith(caches.open(SHELL).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)));
});
