import {test,expect,type Page} from '@playwright/test';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
interface Metrics{portraitBuild:number;portraitDissolve:number;approvedPortraitPaths:number;portraitGroups:number;approachProgress:number;activePrinciple:number;time:number;frames:number;geometries:number;textures:number}
const metrics=(p:Page)=>p.locator('.about-animation-engine canvas').evaluate(c=>(c as HTMLCanvasElement&{__aboutMetrics:Metrics}).__aboutMetrics);
async function ready(p:Page){await p.goto('/about');await expect(p.locator('.about-page')).toHaveAttribute('data-about-engine','webgl',{timeout:20000})}
test('approved SVG stays byte-identical and feeds one shared renderer',async({page})=>{
 const svg=await readFile('public/images/about/bongz-line-portrait.svg');expect(createHash('sha256').update(svg).digest('hex')).toBe('30396c5bdbd281ef15710b4496829e1b85a8ff20ac6b0e0216b539f4738dbfec');await ready(page);await expect(page.locator('.about-animation-engine canvas')).toHaveCount(1);expect((await metrics(page)).approvedPortraitPaths).toBe(36);expect((await metrics(page)).portraitGroups).toBe(12);await expect(page.getByText('Curiosity is my operating system.',{exact:true})).toHaveCount(1);await expect(page.locator('.about-fingerprint')).toHaveCount(0);
});
test('portrait construction and dissolution reverse with no accumulated state',async({page})=>{
 await ready(page);const values=[];for(const top of [.9,.7,.35,.1,-.2,.1,.35,.7,.9]){await page.locator('.about-nerd-visual').evaluate((e,top)=>scrollTo(0,e.getBoundingClientRect().top+scrollY-top*innerHeight),top);await page.waitForTimeout(150);const m=await metrics(page);values.push([m.portraitBuild,m.portraitDissolve])}for(let i=0;i<4;i++)expect(values[i]).toEqual(values[8-i]);expect(values[2]).toEqual([1,0]);
});
test('all four principle centres deterministically select their geometry and stay readable',async({page})=>{
 await ready(page);for(const i of [0,1,2,3,2,1,0]){await page.locator('.about-principle').nth(i).evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY+e.clientHeight/2-innerHeight*.58));await page.waitForTimeout(200);await expect.poll(async()=>(await metrics(page)).approachProgress).toBeCloseTo(i,1);await expect(page.locator('.about-principle').nth(i)).toHaveAttribute('aria-current','step');expect((await metrics(page)).activePrinciple).toBe(i)}await expect(page.locator('.about-principle')).toHaveCount(4);for(const el of await page.locator('.about-principle p').all())expect(await el.evaluate(e=>Number(getComputedStyle(e).opacity))).toBe(1);
});
test('pause freezes idle rendering while scroll-driven state and navigation still work',async({page})=>{
 await ready(page);await page.getByRole('button',{name:'Pause line movement'}).click();await page.waitForTimeout(300);const a=await metrics(page);await page.waitForTimeout(400);expect((await metrics(page)).time).toBe(a.time);expect((await metrics(page)).frames).toBe(a.frames);await page.locator('.about-principle').last().scrollIntoViewIfNeeded();await page.waitForTimeout(300);expect((await metrics(page)).approachProgress).toBeGreaterThan(2);await page.getByRole('button',{name:'Resume line movement'}).click();await expect.poll(async()=>(await metrics(page)).time).toBeGreaterThan(a.time);
});
test('reduced motion and context loss show static approved vectors and complete content',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await ready(page);await expect(page.locator('.about-nerd-fallback')).toHaveCSS('visibility','visible');await expect(page.locator('.about-architecture-fallback')).toHaveCSS('visibility','visible');await page.locator('.about-animation-engine canvas').dispatchEvent('webglcontextlost');await expect(page.locator('.about-page')).toHaveAttribute('data-about-engine','fallback');await expect(page.locator('.about-principle')).toHaveCount(4);await expect(page.locator('#approach h2')).toHaveText('Solve the problem. Not just the interface.');
});
test('mobile and tablet retain the entire narrative without horizontal overflow',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/about');for(const [width,height]of [[1920,1080],[1440,900],[1366,768],[1280,720],[1024,768],[768,1024],[430,932],[390,844],[360,800]]){await page.setViewportSize({width,height});await page.waitForTimeout(100);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await expect(page.locator('.about-principle h3')).toHaveCount(4)}
});
test('mobile compact wireframe uses the same four principle states without an idle loop',async({page})=>{
 await page.setViewportSize({width:390,height:844});await ready(page);const poses=[];for(let i=0;i<4;i++){await page.locator('.about-principle').nth(i).evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY+e.clientHeight/2-innerHeight*.58));await page.waitForTimeout(250);poses.push(await page.locator('[data-module]').first().getAttribute('transform'));await expect(page.locator('.about-mobile-architecture')).toBeVisible();expect((await metrics(page)).activePrinciple).toBe(i)}expect(new Set(poses).size).toBeGreaterThanOrEqual(3);
});
