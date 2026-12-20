import {Monitor,Smartphone,Tablet} from 'lucide-react';
import type {PrototypeDevice,PrototypeJourney} from '../../../case-studies/types';
const icons={desktop:Monitor,tablet:Tablet,mobile:Smartphone};
/** Radio buttons, so the arrow keys move between devices. `name` keeps two copies on one page apart. */
export function PrototypeDeviceSelector({devices,value,onChange,name}:{devices:PrototypeDevice[];value:PrototypeDevice['kind'];onChange:(kind:PrototypeDevice['kind'])=>void;name:string}){
 return <fieldset className="proto-devices"><legend>Select device</legend>{devices.map(d=>{const Icon=icons[d.kind];return <label key={d.kind}><input type="radio" name={name} value={d.kind} checked={d.kind===value} onChange={()=>onChange(d.kind)}/><span><Icon size={17} strokeWidth={1.6} aria-hidden="true"/><b>{d.label}</b></span></label>})}</fieldset>;
}
export function PrototypeJourneySelector({journeys,value,onChange,name}:{journeys:PrototypeJourney[];value:string;onChange:(id:string)=>void;name:string}){
 return <fieldset className="proto-journeys"><legend>Explore journeys</legend>{journeys.map(j=><label key={j.id}><input type="radio" name={name} value={j.id} checked={j.id===value} onChange={()=>onChange(j.id)}/><span><b>{j.label}</b><small>{j.text}</small></span></label>)}</fieldset>;
}
/** The compact form used beside an open prototype. */
export function PrototypeJourneyMenu({journeys,value,onChange}:{journeys:PrototypeJourney[];value:string;onChange:(id:string)=>void}){
 return <label className="proto-menu"><span className="case-hidden">Journey</span><select value={value} onChange={event=>onChange(event.target.value)}>{journeys.map(j=><option key={j.id} value={j.id}>{j.label}</option>)}</select></label>;
}
