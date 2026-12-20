import {test,expect} from '@playwright/test';
import sharp from 'sharp';
test('intermediate stroke reveals stay inside their illustration bounds on desktop and mobile',async({page})=>{
 test.setTimeout(90000);await page.goto('/expertise');await expect(page.locator('.expertise-page')).toHaveAttribute('data-expertise-engine','webgl',{timeout:15000});
 await page.addStyleTag({content:'.expertise-copy,.header,.expertise-illustration figcaption,.scroll-indicator-position,.expertise-grid,.custom-cursor,.expertise-editor-annotations,.expertise-annotations{visibility:hidden!important}'});
 for(const [width,height] of [[1440,1000],[502,568]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(500);
  const anchors=await page.locator('[data-expertise-section]').evaluateAll(els=>els.map(el=>{const b=el.getBoundingClientRect();return b.top+scrollY+b.height/2-innerHeight/2}));
  for(const index of [0,1,2,3,4,5]){
   await page.evaluate(top=>window.scrollTo(0,Math.max(0,top)),(anchors[index]+anchors[index+1])*.5);await page.waitForTimeout(500);
   const box=await page.locator('.expertise-page').evaluate(el=>{const s=getComputedStyle(el),size=parseFloat(s.getPropertyValue('--art-size'));return{left:parseFloat(s.getPropertyValue('--art-left'))-25,top:parseFloat(s.getPropertyValue('--art-top'))-25,size:size+50}});
   const capture=await page.screenshot(),{data,info}=await sharp(capture).raw().toBuffer({resolveWithObject:true});let outside=0;
   for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){if(x>=box.left&&x<=box.left+box.size&&y>=box.top&&y<=box.top+box.size)continue;const i=(y*info.width+x)*info.channels;if(data[i]>65&&data[i+1]>45)outside++}
   expect(outside,`${width}px transition ${index} emitted exterior pixels`).toBeLessThan(24);
  }
 }
});
