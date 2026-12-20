import {lazy} from 'react';
import type {CaseStudy,StoryBlock,StoryChapter,StoryData} from '../types';
import story from './story.json';
import dashboard from './assets/story/dash.webp';
import {prototype} from './prototype';
/**
 * The text approved on 19 December 2026 (Phase 11.2), turned into story.json by scripts/phase114/build.py.
 * scripts/phase118/editorial.mjs then applies the final wording of Phase 11.8.
 * The scenes follow the storyboard approved the same day (Phase 11.3).
 */
const part=(name:keyof typeof import('./scenes'))=>lazy(async()=>({default:(await import('./scenes'))[name]}));
export const scenes={row:part('TileRow'),ecosystem:part('EcosystemScene'),paper:part('PaperScene'),menu:part('MenuScene'),question:part('QuestionScene'),shape:part('ShapeScene'),dashboard:part('DashboardScene'),payment:part('PaymentScene'),hand:part('HandScene'),drift:part('DriftScene'),wall:part('WallScene')};
type Raw={k:string;name?:string;visual?:Raw};
const scene=(b:Raw):StoryBlock=>{const Scene=scenes[b.name as keyof typeof scenes];if(!Scene)throw Error(`No scene named ${b.name}`);return{k:'scene',scene:{type:'project',id:b.name!,Scene}}};
const block=(b:Raw):StoryBlock=>b.k==='scene'?scene(b):b.k==='decision'&&b.visual?.k==='scene'?{...b,visual:scene(b.visual)} as StoryBlock:b as StoryBlock;
const chapters=story.chapters as unknown as (Omit<StoryChapter,'blocks'>&{blocks:Raw[]})[];
const storyData:StoryData={
 pictures:story.pictures as StoryData['pictures'],diagrams:{},demo:{title:'Follow the journeys step by step',journeys:story.demo},uncropped:['system-top','system-components','before-after'],
 close:{statement:'Complexity is often unavoidable.\nConfusion should not be.',label:'Next project',title:'Qalo & eNL CRM'},
 files:()=>import('./storyFiles'),
};
export const study:CaseStudy={
 id:'ezitransact',index:'02',title:'eZiTransact',headingLines:['eZiTransact.'],
 summary:'One account for every way a shop gets paid.',role:'Senior UX/UI Designer',platform:'Merchant portal, desktop and phone',
 field:{base:'#0a0a0a',light:'#1b1b1f'},
 opening:{context:'Merchant payments, product design and visual identity',statement:'Many separate parts. One account.',disclosure:'Built and launched',
  devices:[{kind:'desktop',label:'Desktop',width:1440,height:1024,src:dashboard,alt:story.meta.hero}],
  picture:'Loose tiles that turn into the eZiTransact dashboard',stage:()=>import('./createTileStage').then(m=>m.createTileStage)},
 sections:chapters.map(c=>({id:c.id,nav:c.nav,chapter:{number:+c.n,title:c.title,blocks:[]},story:{...c,blocks:c.blocks.map(block)}})),
 storyData,prototype:{before:'experience',config:prototype},
};
