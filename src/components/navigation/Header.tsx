import {useEffect,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {site} from '../../config/site';
import {useSmoothScroll} from '../../providers/SmoothScrollProvider';
import {FullscreenMenu} from './FullscreenMenu';
import {usePageTransition} from '../../hooks/usePageTransition';
export function Header({open,onOpen,onClose}:{open:boolean;onOpen:()=>void;onClose:()=>void}){
  const location=useLocation();
  const [overProject,setOverProject]=useState(false);
  const [overLight,setOverLight]=useState(false);
  const onAbout=location.pathname.startsWith('/about');
  const {scrollTo}=useSmoothScroll();
  const {navigate}=usePageTransition();
  useEffect(()=>{
    const hero=document.getElementById('home');if(!hero)return;
    const observer=new IntersectionObserver(([entry])=>setOverProject(!entry.isIntersecting&&entry.boundingClientRect.top<0));
    observer.observe(hero);return()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    if(!onAbout)return;
    const hero=document.querySelector<HTMLElement>('.about-hero');
    if(!hero)return;
    // The menu needs the colour directly beneath the header, rather than any visible hero sliver.
    let observer:IntersectionObserver;
    const observe=()=>{observer?.disconnect();observer=new IntersectionObserver(([entry])=>setOverLight(entry.intersectionRect.height>=70),{rootMargin:`0px 0px -${Math.max(0,innerHeight-110)}px 0px`,threshold:[0,Math.min(1,70/hero.offsetHeight),1]});observer.observe(hero)};
    observe();window.addEventListener('resize',observe);return()=>{observer.disconnect();window.removeEventListener('resize',observe)};
  },[onAbout]);
  return <>
    <header className="header" inert={open} data-over-project={overProject} data-theme={onAbout?(overLight?'light':'dark'):'project'}>
      <Link to="/" aria-label="Bongani Nombamba home" onClick={event=>{event.preventDefault();if(location.pathname!=='/')navigate('/');else scrollTo(0)}}><img src={site.logo} alt={site.name}/></Link>
      <button className="menu-trigger" onClick={onOpen} aria-expanded={open} aria-haspopup="dialog">Menu <span className="hamburger" aria-hidden="true"><i/><i/></span></button>
    </header>
    {open&&<FullscreenMenu close={onClose}/>}
  </>;
}
