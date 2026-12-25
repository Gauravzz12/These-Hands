import puppeteer from 'puppeteer-core';import fs from 'node:fs';import {spawn} from 'node:child_process';
const OUT='/home/hatch/workspace/your_files/daily-minigames/recordings';
fs.mkdirSync(OUT,{recursive:true});
const b=await puppeteer.launch({executablePath:'/home/hatch/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome',args:['--no-sandbox']});
const p=await b.newPage();await p.setViewport({width:412,height:915});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:4173/',{waitUntil:'networkidle2',timeout:60000});
await new Promise(r=>setTimeout(r,2500));

// In-page human-ish bot: reaction delays + occasional errors, simulated pointer taps
const BOT=(id)=>{
 const cv=document.getElementById('miniCanvas');let lastAct=0,memWait=0;
 const tap=(x,y)=>{const r=cv.getBoundingClientRect();
  cv.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.left+x*r.width/420,clientY:r.top+y*r.height/560,bubbles:true}))};
 const move=(x)=>{const r=cv.getBoundingClientRect();
  cv.dispatchEvent(new PointerEvent('pointermove',{clientX:r.left+x*r.width/420,clientY:r.top+500*r.height/560,bubbles:true}))};
 window.__botStop=false;
 const iv=setInterval(()=>{
  if(window.__botStop||!window.__miniState){clearInterval(iv);return}
  const s=window.__miniState();if(s.done){clearInterval(iv);return}
  const now=performance.now();
  if(id==='whack'){
   if(now-lastAct<300)return;
   const t=s.items.filter(i=>!i.dead&&!i.bomb&&i.y>40&&i.y<540).sort((a,b2)=>(b2.gold-a.gold))[0];
   if(t&&Math.random()>.12){tap(t.x+(Math.random()*24-12),t.y-55+(Math.random()*24-12));lastAct=now}
  }else if(id==='coin'){
   const coins=s.items.filter(i=>!i.dead&&!i.bomb).sort((a,b2)=>b2.y-a.y);
   const skull=s.items.find(i=>!i.dead&&i.bomb&&i.y>380&&Math.abs(i.x-s.handX)<70);
   let target=coins[0]?coins[0].x:210;
   if(skull)target=skull.x<210?skull.x+150:skull.x-150;
   const dx=Math.max(-22,Math.min(22,target-s.handX));move(s.handX+dx);
  }else if(id==='memory'){
   if(s.showing||now<memWait)return;
   const pad=s.seq[s.seqIdx];if(pad==null)return;
   tap(72+(pad%3)*138,150+Math.floor(pad/3)*145);memWait=now+480;
  }else if(id==='knife'){
   if(now-lastAct<950)return;
   const gaps=[74,152,228,324];
   if(gaps.some(g=>Math.abs(s.knifeX-g)<7)){tap(s.knifeX,300);lastAct=now}
  }else if(id==='bell'){
   if(now-lastAct<700)return;
   if(Math.abs(s.needle-(s.goldC??.5))<.012){tap(210,330);lastAct=now}
  }
 },16);
};

for(const id of (process.argv[2]?process.argv[2].split(','):['whack','coin','memory','knife','bell'])){
 const secs=await p.evaluate((id)=>{const g=window.__th.MINI_GAMES.find(x=>x.id===id);
  window.__miniResult=null;
  window.__th.startMiniGame({game:g,level:20,onFinish:r=>window.__miniResult=r});
  return g.secs},id);
 await new Promise(r=>setTimeout(r,600));
 await p.evaluate(BOT,id);
 // CDP screencast -> ffmpeg
 const client=await p.createCDPSession();
 const ff=spawn('ffmpeg',['-y','-f','image2pipe','-framerate','15','-i','-','-vf','scale=360:-2','-c:v','libx264','-pix_fmt','yuv420p','-crf','27','-preset','veryfast',`${OUT}/${id}-full.mp4`],{stdio:['pipe','ignore','ignore']});
 let frames=0;
 client.on('Page.screencastFrame',async({data,sessionId})=>{frames++;ff.stdin.write(Buffer.from(data,'base64'));
  try{await client.send('Page.screencastFrameAck',{sessionId})}catch{}});
 await client.send('Page.startScreencast',{format:'jpeg',quality:72,everyNthFrame:4});
 // wait for game finish (result screen) or timeout
 const t0=Date.now();let state=null;
 while(Date.now()-t0<(secs+8)*1000){
  await new Promise(r=>setTimeout(r,1000));
  state=await p.evaluate(()=>window.__miniState?window.__miniState():null);
  if(state&&state.done)break;
 }
 await new Promise(r=>setTimeout(r,1200)); // result screen in recording
 await client.send('Page.stopScreencast').catch(()=>{});
 ff.stdin.end();await new Promise(r=>ff.on('close',r));
 await p.evaluate(()=>{window.__botStop=true;document.getElementById('miniDone')?.click()});
 console.log(id,'frames',frames,'botScore',state&&state.score,'lives',state&&state.lives);
}
console.log('pageerrors',errs);
await b.close();
