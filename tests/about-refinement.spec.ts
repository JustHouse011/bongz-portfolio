import {test,expect,type Page} from '@playwright/test';
import sharp from 'sharp';
async function ready(page:Page){await page.setViewportSize({width:1440,height:1000});await page.goto('/about');await expect(page.locator('.about-page')).toHaveAttribute('data-about-engine','webgl',{timeout:20000});await page.waitForTimeout(1600)}
test('portrait is the active texture, responds visibly around the suit and protects the face',async({page})=>{
 await ready(page);const picture=page.locator('.about-portrait picture');await expect(picture).toHaveCSS('opacity','0');await page.addStyleTag({content:'.custom-cursor{display:none!important}'});
 const rect=await page.locator('.about-animation-engine canvas').evaluate(c=>{const r=(c as HTMLCanvasElement&{__aboutPortrait:{uImageRect:{value:{x:number;y:number;z:number;w:number}}}}).__aboutPortrait.uImageRect.value;return{x:r.x,y:r.y,width:r.z,height:r.w}});
 const canvas=page.locator('.about-animation-engine canvas'),resolution=()=>canvas.evaluate(c=>(c as HTMLCanvasElement).width);
 const capture=async()=>{const before=await resolution(),image=await page.screenshot(),after=await resolution();return{before,after,body:await sharp(image).extract({left:Math.round(rect.x+rect.width*.3),top:Math.round(rect.y+rect.height*.40),width:Math.round(rect.width*.5),height:Math.round(rect.height*.25)}).raw().toBuffer(),face:await sharp(image).extract({left:Math.round(rect.x+rect.width*.42),top:Math.round(rect.y+rect.height*.21),width:Math.round(rect.width*.10),height:Math.round(rect.height*.08)}).raw().toBuffer()}};
 let a=await capture(),b=a;
 // Compare pointer deformation at the same framebuffer resolution. An adaptive
 // quality change resamples the original photograph and is a separate concern.
 for(let attempt=0;attempt<4;attempt++){await page.mouse.move(rect.x+rect.width*.65,rect.y+rect.height*.52);await page.waitForTimeout(300);b=await capture();if(a.before===a.after&&a.after===b.before&&b.before===b.after)break;await page.locator('.about-page').dispatchEvent('pointerleave');await page.waitForTimeout(800);a=await capture()}
 expect([a.before,a.after,b.before,b.after].every(v=>v===a.before)).toBe(true);let body=0,face=0;for(let i=0;i<a.body.length;i+=3)if(Math.abs(a.body[i]-b.body[i])>14)body++;for(let i=0;i<a.face.length;i+=3)if(Math.abs(a.face[i]-b.face[i])>10)face++;expect(body).toBeGreaterThan(450);expect(face).toBeLessThan(25);
 await page.locator('.about-page').dispatchEvent('pointerleave');await page.waitForTimeout(800);await page.evaluate(()=>scrollTo(0,380));await page.waitForTimeout(500);expect(await page.locator('.about-animation-engine canvas').evaluate(c=>(c as HTMLCanvasElement&{__aboutMetrics:{portraitExit:number}}).__aboutMetrics.portraitExit)).toBeGreaterThan(.4);
});
test('the graphite tip follows deterministic glyph contours and reverses between lines',async({page})=>{
 await ready(page);const values=[];
 for(const progress of [.10,.34,.60,.86,1,.86,.60,.34,.10]){
  await page.locator('.about-animation-engine canvas').evaluate((c,progress)=>{const state=(c as HTMLCanvasElement&{__aboutLayout:{pencil:{y:number;height:number}}}).__aboutLayout;scrollTo(0,state.pencil.y-innerHeight*.65+progress*(state.pencil.height+innerHeight*.12))},progress);await page.waitForTimeout(250);
  const pose=await page.locator('.about-animation-engine canvas').evaluate(c=>{const e=c as HTMLCanvasElement&{__aboutMetrics:{writingProgress:number;writingPose:{x:number;y:number;ink:boolean;line:number}}};return{progress:e.__aboutMetrics.writingProgress,...e.__aboutMetrics.writingPose}});expect(pose.progress).toBeCloseTo(progress,2);expect(Number.isFinite(pose.x)&&Number.isFinite(pose.y)).toBe(true);values.push(pose);
 }
 for(let i=0;i<4;i++){expect(values[i].x).toBeCloseTo(values[8-i].x,2);expect(values[i].y).toBeCloseTo(values[8-i].y,2)}expect(values[4].line).toBe(13);
});
test('pencil and approved line portrait retain recognisable vector fallbacks without WebGL',async({page})=>{
 await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type:string,...args:unknown[]){if(type.includes('webgl'))return null;return Reflect.apply(original,this,[type,...args])} as typeof original});await page.goto('/about');await expect(page.locator('.about-page')).toHaveAttribute('data-about-engine','fallback');await expect(page.locator('.about-pencil-fallback')).toBeVisible();await expect(page.locator('.about-pencil-source')).toContainText('interface CreativeMind');await expect(page.locator('.about-nerd-fallback')).toHaveAttribute('src','/images/about/bongz-line-portrait.svg');
});
