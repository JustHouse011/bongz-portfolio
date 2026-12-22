import {useEffect,useLayoutEffect,useMemo,useRef,useState,type RefObject} from 'react';
import {ArrowDown,ArrowUpRight} from 'lucide-react';
import {AnimatedHeading} from '../components/typography/AnimatedHeading';
import {Header} from '../components/navigation/Header';
import {CustomCursor} from '../components/motion/CustomCursor';
import {ScrollIndicator} from '../components/hero/ScrollIndicator';
import {ExpertiseCanvas} from '../components/expertise/ExpertiseCanvas';
import {expertisePaths} from '../components/expertise/ExpertisePaths';
import {expertiseCode,expertiseCodeFiles,expertiseDisciplines,expertiseGold} from '../config/expertise';
import {heroTypography} from '../config/typography';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {useInViewport} from '../hooks/useInViewport';
import {usePageTransition} from '../hooks/usePageTransition';
import {useSmoothScroll} from '../providers/SmoothScrollProvider';
import {useExpertiseScroll,type ExpertiseMotion} from '../hooks/useExpertiseScroll';
import '../styles/expertise.css';

const drawings=expertisePaths();
function ExpertiseHeading({text,id,hero=false,root,paused}:{text:readonly string[];id:string;hero?:boolean;root:RefObject<HTMLElement|null>;paused:boolean}){
  const holder=useRef<HTMLDivElement>(null),section=useRef<HTMLElement|null>(null),visible=useInViewport(holder);
  useLayoutEffect(()=>{section.current=holder.current?.closest('section')??root.current;return()=>{section.current=null}},[root]);
  const options=useMemo(()=>({...heroTypography,as:hero?'h1' as const:'h2' as const,text,variant:'static' as const,delay:0,magneticTranslation:5,maxTranslation:{x:3,y:5},maxRotation:1.5,scroll:false}),[text,hero]);
  return <div ref={holder}><AnimatedHeading options={options} id={id} focusable className={hero?'expertise-headline':'expertise-heading heading-adaptive'} scopeRef={section} ready paused={paused||!visible}/></div>;
}
const heroLines=['BEYOND DESIGN.','BEYOND CODE.','BEYOND LIMITS.'];
const finaleLines=["I DON'T JUST DESIGN.","I DON'T JUST CODE.",'I CREATE SOLUTIONS.'];
export default function ExpertisePage(){
  const root=useRef<HTMLElement>(null),motion=useRef<ExpertiseMotion>({target:0,scroll:0,velocity:0,tops:[],paused:false});
  const reduced=useReducedMotion(),[menuOpen,setMenuOpen]=useState(false);
  const {busy}=usePageTransition(),{setLocked,scrollTo}=useSmoothScroll();
  useExpertiseScroll(root,motion,reduced);
  useEffect(()=>{if(busy)return;const frame=requestAnimationFrame(()=>root.current?.querySelector('h1')?.focus({preventScroll:true}));return()=>cancelAnimationFrame(frame)},[busy]);
  useEffect(()=>{setLocked(menuOpen||busy);return()=>{if(document.documentElement.dataset.creativeEngine!=='active')setLocked(false)}},[menuOpen,busy,setLocked]);
  const explore=(event:React.MouseEvent<HTMLAnchorElement>)=>{event.preventDefault();scrollTo('#graphic-design',{onComplete:()=>document.getElementById('graphic-design-title')?.focus({preventScroll:true})})};
  return <>
    <Header open={menuOpen} onOpen={()=>setMenuOpen(true)} onClose={()=>setMenuOpen(false)}/>
    <main ref={root} className="expertise-page" style={{'--expertise-gold':expertiseGold} as React.CSSProperties} inert={menuOpen}>
      <ExpertiseCanvas root={root} motion={motion} reduced={reduced} paused={menuOpen||busy}/>
      <div className="expertise-grid" aria-hidden="true"/>
      <section className="expertise-section expertise-hero" data-expertise-section aria-labelledby="expertise-title">
        <div className="expertise-copy">
          <p className="expertise-eyebrow">02 <span>—</span> EXPERTISE &amp; CAPABILITIES</p>
          <ExpertiseHeading text={heroLines} id="expertise-title" hero root={root} paused={menuOpen||busy}/>
          <p className="expertise-description">Where creativity, technology and engineering converge to create meaningful digital experiences.</p>
          <a className="expertise-explore" href="#graphic-design" onClick={explore}>EXPLORE MY EXPERTISE <ArrowDown size={15}/></a>
          <p className="expertise-footnote">CREATIVE THINKING. PRECISE EXECUTION.</p>
        </div>
        <figure className="expertise-illustration" aria-label="Creative brain, crossed precision pen and pencil, with architectural construction lines">
          <FallbackDrawing index={0}/><figcaption>THE CREATIVE MIND <span>FIG. 00</span></figcaption>
        </figure>
        <ScrollIndicator active running={!menuOpen&&!busy} targetId="graphic-design" label="Explore my expertise"/>
      </section>
      {expertiseDisciplines.map((discipline,index)=><section key={discipline.id} id={discipline.id} className="expertise-section expertise-discipline" data-expertise-section aria-labelledby={`${discipline.id}-title`}>
        <div className="expertise-copy">
          <p className="expertise-section-number">0{index+1}<span> / DISCIPLINE</span></p>
          <ExpertiseHeading text={discipline.title} id={`${discipline.id}-title`} root={root} paused={menuOpen||busy}/>
          <p className="expertise-description">{discipline.description}</p>
          <ul className="expertise-capabilities">{discipline.capabilities.map(capability=><li key={capability}>{capability}</li>)}</ul>
        </div>
        <figure className="expertise-illustration" aria-label={discipline.name+' technical line illustration'}>
          <FallbackDrawing index={index+1}/>{index===2&&<pre className="expertise-fallback-code"><code>{expertiseCode}</code></pre>}<figcaption>{discipline.caption}<span>FIG. 0{index+1}</span></figcaption>
        </figure>
      </section>)}
      <div className="expertise-editor-annotations" aria-label="Illustrative React and TypeScript source code">
        <div className="expertise-editor-tabs" aria-hidden="true">{expertiseCodeFiles.map((file,index)=><span key={file.name} data-tab={index}>{file.name}</span>)}</div>
        <div className="expertise-code-viewport">{expertiseCodeFiles.map((file,fileIndex)=>{
          let offset=0;
          return <pre className="expertise-live-code" data-editor-index={fileIndex} key={file.name} aria-label={file.name}><code>{file.code.split('\n').map((line,index)=>{
            const start=offset;offset+=line.length+1;
            return <span className="expertise-code-line" key={index} data-code-start={start} data-code-length={line.length} style={{width:`${Math.max(1,line.length)}ch`}}>{line.split(/(\b(?:import|from|export|type|interface|const|return|async|await|if|throw|new|true|false|function|string|boolean)\b|'[^']*'|"[^"]*")/g).map((part,i)=>i%2?<em key={i}>{part}</em>:part)}<br/></span>;
          })}</code></pre>;
        })}
        <i className="expertise-code-cursor" aria-hidden="true"/></div>
      </div>
      <div className="expertise-annotations expertise-architecture-annotations" aria-hidden="true">
        {[[17.2,23.8,'WEB CLIENT'],[82.8,23.8,'MOBILE CLIENT'],[50,43,'API GATEWAY'],[16.8,66.7,'AUTH'],[50,66.7,'SERVICES'],[82.8,66.7,'BUSINESS LOGIC'],[31.7,85,'DATA STORE'],[68.3,85,'DATABASE'],[50,8,'CLOUD']].map(([x,y,label])=><span key={label} style={{left:`${x}%`,top:`${y}%`}}>{label}</span>)}
      </div>
      <div className="expertise-annotations expertise-software-services" aria-hidden="true">{['React UI','API','Services','Database'].map((label,index)=><span key={label} style={{left:`${17+index*23.5}%`,top:'86%'}}>{label}</span>)}</div>
      <div className="expertise-annotations expertise-file-annotations" aria-hidden="true">{['src/','App.tsx','types.ts','api.ts','components/','hooks/','tests/','styles/','package.json'].map((label,index)=><span key={label} style={{left:'14.2%',top:`${24.7+index*4.66}%`}}>{label}</span>)}</div>
      <section className="expertise-section expertise-finale" id="creative-dna" data-expertise-section aria-labelledby="creative-dna-title">
        <div className="expertise-copy">
          <p className="expertise-eyebrow">FIVE DISCIPLINES. ONE CREATIVE MIND.</p>
          <ExpertiseHeading text={finaleLines} id="creative-dna-title" root={root} paused={menuOpen||busy}/>
          <p className="expertise-finale-cta">LET'S BUILD SOMETHING MEANINGFUL. <ArrowUpRight size={20}/></p>
          <ul className="expertise-dna-list">{expertiseDisciplines.map((discipline,index)=><li key={discipline.id}><span>0{index+1}</span>{discipline.name}</li>)}</ul>
        </div>
        <figure className="expertise-illustration expertise-logo-figure" aria-label="The original Bongz monogram, formed from the five disciplines">
          <img className="expertise-fallback" src="/images/logo/bongz-logo.svg" alt=""/>
          <figcaption>THE CREATIVE DNA<span>FIG. 06</span></figcaption>
        </figure>
      </section>
      <footer className="expertise-footer"><span>DESIGN. CODE. CREATE.</span><span>BONGANI NOMBAMBA</span></footer>
    </main>
    <CustomCursor/>
  </>;
}
function FallbackDrawing({index}:{index:number}){return <svg className="expertise-fallback" viewBox="0 0 600 600" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">{drawings[index].map((path,i)=><path key={i} d={path.d} stroke={path.white?'white':undefined} strokeWidth={path.tier===0?2.5:path.tier===1?1.5:.8} opacity={path.tier===3?.2:path.tier===2?.45:1}/>)}</svg>}
