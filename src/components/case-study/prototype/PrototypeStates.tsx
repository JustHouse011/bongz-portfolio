export type PrototypePhase='connecting'|'slow'|'drawing'|'ready'|'failed';
const words:Record<Exclude<PrototypePhase,'ready'|'failed'>,string>={connecting:'Opening the prototype',slow:'Still connecting. A slow network can take a little longer.',drawing:'Preparing the first screen. This can take up to half a minute.'};
/** The frame belongs to another site, so this reports only what the page can know: the address answered, or it did not. */
export function PrototypeLoadingState({phase}:{phase:Exclude<PrototypePhase,'ready'|'failed'>}){
 return <div className="proto-loading"><i aria-hidden="true"/><p>{words[phase]}</p></div>;
}
export function PrototypeErrorState({offline,onRetry,href}:{offline:boolean;onRetry:()=>void;href:string}){
 return <div className="proto-error" role="alert"><h3>{offline?'You appear to be offline.':'The prototype did not open.'}</h3><p>{offline?'Reconnect, then try again.':'Figma did not answer in time. Try again, or open it in its own tab.'}</p><div><button type="button" onClick={onRetry}>Try again</button><a href={href} target="_blank" rel="noopener noreferrer">Open in Figma</a></div></div>;
}
