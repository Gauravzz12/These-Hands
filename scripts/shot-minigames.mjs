import puppeteer from 'puppeteer-core';import fs from 'node:fs';
fs.mkdirSync('/home/hatch/workspace/your_files/daily-minigames',{recursive:true});
const b=await puppeteer.launch({executablePath:'/home/hatch/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome',args:['--no-sandbox']});
const p=await b.newPage();await p.setViewport({width:412,height:915});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:4173/',{waitUntil:'networkidle2',timeout:60000});
await new Promise(r=>setTimeout(r,3000));
console.log('th',await p.evaluate(()=>!!window.__th?.startMiniGame));
for(const id of ['whack','coin','memory','knife','bell']){
 await p.evaluate((id)=>{const g=window.__th.MINI_GAMES.find(x=>x.id===id);window.__th.startMiniGame({game:g,level:20,onFinish:()=>{}})},id);
 await new Promise(r=>setTimeout(r,1800));
 await p.screenshot({path:`/home/hatch/workspace/your_files/daily-minigames/${id}.png`});
}
console.log('pageerrors',errs);await b.close();
