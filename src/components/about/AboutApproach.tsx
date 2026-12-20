import {useEffect,useRef} from 'react';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {approachPhase} from './livingLineMotion';
import {MobileThought} from './MobileThought';
export const approachPrinciples=[
 {title:'Understand before designing.',description:'Identify the root problem. Understand the people, the business and the constraints.'},
 {title:'Design systems, not just screens.',description:'Build scalable, consistent and purposeful digital experiences.'},
 {title:'Engineer with intent.',description:'Translate strategic design decisions into robust, accessible and maintainable products.'},
 {title:'Measure what matters.',description:'Validate solutions through feedback, usability, performance and business outcomes.'},
];
export function AboutApproach({reduced}:{reduced:boolean}){const ref=useRef<HTMLElement>(null);useEffect(()=>{const section=ref.current,root=section?.closest('.about-page');if(!section||!root)return;const update=()=>{if(root.getAttribute('data-about-engine')!=='fallback')return;const items=[...section.querySelectorAll<HTMLElement>('.about-principle')],centres=items.map(e=>{const b=e.getBoundingClientRect();return b.top+scrollY+b.height/2}),active=Math.round(approachPhase(scrollY,innerHeight,centres));items.forEach((e,i)=>{e.dataset.active=String(i===active);if(i===active)e.setAttribute('aria-current','step');else e.removeAttribute('aria-current')})};const trigger=ScrollTrigger.create({trigger:section,start:'top bottom',end:'bottom top',onUpdate:update,onRefresh:update}),observer=new MutationObserver(update);observer.observe(root,{attributes:true,attributeFilter:['data-about-engine']});update();return()=>{trigger.kill();observer.disconnect()}},[]);return <section ref={ref} className="about-approach about-dark-section" id="approach" aria-labelledby="approach-title">
 <header className="about-approach-heading"><p className="about-section-label">MY APPROACH <span>HOW I THINK &amp; BUILD</span></p><h2 id="approach-title">Solve the problem.{' '}<br/><span>Not just the interface.</span></h2></header>
 <div className="about-approach-grid"><div className="about-principles">{approachPrinciples.map((p,i)=><article className="about-principle" data-principle={i} key={p.title}><span className="approach-number" aria-hidden="true">0{i+1}</span><div><h3>{p.title}</h3><p>{p.description}</p></div></article>)}<p className="approach-keywords">STRATEGY / DESIGN / ENGINEERING / IMPACT</p></div>
 <figure className="about-approach-art" aria-label="The Architecture of Thought: modular structures become a connected architectural system"><div className="about-approach-visual"><img className="about-architecture-fallback" src="/images/about/thought-architecture.svg" alt="" aria-hidden="true"/><MobileThought key={reduced?'static':'animated'}/></div><figcaption>THE ARCHITECTURE OF THOUGHT<br/><span>27 MODULES · ONE CONNECTED SYSTEM</span></figcaption></figure></div>
 </section>}



