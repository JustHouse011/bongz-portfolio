import {test,expect} from '@playwright/test';

test('rendered matrix and camera projection match original scroll travel in both directions',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/about?scrollDebug=1');
 await expect(page.locator('.about-page')).toHaveAttribute('data-about-engine','webgl');await page.evaluate(()=>document.fonts.ready);
 for(const name of ['reference','portrait','cube']){
  let previous: {scroll:number;y:number;travel:number}|undefined;
  for(const fraction of [.9,.75,.6,.45,.3,.15,0,.15,.3,.45,.6,.75,.9]){
   await page.evaluate(({name,fraction})=>{const c=document.querySelector('.about-animation-engine canvas') as HTMLCanvasElement&{__spatialAudit:{sample():{reference:{documentAnchor:{y:number}};anchors:Record<string,number>}}};const s=c.__spatialAudit.sample(),anchor=name==='reference'?s.reference.documentAnchor.y:s.anchors[name];scrollTo(0,anchor-innerHeight*fraction)},{name,fraction});await page.waitForTimeout(350);
   const r=await page.evaluate(name=>{const c=document.querySelector('.about-animation-engine canvas') as HTMLCanvasElement&{__spatialAudit:{sample():{scroll:number;reference:{documentAnchor:{y:number}};anchors:Record<string,number>;travel:Record<string,number>}&Record<string,unknown>}};const s=c.__spatialAudit.sample(),o=s[name] as {screen:{y:number};visible:boolean;opacity:number};return{scroll:s.scroll,y:o.screen.y,travel:name==='reference'?0:s.travel[name],expected:(name==='reference'?s.reference.documentAnchor.y:s.anchors[name])-s.scroll+(name==='reference'?0:s.travel[name]),pixel:c.getBoundingClientRect().height/c.height,visible:o.visible&&o.opacity>.001}},name);
   expect(Math.abs(r.y-r.expected)).toBeLessThanOrEqual(r.pixel);expect(r.visible).toBe(true);
   // Phase 9.3: the reference (programming composition) still moves exactly with the page; the portrait and cubes add
   // their spatial travel, so their screen motion follows the page plus the change in travel offset.
   if(previous){expect(Math.abs((r.y-previous.y)+(r.scroll-previous.scroll)-(r.travel-previous.travel))).toBeLessThanOrEqual(2*r.pixel);expect(Math.abs(r.y-previous.y)).toBeGreaterThan(name==='cube'?40:100)}previous=r;
  }
 }
});

test('mobile SVG composition travels with its native document slot',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/about?scrollDebug=1');await expect(page.locator('.about-page')).toHaveAttribute('data-about-engine','webgl');
 const svg=page.locator('.about-mobile-architecture');await svg.evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight*.7));await page.waitForTimeout(400);
 const read=()=>svg.evaluate(e=>{const c=(e as SVGSVGElement).getScreenCTM()!,canvas=document.querySelector('.about-animation-engine canvas') as HTMLCanvasElement&{__spatialAudit:{sample():{travel:{cube:number}}}};return{y:new DOMPoint(300,290).matrixTransform(c).y,scroll:scrollY,travel:canvas.__spatialAudit.sample().travel.cube}});
 const a=await read();await page.evaluate(()=>scrollBy(0,200));await page.waitForTimeout(400);const b=await read();expect(b.y-a.y).toBeCloseTo(-(b.scroll-a.scroll)+(b.travel-a.travel),0);expect(b.y).toBeLessThan(a.y-150);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
