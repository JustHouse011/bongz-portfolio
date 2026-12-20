import {useEffect,useRef,type RefObject} from 'react';
import type {ExpertiseMotion} from '../../hooks/useExpertiseScroll';
import type {ExpertiseHandle} from './createExpertiseScene';
export function ExpertiseCanvas({root,motion,reduced,paused}:{root:RefObject<HTMLElement|null>;motion:RefObject<ExpertiseMotion>;reduced:boolean;paused:boolean}){
  const surface=useRef<HTMLDivElement>(null),handle=useRef<ExpertiseHandle|undefined>(undefined),pausedRef=useRef(paused);
  useEffect(()=>{pausedRef.current=paused;handle.current?.setPaused(paused)},[paused]);
  useEffect(()=>{
    const parent=root.current,element=surface.current;if(!parent||!element)return;
    const controller=new AbortController();parent.dataset.expertiseEngine='loading';
    void import('./createExpertiseScene').then(module=>module.createExpertiseScene(element,parent,motion.current,reduced,controller.signal)).then(scene=>{
      if(controller.signal.aborted){scene?.dispose();return}handle.current=scene;
      if(!scene){parent.dataset.expertiseEngine='fallback';return}scene.setPaused(pausedRef.current);
    }).catch((error:unknown)=>{if(!controller.signal.aborted){parent.dataset.expertiseEngine='fallback';if(import.meta.env.DEV)parent.dataset.expertiseError=error instanceof Error?error.stack??error.message:String(error)}});
    return()=>{controller.abort();handle.current?.dispose();handle.current=undefined};
  },[root,motion,reduced]);
  return <div ref={surface} className="expertise-canvas" aria-hidden="true"/>;
}
