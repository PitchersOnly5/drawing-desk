'use strict';
/* ---------- parts he can add: words, logos, patterns, details ---------- */
let kitOn=false,kitTab='words',sel=null,grab=null,tgt=0,lastPat=null,fontsP=null,zone=null;const kc=LS2('kc',['#2468d6','#ffffff']),pc=LS2('pc',['#ffffff','#1b1b1f','outline']);
function LS2(k,d){try{return JSON.parse(localStorage.getItem('dd_'+k))??d}catch{return d}}
const loadFonts=()=>fontsP??=Promise.all(FONTS.map(f=>document.fonts.load(`${f[2]} 40px "${f[0]}"`,'Aa1').catch(()=>{})));
const say=p=>p.f===0?p.s.replaceAll('0','O'):p.s,meas=mk(4,4).x,fontOf=p=>`${FONTS[p.f][2]} 200px "${FONTS[p.f][0]}"`;
function boxOf(p){if(p.t==='logo')return LOGOS[p.g].box||=(()=>{const e=document.createElementNS('http://www.w3.org/2000/svg','svg'),q=document.createElementNS('http://www.w3.org/2000/svg','path');q.setAttribute('d',LOGOS[p.g][1]);e.style.cssText='position:absolute;opacity:0';e.append(q);document.body.append(e);const b=q.getBBox();e.remove();return[b.width+30,b.height+30]})();
 meas.font=fontOf(p);const m=meas.measureText(say(p)),a=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;return[m.width+40,(p.arch?a+m.width*.22:a)+40]}
function drawPart(x,p){x.save();x.translate(p.x,p.y);x.rotate(p.r||0);x.scale(p.k,p.k);x.lineJoin='round';const[w,h]=boxOf(p);
 let fill=p.a;if(p.style==='fade'){fill=x.createLinearGradient(0,-h/2+15,0,h/2-15);fill.addColorStop(.1,p.a);fill.addColorStop(.9,p.b)}x.fillStyle=fill;x.strokeStyle=p.b;
 if(p.t==='logo'){const d=new Path2D(LOGOS[p.g][1]);x.fill(d);if(p.style==='outline'){x.lineWidth=20;x.stroke(d)}x.restore();return}
 x.font=fontOf(p);x.textAlign='center';const m=x.measureText(say(p)),up=m.actualBoundingBoxAscent,dn=m.actualBoundingBoxDescent;x.lineWidth=26;
 const put=(s,X,Y)=>{if(p.style==='outline')x.strokeText(s,X,Y);x.fillText(s,X,Y)};
 if(!p.arch||p.s.length<2)put(say(p),0,(up-dn)/2);
 else{// letters around a big circle; outlines first so one never covers its neighbor
  const R=m.width*.62,base=-h/2+20+up;for(const pass of p.style==='outline'?[0,1]:[1]){let at=-m.width/2;for(const c of say(p)){const cw=x.measureText(c).width,t=(at+cw/2)/R;x.save();x.translate(R*Math.sin(t),base+R*(1-Math.cos(t)));x.rotate(t);pass?x.fillText(c,0,0):x.strokeText(c,0,0);x.restore();at+=cw}}}
 x.restore()}
function drawParts(){partsC.x.clearRect(0,0,W,H);for(const p of doc.parts)drawPart(partsC.x,p);placeSel()}
function placeSel(){const s=$('sel');if(!kitOn||!sel){s.hidden=true;return}s.hidden=false;const[w,h]=boxOf(sel),k=sel.k*view.s,a=Math.max(24,w*k),b=Math.max(24,h*k);s.style.width=a+'px';s.style.height=b+'px';s.style.transform=`translate(${view.x+sel.x*view.s-a/2}px,${view.y+sel.y*view.s-b/2}px) rotate(${sel.r||0}rad)`}
const snap=()=>({parts:doc.parts.map(p=>({...p})),opts:{...doc.opts}});
function change(f){const u=snap();f();pushUndo(u);drawParts();if(kitOn)kitDraw()}
function hit(x,y){for(let i=doc.parts.length-1;i>=0;i--){const p=doc.parts[i],[w,h]=boxOf(p),c=Math.cos(-(p.r||0)),s=Math.sin(-(p.r||0)),X=x-p.x,Y=y-p.y,g=14/view.s;if(Math.abs(X*c-Y*s)<w*p.k/2+g&&Math.abs(X*s+Y*c)<h*p.k/2+g)return p}return null}
function kitDown(e){if(grab||e.button>0)return true;const x=(e.clientX-view.x)/view.s,y=(e.clientY-view.y)/view.s,p=hit(x,y);if(!p){if(sel){sel=null;kitDraw();placeSel()}return e.pointerType!=='touch'}
 if(touches.size)return false;if(sel!==p){sel=p;kitDraw()}grab={id:e.pointerId,dx:p.x-x,dy:p.y-y,u:snap(),cx:e.clientX,cy:e.clientY};try{desk.setPointerCapture(e.pointerId)}catch{}placeSel();return true}
function kitMove(e){if(!grab||e.pointerId!==grab.id)return false;const x=(e.clientX-view.x)/view.s,y=(e.clientY-view.y)/view.s;if(!grab.go&&Math.hypot(e.clientX-grab.cx,e.clientY-grab.cy)<5)return true;grab.go=true;
 if(grab.turn){const d=Math.hypot(x-sel.x,y-sel.y),a=Math.atan2(y-sel.y,x-sel.x);sel.k=clamp(grab.k*d/grab.d,.08,9);let r=grab.r+a-grab.a;const q=Math.round(r/(Math.PI/2))*Math.PI/2;if(Math.abs(r-q)<.07)r=q;sel.r=r}
 else{sel.x=clamp(x+grab.dx,0,W);sel.y=clamp(y+grab.dy,0,H);const K=doc.kind&&KITS[doc.kind];if(K)for(const c of[K.spot.any[0],K.spot.num[0]])if(Math.abs(sel.x-c)<14)sel.x=c}
 drawParts();return true}
function kitUp(e){if(!grab||e.pointerId!==grab.id)return false;if(grab.go)pushUndo(grab.u);grab=null;return true}
$('selTurn').addEventListener('pointerdown',e=>{if(!sel||grab)return;e.preventDefault();e.stopPropagation();const x=(e.clientX-view.x)/view.s,y=(e.clientY-view.y)/view.s;grab={id:e.pointerId,turn:true,u:snap(),cx:e.clientX,cy:e.clientY,d:Math.hypot(x-sel.x,y-sel.y)||1,a:Math.atan2(y-sel.y,x-sel.x),k:sel.k,r:sel.r||0};try{$('desk').setPointerCapture(e.pointerId)}catch{}});
function kitOpen(){endStroke(true);setLineEdit(false,true);closePop();kitOn=true;lastPat=null;zone=doc.kind?Object.keys(KITS[doc.kind].zones)[0]:null;if(!doc.kind&&(kitTab==='patterns'||kitTab==='details'))kitTab='words';$('tray').hidden=true;$('tools').hidden=true;$('kit').hidden=false;$('addBtn').setAttribute('aria-pressed',true);kitDraw();fit();loadFonts().then(()=>{if(kitOn){kitDraw();drawParts()}})}
function kitClose(){if(!kitOn)return;kitOn=false;sel=grab=null;$('kit').hidden=true;$('tray').hidden=false;$('tools').hidden=false;$('addBtn').setAttribute('aria-pressed',false);placeSel();if(doc)fit()}
const press=v=>`aria-pressed="${!!v}"`,swatchSvg=(d,a,b)=>`<svg viewBox="-190 -180 380 360"><path d="${d}" fill="#2468d6" stroke="#142b29" stroke-width="14" stroke-linejoin="round"/></svg>`;
let patPics=null;const patPic=i=>(patPics??=PATTERNS.map(([,f])=>{const c=mk(600,420);f(c.x,[0,0,600,420],'#2468d6','#ffffff');const s=mk(100,70);s.x.drawImage(c,0,0,100,70);return s.toDataURL()}))[i];
function kitDraw(){const K=KITS[doc.kind],tabs=[['words','Words'],['logos','Logos'],...(K?[['patterns','Patterns'],['details','Details']]:[])];if(sel)kitTab=sel.t==='logo'?'logos':'words';
 let h='<div class="tabs">'+tabs.map(([k,n])=>`<button data-tab="${k}" ${press(kitTab===k)}>${n}</button>`).join('')+'<i></i><button class="done" data-do="done">Done</button></div><div class="strip">';
 const p=sel;if(kitTab==='words'){h+=p?'<button class="add" data-do="edit">Change words</button>':'<button class="add" data-do="type">Type words or a number</button>';h+=FONTS.map((f,i)=>`<button data-font="${i}" ${press(p&&p.f===i)} style="font:${f[2]} 24px '${f[0]}'">${esc(p?p.s.slice(0,8):f[3])}</button>`).join('')}
 if(kitTab==='logos')h+=Object.entries(LOGOS).map(([k,[n,d]])=>`<button class="art" data-logo="${k}" aria-label="${n}" ${press(p&&p.g===k)}>${swatchSvg(d)}</button>`).join('');
 if(kitTab==='patterns')h+=Object.keys(K.zones).filter(z=>z!=='Label'||doc.opts.rect||doc.opts.round).map(z=>`<button data-zone="${z}" ${press(zone===z)}>${z}</button>`).join('')+'<u></u>'+PATTERNS.map(([n],i)=>`<button class="art" data-pat="${i}" ${press(lastPat&&lastPat.i===i)}><img src="${patPic(i)}" alt="">${n}</button>`).join('');
 if(kitTab==='details')h+=K.det.map(([k,n])=>`<button data-det="${k}" ${press(doc.opts[k])}>${n}</button>`).join('');
 if(p)h+=`<u></u>${[['plain','Plain'],['outline','Outline'],['fade','Fade']].map(([k,n])=>`<button data-style="${k}" ${press((p.style||'plain')===k)}>${n}</button>`).join('')}${p.t==='text'?`<button data-do="arch" ${press(p.arch)}>Arch</button>`:''}<u></u><button data-do="copy">Copy</button><button data-do="front">Bring to front</button><button data-do="stick">Stick it down</button><button data-do="del">Delete</button>`;
 h+='</div>';if(kitTab!=='details'){const two=kitTab==='patterns'||(p?p.style:pc[2])!=='plain',c=p?[p.a,p.b]:kitTab==='patterns'?kc:pc;if(!two)tgt=0;h+=`<div class="cols"><button class="tg" data-tg="0" ${press(tgt===0)}><b style="background:${c[0]}"></b>${two?'Color 1':'Color'}</button>${two?`<button class="tg" data-tg="1" ${press(tgt===1)}><b style="background:${c[1]}"></b>Color 2</button>`:''}${COLORS.map(q=>`<button class="w" data-col="${q}" style="background:${q}" aria-label="Color ${q}"></button>`).join('')}<button class="w" data-col="${color}" style="background:${color}" aria-label="Your own color"></button></div>`}
 const old=$('kit').querySelector('.strip'),sc=old?old.scrollLeft:0,was=$('kit').dataset.tab===kitTab+!!p;$('kit').innerHTML=h;$('kit').dataset.tab=kitTab+!!p;if(was)$('kit').querySelector('.strip').scrollLeft=sc}
async function typeWords(start,f){const pr=sheet(`<h2>Words or a number</h2><input type="text" id="words" maxlength="24" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" value="${esc(start)}" aria-label="Words or a number"><div class="row"><button class="btn" data-v="">Cancel</button><button class="btn go" data-v="ok">Done</button></div>`,true);$('sheet').classList.add('high');const i=$('words');i.focus();i.select();let t=start;i.oninput=()=>t=i.value;i.onkeydown=e=>{if(e.key==='Enter')closeSheet('ok')};const v=await pr;$('sheet').classList.remove('high');scrollTo(0,0);return v==='ok'?t.trim():null}
function spotFor(p){const K=KITS[doc.kind];if(!K)return[W/2,H/2,p.t==='logo'?1:1.3];return p.t==='logo'?K.spot.any:/^\d{1,2}$/.test(p.s)?K.spot.num:p.s.length>2?K.spot.name:K.spot.any}
function addPart(p){const[x,y,k]=spotFor(p);p={id:Date.now()+Math.random(),x,y,k,r:0,a:pc[0],b:pc[1],style:pc[2],...p};const[w]=boxOf(p),room=doc.kind==='bottle'?300:doc.kind?430:W*.8;p.k=Math.min(k,room/w);while(doc.parts.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<12&&q.t===p.t)){p.x+=40;p.y+=40}change(()=>{doc.parts=[...doc.parts,p];sel=p})}
const setSel=o=>change(()=>{if(o.a)pc[0]=o.a;if(o.b)pc[1]=o.b;if(o.style)pc[2]=o.style;LS.set('pc',pc);const i=doc.parts.indexOf(sel),n={...sel,...o};doc.parts=doc.parts.map((p,j)=>j===i?n:p);sel=n});
function pattern(i){const K=KITS[doc.kind],clip=K.clip(zone,doc.opts);if(lastPat&&lastPat.zone===zone&&undoS.at(-1)===lastPat.u&&lastPat.l===act())undo();
 const l=act(),u=patch(l,[0,0,W,H],l.c),x=l.c.x,b=[1e9,1e9,-1e9,-1e9];x.save();x.clip(clip);
 // each side of a garment gets its own copy, so stripes stay centered on front and back
 const halves=K.one?[zoneBox(zone)]:[[0,0,1024,H],[1024,0,1024,H]].map(q=>{const c=zoneBox(zone),mid=q[0]?K.spot.num[0]:K.spot.any[0],w=1012;return[mid-w/2,c[1],w,c[3]]});for(const q of halves){x.save();if(!K.one){x.beginPath();x.rect(q===halves[0]?0:1024,0,1024,H);x.clip()}PATTERNS[i][1](x,q,kc[0],kc[1]);x.restore()}x.restore();l.blob=null;pushUndo(u);lastPat={i,zone,u,l};kitDraw()}
function zoneBox(z){const K=KITS[doc.kind];if(K.one){const r={Glass:K.GL,Cap:K.CAP,Box:K.BOX,Label:doc.opts.round?K.LAB.round:K.LAB.rect}[z];return r}return doc.kind==='jersey'?(z==='Sleeves'?[0,330,2048,360]:[0,220,2048,1060]):z==='Hood'?[0,230,2048,340]:z==='Sleeves'?[0,590,2048,700]:z.startsWith('Whole')?[0,230,2048,1070]:[0,570,2048,740]}
async function detail(k){const K=KITS[doc.kind],on=!doc.opts[k],draw=async(key,erase)=>{const c=mk(W,H);c.x.drawImage(await loadImg(svgUrl(K.partSvg(key,erase?14:0))),0,0);const s=mk(W,H);if(!erase){toLines(c);s.x.drawImage(c,0,0)}return[c,s]};
 const u=[patch(LINES,[0,0,W,H],lineC),snap()],x=lineC.x,offs=doc.kind==='bottle'?Object.keys(doc.opts).filter(o=>o!==k&&doc.opts[o]):[];
 for(const o of on?offs:[k]){const[c]=await draw(o,true);x.save();x.globalCompositeOperation='destination-out';x.drawImage(c,0,0);x.restore()}
 if(on){const[c]=await draw(k,false);x.drawImage(c,0,0)}
 if(K.one){const old=Object.keys(doc.opts).find(o=>doc.opts[o]),l=doc.layers[doc.active],r=old&&K.LAB[old],m=r&&mainColor(l.c,[r[0]+r[2]*.2,r[1]+r[3]*.2,r[2]*.6,r[3]*.6]),g=mainColor(l.c,[345,600,530,140]);if(old){u.push(patch(l,[0,0,W,H],l.c));const c=l.c.x,p=K.clip('Label',{[old]:1});c.save();c.clip(p);c.clearRect(...r);if(g&&g.share>.5){c.fillStyle=g.c;c.fillRect(...r)}c.restore();if(on&&m&&m.any>.5){c.fillStyle=m.c;c.fill(K.clip('Label',{[k]:1}))}l.blob=null}}
 doc.opts={...doc.opts,[k]:on?1:0};for(const o of offs)if(on)doc.opts[o]=0;LINES.blob=null;pushUndo({all:u});drawParts();kitDraw()}
$('kit').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.tab){sel=null;placeSel();kitTab=d.tab;lastPat=null;tgt=0;kitDraw();return}
 if(d.font!=null){if(sel)setSel({f:+d.font});else words(+d.font);return}
 if(d.logo){sel&&sel.t==='logo'?setSel({g:d.logo}):addPart({t:'logo',g:d.logo});return}
 if(d.zone){zone=d.zone;lastPat=null;kitDraw();return}if(d.pat!=null){pattern(+d.pat);return}if(d.det){once(detail)(d.det);return}
 if(d.style){tgt=d.style==='plain'?0:1;setSel({style:d.style});return}if(d.tg!=null){tgt=+d.tg;kitDraw();return}
 if(d.col){if(sel)setSel(tgt?{b:d.col}:{a:d.col});else pickCol(d.col);return}
 const a=d.do;if(a==='done')kitClose();if(a==='type')words(0);if(a==='edit')typeWords(sel.s).then(s=>{if(s&&sel)setSel({s})});if(a==='arch')setSel({arch:!sel.arch});
 if(a==='copy'){const n={...sel,id:Date.now()+Math.random(),x:Math.min(W,sel.x+50),y:Math.min(H,sel.y+50)};change(()=>{doc.parts=[...doc.parts,n];sel=n})}
 if(a==='front')change(()=>{doc.parts=[...doc.parts.filter(p=>p!==sel),sel]});if(a==='del')change(()=>{doc.parts=doc.parts.filter(p=>p!==sel);sel=null});
 if(a==='stick'){const l=act(),u=patch(l,[0,0,W,H],l.c),s=snap();drawPart(l.c.x,sel);l.blob=null;doc.parts=doc.parts.filter(p=>p!==sel);sel=null;pushUndo({all:[u,s]});drawParts();kitDraw();toast('Now you can paint over it or erase it.')}});
function pickCol(h){if(kitTab==='patterns'){kc[tgt]=h;LS.set('kc',kc);if(lastPat)pattern(lastPat.i);else kitDraw()}else{pc[tgt]=h;LS.set('pc',pc);kitDraw()}}
async function words(f){const s=await typeWords('');if(s)addPart({t:'text',s,f})}

/* ---------- black lines ---------- */
function setLineEdit(v,quiet){lineEdit=v&&!!lineC;$('lineBtn').hidden=!lineC;$('lineBtn').setAttribute('aria-pressed',lineEdit);if(!doc)return;restack();traceSync();if(quiet)return;kitClose();closePop();if(lineEdit){if(tool!=='eraser')setTool('pen');toast('Erase the black lines or draw new ones. Tap Edit lines again to color.',4500)}else{setTool('marker');toast('Back to coloring.')}}
// Jersey drawings from before "See it for real" are recognized by their lines.
async function spotJersey(){if(W!==2048||H!==1536)return;const f=async s=>{const c=mk(128,96,true);c.x.drawImage(s,0,0,128,96);return c.x.getImageData(0,0,128,96).data};const c=mk(2048,1536);c.x.drawImage(await loadImg(svgUrl(PAGES[0].svg())),0,0);const a=await f(toLines(c)),b=await f(lineC);let d=0,t=0;for(let i=3;i<a.length;i+=4){d+=Math.abs(a[i]-b[i]);t+=a[i]}if(d<t*.12)doc.kind='jersey'}

/* ---------- start a design ---------- */
async function pickKit(){const v=await sheet('<h2>Design something real</h2><p>Draw on it, color it, or tap Add for words, stripes and logos. Then see it for real.</p><div class="pages">'+Object.entries(KITS).map(([k,K])=>`<button data-v="${k}"><img src="${svgUrl(K.svg())}" alt="">${K.name}</button>`).join('')+'</div><div class="row"><button class="btn" data-v="">Close</button></div>');if(!v)return;
 const c=mk(2048,1536);c.x.drawImage(await loadImg(svgUrl(KITS[v].svg())),0,0);await openDoc(newRec(2048,1536,{line:await blobOf(toLines(c)),kind:v,opts:{...KITS[v].opts}}))}

/* ---------- see it for real ---------- */
let realP=null,realArt=null,realOn=false;const loadReal=()=>realP??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='real.js';s.onload=ok;s.onerror=()=>{realP=null;s.remove();no(Error('real'))};document.head.append(s)});
function paintOnly(){const c=mk(W,H);for(const l of doc.layers)if(l.vis){c.x.globalAlpha=l.op;c.x.drawImage(l.c,0,0)}c.x.globalAlpha=1;return c}
// carry the paint a little way under where the black lines were
function spread(c){const o=mk(c.width,c.height);for(let i=0;i<12;i++)o.x.drawImage(c,5*Math.cos(i*Math.PI/6),5*Math.sin(i*Math.PI/6));o.x.drawImage(c,0,0);return o}
const pixels=(c,[x,y,w,h],n=60)=>{const s=mk(n,n,true);s.x.drawImage(c,x,y,w,h,0,0,n,n);return s.x.getImageData(0,0,n,n).data};
function mainColor(c,r){const d=pixels(c,r),m={};let n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>200){n++;const k=[d[i]>>4,d[i+1]>>4,d[i+2]>>4].join(),q=m[k]||=[0,0,0,0];q[0]++;for(let j=0;j<3;j++)q[j+1]+=d[i+j]}const t=Object.values(m).sort((a,b)=>b[0]-a[0])[0];return t?{c:'#'+[1,2,3].map(j=>Math.round(t[j]/t[0]).toString(16).padStart(2,'0')).join(''),share:t[0]/(d.length/4),any:n/(d.length/4)}:null}
async function svgOn(c,s){c.x.drawImage(await loadImg(svgUrl(s)),0,0)}
async function buildReal(lines,free){const kind=free?free.kind:doc.kind,K=KITS[kind],opts=free?K.opts:kind==='jersey'&&!Object.keys(doc.opts).length?{}:doc.opts,art=mk(2048,1536),x=art.x;x.fillStyle='#fff';x.fillRect(0,0,2048,1536);let paint;
 if(free){paint=mk(2048,1536);const p=paintOnly();if(lineC)p.x.drawImage(lineC,0,0);p.x.drawImage(partsC,0,0);const s=mk(128,96,true);s.x.drawImage(p,0,0,128,96);const d=s.x.getImageData(0,0,128,96).data;let a=128,b=96,c=-1,e=-1;for(let i=0;i<d.length;i+=4)if(d[i+3]>12){const X=i/4%128,Y=(i/4-X)/128;a=Math.min(a,X);c=Math.max(c,X);b=Math.min(b,Y);e=Math.max(e,Y)}
  x.fillStyle=free.color;x.fillRect(0,0,2048,1536);if(kind==='bottle'){x.fillStyle='#fff';x.fillRect(...K.LAB.rect)}
  if(c>=0){const sx=a*W/128,sy=b*H/96,sw=(c-a+1)*W/128,sh=(e-b+1)*H/96,put=([X,Y,w,h])=>{const k=Math.min(w/sw,h/sh);x.drawImage(p,sx,sy,sw,sh,X-sw*k/2,Y-sh*k/2,sw*k,sh*k)};x.imageSmoothingQuality='high';put(K.print);if(kind==='bottle')put([1490,760,330,420])}
  return{kind,art,seams:await seamPic(K,opts,x),paint,juice:free.color,label:true,cords:cordsOf(K,opts,null)}}
 const p=paintOnly();paint=spread(p);x.drawImage(paint,0,0);if(lines)x.drawImage(lineC,0,0);x.drawImage(partsC,0,0);const seams=await seamPic(K,opts,x);trim(kind,opts,x);
 let juice='#e9b35f';if(kind==='bottle'){const m=mainColor(p,K.GL);if(m&&m.share>.03)juice=m.c;paint.x.drawImage(partsC,0,0);
  // a glass filled with one color becomes that color of cologne; anything else he drew stays on the glass
  if(m&&m.share>.25){const[X,Y,w,h]=K.GL,q=paint.x.getImageData(X,Y,w,h),D=q.data,j=rgb(m.c);for(let i=0;i<D.length;i+=4){const t=Math.abs(D[i]-j[0])+Math.abs(D[i+1]-j[1])+Math.abs(D[i+2]-j[2]);if(t<90)D[i+3]*=t<50?0:(t-50)/40}paint.x.putImageData(q,X,Y)}if(lines)paint.x.drawImage(lineC,0,0)}
 return{kind,art,seams,paint,juice,label:!!(opts.rect||opts.round),round:!!opts.round,cords:cordsOf(K,opts,p)}}
async function seamPic(K,opts,x){const s=mk(2048,1536);if(!K.one){await svgOn(s,K.bump(opts));await svgOn({x},K.shade(opts))}return s}
const cordsOf=(K,o,p)=>K.cords&&o.cords?K.cords.map(pts=>{const[X,Y]=pts[3],m=p&&mainColor(p,[X-5,Y-40,10,80]),g=p&&mainColor(p,[K.print[0]-40,Y-40,30,80]);return{pts,color:m&&m.any>.5&&!(g&&g.c===m.c)?m.c:'#f4f4f2'}}):[];
function trim(kind,o,x){if(kind==='hoodie'&&o.zip){const X=516;x.fillStyle='#2a2d2f';x.fillRect(X-9,582,18,716);x.fillStyle='#d5dadc';for(let y=584;y<1296;y+=9){x.fillRect(X-7,y,8,4);x.fillRect(X-1,y+4.5,8,4)}x.fillRect(X-6,592,12,44)}
 if(kind==='jersey'&&o.buttons)for(const y of[-320,-190,-60,70,200,330]){const X=520,Y=770+y*1.03,g=x.createRadialGradient(X-4,Y-4,1,X,Y,13);g.addColorStop(0,'#fff');g.addColorStop(1,'#c9cdcc');x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.arc(X+1,Y+3,14,0,7);x.fill();x.fillStyle=g;x.beginPath();x.arc(X,Y,13,0,7);x.fill();x.fillStyle='#6b7271';for(const[a,b]of[[-4,-4],[4,-4],[-4,4],[4,4]]){x.beginPath();x.arc(X+a,Y+b,2,0,7);x.fill()}}}
const BACKS=[['#f1f3f2','#b4bebb'],['#4a5156','#14181b'],['#ffd968','#eea92a'],['#86c9f5','#2a6fc4'],['#8fd3a0','#2b7f4c'],['#f7b5cf','#c65a8c']];
async function seeReal(){endStroke(true);let free=null;if(!doc.kind){let c='#1b1b1f';const pr=sheet('<h2>Put your drawing on</h2><p>Pick a color, then what to put it on.</p><div id="fc" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px"></div><div class="row"><button class="btn go" data-v="jersey">Jersey</button><button class="btn go" data-v="hoodie">Hoodie</button><button class="btn go" data-v="bottle">Cologne</button></div><div class="row"><button class="btn" data-v="">Cancel</button></div>');const fc=$('fc'),dr=()=>fc.innerHTML=COLORS.map(q=>`<button data-c="${q}" aria-label="Color ${q}" ${press(q===c)} style="width:44px;height:44px;border-radius:50%;background:${q};box-shadow:${q===c?'0 0 0 3px #fff,0 0 0 6px #142b29':'inset 0 0 0 1.5px rgba(20,43,41,.35)'}"></button>`).join('');dr();fc.onclick=e=>{const b=e.target.closest('[data-c]');if(b){c=b.dataset.c;dr()}};const v=await pr;if(!v)return;free={kind:v,color:c}}
 kitClose();closePop();toast('Making it real...',1500);let o;try{[o]=await Promise.all([buildReal(false,free),loadReal()]);$('real').hidden=false;await Real.open($('realView'),{...o,bg:BACKS[LS.get('back',0)]||BACKS[0],still:matchMedia('(prefers-reduced-motion:reduce)').matches})}catch(e){console.error(e);$('real').hidden=true;toast("The real view couldn't open. Close the app, open it again, and try once more.",5000);return}
 realOn=true;$('toast').classList.remove('on');$('realLines').hidden=!!free||!lineC;$('realLines').setAttribute('aria-pressed',false);$('realTip').style.opacity=1;setTimeout(()=>$('realTip').style.opacity=0,5000)}
$('realBacks').innerHTML=BACKS.map(([a,b],i)=>`<button data-b="${i}" aria-label="Background ${i+1}" style="background:radial-gradient(${a},${b})"></button>`).join('');
$('realBacks').onclick=e=>{const b=e.target.closest('[data-b]');if(b){Real.setBack(BACKS[b.dataset.b]);LS.set('back',+b.dataset.b)}};
$('realBack').onclick=()=>{if(realOn)Real.close();realOn=false;$('real').hidden=true};
$('realLines').onclick=async()=>{const v=$('realLines').getAttribute('aria-pressed')!=='true';$('realLines').setAttribute('aria-pressed',v);const o=await buildReal(v,null);if(realOn)Real.repaint(o.art,o.paint)};
$('realSave').onclick=async()=>shareCanvas(await Real.photo());

/* ---------- inspiration: pictures he found, kept in their own storage ---------- */
const IDB2=()=>IDB2.p??=new Promise((ok,no)=>{const r=indexedDB.open('drawing-desk-inspo',1);r.onupgradeneeded=()=>r.result.createObjectStore('pics',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const pics=async(mode,f)=>{const db=await IDB2();return new Promise((ok,no)=>{const t=db.transaction('pics',mode),q=f(t.objectStore('pics'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})};
const picBlob=p=>new Blob([p.img],{type:'image/jpeg'});
async function addPic(b){let i;try{i=await imgOfBlob(b)}catch{toast("That picture couldn't be opened. Try another one.",4000);return null}const k=Math.min(1,1600/Math.max(i.naturalWidth,i.naturalHeight)),c=mk(Math.round(i.naturalWidth*k),Math.round(i.naturalHeight*k));c.x.fillStyle='#fff';c.x.fillRect(0,0,c.width,c.height);c.x.drawImage(i,0,0,c.width,c.height);const j=await new Promise(r=>c.toBlob(r,'image/jpeg',.88)),p={id:'p'+Date.now(),created:Date.now(),w:c.width,h:c.height,img:await j.arrayBuffer()};await pics('readwrite',s=>s.put(p));return p}
// Must start inside the tap itself or the iPad refuses to share the copied picture.
async function pastePic(){const how="Press and hold the picture, tap Copy, then come back and tap Paste.";let l;try{l=await navigator.clipboard.read()}catch(e){toast("Nothing was pasted. "+how,5500);return null}for(const i of l){const t=i.types.find(q=>q.startsWith('image/'));if(t)return addPic(await i.getType(t))}toast('That copied a link, not the picture. '+how,6000);return null}
const pickFile=()=>new Promise(r=>{const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>r(f.files[0]||null);f.oncancel=()=>r(null);f.click()});
async function inspo(){closePop();for(;;){const list=(await pics('readonly',s=>s.getAll())).sort((a,b)=>b.created-a.created),us=list.map(p=>URL.createObjectURL(picBlob(p)));let task=null;
  const pr=sheet(`<h2>Inspiration</h2><p>Found a picture online? Press and hold it, tap Copy, then paste it here.</p><div class="row"><button class="btn go" id="pasteP">Paste a picture</button><button class="btn" id="fileP">Choose from Photos</button><button class="btn" data-v="">Close</button></div><div class="board">${list.map((p,i)=>`<button data-v="${p.id}" aria-label="Saved picture ${i+1}"><img src="${us[i]}" alt=""></button>`).join('')}</div>`);
  $('pasteP').onclick=()=>{if(!task){task=pastePic();task.then(p=>{if(p)closeSheet('new:'+p.id);else task=null})}};$('fileP').onclick=()=>{pickFile().then(async f=>{if(f){const p=await addPic(f);if(p)closeSheet('new:'+p.id)}})};
  let v=await pr;us.forEach(URL.revokeObjectURL);if(!v)return;v=v.replace('new:','');const p=await pics('readonly',s=>s.get(v));if(!p)return;
  const u=URL.createObjectURL(picBlob(p)),w=await sheet(`<img id="preview" style="max-height:44vh" src="${u}" alt=""><div class="row"><button class="btn go" data-v="pin">${doc?'Pin it next to my drawing':'Draw with it next to me'}</button></div><div class="row"><button class="btn" data-v="use">Change colors, color or trace it</button></div><div class="row"><button class="btn" data-v="del">Delete</button><button class="btn" data-v="back">Go back</button></div>`,true);URL.revokeObjectURL(u);
  if(w==='del'){await pics('readwrite',s=>s.delete(p.id));continue}if(w==='back')continue;if(!w)return;
  if(w==='use'){if(doc){await closeDoc();if(doc)return}await usePhoto(picBlob(p));return}
  if(!doc)await openDoc(innerWidth>=innerHeight?newRec(2048,1536):newRec(1536,2048));doc.pin={id:p.id,x:innerWidth-300,y:110,w:270};queueSave();await showPin();return}}
let pinId=null;async function showPin(){const el=$('pin'),d=doc,q=d&&d.pin;if(!q){el.hidden=true;return}const p=await pics('readonly',s=>s.get(q.id)).catch(()=>null);if(!p||doc!==d){el.hidden=true;return}const c=el.querySelector('canvas');c.width=p.w;c.height=p.h;c.getContext('2d',{willReadFrequently:true}).drawImage(await imgOfBlob(picBlob(p)),0,0);
 el.querySelector('.chips').innerHTML=palette(c).map(h=>`<button data-c="${h}" style="background:${h}" aria-label="Color ${h}"></button>`).join('');el.hidden=false;putPin()}
function putPin(){const q=doc&&doc.pin,el=$('pin');if(!q)return;const c=el.querySelector('canvas'),most=(innerHeight-260)*c.width/c.height;q.w=clamp(q.w,150,Math.max(150,Math.min(innerWidth*.6,most)));el.style.width=q.w+'px';q.x=clamp(q.x,8,Math.max(8,innerWidth-q.w-8));q.y=clamp(q.y,56,innerHeight-130);el.style.left=q.x+'px';el.style.top=q.y+'px'}
// five colors that matter: count similar colors, then skip ones close to a color already chosen
function palette(c){const s=mk(80,80,true);s.x.drawImage(c,0,0,80,80);const d=s.x.getImageData(0,0,80,80).data,m={};for(let i=0;i<d.length;i+=4){const k=(d[i]>>5)+','+(d[i+1]>>5)+','+(d[i+2]>>5),q=m[k]||=[0,0,0,0];q[0]++;for(let j=0;j<3;j++)q[j+1]+=d[i+j]}
 const l=Object.values(m).map(q=>{const v=[q[1]/q[0],q[2]/q[0],q[3]/q[0]];return{v,s:q[0]*(1+(Math.max(...v)-Math.min(...v))/90)}}).sort((a,b)=>b.s-a.s),o=[];for(const gap of[70,40,18])for(const q of l)if(o.length<5&&o.every(p=>Math.hypot(p[0]-q.v[0],p[1]-q.v[1],p[2]-q.v[2])>gap))o.push(q.v);return o.map(v=>'#'+v.map(n=>Math.round(n).toString(16).padStart(2,'0')).join(''))}
(()=>{const el=$('pin'),c=el.querySelector('canvas');let g=null;const pick=e=>{const r=c.getBoundingClientRect(),x=clamp(Math.floor((e.clientX-r.left)/r.width*c.width),1,c.width-2),y=clamp(Math.floor((e.clientY-r.top)/r.height*c.height),1,c.height-2),d=c.getContext('2d').getImageData(x-1,y-1,3,3).data,s=[0,0,0];for(let i=0;i<36;i++)if(i%4<3)s[i%4]+=d[i]/9;const h='#'+s.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');use(h)};
 const use=h=>{setColor(h);if(kitOn){if(sel)setSel(tgt?{b:h}:{a:h});else pickCol(h)}};
 el.onpointerdown=e=>{if(e.target.closest('button'))return;e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch{}const q=doc.pin;g={m:e.target===c?'pick':e.target.tagName==='I'?'size':'move',x:e.clientX,y:e.clientY,q:{...q}};if(g.m==='pick')pick(e)};
 el.onpointermove=e=>{if(!g)return;const dx=e.clientX-g.x,dy=e.clientY-g.y,q=doc.pin;if(g.m==='pick')pick(e);else if(g.m==='size')q.w=g.q.w+dx;else{q.x=g.q.x+dx;q.y=g.q.y+dy}putPin()};
 el.onpointerup=el.onpointercancel=()=>{if(g&&g.m!=='pick')queueSave();g=null};
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.c)use(b.dataset.c);else{doc.pin=null;el.hidden=true;queueSave()}};addEventListener('resize',putPin)})();
