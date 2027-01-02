import {describe,expect,it} from 'vitest';
import {caseStudies,isCaseStudyAvailable} from './registry';
import {study} from './enl-mutual-bank/study';
import {internal} from './enl-mutual-bank/internal';
import {study as ezitransact} from './ezitransact/study';
import sceneCode from './ezitransact/scenes.tsx?raw';
import type {StoryBlock} from './types';
const publicText=JSON.stringify(study),blocks=study.sections.flatMap(s=>s.story!.blocks);
const all=(list:StoryBlock[]):StoryBlock[]=>list.flatMap((b):StoryBlock[]=>b.k==='decision'?[b,b.visual]:[b]);
const files=new Set(Object.keys(import.meta.glob(['./enl-mutual-bank/assets/story/*.webp','./enl-mutual-bank/assets/diagrams/*.svg']))),exists=(file:string)=>files.has(`./enl-mutual-bank/${file}`);
describe('eNL case study content',()=>{
 it('tells the approved story in fifteen chapters',()=>{
  expect(study.sections.map(s=>s.id)).toEqual(['introduction','context','objectives','discovery','approach','architecture','contribution','decisions','experience','system','engineering','validation','outcomes','evaluation','conclusion']);
  expect(study.sections.map(s=>s.chapter.number)).toEqual([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]);
 });
 it('keeps every approved scene, each in the place the storyboard gives it',()=>{
  const scenes=Object.fromEntries(study.sections.map(s=>[s.id,all(s.story!.blocks).flatMap(b=>b.k==='scene'?[b.scene.type]:[])]));
  expect(scenes).toMatchObject({context:['effort','paths','flow'],approach:['credit'],architecture:['routes'],decisions:['frame','facts','track'],experience:['steps'],validation:['ledger']});
 });
 it('has every picture and diagram it names',()=>{
  const data=study.storyData!;
  for(const b of all(blocks)){
   const ids=b.k==='fig'?b.items.map(i=>i.id):b.k==='ann'?[b.id]:[];
   for(const id of ids){expect(data.pictures[id],id).toBeDefined();expect(exists(`assets/story/${id}.webp`),id).toBe(true)}
   if(b.k==='dia')for(const v of['wide','tall'])expect(exists(`assets/diagrams/${b.name}-${v}.svg`),b.name).toBe(true);
  }
  for(const d of data.demo.journeys)for(const s of d.steps)expect(data.pictures[s.id],s.id).toBeDefined();
 });
 it('keeps bank-specific findings out of the public wording',()=>{
  for(const phrase of [/64 of 76/,/clipping/i,/overflow/i,/inline styling/i,/hard-?coded/i,/any 4-digit/i,/Save For Later does not/i,/NaN/])expect(publicText).not.toMatch(phrase);
 });
 it('states the limits of the evidence',()=>{
  for(const phrase of [/runs on simulated banking data/,/research with real customers/,/existing interface foundation/,/retrospective design system documentation based on the original product interfaces/])expect(publicText).toMatch(phrase);
 });
 it('keeps the approved editorial headings and excludes pixel-fidelity presentation',()=>{
  expect(study.sections.map(s=>s.chapter.title)).toEqual(["A unified digital banking experience", "Complex requirements. One coherent experience.", "Designing for moments that matter", "Product strategy & customer intent", "From requirements to experience", "One architecture. Connected services.", "My Role & Contribution", "The decisions behind the experience", "Banking through the customer’s eyes", "A scalable design language", "Design to Code", "Validation & Quality Assurance", "Product outcomes & impact", "Reflection & continuous improvement", "Designed for clarity. Engineered for continuity."]);
  expect(publicText).not.toMatch(/pixel.by.pixel|three.per.cent|fidelity|asset exclusions|reconstruction method/i);
  expect(study.storyData!.diagrams).not.toHaveProperty('fidelity');
 });
 it('keeps preparation-tool references out while preserving factual ownership',()=>{expect(publicText).not.toMatch(/AI[- ]assist|Figma Make|ChatGPT|Claude|Codex|Copilot|artificial intelligence/i)});
 it('claims only what the owner confirmed',()=>{
  expect(publicText).not.toMatch(/I (later )?rebuilt|I set the rules|chose what not to fix|I changed the (prototype|check)|Direction and judgment/);
  const credit=blocks.find(b=>b.k==='scene'&&b.scene.type==='credit');expect(credit?.k==='scene'&&credit.scene.type==='credit'&&credit.scene.items.filter(i=>i.claim).map(i=>i.title)).toEqual(['Customer Portal']);
 });
 it('has nothing left for the owner to confirm',()=>{
  expect(Object.keys(internal.confirm)).toEqual([]);expect(publicText).not.toMatch(/\[C\d\]|"confirm":/);
 });
});
describe('the editorial standard of Phase 11.8',()=>{
 const texts={enl:publicText,ezitransact:JSON.stringify(ezitransact)+sceneCode};
 it('carries no repeated disclaimer, approval wording or note about preparing the portfolio',()=>{
  for(const [name,text] of Object.entries(texts))for(const phrase of [/fictional|fictitious|invented|made-up|dummy|mock data|fake data/i,/for (this|the) portfolio|portfolio-only/i,/demonstration purposes|testing purposes|development preview|internal review|awaiting approval|work in progress/i,/no real money|real transaction|no live banking/i,/not part of the original delivery|reconstructed for/i,/thank you for reading/i])expect(text,name).not.toMatch(phrase);
 });
 it('gives the data notice once in each study, and keeps the design system dated honestly',()=>{
  for(const text of Object.values(texts))expect(text.match(/Demonstration data/g)).toHaveLength(1);
  expect(texts.enl).toMatch(/retrospective(ly)? d(ocumented|esign system documentation)/);expect(texts.ezitransact).toMatch(/retrospective reference drawn from the product interfaces/);expect(texts.ezitransact).toMatch(/separately from the original product delivery/)
 });
 it('ends each study with its closing statement',()=>{
  expect(study.storyData!.close.statement).toBe('Designed for clarity. Engineered for continuity.');expect(ezitransact.storyData!.close.statement).toBe('Complexity is often unavoidable.\nConfusion should not be.');
  for(const s of [study,ezitransact])expect(s.sections.at(-1)!.story!.blocks.at(-1)!.k).toBe('close');
 });
});
// Both studies are published. scripts/phase117/check-release.mjs proves that the production build holds them.
// The CRM study (Phase 13.6) loads in development only; scripts/phase136/check-build.mjs proves a production build leaves it out.
it('only lists studies that really exist',()=>{expect(caseStudies.map(c=>c.path)).toEqual(['/work/enl-mutual-bank','/work/ezitransact','/work/enl-qalo-crm']);expect(isCaseStudyAvailable('/work/enl-qalo-crm')).toBe(import.meta.env.DEV);for(const path of ['/work/enl-mutual-bank','/work/ezitransact'])expect(isCaseStudyAvailable(path),path).toBe(true);expect(isCaseStudyAvailable('/work/qalo-enl-crm')).toBe(false);expect(isCaseStudyAvailable('/work/apricity-hr')).toBe(false)});
