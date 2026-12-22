import {test,expect,type Page} from '@playwright/test';
// Phase 13.6: the eNL × Qalo CRM study. It exists in development builds only until its publication is approved.
const path='/work/enl-qalo-crm',widths=[[1920,1080],[1440,900],[1280,720],[1024,768],[768,1024],[430,932],[390,844],[360,800],[844,390]] as const;
const visit=async(page:Page,query='')=>{const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.goto(path+query);await expect(page.locator('.case-section')).toHaveCount(12);return errors};
const scene=(page:Page,name:string)=>page.locator(`.${name}`).first();

test('direct visit, refresh, back and forward keep the study',async({page})=>{
 const errors=await visit(page);
 await expect(page.locator('h1')).toContainText('Two worlds.One system.');await expect(page).toHaveTitle(/eNL × Qalo CRM/);
 await expect(page.locator('.duality-project')).toHaveText('eNL × Qalo CRM');await expect(page.locator('.duality-skip')).toHaveText('Skip product introduction');
 await expect(page.getByText('Senior UX/UI Developer & Frontend Engineer').first()).toBeVisible();
 await page.reload();await expect(page.locator('.case-section')).toHaveCount(12);
 await page.goto('/');await page.goBack();await expect(page).toHaveURL(path);await expect(page.locator('.case-section')).toHaveCount(12);
 await page.goForward();await expect(page).toHaveURL('/');await page.goBack();await expect(page.locator('#reflection')).toBeAttached();
 expect(errors).toEqual([]);
});

test('all twelve chapters are in the chapter list, and a jump lands on its chapter',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await visit(page);
 const nav=page.locator('.case-nav');await expect(nav.getByRole('link')).toHaveCount(12);
 await page.locator('#pitch').scrollIntoViewIfNeeded();await expect(nav).toBeVisible();await expect(nav.getByRole('link',{name:'Outcomes'})).toBeVisible();
 await nav.getByRole('link',{name:'Outcomes'}).click();
 await expect.poll(()=>page.locator('#outcomes').evaluate(e=>Math.round(e.getBoundingClientRect().top)),{timeout:8000}).toBeLessThan(200);
 await expect(page).toHaveURL(new RegExp(`${path}`));
});

test('every approved scene is on the page, without errors',async({page})=>{
 await page.setViewportSize({width:1440,height:900});const errors=await visit(page);
 for(const name of ['crm-eco','crm-chain','crm-roles','crm-ws','crm-ia','crm-arch','crm-asm','crm-jr','crm-gal','crm-glass','crm-ds','crm-par','crm-eng','crm-val','crm-resp','crm-xp','crm-cl']){
  const s=scene(page,name);await s.scrollIntoViewIfNeeded();await expect(s,name).toBeVisible();
 }
 await expect(page.locator('#prototype')).toBeAttached();
 expect(errors).toEqual([]);
});

test('the workspace switch works by keyboard, pointer and slider, without claiming data isolation',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await visit(page);const ws=scene(page,'crm-ws');await ws.scrollIntoViewIfNeeded();
 await expect(ws).toHaveAttribute('data-ws','enl');
 await ws.getByRole('button',{name:'Qalo Ya Afrika'}).focus();await page.keyboard.press('Enter');await expect(ws).toHaveAttribute('data-ws','qalo');
 await expect(ws.locator('.crm-traits')).toContainText('Contacts & organisations');
 await ws.getByRole('button',{name:'eNL Mutual Bank'}).click();await expect(ws).toHaveAttribute('data-ws','enl');
 const slider=ws.getByRole('slider');await slider.focus();await page.keyboard.press('Home');await expect(ws).toHaveAttribute('data-ws','qalo');
 await ws.getByRole('button',{name:'3: Primary colour'}).click();await expect(ws.getByRole('button',{name:'3: Primary colour'})).toHaveAttribute('aria-expanded','true');
 // Phase 13.7: the isolation statement is made once, in the architecture chapter, instead of in this scene and again there.
 await expect(page.locator('#architecture')).toContainText('it does not isolate their data');
});

test('the inbox journey follows the scroll, and each step can be chosen by key',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await visit(page);const jr=scene(page,'crm-jr');
 const at=async(f:number)=>{await jr.evaluate((e,f)=>scrollTo(0,e.getBoundingClientRect().top+scrollY+(e.offsetHeight-innerHeight)*f),f)};
 await at(.06);await expect(jr.locator('[aria-current=step]')).toContainText('Select a conversation');
 await at(.9);await expect(jr.locator('[aria-current=step]')).toContainText('Carry it into a ticket');
 await jr.getByRole('button',{name:'Transfer',exact:true}).focus();await page.keyboard.press('Enter');
 await expect(jr.locator('[aria-current=step]')).toContainText('Transfer',{timeout:8000});await expect(jr.locator('figure[data-on] figcaption')).toHaveText('Running app');
});

test('the design system boards and the parity comparison work by keyboard',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await visit(page);
 const tabs=page.getByRole('tablist',{name:'Component families'});await tabs.scrollIntoViewIfNeeded();
 await tabs.getByRole('tab',{name:'Application shell'}).focus();await page.keyboard.press('ArrowDown');await expect(tabs.getByRole('tab',{name:'Fields'})).toBeFocused();
 await expect(tabs.getByRole('tab',{name:'Fields'})).toHaveAttribute('aria-selected','true');await expect(page.getByRole('tabpanel').locator('img')).toHaveAttribute('alt',/Fields/);
 await page.keyboard.press('End');await expect(tabs.getByRole('tab',{name:'Buttons'})).toHaveAttribute('aria-selected','true');
 const cmp=page.getByRole('slider',{name:/Running app on the left/});await cmp.scrollIntoViewIfNeeded();await cmp.focus();
 await page.keyboard.press('ArrowRight');await expect(cmp).toHaveAttribute('aria-valuenow','55');await page.keyboard.press('Home');await expect(cmp).toHaveAttribute('aria-valuenow','0');
 await page.getByRole('button',{name:'Qalo overview'}).click();await expect(scene(page,'crm-par')).toContainText('1.74');
});

test('validation keeps each suite and run apart, and claims no security',async({page})=>{
 await visit(page);const val=scene(page,'crm-val');await val.scrollIntoViewIfNeeded();
 await expect(val).toContainText('216 passed');await expect(val).toContainText('0 failed · 6 skipped · 48.3 minutes');await expect(val).toContainText('13 passed');
 await expect(val).toContainText('17 of 17 passed');await expect(val).toContainText('not that the application is secure');
 await expect(val).not.toContainText('246');await expect(val).not.toContainText('229');
});

test('the two experiences have equal weight, the demo opens the local copy in a new tab, and the prototype waits for its public copy',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await visit(page);const xp=scene(page,'crm-xp');await xp.scrollIntoViewIfNeeded();
 await expect(page.locator('#experience-title')).toHaveText('Designed. Engineered. Experienced.');await expect(xp).toContainText('From design decisions to working software.');
 const cards=xp.locator('article');await expect(cards).toHaveCount(2);
 const sizes=await cards.evaluateAll(a=>a.map(e=>Math.round(e.getBoundingClientRect().width)));expect(Math.abs(sizes[0]-sizes[1])).toBeLessThanOrEqual(1);
 const demo=xp.getByRole('link',{name:/Launch Live CRM Demo/});await expect(demo).toHaveAttribute('href','http://127.0.0.1:5322/demo');
 await expect(demo).toHaveAttribute('target','_blank');await expect(demo).toHaveAttribute('rel',/noopener/);
 await xp.getByRole('link',{name:'Explore Figma Prototype'}).click();await expect(page.locator('#prototype-title')).toBeFocused({timeout:8000});
 const asked:string[]=[];page.on('request',r=>{if(/figma\.com/.test(r.url()))asked.push(r.url())});
 await page.locator('#prototype').getByRole('button',{name:'Explore Figma Prototype'}).click();await expect(page.locator('.proto-dialog[open]')).toContainText('Local preview');
 await expect(page.locator('iframe')).toHaveCount(0);expect(asked).toEqual([]);
});

for(const motion of ['reduce','no-preference'] as const)test(`with ${motion} motion every scene shows its content`,async({page})=>{
 await page.emulateMedia({reducedMotion:motion});await page.setViewportSize({width:1440,height:900});await visit(page);
 if(motion==='reduce')for(const name of ['crm-asm','crm-jr','crm-glass','crm-cl'])await expect(scene(page,name)).toHaveAttribute('data-still','true');
 const cl=scene(page,'crm-cl');await cl.evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY+(e.offsetHeight-innerHeight)*.98));
 await expect.poll(()=>cl.locator('p').last().evaluate(e=>+getComputedStyle(e).opacity)).toBeGreaterThan(.9);
 await expect(cl).toContainText('An experience designed to scale.');
});

// The integrated non-WebGL opening retains the approved CSS composition and readable pitch.
test('without WebGL the opening keeps the pitch readable, with no picture under the text',async({page})=>{
 await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,type:string,...rest:unknown[]){return /webgl/.test(type)?null:(get as (...a:unknown[])=>unknown).call(this,type,...rest)} as typeof get});
 await visit(page);await expect(page.locator('.duality-polish')).toHaveAttribute('data-rendering','fallback');
 await expect(page.locator('.duality-webgl canvas')).toHaveCount(0);await expect(page.locator('h1')).toBeVisible();await expect(page.locator('.duality-description')).toBeVisible();
});

for(const [width,height] of widths)test(`at ${width} × ${height} nothing scrolls sideways and nothing overlaps the screen edge`,async({page})=>{
 await page.setViewportSize({width,height});await visit(page);
 for(const f of [.1,.3,.5,.7,.9]){await page.evaluate(f=>scrollTo(0,document.documentElement.scrollHeight*f),f);await page.waitForTimeout(150);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),`${f}`).toBeLessThanOrEqual(0);}
 const wide=await page.evaluate(()=>[...document.querySelectorAll('.case-section *')].filter(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.right>innerWidth+1&&s.position!=='fixed'&&!e.closest('.crm-gal-list,.crm-sheets,.crm-matrix,.crm-val-table,.story-table,.crm-lib [role=tablist],.crm-cl,.crm-asm,.crm-glass-3d')}).map(e=>e.className||e.tagName).slice(0,5));
 expect(wide).toEqual([]);
});
