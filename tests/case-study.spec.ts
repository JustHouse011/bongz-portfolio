import {test,expect,type Page} from '@playwright/test';
const path='/work/enl-mutual-bank';
const ready=(page:Page)=>expect(page.locator('.case-study-page')).toHaveAttribute('data-case-engine',/webgl|fallback/,{timeout:20000});
// Hardware rendering where the computer has it; the scene falls back to stills elsewhere.
test.use({launchOptions:{args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']}});
test.beforeEach(async({page})=>{await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'))});

test('the homepage card opens the case study through the shared transition, and Back returns to the homepage',async({page})=>{
 test.setTimeout(90000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 await page.getByRole('link',{name:'Explore featured projects'}).click();
 await expect.poll(()=>page.evaluate(()=>Math.round(scrollY)),{timeout:9000}).toBe(900);
 await page.locator('#project-enl-mutual-bank').getByRole('link',{name:'VIEW CASE STUDY'}).click();
 await expect(page.locator('html')).toHaveAttribute('data-creative-engine','active');
 await expect(page).toHaveURL(path,{timeout:15000});await expect(page.locator('html')).toHaveAttribute('data-creative-engine','idle',{timeout:20000});
 await ready(page);await expect(page.getByRole('heading',{level:1,name:'eNL MUTUAL BANK.'})).toBeFocused();expect(await page.evaluate(()=>scrollY)).toBe(0);
 await expect(page).toHaveTitle('eNL Mutual Bank case study — Bongani Nombamba');
 await page.goBack();await expect(page.locator('html')).toHaveAttribute('data-creative-engine','idle',{timeout:20000});
 // Back restores the homepage at its top on every route (existing shared behaviour, also from /expertise).
 await expect(page).toHaveURL('/');await expect(page.locator('#project-enl-mutual-bank')).toBeAttached();expect(errors).toEqual([]);
});
test('the fifteen chapters read in order, and the menu reaches each one',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto(path);await ready(page);await expect(page.getByRole('group',{name:'Local review view'})).toHaveCount(0);
 await expect(page.locator('.case-section')).toHaveCount(15);await expect(page.locator('.case-chapter')).toHaveText(['01. Introduction','02. Context and challenge','03. Design priorities','04. Product strategy','05. Approach','06. Architecture','07. My contribution','08. Design decisions','09. Customer journeys','10. Design language','11. Design to Code','12. Quality assurance','13. Outcomes & impact','14. Reflection','15. Conclusion']);
 await expect(page.getByRole('group',{name:'Reading level'})).toHaveCount(0);
 await page.getByRole('navigation',{name:'Case study sections'}).getByRole('link',{name:'Conclusion'}).click();await expect(page.locator('#conclusion-title')).toBeFocused({timeout:15000});await expect(page.locator('#conclusion-title')).toBeInViewport();
});
test('each decision shows its own evidence, and every image loads',async({page})=>{
 // Phase 10.8: three decisions keep their scene; the steps scene moved to the experience chapter.
 await page.goto(path);await ready(page);await expect(page.locator('.case-scene')).toHaveCount(10);await expect(page.locator('#decisions .case-scene')).toHaveCount(3);await expect(page.locator('#experience .case-scene')).toHaveCount(1);
 // Every picture is brought into view and waited for inside the browser: the story has more than a hundred.
 const images=page.locator('.case-body img');
 await images.evaluateAll(async all=>{for(const i of all as HTMLImageElement[]){i.scrollIntoView({block:'center',inline:'center'});await i.decode().catch(()=>undefined)}});
 await expect.poll(()=>images.evaluateAll(all=>all.filter(i=>!(i as HTMLImageElement).naturalWidth).length)).toBe(0);expect(await images.count()).toBeGreaterThan(100);
 await expect(page.locator('.case-path b')).toHaveCount(37);
});
test('normal previews contain no review controls, notes or owner marks',async({page})=>{
 await page.goto(path);await ready(page);
 await expect(page.locator('.case-tag')).toHaveCount(0);await expect(page.locator('.case-note')).toHaveCount(0);
 await expect(page.locator('.case-chapter').nth(13)).toHaveText('14. Reflection');await expect(page.locator('#evaluation .story-finding')).toHaveCount(4);await expect(page.locator('.case-chapter').nth(14)).toContainText('15. Conclusion');
 await expect(page.getByRole('group',{name:'Local review view'})).toHaveCount(0);await expect(page.locator('.case-tag')).toHaveCount(0);await expect(page.locator('.case-note')).toHaveCount(0);
 expect(await page.locator('.case-body').innerText()).not.toMatch(/Confirm C\d|\[C\d\]|Kept out of public/);
});
test('scenes work from the keyboard',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto(path);await ready(page);
 const company=page.getByRole('slider',{name:/A private company/});await company.focus();await page.keyboard.press('End');await expect(page.locator('.case-path-screen strong')).toHaveText('Thank you');
 await page.getByRole('button',{name:'Next screen'}).focus();await page.keyboard.press('Enter');await expect(page.locator('.case-steps-buttons p')).toContainText('2 of 5');
 await page.getByRole('slider',{name:'Screen size'}).focus();await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');await expect(page.locator('.case-track figcaption')).toContainText('390 × 844');
 await expect(page.locator('.case-track-device [data-active=true]')).toHaveAttribute('data-kind','mobile');
 await page.getByRole('button',{name:'Statements',exact:true}).focus();await page.keyboard.press('Enter');await expect(page.locator(".case-frame-content[data-depth='0'] img")).toHaveAttribute('alt',/Statements/);
});
test('the effort graph reads every screen from the keyboard, and lists its numbers',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto(path);await ready(page);const graph=page.locator('.case-effort');await graph.scrollIntoViewIfNeeded();
 const slider=graph.getByRole('slider',{name:'Screen in the journey'});await slider.focus();await page.keyboard.press('End');await expect(graph.locator('.case-effort-keys strong')).toHaveText(['26','69','5']);
 await page.keyboard.press('Home');await expect(graph.locator('.case-effort-keys strong')).toHaveText(['1','1','4']);
 await graph.getByText('See the numbers').click();await expect(graph.locator('tbody tr')).toHaveCount(22);await expect(graph.getByText('Authorised signatory: 14').last()).toBeVisible();
});
test('the route map follows the chosen application and can be stepped through',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto(path);await ready(page);const map=page.locator('.case-routes');await map.scrollIntoViewIfNeeded();
 await map.getByRole('button',{name:'A company, with a passport'}).click();await expect(map.locator('figcaption')).toContainText('visa or work permit');
 const slider=map.getByRole('slider');await slider.focus();for(let i=0;i<30;i++)await page.keyboard.press('ArrowRight');await expect(map.locator('.case-routes-now')).toContainText('71');await expect(map.locator('.case-routes-now')).toContainText('Thank you');
 // 24 stops for a company, and one more screen for the visa or work permit.
 await expect(map.locator('.case-routes-stop[data-on]')).toHaveCount(25);
});
test('on a phone the route map keeps pace with scrolling, and reverses',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto(path);await ready(page);const map=page.locator('.case-routes-map'),now=page.locator('.case-routes-now');
 const to=(share:number)=>map.evaluate((e,share)=>{const b=e.getBoundingClientRect();scrollTo(0,scrollY+b.top+b.height*share-innerHeight/2)},share);
 await to(1);await expect(now).toContainText('26');await expect(now).toContainText('Thank you');await to(0);await expect(now).toContainText('Homepage');
});
test('controls scrolled beneath the fixed header still respond, and the header still works',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto(path);await ready(page);const button=page.locator('.case-frame').getByRole('button',{name:'Transfer'});
 await page.locator('.case-frame').evaluate(e=>scrollTo(0,scrollY+e.getBoundingClientRect().top-60));await expect.poll(()=>button.evaluate(b=>Math.round(b.getBoundingClientRect().top))).toBeLessThan(90);
 const box=(await button.boundingBox())!;await page.mouse.click(box.x+box.width/2,box.y+box.height/2);await expect(button).toHaveAttribute('aria-pressed','true');
 // Exact: the picture buttons' names can contain the word, for example "Menu: collapsed, open and drawer".
 await page.getByRole('button',{name:'Menu',exact:true}).click();await expect(page.getByRole('dialog')).toBeVisible();
});
test('leaving out the confirmation shows the facts only after the money has moved',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto(path);await ready(page);const scene=page.locator('.case-facts-scene'),toggle=scene.getByRole('switch');
 await expect(toggle).toHaveAttribute('aria-checked','true');await toggle.click();await expect(scene.locator('figcaption')).toContainText('only after the money has moved');
 await expect(scene.getByRole('button',{name:'See it again, then decide'})).toBeDisabled();await toggle.click();await expect(scene.locator("[data-screen='1'] p")).toHaveAttribute('data-on','true');
});
test('the scenes stop playing as soon as the visitor takes over',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto(path);await ready(page);const next=page.getByRole('button',{name:'Next screen'});await next.scrollIntoViewIfNeeded();
 await next.click();const at=await page.locator('.case-steps-buttons p').innerText();await page.waitForTimeout(6000);await expect(page.locator('.case-steps-buttons p')).toHaveText(at);
});
test('scrolling lays the devices out on one scale and reverses exactly',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto(path);await ready(page);const opening=page.locator('.case-opening');
 const range=await opening.evaluate(e=>e.offsetHeight-innerHeight);const at=async(p:number)=>{await page.evaluate(y=>scrollTo(0,y),range*p);await expect.poll(async()=>Number(await opening.getAttribute('data-progress'))).toBeCloseTo(p,2)};
 const engine=await page.locator('.case-study-page').getAttribute('data-case-engine');test.skip(engine!=='webgl','Software rendering shows the still composition');
 await at(1);await expect(opening).toHaveAttribute('data-phase','elevation');await expect(page.locator('.case-title-block')).toBeHidden();
 const labels=await page.locator('.case-viewport-label').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect()).map(b=>({l:b.left,r:b.right,t:b.top})));
 expect(labels[0].r).toBeLessThan(labels[1].l);expect(labels[1].r).toBeLessThan(labels[2].l);expect(Math.max(...labels.map(l=>l.t))-Math.min(...labels.map(l=>l.t))).toBeLessThan(12);
 await at(0);await expect(opening).toHaveAttribute('data-phase','title');await expect(page.locator('.case-title-block')).toBeVisible();
});
test('reduced motion shows a still opening on one screen',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:1440,height:900});await page.goto(path);await ready(page);
 expect(await page.locator('.case-opening').evaluate(e=>e.offsetHeight)).toBe(900);await expect(page.locator('.case-title-block')).toBeVisible();
});
test('without WebGL the real screens still appear',async({page})=>{
 await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,type:string,...rest:unknown[]){return type.startsWith('webgl')?null:(original as (...a:unknown[])=>unknown).call(this,type,...rest)} as typeof original});
 await page.goto(path);await expect(page.locator('.case-study-page')).toHaveAttribute('data-case-engine','fallback',{timeout:20000});
 await expect(page.locator('.case-fallback img').first()).toBeVisible();await expect(page.getByRole('heading',{level:1})).toBeVisible();
});
for(const [width,height] of [[1920,1080],[1440,900],[1280,720],[1024,768],[768,1024],[390,844],[360,800],[844,390]]){
 test(`fits ${width}x${height} without sideways scrolling or clipped titles`,async({page})=>{
  await page.setViewportSize({width,height});await page.goto(path);await ready(page);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.evaluate(()=>scrollTo(0,0));const box=(await page.locator('.case-title-block').boundingBox())!,skip=(await page.locator('.case-skip').boundingBox())!;
  expect(box.y).toBeGreaterThan(height<500?0:70);expect(box.y+box.height).toBeLessThanOrEqual(height);expect(skip.y+skip.height).toBeLessThanOrEqual(height);
  for(const fact of await page.locator('.case-facts dd').all()){const f=await fact.boundingBox();if(f)expect(f.x+f.width<=skip.x||f.y+f.height<=skip.y||f.y>=skip.y+skip.height,'facts clear of the link').toBe(true)}
 });
}
// Phase 10.9.2: the menu used to miss by the distance the browser had scrolled just before the click. Each jump here follows such a scroll.
const jumps=async(page:Page)=>page.evaluate(async()=>{
 const missed:string[]=[],links=[...document.querySelectorAll<HTMLAnchorElement>('.case-nav a')];
 for(const i of [14,0,13,5,14,9,1,14,7,12,3,14,2,10,4,11,6,8,14]){
  const link=links[i],id=link.hash.slice(1),title=document.getElementById(`${id}-title`)!;window.scrollBy(0,i%2?-2400:3096);link.click();
  const start=performance.now();while(document.activeElement!==title&&performance.now()-start<8000)await new Promise(requestAnimationFrame);await new Promise(r=>setTimeout(r,120));
  const top=title.getBoundingClientRect().top;if(document.activeElement!==title||top<60||top>320)missed.push(`${id} ${Math.round(top)}`)}
 return missed});
for(const prototype of [true,false])for(const [width,height,motion] of [[1440,900,'no-preference'],[1440,900,'reduce'],[390,844,'no-preference']] as const)
test(`every chapter link lands on its title, prototype ${prototype?'shown':'absent'}, ${width} px, motion ${motion}`,async({page})=>{
 test.setTimeout(90000);await page.emulateMedia({reducedMotion:motion});await page.setViewportSize({width,height});
 if(!prototype)await page.route(/enl-mutual-bank\/prototype\.ts/,route=>route.fulfill({contentType:'text/javascript',body:'export const prototype=undefined;'}));
 await page.goto(path);await ready(page);await expect(page.locator('#prototype')).toHaveCount(prototype?1:0);await expect(page.getByRole('group',{name:'Local review view'})).toHaveCount(0);
 expect(await jumps(page)).toEqual([]);
});
