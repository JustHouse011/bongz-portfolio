import {useEffect,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {site} from '../../config/site';
import {useSmoothScroll} from '../../providers/SmoothScrollProvider';
import {FullscreenMenu} from './FullscreenMenu';
import {usePageTransition} from '../../hooks/usePageTransition';
export function Header({open,onOpen,onClose}:{open:boolean;onOpen:()=>void;onClose:()=>void}){
  const location=useLocation();
  const [overProject,setOverProject]=useState(false);
  const {scrollTo}=useSmoothScroll();
  const {navigate}=usePageTransition();
  useEffect(()=>{
    const hero=document.getElementById('home');if(!hero)return;
    const observer=new IntersectionObserver(([entry])=>setOverProject(!entry.isIntersecting&&entry.boundingClientRect.top<0));
    observer.observe(hero);return()=>observer.disconnect();
  },[]);
  return <>
    <header className="header" inert={open} data-over-project={overProject} data-theme="dark">
      <Link to="/" aria-label="Bongani Nombamba home" onClick={event=>{event.preventDefault();if(location.pathname!=='/')navigate('/');else scrollTo(0)}}><img src={site.logo} alt={site.name}/></Link>
      <button className="menu-trigger" onClick={onOpen} aria-expanded={open} aria-haspopup="dialog">Menu <span className="hamburger" aria-hidden="true"><i/><i/></span></button>
    </header>
    {open&&<FullscreenMenu close={onClose}/>}
  </>;
}
