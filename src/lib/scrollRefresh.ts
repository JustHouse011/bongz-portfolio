import {ScrollTrigger} from 'gsap/ScrollTrigger';
const owners=new Set<object>();let frame=0;
/** Image/font/ResizeObserver notifications share one layout refresh per frame. */
export function requestScrollRefresh(owner:object){owners.add(owner);if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(owners.size){owners.clear();ScrollTrigger.refresh()}})}
export function cancelScrollRefresh(owner:object){owners.delete(owner);if(!owners.size&&frame){cancelAnimationFrame(frame);frame=0}}
