import {chromium} from '@playwright/test';
import {writeFileSync} from 'node:fs';
// Request the native Windows ANGLE backend, then report what was actually provided.
const browser=await chromium.launch({args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']});
const page=await browser.newPage({viewport:{width:1440,height:900}});
await page.goto('http://127.0.0.1:5173/work/enl-qalo-crm',{waitUntil:'networkidle'});
await page.waitForFunction(()=>document.querySelector('.duality-polish')?.dataset.rendering!=='loading');
const result=await page.evaluate(()=>{
 const canvas=document.querySelector('.duality-webgl canvas'),raw=document.querySelector('.duality-webgl')?.getAttribute('data-metrics');
 const metrics=raw?JSON.parse(raw):null;
 const probe=document.createElement('canvas'),gl=probe.getContext('webgl2'),info=gl?.getExtension('WEBGL_debug_renderer_info');
 const renderer=info?String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)):'unavailable';
 gl?.getExtension('WEBGL_lose_context')?.loseContext();
 return{renderer,actualStage:metrics,stageCanvas:!!canvas,hardwareAvailable:renderer!=='unavailable'&&!/SwiftShader|llvmpipe|Software|WARP|Basic Render/i.test(renderer)};
});
if(result.hardwareAvailable&&result.stageCanvas){
 result.scrollSteps=await page.evaluate(async()=>{const values=[],runway=document.querySelector('.duality-runway');for(let i=0;i<30;i++){const t=performance.now();scrollTo(0,(runway.offsetHeight-innerHeight)*i/29);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));values.push(performance.now()-t)}return values});
}
result.limitation=result.hardwareAvailable?'Browser-reported hardware backend only; no physical-device or GPU-memory instrumentation. Scroll steps are not FPS.':'Native GPU backend unavailable; physical GPU performance remains unverified.';
await browser.close();writeFileSync('docs/phase140/gpu.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
