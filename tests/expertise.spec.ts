import {test,expect,type Page} from '@playwright/test';
import sharp from 'sharp';
async function metrics(page:Page){return page.locator('.expertise-canvas canvas').evaluate(canvas=>(canvas as HTMLCanvasElement&{__expertiseMetrics:{frames:number;time:number;stage:number;target:number;pointer:number[];paused:boolean;drawCalls:number}}).__expertiseMetrics)}
async function visit(page:Page){await page.goto('/expertise');await expect(page.locator('.expertise-page')).toHaveAttribute('data-expertise-engine','webgl',{timeout:15000})}
async function menuTo(page:Page,label:string){await page.getByRole('button',{name:'Menu',exact:true}).click();await page.getByRole('link',{name:label,exact:true}).click();await expect(page.locator('.creative-engine-transition')).toHaveAttribute('data-active','true',{timeout:10000});await expect(page.locator('.creative-engine-transition')).toHaveAttribute('data-active','false',{timeout:15000})}
test('touch deformation recovers without cancelling native input',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await context.newPage();await visit(page);
  await page.locator('.expertise-hero .expertise-illustration').evaluate(el=>window.scrollTo(0,el.getBoundingClientRect().top+scrollY+el.clientHeight/2-innerHeight/2));
  const prevented=await page.locator('.expertise-page').evaluate(el=>{
    const event=new PointerEvent('pointermove',{bubbles:true,cancelable:true,pointerType:'touch',buttons:1,clientX:203,clientY:422});el.dispatchEvent(event);return event.defaultPrevented;
  });expect(prevented).toBe(false);
  await expect.poll(async()=>Math.abs((await metrics(page)).pointer[0])).toBeLessThan(.3);
  await page.locator('.expertise-page').dispatchEvent('pointerup',{pointerType:'touch',buttons:0});
  await expect.poll(async()=>(await metrics(page)).pointer[0]).toBeGreaterThan(8);
  const before=await page.evaluate(()=>scrollY);await page.evaluate(()=>window.scrollBy(0,200));await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(before+150);
  await context.close();
});
test('Expertise integrates with all implemented routes, history and Creative Engine',async({page})=>{
  test.setTimeout(90000);await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.goto('/');
  await menuTo(page,'Expertise');await expect(page).toHaveURL(/\/expertise$/);await expect(page.getByRole('heading',{level:1})).toHaveAccessibleName('BEYOND DESIGN. BEYOND CODE. BEYOND LIMITS.');
  await expect(page.locator('.expertise-canvas canvas')).toHaveCount(1);
  await menuTo(page,'About Me');await expect(page).toHaveURL(/\/about$/);
  await menuTo(page,'Expertise');await expect(page.locator('.expertise-canvas canvas')).toHaveCount(1);
  await menuTo(page,'Home');await expect(page).toHaveURL(/\/$/);
  await page.goBack();await expect(page).toHaveURL(/\/expertise$/);await expect(page.locator('.creative-engine-transition')).toHaveAttribute('data-active','false',{timeout:10000});
  await page.goForward();await expect(page).toHaveURL(/\/$/);await expect(page.locator('.creative-engine-transition')).toHaveAttribute('data-active','false',{timeout:10000});
});
test('one persistent canvas morphs reversibly through seven states with visible idle and pointer motion',async({page})=>{
  test.setTimeout(120000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width:1440,height:1000});await visit(page);
  const canvas=page.locator('.expertise-canvas canvas');await canvas.evaluate(el=>el.setAttribute('data-original','true'));
  await page.waitForTimeout(3300);const initial=await metrics(page);
  const glyph=page.locator('.expertise-hero .interactive-character').first(),slot=await page.locator('.expertise-hero .character-slot').first().boundingBox();
  await page.mouse.move(slot!.x+slot!.width/2,slot!.y+slot!.height/2);
  await expect.poll(()=>glyph.evaluate(el=>parseFloat(getComputedStyle(el).getPropertyValue('--character-weight')))).toBeLessThan(899);
  const center=await page.locator('.expertise-page').evaluate(el=>{const s=getComputedStyle(el),size=parseFloat(s.getPropertyValue('--art-size'));return{x:parseFloat(s.getPropertyValue('--art-left'))+size/2,y:parseFloat(s.getPropertyValue('--art-top'))+size/2}});await page.mouse.move(center.x,center.y);await expect.poll(async()=>Math.abs((await metrics(page)).pointer[0])).toBeLessThan(.2);
  await page.mouse.move(10,10);await page.locator('.expertise-page').dispatchEvent('pointerleave');await expect.poll(async()=>(await metrics(page)).pointer[0]).toBeGreaterThan(8);
  await page.addStyleTag({content:'.custom-cursor{display:none!important}'});
  const a=await page.screenshot({clip:{x:850,y:240,width:540,height:540}});await page.waitForTimeout(1000);const b=await page.screenshot({clip:{x:850,y:240,width:540,height:540}});
  const rawA=await sharp(a).raw().toBuffer(),rawB=await sharp(b).raw().toBuffer();let changed=0;for(let i=0;i<rawA.length;i++)if(rawA[i]!==rawB[i])changed++;expect(changed).toBeGreaterThan(500);
  const anchors=await page.locator('[data-expertise-section]').evaluateAll(els=>els.map(el=>{const b=el.getBoundingClientRect();return Math.max(0,b.top+scrollY+b.height/2-innerHeight/2)}));
  for(let index=0;index<anchors.length;index++){
    await page.evaluate(top=>window.scrollTo(0,top),anchors[index]);await expect.poll(async()=>Math.abs((await metrics(page)).stage-index)).toBeLessThan(.03);
    const closed=await canvas.evaluate(el=>{
      const tracks=(el as HTMLCanvasElement&{__expertiseTracks:({points:Float32Array;closed?:boolean}|undefined)[][]}).__expertiseTracks;
      return Math.max(0,...tracks.flatMap(paths=>paths.filter(path=>path?.closed).map(path=>Math.hypot(path!.points[0]-path!.points[path!.points.length-2],path!.points[1]-path!.points[path!.points.length-1]))));
    });expect(closed).toBeLessThan(.001);
    await expect(canvas).toHaveAttribute('data-original','true');await expect(page.locator('.expertise-canvas canvas')).toHaveCount(1);
    if(index===3)await page.waitForTimeout(3200);
    await page.screenshot({path:`expertise51-state-${index}.png`});
  }
  for(const index of [5,4,3,2,1,0]){
    const middle=(anchors[index]+anchors[index+1])/2;
    await page.evaluate(top=>window.scrollTo(0,top),middle);await page.waitForTimeout(450);
    const capture=await page.screenshot({path:`expertise51-mid-${index}.png`});
    const {data,info}=await sharp(capture).raw().toBuffer({resolveWithObject:true});let ink=0;
    for(let y=100;y<info.height-50;y++)for(let x=600;x<info.width;x++){const i=(y*info.width+x)*info.channels;if(data[i]>80&&data[i+1]>50)ink++}
    expect(ink,`visible illustration during reverse transition ${index}`).toBeGreaterThan(1200);
  }
  await page.evaluate(()=>window.scrollTo(0,0));await expect.poll(async()=>(await metrics(page)).stage).toBeLessThan(.01);
  expect((await metrics(page)).frames).toBeGreaterThan(initial.frames);expect((await metrics(page)).drawCalls).toBeLessThanOrEqual(3);
  await page.getByRole('button',{name:'Menu',exact:true}).click();await expect.poll(async()=>(await metrics(page)).paused).toBe(true);
  const paused=await metrics(page);await page.waitForTimeout(250);expect((await metrics(page)).frames).toBe(paused.frames);await page.keyboard.press('Escape');
  await expect.poll(async()=>(await metrics(page)).frames).toBeGreaterThan(paused.frames);expect(errors).toEqual([]);
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))});
  const hidden=await metrics(page);await page.waitForTimeout(250);expect((await metrics(page)).frames).toBe(hidden.frames);
  await page.evaluate(()=>{Reflect.deleteProperty(document,'hidden');document.dispatchEvent(new Event('visibilitychange'))});
  await expect.poll(async()=>(await metrics(page)).frames).toBeGreaterThan(hidden.frames);
});

test('context loss and shader compilation failure restore vector artwork',async({page})=>{
  await visit(page);await page.locator('.expertise-canvas canvas').dispatchEvent('webglcontextlost');
  await expect(page.locator('.expertise-page')).toHaveAttribute('data-expertise-engine','fallback');
  await expect(page.locator('.expertise-hero .expertise-fallback')).toBeVisible();
  await page.addInitScript(()=>{WebGL2RenderingContext.prototype.compileShader=function(){}});
  await page.reload();await expect(page.locator('.expertise-page')).toHaveAttribute('data-expertise-engine','fallback');
  await expect(page.locator('.expertise-canvas canvas')).toHaveCount(0);
});
test('Expertise preserves mobile, reduced motion, fallback and disposal',async({page})=>{
  test.setTimeout(60000);await page.setViewportSize({width:390,height:844});await visit(page);
  await expect(page.getByRole('heading',{level:2})).toHaveCount(6);
  await page.getByRole('link',{name:'EXPLORE MY EXPERTISE',exact:true}).click();await expect(page.locator('#graphic-design-title')).toBeFocused();
  await expect(page.locator('#graphic-design-title')).toBeFocused();
  await page.locator('#graphic-design').evaluate(el=>window.scrollTo(0,el.getBoundingClientRect().top+scrollY+el.clientHeight/2-innerHeight/2));
  await expect.poll(async()=>(await metrics(page)).stage).toBeGreaterThan(.9);
  await page.screenshot({path:'expertise-mobile.png'});
  for(const width of [360,768,1024,1920]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)}
  await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('.expertise-page')).toHaveAttribute('data-expertise-engine','webgl');await page.waitForTimeout(300);
  const before=await metrics(page);await page.waitForTimeout(300);expect((await metrics(page)).frames).toBe(before.frames);
  await page.locator('.expertise-canvas canvas').evaluate(canvas=>{
    const saved={canvas,metrics:(canvas as HTMLCanvasElement&{__expertiseMetrics:{frames:number}}).__expertiseMetrics,deleted:0};
    const gl=(canvas as HTMLCanvasElement).getContext('webgl2')!,original=gl.deleteBuffer;gl.deleteBuffer=function(buffer){saved.deleted++;original.call(this,buffer)};Object.assign(window,{savedExpertise:saved});
  });
  await menuTo(page,'About Me');expect(await page.evaluate(()=>(window as unknown as {savedExpertise:{canvas:HTMLCanvasElement}}).savedExpertise.canvas.isConnected)).toBe(false);
  expect(await page.evaluate(()=>(window as unknown as {savedExpertise:{deleted:number}}).savedExpertise.deleted)).toBeGreaterThan(0);
  await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type:string,...args:unknown[]){if(type.includes('webgl'))return null;return Reflect.apply(original,this,[type,...args])}as typeof original});
  await page.goto('/expertise');await expect(page.locator('.expertise-page')).toHaveAttribute('data-expertise-engine','fallback');
  await expect(page.getByRole('heading',{level:1})).toBeVisible();await expect(page.locator('.expertise-hero .expertise-fallback')).toBeVisible();await expect(page.locator('.expertise-canvas canvas')).toHaveCount(0);
});
