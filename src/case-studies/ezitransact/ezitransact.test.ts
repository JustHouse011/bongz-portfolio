import {describe,expect,it} from 'vitest';
import {study,scenes} from './study';
import {prototype} from './prototype';
import {firstDevice,journeysFor} from '../../components/case-study/prototype/links';
import {tilePose,tileStarts,wall,wallView} from './tiles';
import type {StoryBlock} from '../types';
import sceneCode from './scenes.tsx?raw';
import approvedNarrative from '../../../docs/phase143/ezitransact-narrative.md?raw';
const text=JSON.stringify(study),pictures=new Set(Object.keys(import.meta.glob('./assets/story/*.webp'))),exists=(id:string)=>pictures.has(`./assets/story/${id}.webp`);
const all=study.sections.flatMap(s=>s.story!.blocks).flatMap((b):StoryBlock[]=>b.k==='decision'?[b,b.visual]:[b]);
describe('eZiTransact content',()=>{
 it('renders every paragraph and table cell of the owner-approved Phase 14.3 narrative',()=>{
  const normalize=(value:string)=>value.replace(/\*\*/g,'').replace(/\s+/g,' ').trim();
  const visible=normalize(all.flatMap(b=>b.k==='p'||b.k==='lead'||b.k==='h'?[b.text]:b.k==='decision'?[b.title,...b.rows.map(r=>r.x)]:b.k==='profile'?b.rows.flat():b.k==='table'?[...b.head,...b.rows.flat()]:b.k==='close'?[study.storyData!.close.statement]:[]).join(' '));
  for(const line of approvedNarrative.split('\n').map(s=>s.trim()).filter(s=>s&&!s.startsWith('#'))){
   if(line.startsWith('|')){for(const cell of line.replace(/^\||\|$/g,'').split('|').map(normalize).filter(s=>s&&!/^:?-+:?$/.test(s)))expect(visible,cell).toContain(cell)}
   else expect(visible,line).toContain(normalize(line));
  }
  expect(study.sections.map(s=>s.chapter.title)).toEqual([...approvedNarrative.matchAll(/^## \d{2} — (.+)$/gm)].map(m=>m[1]));
  expect(text).not.toMatch(/AI[- ]assist|ChatGPT|Claude|Codex|Copilot|reverse.engineer|reconstruct|pixel.compar|screenshot.extract/i);
 });
 it('tells the approved story: a short version and fourteen chapters',()=>{expect(study.sections.map(s=>s.chapter.number)).toEqual([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14])});
 it('uses every scene, and has six decisions',()=>{
  expect(new Set(all.flatMap(b=>b.k==='scene'&&b.scene.type==='project'?[b.scene.id]:[]))).toEqual(new Set(Object.keys(scenes)));expect(all.filter(b=>b.k==='decision')).toHaveLength(6);
 });
 it('has every picture it names, including those inside scenes',()=>{
  const ids=[...all.flatMap(b=>b.k==='fig'?b.items.map(i=>i.id):[]),...study.storyData!.demo.journeys.flatMap(j=>j.steps.map(s=>s.id))];for(const id of ids){expect(study.storyData!.pictures[id],id).toBeDefined();expect(exists(id),id).toBe(true)}
  const drawn=[...sceneCode.matchAll(/<Crop[^>]*?id="(\w+)"/g)].map(m=>m[1]);expect(drawn.length).toBeGreaterThan(8);for(const id of [...drawn,'bizDone','addrDone','id','cam','ready','tr','amt','pin','paid','tr2','home','scan','pay','ok'])expect(exists(id),id).toBe(true);
 });
 it('claims the confirmed role only, with no invented results',()=>{
  expect(study.role).toBe('Senior UX/UI Designer');expect(text).toMatch(/worked with the developers who built/);
  expect(text).not.toMatch(/I (built|coded|developed|engineered)|usability test(s|ing) (showed|found)|conversion (rate|rose)|WCAG[^.]{0,20}compliant|Oder Devices/i);
 });
});
describe('eZiTransact prototype',()=>{
 it('offers only devices and journeys that exist',()=>{
  expect(prototype.devices.map(d=>d.kind)).toEqual(['desktop','mobile']);expect(journeysFor(prototype,'desktop').map(j=>j.id)).toEqual(['signup','epay','express','send']);expect(journeysFor(prototype,'mobile').map(j=>j.id)).toEqual(['qr']);expect(firstDevice(prototype,800).kind).toBe('desktop');
  for(const d of prototype.devices)for(const j of journeysFor(prototype,d.kind))expect(j.start[d.kind].poster).toMatch(/\.webp/);
 });
 it('names no private file, and uses the shared copy',()=>{expect(text).not.toMatch(/AqJKCGOzWxctk0Qmbb147c/);expect(prototype.fileKey).toMatch(/^\w{22}$/);expect(prototype.waiting).toBeUndefined()});
});
describe('the tile wall',()=>{
 const view={height:wallView(1.6),width:wallView(1.6)*1.6,portrait:false},tiles=tileStarts();
 it('ends as one dashboard with no gaps, every piece turned over',()=>{
  const inner=tiles.filter(t=>!t.frame);expect(inner).toHaveLength(70);
  for(const t of inner){const p=tilePose(t,1,view);expect(p.tilt).toBeCloseTo(Math.PI);expect(p.spin).toBeCloseTo(0);expect(p.size).toBeCloseTo(1);expect(p.x).toBeCloseTo((t.column+.5)*.144-wall.width/2)}
  for(const t of tiles.filter(t=>t.frame))expect(tilePose(t,1,view).tilt).toBeCloseTo(0);
 });
 it('locks each tile before it turns, and looks the same every time',()=>{for(const t of tiles){const p=tilePose(t,.47,view);if(p.tilt>.2)expect(p.size).toBeCloseTo(1,1)}expect(tileStarts()).toEqual(tiles)});
});
