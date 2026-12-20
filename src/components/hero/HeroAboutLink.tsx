import {ArrowUpRight} from 'lucide-react';
import {Link} from 'react-router-dom';
import {usePageTransition} from '../../hooks/usePageTransition';
/** Reuses the actual About-page CTA class, icon and transition navigation. */
export function HeroAboutLink(){const {navigate}=usePageTransition();return <Link className="about-work-cta hero-about-link" to="/about" onClick={event=>{if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();navigate('/about')}}><span>About Me</span><ArrowUpRight size={18} aria-hidden="true"/></Link>}
