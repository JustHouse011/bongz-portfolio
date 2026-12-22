import {useEditorialReveal} from '../motion/useEditorialReveal';
import {Fragment,useEffect,useRef,useState} from 'react';
import {Header} from '../components/navigation/Header';
import {CustomCursor} from '../components/motion/CustomCursor';
import {CaseStudyOpening} from '../components/case-study/CaseStudyOpening';
import {ChapterNav} from '../components/case-study/ChapterNav';
import {Narrative} from '../components/case-study/Narrative';
import {PlanScene} from '../components/case-study/scenes/ClosingScenes';
import {DeepDive} from '../components/case-study/DeepDive';
import {Story} from '../components/case-study/Story';
import {PrototypeExperience} from '../components/case-study/prototype/PrototypeExperience';
import {usePageTransition} from '../hooks/usePageTransition';
import {useSmoothScroll} from '../providers/SmoothScrollProvider';
import type {LoadedCaseStudy} from '../case-studies/types';
import '../styles/projects.css';
import '../styles/case-study.css';
import '../styles/case-scenes.css';
import '../styles/case-story.css';

/** Shared page for every portfolio case study. All copy and images arrive through the registry. */
export function CaseStudyPage({study,internal:review}:LoadedCaseStudy){
 const [menuOpen,setMenuOpen]=useState(false),[opened,setOpened]=useState<Record<string,boolean>>({}),[showInternal,setShowInternal]=useState(!!review);
 const root=useRef<HTMLElement>(null),{busy,navigate}=usePageTransition(),{setLocked}=useSmoothScroll(),internal=showInternal?review:undefined;
 const detailed=study.sections.filter(s=>s.chapter.detail),everything=detailed.every(s=>opened[s.id]);
 useEffect(()=>{setLocked(menuOpen||busy);return()=>{if(document.documentElement.dataset.creativeEngine!=='active')setLocked(false)}},[menuOpen,busy,setLocked]);
 useEffect(()=>{if(busy)return;const frame=requestAnimationFrame(()=>root.current?.querySelector('h1')?.focus({preventScroll:true}));return()=>cancelAnimationFrame(frame)},[busy]);
 const editorialRoot=useRef<HTMLDivElement>(null);
 useEditorialReveal(editorialRoot,busy||menuOpen);
 const body=(
<div ref={editorialRoot} className="case-body">
    <ChapterNav sections={study.sections}/>
    <div className="case-sections">
     {study.intro&&<p className="case-intro">{study.intro}</p>}
     {detailed.length>0&&<div className="case-level" role="group" aria-label="Reading level">
      <button type="button" aria-pressed={!everything} onClick={()=>setOpened({})}>Main story</button>
      <button type="button" aria-pressed={everything} onClick={()=>setOpened(Object.fromEntries(detailed.map(s=>[s.id,true])))}>With all detail</button>
     </div>}
     {study.sections.map(section=><Fragment key={section.id}>{study.prototype?.before===section.id&&<PrototypeExperience config={study.prototype.config}/>}<section id={section.id} className="case-section" data-tone={section.story?.tone} aria-labelledby={`${section.id}-title`}>
      {(study.intro||section.story)&&<p className="case-chapter">{String(section.chapter.number).padStart(2,'0')}.{section.chapter.label&&` ${section.chapter.label}`}</p>}
      <h2 id={`${section.id}-title`} tabIndex={-1}>{section.chapter.title}</h2>
      {section.story&&study.storyData?<Story blocks={section.story.blocks} data={study.storyData} internal={internal}/>:section.plan?<PlanScene blocks={section.chapter.blocks} measures={section.plan}/>:<Narrative blocks={section.chapter.blocks} level={3} internal={internal} visuals={section.visuals}/>}
      {internal?.notes[section.id]&&<aside className="case-note" aria-label="Internal review note">{internal.notes[section.id].map(note=><p key={note}>{note}</p>)}</aside>}
      {section.chapter.detail&&<DeepDive detail={section.chapter.detail} internal={internal} open={!!opened[section.id]} onToggle={open=>setOpened(old=>!!old[section.id]===open?old:{...old,[section.id]:open})}/>}
     </section></Fragment>)}
     {internal&&Object.keys(internal.confirm).length+internal.approval.length>0&&<aside className="case-note case-ownership" aria-labelledby="case-ownership-title"><h2 id="case-ownership-title">{Object.keys(internal.confirm).length?'For you to confirm before publication':'Still needed before publication'}</h2><dl>{Object.entries(internal.confirm).map(([id,text])=><div key={id}><dt>{id}</dt><dd>{text}</dd></div>)}</dl>{internal.approval.map(text=><p key={text}>{text}</p>)}</aside>}
     <a className="project-cta case-return" href="/" onClick={event=>{event.preventDefault();navigate('/')}}><i className="project-cta-line" aria-hidden="true"/>Back to the homepage</a>
    </div>
   </div>
 );
 const Experience=study.opening.Experience;
 const content=<>
  <Header open={menuOpen} onOpen={()=>setMenuOpen(true)} onClose={()=>setMenuOpen(false)}/>
  <main ref={root} className="case-study-page" data-study={study.id} inert={menuOpen}>
   {!Experience&&<CaseStudyOpening study={study} ready={!busy} paused={menuOpen||busy}/>}
   {body}
   {review&&<div className="case-review" role="group" aria-label="Local review view"><span>Local review</span><button type="button" aria-pressed={showInternal} onClick={()=>setShowInternal(true)}>Internal</button><button type="button" aria-pressed={!showInternal} onClick={()=>setShowInternal(false)}>Public preview</button></div>}
  </main>
  <CustomCursor/>
 </>;
 return Experience?<><Experience>{body}</Experience><CustomCursor/></>:content;
}
