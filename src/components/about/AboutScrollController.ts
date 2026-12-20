import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {aboutStage,type AboutRect} from './aboutMotion';
import {approachPhase} from './livingLineMotion';
import {choreographyAnchors,choreographyState,handoverProgress,directedWindows,type HandoverWindow,type ChoreographyState} from './GoldenThreadDirector';
export function createAboutScroll(root:HTMLElement){
 const selectors=['.about-hero','.about-philosophy','.about-experience','.about-marquee','.about-nerd-visual','.about-approach','.about-closing'];
 const state={scroll:scrollY,velocity:0,stage:0,approachProgress:0,handovers:new Array<number>(6).fill(0),windows:[] as HandoverWindow[],choreography:new Array<ChoreographyState>(7).fill('entering'),principleCentres:[] as number[],approachGrid:{x:0,y:0,width:1,height:1},approachVisual:{x:0,y:0,width:1,height:1},approachArt:{height:1,stickyTop:null as number|null},centres:[] as number[],rects:[] as AboutRect[],tools:[] as AboutRect[],headings:[] as AboutRect[],portrait:{x:0,y:0,width:1,height:1},pencil:{x:0,y:0,width:1,height:1},pencilSupport:{x:0,y:0,width:1,height:1},counter:{x:0,y:0,width:1,height:1},version:0};
 const rect=(el:Element):AboutRect=>{const b=el.getBoundingClientRect();return{x:b.left,y:b.top+scrollY,width:b.width,height:b.height}};
 const layoutRect=(el:HTMLElement):AboutRect=>{const parent=el.offsetParent as HTMLElement|null;if(!parent)return rect(el);const b=parent.getBoundingClientRect();return{x:b.left+parent.clientLeft+el.offsetLeft,y:b.top+parent.clientTop+el.offsetTop+scrollY,width:el.offsetWidth,height:el.offsetHeight}};
 const measure=()=>{
  // Measure natural document positions: a stuck sticky band would otherwise report its pinned position.
  // The stylesheet decides whether the art is a sticky band (single column); read it with inline overrides cleared.
  const art=root.querySelector<HTMLElement>('.about-approach-art'),inlinePosition=art?.style.position??'',inlineTop=art?.style.top??'';
  if(art){art.style.position='';art.style.top=''}
  const artStyle=art?getComputedStyle(art):undefined;
  state.approachArt={height:art?.offsetHeight??1,stickyTop:artStyle&&artStyle.position==='sticky'?parseFloat(artStyle.top)||0:null};
  if(art){art.style.position='relative';art.style.top='auto'}
  state.rects=selectors.map(s=>rect(root.querySelector(s)!));
  state.centres=state.rects.map(b=>b.y+b.height/2);
  // Layout geometry (offsets ignore transforms), so the scroll-driven card entrance never shifts the WebGL tool links.
  state.tools=Array.from(root.querySelectorAll<HTMLElement>('.about-tech-item')).map(layoutRect);
  state.principleCentres=Array.from(root.querySelectorAll('.about-principle')).map(el=>{const b=rect(el);return b.y+b.height/2});state.approachGrid=rect(root.querySelector('.about-approach-grid')!);state.approachVisual=rect(root.querySelector('.about-approach-visual')!);
  state.headings=Array.from(root.querySelectorAll('.about-hero-heading .headline-line')).map(rect);
  state.portrait=rect(root.querySelector('.about-portrait')!);state.pencil=rect(root.querySelector('.about-pencil')!);state.pencilSupport=rect(root.querySelector('.about-philosophy-support')!);state.counter=rect(root.querySelector('[data-experience-counter]')!);
  if(art){art.style.position=inlinePosition;art.style.top=inlineTop}
  state.windows=directedWindows(choreographyAnchors(state.rects,state.pencil,state.counter,state.approachGrid,state.approachVisual),innerHeight,state.principleCentres[3]);state.version++;update();
 };
 const update=()=>{state.scroll=scrollY;state.stage=aboutStage(scrollY,innerHeight,state.centres);state.approachProgress=approachPhase(scrollY,innerHeight,state.principleCentres);state.windows.forEach((w,i)=>{state.handovers[i]=handoverProgress(scrollY,w)});state.choreography.forEach((_,i)=>{state.choreography[i]=choreographyState(i?state.handovers[i-1]:1,i<6?state.handovers[i]:0)})};
 const trigger=ScrollTrigger.create({trigger:root,start:'top top',end:'bottom bottom',onUpdate:self=>{state.velocity=Math.max(-2,Math.min(2,self.getVelocity()/2500));update()},onRefresh:measure});
 const observer=new ResizeObserver(measure);observer.observe(root);window.addEventListener('resize',measure);document.fonts.addEventListener('loadingdone',measure);measure();
 return{state,dispose(){trigger.kill();observer.disconnect();window.removeEventListener('resize',measure);document.fonts.removeEventListener('loadingdone',measure)}};
}
