import {test,expect,type Page} from '@playwright/test';
/**
 * Phase 13.6 (approved fix to the shared viewer): wherever the viewer is closed from, focus returns to the button that opened it.
 * Figma is replaced by a small page, so these tests check the portfolio and not the network. The CRM study is in development builds only.
 */
const studies=[['/work/enl-mutual-bank','Launch interactive prototype'],['/work/ezitransact','Launch interactive prototype'],['/work/enl-qalo-crm','Explore Figma Prototype']] as const;
const figma=(page:Page)=>page.route(/figma\.com/,route=>route.fulfill({contentType:'text/html',body:'<button style="width:100%;height:100vh">Inside the prototype</button>'}));
const dialog=(page:Page)=>page.locator('.proto-dialog[open]');
const open=async(page:Page,path:string,name:string)=>{
 await figma(page);await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.setViewportSize({width:1440,height:900});await page.goto(path);
 const launch=page.locator('#prototype').getByRole('button',{name});await launch.scrollIntoViewIfNeeded();await launch.focus();await page.keyboard.press('Enter');await expect(dialog(page)).toBeVisible();return launch;
};
const full=async(page:Page)=>{await page.getByRole('button',{name:'Open full screen',exact:true}).click();await expect.poll(()=>page.evaluate(()=>document.fullscreenElement?.className)).toBe('proto-open')};
// Focus must still be on the button a moment later, after the browser has finished leaving full screen.
const settled=async(page:Page,launch:ReturnType<Page['locator']>)=>{await expect(dialog(page)).toHaveCount(0);await expect(launch).toBeFocused();await page.waitForTimeout(400);await expect(launch).toBeFocused()};

for(const [path,name] of studies)test.describe(path,()=>{
 test('the Close button returns focus to the launch button',async({page})=>{
  const launch=await open(page,path,name);await page.getByRole('button',{name:'Close'}).click();await settled(page,launch);
 });
 test('Escape returns focus to the launch button',async({page})=>{
  const launch=await open(page,path,name);await page.keyboard.press('Escape');await settled(page,launch);
 });
 test('closing while in full screen leaves full screen and returns focus',async({page})=>{
  const launch=await open(page,path,name);await full(page);await page.getByRole('button',{name:'Close'}).click();
  await expect.poll(()=>page.evaluate(()=>document.fullscreenElement)).toBeNull();await settled(page,launch);
 });
 test('leaving full screen, then Escape, returns focus',async({page})=>{
  const launch=await open(page,path,name);await full(page);
  // What the browser does when Escape ends full screen: full screen ends, the viewer stays open.
  await page.evaluate(()=>document.exitFullscreen());await expect.poll(()=>page.evaluate(()=>document.fullscreenElement)).toBeNull();await expect(dialog(page)).toBeVisible();
  await page.keyboard.press('Escape');await settled(page,launch);
 });
 test('the Exit full screen button, then Close, returns focus',async({page})=>{
  const launch=await open(page,path,name);await full(page);await page.getByRole('button',{name:'Exit full screen'}).click();
  await expect.poll(()=>page.evaluate(()=>document.fullscreenElement)).toBeNull();await page.getByRole('button',{name:'Close'}).click();await settled(page,launch);
 });
 test('several open and close cycles keep returning focus',async({page})=>{
  const launch=await open(page,path,name);
  for(let i=0;i<4;i++){
   if(i%2)await full(page);
   await page.keyboard.press('Escape');if(i%2&&await dialog(page).count())await page.keyboard.press('Escape');
   await settled(page,launch);await page.keyboard.press('Enter');await expect(dialog(page)).toBeVisible();
  }
  await page.getByRole('button',{name:'Close'}).click();await settled(page,launch);
 });
});
