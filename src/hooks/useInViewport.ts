import {useEffect,useState,type RefObject} from 'react';
export function useInViewport(ref:RefObject<HTMLElement|null>){
  const [visible,setVisible]=useState(false);
  useEffect(()=>{
    const element=ref.current;if(!element)return;
    // Edge-adjacent rectangles can report isIntersecting=true with zero visible area.
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting&&entry.intersectionRatio>=.001),{threshold:.001});
    observer.observe(element);return()=>observer.disconnect();
  },[ref]);
  return visible;
}
