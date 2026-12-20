import {ExternalLink,Maximize2,Minimize2,RotateCcw,X} from 'lucide-react';
/** Names stay for screen readers when the small screens show icons only. */
export function PrototypeControls({full,href,onRestart,onFull,onClose}:{full:boolean;href:string;onRestart:()=>void;onFull:()=>void;onClose:()=>void}){
 return <div className="proto-controls" role="group" aria-label="Prototype controls">
  <button type="button" onClick={onRestart}><RotateCcw size={17} strokeWidth={1.7} aria-hidden="true"/><span>Restart<em> experience</em></span></button>
  <button type="button" onClick={onFull}>{full?<Minimize2 size={17} strokeWidth={1.7} aria-hidden="true"/>:<Maximize2 size={17} strokeWidth={1.7} aria-hidden="true"/>}<span>{full?'Exit full screen':<><em>Open </em><b>full screen</b></>}</span></button>
  {href&&<a href={href} target="_blank" rel="noopener noreferrer"><ExternalLink size={17} strokeWidth={1.7} aria-hidden="true"/><span>Open in Figma</span></a>}
  <button type="button" className="proto-close" onClick={onClose}><X size={18} strokeWidth={1.9} aria-hidden="true"/><span>Close</span></button>
 </div>;
}
