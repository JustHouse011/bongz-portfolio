import {test,expect,type Page} from '@playwright/test';
async function stage(page:Page,index:number){await page.locator('[data-expertise-section]').nth(index).evaluate(el=>window.scrollTo(0,el.getBoundingClientRect().top+scrollY+el.clientHeight/2-innerHeight/2));await page.waitForTimeout(650)}
async function point(page:Page,x:number,y:number){return page.locator('.expertise-page').evaluate((el,{x,y})=>{const s=getComputedStyle(el),size=parseFloat(s.getPropertyValue('--art-size'));return{x:parseFloat(s.getPropertyValue('--art-left'))+size*x/600,y:parseFloat(s.getPropertyValue('--art-top'))+size*y/600}},{x,y})}
test('semantic architecture dependencies, live editor tabs and wave impulses respond locally',async({page})=>{
 test.setTimeout(45000);await page.setViewportSize({width:1440,height:1000});await page.goto('/expertise');await expect(page.locator('.expertise-page')).toHaveAttribute('data-expertise-engine','webgl',{timeout:15000});
 await stage(page,3);const tab=await point(page,335,122);await page.mouse.move(tab.x,tab.y);await expect(page.locator('.expertise-page')).toHaveAttribute('data-code-tab','1');await expect(page.locator('[data-editor-index="1"]')).toBeVisible();
 await stage(page,4);const gateway=await point(page,300,243);await page.mouse.move(gateway.x,gateway.y);
 await expect.poll(()=>page.locator('.expertise-canvas canvas').evaluate(el=>(el as HTMLCanvasElement&{__expertiseMetrics:{nodeId:number}}).__expertiseMetrics?.nodeId)).toBe(2);
 await page.screenshot({path:'expertise51-dependency-hover.png'});
 await stage(page,5);const wave=await point(page,320,280);await page.mouse.click(wave.x,wave.y);
 await expect.poll(()=>page.locator('.expertise-canvas canvas').evaluate(el=>(el as HTMLCanvasElement&{__expertiseMetrics:{impulseAt:number}}).__expertiseMetrics.impulseAt)).toBeGreaterThan(0);
 await page.screenshot({path:'expertise51-wave-interaction.png'});
});
