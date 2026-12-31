'use strict';
/* The coach: step by step lessons. Each step has one short instruction and dashed guide lines to draw over.
   Guides sit on top of the paper and are never part of the drawing. Paper is 2048 x 1536. */
const COACH=(()=>{
 const f=n=>Math.round(n*10)/10,pt=(cx,cy,r,a)=>[f(cx+r*Math.cos(a*Math.PI/180)),f(cy+r*Math.sin(a*Math.PI/180))];
 const poly=(p,z)=>'M'+p.map(q=>q.join(' ')).join('L')+(z?'Z':''),oval=(x,y,a,b)=>`M${x-a} ${y}a${a} ${b} 0 1 1 ${a*2} 0a${a} ${b} 0 1 1 ${-a*2} 0`,box=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h${-w}z`;
 /* mirror a path made of absolute M L C Q Z across the middle of the paper */
 const flip=d=>d.replace(/(-?[\d.]+)[ ,]+(-?[\d.]+)/g,(_,x,y)=>f(2048-x)+' '+y),both=d=>[d,flip(d)];
 const pine=(x,y,h)=>{const w=h*.42,p=[[x,y-h]];for(let i=1;i<=4;i++){const Y=y-h+h*.88*i/4,W=w*i/4;p.push([f(x+W),f(Y)]);if(i<4)p.push([f(x+W*.5),f(Y-h*.03)])}for(let i=4;i>=1;i--){const Y=y-h+h*.88*i/4,W=w*i/4;p.push([f(x-W),f(Y)]);if(i>1)p.push([f(x-W/i*(i-1)*.5),f(y-h+h*.88*(i-1)/4-h*.03)])}return poly(p,1)};
 /* ---- lake ---- */
 const hor='M60 700Q1024 690 1990 700',hill='M60 695C300 520 480 500 700 600C900 420 1200 410 1420 590C1600 500 1800 520 1990 640',
  far=[[150,80],[215,110],[280,85],[350,120],[420,90],[1560,90],[1630,125],[1700,95],[1770,130],[1850,100],[1920,120]].map(([x,h])=>pine(x,706,h)),
  bank='M60 1150C360 1110 640 1190 860 1300C980 1360 1040 1430 1060 1500',big=[pine(330,1190,860),pine(620,1240,560)],trunk=['M305 1090V1190M355 1090V1190M602 1175V1240M638 1175V1240'],
  dock=['M1240 1500L1420 1010H1560L1760 1500'],planks=['M1383 1110H1601M1343 1220H1646M1296 1345H1697'],posts=['M1420 1010V1070M1560 1010V1070M1296 1345V1440M1697 1345V1440'],
  rip=['M900 780H1180M1040 830H1420M760 850H940M1240 900H1500M860 950H1180M1640 860H1900M1000 1060H1300M1720 980H1960'];
 /* ---- sneaker ---- */
 const sole='M300 1100C270 1180 310 1230 430 1230H1640C1750 1230 1790 1180 1775 1090C1500 1120 700 1130 300 1100Z',upper='M310 1100C290 980 400 900 570 870C760 830 900 720 1010 590',
  tong='M1010 590C1030 500 1070 440 1130 420L1240 470C1290 620 1480 650 1600 520C1650 470 1710 490 1715 560',heel='M1715 560C1690 720 1750 900 1770 1090',
  cap='M570 870C650 950 670 1040 640 1112',eye='M760 935C930 890 1090 770 1190 600L1240 470',eye2='M760 935C820 985 850 1050 850 1120',back='M1470 610C1440 780 1500 960 1560 1112',
  lace=['M800 805L880 900M880 750L970 855M950 690L1050 795M1010 610L1120 715M1050 500L1190 600'],logo=oval(1190,960,170,95);
 /* ---- soccer ball ---- */
 const X=1024,Y=720,R=520,A=[0,1,2,3,4].map(i=>-90+72*i),pent=poly(A.map(a=>pt(X,Y,180,a)),1),spokes=[A.map(a=>poly([pt(X,Y,180,a),pt(X,Y,345,a)])).join('')],
  patch=A.map(a=>poly([pt(X,Y,R,a-13),pt(X,Y,440,a-17),pt(X,Y,345,a),pt(X,Y,440,a+17),pt(X,Y,R,a+13)])),
  joins=[A.map(a=>poly([pt(X,Y,440,a+17),pt(X,Y,440,a+55)])).join('')];
 const patchF=A.map(a=>poly([pt(X,Y,R,a-13),pt(X,Y,440,a-17),pt(X,Y,345,a),pt(X,Y,440,a+17),pt(X,Y,R,a+13)])+`A${R} ${R} 0 0 0 ${pt(X,Y,R,a-13).join(' ')}Z`);
 /* ---- outfit: about 8 heads tall ---- */
 const T=70,hd=172,ln=n=>T+hd*n,ruler=['M700 '+T+'V'+ln(8),...[...Array(9)].map((_,i)=>`M670 ${ln(i)}H730`)],head=oval(1024,T+hd/2,64,84),
  boxes=['M864 '+ln(1.5)+'L1184 '+ln(1.5)+'L1130 '+ln(3)+'L918 '+ln(3)+'Z','M918 '+ln(3)+'L1130 '+ln(3)+'L1150 '+ln(3.8)+'L898 '+ln(3.8)+'Z'],
  legs=both(`M960 ${ln(3.8)}L940 ${ln(5.7)}L920 ${ln(7.6)}`),arms=both(`M872 ${ln(1.55)}L800 ${ln(2.9)}L820 ${ln(4)}`),
  hoodL=`M960 ${ln(1.05)}C930 ${ln(1.25)} 880 ${ln(1.35)} 850 ${ln(1.5)}C790 ${ln(1.75)} 750 ${ln(2.7)} 755 ${ln(3)}C760 ${ln(3.4)} 775 ${ln(3.7)} 785 ${ln(3.9)}L855 ${ln(3.85)}C850 ${ln(3.4)} 855 ${ln(3)} 880 ${ln(2.4)}L870 ${ln(3.9)}L1024 ${ln(3.95)}`,
  hood=`M955 ${ln(.75)}C930 ${ln(1.1)} 960 ${ln(1.45)} 1024 ${ln(1.6)}`,pant=`M880 ${ln(3.95)}C850 ${ln(5)} 855 ${ln(6.4)} 865 ${ln(7.3)}L970 ${ln(7.3)}C985 ${ln(6.2)} 1000 ${ln(5.2)} 1024 ${ln(4.6)}`,
  shoe=`M868 ${ln(7.3)}C850 ${ln(7.5)} 790 ${ln(7.65)} 795 ${ln(7.9)}L970 ${ln(7.9)}L970 ${ln(7.3)}`,pock=`M940 ${ln(3.75)}L960 ${ln(3.1)}L1024 ${ln(3.1)}`,str=`M1000 ${ln(1.6)}L994 ${ln(2.25)}`,
  face=[`M998 ${ln(.5)}V${ln(.56)}M1050 ${ln(.5)}V${ln(.56)}M1000 ${ln(.76)}Q1024 ${ln(.82)} 1048 ${ln(.76)}`],hair=[`M962 ${ln(.5)}C955 ${ln(.1)} 1000 ${ln(-.08)} 1040 ${ln(-.03)}C1090 ${ln(0)} 1095 ${ln(.3)} 1086 ${ln(.5)}C1070 ${ln(.3)} 1040 ${ln(.25)} 1010 ${ln(.3)}C985 ${ln(.33)} 970 ${ln(.4)} 962 ${ln(.5)}`];
 const fig=[{t:'pencil',c:'#6d7278',s:'Draw one tall line and split it into 8 even parts. A person is about 8 heads tall.',g:ruler},
  {s:'Draw an oval for the head in the top space. Then draw one box for the chest and one for the hips.',g:[head,...boxes]},
  {s:'Draw simple lines for the arms and legs. Bend them at the elbows and knees. Hands reach just below the hips.',g:[...arms,...legs]}];
 const ink={t:'pen',c:'#1b1b1f'},S=(d,fill='none',w=7,o='')=>`<path d="${d}" fill="${fill}" stroke="#142b29" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${o}/>`,P=(d,fill)=>`<path d="${d}" fill="${fill}"/>`;
 const third=['M683 40V1496M1365 40V1496M40 512H2008M40 1024H2008'],cross=[[683,512],[1365,512],[683,1024],[1365,1024]].map(([x,y])=>oval(x,y,60,60));
 const finish=[{...ink,s:'Pick the pen. Go over the lines you want to keep. Press harder on the parts that are close or in shadow.'},
  {t:'eraser',s:"Erase the pencil lines you don't need anymore. Turn the coach's lines off to see just your drawing.",off:1}];
 const LIST=[
  {n:'A lake',art:()=>`<rect width="2048" height="700" fill="#a9dbf5"/><circle cx="1480" cy="260" r="90" fill="#fff06a"/>${P(hill+'L1990 700L60 700Z','#8fb8b0')}<rect y="700" width="2048" height="836" fill="#5cb8f2"/>${P('M60 700C300 860 480 870 700 790C900 940 1200 950 1420 800C1600 870 1800 850 1990 700Z','#4a9fc4')}${far.map(d=>P(d,'#3f7f63')).join('')}<path d="${rip[0]}" stroke="#d8f0fc" stroke-width="12" stroke-linecap="round"/>${P(dock[0]+'Z','#b5784a')}${S(dock[0]+planks[0]+posts[0])}${P('M0 1150'+bank.slice(8)+'L1060 1536H0Z','#6aa84f')}${S(bank)}${P('M305 1060H355V1190H305ZM602 1150H638V1240H602Z','#7a4a2a')}${big.map(d=>S(d,'#1f6b4a')).join('')}`,steps:[
   {t:'pencil',c:'#6d7278',s:'Draw one long line across the paper, a bit above the middle. That line is where the water ends and the land starts.',g:[hor]},
   {s:'Add the far hills behind the line. Keep them soft and bumpy. No two bumps should match.',g:[hill]},
   {s:'Draw a row of tiny pointed trees along the line. Small trees look far away.',g:far},
   {s:'Now the shore you are standing on. Draw a curve from the left side down to the bottom.',g:[bank]},
   {s:'Draw two big trees on your shore. Big things look close, and that makes the picture look deep.',g:[...big,...trunk]},
   {s:'Add a dock. The two sides get closer together as they go away from you.',g:[...dock,...planks,...posts]},
   {t:'paint',c:'#5cb8f2',s:'Color the sky with the paintbrush. Make it lighter near the hills: slide Strength down as you go.'},
   {t:'paint',c:'#8fb8b0',s:'Color the hills a pale blue green. Far things look lighter and bluer than close things.'},
   {t:'paint',c:'#2468d6',s:'Color the water with side to side strokes. Make it darker near you and lighter far away.'},
   {t:'marker',c:'#14695a',s:'Water is a mirror. Under the hills and trees, add their colors upside down with short side to side strokes.'},
   {t:'pencil',c:'#ffffff',s:'Draw thin white lines across the water. Those are ripples catching the light.',g:rip},
   {t:'paint',c:'#2f9e52',s:'Color your shore, the big trees and the dock. Use your strongest colors here because it is close to you.'},
   {...ink,s:'Outline only the close things with the pen: the big trees, the dock and the shore. Leave the far hills soft.'},
   {s:'Make it yours. Add a boat, a sun, birds or a fish jumping.',off:1}]},
  {n:'A sneaker',art:()=>`<rect width="2048" height="1536" fill="#f3f1ea"/>${P('M280 1250H1800L1700 1290H380Z','#c9c5b8')}${S(upper+tong.slice(9)+heel.slice(9)+'L310 1100Z','#2468d6')}${S(upper+'L760 935C820 985 850 1050 850 1120L310 1100Z','#fff')}${S('M1470 610C1440 780 1500 960 1560 1112L1770 1090C1750 900 1690 720 1715 560C1710 490 1650 470 1600 520Z','#ffc93c')}${S(cap)}${S(eye)}${S(lace[0],'none',20)}${S(sole,'#fff')}${S('M1040 990L1150 900L1200 960L1360 880L1200 1040L1150 980Z','#ffc93c')}`,steps:[
   {t:'pencil',c:'#6d7278',s:'Start with two boxes: a long low one for the shoe and a taller one at the back for the ankle.',g:[box(300,860,1470,370),box(1010,440,740,420)]},
   {s:'Draw the sole along the bottom. Round the toe on the left and lift the heel a little.',g:[sole]},
   {s:'Draw the top of the shoe. It starts low at the toe and climbs up to the ankle.',g:[upper]},
   {s:'Draw the tongue, the opening for your foot and the back of the heel.',g:[tong,heel]},
   {s:'Split it into parts: the toe, the lace area and the heel. Every part can be a new color later.',g:[cap,eye,eye2,back]},
   {s:'Add the laces. Draw each one as two lines close together so it looks thick.',g:lace},
   {s:'Make up your own logo and put it on the side. Keep it simple: one shape you can draw fast.',g:[logo]},
   {...ink,s:'Go over your lines with the pen. Close every gap, so the paint bucket stays inside.'},
   {t:'fill',c:'#2468d6',s:"Tap each part with the paint bucket. Pick 3 colors: one main color, one second color and one that pops."},
   {t:'marker',c:'#6d7278',s:'Add shadows. Slide Strength low and go under the laces, inside the opening and just above the sole.'},
   {t:'pencil',c:'#1b1b1f',s:'Draw tiny dashes along the edges of each part. That is the stitching, and it makes a shoe look real.'},
   {s:'Give your shoe a name and write it on the page. Sneaker designers do that on every sketch.',off:1}]},
  {n:'A soccer ball',art:()=>`<rect width="2048" height="1536" fill="#8fcf7a"/><ellipse cx="1090" cy="1290" rx="520" ry="80" fill="#5f9f50"/>${S(oval(X,Y,R,R),'#fff',12)}${S(pent,'#1b1b1f')}${patchF.map(d=>S(d,'#1b1b1f')).join('')}${S(spokes[0]+joins[0],'none',10)}`,steps:[
   {t:'pencil',c:'#6d7278',s:'Draw a big circle. Go around lightly two or three times until it looks round.',g:[oval(X,Y,R,R)]},
   {s:'Draw a shape with 5 equal sides in the middle. One point goes straight up.',g:[pent]},
   {s:'From each of the 5 points, draw a short line out toward the edge.',g:spokes},
   {s:'At the end of each line, draw part of another 5 sided shape. The edge of the ball cuts it off.',g:patch},
   {s:'Connect those shapes to each other. Now you can see the white shapes with 6 sides.',g:joins},
   {...ink,s:'Go over everything with the pen. Bend the lines out a little so the ball looks round, not flat.'},
   {t:'fill',c:'#1b1b1f',s:'Tap the middle shape and the 5 edge shapes with the paint bucket. If the color spills, tap undo and close the gap.'},
   {t:'marker',c:'#6d7278',s:'Pretend the sun is at the top left. Slide Strength low and shade the bottom right side of the ball.'},
   {t:'marker',c:'#14695a',s:'Draw a flat oval shadow under the ball. Now it is sitting on the ground.',g:[oval(1090,1310,460,70)]},
   {s:'Give it a story. Add grass, a net behind it, or lines that show it flying.',off:1}]},
  {n:'An outfit',art:()=>`<rect width="2048" height="1536" fill="#efe7f6"/>${P(oval(1024,1445,330,40),'#cfc2dc')}${both(shoe).map(d=>S(d+'Z','#fff')).join('')}${both(pant+`L1024 ${ln(3.95)}Z`).map(d=>S(d,'#6d7278',7)).join('')}${S(head,'#d9a074')}${hair.map(d=>S(d+'Z','#3b2417')).join('')}${both(hoodL+`L1024 ${ln(1.05)}Z`).map(d=>P(d,'#c4242b')).join('')}${both(hoodL).map(d=>S(d)).join('')}${both(hood+`L1024 ${ln(1.05)}Z`).map(d=>P(d,'#9a1b22')).join('')}${S(`M970 ${ln(.7)}C980 ${ln(1.05)} 1068 ${ln(1.05)} 1078 ${ln(.7)}Z`,'#d9a074',0,'stroke-opacity="0"')}${both(hood).concat(both(pock),both(str)).map(d=>S(d)).join('')}${S(face[0])}`,steps:[...fig,
   {s:'Draw the hoodie around the body. Make it wider than the box. Loose clothes hang away from the body.',g:both(hoodL),m:1},
   {s:'Add the hood around the neck, the front pocket and the drawstrings.',g:[...both(hood),...both(pock),...both(str)],m:1},
   {s:'Draw the pants. Let them bunch up a little where they meet the shoes.',g:both(pant),m:1},
   {s:'Draw the shoes. From the front they look like rounded triangles.',g:both(shoe),m:1},
   {s:'Add a simple face and hair. Eyes go halfway down the head, not near the top.',g:[...face,...hair],m:0},
   ...finish,
   {t:'fill',c:'#c4242b',s:'Color the outfit. Try one bright piece and keep the other pieces plain, so the bright one stands out.'},
   {t:'marker',c:'#6d7278',s:'Slide Strength low. Add folds and shadows at the elbows, the knees, under the hood and under the pocket.'},
   {s:'Design it for real: put a logo or a number on the hoodie. Tap Add at the top if you want letters.',off:1}]}];
 const look={s:'Close your eyes and picture it. What is the first thing people should notice? That is the star of your drawing.'},pin={s:'Not sure what it looks like? Tap Inspiration at the top, save a picture and pin it next to your paper.'};
 const color={t:'paint',c:'#5cb8f2',s:'Color the back first, then the middle, then the front. That way the close things stay on top.'},shade={t:'marker',c:'#6d7278',s:'Pick where the light comes from. Slide Strength low and shade the side that is away from the light.'},own={s:'Step back and look. Add one more detail that nobody else would think of.',off:1};
 const IDEAS={
  place:{n:'A place',ph:'A castle on a hill',steps:[look,pin,
   {t:'pencil',c:'#6d7278',s:'Draw the line where the ground meets the sky. High shows lots of ground. Low shows lots of sky. Pick one.',g:['M40 512H2008','M40 1024H2008']},
   {s:'Put the star of your drawing on one of the circles, not in the very middle. It looks better there.',g:[...third,...cross]},
   {s:'Draw only big easy shapes first: boxes, circles and triangles. No details yet.'},
   {s:'Put something big at the bottom, close to you: a rock, a fence or a tree. Then put something small far away.',g:[oval(330,1290,280,190),oval(1500,600,90,60)]},
   {s:'Now turn the easy shapes into the real things. Work on one thing at a time.'},...finish,color,shade,own]},
  thing:{n:'A thing',ph:'A gold trophy',steps:[look,pin,
   {t:'pencil',c:'#6d7278',s:'Draw one big box that the whole thing fits inside. Is it tall, wide or square? Make your box match.',g:[box(560,240,928,1056)]},
   {s:'Draw a line down the middle of the box. Use it to keep both sides even. If they match, turn on Mirror at the top.',g:['M1024 200V1340']},
   {s:'What shapes is it made of? Draw them inside the box. A bottle is a box with a small box on top.'},
   {s:'Connect the shapes into one outline. Round the corners that are round in real life.'},
   {s:'Add the parts inside: buttons, handles, stripes and words. Go from big parts to small parts.'},...finish,color,shade,
   {t:'marker',c:'#6d7278',s:'Draw a flat shadow under it, so it is not floating.',g:[oval(1024,1330,480,55)]},own]},
  person:{n:'A person',ph:'A goalie making a save',steps:[look,pin,...fig,
   {s:'Is your person moving? Draw the arms and legs again in that pose. Lean the body the way they are going.'},
   {s:'Draw the clothes around the body. Clothes hang loose, and they fold at the elbows and knees.'},
   {s:'Add the face and hair. Eyes go halfway down the head. The mouth is halfway between the eyes and the chin... then a bit lower.'},
   {s:'Draw the hands as simple mittens first. Then add the thumb and split the fingers.'},...finish,color,shade,own]},
  animal:{n:'An animal',ph:'A dragon',steps:[look,pin,
   {t:'pencil',c:'#6d7278',s:'Draw a big oval for the body and a smaller one for the head. Where is the head: up high or down low?',g:[oval(1080,760,430,230),oval(490,500,170,140)]},
   {s:'Connect the head to the body with two curved lines. That is the neck. Add a line for the tail.',g:['M600 400C760 420 840 480 900 560','M540 635C600 740 640 780 670 800','M1500 700C1660 640 1760 700 1840 560']},
   {s:'Draw a line for each leg with a bend in it. Back legs bend backward.',g:['M800 960L770 1150L800 1360','M940 985L930 1160L960 1370','M1290 960L1370 1130L1310 1360','M1410 910L1490 1090L1440 1350']},
   {s:'Make the legs thicker and add the feet. Use tubes: wide at the top and thin at the bottom.'},
   {s:'Draw one smooth outline around everything. This is where it starts to look real.'},
   {s:'Draw the face. Ears, eyes and nose tell people which animal it is, so take your time here.'},...finish,color,
   {t:'pencil',c:'#7a4a2a',s:'Add fur, scales or feathers. Only do some spots near the edges. You do not need to fill it all.'},shade,own]}};
 IDEAS.person.steps=IDEAS.person.steps.map(s=>s.s.startsWith('Add the face')?{...s,s:'Add the face and hair. Eyes go halfway down the head, not near the top. Keep it simple.'}:s);
 return{LIST,IDEAS}})();

const coachOf=c=>c&&(c.k in COACH.IDEAS?COACH.IDEAS[c.k]:COACH.LIST[c.k]);
const artSvg=l=>`<svg viewBox="0 0 2048 1536" preserveAspectRatio="xMidYMid slice"><rect width="2048" height="1536" fill="#fff"/>${l.art()}</svg>`;
function coachShow(first){const c=doc&&doc.coach,L=coachOf(c),el=$('coach');guideEl=null;document.querySelectorAll('#stage .guide').forEach(e=>e.remove());if(!L||c.off){el.hidden=true;$('coachBtn').hidden=!L;return}
 const s=L.steps[c.i],last=c.i===L.steps.length-1;el.hidden=false;$('coachBtn').hidden=true;
 $('coachArt').hidden=!L.art;if(L.art)$('coachArt').innerHTML=artSvg(L);
 $('coachName').textContent=(c.n||L.n)+', step '+(c.i+1)+' of '+L.steps.length;$('coachText').textContent=s.s;$('coachBack').disabled=!c.i;$('coachNext').textContent=last?'Finish':'Next';$('coachPlay').hidden=!s.g;$('coachBar').style.width=(c.i+1)/L.steps.length*100+'%';
 if(first){if(s.t&&!lineEdit)setTool(s.t);if(s.c)setColor(s.c);if(mirror!==!!s.m&&('m'in s||mirror&&c.m)){$('mirror').click();c.m=mirror}}
 if(s.g){const v=document.createElementNS('http://www.w3.org/2000/svg','svg');v.setAttribute('viewBox',`0 0 ${W} ${H}`);v.setAttribute('class','guide');v.innerHTML=s.g.map(d=>`<path d="${d}"/>`).join('');guideEl=v;$('stage').append(v);if(first)coachPlay()}}
/* the guide draws itself, one line at a time */
function coachPlay(){const v=guideEl;if(!v||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const ps=[...v.querySelectorAll('path')].slice(0,30),len=ps.map(p=>p.getTotalLength()),sum=len.reduce((a,b)=>a+b,0),T=clamp(sum*.55,900,4200);let t=0;v.querySelectorAll('.go').forEach(e=>e.remove());
 ps.forEach((p,i)=>{const d=T*len[i]/sum,q=p.cloneNode();q.setAttribute('class','go');q.style.strokeDasharray=len[i]+' '+len[i];v.append(q);q.animate([{strokeDashoffset:len[i]},{strokeDashoffset:0}],{duration:d,delay:t,fill:'both',easing:'ease-in-out'});q.animate([{opacity:1},{opacity:0}],{duration:500,delay:T+500,fill:'forwards'}).onfinish=()=>q.remove();t+=d})}
function coachGo(n){const c=doc.coach,L=coachOf(c);if(st)endStroke(true);if(n>=L.steps.length){c.off=true;coachShow();fit();queueSave();toast('Nice work. Tap Save to put it in Photos.',4000);return}c.i=Math.max(0,n);coachShow(true);fit();queueSave()}
$('coachNext').onclick=()=>coachGo(doc.coach.i+1);$('coachBack').onclick=()=>coachGo(doc.coach.i-1);$('coachPlay').onclick=coachPlay;
$('coachHide').onclick=()=>{doc.coach.off=true;coachShow();fit();queueSave();toast('Tap Coach at the top to get your steps back.',3500)};
$('coachBtn').onclick=()=>{const c=doc.coach;c.off=false;if(kitOn)kitClose();coachShow(true);fit();queueSave()};
$('coachArt').onclick=()=>sheet(`<div class="art">${artSvg(coachOf(doc.coach))}</div><div class="row"><button class="btn go" data-v="x">Back to drawing</button></div>`);
async function pickCoach(){const v=await sheet('<h2>What do you want to draw?</h2><div class="pages">'+COACH.LIST.map((l,i)=>`<button data-v="${i}">${artSvg(l)}${l.n}</button>`).join('')+`<button data-v="mine"><span class="mine"><svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M8.5 15a6.5 6.5 0 117 0v.5h-7z"/></svg></span>My own idea</button></div><div class="row"><button class="btn" data-v="x">Close</button></div>`);
 if(v==null||v==='x')return;let c={k:+v,i:0};
 if(v==='mine'){let name='';const p=sheet(`<h2>What's your idea?</h2><input id="idea" type="text" maxlength="40" autocomplete="off" placeholder="${COACH.IDEAS.animal.ph}" aria-label="Your idea"><p style="margin:16px 0 0">What kind of drawing is it?</p><div class="kinds">${Object.entries(COACH.IDEAS).map(([k,o])=>`<button class="btn go" data-v="${k}">${o.n}</button>`).join('')}</div><div class="row"><button class="btn" data-v="x">Cancel</button></div>`,true);$('sheet').classList.add('high');$('idea').oninput=e=>name=e.target.value;$('idea').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
  const k=await p;$('sheet').classList.remove('high');if(!k||k==='x')return;c={k,i:0,n:name.trim()}}
 await openDoc(newRec(2048,1536,{coach:c,fresh:true}));coachShow(true);fit()}
$('newCoach').onclick=once(pickCoach);
