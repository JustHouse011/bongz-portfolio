import {test,expect} from '@playwright/test';
import {baseURL} from '../playwright.config';

test('3D scene responds to pointer and renders the actual logo phase',async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?intro=replay&introAt=2.4');
  await expect(page.locator('.intro-experience')).toHaveAttribute('data-running','true');
  await expect(page.locator('.intro-experience')).toHaveAttribute('data-stage','ASSEMBLING COMPONENTS');
  await page.addStyleTag({content:'.custom-cursor{display:none!important}'});
  await page.mouse.move(300,300);await page.waitForTimeout(450);
  const left=await page.locator('.intro canvas').screenshot();
  await page.mouse.move(1200,300);await page.waitForTimeout(700);
  const right=await page.locator('.intro canvas').screenshot();
  expect(left.length).toBeGreaterThan(20000);expect(left.equals(right)).toBe(false);
  await page.goto('/?intro=replay&introAt=4.65');
  await expect(page.locator('.intro-experience')).toHaveAttribute('data-stage','REVEALING IDENTITY');
  expect((await page.locator('.intro canvas').screenshot()).length).toBeGreaterThan(10000);
  await page.getByRole('button',{name:'Skip intro'}).click();
  await expect(page.locator('.intro')).toHaveCount(0);
  await expect(page.locator('#home .heading-anchor')).toHaveAttribute('data-entrance-complete','true');
  expect(errors).toEqual([]);
});

test('new vector logo drives the intro, header and fullscreen menu',async({page})=>{
  test.setTimeout(60000);
  const failures:string[]=[];
  page.on('requestfailed',request=>{if(request.url().includes('/images/logo/'))failures.push(request.url());});
  await page.goto('/',{waitUntil:'domcontentloaded'});
  await page.screenshot({path:'logo-loading-screen.png'});
  await page.goto('/?intro=replay&introAt=3.2');
  await expect(page.locator('.intro-experience')).toHaveAttribute('data-running','true',{timeout:12000});
  await page.waitForTimeout(800);
  await page.screenshot({path:'logo-particle-formation.png'});
  await page.goto('/?intro=replay&introAt=4.65');
  await expect(page.locator('.intro-experience')).toHaveAttribute('data-stage','REVEALING IDENTITY');
  await page.screenshot({path:'logo-final-reveal.png'});
  await page.locator('.skip-intro').dispatchEvent('click');
  await expect(page.locator('.intro')).toHaveCount(0,{timeout:7000});
  await expect(page.locator('.header img')).toHaveAttribute('src','/images/logo/bongz-logo.svg');
  await page.waitForTimeout(500);
  await page.screenshot({path:'logo-homepage-header.png'});
  await page.getByRole('button',{name:'Menu',exact:true}).click({force:true});
  await expect(page.getByRole('dialog')).toBeVisible({timeout:7000});
  await expect(page.locator('.menu-top img')).toHaveAttribute('src','/images/logo/bongz-logo.svg');
  await expect(page.locator('.menu-watermark')).toHaveAttribute('src','/images/logo/bongz-logo.svg');
  await page.screenshot({path:'logo-fullscreen-menu.png'});
  expect(await page.evaluate(()=>document.querySelector('link[rel="icon"]')?.getAttribute('href'))).toBe('/images/logo/bongz-logo.svg');
  expect(await page.evaluate(()=>document.documentElement.innerHTML.includes('New-Logo-1.png'))).toBe(false);
  await page.keyboard.press('Escape');
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await expect(page.locator('.header img')).toHaveAttribute('src','/images/logo/bongz-logo.svg');
  expect(await page.locator('.header img').evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.width>0&&r.height>0})).toBe(true);
  await page.setViewportSize({width:3840,height:2160});
  await page.reload();
  await expect(page.locator('.header img')).toHaveAttribute('src','/images/logo/bongz-logo.svg');
  expect(await page.locator('.header img').evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.width>0&&r.height>0})).toBe(true);
  expect(failures).toEqual([]);
});

test('slow essential assets show real progress and remain immediately skippable',async({page})=>{
  let release!:()=>void;const blocked=new Promise<void>(resolve=>{release=resolve});
  await page.route('**/images/hero/**',async route=>{await blocked;await route.continue()});
  await page.goto('/',{waitUntil:'domcontentloaded'});
  const progress=page.getByRole('progressbar',{name:'Essential assets'});
  await expect(progress).toBeVisible();
  expect(Number(await progress.getAttribute('aria-valuenow'))).toBeLessThan(3);
  await expect(page.locator('.intro-experience')).toHaveAttribute('data-assets-ready','false');
  await page.getByRole('button',{name:'Skip intro'}).click();
  release();
  await expect(page.locator('.intro')).toHaveCount(0);
  await expect(page.getByRole('heading',{level:1})).toBeVisible();
  await expect(page.locator('.hero-media img')).toBeVisible();
});

test('completed intro releases textures and stops WebGL drawing',async({page})=>{
  await page.addInitScript(()=>{
    const state={draws:0,deletedTextures:0};Object.assign(window,{introGPU:state});
    const introCanvases=new WeakSet<HTMLCanvasElement>();
    const isIntro=(context:WebGL2RenderingContext)=>{const canvas=context.canvas;if(!(canvas instanceof HTMLCanvasElement))return false;if(canvas.closest('.intro-scene'))introCanvases.add(canvas);return introCanvases.has(canvas)};
    const proto=WebGL2RenderingContext.prototype;
    for(const method of ['drawArrays','drawElements'] as const){const original=proto[method];Object.defineProperty(proto,method,{value:function(this:WebGL2RenderingContext,...args:unknown[]){if(isIntro(this))state.draws++;return Reflect.apply(original,this,args)}})}
    const originalDelete=proto.deleteTexture;proto.deleteTexture=function(texture){if(isIntro(this))state.deletedTextures++;return originalDelete.call(this,texture)};
  });
  await page.goto('/',{waitUntil:'domcontentloaded'});
  await expect(page.locator('.intro-experience')).toHaveAttribute('data-running','true',{timeout:12000});
  await expect(page.locator('.intro')).toHaveCount(0,{timeout:15000});
  await page.waitForTimeout(600);
  const before=await page.evaluate(()=>(window as unknown as {introGPU:{draws:number;deletedTextures:number}}).introGPU);
  expect(before.draws).toBeGreaterThan(0);expect(before.deletedTextures).toBeGreaterThan(0);
  await page.waitForTimeout(350);
  const after=await page.evaluate(()=>(window as unknown as {introGPU:{draws:number}}).introGPU.draws);
  expect(after).toBe(before.draws);
  await expect(page.locator('#home .heading-anchor')).toHaveAttribute('data-entrance-complete','true');
  await page.reload();await expect(page.locator('.intro')).toHaveCount(0);
});

test('mobile intro completes without canvas errors or overflow',async({browser})=>{
  const context=await browser.newContext({baseURL,viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const page=await context.newPage(),errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
  await page.goto('/');
  await expect(page.locator('.intro-experience')).toHaveAttribute('data-running','true');
  await expect(page.locator('.intro')).toHaveCount(0,{timeout:15000});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(errors).toEqual([]);await context.close();
});




