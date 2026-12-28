import {test,expect} from '@playwright/test';

const paths=['/','/about','/expertise','/work/enl-mutual-bank','/work/ezitransact','/work/enl-qalo-crm','/crm-duality-polish','/crm-duality-worlds','/crm-duality-cinema','/crm-duality-lab','/cinematic-lab','/cinematic-studio'];
const internalUi='.case-review,.case-note,.case-tag,.duality-review,.studio-review,.lab-selector,.scroll-spatial-debug';

test('normal desktop and phone previews contain no internal review UI',async({page})=>{
 test.setTimeout(150000);await page.emulateMedia({reducedMotion:'reduce'});await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
 for(const width of [1440,390])for(const path of paths){
  await page.setViewportSize({width,height:width===390?844:900});await page.goto(path);await page.locator('main').first().waitFor();
  await expect(page.locator(internalUi),`${path} at ${width}`).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Internal',exact:true})).toHaveCount(0);await expect(page.getByRole('button',{name:'Public preview',exact:true})).toHaveCount(0);
 }
});

test('review query strings cannot enable internal eNL route metadata',async({page})=>{
 await page.goto('/work/enl-mutual-bank?internal=1&review=1');await expect(page.locator('.case-section')).toHaveCount(15);
 await expect(page.locator(internalUi)).toHaveCount(0);await expect(page.getByText('Kept out of public wording:',{exact:false})).toHaveCount(0);
 await expect(page.getByRole('navigation',{name:'Case study sections'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Launch interactive prototype',exact:true})).toHaveCount(1);
});

test('experimental review controls require an explicit development query',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/cinematic-studio?controls=1');await expect(page.locator('.studio-review')).toHaveCount(1);
 await page.goto('/crm-duality-lab?controls=1');await expect(page.locator('.duality-review')).toHaveCount(1);
 await page.goto('/cinematic-lab?controls=1');await expect(page.locator('.lab-selector')).toHaveCount(1);
});
