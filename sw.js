// Newest version when online; the saved copy when offline or when the connection takes over 2 seconds.
const AI='desk-ai-1',C='desk-v10',F=['./','index.html','style.css','pages.js','lines.js','smart.js','app.js','kits.js','design.js','recolor.js','coach.js','start.js','real.js','jersey.bin','hoodie.bin','fonts/graduate.woff2','fonts/anton.woff2','fonts/teko.woff2','fonts/bungee.woff2','fonts/permanentmarker.woff2','fonts/pacifico.woff2','fonts/cinzel.woff2','fonts/orbitron.woff2','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==AI).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 // The AI files are big and never change, so they are saved once and kept through updates.
 if(new URL(e.request.url).pathname.includes('/ai/')){e.respondWith(caches.open(AI).then(async c=>{const h=await c.match(e.request,{ignoreSearch:true});if(h)return h;const r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone());return r}));return}
 const saved=()=>caches.match(e.request,{ignoreSearch:true});
 const net=fetch(e.request,{cache:'no-cache'}).then(async r=>{if(!r.ok)throw Error(r.status);const k=r.clone(),c=await caches.open(C);await c.put(e.request,k);return r});
 e.waitUntil(net.catch(()=>{}));
 e.respondWith(Promise.race([net,new Promise((_,no)=>setTimeout(()=>no(Error('slow')),2000))]).catch(async()=>await saved()||net))});
