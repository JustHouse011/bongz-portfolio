import {test,expect} from '@playwright/test';

const route='/work/enl-qalo-crm';
test.beforeEach(async({page})=>{await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'))});

test('CRM uses the shared semantic heading hierarchy at every requested width',async({page})=>{
 test.setTimeout(90000);await page.emulateMedia({reducedMotion:'reduce'});
 for(const [width,height] of [[1920,1080],[1440,900],[1280,900],[1024,900],[768,1024],[390,844]]){
  await page.setViewportSize({width,height});await page.goto(route);
  const hero=page.getByRole('heading',{level:1,name:'Two worlds. One system.',exact:true});
  await expect(hero).toHaveCount(1);await expect(hero).toBeVisible();
  await expect(page.locator('.case-section>h2')).toHaveCount(12);await page.evaluate(()=>document.fonts.ready);
  await expect(page.locator('.duality-intro .headline-line')).toHaveCount(2);
  const result=await hero.evaluate(e=>{
   const s=getComputedStyle(e),size=parseFloat(s.fontSize);
   return{size,font:s.fontFamily,weight:s.fontWeight,lineHeight:parseFloat(s.lineHeight)/size,tracking:parseFloat(s.letterSpacing)/size,wordSpacing:s.wordSpacing,
    glyphs:[...e.querySelectorAll('.interactive-character')].map(c=>{const r=c.getBoundingClientRect();return{left:r.left,right:r.right,top:r.top,bottom:r.bottom}}),
    chapters:[...document.querySelectorAll('.case-section>h2')].map(h=>({size:parseFloat(getComputedStyle(h).fontSize),weight:getComputedStyle(h).fontWeight,line:parseFloat(getComputedStyle(h).lineHeight)/parseFloat(getComputedStyle(h).fontSize)})),
    sections:[...document.querySelectorAll('.story-h')].map(h=>getComputedStyle(h).fontWeight),overflow:document.documentElement.scrollWidth>innerWidth};
  });
  expect(result.size).toBeGreaterThan(result.chapters[0].size);expect(result.font).toContain('Inter Variable');expect(result.weight).toBe('900');expect(result.lineHeight).toBeCloseTo(.92,2);expect(result.tracking).toBeCloseTo(-.055,3);expect(result.wordSpacing).toBe('0px');
  expect(result.glyphs.every(r=>r.left>=0&&r.right<=width&&r.top>=0&&r.bottom<=height)).toBe(true);
  expect(result.chapters.every(h=>h.weight==='900'&&Math.abs(h.line-.98)<.01)).toBe(true);
  expect(result.sections.length).toBeGreaterThan(0);expect(result.sections.every(w=>w==='600')).toBe(true);expect(result.overflow).toBe(false);
  expect(await page.locator('.character-reveal').evaluateAll(es=>es.every(e=>+getComputedStyle(e).opacity===1&&getComputedStyle(e).transform==='none'))).toBe(true);
 }
});

test('shared character reveal settles and reverse scene seeks restore the same heading',async({page})=>{
 test.setTimeout(60000);await page.setViewportSize({width:1440,height:900});await page.goto(route+'?controls=1&forceWebgl=1');
 const hero=page.locator('.duality-intro h1');await hero.waitFor();
 const samples=await hero.evaluate(async e=>{const first=e.querySelector('.character-reveal')!,last=[...e.querySelectorAll('.character-reveal')].at(-1)!,states=[];const start=performance.now();while(performance.now()-start<1100){states.push({first:+getComputedStyle(first).opacity,last:+getComputedStyle(last).opacity,transform:getComputedStyle(first).transform});await new Promise(requestAnimationFrame)}return states});
 expect(samples.some(s=>s.first>s.last)).toBe(true);expect(samples.some(s=>s.transform!=='none')).toBe(true);
 await expect.poll(()=>hero.locator('.character-reveal').evaluateAll(es=>es.every(e=>+getComputedStyle(e).opacity===1))).toBe(true);
 await hero.evaluate(e=>e.setAttribute('data-parity-identity','same'));
 const settled=await hero.evaluate(e=>({font:getComputedStyle(e).fontSize,width:e.getBoundingClientRect().width}));
 await page.getByRole('button',{name:'4. Finished product',exact:true}).click();await expect.poll(()=>page.locator('.duality-intro').evaluate(e=>+getComputedStyle(e).opacity)).toBe(0);
 await page.getByRole('button',{name:'1. Two distinct worlds',exact:true}).click();await expect.poll(()=>page.locator('.duality-intro').evaluate(e=>+getComputedStyle(e).opacity)).toBe(1);
 await expect(hero).toHaveAttribute('data-parity-identity','same');expect(await hero.evaluate(e=>({font:getComputedStyle(e).fontSize,width:e.getBoundingClientRect().width}))).toEqual(settled);
 expect(await hero.locator('.character-reveal').evaluateAll(es=>es.every(e=>+getComputedStyle(e).opacity===1))).toBe(true);
});

test('the pitch participates in the same reversible chapter reveal',async({page})=>{
 test.setTimeout(60000);await page.goto(route+'?fallback=1');await page.locator('#pitch-title').waitFor();
 const heading=page.locator('#pitch-title'),seek=async(fraction:number)=>{await page.locator('#pitch').evaluate((e,f)=>scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight*f),fraction)};
 await seek(.75);await page.waitForTimeout(200);await expect.poll(()=>heading.evaluate(e=>Math.abs(new DOMMatrixReadOnly(getComputedStyle(e).transform).m42))).toBeLessThan(.01);
 await seek(1.1);await page.waitForTimeout(1350);
 expect(await heading.evaluate(e=>new DOMMatrixReadOnly(getComputedStyle(e).transform).m42)).toBeCloseTo(24,1);
 await seek(.75);await page.waitForTimeout(200);await expect.poll(()=>heading.evaluate(e=>Math.abs(new DOMMatrixReadOnly(getComputedStyle(e).transform).m42))).toBeLessThan(.01);
 expect(await heading.evaluate(e=>+getComputedStyle(e).opacity)).toBe(1);
});

test('animation setup failure leaves the semantic hero fully readable',async({page})=>{
 await page.addInitScript(()=>{const original=window.matchMedia.bind(window);window.matchMedia=query=>{const media=original(query);if(query!=='(max-width: 600px)')return media;return new Proxy(media,{get(target,key){if(key==='matches')throw new Error('Simulated heading animation setup failure');const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value}})}});
 await page.goto(route+'?fallback=1');const heading=page.getByRole('heading',{name:'Two worlds. One system.',level:1});await expect(heading).toBeVisible();
 await expect(page.locator('.duality-intro .heading-anchor')).toHaveAttribute('data-entrance-complete','true');
 expect(await heading.locator('.character-reveal').evaluateAll(es=>es.every(e=>+getComputedStyle(e).opacity===1))).toBe(true);
 await expect(page.locator('.case-section')).toHaveCount(12);
});
