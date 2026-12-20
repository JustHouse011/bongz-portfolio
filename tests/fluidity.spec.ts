import {test,expect} from '@playwright/test';
test('cooperative path preparation preserves every point and group pivot',async({page})=>{
 await page.goto('/expertise');await expect(page.locator('.expertise-page')).toHaveAttribute('data-expertise-engine','webgl');
 const result=await page.evaluate(async()=>{const url='/src/components/expertise/ExpertisePaths.ts';const m=await import(/* @vite-ignore */ url);let frames=0,active=true;function frame(){if(active){frames++;requestAnimationFrame(frame)}}requestAnimationFrame(frame);const source=m.expertisePaths(),sync=source.map((p:unknown)=>m.samplePaths(p,48)),asyncPaths=[];for(const paths of source)asyncPaths.push(await m.samplePathsCooperatively(paths,48));active=false;return{equal:JSON.stringify(sync)===JSON.stringify(asyncPaths),frames}});expect(result.equal).toBe(true);expect(result.frames).toBeGreaterThan(0);
});
test('repeated navigation reaches a prepared scene and releases locks',async({page})=>{
 test.setTimeout(90000);await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.goto('/');
 for(const [name,path,selector,attribute]of [['About Me','/about','.about-page','data-about-engine'],['Expertise','/expertise','.expertise-page','data-expertise-engine'],['Home','/','.home-exhibition','data-home-engine'],['About Me','/about','.about-page','data-about-engine'],['Home','/','.home-exhibition','data-home-engine']]){
  await page.getByRole('button',{name:'Menu',exact:true}).click();await page.getByRole('link',{name,exact:true}).click();await expect(page).toHaveURL(new RegExp(path==='/'?'/$':`${path}$`));await expect(page.locator('html')).toHaveAttribute('data-creative-engine','idle',{timeout:20000});await expect(page.locator(selector)).toHaveAttribute(attribute,/webgl|fallback/);await expect(page.locator('.creative-engine-transition')).not.toBeVisible();
 }
 const before=await page.evaluate(()=>scrollY);await page.mouse.wheel(0,250);await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(before+20);
});
test('a missing destination asset settles to a usable fallback',async({page})=>{
 await page.route('**/images/about/bongz-line-portrait.svg',route=>route.abort());await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.goto('/');await page.getByRole('button',{name:'Menu',exact:true}).click();await page.getByRole('link',{name:'About Me',exact:true}).click();await expect(page.locator('.about-page')).toHaveAttribute('data-about-engine','fallback');await expect(page.locator('html')).toHaveAttribute('data-creative-engine','idle',{timeout:20000});await expect(page.locator('.creative-engine-transition')).not.toBeVisible();
});
