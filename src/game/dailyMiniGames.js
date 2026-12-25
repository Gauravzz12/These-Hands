// Daily mini-games premium (owner 2026-12-26): generated sprites/backgrounds
// in public/minigames/, juice + combo, gold tier genuinely hard.
export const MINI_GAMES=[
 {id:'whack',name:'WHACK-A-MOLE',icon:'🔨',how:'Whack moles! Gold mole +3. Avoid bombs!',secs:30,tiers:[24,38,55],bg:'bg-garden'},
 {id:'coin',name:'COIN CATCH',icon:'🪙',how:'Drag the hand. Catch coins & gems, dodge skulls!',secs:30,tiers:[34,50,72],bg:'bg-carnival'},
 {id:'memory',name:'MEMORY SEQUENCE',icon:'🧠',how:'Watch the sequence, then tap it back!',secs:75,tiers:[5,7,9],bg:'bg-carnival'},
 {id:'knife',name:'KNIFE BETWEEN FINGERS',icon:'🔪',how:'Tap to stab between the fingers. Never hit one!',secs:45,tiers:[16,28,42],bg:null},
 {id:'bell',name:'GOLDEN BELL',icon:'🔔',how:'Tap when the needle hits the gold zone!',secs:30,tiers:[24,38,52],bg:'bg-carnival'},
];
export const MINI_GEM_TIERS=[0,3,6,10];
export function miniGameForDate(k){const s=String(k||'');let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return MINI_GAMES[Math.abs(h)%MINI_GAMES.length]}
export function miniTierForScore(g,s){let t=0;g.tiers.forEach((v,i)=>{if(s>=v)t=i+1});return t}
export function miniGemsForScore(g,s){return MINI_GEM_TIERS[miniTierForScore(g,s)]}
export function miniDifficulty(l){return Math.min(1.9,1+Math.max(0,(l||1)-10)*0.025)}
const A={};if(typeof Image!=='undefined')['mole','mole-dizzy','mole-bomb','mole-gold','catch-hand','coin','gem','skull-bomb','mem-duck','mem-monkey','mem-sumo','mem-ninja','mem-dragon','mem-pirate','bell','knife','knife-hand','bg-garden','bg-carnival'].forEach(n=>{const i=new Image();i.src=`/minigames/${n}.webp`;A[n]=i});
const MEM=['mem-duck','mem-monkey','mem-sumo','mem-ninja','mem-dragon','mem-pirate','mole','coin','bell'];
export function startMiniGame({game,level=1,onFinish}){
 const diff=miniDifficulty(level),W=420,H=560;
 let ov=document.getElementById('miniGameOverlay');
 if(!ov){ov=document.createElement('div');ov.id='miniGameOverlay';document.body.appendChild(ov)}
 if(ov._cancel)ov._cancel();ov.className='mini-overlay open';
 ov.innerHTML=`<div class="mini-card"><div class="mini-head"><b>${game.icon} ${game.name}</b><span id="miniTime"></span></div>
 <div class="mini-power"><span id="miniScore">⭐ 0</span><span id="miniCombo"></span><span id="miniLives">❤️❤️❤️</span></div>
 <div class="mini-bar"><i id="miniBar"></i><em style="left:${game.tiers[0]/game.tiers[2]*100}%">🥉</em><em style="left:${game.tiers[1]/game.tiers[2]*100}%">🥈</em><em style="right:2px">🥇${game.tiers[2]}</em></div>
 <div class="mini-how">${game.how}</div><canvas id="miniCanvas" width="${W}" height="${H}"></canvas>
 <button class="ctl-btn" id="miniQuit" type="button">QUIT</button></div>`;
 const cv=ov.querySelector('#miniCanvas'),ctx=cv.getContext('2d');
 let score=0,lives=3,combo=0,t0=performance.now(),done=false,raf=0,last=0,shake=0;
 const dur=game.secs*1000,rnd=(a,b)=>a+Math.random()*(b-a);
 let items=[],parts=[],floats=[],spawnAt=0,handX=W/2,handTX=W/2,handVel=0,catchSquash=0,seq=[],seqShow=0,seqIdx=0,round=0,pads=[],knifeX=40,knifeDir=1,stab=0,stabHit=false,flinch=0,needle=0,bellSwing=0,goldC=rnd(.18,.82),goldFrom=goldC,goldAnim=1;
 ov._cancel=()=>{done=true;cancelAnimationFrame(raf)};
 function burst(x,y,c,n=16){for(let i=0;i<n;i++)parts.push({x,y,vx:rnd(-3.4,3.4),vy:rnd(-4.5,0.5),life:1,c,s:rnd(3,7)})}
 function floater(x,y,t,c='#fff'){floats.push({x,y,t,c,life:1})}
 function add(n,x,y,label){combo++;const bonus=combo%8===0?1:0;score+=n+bonus;floater(x,y,(label||('+'+n))+(bonus?' COMBO +1':''),bonus?'#ffd23f':'#fff');burst(x,y,'#ffd23f',12)}
 function hurt(x,y,label){combo=0;lives--;shake=14;floater(x,y,label,'#ff5d5d');burst(x,y,'#ff5d5d',22);if(lives<=0)setTimeout(finish,450)}
 function newRound(){round++;pads=[...MEM].sort(()=>Math.random()-.5);seq=Array.from({length:round+2},()=>Math.floor(Math.random()*9));seqShow=performance.now();seqIdx=0}
 if(game.id==='memory')newRound();
 function finish(){if(done)return;done=true;cancelAnimationFrame(raf);
  const tier=miniTierForScore(game,score),gems=MINI_GEM_TIERS[tier];
  ov.querySelector('.mini-card').innerHTML=`<div class="mini-result"><div class="mini-big">${['😖','🥉','🥈','🥇'][tier]}</div><h2>${game.name}</h2><p>Score <b>${score}</b> · ${['No tier','BRONZE','SILVER','GOLD'][tier]}</p><p class="mini-gems">${gems?`+${gems} 💎`:'No gems — ad retry or tomorrow'}</p><button class="ctl-btn primary" id="miniDone" type="button">CLAIM</button></div>`;
  ov.querySelector('#miniDone').onclick=()=>{ov.classList.remove('open');onFinish&&onFinish({score,tier,gems})}}
 ov.querySelector('#miniQuit').onclick=()=>{score=Math.min(score,game.tiers[0]-1);finish()};
 function ptr(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
 cv.addEventListener('pointermove',e=>handTX=ptr(e).x);
 cv.addEventListener('pointerdown',e=>{const p=ptr(e);handTX=p.x;
  if(game.id==='whack'){
   let hit=false;for(const it of items){const rise=it.rise||0;if(!it.hitAt&&rise>.45&&Math.abs(p.x-it.x)<52&&p.y>it.y-105*rise&&p.y<it.y+18){hit=true;it.hitAt=performance.now();
    if(it.bomb){score=Math.max(0,score-4);hurt(it.x,it.y-60,'💣 -4');burst(it.x,it.y-50,'#ff8c00',34)}else if(it.gold)add(3,it.x,it.y-80,'👑 +3');else add(1,it.x,it.y-80);break}}
   if(!hit)combo=0;
  }else if(game.id==='knife'&&stab<=0){stab=0.0001;
   const fingers=[32,116,188,268,380];const near=Math.min(...fingers.map(f=>Math.abs(knifeX-f)));
   stabHit=near<17;
   if(stabHit){flinch=1;hurt(knifeX,300,'✖ FINGER!')}else add(near>30?2:1,knifeX,220,near>30?'🎯 PERFECT +2':'+1');
  }else if(game.id==='bell'){const ph=bellPhase();const d=Math.abs(ph-goldC);bellSwing=1;
   if(d<.032)add(2,W/2,210,'🔔 GOLD +2');else if(d<.09)add(1,W/2,210);else{combo=0;score=Math.max(0,score-1);floater(W/2,210,'MISS -1','#ff5d5d');shake=6}
   goldFrom=goldC;let ng=rnd(.14,.86);if(Math.abs(ng-goldC)<.25)ng=goldC<.5?rnd(.62,.86):rnd(.14,.38);goldC=ng;goldAnim=0;
  }else if(game.id==='memory'){const showMs=520;const showing=performance.now()-seqShow<seq.length*showMs+350;
   if(!showing){const pad=Math.min(2,Math.max(0,Math.floor(p.x/(W/3))))+3*Math.min(2,Math.max(0,Math.floor((p.y-78)/145)));
    if(pad===seq[seqIdx]){seqIdx++;burst(p.x,p.y,'#7CFC00',10);if(seqIdx>=seq.length){score=round;floater(W/2,120,'ROUND CLEAR!','#ffd23f');setTimeout(newRound,650)}}
    else hurt(p.x,p.y,'✖ WRONG'),lives>0&&setTimeout(newRound,650)}}
 });
 function drawImg(n,x,y,w,h,rot=0,sx=1){const im=A[n];if(!im.complete||!im.naturalWidth)return;ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(sx,1);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore()}
 function bg(now){const im=game.bg&&A[game.bg];
  if(im&&im.complete&&im.naturalWidth){const s=Math.max(W/im.naturalWidth,H/im.naturalHeight);ctx.drawImage(im,(W-im.naturalWidth*s)/2,(H-im.naturalHeight*s)/2,im.naturalWidth*s,im.naturalHeight*s)}
  else{ctx.fillStyle='#3a2410';ctx.fillRect(0,0,W,H)}
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(0,0,0,.18)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.25)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(255,230,150,.8)';for(let i=0;i<14;i++){const x=(i*97+now*.02*(1+i%3))%W,y=(i*61+Math.sin(now/700+i)*14)%H;ctx.fillRect(x,y,3,3)}}
 function bellPhase(){const t=((needle%2)+2)%2;return t<1?t:2-t}
 function frame(now){if(done)return;const dt=Math.min(50,now-(last||now));last=now;
  const left=Math.max(0,dur-(now-t0));
  ov.querySelector('#miniScore').textContent='⭐ '+score;
  ov.querySelector('#miniCombo').textContent=combo>=3?`🔥 x${combo} COMBO`:'';
  ov.querySelector('#miniLives').textContent='❤️'.repeat(Math.max(0,lives))+'🖤'.repeat(3-Math.max(0,lives));
  ov.querySelector('#miniTime').textContent='⏱ '+Math.ceil(left/1000)+'s';
  ov.querySelector('#miniBar').style.width=Math.min(100,score/game.tiers[2]*100)+'%';
  if(left<=0||lives<=0){finish();return}
  ctx.save();if(shake>0){ctx.translate(rnd(-shake,shake),rnd(-shake,shake));shake*=.85;if(shake<.5)shake=0}
  bg(now);const ramp=1+(1-left/dur)*.7;
  if(game.id==='whack'){
   const holes=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)holes.push([75+c*135,205+r*132]);
   if(now>spawnAt){spawnAt=now+rnd(340,620)/diff/ramp;const h=holes[Math.floor(rnd(0,9))];
    if(!items.some(i=>i.x===h[0]&&i.y===h[1]))items.push({x:h[0],y:h[1],bomb:Math.random()<.2,gold:Math.random()<.1,born:now,life:rnd(950,1250)/diff/ramp,rise:0})}
   items=items.filter(i=>now-i.born<i.life+320&&!(i.hitAt&&now-i.hitAt>300));
   // holes first (dirt mound + dark mouth)
   for(const [hx,hy] of holes){ctx.fillStyle='rgba(90,55,20,.9)';ctx.beginPath();ctx.ellipse(hx,hy+8,50,16,0,0,7);ctx.fill();
    ctx.fillStyle='#241203';ctx.beginPath();ctx.ellipse(hx,hy,38,12,0,0,7);ctx.fill();
    ctx.fillStyle='rgba(255,220,150,.35)';ctx.beginPath();ctx.ellipse(hx-14,hy+12,20,5,0,0,7);ctx.fill()}
   for(const it of items){const age=now-it.born;
    // rise 200ms ease-out-back, hold, sink last 240ms; hit = squash+dizzy
    let r; if(it.hitAt){r=1} else if(age<200){const t=age/200;r=1+2.2*Math.pow(t-1,3)+1.2*Math.pow(t-1,2)} else if(age>it.life-240){const t=Math.max(0,(it.life-age)/240);r=t*t} else r=1;
    it.rise=Math.max(0,Math.min(1.12,r));
    const squash=it.hitAt?Math.max(.55,1-(now-it.hitAt)/300*.45):1;
    const wob=it.hitAt?Math.sin(now/28)*.14:Math.sin(now/160+it.x)*.045;
    ctx.save();ctx.beginPath();ctx.rect(it.x-62,0,124,it.y+6);ctx.clip(); // clipped by hole mouth
    drawImg(it.hitAt&&!it.bomb?'mole-dizzy':it.bomb?'mole-bomb':it.gold?'mole-gold':'mole',it.x,it.y+52-96*it.rise*squash,104,104,wob);
    ctx.restore();
    // front lip of hole over sprite base
    ctx.fillStyle='rgba(70,40,14,.95)';ctx.beginPath();ctx.ellipse(it.x,it.y+7,42,11,0,0,Math.PI);ctx.fill();
    if(it.bomb&&it.rise>.7&&!it.hitAt&&Math.random()<.5)parts.push({x:it.x+24,y:it.y-88*it.rise,vx:rnd(-1,1),vy:rnd(-2,-.5),life:.5,c:'#ffb347',s:rnd(2,4)});
    if(it.gold&&it.rise>.7&&Math.random()<.3)parts.push({x:it.x+rnd(-30,30),y:it.y-rnd(40,95),vx:0,vy:-.6,life:.6,c:'#ffd23f',s:3})}
  }else if(game.id==='coin'){
   if(now>spawnAt){spawnAt=now+rnd(300,520)/diff/ramp;
    items.push({x:rnd(35,W-35),y:-40,vy:rnd(2.8,4.4)*diff*ramp,bomb:Math.random()<.18,gem:Math.random()<.1,rot:rnd(0,6)})}
   items=items.filter(i=>!i.dead&&i.y<H+40);
   // hand follows with spring lag + tilt by velocity + catch squash
   const prevX=handX;handX+=(handTX-handX)*Math.min(1,dt/55);handVel=handX-prevX;
   if(catchSquash>0)catchSquash=Math.max(0,catchSquash-dt/260);
   const palmY=H-118,sq=1-Math.sin(catchSquash*Math.PI)*.16;
   for(const it of items){it.y+=it.vy*dt/16;
    const size=it.bomb?50:it.gem?46:44;
    // ground shadow grows as it nears palm height
    ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(it.x,palmY+34,size*.42,size*.13,0,0,7);ctx.fill();
    if(it.bomb)drawImg('skull-bomb',it.x,it.y,size,size*1.15,Math.sin(now/200+it.rot)*.14);
    else if(it.gem)drawImg('gem',it.x,it.y,size,size,Math.sin(now/240+it.rot)*.18);
    else{const spin=Math.cos(now/150+it.rot);drawImg('coin',it.x,it.y,size,size,0,Math.max(.22,Math.abs(spin)))}
    if(it.y>palmY-14&&it.y<palmY+30&&Math.abs(it.x-handX)<52){it.dead=true;catchSquash=1;
     if(it.bomb)hurt(it.x,it.y-20,'💣 BOOM');else add(it.gem?3:1,it.x,it.y-36,it.gem?'💎 +3':'+1')}
    else if(it.y>H-24){it.dead=true;if(!it.bomb){combo=0;burst(it.x,H-18,'#c9a86a',8)}}}
   ctx.save();ctx.translate(handX,H-52+Math.sin(now/320)*3);ctx.rotate(Math.max(-.28,Math.min(.28,handVel*.035)));ctx.scale(2-sq,sq);
   const him=A['catch-hand'];if(him.complete&&him.naturalWidth)ctx.drawImage(him,-52,-118,104,196);ctx.restore();
  }else if(game.id==='memory'){
   const showMs=520,showing=now-seqShow<seq.length*showMs+350;
   const active=showing?seq[Math.floor((now-seqShow)/showMs)]:-1;
   for(let i=0;i<9;i++){const x=72+(i%3)*138,y=150+Math.floor(i/3)*145,on=i===active;
    ctx.fillStyle=on?'rgba(255,210,63,.92)':'rgba(255,248,234,.88)';ctx.strokeStyle=on?'#ff8c00':'#5b3a12';ctx.lineWidth=on?7:4;
    ctx.beginPath();ctx.roundRect(x-62,y-62,124,124,22);ctx.fill();ctx.stroke();
    drawImg(pads[i],x,y,on?108+Math.sin(now/70)*7:92,on?108:92,on?Math.sin(now/80)*.08:0)}
   ctx.fillStyle='#fff';ctx.strokeStyle='#5b3a12';ctx.lineWidth=5;ctx.font='900 30px Nunito,sans-serif';ctx.textAlign='center';
   const label=showing?'👀 WATCH…':`👆 TAP ${seqIdx+1}/${seq.length}`;ctx.strokeText(label,W/2,74);ctx.fillText(label,W/2,74);
  }else if(game.id==='knife'){
   if(flinch>0)flinch=Math.max(0,flinch-dt/420);
   const fx=Math.sin(flinch*Math.PI)*7*(stabHit?-1:1),fr=Math.sin(flinch*Math.PI)*.025;
   drawImg('knife-hand',W/2+fx,H/2+26,452,560,fr);
   if(stab<=0){knifeX+=knifeDir*dt*.16*diff*ramp*(1+score*.015);
    if(knifeX>392){knifeX=392;knifeDir=-1}if(knifeX<28){knifeX=28;knifeDir=1}}
   // stab: plunge fast (0-.4), impact hold (.4-.62), retract (.62-1)
   let plunge=0;if(stab>0){stab+=dt/360;const t=Math.min(1,stab);
    plunge=t<.4?(t/.4)*(t/.4):t<.62?1:1-Math.pow((t-.62)/.38,1.6);
    if(t>=.4&&t<.62&&Math.random()<.8)parts.push({x:knifeX+rnd(-8,8),y:308,vx:rnd(-2.4,2.4),vy:rnd(-3,-.6),life:.55,c:stabHit?'#ff8a7a':'#d9a05b',s:rnd(2,5)});
    if(stab>=1){stab=0;stabHit=false}}
   const ky=55+plunge*162;
   ctx.fillStyle=`rgba(0,0,0,${.14+plunge*.3})`;ctx.beginPath();ctx.ellipse(knifeX,318,16+plunge*22,6+plunge*7,0,0,7);ctx.fill();
   if(plunge>.92){ctx.strokeStyle=stabHit?'rgba(255,90,70,.85)':'rgba(255,210,63,.9)';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(knifeX,312,26,10,0,0,7);ctx.stroke()}
   drawImg('knife',knifeX,ky,42,190,Math.sin(now/140)*.02*(1-plunge));
   ctx.fillStyle='#fff';ctx.strokeStyle='#3a1c00';ctx.lineWidth=5;ctx.font='900 24px Nunito';ctx.textAlign='center';
   ctx.strokeText('TAP TO STAB IN THE GAPS!',W/2,H-16);ctx.fillText('TAP TO STAB IN THE GAPS!',W/2,H-16);
  }else if(game.id==='bell'){
   needle+=dt/1900*diff*ramp;const ph=bellPhase();
   if(goldAnim<1)goldAnim=Math.min(1,goldAnim+dt/380);
   const ge=1-Math.pow(1-goldAnim,3),gc=goldFrom+(goldC-goldFrom)*ge;
   const arc=a=>Math.PI*(1.12+.76*a);
   ctx.lineWidth=40;ctx.strokeStyle='rgba(255,248,234,.85)';ctx.beginPath();ctx.arc(W/2,330,152,arc(0),arc(1));ctx.stroke();
   ctx.strokeStyle='rgba(192,192,205,.95)';ctx.beginPath();ctx.arc(W/2,330,152,arc(Math.max(0,gc-.09)),arc(Math.min(1,gc+.09)));ctx.stroke();
   ctx.strokeStyle='#8a5a00';ctx.lineWidth=48;ctx.beginPath();ctx.arc(W/2,330,152,arc(Math.max(0,gc-.04)),arc(Math.min(1,gc+.04)));ctx.stroke();ctx.strokeStyle='#ffd23f';ctx.lineWidth=40;ctx.beginPath();ctx.arc(W/2,330,152,arc(Math.max(0,gc-.032)),arc(Math.min(1,gc+.032)));ctx.stroke();
   ctx.strokeStyle='#ff8c00';ctx.lineWidth=8;ctx.beginPath();ctx.arc(W/2,330,152,arc(Math.max(0,gc-.008)),arc(Math.min(1,gc+.008)));ctx.stroke();
   const ang=arc(ph),nx=W/2+Math.cos(ang)*152,ny=330+Math.sin(ang)*152;
   ctx.strokeStyle='#d63c30';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(W/2,330);ctx.lineTo(nx,ny);ctx.stroke();
   ctx.fillStyle='#d63c30';ctx.beginPath();ctx.arc(nx,ny,11,0,7);ctx.fill();
   if(bellSwing>0)bellSwing=Math.max(0,bellSwing-dt/600);
   drawImg('bell',W/2,330,190,190,Math.sin(now/70)*.22*bellSwing);
   ctx.fillStyle='#fff';ctx.strokeStyle='#5b3a12';ctx.lineWidth=5;ctx.font='900 26px Nunito';ctx.textAlign='center';
   ctx.strokeText('TAP IN THE GOLD!',W/2,H-28);ctx.fillText('TAP IN THE GOLD!',W/2,H-28);
  }
  // particles + floaters
  parts=parts.filter(p=>p.life>0);for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.vy+=.18;p.life-=.03;ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.s,0,7);ctx.fill()}ctx.globalAlpha=1;
  floats=floats.filter(f=>f.life>0);ctx.font='900 27px Nunito';ctx.textAlign='center';
  for(const f of floats){f.y-=1.1;f.life-=.022;ctx.globalAlpha=Math.max(0,f.life);ctx.strokeStyle='#3a1c00';ctx.lineWidth=5;ctx.strokeText(f.t,f.x,f.y);ctx.fillStyle=f.c;ctx.fillText(f.t,f.x,f.y)}ctx.globalAlpha=1;
  ctx.restore();raf=requestAnimationFrame(frame)}
 if(typeof location!=='undefined'&&/^(localhost|127\.)/.test(location.hostname))window.__miniState=()=>({score,lives,combo,items:items.map(i=>({x:i.x,y:i.y,bomb:!!i.bomb,gold:!!i.gold,gem:!!i.gem,dead:!!i.dead,rise:i.rise||0})),seq:[...seq],seqIdx,round,showing:game.id==='memory'&&performance.now()-seqShow<seq.length*520+350,knifeX,needle:bellPhase(),goldC,handX,done});
 raf=requestAnimationFrame(frame);return{finish};
}
