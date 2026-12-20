import {test,expect,type Page} from '@playwright/test';
import sharp from 'sharp';
import {baseURL} from '../playwright.config';
async function metrics(page:Page){return page.locator('.atmospheric-smoke canvas').evaluate(canvas=>(canvas as HTMLCanvasElement&{__smokeMetrics:{frames:number;time:number;layers:number;width:number;height:number;pointer:number[]}}).__smokeMetrics)}
test('smoke moves continuously, pauses behind menu/offscreen/hidden tab, and resumes its time',async({page})=>{
  test.setTimeout(45000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.goto('/');
  const effect=page.locator('.atmospheric-smoke');await expect(effect).toHaveAttribute('data-smoke-state','running',{timeout:15000});
  const first=await metrics(page);await expect.poll(async()=>(await metrics(page)).frames).toBeGreaterThan(first.frames);
  await page.mouse.move(100,200);await expect.poll(async()=>Math.abs((await metrics(page)).pointer[0]-.5)).toBeGreaterThan(.02);
  await page.getByRole('button',{name:'Menu',exact:true}).click();await expect(effect).toHaveAttribute('data-smoke-state','paused');
  const paused=await metrics(page);await page.waitForTimeout(350);expect((await metrics(page)).frames).toBe(paused.frames);
  await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);await expect(effect).toHaveAttribute('data-smoke-state','running');
  await page.evaluate(()=>window.scrollTo(0,innerHeight));await expect(effect).toHaveAttribute('data-smoke-state','paused');
  const offscreen=await metrics(page);await page.waitForTimeout(350);expect((await metrics(page)).frames).toBe(offscreen.frames);
  await page.evaluate(()=>window.scrollTo(0,0));await expect(effect).toHaveAttribute('data-smoke-state','running');expect((await metrics(page)).time).toBeGreaterThanOrEqual(offscreen.time);
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))});
  await expect(effect).toHaveAttribute('data-smoke-state','paused');const hidden=await metrics(page);await page.waitForTimeout(350);expect((await metrics(page)).frames).toBe(hidden.frames);
  await page.evaluate(()=>{Reflect.deleteProperty(document,'hidden');document.dispatchEvent(new Event('visibilitychange'))});await expect(effect).toHaveAttribute('data-smoke-state','running');expect(errors).toEqual([]);
});
test('mask canvas stays aligned to the photograph through pointer, scroll and resize',async({page})=>{
  test.setTimeout(60000);await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.goto('/');await expect(page.locator('.atmospheric-smoke')).toHaveAttribute('data-smoke-state','running',{timeout:15000});
  for(const [width,height] of [[1920,1080],[2560,1440],[3840,2160],[768,1024],[390,844]]){
    await page.setViewportSize({width,height});await page.mouse.move(width*.8,height*.5);await page.evaluate(()=>window.scrollTo(0,innerHeight*.25));await page.waitForTimeout(300);
    const alignment=await page.locator('.atmospheric-smoke canvas').evaluate(canvas=>{
      const surface=canvas.parentElement!.getBoundingClientRect();
      const actual=(canvas as HTMLCanvasElement&{__smokeUniforms:{uPhotoRect:{value:{x:number;y:number;z:number;w:number}}}}).__smokeUniforms.uPhotoRect.value;
      const home=document.querySelector('.home-animation-engine canvas') as HTMLCanvasElement&{__homeEntries:{uniforms:{uPhotoRect:{value:{x:number;y:number;z:number;w:number}}}}[]};
      const expected=home?.__homeEntries[0].uniforms.uPhotoRect.value;
      const viewportError=Math.max(Math.abs(surface.x),Math.abs(surface.y),Math.abs(surface.width-innerWidth),Math.abs(surface.height-innerHeight));
      return {viewportError,aspect:actual.z/actual.w,sharedError:expected&&document.querySelector('.home-exhibition')?.getAttribute('data-home-engine')==='webgl'?Math.max(Math.abs(actual.x-expected.x),Math.abs(actual.y-expected.y),Math.abs(actual.z-expected.z),Math.abs(actual.w-expected.w)):0};
    });expect(alignment.viewportError).toBeLessThan(.1);expect(alignment.aspect).toBeCloseTo(4000/2251,3);expect(alignment.sharedError).toBeLessThan(3);
    const effect=await metrics(page);expect(effect.width*effect.height).toBeLessThan(450000);expect(effect.layers).toBe(width<=600?2:3);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});
test('high-DPR mobile loads a responsive image rather than the 4K master, including the intro',async({browser})=>{
  const context=await browser.newContext({baseURL,viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});const page=await context.newPage(),requests:string[]=[];
  page.on('request',r=>{if(/Bongz-hero-\d+\.webp/.test(r.url()))requests.push(r.url())});await page.goto('/');
  await expect.poll(()=>page.locator('.hero-photo').evaluate((image:HTMLImageElement)=>image.complete&&image.currentSrc.endsWith('/Bongz-hero-1920.webp'))).toBe(true);
  expect(requests.length).toBeGreaterThan(0);expect(requests.some(url=>url.includes('4000.webp'))).toBe(false);
  await page.getByRole('button',{name:'Skip intro'}).click();await expect(page.locator('.atmospheric-smoke')).toHaveAttribute('data-smoke-state','running',{timeout:15000});await context.close();
});
test('reduced motion and WebGL failure preserve the enhanced photograph and controls',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');await expect(page.locator('.atmospheric-smoke canvas')).toHaveCount(0);
  await expect(page.getByRole('heading',{level:1})).toBeVisible();await page.getByRole('link',{name:'Explore featured projects'}).click();await expect(page.locator('#project-enl-mutual-bank').getByRole('heading',{level:2})).toBeInViewport();
  await page.emulateMedia({reducedMotion:'no-preference'});await page.addInitScript(()=>{sessionStorage.setItem('bongani-intro-seen','1');const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type:string,...args:unknown[]){if(type.includes('webgl'))return null;return Reflect.apply(original,this,[type,...args])}as typeof original});
  await page.goto('/');await expect(page.locator('.atmospheric-smoke')).toHaveAttribute('data-smoke-state','fallback');await expect(page.getByRole('heading',{level:1})).toBeVisible();await expect(page.getByRole('button',{name:'Menu',exact:true})).toBeVisible();
});
test('smoke resources are disposed when the homepage unmounts',async({page})=>{
  await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.goto('/');await expect(page.locator('.atmospheric-smoke')).toHaveAttribute('data-smoke-state','running',{timeout:15000});
  await page.locator('.atmospheric-smoke canvas').evaluate(canvas=>{
    const saved={surface:canvas.parentElement!,metrics:(canvas as HTMLCanvasElement&{__smokeMetrics:{frames:number}}).__smokeMetrics,deletedTextures:0};
    const gl=(canvas as HTMLCanvasElement).getContext('webgl2')!,original=gl.deleteTexture;gl.deleteTexture=function(texture){saved.deletedTextures++;return original.call(this,texture)};Object.assign(window,{savedSmoke:saved});
  });
  await page.evaluate(()=>{history.pushState({},'','/missing');dispatchEvent(new PopStateEvent('popstate'))});await expect(page.getByText('Page not found',{exact:true})).toBeVisible();
  const final=await page.evaluate(()=>(window as unknown as {savedSmoke:{surface:HTMLDivElement;metrics:{frames:number};deletedTextures:number}}).savedSmoke);
  expect(final.surface).toBeDefined();
  expect(await page.evaluate(()=>(window as unknown as {savedSmoke:{surface:HTMLDivElement}}).savedSmoke.surface.dataset.smokeState)).toBe('disposed');
  expect(final.deletedTextures).toBeGreaterThan(0);
  const frames=final.metrics.frames;await page.waitForTimeout(300);expect(await page.evaluate(()=>(window as unknown as {savedSmoke:{metrics:{frames:number}}}).savedSmoke.metrics.frames)).toBe(frames);
});

test('shader compilation failure falls back to the photograph without blocking navigation',async({page})=>{
  await page.addInitScript(()=>{
    sessionStorage.setItem('bongani-intro-seen','1');
    WebGL2RenderingContext.prototype.compileShader=function(){};
  });
  await page.goto('/');await expect(page.locator('.atmospheric-smoke')).toHaveAttribute('data-smoke-state','fallback',{timeout:15000});
  await expect(page.getByRole('heading',{level:1})).toBeVisible();await page.getByRole('link',{name:'Explore featured projects'}).click();await expect(page.locator('#project-enl-mutual-bank').getByRole('heading',{level:2})).toBeInViewport();
});

test('rendered smoke pixels evolve while the protected face remains unchanged',async({page})=>{
  await page.setViewportSize({width:1440,height:900});await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.goto('/');
  await expect(page.locator('.atmospheric-smoke')).toHaveAttribute('data-smoke-state','running',{timeout:15000});
  await page.addStyleTag({content:'.hero-content,.hero-interface-entrance,.header,.custom-cursor,.vertical-note{visibility:hidden!important}'});
  await page.waitForTimeout(3000);
  const face=await page.locator('.hero-photo').evaluate(image=>{
    const b=image.getBoundingClientRect(),aspect=4000/2251,height=Math.max(b.width/aspect,b.height),width=aspect*height;
    return{x:Math.round(b.left+width*.485-(width-b.width)*.5)-12,y:Math.round(b.top+height*.24-(height-b.height)*.5)-12};
  });
  const first=await page.screenshot();await page.waitForTimeout(1800);const last=await page.screenshot();
  const a=await sharp(first).ensureAlpha().raw().toBuffer(),b=await sharp(last).ensureAlpha().raw().toBuffer();
  let changed=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])changed++;
  expect(changed/(a.length/4)).toBeGreaterThan(.1);
  const region={left:face.x,top:face.y,width:24,height:24};
  const faceA=await sharp(first).extract(region).raw().toBuffer(),faceB=await sharp(last).extract(region).raw().toBuffer();
  let difference=0;
  for(let i=0;i<faceA.length;i++)difference+=Math.abs(faceA[i]-faceB[i]);
  expect(difference/faceA.length).toBeLessThan(50);
});

test('development diagnostic exaggerates smoke and keeps it running offscreen',async({page})=>{
  await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
  await page.goto('/?smokeDebug=1');
  const effect=page.locator('.atmospheric-smoke');
  await expect(effect).toHaveAttribute('data-smoke-mode','diagnostic');
  await expect(effect).toHaveAttribute('data-smoke-state','running');
  await page.evaluate(()=>window.scrollTo(0,innerHeight));
  const before=await metrics(page);
  await expect.poll(async()=>(await metrics(page)).time).toBeGreaterThan(before.time);
  await page.goto('/');
  await expect(effect).toHaveAttribute('data-smoke-mode','cinematic');
});
