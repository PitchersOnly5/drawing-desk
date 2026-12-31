// Things he can design and see for real: the flat drawing, its raised seams, the areas patterns fill, and the add-on parts.
const KITS=(()=>{
const mir=s=>s+`<g transform="scale(-1 1)">${s}</g>`,P=(d,x='')=>`<path d="${d}" ${x}/>`,N='fill="none"';
const LINE='fill="#fff" stroke="#000" stroke-width="8"',J='stroke-linejoin="round" stroke-linecap="round"';
const svg=(s,a=LINE,bg=true)=>`<svg xmlns="http://www.w3.org/2000/svg" width="2048" height="1536" viewBox="0 0 2048 1536">${bg?'<rect width="2048" height="1536" fill="#fff"/>':''}<g ${a} ${J}>${s}</g></svg>`;
const at=([x,y,k],s)=>`<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
/* jersey */
const JF=[520,770,1.03],JB=[1528,770,1.03],arm='M-190 -480Q-262 -330 -262 -150L-352 -84L-478 -262L-330 -420Z';
const body=n=>`M-120 -520L-190 -480Q-270 -330 -262 -150L-268 470Q0 520 268 470L262 -150Q270 -330 190 -480L120 -520Q0 ${n} -120 -520Z`;
const jSeam=b=>mir(P('M-190 -480Q-262 -330 -262 -150',N))+P('M-267 446Q0 496 267 446',N)+mir(P('M-462 -282L-335 -101',N))+(b?P('M-120 -520Q0 -470 120 -520',N):P('M-120 -520Q-60 -420 0 -374Q60 -420 120 -520',N));
const jOpt={panels:b=>mir(P('M-262 -150Q-190 100 -206 482',N)),cuffs:b=>mir(P('M-440 -316L-306 -124',N)),buttons:b=>b?'':P('M-22 -396V484M22 -396V484',N)+[-320,-190,-60,70,200,330].map(y=>`<circle cx="0" cy="${y}" r="13"/>`).join('')};
/* hoodie */
const HF=[516,950,1],HB=[1532,950,1],half='Q-165 -722 -188 -585Q-196 -470 -132 -408L-262 -352Q-378 -280 -420 -60L-484 250L-492 332L-388 347L-382 266L-280 -130L-284 272L-272 334',hood='M0 -720Q-165 -722 -188 -585Q-196 -470 -132 -408Q0 -340 132 -408Q196 -470 188 -585Q165 -722 0 -720Z';
const back2='Q0 362 272 334L284 272L280 -130L382 266L388 347L492 332L484 250L420 -60Q378 -280 262 -352L132 -408Q196 -470 188 -585Q165 -722 0 -720Z',hAll='M0 -720'+half+back2;
const face=(()=>{let d='';for(let i=0;i<48;i++){const a=i/48*2*Math.PI;d+=(i?'L':'M')+(94*Math.sin(a)*(1-.12*Math.cos(a))).toFixed(1)+' '+(-552+116*Math.cos(a)).toFixed(1)}return d+'Z'})();
const hSleeve='M-262 -352Q-378 -280 -420 -60L-484 250L-492 332L-388 347L-382 266L-280 -130Q-248 -240 -262 -352Z',hBody='M-132 -408L-262 -352Q-248 -240 -280 -130L-284 272L-272 334Q0 362 272 334L284 272L280 -130Q248 -240 262 -352L132 -408Q0 -340 -132 -408Z';
const hSeam=b=>P('M-132 -408Q0 -340 132 -408',N)+mir(P('M-262 -352Q-248 -240 -280 -130',N)+P('M-484 250L-382 266',N))+P('M-284 272Q0 300 284 272',N)+(b?P('M0 -718V-374',N):P(face));
const CORD=[[-44,-408],[-50,-350],[-54,-290],[-55,-230],[-52,-172]];
const hOpt={pocket:b=>b?'':P('M-122 62H122L192 160V256Q0 282 -192 256V160Z'),cords:b=>b?'':mir(P('M-51 -408L-62 -290L-59 -166H-45L-48 -290L-37 -408Z')+'<circle cx="-44" cy="-410" r="11"/>'),zip:b=>b?'':P('M-8 -372V346M8 -372V346',N)};
/* cologne: where each part sits */
const GL=[330,560,560,760],CAP=[490,190,240,280],BOX=[1230,330,520,990],LAB={rect:[440,760,340,380],round:[430,770,360,360]};
const rr=([x,y,w,h],r)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`,ov=([x,y,w,h])=>`<ellipse cx="${x+w/2}" cy="${y+h/2}" rx="${w/2}" ry="${h/2}"/>`;
const bOpt={rect:()=>rr(LAB.rect,12),round:()=>ov(LAB.round)};
const each=(o,O,b,skip)=>Object.keys(O).filter(k=>o[k]&&k!==skip).map(k=>O[k](b)).join('');
const K={
jersey:{name:'Jersey',opts:{},det:[['panels','Side panels'],['cuffs','Sleeve bands'],['buttons','Buttons']],
 body:o=>at(JF,mir(P(arm))+P(body(-350))+P('M-120 -520L-88 -536Q0 -500 88 -536L120 -520Q60 -420 0 -374Q-60 -420 -120 -520Z')+P('M-88 -536Q-50 -470 0 -430Q50 -470 88 -536',N)+P('M-267 446Q0 496 267 446',N)+each(o,jOpt,0))+at(JB,mir(P(arm))+P(body(-470))+P('M-120 -520L-84 -536Q0 -500 84 -536L120 -520Q0 -470 -120 -520Z')+P('M-267 446Q0 496 267 446',N)+each(o,jOpt,1)),
 seams:o=>at(JF,jSeam(0)+each(o,jOpt,0))+at(JB,jSeam(1)+each(o,jOpt,1)),part:k=>at(JF,jOpt[k](0))+at(JB,jOpt[k](1)),
 zones:{'Whole shirt':[[JF,body(-350)],[JB,body(-470)],[JF,arm,1],[JB,arm,1]],Front:[[JF,body(-350)]],Back:[[JB,body(-470)]],Sleeves:[[JF,arm,1],[JB,arm,1]]},
 spot:{name:[1528,480,.75],num:[1528,790,2.3],any:[520,640,.6]},print:[520,690,330,360]},
hoodie:{name:'Hoodie',opts:{pocket:1,cords:1},det:[['pocket','Front pocket'],['cords','Drawstrings'],['zip','Zipper']],
 body:o=>at(HF,P(hAll)+hSeam(0)+each(o,hOpt,0))+at(HB,P(hAll)+hSeam(1)),
 seams:o=>at(HF,hSeam(0).replace(P(face),P(face,N))+each(o,hOpt,0,'cords'))+at(HB,hSeam(1)),part:k=>at(HF,hOpt[k](0)),
 zones:{'Whole hoodie':[[HF,hAll],[HB,hAll]],Front:[[HF,hBody]],Back:[[HB,hBody]],Sleeves:[[HF,hSleeve,1],[HB,hSleeve,1]],Hood:[[HF,hood],[HB,hood]]},
 cords:[1,-1].map(s=>CORD.map(([x,y])=>[HF[0]+s*x,HF[1]+y])),spot:{name:[1532,760,.75],num:[1532,960,1.7],any:[516,800,.7]},print:[516,830,320,300]},
bottle:{name:'Cologne',opts:{rect:1},det:[['rect','Rectangle label'],['round','Circle label']],one:true,
 body:o=>rr(CAP,34)+P('M555 470H665V522H555Z')+P('M520 522H700V560H520Z')+rr(GL,64)+each(o,bOpt)+rr(BOX,6)+P('M1230 420H1750',N),
 seams:o=>'',part:k=>bOpt[k](),
 zones:{Glass:[[[0,0,1],'M394 560H826Q890 560 890 624V1256Q890 1320 826 1320H394Q330 1320 330 1256V624Q330 560 394 560Z']],Label:'label',Cap:[[[0,0,1],'M490 190H730V470H490Z']],Box:[[[0,0,1],'M1230 330H1750V1320H1230Z']]},
 spot:{name:[610,950,.42],num:[610,950,.8],any:[610,950,.62]},print:[610,950,260,300],GL,CAP,BOX,LAB}};
for(const k in K){const q=K[k];q.svg=(o=q.opts)=>svg(q.body(o));
 q.bump=o=>svg(`<g stroke="#fff" stroke-opacity=".55" stroke-width="16">${q.seams(o)}</g><g stroke="#000" stroke-width="4">${q.seams(o)}</g>`,'fill="none"',false).replaceAll('<circle ','<circle fill="#fff" ').replace(P('M-122 62H122L192 160V256Q0 282 -192 256V160Z'),P('M-122 62H122L192 160V256Q0 282 -192 256V160Z','fill="#fff" fill-opacity=".5"'));
 q.shade=o=>svg(`<g stroke="#000" stroke-opacity=".28" stroke-width="4">${q.seams(o)}</g><g stroke="#000" stroke-opacity=".2" stroke-width="2.5" stroke-dasharray="9 7" transform="translate(0 -11)">${q.seams(o)}</g>`,'fill="none"',false);
 q.partSvg=(k,w)=>svg(q.part(k),`fill="#fff" stroke="#000" stroke-width="${w||8}"`,!w);
 q.clip=(z,o)=>{const p=new Path2D();let l=q.zones[z];if(l==='label'){const r=o.round?LAB.round:LAB.rect;o.round?p.ellipse(r[0]+r[2]/2,r[1]+r[3]/2,r[2]/2,r[3]/2,0,0,7):p.rect(...r);return p}
  for(const[[x,y,s],d,m]of l)for(const f of m?[1,-1]:[1])p.addPath(new Path2D(d),new DOMMatrix([s*f,0,0,s,x,y]));return p}}
return K})();
/* patterns: x is clipped to the area, r its box, a and b the two colors */
const PATTERNS=[
['Solid',(x,r,a)=>{x.fillStyle=a;x.fillRect(...r)}],
['Stripes',(x,[X,Y,w,h],a,b)=>{x.fillStyle=a;x.fillRect(X,Y,w,h);x.fillStyle=b;for(let c=X+w/2-37;c>X-160;c-=148)x.fillRect(c,Y,74,h);for(let c=X+w/2-37+148;c<X+w;c+=148)x.fillRect(c,Y,74,h)}],
['Pinstripes',(x,[X,Y,w,h],a,b)=>{x.fillStyle=a;x.fillRect(X,Y,w,h);x.fillStyle=b;for(let c=(w/2)%46;c<w;c+=46)x.fillRect(X+c-3,Y,6,h)}],
['Hoops',(x,[X,Y,w,h],a,b)=>{x.fillStyle=a;x.fillRect(X,Y,w,h);x.fillStyle=b;for(let c=60;c<h;c+=160)x.fillRect(X,Y+c,w,80)}],
['Sash',(x,[X,Y,w,h],a,b)=>{x.fillStyle=a;x.fillRect(X,Y,w,h);x.strokeStyle=b;x.lineWidth=Math.min(w,h)*.24;x.beginPath();x.moveTo(X-60,Y+h*.12-40);x.lineTo(X+w+60,Y+h*.72+40);x.stroke()}],
['Halves',(x,[X,Y,w,h],a,b)=>{x.fillStyle=a;x.fillRect(X,Y,w/2,h);x.fillStyle=b;x.fillRect(X+w/2,Y,w/2,h)}],
['Fade',(x,[X,Y,w,h],a,b)=>{const g=x.createLinearGradient(0,Y+h*.12,0,Y+h*.92);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(X,Y,w,h)}],
['Checks',(x,[X,Y,w,h],a,b)=>{x.fillStyle=a;x.fillRect(X,Y,w,h);x.fillStyle=b;for(let i=0;i*70<w;i++)for(let j=0;j*70<h;j++)if((i+j)%2)x.fillRect(X+i*70,Y+j*70,70,70)}],
['Splatter',(x,[X,Y,w,h],a,b)=>{x.fillStyle=a;x.fillRect(X,Y,w,h);x.fillStyle=b;for(let i=0;i<w*h/2600;i++){const r=Math.random(),q=2+r*r*r*r*34;x.beginPath();x.arc(X+Math.random()*w,Y+Math.random()*h,q,0,7);x.fill()}}]];
const FONTS=[['Graduate','graduate',400,'Varsity'],['Anton','anton',400,'Tall'],['Teko','teko',700,'Team'],['Bungee','bungee',400,'Chunky'],['Permanent Marker','permanentmarker',400,'Marker'],['Pacifico','pacifico',400,'Script'],['Cinzel','cinzel',700,'Fancy'],['Orbitron','orbitron',800,'Future']];
/* logo shapes, drawn about 300 wide around 0,0 */
const poly=(n,r,k,o=0)=>{let d='';for(let i=0;i<n*(k?2:1);i++){const a=-Math.PI/2+o+i*Math.PI*(k?1:2)/n,q=k&&i%2?r*k:r;d+=(i?'L':'M')+(q*Math.cos(a)).toFixed(1)+' '+(q*Math.sin(a)).toFixed(1)}return d+'Z'};
const LOGOS={circle:['Circle','M-150 0A150 150 0 1 1 150 0A150 150 0 1 1 -150 0Z'],rect:['Rectangle','M-180 -105H180V105H-180Z'],pill:['Pill','M-95 -95H95A95 95 0 0 1 95 95H-95A95 95 0 0 1 -95 -95Z'],shield:['Shield','M-130 -140Q-60 -128 0 -160Q60 -128 130 -140V10Q120 110 0 165Q-120 110 -130 10Z'],hex:['Hexagon',poly(6,155)],diamond:['Diamond','M0 -165L135 0L0 165L-135 0Z'],
star:['Star',poly(5,160,.45)],bolt:['Lightning','M40 -165L-105 30H-15L-50 165L110 -45H15L85 -165Z'],crown:['Crown','M-150 110L-165 -90L-75 -5L0 -135L75 -5L165 -90L150 110Z'],heart:['Heart','M0 140C-190 10 -165 -130 -75 -130C-30 -130 -8 -100 0 -75C8 -100 30 -130 75 -130C165 -130 190 10 0 140Z'],flame:['Flame','M10 -165C40 -90 120 -50 115 50C112 125 60 160 0 160C-65 160 -115 118 -115 45C-115 -5 -85 -40 -65 -75C-55 -45 -45 -30 -25 -20C-30 -80 -20 -130 10 -165Z'],wing:['Swoosh wing','M-170 -70C-60 -40 60 -60 175 -120C150 -60 120 -30 85 -10C105 -10 115 -12 130 -18C100 40 60 60 20 65C35 72 45 72 60 70C10 125 -120 100 -170 -70Z']};
