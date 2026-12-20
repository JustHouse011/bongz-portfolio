// Exact fill from public/images/logo/bongz-logo.svg. Do not substitute the older UI gold.
export const expertiseGold = '#FFB912';
export const expertiseDisciplines = [
  {id:'graphic-design',title:['GRAPHIC DESIGN &','VISUAL COMMUNICATION.'],name:'Graphic Design & Visual Communication',description:'Brand identity, typography, art direction, editorial design, digital and print communication, visual storytelling and creative direction.',capabilities:['Brand Identity','Typography','Art Direction','Editorial Design','Digital & Print Communication','Visual Storytelling','Creative Direction'],caption:'01 / FORM, TYPE & MEANING'},
  {id:'product-design',title:['PRODUCT DESIGN &','UX/UI.'],name:'Product Design & UX/UI',description:'User experience strategy, interface design, interaction design, design systems, prototyping and human-centred digital experiences.',capabilities:['UX Strategy','Interface Design','Interaction Design','Design Systems','Prototyping','Human-centred Experiences'],caption:'02 / DESIGNED AROUND PEOPLE'},
  {id:'frontend-engineering',title:['FRONTEND','ENGINEERING.'],name:'Frontend Engineering',description:'React, TypeScript, responsive application development, component architecture, frontend performance, accessibility, API integration and interactive web experiences.',capabilities:['React','TypeScript','Responsive Applications','Component Architecture','Frontend Performance','Accessibility','API Integration','Interactive Web Experiences'],caption:'03 / IDEAS, EXPRESSED IN CODE'},
  {id:'digital-architecture',title:['DIGITAL SOLUTIONS','ARCHITECTURE.'],name:'Digital Solutions Architecture',description:'Enterprise platforms, digital banking, fintech solutions, system integration, scalable application architecture and digital transformation.',capabilities:['Enterprise Platforms','Digital Banking','Fintech Solutions','System Integration','Scalable Application Architecture','Digital Transformation'],caption:'04 / CONNECTED BY INTENTION'},
  {id:'creative-technology',title:['CREATIVE TECHNOLOGY','& INNOVATION.'],name:'Creative Technology & Innovation',description:'Three.js, WebGL, GLSL shaders, generative design, computational graphics, interactive experiences, motion design and emerging technologies.',capabilities:['Three.js','WebGL','GLSL Shaders','Generative Design','Computational Graphics','Interactive Experiences','Motion Design','Emerging Technologies'],caption:'05 / EXPERIMENT. DISCOVER. CREATE.'},
] as const;
export const expertiseCodeFiles = [
 {name:'App.tsx',code:`import { useState } from 'react';
import type { Experience } from './types';

export function ExperiencePanel(
  { data }: { data: Experience },
) {
  const [active, setActive] = useState('design');
  return (
    <section aria-label="Creative DNA">
      {data.capabilities.map(capability => (
        <button key={capability}
          aria-pressed={active === capability}
          onClick={() => setActive(capability)}>
          {capability}
        </button>
      ))}
    </section>
  );
}`},
 {name:'types.ts',code:`export type Capability =
  | 'design'
  | 'engineering'
  | 'creative technology';

export interface Experience {
  id: string;
  capabilities: Capability[];
  ready: boolean;
}

export const experience: Experience = {
  id: 'creative-dna',
  capabilities: ['design', 'engineering'],
  ready: true,
};`},
 {name:'api.ts',code:`import type { Experience } from './types';

export async function loadExperience(
  signal?: AbortSignal,
): Promise<Experience> {
  const response = await fetch('/api/experience', { signal });
  if (!response.ok) {
    throw new Error('Experience unavailable');
  }
  const data: Experience = await response.json();
  return data;
}`},
] as const;
export const expertiseCode = expertiseCodeFiles[0].code;
/** Section tops, rather than assumed viewport heights, support responsive content. */
export function expertiseStage(scroll:number,tops:readonly number[]){
  if(tops.length<2)return 0;
  for(let i=0;i<tops.length-1;i++)if(scroll<tops[i+1])return i+Math.max(0,Math.min(1,(scroll-tops[i])/Math.max(1,tops[i+1]-tops[i])));
  return tops.length-1;
}
export const morphEase=(progress:number)=>{const t=Math.max(0,Math.min(1,(progress-.08)/.84));return t*t*(3-2*t)};
