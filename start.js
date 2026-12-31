'use strict';
$('newKit').onclick=once(pickKit);$('newInspo').onclick=once(inspo);$('inspoBtn').onclick=once(inspo);$('lineBtn').onclick=()=>setLineEdit(!lineEdit);$('addBtn').onclick=()=>kitOn?kitClose():kitOpen();$('realBtn').onclick=once(seeReal);
drawTools();setTool('pen');setColor(color);showDocs();navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
/* shown at the bottom of the home screen; change both with the name in sw.js */
const VERSION=8,MADE='Dec 31, 2026';$('ver').textContent=`Version ${VERSION}, made ${MADE}`;
if('serviceWorker'in navigator&&navigator.serviceWorker.controller)navigator.serviceWorker.addEventListener('controllerchange',()=>{$('ver').textContent='A new version is ready. Close the app and open it again.'});
