import {useCallback} from 'react';
import {useSmoothScroll} from '../../providers/SmoothScrollProvider';
/** Where the page must be scrolled for an element to sit below the header, from what the browser shows now. */
const placeOf=(element:HTMLElement)=>Math.max(0,Math.round(element.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(element).scrollMarginTop)||0)));
/**
 * Moves to a part of the case study. Lenis finds an element from its own remembered scroll position, which is one step behind when the
 * browser has just scrolled by itself (a focused link, for example), and the jump then misses by that distance. So the place is measured
 * here and passed as a number, and measured once more on arrival in case something above changed height on the way.
 */
export function useChapterJump(){
 const {scrollTo}=useSmoothScroll();
 return useCallback((id:string,arrived?:()=>void)=>{
  const element=document.getElementById(id);if(!element)return;
  scrollTo(placeOf(element),{onComplete:()=>{const place=placeOf(element);if(Math.abs(place-scrollY)>1)scrollTo(place,{immediate:true});arrived?.()}});
 },[scrollTo]);
}
