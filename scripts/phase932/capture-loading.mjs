// Phase 9.3.2 portrait-loading evidence. Records the first seconds of each loading scenario frame by frame
// (Chromium screencast, every frame, timestamped), logs the layer state of the page beside the frames, and
// measures per-frame brightness against the settled frame. Usage: node capture-loading.mjs <label> (before|after)
import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import sharp from 'sharp';
const label=process.argv[2]||'before',base=process.argv[3]||'http://127.0.0.1:4173',out=`artifacts/phase932/loading/${label}`;
const gpuArgs=['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11','--enable-gpu-rasterization'];
const report={label,scenarios:{}};
await mkdir(out,{recursive:true});
const layerProbe=()=>{const q=s=>document.querySelector(s),cs=e=>e?getComputedStyle(e):null,home=q('.home-exhibition'),about=q('.about-page'),intro=q('.intro'),heroImg=q('.hero-picture img, .fullscreen-hero img'),shade=q('.hero-shade'),canvas=q('.home-animation-engine canvas'),eng=q('.home-animation-engine'),native=q('.home-native-image'),aboutPic=q('.about-portrait img'),aboutCanvas=q('.about-animation-engine canvas');
 return{t:performance.now(),path:location.pathname,homeEngine:home?.dataset.homeEngine,homePrepared:home?.dataset.homePrepared,atmosphere:eng?getComputedStyle(eng).getPropertyValue('--home-atmosphere'):null,intro:!!intro,introOpacity:intro?cs(intro).opacity:null,heroImg:heroImg?{complete:heroImg.complete,natural:heroImg.naturalWidth,opacity:cs(heroImg).opacity,visibility:cs(heroImg).visibility,display:cs(heroImg).display,src:(heroImg.currentSrc||'').split('/').pop()}:null,shadeOpacity:shade?cs(shade).opacity:null,canvas:canvas?{visibility:cs(canvas).visibility,opacity:cs(canvas).opacity,w:canvas.width}:null,native:native?{display:cs(native).display,opacity:cs(native).opacity}:null,aboutEngine:about?.dataset.aboutEngine,aboutPic:aboutPic?{complete:aboutPic.complete,opacity:cs(aboutPic).opacity}:null,aboutCanvas:aboutCanvas?{opacity:cs(aboutCanvas).opacity,visibility:cs(aboutCanvas).visibility}:null,body:cs(document.body).backgroundColor,html:cs(document.documentElement).backgroundColor}};
async function record(id,{viewport={width:1440,height:900},dpr=1,mobile=false,reducedMotion='no-preference',seen=true,noWebGL=false,slow=false,prepare,go,duration=6500}){
 const browser=await chromium.launch({args:gpuArgs});const dir=`${out}/${id}`;await mkdir(dir,{recursive:true});
 const r=report.scenarios[id]={frames:[],layers:[],errors:[]};
 try{
  const context=await browser.newContext({viewport,deviceScaleFactor:dpr,isMobile:mobile,hasTouch:mobile,reducedMotion});
  if(seen)await context.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
  if(noWebGL)await context.addInitScript(()=>{const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return String(t).includes('webgl')?null:Reflect.apply(o,this,[t,...a])}});
  await context.addInitScript(()=>{window.__gaps=[];let last=0;const gap=t=>{if(last&&t-last>50)window.__gaps.push({t:+last.toFixed(1),ms:+(t-last).toFixed(1)});last=t;if(t<9000)requestAnimationFrame(gap)};requestAnimationFrame(gap)});
  await context.addInitScript(()=>{window.__layers=[];const probe=()=>{try{window.__layers.push(window.__layerProbe?.())}catch{/* not ready */}};const tick=()=>{probe();if(performance.now()<9000)requestAnimationFrame(tick)};requestAnimationFrame(tick)});
  await context.addInitScript(`window.__layerProbe=${layerProbe.toString()}`);
  const page=await context.newPage();page.on('pageerror',e=>r.errors.push(e.message));
  const cdp=await context.newCDPSession(page);
  if(slow){await cdp.send('Network.enable');await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6*1024*1024/8,uploadThroughput:750*1024/8})}
  if(prepare)await prepare(page,cdp);
  let first=null,count=0;const pending=[];
  cdp.on('Page.screencastFrame',async f=>{cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{});const t=f.metadata.timestamp*1000;first??=t;const n=count++;const file=`${dir}/f${String(n).padStart(4,'0')}.jpg`;const buf=Buffer.from(f.data,'base64');pending.push(writeFile(file,buf).then(async()=>{const {data,info}=await sharp(buf).resize(96,54,{fit:'fill'}).greyscale().raw().toBuffer({resolveWithObject:true});let sum=0,bg=0,bgN=0;for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){const v=data[y*info.width+x];sum+=v;if(x<info.width*.3||x>info.width*.7){bg+=v;bgN++}}r.frames.push({n,ms:+(t-first).toFixed(1),mean:+(sum/data.length).toFixed(2),background:+(bg/bgN).toFixed(2),grid:Array.from(data)})}))});
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:72,everyNthFrame:1});
  const t0=Date.now();await go(page);r.navigationMs=Date.now()-t0;
  await page.waitForTimeout(duration);
  await cdp.send('Page.stopScreencast');await Promise.all(pending);
  r.layers=(await page.evaluate(()=>window.__layers).catch(()=>[])).filter(Boolean).map((l,i,a)=>i&&JSON.stringify({...l,t:0})===JSON.stringify({...a[i-1],t:0})?null:l).filter(Boolean);
  r.frames.sort((a,b)=>a.n-b.n);
  // Main-thread long frames (texture upload freezes resolved in Phase 9.0.2 would appear here).
  r.frameGaps=await page.evaluate(()=>window.__gaps).catch(()=>[]);r.longestFrame=Math.max(0,...r.frameGaps.map(g=>g.ms));r.framesOver100=r.frameGaps.filter(g=>g.ms>100).length;
  // About Me: the photograph's backdrop corners (outside the subject). Settled, these are open page colour (~236 grey).
  r.portraitBox=await page.evaluate(()=>{const f=document.querySelector('.about-portrait'),i=f?.querySelector('img');if(!f||!i?.naturalWidth)return null;const b=f.getBoundingClientRect(),s=Math.min(b.width/i.naturalWidth,b.height/i.naturalHeight),w=i.naturalWidth*s,h=i.naturalHeight*s;return{x:(b.x+(b.width-w)/2)/innerWidth,y:(b.bottom-h)/innerHeight,w:w/innerWidth,h:h/innerHeight}}).catch(()=>null);
  if(r.portraitBox){const {x,y,w,h}=r.portraitBox,cells=[];for(let gy=0;gy<54;gy++)for(let gx=0;gx<96;gx++){const u=((gx+.5)/96-x)/w,v=((gy+.5)/54-y)/h;if(v>=0&&v<.12&&((u>=0&&u<.18)||(u>.82&&u<=1)))cells.push(gy*96+gx)}
   for(const f of r.frames)f.corner=cells.length&&f.mean>40?+(cells.reduce((s,i)=>s+f.grid[i],0)/cells.length).toFixed(2):null;
   r.cornerCells=cells.length;r.backdropCornerFrames=r.frames.filter(f=>f.corner!==null&&f.corner<222).map(f=>({n:f.n,ms:f.ms,corner:f.corner}))}
  const settled=r.frames.slice(-5),settledMean=settled.reduce((s,f)=>s+f.background,0)/Math.max(1,settled.length);
  r.settledBackground=+settledMean.toFixed(2);
  // Light pages (About): cells that are open page colour once settled, inside the portrait column. A darker value there is a visible photographic backdrop.
  const last=r.frames.at(-1)?.grid??[],cells=last.map((v,i)=>({v,i})).filter(({v,i})=>v>200&&i%96>=48&&i%96<92).map(({i})=>i);
  for(const f of r.frames){f.backdrop=cells.length&&f.mean>40?+(cells.reduce((s,i)=>s+(last[i]-f.grid[i]),0)/cells.length).toFixed(2):0}
  r.backdropFrames=r.frames.filter(f=>f.backdrop>8).map(f=>({n:f.n,ms:f.ms,backdrop:f.backdrop}));
  r.abruptChanges=r.frames.slice(1).map((f,i)=>({n:f.n,ms:f.ms,jump:+Math.abs(f.backdrop-r.frames[i].backdrop).toFixed(2)})).filter(j=>j.jump>6);
  for(const f of r.frames)delete f.grid;
  r.brighterThanSettled=r.frames.filter(f=>f.background>settledMean+6&&f.mean>3).map(f=>({n:f.n,ms:f.ms,background:f.background}));
  await context.close();
 }catch(e){r.errors.push(e.message)}finally{await browser.close()}
}
const toHome=page=>page.goto(base+'/');
await record('first-visit-empty-cache',{seen:false,go:toHome,duration:9000});
await record('normal-refresh',{prepare:async page=>{await page.goto(base+'/');await page.waitForTimeout(3000)},go:page=>page.reload()});
await record('hard-refresh',{prepare:async(page,cdp)=>{await page.goto(base+'/');await page.waitForTimeout(3000);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})},go:page=>page.reload()});
await record('return-to-home',{prepare:async page=>{await page.goto(base+'/about');await page.waitForTimeout(3500)},go:async page=>{await page.getByRole('button',{name:'Menu',exact:true}).click();await page.waitForTimeout(1200);await page.getByRole('link',{name:'Home',exact:true}).click()},duration:7500});
await record('navigate-to-about',{prepare:async page=>{await page.goto(base+'/');await page.waitForTimeout(3500)},go:async page=>{await page.getByRole('button',{name:'Menu',exact:true}).click();await page.waitForTimeout(1200);await page.getByRole('link',{name:'About Me',exact:true}).click()},duration:7500});
await record('about-direct-load',{go:page=>page.goto(base+'/about')});
await record('slow-network-first-visit',{seen:false,slow:true,go:toHome,duration:14000});
await record('mobile',{viewport:{width:390,height:844},dpr:2,mobile:true,go:toHome});
await record('reduced-motion',{reducedMotion:'reduce',go:toHome});
await record('webgl-fallback',{noWebGL:true,go:toHome});
const toAbout=page=>page.goto(base+'/about');
await record('about-refresh',{prepare:async page=>{await page.goto(base+'/about');await page.waitForTimeout(3500)},go:page=>page.reload()});
await record('about-slow-network',{slow:true,go:toAbout,duration:14000});
await record('about-mobile',{viewport:{width:390,height:844},dpr:2,mobile:true,go:toAbout});
await record('about-reduced-motion',{reducedMotion:'reduce',go:toAbout});
await record('about-webgl-fallback',{noWebGL:true,go:toAbout});
await writeFile(`${out}/report.json`,JSON.stringify(report,null,1));
console.log(JSON.stringify(Object.fromEntries(Object.entries(report.scenarios).map(([k,v])=>[k,{frames:v.frames.length,settled:v.settledBackground,brighter:v.brighterThanSettled.length,backdrop:v.backdropFrames.length,firstBackdrop:v.backdropFrames[0],abrupt:v.abruptChanges,longestFrame:v.longestFrame,framesOver100:v.framesOver100,backdropCorner:v.backdropCornerFrames?.length,firstBackdropCorner:v.backdropCornerFrames?.[0],firstBrighter:v.brighterThanSettled[0],errors:v.errors}])),null,1));
