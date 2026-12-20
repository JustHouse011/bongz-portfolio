import {test,expect,type Page} from '@playwright/test';
// Figma is replaced by a small page here, so these tests check the portfolio and not the network. scripts/phase109/live-check.mjs uses the real prototype.
const path='/work/enl-mutual-bank';
const figma=async(page:Page,answer:'page'|'never'='page')=>{const asked:string[]=[];await page.route(/figma\.com/,async route=>{asked.push(route.request().url());if(answer==='page')await route.fulfill({contentType:'text/html',body:'<button style="width:100%;height:100vh">Inside the prototype</button>'})});return asked};
const visit=async(page:Page)=>{await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.goto(path);await expect(page.locator('#prototype')).toBeAttached();
 await page.getByRole('button',{name:'Launch interactive prototype'}).scrollIntoViewIfNeeded()};
const dialog=(page:Page)=>page.locator('.proto-dialog[open]'),launch=(page:Page)=>page.getByRole('button',{name:'Launch interactive prototype'});

for(const [width,height,kind] of [[1920,1080,'desktop'],[1440,900,'desktop'],[1024,768,'tablet'],[768,1024,'tablet'],[390,844,'mobile'],[320,640,'mobile'],[844,390,'tablet']] as const)
test(`at ${width} × ${height} the ${kind} prototype is chosen, fits and opens`,async({page})=>{
 const asked=await figma(page);await page.setViewportSize({width,height});await visit(page);
 await expect(page.locator(`.proto-choice input[value=${kind}]`)).toBeChecked();expect(asked).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
 await launch(page).click();await expect(dialog(page)).toBeVisible();await expect(page.locator('iframe')).toHaveCount(1);await expect(page.locator('.proto-open .proto-device')).toHaveAttribute('data-phase',/drawing|ready/);
 await page.waitForFunction(()=>!document.querySelector('.proto-open .proto-device')!.getAnimations().some(a=>a.playState==='running'));
 const sizes={desktop:1440/900,tablet:768/1024,mobile:390/844},box=(await page.locator('.proto-open .proto-screen').boundingBox())!;
 expect(box.width/box.height).toBeCloseTo(sizes[kind],1);expect(box.x).toBeGreaterThanOrEqual(0);expect(box.y).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(width);expect(box.y+box.height).toBeLessThanOrEqual(height);
 for(const button of await page.locator('.proto-controls :is(button,a)').all()){const b=(await button.boundingBox())!;expect(b.x).toBeGreaterThanOrEqual(0);expect(b.x+b.width).toBeLessThanOrEqual(width);expect(Math.min(b.width,b.height)).toBeGreaterThanOrEqual(44)}
});
test('journeys and devices load their own prototype, one frame at a time, and Restart reloads it',async({page})=>{
 const asked=await figma(page);await page.setViewportSize({width:1440,height:900});await visit(page);
 await page.getByRole('radio',{name:/Move money/}).check({force:true});await expect(page.locator('.proto-preview img')).toHaveAttribute('src',/payments-desktop/);expect(asked).toEqual([]);
 await launch(page).click();const start=()=>new URL(asked.at(-1)!).searchParams.get('starting-point-node-id');
 await expect.poll(()=>asked.length).toBe(1);expect(start()).toBe('9:24538');
 await page.locator('.proto-menu select').selectOption({label:'Banking documents'});await expect.poll(()=>asked.length).toBe(2);expect(start()).toBe('4:17734');
 await page.locator('.proto-bar input[value=mobile]').check({force:true});await expect.poll(()=>asked.length).toBe(3);expect(start()).toBe('9:62678');
 await page.getByRole('button',{name:'Restart experience'}).click();await expect.poll(()=>asked.length).toBe(4);expect(start()).toBe('9:62678');await expect(page.locator('iframe')).toHaveCount(1);
 await expect(page.getByRole('link',{name:'Open in Figma'})).toHaveAttribute('href',/figma\.com\/proto\/.*9%3A62678/);
});
for(const motion of ['no-preference','reduce'] as const)test(`the keyboard opens and closes it, the page stays where it was (${motion})`,async({page})=>{
 await figma(page);await page.emulateMedia({reducedMotion:motion});await page.setViewportSize({width:1440,height:900});await visit(page);
 const top=()=>launch(page).evaluate(e=>Math.round(e.getBoundingClientRect().top));let last=NaN;await expect.poll(async()=>{const now=await top(),same=now===last;last=now;return same},{intervals:[400]}).toBe(true);
 const before=await top();await launch(page).focus();await page.keyboard.press('Enter');await expect(dialog(page)).toBeVisible();
 await page.mouse.move(20,500);await page.mouse.wheel(0,900);await page.waitForTimeout(300);expect(Math.abs(await top()-before)).toBeLessThanOrEqual(1);
 for(let i=0;i<12;i++){await page.keyboard.press('Tab');expect(await page.evaluate(()=>document.activeElement===document.body||!!document.activeElement?.closest('.proto-dialog'))).toBe(true)}
 await page.getByRole('button',{name:'Restart experience'}).focus();await page.keyboard.press('Escape');await expect(dialog(page)).toHaveCount(0);await expect(page.locator('iframe')).toHaveCount(0);
 await expect(launch(page)).toBeFocused();expect(Math.abs(await top()-before)).toBeLessThanOrEqual(1);
 await page.mouse.wheel(0,600);await expect.poll(top).toBeLessThan(before-100);
});
test('full screen opens and closes, and falls back to the largest view in the window',async({page})=>{
 await figma(page);await page.setViewportSize({width:1440,height:900});await visit(page);await launch(page).click();
 await page.getByRole('button',{name:'Open full screen',exact:true}).click();await expect.poll(()=>page.evaluate(()=>document.fullscreenElement?.className)).toBe('proto-open');await expect(page.locator('iframe')).toHaveCount(1);
 await page.getByRole('button',{name:'Exit full screen'}).click();await expect.poll(()=>page.evaluate(()=>document.fullscreenElement)).toBeNull();await expect(dialog(page)).toBeVisible();
 await page.evaluate(()=>{Object.defineProperty(document,'fullscreenEnabled',{value:false})});await page.getByRole('button',{name:'Open full screen',exact:true}).click();await expect(page.locator('.proto-open')).toHaveAttribute('data-full','window');
 await page.getByRole('button',{name:'Close'}).click();await expect(dialog(page)).toHaveCount(0);await launch(page).click();await expect(page.locator('.proto-open')).not.toHaveAttribute('data-full',/./);
});
test('a slow or missing answer is explained, and can be tried again',async({page})=>{
 await page.clock.install();const asked=await figma(page,'never');await page.setViewportSize({width:1440,height:900});await visit(page);await launch(page).click();
 await expect(page.locator('.proto-loading')).toContainText('Opening the prototype');await page.clock.runFor(11000);await expect(page.locator('.proto-loading')).toContainText('Still connecting');
 await page.clock.runFor(36000);const alert=page.locator('.proto-error');await expect(alert).toContainText('did not open');await expect(alert.getByRole('link',{name:'Open in Figma'})).toBeVisible();await expect(page.locator('iframe')).toHaveCount(0);
 const count=asked.length;await alert.getByRole('button',{name:'Try again'}).click();await expect.poll(()=>asked.length).toBe(count+1);
});
test('being offline is reported at once',async({page,context})=>{
 await figma(page);await page.setViewportSize({width:390,height:844});await visit(page);await context.setOffline(true);await launch(page).click();await expect(page.locator('.proto-error')).toContainText('offline');
 await context.setOffline(false);await page.getByRole('button',{name:'Try again'}).click();await expect(page.locator('.proto-error')).toHaveCount(0);await expect(page.locator('iframe')).toHaveCount(1);
});
