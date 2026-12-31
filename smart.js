'use strict';
/* photo -> coloring page with two small AI models that run on the iPad (nothing is sent anywhere).
   ai/person.onnx finds the person, ai/line.onnx draws the lines. lines.js is the plain version, used if these can't run. */
const SMART=(()=>{
 const cl=(v,a,b)=>v<a?a:v>b?b:v;
 /* shrink by averaging, grow by blending. s: planar floats, n channels */
 function size(s,n,w,h,W,H){const o=new Float32Array(n*W*H),t=new Float32Array(W*h),ax=(a,b)=>{const L=[];const k=a/b,r=Math.max(1,k);for(let i=0;i<b;i++){const c=(i+.5)*k-.5,p=[];let u=0;for(let j=Math.floor(c-r)+1;j<c+r;j++){const v=1-Math.abs(j-c)/r;if(v>0){p.push(cl(j,0,a-1),v);u+=v}}for(let j=1;j<p.length;j+=2)p[j]/=u;L.push(p)}return L},X=ax(w,W),Y=ax(h,H);
  for(let c=0;c<n;c++){const a=c*w*h,b=c*W*H;for(let y=0;y<h;y++)for(let x=0;x<W;x++){const p=X[x];let v=0;for(let j=0;j<p.length;j+=2)v+=p[j+1]*s[a+y*w+p[j]];t[y*W+x]=v}
   for(let y=0;y<H;y++){const p=Y[y];for(let x=0;x<W;x++){let v=0;for(let j=0;j<p.length;j+=2)v+=p[j+1]*t[p[j]*W+x];o[b+y*W+x]=v}}}return o}
 function planes(px,w,h){const n=w*h,o=new Float32Array(3*n);for(let i=0;i<n;i++){o[i]=px[4*i]/255;o[n+i]=px[4*i+1]/255;o[2*n+i]=px[4*i+2]/255}return o}
 function crop(s,n,w,h,[x,y,W,H]){const o=new Float32Array(n*W*H);for(let c=0;c<n;c++)for(let j=0;j<H;j++)o.set(s.subarray(c*w*h+(y+j)*w+x,c*w*h+(y+j)*w+x+W),c*W*H+j*W);return o}
 function blobs(on,w,h){const id=new Int32Array(w*h),q=new Int32Array(w*h),L=[null];for(let s=0;s<id.length;s++)if(on[s]&&!id[s]){let a=0,b=0,x0=w,x1=0,y0=h,y1=0;const k=L.length;q[b++]=s;id[s]=k;while(a<b){const i=q[a++],x=i%w,y=(i/w)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy,j=Y*w+X;if(X>=0&&Y>=0&&X<w&&Y<h&&on[j]&&!id[j]){id[j]=k;q[b++]=j}}}L.push({n:b,x0,x1,y0,y1})}return{id,L}}
 /* three looks at the photo. If they agree there is a person; if they don't it is a shoe, a car, a place… */
 function who(M,w,h){const over=(a,b)=>{let i=0,u=0;for(let k=0;k<a.length;k++){const p=a[k]>.5,q=b[k]>.5;i+=p&&q;u+=p||q}return u?i/u:0},best=Math.max(over(M[0],M[1]),over(M[0],M[2]),over(M[1],M[2])),on=new Uint8Array(w*h);let all=0;const r=Math.round(Math.max(w,h)*.035),x=new Float32Array(w*h);
  /* sure parts first, then parts only one look found, but only inside gaps of the sure parts */
  for(let i=0;i<x.length;i++)x[i]=M[0][i]>.5||(M[1][i]>.5&&M[2][i]>.5)?1:0;const wide=box1(x,w,h,r).map(v=>v>1e-4?0:1),full=box1(wide,w,h,r);
  for(let i=0;i<on.length;i++){on[i]=x[i]||((M[1][i]>.5||M[2][i]>.5)&&full[i]<1e-4)?1:0;all+=on[i]}
  const{id,L}=blobs(on,w,h);let k=0;for(let i=1;i<L.length;i++)if(!k||L[i].n>L[k].n)k=i;if(!k||best<.72||L[k].n<.6*all||L[k].n<.025*w*h)return null;
  const m=new Float32Array(w*h),big=L[k].n;let x0=w,x1=0,y0=h,y1=0;for(let i=0;i<m.length;i++)if(id[i]&&L[id[i]].n>=big*.12)m[i]=1;
  const back=new Uint8Array(w*h);for(let i=0;i<m.length;i++)back[i]=m[i]?0:1;const B=blobs(back,w,h);for(let i=0;i<m.length;i++)if(!m[i]&&B.L[B.id[i]].n<.004*w*h)m[i]=1; // little holes
  for(let i=0;i<m.length;i++)if(m[i]){const x=i%w,y=(i/w)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}return{m,w,h,box:[x0,y0,x1+1,y1+1]}}
 const box1=(m,w,h,r)=>soft(m,w,h,r,1);
 function soft(m,w,h,r,times=2){let a=m;for(let k=0;k<times;k++){const o=new Float32Array(w*h);for(let y=0;y<h;y++){let v=0;for(let x=-r;x<w+r;x++){if(x+r<w)v+=a[y*w+x+r];if(x-r-1>=0)v-=a[y*w+x-r-1];if(x>=0&&x<w)o[y*w+x]=v/(2*r+1)}}const p=new Float32Array(w*h);for(let x=0;x<w;x++){let v=0;for(let y=-r;y<h+r;y++){if(y+r<h)v+=o[(y+r)*w+x];if(y-r-1>=0)v-=o[(y-r-1)*w+x];if(y>=0&&y<h)p[y*w+x]=v/(2*r+1)}}a=p}return a}
 /* gray pencil lines -> clean black ones. detail 0..100 */
 function ink(R,detail,W,H){const{d,w,h,at}=R,t=detail/100,hi=.8*Math.pow(.22,t),lo=Math.max(.07,hi*.36),least=130*Math.pow(.07,t),on=new Uint8Array(w*h);for(let i=0;i<on.length;i++)on[i]=d[i]>lo?1:0;
  const{id,L}=blobs(on,w,h),top=new Float32Array(L.length);for(let i=0;i<id.length;i++)if(id[i]&&d[i]>top[id[i]])top[id[i]]=d[i];
  const c=new Float32Array(w*h);for(let i=0;i<c.length;i++){const k=id[i];if(!k)continue;const b=L[k];if(top[k]>=hi&&b.n>=least&&Math.hypot(b.x1-b.x0,b.y1-b.y0)>=least*.16)c[i]=Math.min(1,.4+(d[i]-lo)/(hi-lo+.1)*.5)}
  if(R.edge)for(let i=0;i<c.length;i++)if(R.edge[i]>c[i])c[i]=R.edge[i];
  const[ox,oy,ow,oh]=at,gw=Math.round(ow),gh=Math.round(oh),g=size(c,1,w,h,gw,gh),s=soft(g,gw,gh,1),A=new Uint8ClampedArray(W*H),X0=Math.round(ox),Y0=Math.round(oy);
  for(let y=0;y<gh;y++){const Y=y+Y0;if(Y<0||Y>=H)continue;for(let x=0;x<gw;x++){const X=x+X0;if(X<0||X>=W)continue;A[Y*W+X]=cl((s[y*gw+x]-.16)*4.5,0,1)*255}}return A}
 function auto(R){let d=50;for(let k=0;k<4;k++){const A=ink(R,d,R.w,R.h,R),n=A.length;let v=0;for(let i=0;i<n;i++)v+=A[i]>128;v/=n;if(v>.2&&d>10)d-=12;else break}return d}
 function level(raw){const n=raw.length,H=new Int32Array(256),d=new Float32Array(n);for(let i=0;i<n;i++){d[i]=cl(1-raw[i],0,1);H[(d[i]*255)|0]++}let c=0,k=255;for(;k>40&&c<n*.012;k--)c+=H[k];const s=1/Math.max(.3,k/255);for(let i=0;i<n;i++)d[i]=Math.min(1,Math.max(0,d[i]-.03)*s);return d}
 /* keeps the middle of each line and drops the gray around it, so hair and folds don't turn into black blobs */
 function thin(d,w,h){const b=soft(d,w,h,3);for(let i=0;i<d.length;i++)d[i]=cl((d[i]-.62*b[i])*1.55,0,1);return d}
 /* where the drawing has no line along the person's outline, add one, so color can't run out */
 function outline(d,m,w,h){const s=soft(m,w,h,2),e=new Float32Array(w*h),D=soft(Float32Array.from(d,v=>v>.3?1:0),w,h,1);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(s[i]>=.5&&(s[i-1]<.5||s[i+1]<.5||s[i-w]<.5||s[i+w]<.5)&&D[i]<.2){e[i]=.75;e[i+1]=Math.max(e[i+1],.5);e[i+w]=Math.max(e[i+w],.5)}}return e}
 return{thin,outline,size,planes,crop,blobs,who,soft,ink,level,auto}})();
if(typeof module!=='undefined')module.exports=SMART;
if(typeof importScripts==='function'){
 importScripts('ai/ort.wasm.min.js');ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=new URL('ai/',self.location.href).href;ort.env.logLevel='error';
 const{size,planes,crop,who,soft,ink,level,thin,outline}=SMART,load=f=>ort.InferenceSession.create(new URL('ai/'+f,self.location.href).href,{executionProviders:['wasm']});
 const run=async(s,x,w,h)=>{const r=await s.run({[s.inputNames[0]]:new ort.Tensor('float32',x,[1,3,h,w])}),o=r[s.outputNames[0]],d=Float32Array.from(o.data);return d};
 const cl2=v=>v<0?0:v>1?1:v;let S,man,line,maps={};
 async function find(){const s=await load('person.onnx'),{p,w,h}=S,M=[],mw=Math.max(32,Math.round(w*512/Math.min(w,h)/32)*32),mh=Math.max(32,Math.round(h*512/Math.min(w,h)/32)*32);
  for(const[z,g]of[[1,1],[1,.5],[.75,.6]]){const W=Math.max(32,Math.round(mw*z/32)*32),H=Math.max(32,Math.round(mh*z/32)*32),x=size(p,3,w,h,W,H);for(let i=0;i<x.length;i++)x[i]=Math.pow(Math.max(0,x[i]),g)*2-1;const m=await run(s,x,W,H);M.push(W===mw&&H===mh?m:size(m,1,W,H,mw,mh))}
  await s.release();return who(M,mw,mh)}
 /* one drawing: just the person, made bigger to fill the page, or the whole photo */
 async function make(one){const{p,w,h,W,H,box}=S;let c=[0,0,w,h],at=box;if(one){const k=w/man.w,q=h/man.h,b=man.box,pad=.03*Math.max(b[2]*k-b[0]*k,b[3]*q-b[1]*q),x=Math.max(0,Math.floor(b[0]*k-pad)),y=Math.max(0,Math.floor(b[1]*q-pad));c=[x,y,Math.min(w,Math.ceil(b[2]*k+pad))-x,Math.min(h,Math.ceil(b[3]*q+pad))-y];const z=Math.min(W*.94/c[2],H*.94/c[3]);at=[(W-c[2]*z)/2,(H-c[3]*z)/2,c[2]*z,c[3]*z]}
  const k=Math.min(1.6,Math.sqrt(S.area/(c[2]*c[3]))),lw=Math.max(64,Math.round(c[2]*k/8)*8),lh=Math.max(64,Math.round(c[3]*k/8)*8);line=line||await load('line.onnx');
  const d=thin(level(await run(line,size(crop(p,3,w,h,c),3,c[2],c[3],lw,lh),lw,lh)),lw,lh);let edge=null;
  if(one){const f=[c[0]/w*man.w,c[1]/h*man.h,c[2]/w*man.w,c[3]/h*man.h].map(Math.round);f[2]=Math.min(f[2],man.w-f[0]);f[3]=Math.min(f[3],man.h-f[1]);const r=Math.max(2,Math.round(Math.max(lw,lh)*.005)),m0=size(crop(man.m,1,man.w,man.h,f),1,f[2],f[3],lw,lh),m=soft(m0,lw,lh,r);for(let i=0;i<d.length;i++)d[i]*=cl2(m[i]*5-.6);edge=outline(d,m0,lw,lh)}
  else for(let y=0;y<lh;y++)for(let x=0;x<lw;x++)if(x<4||y<4||x>=lw-4||y>=lh-4)d[y*lw+x]=0;
  const R={d,edge,w:lw,h:lh,at};const q={...R,at:[0,0,lw,lh]};R.mid=SMART.auto(q);return R}
 self.onmessage=async e=>{const m=e.data;try{if(m.px){S={p:planes(m.px,m.w,m.h),w:m.w,h:m.h,W:m.W,H:m.H,box:m.box,area:m.area||430000};maps={};man=await find();self.postMessage({id:m.id,step:1,person:!!man})}
  const one=!!man&&m.one!==false,k=one?'a':'b';maps[k]=maps[k]||await make(one);const R=maps[k],t=m.detail/50,d=t<1?R.mid*t:R.mid+(100-R.mid)*(t-1),A=ink(R,d,S.W,S.H);self.postMessage({id:m.id,A,person:!!man,one},[A.buffer])}catch(x){self.postMessage({id:m.id,err:String(x&&x.stack||x)})}}}
