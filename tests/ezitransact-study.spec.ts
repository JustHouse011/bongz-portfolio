import {test,expect,type Page} from '@playwright/test';
const path='/work/ezitransact',widths=[[1920,1080],[1440,900],[1280,720],[1024,768],[768,1024],[430,932],[390,844],[360,800],[844,390]] as const;
const visit=async(page:Page,query='')=>{const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.goto(path+query);await expect(page.locator('.case-section')).toHaveCount(15);return errors};
const engine=(page:Page,name:string)=>expect(page.locator('.case-study-page')).toHaveAttribute('data-case-engine',name,{timeout:20000});
const bring=(page:Page,selector:string)=>page.locator(selector).evaluate(e=>{const r=e.getBoundingClientRect();scrollTo(0,scrollY+r.top-100)});

test('the homepage card opens the case study through the shared transition, and Back returns to the homepage',async({page})=>{
 test.setTimeout(90000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
 await page.setViewportSize({width:1440,height:900});await page.goto('/');await page.getByRole('link',{name:'Explore featured projects'}).click();
 await expect.poll(()=>page.evaluate(()=>Math.round(scrollY)),{timeout:9000}).toBe(900);await page.getByRole('link',{name:'Scroll to eZiTransact'}).click();
 await expect.poll(()=>page.evaluate(()=>Math.round(scrollY)),{timeout:9000}).toBe(1800);await page.locator('#project-ezitransact').getByRole('link',{name:'VIEW CASE STUDY'}).click();
 await expect(page.locator('html')).toHaveAttribute('data-creative-engine','active');await expect(page).toHaveURL(path,{timeout:15000});await expect(page.locator('html')).toHaveAttribute('data-creative-engine','idle',{timeout:20000});
 await expect(page.locator('.case-study-page')).toHaveAttribute('data-case-engine',/webgl|fallback/,{timeout:20000});await expect(page.getByRole('heading',{level:1,name:'eZiTransact.'})).toBeFocused();expect(await page.evaluate(()=>scrollY)).toBe(0);
 await expect(page).toHaveTitle('eZiTransact case study — Bongani Nombamba');await expect(page.locator('meta[name=description]')).toHaveAttribute('content',/UX\/UI design case study/);
 await page.goBack();await expect(page.locator('html')).toHaveAttribute('data-creative-engine','idle',{timeout:20000});await expect(page).toHaveURL('/');await expect(page.locator('#project-ezitransact')).toBeAttached();expect(errors).toEqual([]);
});
test('nothing here speaks to Figma, and all twelve scenes are present',async({page})=>{
 const asked:string[]=[];page.on('request',r=>{if(/figma\.com/.test(r.url()))asked.push(r.url())});const errors=await visit(page);
 for(const name of ['eco','paper','menu','question','shape','dash','pay','hand','drift','wall'])await expect(page.locator(`.ezi-${name}`),name).toHaveCount(1);
 await expect(page.locator('.case-opening')).toHaveCount(1);await expect(page.locator('#prototype')).toHaveCount(1);
 expect(asked).toEqual([]);expect(errors).toEqual([]);
});
test('every picture has an address, a description where it needs one, and loads',async({page})=>{
 await visit(page);await expect.poll(()=>page.locator('.case-body img:not([src])').count()).toBe(0);
 // Stops at each picture, as a reader would: the browser need not load one that was only scrolled past.
 for(const picture of await page.locator('.case-body img').all()){if(!await picture.isVisible())continue;await picture.evaluate(e=>e.scrollIntoView({block:'center'}));await expect.poll(()=>picture.evaluate((i:HTMLImageElement)=>i.complete&&i.naturalWidth>0),{message:await picture.getAttribute('src')??''}).toBe(true)}
 expect(await page.evaluate(()=>[...document.querySelectorAll('.case-body img:not([alt])')].length)).toBe(0);
});
test('real screens keep their proportions inside every crop',async({page})=>{
 await visit(page);await bring(page,'.ezi-shape');await page.waitForTimeout(1500);
 const wrong=await page.evaluate(()=>[...document.querySelectorAll<HTMLImageElement>('.ezi-crop img')].flatMap(i=>{if(!i.naturalWidth||!i.getClientRects().length)return[];const r=i.offsetWidth/i.offsetHeight/(i.naturalWidth/i.naturalHeight);return Math.abs(r-1)>.02?[`${i.src} ${r}`]:[]}));
 expect(wrong).toEqual([]);
});
test('the wall turns into the dashboard with scrolling, and reverses',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await visit(page,'?forceWebgl');await engine(page,'webgl');
 const at=async(f:number)=>{await page.evaluate(f=>scrollTo(0,(document.querySelector<HTMLElement>('.case-opening')!.offsetHeight-innerHeight)*f),f);await page.waitForTimeout(1600);return page.locator('.case-opening-stage').screenshot()};
 const start=await page.locator('.case-opening').getAttribute('data-phase');await at(1);await expect(page.getByText('Many separate parts. One account.')).toBeVisible();
 await expect(page.locator('.case-opening')).not.toHaveAttribute('data-phase',start!);await at(0);await expect(page.locator('.case-opening')).toHaveAttribute('data-phase',start!);
});
test('the comparison works from the keyboard',async({page})=>{
 await visit(page);await bring(page,'.ezi-shape');const handle=page.getByRole('slider',{name:'Compare the two applications'});await handle.focus();
 await page.keyboard.press('ArrowRight');await expect(handle).toHaveValue('51');await page.keyboard.press('Home');await expect(handle).toHaveValue('0');await expect(handle).toHaveAttribute('aria-valuetext','0 percent eXpress, 100 percent ePay');
});
test('the menu groups open and close, and stay as the visitor leaves them',async({page})=>{
 await visit(page);await bring(page,'.ezi-menu');const money=page.locator('.ezi-menu').getByRole('button',{name:/Money/});
 await expect(money).toHaveAttribute('aria-expanded','true',{timeout:8000});await money.click();await expect(money).toHaveAttribute('aria-expanded','false');await page.waitForTimeout(1200);await expect(money).toHaveAttribute('aria-expanded','false');
});
test('the payment is followed by scrolling, then by its buttons',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await visit(page);const shown=page.locator('.ezi-pay-side>p b');
 const place=(v:number)=>page.locator('.ezi-pay').evaluate((e,v)=>scrollTo(0,scrollY+e.getBoundingClientRect().top-innerHeight*v),v);
 await place(.61);await expect(shown).toHaveText('R24,200');await place(-.12);await expect(shown).toHaveText('R23,898');
 await place(.2);await page.waitForTimeout(800);await page.locator('.ezi-pay').getByRole('button',{name:'Previous'}).click();const chosen=await shown.textContent();await place(-.1);await page.waitForTimeout(800);await expect(shown).toHaveText(chosen!);
});
// Figma is replaced by a small page here, so this checks the portfolio and not the network.
test('the prototype offers only what was designed, and loads each journey only when asked',async({page})=>{
 const asked:string[]=[];await page.route(/figma\.com/,async route=>{asked.push(route.request().url());await route.fulfill({contentType:'text/html',body:'<button>Inside the prototype</button>'})});const start=()=>new URL(asked.at(-1)!).searchParams.get('starting-point-node-id');
 await page.setViewportSize({width:1440,height:900});await visit(page);const proto=page.locator('#prototype');
 await expect(proto.locator('.proto-choice .proto-devices label')).toHaveText(['Desktop','Phone']);await expect(proto.locator('.proto-journeys b')).toHaveText(['Open an account','Apply for ePay','Apply for eXpress','Send money']);
 await proto.locator('.proto-choice input[value=mobile]').check({force:true});await expect(proto.locator('.proto-journeys b')).toHaveText(['Pay with QR']);
 const launch=proto.getByRole('button',{name:'Launch interactive prototype'});await launch.scrollIntoViewIfNeeded();await launch.click();const open=page.locator('.proto-dialog[open]');await expect(open).toBeVisible();await expect.poll(()=>asked.length).toBe(1);expect(start()).toBe('2220:96062');
 // The growing screen covers the bar for the first second.
 await page.waitForFunction(()=>!document.querySelector('.proto-open .proto-device')!.getAnimations().some(a=>a.playState==='running'));
 await page.locator('.proto-bar input[value=desktop]').check({force:true});await expect.poll(()=>asked.length).toBe(2);expect(start()).toBe('2220:52945');
 for(const [label,node] of [['Apply for ePay','2220:63918'],['Apply for eXpress','2220:64484'],['Send money','2220:92848']]){await page.locator('.proto-menu select').selectOption({label});await expect.poll(start).toBe(node)}
 await expect(page.locator('iframe')).toHaveCount(1);await expect(open.getByRole('link',{name:'Open in Figma'})).toHaveAttribute('href',/figma\.com\/proto\/.*2220%3A92848/);
 await page.keyboard.press('Escape');await expect(open).toHaveCount(0);await expect(page.locator('iframe')).toHaveCount(0);await expect(launch).toBeFocused();
});
test('a phone is offered the phone journey first',async({page})=>{await page.setViewportSize({width:390,height:844});await visit(page);await expect(page.locator('.proto-choice input[value=mobile]')).toBeChecked();await expect(page.locator('.proto-journeys b')).toHaveText(['Pay with QR'])});
test('the still walkthrough steps through all five journeys',async({page})=>{
 await visit(page);const demo=page.locator('.story-demo');await expect(demo.getByRole('tab')).toHaveCount(5);await demo.getByRole('tab',{name:'Send money'}).click();await expect(demo.locator('.story-step')).toHaveText('Step 1 of 7');await demo.getByRole('button',{name:'Next'}).click();await expect(demo.locator('.story-step')).toHaveText('Step 2 of 7');
});
test('reduced motion shows every scene finished',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await visit(page);
 await expect(page.locator('.ezi-menu button[aria-expanded=true]')).toHaveCount(3);await expect(page.locator('.ezi-pay-side>p b')).toHaveText('R23,898');
 expect(await page.locator('.ezi-wall i').first().evaluate(e=>getComputedStyle(e).opacity)).toBe('1');expect(await page.locator('.ezi-paper li').first().evaluate(e=>new DOMMatrixReadOnly(getComputedStyle(e).transform).isIdentity)).toBe(true);
});
test('without graphics the still dashboard appears',async({page})=>{
 await page.addInitScript(()=>{const old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,type:string,...rest:unknown[]){return type.startsWith('webgl')?null:(old as (...a:unknown[])=>unknown).call(this,type,...rest)} as typeof old});
 await visit(page);await engine(page,'fallback');await expect(page.locator('.case-fallback img')).toBeVisible();
});
for(const [width,height] of widths)test(`fits ${width} × ${height}, with targets large enough to press`,async({page})=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await visit(page);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
 const small=await page.evaluate(()=>[...document.querySelectorAll<HTMLElement>('.case-scene[class*=ezi-] :is(button,input)')].flatMap(e=>{const r=e.getBoundingClientRect();return r.width&&Math.min(r.width,r.height)<44?[`${e.textContent} ${r.width}x${r.height}`]:[]}));expect(small).toEqual([]);
 const cut=await page.evaluate(()=>[...document.querySelectorAll('.case-section>h2,.case-scene[class*=ezi-] :is(b,h4,figcaption,button)')].flatMap(e=>{const r=e.getBoundingClientRect();return r.width&&(r.left<-1||r.right>innerWidth+1)&&!e.closest('[tabindex="0"]')?[`${e.textContent} ${r.left} ${r.right}`]:[]}));expect(cut).toEqual([]);
});
