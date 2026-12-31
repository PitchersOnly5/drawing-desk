'use strict';
/* Change color: tap part of a picture. Finds the area of matching color, then swaps the color and keeps the light and shadow.
   Works in OKLab, where L is lightness and a, b are the color. */
const LIN=Float32Array.from({length:256},(_,i)=>(i/=255)<=.04045?i/12.92:((i+.055)/1.055)**2.4);
const GAM=Uint8Array.from({length:4097},(_,i)=>(i/=4096)<=.0031308?i*12.92*255+.5:(1.055*i**(1/2.4)-.055)*255+.5);
function lab(r,g,b,o,k){r=LIN[r];g=LIN[g];b=LIN[b];const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
 o[k]=.2104542553*l+.793617785*m-.0040720468*s;o[k+1]=1.9779984951*l-2.428592205*m+.4505937099*s;o[k+2]=.0259040371*l+.7827717662*m-.808675766*s}
function unlab(L,a,b,o,k){const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3,g=v=>GAM[clamp(v,0,1)*4096|0];
 o[k]=g(4.0767416621*l-3.3077115913*m+.2309699292*s);o[k+1]=g(-1.2684380046*l+2.6097574011*m-.3413193965*s);o[k+2]=g(-.0041960863*l-.7034186147*m+1.707614701*s)}
/* area is found at half size (fast enough on an iPad), then applied at full size with soft edges */
function findArea(c,px,py,tol){const w=W>>1,h=H>>1,s=mk(w,h,true);s.x.imageSmoothingQuality='high';s.x.drawImage(c,0,0,w,h);const p=s.x.getImageData(0,0,w,h).data,n=w*h,A=new Float32Array(n*3);
 for(let i=0;i<n;i++)lab(p[i*4],p[i*4+1],p[i*4+2],A,i*3);
 // soften photo grain so it can't break up an area
 for(let c=0;c<3;c++){const f=new Float32Array(n);for(let i=0;i<n;i++)f[i]=A[i*3+c];const g=blur(f,w,h,1);for(let i=0;i<n;i++)A[i*3+c]=g[i]}
 const sx=clamp(px>>1,0,w-1),sy=clamp(py>>1,0,h-1);let L0=0,a0=0,b0=0,q=0;for(let y=sy-2;y<=sy+2;y++)for(let x=sx-2;x<=sx+2;x++)if(x>=0&&y>=0&&x<w&&y<h&&p[(y*w+x)*4+3]>40){const k=(y*w+x)*3;L0+=A[k];a0+=A[k+1];b0+=A[k+2];q++}
 if(!q)return null;L0/=q;a0/=q;b0/=q;const C0=Math.hypot(a0,b0),gray=C0<.045,wl=gray?.8:.28,ct=gray?Math.min(.05,tol*.6):Math.min(tol,C0*.62);
 const out=backdrop(A,p,w,h),inOut=out[sy*w+sx];
 const near=i=>{if(p[i*4+3]<40||out[i]!==inOut)return false;const L=A[i*3],f=gray?1:clamp(L/L0,.35,1.25);return Math.abs(L-L0)*wl<tol&&Math.hypot(A[i*3+1]-a0*f,A[i*3+2]-b0*f)<ct};
 // white, gray and black parts all look alike, so seams and stitching count as walls there (small gaps in a seam are closed)
 let wall=null;if(gray){// rough or grainy material needs a bigger jump before it counts as a seam
  const g=[];for(let y=Math.max(2,sy-26);y<Math.min(h-2,sy+26);y+=2)for(let x=Math.max(2,sx-26);x<Math.min(w-2,sx+26);x+=2){const i=y*w+x,k=i*3;if(near(i))g.push(Math.max(Math.abs(A[k-6]-A[k+6]),Math.abs(A[k-w*6]-A[k+w*6])))}
  g.sort((a,b)=>a-b);wall=seams(A,w,h,Math.max(tol*GT,(g[g.length*GQ|0]||0)*tol*GN))}
 else{// a jump from one color to another (shorts to skin) is a wall too
  wall=new Uint8Array(n);const t=Math.max(.02,Math.min(tol,C0)*GC);for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){const i=y*w+x,k=i*3,f=w*6;if(Math.hypot(A[k-5]-A[k+7],A[k-4]-A[k+8])>t||Math.hypot(A[k+1-f]-A[k+1+f],A[k+2-f]-A[k+2+f])>t)wall[i]=1}}
 const step=gray?tol*.3:tol*.5,seen=new Float32Array(n),Q=new Int32Array(n);let r=0,e=0,x0=w,y0=h,x1=0,y1=0;const hist=new Uint32Array(101);
 for(let d=2;d<14&&!e;d+=3)for(let y=sy-d;y<=sy+d;y++)for(let x=sx-d;x<=sx+d;x++)if(x>=0&&y>=0&&x<w&&y<h&&!seen[y*w+x]&&near(y*w+x)&&!(wall&&wall[y*w+x])){seen[y*w+x]=1;Q[e++]=y*w+x}
 const go=(i,j)=>{if(seen[j]||(wall&&wall[j])||!near(j))return;const u=i*3,v=j*3;if(Math.hypot((A[u]-A[v])*(gray?1:.4),A[u+1]-A[v+1],A[u+2]-A[v+2])>step)return;seen[j]=1;Q[e++]=j};
 while(r<e){const i=Q[r++],x=i%w,y=(i-x)/w;hist[clamp(A[i*3]*100|0,0,100)]++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(x)go(i,i-1);if(x<w-1)go(i,i+1);if(y)go(i,i-w);if(y<h-1)go(i,i+w)}
 if(!e)return null;
 if(wall)for(let k=0,a=0;k<GR;k++){const z=e;for(;a<z;a++){const i=Q[a],x=i%w;for(const j of[x?i-1:i,x<w-1?i+1:i,i>=w?i-w:i,i<n-w?i+w:i])if(!seen[j]&&wall[j]&&near(j)){seen[j]=1;Q[e++]=j}}x0=Math.max(0,x0-1);y0=Math.max(0,y0-1);x1=Math.min(w-1,x1+1);y1=Math.min(h-1,y1+1)}
 let mid=0,t=0;while(mid<100&&(t+=hist[mid])<e*.55)mid++;
 const P=4;x0=Math.max(0,x0-P);y0=Math.max(0,y0-P);x1=Math.min(w-1,x1+P);y1=Math.min(h-1,y1+P);const cw=x1-x0+1,ch=y1-y0+1,m=new Float32Array(cw*ch);for(let y=0;y<ch;y++)m.set(seen.subarray((y+y0)*w+x0,(y+y0)*w+x0+cw),y*cw);
 const soft=blur(m,cw,ch,1);for(let i=0;i<soft.length;i++)soft[i]=clamp((soft[i]-.18)/.5,0,1);return{m:soft,w:cw,h:ch,x:x0*2,y:y0*2,L:Math.max(.08,mid/100)}}
/* plain background behind a photo: everything reachable from the photo's edges without crossing a visible line */
function backdrop(A,p,w,h){const n=w*h,o=new Uint8Array(n),Q=new Int32Array(n);let r=0,e=0,x0=w,y0=h,x1=0,y1=0;for(let i=0;i<n;i+=3)if(p[i*4+3]>250){const x=i%w,y=(i-x)/w;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(x1<=x0)return o;x0+=2;y0+=2;x1-=2;y1-=2;let m=[],L=0,a=0,b=0;for(let x=x0;x<=x1;x+=2)m.push(y0*w+x,y1*w+x);for(let y=y0;y<=y1;y+=2)m.push(y*w+x0,y*w+x1);
 const by=c=>m.map(i=>A[i*3+c]).sort((u,v)=>u-v)[m.length>>1];L=by(0);a=by(1);b=by(2);const ok=i=>p[i*4+3]>250&&Math.abs(A[i*3]-L)<BG&&Math.hypot(A[i*3+1]-a,A[i*3+2]-b)<.03,on=m.filter(ok);if(on.length<m.length*.6)return o;
 for(const i of on)if(!o[i]){o[i]=1;Q[e++]=i}
 while(r<e){const i=Q[r++],x=i%w;for(const j of[x?i-1:i,x<w-1?i+1:i,i>=w?i-w:i,i<n-w?i+w:i])if(!o[j]&&ok(j)){o[j]=1;Q[e++]=j}}return o}
const BG=.012,GT=.12,GR=3,GN=32,GQ=.5,GC=.35;
function seams(A,w,h,t){const n=w*h,o=new Uint8Array(n),q=new Uint8Array(n);for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){const i=(y*w+x)*3;if(Math.abs(A[i-6]-A[i+6])>t||Math.abs(A[i-w*6]-A[i+w*6])>t||A[i-6]+A[i+6]-2*A[i]>t||A[i-w*6]+A[i+w*6]-2*A[i]>t)o[y*w+x]=1}
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;q[i]=o[i]|o[i-1]|o[i+1]|o[i-w]|o[i+w]}return q}
function tintLayer(x,y){const at=l=>{const d=l.c.x.getImageData(x,y,1,1).data;return d[3]*l.op>40};const a=doc.layers[doc.active];if(a.vis&&at(a))return a;for(let i=doc.layers.length-1;i>=0;i--){const l=doc.layers[i];if(l!==a&&l.vis&&l.c.x.getImageData(x,y,1,1).data[3]>40)return l}return null}
let lastTint=null;
/* recolors one pixel: S is where the light and shadow come from, D is what gets changed, Lr is how light the part is overall */
function shader(Lr){const T=[0,0,0],V=[0,0,0],N=[0,0,0];lab(...rgb(color),T,0);const Lt=clamp(T[0],.24,.955),ca=T[1],cb=T[2],pw=clamp(Lr/.5,.45,1.7);
 return(S,D,k,m)=>{lab(S[k],S[k+1],S[k+2],V,0);let L,c;if(V[0]<=Lr){const q=(V[0]/Lr)**pw;L=Lt*q;c=q**.6}else{const q=(V[0]-Lr)/Math.max(.3,1-Lr)*.85;L=Lt+(1-Lt)*q;c=(1-q)**.8}
  unlab(L,ca*c,cb*c,N,0);D[k]+=(N[0]-D[k])*m;D[k+1]+=(N[1]-D[k+1])*m;D[k+2]+=(N[2]-D[k+2])*m}}
function doTint(px,py){const x=Math.floor(px),y=Math.floor(py);if(x<0||y<0||x>=W||y>=H)return;if(lineEdit)setLineEdit(false);const l=tintLayer(x,y);if(!l){toast('Tap on a picture or on something you colored.');return}
 const R=findArea(l.c,x,y,sizeOf('tint')/400);if(!R)return;const u=patch(l,[R.x,R.y,R.x+R.w*2,R.y+R.h*2],l.c),w=u.d.width,h=u.d.height,o=new ImageData(new Uint8ClampedArray(u.d.data),w,h),D=o.data,al=strOf('tint')/100,px1=shader(R.L);
 for(let Y=0;Y<h;Y++){const fy=clamp(Y/2-.25,0,R.h-1),y0=fy|0,y1=Math.min(R.h-1,y0+1),ty=fy-y0;for(let X=0;X<w;X++){const fx=clamp(X/2-.25,0,R.w-1),x0=fx|0,x1=Math.min(R.w-1,x0+1),tx=fx-x0;
  const m=((R.m[y0*R.w+x0]*(1-tx)+R.m[y0*R.w+x1]*tx)*(1-ty)+(R.m[y1*R.w+x0]*(1-tx)+R.m[y1*R.w+x1]*tx)*ty)*al,k=(Y*w+X)*4;if(m>=.004&&D[k+3])px1(D,D,k,m)}}
 l.c.x.putImageData(o,u.x,u.y);l.blob=null;pushUndo(u);(l.tones=l.tones||{})[color]=R.L;lastTint={u,x,y,color}}
/* fixing by hand: brush the color on, or put the photo back */
function brushLayer(x,y){if(lineEdit)setLineEdit(false);x=clamp(Math.floor(x),0,W-1);y=clamp(Math.floor(y),0,H-1);if(tintMode!=='back'){const l=tintLayer(x,y);if(!l)toast('Draw on a picture or on something you colored.');return l}
 const l=doc.layers.slice().reverse().find(l=>l.vis&&l.photo);if(!l)toast(doc.layers.some(l=>l.name==='Photo')?'This photo was added before Put it back came out. Add it again to use this.':'Put it back works on photos. Use Undo here.',3500);return l||null}
function brushTint(l,r,s){const u=patch(l,r,l.c);if(!u)return;const w=u.d.width,h=u.d.height,M=strokeC.x.getImageData(u.x,u.y,w,h).data,o=new ImageData(new Uint8ClampedArray(u.d.data),w,h),D=o.data,al=s.tb==='back'?1:s.op;let S=u.d.data;
 if(l.photo){const c=mk(w,h);c.x.drawImage(l.photo,-u.x,-u.y);S=c.x.getImageData(0,0,w,h).data}
 if(s.tb==='back'){for(let k=0;k<D.length;k+=4){const m=M[k+3]/255;if(m)for(let c=0;c<4;c++)D[k+c]+=(S[k+c]-D[k+c])*m}}
 else{let Lr;{const g=new Uint32Array(101),V=[0,0,0];let n=0,t=0;for(let k=0;k<D.length;k+=16)if(M[k+3]>128&&S[k+3]){lab(S[k],S[k+1],S[k+2],V,0);g[clamp(V[0]*100|0,0,100)]++;n++}let i=0;while(i<100&&(t+=g[i])<n*.55)i++;Lr=Math.max(.08,i/100);const t0=l.tones&&l.tones[color];if(t0&&Math.abs(t0-Lr)<.12)Lr=t0} // match the tapped part next to it, unless this spot is much darker or lighter
  const px1=shader(Lr);for(let k=0;k<D.length;k+=4){const m=M[k+3]/255*al;if(m>.004&&D[k+3]&&S[k+3])px1(S,D,k,m)}}
 l.c.x.putImageData(o,u.x,u.y);l.blob=null;pushUndo(u)}
/* moving the Area slider redoes the last tap */
function tintAgain(){const t=lastTint;if(!t||undoS[undoS.length-1]!==t.u)return;undoS.pop();swap(t.u);const c=color;color=t.color;doTint(t.x,t.y);color=c;hist()}
