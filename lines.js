'use strict';
/* photo -> coloring page. Works on brightness and color, follows each edge so lines come out smooth and joined, and drops loose bits. */
const TRACE=(()=>{
 const lin=new Float32Array(256);for(let i=0;i<256;i++){const c=i/255;lin[i]=c<=.04045?c/12.92:((c+.055)/1.055)**2.4}
 function gauss(s,w,h,sg){const r=Math.max(1,Math.ceil(sg*2.6)),k=new Float32Array(r+1);let t=0;for(let i=0;i<=r;i++){k[i]=Math.exp(-i*i/(2*sg*sg));t+=i?2*k[i]:k[i]}for(let i=0;i<=r;i++)k[i]/=t;const b=new Float32Array(s.length),o=new Float32Array(s.length);
  for(let y=0;y<h;y++)for(let x=0,p=y*w;x<w;x++,p++){let v=s[p]*k[0];for(let i=1;i<=r;i++)v+=k[i]*(s[x>=i?p-i:y*w]+s[x+i<w?p+i:y*w+w-1]);b[p]=v}
  for(let y=0;y<h;y++)for(let x=0,p=y*w;x<w;x++,p++){let v=b[p]*k[0];for(let i=1;i<=r;i++)v+=k[i]*(b[y>=i?p-i*w:x]+b[y+i<h?p+i*w:(h-1)*w+x]);o[p]=v}return o}
 /* evens out fabric and grain but leaves real edges alone */
 function calm(C,w,h,sr){const n=w*h,O=C.map(c=>new Float32Array(c)),[L,A,B]=C,k=1/(2*sr*sr),R=2;for(let y=R;y<h-R;y++)for(let x=R,p=y*w+R;x<w-R;x++,p++){const l=L[p],a=A[p],b=B[p];let t=0,sl=0,sa=0,sb=0;
   for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const q=p+dy*w+dx,e=L[q]-l,f=A[q]-a,g=B[q]-b,d=(e*e+f*f+g*g)*k;if(d>6)continue;const m=1/(1+d+d*d*.5);t+=m;sl+=m*L[q];sa+=m*A[q];sb+=m*B[q]}O[0][p]=sl/t;O[1][p]=sa/t;O[2][p]=sb/t}return O}
 /* slow part, once per photo: how line-like each spot is */
 function read(px,w,h,box=[0,0,w,h]){const n=w*h;let C=[0,1,2].map(()=>new Float32Array(n));
  const[bx,by,bw,bh]=box,cl=(v,a,b)=>v<a?a:v>b?b:v; // the paper around the photo copies the photo's edge, so the edge isn't drawn
  for(let i=0;i<n;i++){const j=4*(cl((i/w)|0,by+2,by+bh-3)*w+cl(i%w,bx+2,bx+bw-3)),r=lin[px[j]],g=lin[px[j+1]],b=lin[px[j+2]],l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
   C[0][i]=.2104542553*l+.793617785*m-.0040720468*s;C[1][i]=(1.9779984951*l-2.428592205*m+.4505937099*s)*1.4;C[2][i]=(.0259040371*l+.7827717662*m-.808675766*s)*1.4}
  C=calm(calm(C,w,h,.045),w,h,.03);
  const xx=new Float32Array(n),yy=new Float32Array(n),xy=new Float32Array(n),gl=new Float32Array(n);
  C.forEach((c,q)=>{for(let y=1;y<h-1;y++)for(let x=1,p=y*w+1;x<w-1;x++,p++){const u=(c[p-w+1]+2*c[p+1]+c[p+w+1]-c[p-w-1]-2*c[p-1]-c[p+w-1])/8,v=(c[p+w-1]+2*c[p+w]+c[p+w+1]-c[p-w-1]-2*c[p-w]-c[p-w+1])/8;xx[p]+=u*u;yy[p]+=v*v;xy[p]+=u*v;if(!q)gl[p]=Math.hypot(u,v)}});
  const E=gauss(xx,w,h,3),G=gauss(yy,w,h,3),F=gauss(xy,w,h,3),tx=new Float32Array(n),ty=new Float32Array(n),co=new Float32Array(n);
  for(let i=0;i<n;i++){const d=Math.hypot(E[i]-G[i],2*F[i]),a=.5*Math.atan2(2*F[i],E[i]-G[i]);tx[i]=-Math.sin(a);ty[i]=Math.cos(a);co[i]=d/(E[i]+G[i]+1e-6)}
  const dog=(c,s)=>{const a=gauss(c,w,h,s),b=gauss(c,w,h,s*1.8);for(let i=0;i<n;i++)a[i]=b[i]-a[i];return a};
  const l1=dog(C[0],.9),l2=dog(C[0],2.3),a1=dog(C[1],1.2),b1=dog(C[2],1.2),gs=gauss(gl,w,h,1.5),R=new Float32Array(n);
  for(let i=0;i<n;i++){const k=Math.max(0,1-gs[i]/.018);R[i]=Math.max(l1[i],l2[i]*.95)+k*Math.max(0,a1[i],b1[i])}
  /* average along the edge, not across it */
  const O=new Float32Array(n),N=9;for(let p=0;p<n;p++){let t=1,v=R[p];const x0=p%w,y0=(p/w)|0;for(let d=-1;d<=1;d+=2){let x=x0+.5,y=y0+.5,q=p,ux=tx[p]*d,uy=ty[p]*d;for(let i=1;i<=N;i++){x+=ux;y+=uy;const X=x|0,Y=y|0;if(x<0||y<0||X>=w||Y>=h)break;q=Y*w+X;let a=tx[q],b=ty[q];if(a*ux+b*uy<0){a=-a;b=-b}if(a*ux+b*uy<.5)break;ux=a;uy=b;const m=Math.exp(-i*i/40);v+=m*R[q];t+=m}}O[p]=v/t}
  /* dark and pale parts have faint seams: judge each spot against what is around it */
  const ab=new Float32Array(n);for(let i=0;i<n;i++)ab[i]=Math.abs(O[i]);const lo=gauss(ab,w,h,14);for(let i=0;i<n;i++)O[i]=O[i]*(.55+.45*co[i])/(lo[i]+.0035)**.5*.09;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(x<bx||y<by||x>=bx+bw||y>=by+bh)O[y*w+x]=0;
  return{O,w,h}}
 /* quick part, runs again when the Detail slider moves */
 function draw({O,w,h},detail,z2=2){const n=w*h,t=detail/100,hi=.012*Math.pow(.22,t),lo=hi*.42,least=130*Math.pow(.2,t),on=new Uint8Array(n),q=new Int32Array(n);
  for(let s=0;s<n;s++)if(O[s]>hi&&!on[s]){let i=0,m=0;q[m++]=s;on[s]=1;while(i<m){const k=q[i++],x=k%w;for(let dy=-w;dy<=w;dy+=w)for(let dx=-1;dx<=1;dx++){const j=k+dy+dx;if(j>=0&&j<n&&Math.abs(j%w-x)<=1&&!on[j]&&O[j]>lo){on[j]=1;q[m++]=j}}}
   let x0=w,x1=0,y0=h,y1=0;for(let k=0;k<m;k++){const x=q[k]%w,y=(q[k]/w)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(m<least||Math.hypot(x1-x0,y1-y0)<least*.22)for(let k=0;k<m;k++)on[q[k]]=2}
  /* thin every line down to its middle */
  const m=new Uint8Array(n);for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++)m[y*w+x]=on[y*w+x]===1?1:0;
  let live=[];for(let i=0;i<n;i++)if(m[i])live.push(i);const D=[-w,-w+1,1,w+1,w,w-1,-1,-w-1];
  for(let more=true;more;){more=false;for(let z=0;z<2;z++){const cut=[];for(const i of live){if(!m[i])continue;let b=0,c=0;for(let k=0;k<8;k++){const v=m[i+D[k]];b+=v;if(!v&&m[i+D[(k+1)&7]])c++}if(b<2||b>6||c!==1)continue;const N=m[i-w],E=m[i+1],S=m[i+w],V=m[i-1];if(z?!(N&E&V)&&!(N&S&V):!(N&E&S)&&!(E&S&V))cut.push(i)}for(const i of cut)m[i]=0;if(cut.length)more=true}live=live.filter(i=>m[i])}
  for(const i of live){const N=m[i-w],E=m[i+1],S=m[i+w],V=m[i-1];if((N&&E&&!m[i+w-1])||(E&&S&&!m[i-w-1])||(S&&V&&!m[i-w+1])||(V&&N&&!m[i+w+1]))m[i]=0} // corner steps
  live=live.filter(i=>m[i]);const deg=i=>{let c=0;for(const d of D)c+=m[i+d];return c};
  /* follow each line from end to end */
  const used=new Uint8Array(n),P=[],go=(s,d)=>{const r=[s];let a=s,b=s+d;for(;;){r.push(b);if(deg(b)!==2||b===s)break;used[b]=1;let nx=-1;for(const e of D)if(m[b+e]&&b+e!==a){nx=b+e;break}if(nx<0||(used[nx]&&deg(nx)===2&&nx!==s))break;a=b;b=nx}return r};
  for(const i of live)if(deg(i)!==2)for(const d of D){const j=i+d;if(m[j]&&!used[j]&&(deg(j)===2||j>i))P.push(go(i,d))}
  for(const i of live)if(deg(i)===2&&!used[i]){used[i]=1;const d=D.find(d=>m[i+d]);const r=go(i,d);if(r[r.length-1]!==i)r.push(i);P.push(r)}
  const spur=6+9*(1-t),keep=[];let id=0;const own=new Int32Array(n);
  for(const r of P){const a=deg(r[0]),b=deg(r[r.length-1]);if((a===1)!==(b===1)&&r.length<spur)continue;id++;for(const k of r)own[k]=id;keep.push({r,id,a,b})}
  /* join lines that stop just short of another line */
  const reach=18,out=[];
  for(const c of keep){let v=0;for(const k of c.r)v+=O[k];v/=c.r.length;let X=c.r.map(k=>k%w),Y=c.r.map(k=>(k/w)|0);
   for(let q=0;q<4;q++){const x=X.slice(),y=Y.slice();for(let i=1;i<X.length-1;i++){x[i]=(X[i-1]+2*X[i]+X[i+1])/4;y[i]=(Y[i-1]+2*Y[i]+Y[i+1])/4}X=x;Y=y}
   if(c.r.length>7)for(const e of[0,1]){if((e?c.b:c.a)!==1)continue;const L=X.length,i=e?L-1:0,j=e?Math.max(0,L-9):Math.min(L-1,8);let dx=X[i]-X[j],dy=Y[i]-Y[j];const g=Math.hypot(dx,dy);if(!g)continue;dx/=g;dy/=g;let best=null;
    for(let yy=-reach;yy<=reach;yy++)for(let xx=-reach;xx<=reach;xx++){const x=Math.round(X[i])+xx,y=Math.round(Y[i])+yy,g=Math.hypot(xx,yy);if(g<1||g>reach||x<0||y<0||x>=w||y>=h)continue;const k=own[y*w+x];if(!k||k===c.id)continue;const cs=(xx*dx+yy*dy)/g;if(cs<.7)continue;const cost=g*(1.9-cs);if(!best||cost<best[0])best=[cost,x,y]}
    if(best){if(e){X.push(best[1]);Y.push(best[2])}else{X.unshift(best[1]);Y.unshift(best[2])}}}
   const pts=[];for(let i=0;i<X.length;i++)pts.push((X[i]+.5)*z2,(Y[i]+.5)*z2);out.push({p:pts,s:Math.min(1,Math.max(0,(v-lo)/(.012-lo*.5)))})}
  return out}
 /* sets itself per photo: a busy one gets fewer lines, a pale one gets more. The slider then moves from there. */
 const ink=(P,w,h)=>{let t=0;for(const{p}of P)for(let i=2;i<p.length;i+=2)t+=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]);return t/(w*h)};
 function auto(r,full,box){const A=box[2]*box[3]*(full/Math.max(r.w,r.h))**2;let d=50;for(let k=0;k<4;k++){const v=ink(draw(r,d,full/Math.max(r.w,r.h)),1,A);if(v>.03&&d>5)d-=v>.045?20:11;else if(v<.004&&d<90)d+=15;else break}return Math.max(5,Math.min(90,d))}
 function paint(x,P){x.strokeStyle='#101010';x.lineCap=x.lineJoin='round';for(const{p,s}of P){x.lineWidth=3.6+3.4*s;x.beginPath();x.moveTo(p[0],p[1]);if(p.length<8)for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);else{let i=2;for(;i<p.length-4;i+=2)x.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2);x.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3])}x.stroke()}}
 return{read,draw,auto,paint}})();
if(typeof module!=='undefined')module.exports=TRACE;
if(typeof importScripts==='function'){let R,mid=50,full;self.onmessage=e=>{const m=e.data;try{if(m.px){R=TRACE.read(m.px,m.w,m.h,m.box);full=m.full;mid=TRACE.auto(R,full,m.box)}
 const t=m.detail/50,d=t<1?mid*t:mid+(100-mid)*(t-1);self.postMessage({id:m.id,P:TRACE.draw(R,d,full/Math.max(R.w,R.h))})}catch(x){self.postMessage({id:m.id,err:String(x)})}}}
