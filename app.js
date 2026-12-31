'use strict';
const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const mk=(w,h,r)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.x=c.getContext('2d',r?{willReadFrequently:true}:undefined);return c};
const LS={get:(k,d)=>{try{return JSON.parse(localStorage.getItem('dd_'+k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem('dd_'+k,JSON.stringify(v))}catch{}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
let toastT;const toast=(m,t=2200)=>{$('toast').textContent=m;$('toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>$('toast').classList.remove('on'),t)};

/* ---------- storage ---------- */
const DB=new Promise((ok,no)=>{const r=indexedDB.open('drawing-desk',1);r.onupgradeneeded=()=>{for(const n of['docs','thumbs'])r.result.createObjectStore(n,{keyPath:'id'})};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const idb=async(mode,f)=>{const db=await DB;return new Promise((ok,no)=>{const t=db.transaction(['docs','thumbs'],mode),q=f(t.objectStore('docs'),t.objectStore('thumbs'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})};
// Pictures are kept as raw bytes: Safari can refuse to store Blobs. Previews have their own store so the gallery stays light.
const bytes=b=>b?new Response(b).arrayBuffer():null,pic=a=>a?new Blob([a],{type:'image/png'}):null;
const loadDoc=async id=>{const r=await idb('readonly',s=>s.get(id));return{...r,line:pic(r.line),layers:r.layers.map(l=>({...l,blob:pic(l.blob),orig:pic(l.orig)}))}};
const blobOf=c=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('no image')),'image/png'));
const loadImg=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('bad image'));i.src=src});
const imgOfBlob=async b=>{const u=URL.createObjectURL(b);try{return await loadImg(u)}finally{setTimeout(()=>URL.revokeObjectURL(u),5000)}};

/* ---------- tools ---------- */
const TOOLS={
 pencil:{n:'Pencil',s:9,a:.85,min:2,max:60},pen:{n:'Pen',s:10,a:1,min:2,max:80},marker:{n:'Marker',s:46,a:.55,min:8,max:160},
 crayon:{n:'Crayon',s:34,a:.95,min:8,max:140},paint:{n:'Paintbrush',s:44,a:.92,min:4,max:200},spray:{n:'Spray paint',s:130,a:1,min:30,max:400},
 eraser:{n:'Eraser',s:60,a:1,min:6,max:300},fill:{n:'Fill',s:1,a:1,min:1,max:1},tint:{n:'Change color',s:40,a:1,min:10,max:160}};
Object.defineProperty(TOOLS,'tintb',{value:{n:'Color brush',s:60,a:1,min:8,max:300}}); // not on the tool shelf
let tintMode='tap';const sizeKey=()=>tool==='tint'&&tintMode!=='tap'?'tintb':tool;
const sizes=LS.get('sizes',{}),strengths=LS.get('strengths',{});
let tool='pen',color=LS.get('color','#1b1b1f'),mirror=false,inside=true,penSeen=LS.get('pen',false),fingerDraws=LS.get('finger',!penSeen),pMin=1,pMax=0,realPressure=LS.get('pressure',false);
const COLORS=['#1b1b1f','#6d7278','#b9bec3','#ffffff','#7a4a2a','#b5784a','#e8b88f','#f9dcc4','#c4242b','#f0503c','#f58a2c','#ffc93c','#fff06a','#9bd13c','#2f9e52','#14695a','#45c4c0','#5cb8f2','#2468d6','#1c2f6b','#6b3fb5','#b566d9','#f06cae','#ffb6cf'];
function toolSvg(t,c){const body='#fff',o='stroke="#142b29" stroke-width="2.500" stroke-linejoin="round"';const w=c;
 const g={pencil:`<path d="M0 12H66V32H0z" fill="${w}" ${o}/><path d="M0 19H66M0 26H66" ${o} stroke-width="1"/><path d="M66 12L92 22L66 32z" fill="#f2d3a5" ${o}/><path d="M84 19L92 22L84 25z" fill="${w}" ${o}/>`,
 pen:`<path d="M0 11H62L74 17V27L62 33H0z" fill="${body}" ${o}/><path d="M30 11H40V33H30z" fill="${w}" ${o}/><path d="M74 19L88 21V23L74 25z" fill="${w}" ${o}/>`,
 marker:`<path d="M0 6H58V38H0z" fill="${w}" ${o}/><path d="M58 11H70V33H58z" fill="${body}" ${o}/><path d="M70 14H80L88 30H70z" fill="${w}" ${o}/>`,
 crayon:`<path d="M0 9H64V35H0z" fill="${w}" ${o}/><path d="M14 9V35M54 9V35" ${o}/><path d="M64 13L84 18V26L64 31z" fill="${w}" ${o}/>`,
 paint:`<path d="M0 17L46 14V30L0 27z" fill="#c98b4e" ${o}/><path d="M46 12H64V32H46z" fill="#cfd6d8" ${o}/><path d="M64 12Q82 10 94 22Q82 34 64 32z" fill="${w}" ${o}/>`,
 spray:`<path d="M0 5H62Q72 7 72 14V30Q72 37 62 39H0z" fill="${w}" ${o}/><path d="M20 5V39M50 5V39" ${o}/><path d="M72 15H84V29H72z" fill="${body}" ${o}/>`,
 eraser:`<path d="M0 8H56V36H0z" fill="#3b7dd8" ${o}/><path d="M56 8H78Q86 8 86 16V28Q86 36 78 36H56z" fill="#ffb3bd" ${o}/>`,
 fill:`<path d="M34 12L70 4L82 30L48 42z" fill="${body}" ${o}/><path d="M74 13Q94 14 90 36Q86 40 84 34Q84 24 78 22z" fill="${w}" ${o}/><path d="M34 12Q50 -4 70 4" fill="none" ${o}/>`,
 tint:`<path d="M0 17H40V27H0z" fill="${body}" ${o}/><path d="M40 12H50V32H40z" fill="#142b29" ${o}/><path d="M72 3L78 15L91 17L81 26L84 39L72 32L60 39L63 26L53 17L66 15z" fill="${w}" ${o}/>`}[t];
 return`<svg viewBox="0 0 104 44">${g}</svg>`}
function drawTools(){$('tools').innerHTML=Object.keys(TOOLS).map(t=>`<button data-t="${t}" aria-label="${TOOLS[t].n}" aria-pressed="${t===tool}">${toolSvg(t,color)}</button>`).join('')}
const sizeOf=t=>sizes[t]??TOOLS[t].s,strOf=t=>strengths[t]??100;
const toSl=(t,v)=>{const{min,max}=TOOLS[t];return max===min?0:100*Math.log(v/min)/Math.log(max/min)},fromSl=(t,v)=>TOOLS[t].min*Math.pow(TOOLS[t].max/TOOLS[t].min,v/100);
function setTool(t){tool=t;for(const b of $('tools').children)b.setAttribute('aria-pressed',b.dataset.t===t);const k=sizeKey();$('size').value=toSl(k,sizeOf(k));$('size').disabled=t==='fill';$('sizeName').textContent=k==='tint'?'Area':'Size';$('tintBar').hidden=t!=='tint';for(const b of $('tintBar').querySelectorAll('[data-m]'))b.setAttribute('aria-pressed',b.dataset.m===tintMode);$('strength').value=strOf(t);traceSync()}
function setColor(c,rebuild=true){color=c;LS.set('color',c);$('current').style.background=c;for(const b of $('wells').children)b.setAttribute('aria-pressed',b.dataset.c===c);if(rebuild)drawTools();if(tool==='eraser')setTool('pen')}

/* ---------- document ---------- */
let doc=null,W=0,H=0,view={x:0,y:0,s:1},undoS=[],redoS=[],dirty=false,saveT,saving=null,nextId=1;
let strokeC,beforeC,maskC,lineC,partsC,grain,lineEdit=false,guideEl=null;
// The black lines behave like a layer while he edits them. Clearing the blob makes them save again.
const LINES={vis:true,op:1,get c(){return lineC},get blob(){return null},set blob(v){doc.line=null;doc.lineA=null}};
const act=()=>lineEdit&&lineC?LINES:doc.layers[doc.active];
const ctxLayer=(o={})=>{const c=mk(W,H,false);if(o.img)c.x.drawImage(o.img,0,0);return{id:nextId++,c,name:o.name||'Layer',op:o.op??1,vis:o.vis??true,blob:o.blob||null,orig:o.orig||null,photo:o.photo||null}};
function makeGrain(){const g=mk(256,256),d=g.x.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){d.data[i+3]=Math.random()*255}g.x.putImageData(d,0,0);const o=mk(512,512);o.x.drawImage(g,0,0,512,512);const q=o.x.getImageData(0,0,512,512);for(let i=3;i<q.data.length;i+=4)q.data[i]=q.data[i]>88?255:0;o.x.putImageData(q,0,0);return o}
function restack(){const s=$('stage');s.replaceChildren();doc.layers.forEach((l,i)=>{l.c.style.opacity=l.op;l.c.style.display=l.vis?'':'none';s.append(l.c);if(i===doc.active&&!lineEdit)s.append(strokeC)});if(lineC)s.append(lineC);if(lineEdit)s.append(strokeC);s.append(partsC);if(guideEl)s.append(guideEl)}
async function openDoc(rec){
 W=rec.w;H=rec.h;strokeC=mk(W,H);beforeC=mk(W,H);maskC=mk(W,H);partsC=mk(W,H);lineEdit=false;grain=grain||makeGrain();lineC=null;
 doc={id:rec.id,created:rec.created,layers:[],active:0,line:rec.line||null,kind:rec.kind||null,opts:rec.opts||{},parts:rec.parts||[],pin:rec.pin||null,coach:rec.coach||null,gaps:rec.gaps||0,trace:rec.trace||0};guideEl=null;
 for(const l of rec.layers)doc.layers.push(ctxLayer({...l,img:l.blob?await imgOfBlob(l.blob):l.img,photo:l.orig?await imgOfBlob(l.orig):l.photo}));
 if(!doc.layers.length)doc.layers.push(ctxLayer({name:'Layer 1'}));
 doc.active=clamp(rec.active??doc.layers.length-1,0,doc.layers.length-1);
 if(rec.line){lineC=mk(W,H);lineC.x.drawImage(await imgOfBlob(rec.line),0,0);doc.lineA=null}
 if(!doc.kind&&lineC)await spotJersey();if(doc.parts.length)await loadFonts();drawParts();
 undoS=[];redoS=[];dirty=!!rec.fresh;$('stage').style.width=W+'px';$('stage').style.height=H+'px';
 $('gallery').hidden=true;$('editor').hidden=false;$('inside').hidden=!lineC;setTool(lineC?'marker':'pen');restack();kitClose();setLineEdit(!!doc.trace&&!!tracePhoto()?.vis,true);if(lineEdit)setTool('pen');coachShow();fit();hist();closePop();showPin();if(dirty)queueSave()}
function lineAlpha(){if(!lineC)return null;if(!doc.lineA){const d=lineC.x.getImageData(0,0,W,H).data,a=new Uint8Array(W*H);for(let i=0;i<a.length;i++)a[i]=d[i*4+3];doc.lineA=a;doc.lineD=doc.area=null}return doc.lineA}
function fit(){const r=$('desk').getBoundingClientRect(),tray=$('tray').offsetHeight||$('kit').offsetHeight,L=96,T=62+($('coach').hidden?0:$('coach').offsetHeight+10),aw=r.width-L-20,ah=r.height-T-tray-24-($('tintBar').hidden&&$('traceBar').hidden?0:46);view.s=Math.min(aw/W,ah/H);view.x=L+(aw-W*view.s)/2;view.y=T+(ah-H*view.s)/2;place()}
const place=()=>{$('stage').style.transform=`translate(${view.x}px,${view.y}px) scale(${view.s})`;placeSel()};
function composite(w=W,h=H,noLine){const c=mk(w,h),x=c.x;x.fillStyle='#fff';x.fillRect(0,0,w,h);x.imageSmoothingQuality='high';for(const l of doc.layers)if(l.vis){x.globalAlpha=l.op;x.drawImage(l.c,0,0,w,h)}x.globalAlpha=1;if(lineC&&!noLine)x.drawImage(lineC,0,0,w,h);x.drawImage(partsC,0,0,w,h);return c}
function queueSave(){dirty=true;clearTimeout(saveT);saveT=setTimeout(save,1500)}
async function save(){clearTimeout(saveT);if(saving)await saving;if(!doc||!dirty)return;if(st){queueSave();return}
 const d=doc;dirty=false;saving=(async()=>{try{
  const th=await blobOf(composite(Math.round(W/4),Math.round(H/4)));const layers=[];
  for(const l of d.layers){const b=l.blob||await blobOf(l.c);l.blob=b;if(l.photo&&!l.orig)l.orig=await blobOf(l.photo);layers.push({blob:await bytes(b),name:l.name,op:l.op,vis:l.vis,...(l.orig?{orig:await bytes(l.orig)}:{})})}
  if(lineC&&!d.line)d.line=await blobOf(lineC);const line=await bytes(d.line),thumb=await bytes(th),now=Date.now();
  await idb('readwrite',(s,t)=>{t.put({id:d.id,updated:now,thumb});return s.put({id:d.id,created:d.created,updated:now,w:d.layers[0].c.width,h:d.layers[0].c.height,layers,active:d.active,line,kind:d.kind,opts:d.opts,parts:JSON.parse(JSON.stringify(d.parts)),pin:d.pin,coach:d.coach,gaps:d.gaps,trace:d.trace})});
 }catch(e){console.error(e);dirty=true;toast("Couldn't save. The iPad may be out of space.",5000)}})();await saving;saving=null}
async function closeDoc(){endStroke(true);if(saving)await saving;if(dirty)await save();if(dirty){toast("This drawing isn't saved yet, so it's staying open.",5000);queueSave();return}
 $('stage').replaceChildren();for(const c of[strokeC,beforeC,maskC,lineC,partsC,...doc.layers.map(l=>l.c)])if(c)c.width=c.height=0;doc=null;lineC=null;undoS=[];redoS=[];closePop();kitClose();$('pin').hidden=true;$('editor').hidden=true;$('gallery').hidden=false;await showDocs()}

/* ---------- undo ---------- */
const hist=()=>{$('undo').disabled=!undoS.length;$('redo').disabled=!redoS.length};
function pushUndo(u){undoS.push(u);redoS=[];let m=0;for(let i=undoS.length-1;i>=0;i--){m+=undoS[i].d?undoS[i].d.data.length:undoS[i].layers?2e6:0;if(m>16e7||undoS.length-i>60){undoS.splice(0,i+1);break}}hist();queueSave()}
function patch(l,r,from){const x=clamp(Math.floor(r[0]),0,W),y=clamp(Math.floor(r[1]),0,H),x2=clamp(Math.ceil(r[2]),0,W),y2=clamp(Math.ceil(r[3]),0,H);if(x2<=x||y2<=y)return null;return{l,x,y,d:from.x.getImageData(x,y,x2-x,y2-y)}}
function swap(u){if(u.all){const o={all:u.all.map(swap).reverse()};return o}
 if(u.parts){const o={parts:doc.parts,opts:doc.opts};doc.parts=u.parts;doc.opts=u.opts;sel=doc.parts.find(p=>sel&&p.id===sel.id)||null;drawParts();if(kitOn)kitDraw();return o}
 if(u.layers){const o={layers:[...doc.layers],active:doc.active};doc.layers=u.layers;doc.active=u.active;restack();return o}
 const o={l:u.l,x:u.x,y:u.y,d:u.l.c.x.getImageData(u.x,u.y,u.d.width,u.d.height)};u.l.c.x.putImageData(u.d,u.x,u.y);u.l.blob=null;return o}
function undo(){if(st||!undoS.length)return;redoS.push(swap(undoS.pop()));hist();queueSave();if(popKind==='layers')layersPop()}
function redo(){if(st||!redoS.length)return;undoS.push(swap(redoS.pop()));hist();queueSave();if(popKind==='layers')layersPop()}
const structural=f=>{const u={layers:[...doc.layers],active:doc.active};f();pushUndo(u);restack();layersPop()};

/* ---------- fill ---------- */
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function flood(sx,sy,open){const seen=new Uint8Array(W*H),q=new Int32Array(W*H);let a=0,b=0,x0=W,y0=H,x1=0,y1=0;const s=sy*W+sx;if(!open(s))return null;seen[s]=1;q[b++]=s;
 while(a<b){const i=q[a++],x=i%W,y=(i-x)/W;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;let j;
  if(x>0&&!seen[j=i-1]&&open(j)){seen[j]=1;q[b++]=j}if(x<W-1&&!seen[j=i+1]&&open(j)){seen[j]=1;q[b++]=j}if(y>0&&!seen[j=i-W]&&open(j)){seen[j]=1;q[b++]=j}if(y<H-1&&!seen[j=i+W]&&open(j)){seen[j]=1;q[b++]=j}}
 return{seen,q,n:b,r:[x0,y0,x1+1,y1+1]}}
const WALL=110;
function nearOpen(x,y){const a=lineAlpha();for(let r=0;r<16;r++)for(let k=0;k<(r?16:1);k++){const u=Math.round(x+r*Math.cos(k*Math.PI/8)),v=Math.round(y+r*Math.sin(k*Math.PI/8));if(u>=0&&v>=0&&u<W&&v<H&&a[v*W+u]<WALL)return[u,v]}return null}
/* His own lines have small gaps, so color must not leak through them. Areas are found with the lines thickened,
   then every leftover spot joins the nearest area, which splits a gap down the middle and still fills the corners. */
const GAP=16;
function lineDist(){const A=lineAlpha();if(!doc.lineD){const D=new Uint8Array(W*H);for(let i=0;i<D.length;i++){if(A[i]>=WALL)continue;const x=i%W;let v=200;if(x&&D[i-1]<v)v=D[i-1];if(i>=W){if(D[i-W]<v)v=D[i-W];if(x&&D[i-W-1]<v)v=D[i-W-1];if(x<W-1&&D[i-W+1]<v)v=D[i-W+1]}D[i]=v+1}
  for(let i=D.length-1;i>=0;i--){if(!D[i])continue;const x=i%W;let v=D[i]-1;if(x<W-1&&D[i+1]<v)v=D[i+1];if(i<W*(H-1)){if(D[i+W]<v)v=D[i+W];if(x<W-1&&D[i+W+1]<v)v=D[i+W+1];if(x&&D[i+W-1]<v)v=D[i+W-1]}D[i]=v+1}doc.lineD=D}return doc.lineD}
function area(x,y){const A=lineAlpha();if(!doc.gaps)return flood(x,y,i=>A[i]<WALL);const at=y*W+x;if(doc.area&&doc.area.seen[at])return doc.area;const D=lineDist();let r=0,s=at;
 for(const t of[GAP,11,7,4,2]){let hit=-1;const seen=new Set([at]);let edge=[at];for(let k=0;k<=t*1.5&&hit<0&&edge.length;k++){const nx=[];for(const i of edge){if(D[i]>t){hit=i;break}const X=i%W;for(const j of[X?i-1:-1,X<W-1?i+1:-1,i-W,i+W])if(j>=0&&j<A.length&&D[j]&&!seen.has(j)){seen.add(j);nx.push(j)}}edge=nx}if(hit>=0){r=t;s=hit;break}}
 if(!r)return doc.area=flood(x,y,i=>A[i]<WALL);
 const core=flood(s%W,(s/W)|0,i=>D[i]>r),L=core.seen,q=new Int32Array(W*H);let a=0,b=0;
 for(let i=0;i<L.length;i++){if(L[i])q[b++]=i;else if(D[i]>r){L[i]=2;q[b++]=i}}
 while(a<b){const i=q[a++],X=i%W,v=L[i];let j;if(X&&!L[j=i-1]&&D[j]){L[j]=v;q[b++]=j}if(X<W-1&&!L[j=i+1]&&D[j]){L[j]=v;q[b++]=j}if(i>=W&&!L[j=i-W]&&D[j]){L[j]=v;q[b++]=j}if(i<W*(H-1)&&!L[j=i+W]&&D[j]){L[j]=v;q[b++]=j}}
 let n=0,x0=W,y0=H,x1=0,y1=0;for(let i=0;i<L.length;i++)if(L[i]===1){q[n++]=i;const X=i%W,Y=(i-X)/W;if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y}else L[i]=0;
 return doc.area={seen:L,q,n,r:[x0,y0,x1+1,y1+1]}}
function doFill(px,py){if(lineEdit){toast('Pick the pen or the eraser to change lines.');return}let x=Math.floor(px),y=Math.floor(py);if(x<0||y<0||x>=W||y>=H)return;let R;const A=lineAlpha();
 if(A){const p=nearOpen(x,y);if(!p)return;R=area(p[0],p[1]);if(R)R={...R,seen:R.seen.slice()}}
 else{const d=new Uint32Array(composite().x.getImageData(0,0,W,H).data.buffer),s=d[y*W+x],r=s&255,g=s>>8&255,b=s>>16&255;R=flood(x,y,i=>{const v=d[i];return v===s||Math.abs((v&255)-r)+Math.abs((v>>8&255)-g)+Math.abs((v>>16&255)-b)<72})}
 if(!R)return;const l=act(),[x0,y0,x1,y1]=R.r,G=4,u=patch(l,[x0-G,y0-G,x1+G,y1+G],l.c),w=u.d.width,h=u.d.height,o=new ImageData(new Uint8ClampedArray(u.d.data),w,h),D=o.data,[cr,cg,cb]=rgb(color),al=strOf('fill')/100;
 const over=k=>{const ba=D[k+3]/255,na=al+ba*(1-al);D[k]=(cr*al+D[k]*ba*(1-al))/na;D[k+1]=(cg*al+D[k+1]*ba*(1-al))/na;D[k+2]=(cb*al+D[k+2]*ba*(1-al))/na;D[k+3]=na*255};
 const under=k=>{const ta=D[k+3]/255,ba=al*(1-ta),na=ta+ba;if(na<=0)return;D[k]=(D[k]*ta+cr*ba)/na;D[k+1]=(D[k+1]*ta+cg*ba)/na;D[k+2]=(D[k+2]*ta+cb*ba)/na;D[k+3]=na*255};
 let fr=[];for(let k=0;k<R.n;k++){const i=R.q[k],X=i%W,Y=(i-X)/W;over(((Y-u.y)*w+X-u.x)*4);if((X>0&&!R.seen[i-1])||(X<W-1&&!R.seen[i+1])||(Y>0&&!R.seen[i-W])||(Y<H-1&&!R.seen[i+W]))fr.push(i)}
 // Bleed a few pixels under the line so no white halo shows.
 for(let g=0;g<(A?4:2);g++){const nx=[];for(const i of fr){const X=i%W;for(const j of[X>0?i-1:-1,X<W-1?i+1:-1,i-W,i+W])if(j>=0&&j<W*H&&!R.seen[j]){R.seen[j]=1;nx.push(j);const Y=(j-j%W)/W,k=((Y-u.y)*w+j%W-u.x)*4;A?over(k):under(k)}}fr=nx}
 l.c.x.putImageData(o,u.x,u.y);l.blob=null;pushUndo(u)}
function buildMask(x,y){const A=lineAlpha(),m=maskC.x.createImageData(W,H),M=new Uint32Array(m.data.buffer);let any=false;
 for(const X of mirror?[x,W-x]:[x]){const p=nearOpen(Math.floor(X),Math.floor(y));if(!p)continue;const R=area(p[0],p[1]);if(!R)continue;any=true;for(let k=0;k<R.n;k++){const i=R.q[k];M[i]=0xff000000;if(i%W>2&&i%W<W-3&&i>W*3&&i<W*(H-3))for(const j of[1,2,3])M[i+j]=M[i-j]=M[i+j*W]=M[i-j*W]=0xff000000}}
 if(any)maskC.x.putImageData(m,0,0);return any}

/* ---------- brush ---------- */
let st=null;
function tip(t,c){const s=t==='spray'?8:128,k=mk(s,s),x=k.x,r=s/2;x.fillStyle=c;
 if(t==='marker'){x.translate(r,r);x.rotate(-.7);x.beginPath();x.roundRect?x.roundRect(-r*.92,-r*.42,r*1.84,r*.84,r*.2):x.rect(-r*.92,-r*.42,r*1.84,r*.84);x.fill()}
 else if(t==='paint'){const[a,b,d]=rgb(c);const g=x.createRadialGradient(r,r,r*.55,r,r,r);g.addColorStop(0,`rgba(${a},${b},${d},1)`);g.addColorStop(1,`rgba(${a},${b},${d},0)`);x.fillStyle=g;x.fillRect(0,0,s,s)}
 else if(t==='pencil'){const[a,b,d]=rgb(c);const g=x.createRadialGradient(r,r,r*.3,r,r,r);g.addColorStop(0,`rgba(${a},${b},${d},.8)`);g.addColorStop(1,`rgba(${a},${b},${d},.1)`);x.fillStyle=g;x.beginPath();x.arc(r,r,r,0,7);x.fill()}
 else{x.beginPath();x.arc(r,r,r-1,0,7);x.fill()}return k}
const grow=(d,x,y,r)=>d?[Math.min(d[0],x-r),Math.min(d[1],y-r),Math.max(d[2],x+r),Math.max(d[3],y+r)]:[x-r,y-r,x+r,y+r];
function dab1(x,y,w,a){const c=st.ctx;c.globalAlpha=a;if(st.t==='spray'){const n=Math.ceil(w/4);for(let i=0;i<n;i++){const q=Math.random()*6.283,r=w/2*Math.sqrt(Math.random())*(.55+.45*Math.random()),s=2+Math.random()*3;c.drawImage(st.tip,x+r*Math.cos(q)-s/2,y+r*Math.sin(q)-s/2,s,s)}}
 else c.drawImage(st.tip,x-w/2,y-w/2,w,w);st.fr=grow(st.fr,x,y,w/2+3);st.dirty=grow(st.dirty,x,y,w/2+3)}
const dab=(x,y,w,a)=>{dab1(x,y,w,a);if(mirror)dab1(W-x,y,w,a)};
function shape(p,ramp){const s=st.size,t=st.t,q=p.p;let w=s,a=1;
 if(t==='pen')w=s*(.4+.75*q);else if(t==='paint')w=s*(.2+1.05*q)*ramp;else if(t==='pencil'){w=s*(.7+.45*q)*(1+p.sh*6);a=(.55+.45*q)*(1-.72*p.sh)}
 else if(t==='crayon')w=s*(.8+.3*q)*(1+p.sh*.8);else if(t==='eraser')w=s*(st.usesP?.5+.7*q:1);return[Math.max(1,w),a]}
function seg(a,c,b){const L=Math.hypot(c.x-a.x,c.y-a.y)+Math.hypot(b.x-c.x,b.y-c.y);if(L<.01)return;const n=Math.max(1,Math.ceil(L/2));let px=a.x,py=a.y;
 for(let i=1;i<=n;i++){const t=i/n,u=1-t,x=u*u*a.x+2*u*t*c.x+t*t*b.x,y=u*u*a.y+2*u*t*c.y+t*t*b.y;st.len+=Math.hypot(x-px,y-py);px=x;py=y;
  const p={p:lerp(a.p,b.p,t),sh:lerp(a.sh,b.sh,t)},[w,al]=shape(p,Math.min(1,.35+st.len/(st.size*2.500)));const gap=Math.max(1,w*(st.t==='spray'?.12:st.t==='pencil'?.22:.07));if(st.len-st.at>=gap){st.at=st.len;dab(x,y,w,al)}}}
function flush(){if(!st||!st.fr)return;const r=st.fr;st.fr=null;if(st.er)return;const rects=mirror?[r]:[r];for(const q of rects){const c=strokeC.x;c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.beginPath();c.rect(Math.floor(q[0]),Math.floor(q[1]),Math.ceil(q[2]-q[0])+1,Math.ceil(q[3]-q[1])+1);c.clip();c.globalCompositeOperation='destination-in';
  if(st.mask)c.drawImage(maskC,0,0);if(st.t==='crayon'||st.t==='pencil'){c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,W,H)}c.restore()}}
function sample(e){const x=(e.clientX-view.x)/view.s,y=(e.clientY-view.y)/view.s,pen=e.pointerType==='pen';let p;
 if(pen&&e.pressure>0){pMin=Math.min(pMin,e.pressure);pMax=Math.max(pMax,e.pressure);if(!realPressure&&pMax-pMin>.15&&pMin>0){realPressure=true;LS.set('pressure',true)}}
 const now=e.timeStamp,l=st&&st.raw;if(pen&&realPressure)p=Math.pow(clamp(e.pressure,0,1),.7);
 else{const v=l?Math.hypot(e.clientX-l.cx,e.clientY-l.cy)/Math.max(1,now-l.t):0,want=l?1-Math.min(.72,v/3.500):.62;p=l?lerp(l.p,want,.22):.62}
 let al=e.altitudeAngle;if(al==null&&(e.tiltX||e.tiltY))al=Math.PI/2-Math.min(1.500,Math.hypot(e.tiltX,e.tiltY)*Math.PI/180);const sh=pen&&al>.05?clamp((.85-al)/.5,0,1):0;return{x,y,p,sh,cx:e.clientX,cy:e.clientY,t:now}}
function startStroke(e){let l=act();if(!l.vis){toast('This layer is hidden. Turn it back on in Layers.');return}
 const p0=sample(e);if(tool==='tint'){if(tintMode==='tap'){doTint(p0.x,p0.y);return}l=brushLayer(p0.x,p0.y);if(!l)return}const tb=tool==='tint'?tintMode:null;if(tool==='fill'){doFill(p0.x,p0.y);if(mirror&&Math.abs(W-2*p0.x)>4)doFill(W-p0.x,p0.y);return}
 const er=tool==='eraser',ink=lineEdit&&!er;st={id:e.pointerId,type:e.pointerType,t:tb?'tintb':ink?'pen':tool,size:ink?Math.min(24,sizeOf('pen')):sizeOf(sizeKey()),l,er,tb,len:0,at:0,fr:null,dirty:null,raw:p0,sm:p0,mid:p0,n:0,usesP:realPressure&&e.pointerType==='pen'};
 beforeC.x.globalCompositeOperation='copy';if(er){beforeC.x.drawImage(l.c,0,0);st.ctx=l.c.x;st.ctx.save();st.ctx.globalCompositeOperation='destination-out'}
 else{strokeC.x.clearRect(0,0,W,H);st.ctx=strokeC.x;st.op=ink?1:TOOLS[tool].a*strOf(tool)/100;strokeC.style.opacity=tb?.6:st.op*l.op;strokeC.style.mixBlendMode=!ink&&tool==='marker'?'multiply':'normal';st.mask=!!(inside&&lineC&&!ink&&p0.x>=0&&p0.y>=0&&p0.x<W&&p0.y<H&&buildMask(p0.x,p0.y))}
 st.tip=tip(tb?'paint':ink?'pen':tool,er?'#000000':ink?'#101010':tb==='back'?'#ffffff':color);const[w,a]=shape(p0,.6);dab(p0.x,p0.y,w,a);flush()}
function moveStroke(e){let ev=e.getCoalescedEvents?e.getCoalescedEvents():[];if(!ev.length)ev=[e];for(const q of ev){const r=sample(q);if(r.cx===st.raw.cx&&r.cy===st.raw.cy)continue;st.raw=r;const s=st.sm,k=.6,n={x:lerp(s.x,r.x,k),y:lerp(s.y,r.y,k),p:lerp(s.p,r.p,.5),sh:lerp(s.sh,r.sh,.3)},m={x:(s.x+n.x)/2,y:(s.y+n.y)/2,p:(s.p+n.p)/2,sh:n.sh};seg(st.mid,s,m);st.mid=m;st.sm=n;st.n++}flush()}
function endStroke(commit){if(!st)return;if(commit&&st.n)seg(st.mid,st.sm,{...st.raw,p:st.t==='paint'?st.raw.p*.35:st.raw.p});flush();const s=st;st=null;clearInterval(sprayT);const r=s.dirty,l=s.l;
 if(s.er){s.ctx.restore();s.ctx.globalAlpha=1;if(!commit){l.c.x.save();l.c.x.globalCompositeOperation='copy';l.c.x.drawImage(beforeC,0,0);l.c.x.restore();return}const u=patch(l,r,beforeC);if(u){l.blob=null;pushUndo(u)}return}
 if(s.tb){if(commit)brushTint(l,r,s)}else if(commit){const u=patch(l,r,l.c);if(u){const c=l.c.x;c.save();c.globalAlpha=s.op;c.globalCompositeOperation=s.t==='marker'?'multiply':'source-over';c.drawImage(strokeC,0,0);c.restore();l.blob=null;pushUndo(u)}}
 strokeC.x.globalAlpha=1;strokeC.x.clearRect(0,0,W,H)}
let sprayT;const startSpray=()=>{clearInterval(sprayT);if(st&&st.t==='spray')sprayT=setInterval(()=>{if(!st)return clearInterval(sprayT);dab(st.sm.x,st.sm.y,st.size,1);flush()},40)};

/* ---------- pen, fingers, gestures ---------- */
const touches=new Map();let pinch=null,tap=null,lastPen=-1e9;const desk=$('desk');
function setFinger(v,quiet){fingerDraws=v;LS.set('finger',v);$('finger').setAttribute('aria-pressed',v);if(!quiet)toast(v?'Fingers draw now.':'Only the pen draws now. Two fingers move and zoom.')}
desk.addEventListener('pointerdown',e=>{e.preventDefault();if(!$('pop').hidden){closePop();if(e.pointerType==='touch')return}
 if(kitOn&&kitDown(e))return;
 if(e.pointerType!=='touch'){if(e.button>0)return;if(e.pointerType==='pen'){lastPen=e.timeStamp;if(!penSeen){penSeen=true;LS.set('pen',true);setFinger(false,true);toast("Pen found. Your hand won't draw now.",3000)}}
  if(st)endStroke(st.type!=='touch');pinch=tap=null;try{desk.setPointerCapture(e.pointerId)}catch{}startStroke(e);startSpray();return}
 if(st&&st.type==='pen')return;touches.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});try{desk.setPointerCapture(e.pointerId)}catch{}
 const n=touches.size;if(n===1){tap={t:e.timeStamp,n:1,ok:e.timeStamp-lastPen>600};if(fingerDraws&&!kitOn){startStroke(e);startSpray()}}
 else{if(st&&st.type==='touch')endStroke(false);if(tap){tap.n=Math.max(tap.n,n);if(e.timeStamp-tap.t>180)tap.ok=false}if(n===2&&e.timeStamp-lastPen>600)startPinch()}});
function startPinch(){const[a,b]=[...touches.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)||1,cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,v:{...view},go:false}}
desk.addEventListener('pointermove',e=>{if(kitMove(e))return;if(st&&e.pointerId===st.id){if(e.pointerType==='pen')lastPen=e.timeStamp;moveStroke(e);return}const t=touches.get(e.pointerId);if(!t)return;t.x=e.clientX;t.y=e.clientY;if(tap&&Math.hypot(t.x-t.x0,t.y-t.y0)>14)tap.ok=false;
 if(pinch&&touches.size>=2){const[a,b]=[...touches.values()],d=Math.hypot(a.x-b.x,a.y-b.y),cx=(a.x+b.x)/2,cy=(a.y+b.y)/2;if(!pinch.go&&Math.abs(d-pinch.d)<10&&Math.hypot(cx-pinch.cx,cy-pinch.cy)<10)return;pinch.go=true;const v=pinch.v,s=clamp(v.s*d/pinch.d,.1,8);view={s,x:cx-(pinch.cx-v.x)*s/v.s,y:cy-(pinch.cy-v.y)*s/v.s};place()}});
function up(e,cancel){if(kitUp(e))return;if(st&&e.pointerId===st.id){if(e.pointerType==='pen')lastPen=e.timeStamp;endStroke(!(cancel&&e.pointerType==='touch'))}
 if(touches.delete(e.pointerId)){if(touches.size<2)pinch=null;if(!touches.size&&tap){const k=tap;tap=null;if(!cancel&&k.ok&&e.timeStamp-k.t<320){if(k.n===2)undo();else if(k.n===3)redo()}const m=100;view.x=clamp(view.x,m-W*view.s,innerWidth-m);view.y=clamp(view.y,m-H*view.s,innerHeight-m);place()}}}
desk.addEventListener('pointerup',e=>up(e,false));desk.addEventListener('pointercancel',e=>up(e,true));
desk.addEventListener('wheel',e=>{e.preventDefault();const s=clamp(view.s*Math.exp(-e.deltaY*.003),.1,8);view={s,x:e.clientX-(e.clientX-view.x)*s/view.s,y:e.clientY-(e.clientY-view.y)*s/view.s};place()},{passive:false});
for(const t of['touchstart','touchmove'])desk.addEventListener(t,e=>e.preventDefault(),{passive:false});
for(const t of['gesturestart','gesturechange','contextmenu','dblclick'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});
addEventListener('resize',()=>{if(doc)fit()});
addEventListener('keydown',e=>{if(!doc||!$('sheet').hidden)return;if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo()}});

/* ---------- color mixer and layers ---------- */
let popKind=null;const closePop=()=>{$('pop').hidden=true;popKind=null};
const hsv2=(h,s,v)=>{const f=n=>{const k=(n+h/60)%6;return Math.round(255*(v-v*s*Math.max(0,Math.min(k,4-k,1)))).toString(16).padStart(2,'0')};return'#'+f(5)+f(3)+f(1)};
const toHsv=c=>{const[r,g,b]=rgb(c).map(v=>v/255),M=Math.max(r,g,b),d=M-Math.min(r,g,b);let h=0;if(d)h=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;return[h*60,M?d/M:0,M]};
function colorPop(){popKind='color';const p=$('pop');let[h,s,v]=toHsv(color);p.innerHTML='<div id="sv"><b></b></div><div id="hue"><b></b></div>';p.hidden=false;p.style.cssText=`left:16px;bottom:${$('tray').offsetHeight+12}px`;
 const sv=$('sv'),hu=$('hue'),show=()=>{sv.style.background=`linear-gradient(transparent,#000),linear-gradient(90deg,#fff,hsl(${h} 100% 50%))`;sv.firstChild.style.cssText=`left:${s*100}%;top:${(1-v)*100}%;background:${hsv2(h,s,v)}`;hu.firstChild.style.cssText=`left:${h/3.6}%;background:hsl(${h} 100% 50%)`};show();
 const drag=(el,f)=>{const go=e=>{const r=el.getBoundingClientRect();f(clamp((e.clientX-r.left)/r.width,0,1),clamp((e.clientY-r.top)/r.height,0,1));show();setColor(hsv2(h,s,v),false)};el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);go(e);el.onpointermove=go};el.onpointerup=el.onpointercancel=()=>{el.onpointermove=null;drawTools()}};
 drag(sv,(x,y)=>{s=x;v=1-y});drag(hu,x=>{h=Math.min(359.9,x*360)})}
const IC={eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',off:'<path d="M3 3l18 18M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',dn:'<path d="M12 5v14M6 13l6 6 6-6"/>',del:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>'};
function layersPop(){popKind='layers';const p=$('pop'),n=doc.layers.length;p.hidden=false;p.style.cssText=`right:12px;top:${$('top').offsetTop+54}px`;
 p.innerHTML=doc.layers.map((l,i)=>`<div class="layer ${i===doc.active?'on':''}" data-i="${i}"><div><button class="nm" data-a="pick">${esc(l.name)}</button>${[['vis',l.vis?'eye':'off',l.vis?'Hide':'Show',0],['up','up','Move up',i===n-1],['dn','dn','Move down',i===0],['del','del','Delete',n===1]].map(([a,k,t,d])=>`<button class="ic" data-a="${a}" aria-label="${t} ${esc(l.name)}" ${d?'disabled':''}><svg viewBox="0 0 24 24">${IC[k]}</svg></button>`).join('')}</div>${i===doc.active?`<input type="range" min="5" max="100" value="${Math.round(l.op*100)}" aria-label="See-through amount" style="width:100%">`:''}</div>`).reverse().join('')+`<div class="row"><button class="btn" data-a="add" ${n>=5?'disabled':''}>${n>=5?'5 layers is the limit':'Add a layer'}</button><button class="btn" data-a="clear">Clear layer</button></div>`}
$('pop').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||popKind!=='layers')return;const a=b.dataset.a,row=b.closest('[data-i]'),i=row?+row.dataset.i:doc.active,L=doc.layers;
 if(a==='pick'){doc.active=i;restack();queueSave();layersPop()}if(a==='vis'){L[i].vis=!L[i].vis;restack();queueSave();layersPop()}
 if(a==='add')structural(()=>{const k=1+Math.max(0,...L.map(l=>+(/^Layer (\d+)$/.exec(l.name)||[])[1]||0));doc.layers=[...L];doc.layers.splice(doc.active+1,0,ctxLayer({name:'Layer '+k}));doc.active++});
 if(a==='del'&&L.length>1)structural(()=>{doc.layers=L.filter((_,j)=>j!==i);if(doc.active>i||doc.active>=doc.layers.length)doc.active=Math.max(0,doc.active-1)});
 if(a==='up'||a==='dn')structural(()=>{const j=i+(a==='up'?1:-1),k=[...L],cur=L[doc.active];[k[i],k[j]]=[k[j],k[i]];doc.layers=k;doc.active=k.indexOf(cur)});
 if(a==='clear'){const l=act(),u=patch(l,[0,0,W,H],l.c);l.c.x.clearRect(0,0,W,H);l.blob=null;pushUndo(u)}});
$('pop').addEventListener('input',e=>{if(popKind==='layers'){act().op=e.target.value/100;act().c.style.opacity=act().op;queueSave()}});

/* ---------- sheets ---------- */
let sheetDone=null;function sheet(html,small){$('sheetBox').className=small?'small':'';$('sheetBox').innerHTML=html;$('sheet').hidden=false;return new Promise(r=>sheetDone=r)}
function closeSheet(v){$('sheet').hidden=true;$('sheetBox').innerHTML='';const f=sheetDone;sheetDone=null;f&&f(v)}
$('sheet').addEventListener('click',e=>{if(e.target===$('sheet'))return closeSheet(null);const b=e.target.closest('[data-v]');if(b)closeSheet(b.dataset.v)});
const newRec=(w,h,o={})=>({id:'d'+Date.now()+Math.random().toString(36).slice(2,6),created:Date.now(),w,h,layers:[],...o});
/* dark-on-white picture -> see-through black lines */
function toLines(c){const d=c.x.getImageData(0,0,c.width,c.height),p=d.data;for(let i=0;i<p.length;i+=4){const a=255-(p[i]*.3+p[i+1]*.59+p[i+2]*.11);p[i]=p[i+1]=p[i+2]=16;p[i+3]=a}c.x.putImageData(d,0,0);return c}
const svgUrl=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
async function pickPage(){const v=await sheet('<h2>Color a picture</h2><div class="pages">'+PAGES.map((p,i)=>`<button data-v="${i}"><img src="${svgUrl(p.svg())}" alt="">${p.name}${i?'':'<em>See it for real</em>'}</button>`).join('')+'</div><div class="row"><button class="btn" data-v="x">Close</button></div>');if(v==null||v==='x')return;
 const c=mk(2048,1536);c.x.drawImage(await loadImg(svgUrl(PAGES[v].svg())),0,0,2048,1536);await openDoc(newRec(2048,1536,{line:await blobOf(toLines(c)),...(v==='0'?{kind:'jersey'}:{})}))}
function blur(s,w,h,r){let a=s,b=new Float32Array(s.length);for(let pass=0;pass<3;pass++){for(let y=0;y<h;y++){let t=0;const o=y*w;for(let x=-r;x<=r;x++)t+=a[o+clamp(x,0,w-1)];for(let x=0;x<w;x++){b[o+x]=t/(2*r+1);t+=a[o+Math.min(w-1,x+r+1)]-a[o+Math.max(0,x-r)]}}const c=new Float32Array(s.length);for(let x=0;x<w;x++){let t=0;for(let y=-r;y<=r;y++)t+=b[clamp(y,0,h-1)*w+x];for(let y=0;y<h;y++){c[y*w+x]=t/(2*r+1);t+=b[Math.min(h-1,y+r+1)*w+x]-b[Math.max(0,y-r)*w+x]}}a=c}return a}
/* photo -> coloring page (lines.js) runs beside the app so nothing freezes */
let lineW=null,lineJob=0;const lineWait=new Map();
function askLines(m,move){return new Promise((ok,no)=>{if(!lineW){lineW=new Worker('lines.js');lineW.onmessage=e=>{const q=lineWait.get(e.data.id);lineWait.delete(e.data.id);if(q)e.data.err?q[1](Error(e.data.err)):q[0](e.data)};lineW.onerror=e=>{for(const q of lineWait.values())q[1](Error(e.message||'lines'));lineWait.clear();lineW.terminate();lineW=null}}m.id=++lineJob;lineWait.set(m.id,[ok,no]);lineW.postMessage(m,move||[])})}
/* the AI line maker. If the app got closed while it was working (not enough memory), it tries smaller, then goes back to the plain way. */
let smartW=null,smartWait=new Map(),smartJob=0;
const smartOK=()=>typeof WebAssembly==='object'&&LS.get('aiTry',0)<2;
function smartStop(why='closed'){if(!smartW)return;smartW.terminate();smartW=null;for(const q of smartWait.values())q[1](Error(why));smartWait.clear();if(why==='closed')LS.set('aiTry',0)}
function askSmart(m,move){return new Promise((ok,no)=>{if(!smartW){if(!m.px)return no(Error('gone'));smartW=new Worker('smart.js');smartW.onmessage=e=>{const d=e.data;if(d.step)return;const q=smartWait.get(d.id);smartWait.delete(d.id);if(!smartWait.size)LS.set('aiTry',0);if(q)d.err?q[1](Error(d.err)):q[0](d)};smartW.onerror=e=>smartStop(e.message||'worker')}
 LS.set('aiTry',LS.get('aiTry',0)+1);m.id=++smartJob;const t=setTimeout(()=>smartWait.has(m.id)&&smartStop('slow'),90000);smartWait.set(m.id,[v=>{clearTimeout(t);ok(v)},e=>{clearTimeout(t);no(e)}]);smartW.postMessage(m,move||[])})}
async function usePhoto(f){let img;try{img=await imgOfBlob(f)}catch{toast("That picture couldn't be opened. Try another one.",4000);return}
 const land=img.naturalWidth>=img.naturalHeight,w=land?2048:1536,h=land?1536:2048,k=Math.min(w/img.naturalWidth,h/img.naturalHeight),iw=img.naturalWidth*k,ih=img.naturalHeight*k;
 const put=(cw,ch,bg)=>{const c=mk(cw,ch),q=cw/w;if(bg){c.x.fillStyle='#fff';c.x.fillRect(0,0,cw,ch)}c.x.imageSmoothingQuality='high';c.x.drawImage(img,(w-iw)/2*q,(h-ih)/2*q,iw*q,ih*q);return c};
 const z=.75,c0=put(w*z,h*z,true),box=[(w-iw)/2,(h-ih)/2,iw,ih];let out=null,bad=false,turn=0,plain=false,one=true;
 const done=sheet('<h2>Use a photo</h2><canvas id="preview"></canvas><p id="making" role="status">Drawing it… about 10 seconds.</p><div class="row" id="whoRow" hidden><button class="chip" data-o="1" aria-pressed="true">Just the person</button><button class="chip" data-o="" aria-pressed="false">Whole photo</button></div><div class="row"><span>Detail</span><input id="detail" type="range" min="0" max="100" value="50" aria-label="Detail"></div><div class="row"><button class="btn go" data-v="color">Make a coloring page</button><button class="btn" data-v="trace">Trace it myself</button><button class="btn" data-v="change">Change colors</button><button class="btn" data-v="paint">Paint on it</button><button class="btn" data-v="x">Cancel</button></div>');
 const show=()=>{const c=$('preview');if(!c)return;c.width=w/2;c.height=h/2;const x=c.getContext('2d');x.imageSmoothingQuality='high';if(out){x.fillStyle='#fff';x.fillRect(0,0,w/2,h/2);x.drawImage(out,0,0,w/2,h/2)}else x.drawImage(c0,0,0,w/2,h/2);$('making').style.visibility=out?'hidden':''};show();
 const oldWay=async m=>{if(!plain){plain=true;const d=c0.x.getImageData(0,0,w*z,h*z);m={px:d.data,w:w*z,h:h*z,box:box.map(v=>Math.round(v*z)),full:2048,detail:m.detail}}const r=await askLines(m,m.px?[m.px.buffer]:0),c=mk(w,h);TRACE.paint(c.x,r.P);return c};
 const get=async m=>{const t=++turn;try{let c;if(!plain&&smartOK())try{const r=await askSmart(m,m.px?[m.px.buffer]:0);c=mk(w,h);const I=c.x.createImageData(w,h),D=I.data,A=r.A;for(let i=0;i<A.length;i++){D[4*i]=D[4*i+1]=D[4*i+2]=16;D[4*i+3]=A[i]}c.x.putImageData(I,0,0);if($('whoRow'))$('whoRow').hidden=!r.person}catch(e){if(e.message==='closed')return;console.warn('plain lines used:',e.message)}
  if(!c)c=await oldWay(m);if(t===turn){out=c;show()}}catch(e){console.error(e);bad=true;if($('making'))$('making').textContent="Couldn't draw the lines. The other choices still work."}};
 const s=Math.min(1,1536/Math.max(img.naturalWidth,img.naturalHeight)),pw=Math.max(1,Math.round(img.naturalWidth*s)),ph=Math.max(1,Math.round(img.naturalHeight*s)),pc=mk(pw,ph);pc.x.fillStyle='#fff';pc.x.fillRect(0,0,pw,ph);pc.x.imageSmoothingQuality='high';pc.x.drawImage(img,0,0,pw,ph);const px=pc.x.getImageData(0,0,pw,ph).data;pc.width=pc.height=0;
 let job=get({px,w:pw,h:ph,W:w,H:h,box,detail:50,area:LS.get('aiTry',0)?230000:430000});const again=()=>{job=job.then(()=>get({detail:+($('detail')||{value:50}).value,one}))};$('detail').onchange=again;
 $('whoRow').onclick=e=>{const b=e.target.closest('[data-o]');if(!b||!!b.dataset.o===one)return;one=!!b.dataset.o;for(const q of $('whoRow').children)q.setAttribute('aria-pressed',!!q.dataset.o===one);out=null;show();again()};
 const v=await done;if(v==='color'){if(!out&&!bad)toast('Drawing it… about 10 seconds.',9000);await job;smartStop();if(!out){toast("Couldn't make a coloring page. Try that photo again.",4000);return}await openDoc(newRec(w,h,{line:await blobOf(out),gaps:1,fresh:true}));return}
 smartStop();
 if(v==='change'){const c=put(w,h);tintMode='tap';await openDoc(newRec(w,h,{fresh:true,layers:[{img:c,photo:c,name:'Photo'},{name:'Layer 1'}]}));setTool('tint');fit();toast('Pick a color, then tap part of the picture.',4000)}
 if(v==='paint'){const c=put(w,h);await openDoc(newRec(w,h,{fresh:true,layers:[{img:c,photo:c,name:'Photo'},{name:'Layer 1'}]}))}
 if(v==='trace'){await openDoc(newRec(w,h,{fresh:true,line:await blobOf(mk(w,h)),gaps:1,trace:1,layers:[{img:put(w,h),name:'Photo',op:.45},{name:'Color'}]}));toast('Draw over the edges you see. Tap Color it when you finish.',5000)}}
/* tracing: the photo is faded underneath, his lines go on the black-line layer, then the photo hides and he colors */
const tracePhoto=()=>doc&&doc.layers.find(l=>l.name==='Photo');
function traceSync(){const on=!!(doc&&doc.trace)&&tool!=='tint',p=tracePhoto();$('traceBar').hidden=!on;if(!on)return;$('tracePhoto').hidden=!p;if(p)$('tracePhoto').textContent=p.vis?'Hide photo':'Show photo';$('traceGo').textContent=lineEdit?'Color it':'Trace more';$('traceGo').classList.toggle('sun',lineEdit)}
function photoVis(v){const p=tracePhoto();if(p){p.vis=v;restack();queueSave();if(popKind==='layers')layersPop()}traceSync()}
$('tracePhoto').onclick=()=>{endStroke(true);photoVis(!tracePhoto().vis)};
$('traceGo').onclick=()=>{endStroke(true);closePop();if(lineEdit){if(!lineAlpha().some(v=>v>WALL)){toast('Draw some lines first. Go over the edges you see.');return}photoVis(false);setLineEdit(false,true);setTool('fill');toast('Now color it. Tap inside your lines to fill, or use any brush.',4500)}
 else{photoVis(true);setLineEdit(true,true);setTool('pen');toast('Draw more lines, or use the eraser to fix one.')}};
const sharePic=()=>shareCanvas(composite());
async function shareCanvas(c){const b=await blobOf(c),f=new File([b],'drawing.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[f]})}catch(e){if(e.name!=='AbortError')toast("Couldn't open the share menu. Try again.")}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='drawing.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}

const TIPS=[
 ['Fingers',[['Undo','Tap with two fingers.'],['Redo','Tap with three fingers.'],['Zoom and move','Pinch, or drag with two fingers.']]],
 ['Brushes',[['Pencil','Tilt it to shade wide and light.'],['Pen and paintbrush','Go fast for thin lines, slow for thick ones.'],['Marker','Go over a spot again to make it darker.'],['Spray paint','Hold still and it builds up.'],['Strength','Slide it down for see-through color.']]],
 ['Colors',[['Mix your own','Tap the big color circle in the corner.'],['Fill','Tap once to color a whole area.']]],
 ['Photos',[['Trace it, then color','Tap Use a photo, then Trace it myself. Draw over the edges you see, then tap Color it. The photo hides and your lines stay. Tap Trace more to add lines.'],['Coloring page','Tap Use a photo, pick any picture, then Make a coloring page. It takes about 10 seconds. If there is a person, pick Just the person or Whole photo. Slide Detail for more or fewer lines.'],['Change colors','Tap Use a photo, then Change colors. Pick a color and tap part of the picture. Slide Area to grab more or less.'],['It spilled or missed a spot','Tap Put it back and draw over the spill to get the photo back. Tap Brush it on to color a spot by hand.'],['White, gray or black things','Each tap colors one part and stops at the seams. Slide Area up to get the whole thing.']]],
 ['Coloring pages',[['Stay in lines','Your color stays in the area you start in. Turn it off to color over everything.'],['Eraser','It only erases your color, never the black lines.'],['Edit lines','Turn it on to erase the black lines or draw new ones. Turn it off to color again.']]],
 ['Cool stuff',[['Coach','Tap Draw with the coach. Pick a lesson or type your own idea. Draw over the dashed lines.'],['See it for real','Turns your jersey, hoodie or cologne into a real one. Drag to spin it, pinch to zoom.'],['Add','Put on words, numbers, logos, stripes and pockets. Drag to move, pull the yellow corner to resize and turn.'],['Mirror','Draw one side and the other side draws itself.'],['Inspiration','See a picture you like online? Press and hold it, tap Copy, then paste it here. Pin it next to your drawing and tap it to grab its colors.'],['Layers','Sketch on one and color on another, so your sketch stays safe.'],['Try new colors','Tap the three dots under a drawing to make a copy.'],['Save picture','Tap it, then Save Image. Your drawing goes to Photos.'],['No internet','The app still works. Your drawings stay on this iPad.']]]];
const showTips=()=>{closePop();sheet('<div class="bar"><h2>Tips</h2><button class="btn go" data-v="x">Done</button></div><div class="tipCols">'+TIPS.map(([h,l])=>`<section><h3>${h}</h3><dl>${l.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></section>`).join('')+'</div>');$('sheetBox').scrollTop=0};
document.querySelectorAll('.tips').forEach(b=>b.onclick=showTips);

/* ---------- gallery ---------- */
let urls=[];async function showDocs(){urls.forEach(URL.revokeObjectURL);urls=[];let a=[];try{a=await idb('readonly',(s,t)=>t.getAll())}catch(e){$('docs').innerHTML="<p>Saved drawings can't be opened. Close the app and open it again.</p>";return}
 a.sort((x,y)=>y.updated-x.updated);$('docs').innerHTML=a.length?a.map(d=>{const u=URL.createObjectURL(pic(d.thumb));urls.push(u);return`<div class="doc" data-id="${d.id}"><button data-o aria-label="Open drawing"><img src="${u}" alt=""></button><footer><span>${new Date(d.updated).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</span><button data-m aria-label="Copy or delete">•••</button></footer></div>`}).join(''):'<p>Your drawings will show up here.</p>'}
let busy=false;const once=f=>async(...a)=>{if(busy)return;busy=true;try{await f(...a)}catch(e){console.error(e);toast('Something went wrong. Try that again.',4000)}finally{busy=false}};
$('docs').addEventListener('click',once(async e=>{const d=e.target.closest('.doc');if(!d)return;const id=d.dataset.id;if(e.target.closest('[data-o]')){await openDoc(await loadDoc(id));return}if(!e.target.closest('[data-m]'))return;
 const v=await sheet('<h2>This drawing</h2><div class="row"><button class="btn" data-v="copy">Make a copy</button><button class="btn" data-v="del">Delete</button></div>',true);
 if(v==='copy'){const r=await idb('readonly',s=>s.get(id)),h=await idb('readonly',(s,t)=>t.get(id)),n={id:newRec(1,1).id,updated:Date.now()};await idb('readwrite',(s,t)=>{t.put({...h,...n});return s.put({...r,...n})});await showDocs()}
 if(v==='del'&&await sheet("<h2>Delete this drawing?</h2><p>You can't get it back.</p><div class=\"row\"><button class=\"btn\" data-v=\"\">Keep it</button><button class=\"btn bad\" data-v=\"y\">Delete</button></div>",true)==='y'){await idb('readwrite',(s,t)=>{t.delete(id);return s.delete(id)});await showDocs()}}));
$('newBlank').onclick=once(()=>innerWidth>=innerHeight?openDoc(newRec(2048,1536)):openDoc(newRec(1536,2048)));$('newColor').onclick=once(pickPage);
$('newPhoto').onclick=()=>$('file').click();$('file').onchange=async()=>{const f=$('file').files[0];$('file').value='';for(let i=0;busy&&i<100;i++)await new Promise(r=>setTimeout(r,50));if(f)await once(usePhoto)(f)};

/* ---------- editor buttons ---------- */
$('back').onclick=once(closeDoc);$('undo').onclick=undo;$('redo').onclick=redo;$('share').onclick=once(sharePic);
$('mirror').onclick=()=>{mirror=!mirror;$('mirror').setAttribute('aria-pressed',mirror);toast(mirror?'Mirror is on.':'Mirror is off.')};
$('inside').onclick=()=>{inside=!inside;$('inside').setAttribute('aria-pressed',inside);toast(inside?'Color stays inside the area you start in.':'You can color over the lines.')};$('inside').setAttribute('aria-pressed',inside);
$('finger').onclick=()=>setFinger(!fingerDraws);$('finger').setAttribute('aria-pressed',fingerDraws);
$('layersBtn').onclick=()=>popKind==='layers'?closePop():layersPop();$('current').onclick=()=>popKind==='color'?closePop():colorPop();
$('tools').onclick=e=>{const b=e.target.closest('[data-t]');if(b){setTool(b.dataset.t);closePop()}};
$('wells').innerHTML=COLORS.map(c=>`<button data-c="${c}" style="background:${c}" aria-label="Color ${c}"></button>`).join('');$('wells').onclick=e=>{const b=e.target.closest('[data-c]');if(b){setColor(b.dataset.c);closePop()}};
$('tintHelp').onclick=()=>{closePop();sheet('<h2>Change colors</h2><ol class="how"><li><b>Pick a color</b>Choose one at the bottom.</li><li><b>Tap a part</b>Tap a piece of the picture and it changes. Slide Area to grab more or less.</li><li><b>Brush it on</b>Missed a spot? Draw the color on.</li><li><b>Put it back</b>Color spilled? Draw over it and the photo comes back.</li></ol><div class="row"><button class="btn go" data-v="x">Got it</button></div>',true)};
$('tintBar').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;tintMode=b.dataset.m;setTool('tint');if(tintMode!=='tap')toast(tintMode==='brush'?'Draw where you want the color. It keeps the shadows.':'Draw over a spill to get the photo back.',2600)};
$('size').onchange=()=>{if(sizeKey()==='tint'&&doc)tintAgain()};let dotT;$('size').oninput=e=>{const k=sizeKey();sizes[k]=fromSl(k,+e.target.value);LS.set('sizes',sizes);if(k==='tint')return;const d=$('dot');d.style.width=d.style.height=sizes[k]*view.s+'px';d.style.background=tool==='eraser'||tool==='tint'&&tintMode==='back'?'#fff':color;d.classList.add('on');clearTimeout(dotT);dotT=setTimeout(()=>d.classList.remove('on'),500)};
$('strength').oninput=e=>{strengths[tool]=+e.target.value;LS.set('strengths',strengths)};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&doc){if(st)endStroke(true);save()}});addEventListener('pagehide',()=>{if(doc)save()});
