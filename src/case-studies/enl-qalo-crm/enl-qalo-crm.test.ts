import {describe,expect,it} from 'vitest';
import story from './story.json';
import {study,scenes} from './study';
import {chooseDemoUrl,figmaKey,prototype} from './prototype';
import sceneCode from './scenes.tsx?raw';
import studyCode from './study.ts?raw';
import prototypeCode from './prototype.ts?raw';
import stageCode from './createDualityStage.ts?raw';
import styles from './crm.css?raw';
// Phases 13.6–13.7. The study tells the twelve-chapter senior story, places every scene once, and exposes nothing private.
const source=[sceneCode,studyCode,prototypeCode,stageCode,styles,JSON.stringify(story)].join('\n');
const files=new Set(Object.keys(import.meta.glob('./assets/story/*.webp')).map(f=>f.slice('./assets/story/'.length)));
type Raw={k:string;name?:string};
const sceneNames=(story.chapters as {blocks:Raw[]}[]).flatMap(c=>c.blocks).filter(b=>b.k==='scene').map(b=>b.name!);
describe('eNL × Qalo CRM study',()=>{
 it('tells the story in the twelve approved chapters, in order',()=>{
  expect(study.sections.map(s=>s.chapter!.number)).toEqual([...Array(12).keys()].map(n=>n+1));
  expect(study.sections.map(s=>s.id)).toEqual(['pitch','product','challenge','ownership','architecture','decisions','operations','visual-language','engineering','outcomes','experience','reflection']);
  expect(study.prototype!.before).toBe('reflection');
 });
 it('carries the approved identity and opening',()=>{
  expect(study.headingLines).toEqual(['eNL × Qalo CRM.']);
  expect(study.summary).toBe('Two organisations. One shared workspace.');
  expect(study.role).toBe('Senior UX/UI Developer & Frontend Engineer');
  expect(study.opening.action).toBe('Discover the experience');
  expect(study.opening.devices).toEqual([]);
  expect(study.storyData!.close.statement).toBe('Two organisations.\nOne architecture.\nAn experience designed to scale.');
 });
 it('has no statistics dump, no At a glance section and no internal references',()=>{
  const text=JSON.stringify(story.chapters);
  expect(text).not.toMatch(/\*\*Scale:|Experience it: the interactive|At a glance|In one minute/);
  expect(text).not.toMatch(/Phase \d|phase13|\.md\b|939c4e8|\b(Nov|Dec)\b/);
  expect(text).not.toMatch(/603 components|392-screen/);
 });
 it('marks every one of the seven decisions by its basis',()=>{
  const decisions=story.decisions as {basis:string;source:string;tradeoff:string}[];
  expect(decisions).toHaveLength(7);
  for(const d of decisions){expect(['record','retro']).toContain(d.basis);expect(d.tradeoff.length).toBeGreaterThan(20);expect(d.source.length).toBeGreaterThan(10)}
 });
 it('places every approved scene once, and each has a component',()=>{
  expect(new Set(sceneNames).size).toBe(sceneNames.length);
  expect([...sceneNames].sort()).toEqual(Object.keys(scenes).sort());
  expect(study.sections.at(-1)!.story!.blocks.at(-1)).toMatchObject({k:'scene',scene:{id:'closing'}});
 });
 it('only shows pictures that exist, each with a description',()=>{
  for(const [id,p] of Object.entries(story.pictures as Record<string,{alt:string}>)){expect(files.has(`${id}.webp`),id).toBe(true);expect(p.alt.length,id).toBeGreaterThan(3)}
  for(const id of source.matchAll(/(?:Img id=|picture\()['"]([a-z0-9-]+)['"]/g))expect(files.has(`${id[1]}.webp`),id[1]).toBe(true);
 });
 it('keeps the one demonstration notice and claims nothing it cannot show',()=>{
  expect(prototype.notice).toBe('Interactive design prototype · Demonstration data');
  expect(source).not.toMatch(/fictional|pixel-perfect|WCAG|fully responsive/i);
  expect(source).toMatch(/not that the application is secure/);
 });
 it('names no private Figma file, account or password',()=>{
  // No Figma file key of any kind is written in the study: the public copy's key arrives through VITE_CRM_FIGMA_KEY.
  expect(source).not.toMatch(/figma\.com\/(file|design|proto)\/|\b(?=[A-Za-z0-9]*\d)(?=[A-Za-z0-9]*[a-z])(?=[A-Za-z0-9]*[A-Z])[A-Za-z0-9]{22}\b/);
  expect(source).not.toMatch(/enlbank\.co\.za|supabase\.co/i);
  expect(source).not.toMatch(/password\s*[:=]\s*['"][^'"]+['"]/i);
  expect(figmaKey).toBe('');expect(prototype.waiting).toMatch(/^Local preview/);
 });
 it('links a production build only to a public address, never to this computer',()=>{
  expect(chooseDemoUrl(true)).toBe('http://127.0.0.1:5322/demo');
  expect(chooseDemoUrl(false)).toBe('');
  for(const url of ['http://127.0.0.1:5322/demo','https://localhost/demo','https://[::1]:5322/demo','https://demo.localhost/','http://example.com/demo','javascript:alert(1)','https://192.168.1.2/demo','https://10.0.0.2/demo','https://172.16.0.1/demo','https://[fc00::1]/demo','https://2130706433/demo','https://user:pass@example.com/demo','https://demo.example.com:5322/demo'])expect(chooseDemoUrl(false,url),url).toBe('');
  expect(chooseDemoUrl(false,' https://crm-demo.example.com/demo ')).toBe('https://crm-demo.example.com/demo');
 });
});
