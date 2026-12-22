import {DualityExperience} from '../../pages/CrmDualityPolish';
import {lazy} from 'react';
import type {CaseStudy,StoryBlock,StoryChapter,StoryData} from '../types';
import {ease} from '../../components/case-study/openingTimeline';
import story from './story.json';
import {figmaKey,prototype} from './prototype';
/**
 * Phase 13.7. The senior editorial reconstruction: twelve chapters written in scripts/phase137/build.py (which also holds the
 * seven decisions) and generated into story.json. The scenes are the approved Phase 13.4 storyboard scenes, rearranged.
 */
const part=(name:keyof typeof import('./scenes'))=>lazy(async()=>({default:(await import('./scenes'))[name]}));
export const scenes={
 complexity:part('ComplexityScene'),chain:part('ChainScene'),roles:part('RolesScene'),workspace:part('WorkspaceScene'),iaTree:part('IaTreeScene'),
 architecture:part('ArchitectureScene'),assembly:part('AssemblyScene'),journey:part('JourneyScene'),gallery:part('GalleryScene'),glass:part('GlassScene'),
 designSystem:part('DesignSystemScene'),parity:part('ParityScene'),engineering:part('EngineeringScene'),validation:part('ValidationScene'),
 responsive:part('ResponsiveScene'),experiences:part('ExperiencesScene'),closing:part('ClosingScene'),decisions:part('DecisionsScene'),
};
type Raw={k:string;name?:string};
const block=(b:Raw):StoryBlock=>{
 if(b.k!=='scene')return b as StoryBlock;
 const Scene=scenes[b.name as keyof typeof scenes];if(!Scene)throw Error(`No scene named ${b.name}`);
 return{k:'scene',scene:{type:'project',id:b.name!,Scene}};
};
const chapters=story.chapters as unknown as (Omit<StoryChapter,'blocks'>&{blocks:Raw[]})[];
const storyData:StoryData={
 pictures:story.pictures as StoryData['pictures'],diagrams:{},demo:{title:'',journeys:[]},uncropped:['shell-compare'],
 close:{statement:'Two organisations.\nOne architecture.\nAn experience designed to scale.',label:'',title:''},
 files:()=>import('./storyFiles'),
};
export const study:CaseStudy={
 id:'enl-qalo-crm',index:'03',title:'eNL × Qalo CRM',headingLines:['eNL × Qalo CRM.'],
 summary:'Two organisations. One shared workspace.',role:'Senior UX/UI Developer & Frontend Engineer',platform:'Enterprise CRM · desktop, tablet and phone',
 field:{base:'#140b1d',light:'#3a1658'},
 opening:{Experience:DualityExperience,context:'Designing and engineering a unified CRM for two organisations with distinct identities, operational requirements and customer support environments.',
  statement:'eNL Mutual Bank and Qalo Ya Afrika, on one shared shell.',disclosure:'Frontend delivered and handed over',action:'Discover the experience',
  // No still devices: the stage loads the two dashboards itself, and without WebGL the pitch sits over the brand field alone.
  devices:[],
  picture:'The eNL and Qalo identities, their sign-in pages, the shared shell and the two real dashboards',
  // The pitch is readable on arrival and leaves before any brand imagery arrives; the caption closes the reveal.
  frame:p=>({title:1-ease(.04,.16,p),field:1-ease(.04,.2,p),elevation:ease(.2,.5,p),caption:ease(.82,.94,p),dimensions:0})},
 sections:chapters.map(c=>({id:c.id,nav:c.nav,chapter:{number:+c.n,title:c.title,blocks:[]},story:{...c,blocks:c.blocks.map(block)}})),
 // The viewer appears in production only once the verified public copy's key is given (Phase 13.8); development keeps its preview.
 storyData,prototype:import.meta.env.DEV||figmaKey?{before:'reflection',config:prototype}:undefined,
};
