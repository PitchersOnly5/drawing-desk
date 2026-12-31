'use strict';
$('newKit').onclick=once(pickKit);$('newInspo').onclick=once(inspo);$('inspoBtn').onclick=once(inspo);$('lineBtn').onclick=()=>setLineEdit(!lineEdit);$('addBtn').onclick=()=>kitOn?kitClose():kitOpen();$('realBtn').onclick=once(seeReal);
drawTools();setTool('pen');setColor(color);showDocs();navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
