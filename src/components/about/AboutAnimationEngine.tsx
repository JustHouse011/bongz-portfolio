import {useEffect,useRef,type RefObject} from 'react';
import type {AboutHandle} from './createAboutScene';
export function AboutAnimationEngine({root,reduced,paused,motionPaused=false}:{root:RefObject<HTMLElement|null>;reduced:boolean;paused:boolean;motionPaused?:boolean}){
 const surface=useRef<HTMLDivElement>(null),handle=useRef<AboutHandle|undefined>(undefined),pause=useRef(paused);
 const motion=useRef(motionPaused);motion.current=motionPaused;
 useEffect(()=>{handle.current?.setMotionPaused(motionPaused)},[motionPaused]);
 useEffect(()=>{pause.current=paused;handle.current?.setPaused(paused)},[paused]);
 useEffect(()=>{
  const parent=root.current,element=surface.current;if(!parent||!element)return;
  const abort=new AbortController();parent.dataset.aboutEngine='loading';
  void import('./createAboutScene').then(module=>module.createAboutScene(element,parent,reduced,abort.signal)).then(scene=>{
   if(abort.signal.aborted){scene?.dispose();return}handle.current=scene;if(scene){scene.setPaused(pause.current);scene.setMotionPaused(motion.current)}else{parent.dataset.aboutEngine='fallback';element.dataset.fallback='static';element.dataset.ready='true'}
  }).catch(error=>{if(!abort.signal.aborted){parent.dataset.aboutEngine='fallback';element.dataset.fallback='static';element.dataset.ready='true';if(import.meta.env.DEV)parent.dataset.aboutError=String(error)}});
  return()=>{abort.abort();handle.current?.dispose();handle.current=undefined};
 },[root,reduced]);
 return <div className="about-atmosphere about-animation-engine" ref={surface} aria-hidden="true"/>;
}
