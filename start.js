'use strict';
$('newKit').onclick=once(pickKit);$('newInspo').onclick=once(inspo);$('inspoBtn').onclick=once(inspo);$('lineBtn').onclick=()=>setLineEdit(!lineEdit);$('addBtn').onclick=()=>kitOn?kitClose():kitOpen();$('realBtn').onclick=once(seeReal);
drawTools();setTool('pen');setColor(color);showDocs();navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
/* shown at the bottom of the home screen; change both with the name in sw.js */
const VERSION=10,MADE='Dec 31, 2026';$('ver').textContent=`Version ${VERSION}, made ${MADE}`;
if('serviceWorker'in navigator&&navigator.serviceWorker.controller)navigator.serviceWorker.addEventListener('controllerchange',()=>{$('ver').textContent='A new version is ready. Close the app and open it again.'});
/* save the photo-drawing files for offline, one at a time, once per iPad */
const AIF=['ort.wasm.min.js','ort-wasm-simd-threaded.mjs','ort-wasm-simd-threaded.wasm','person.onnx','line.onnx'];
if('serviceWorker'in navigator&&'caches'in window)navigator.serviceWorker.ready.then(async()=>{const c=await caches.open('desk-ai-1'),need=[];for(const f of AIF)if(!await c.match('ai/'+f))need.push(f);const say=t=>{const e=$('ver');if(!/new version/.test(e.textContent))e.textContent=e.textContent.replace(/ Photo drawing.*$/,'')+t};
 if(need.length)say(' Photo drawing is still downloading. Keep the app open on Wi-Fi.');for(const f of need){const r=await fetch('ai/'+f);if(!r.ok)throw Error(f);if(!await c.match('ai/'+f))await c.put('ai/'+f,r);else await r.body?.cancel()}say(' Photo drawing is ready offline.')}).catch(e=>console.warn(e));
