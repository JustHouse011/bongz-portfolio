import type {PrototypeConfig,PrototypeDevice,PrototypeJourney} from '../../../case-studies/types';
const query=(device:PrototypeDevice,journey:PrototypeJourney,extra:Record<string,string>)=>new URLSearchParams({'node-id':journey.start[device.kind].node.replace(':','-'),'page-id':device.page,'starting-point-node-id':journey.start[device.kind].node,'hide-ui':'1',...extra}).toString();
/** Figma's documented embed address. At `min-zoom` the screen fills a frame of its own size exactly, so the page can scale the frame. */
export const embedUrl=(config:PrototypeConfig,device:PrototypeDevice,journey:PrototypeJourney)=>`https://embed.figma.com/proto/${config.fileKey}/prototype?${query(device,journey,{scaling:'min-zoom','content-scaling':'fixed','embed-host':config.embedHost})}`;
/** The same screen in its own tab, fitted to the window. */
export const tabUrl=(config:PrototypeConfig,device:PrototypeDevice,journey:PrototypeJourney)=>`https://www.figma.com/proto/${config.fileKey}/prototype?${query(device,journey,{scaling:'scale-down'})}`;
export const deviceFor=(width:number):PrototypeDevice['kind']=>width<=700?'mobile':width<=1024?'tablet':'desktop';
/** Journeys that were designed for a device. */
export const journeysFor=(config:PrototypeConfig,kind:PrototypeDevice['kind'])=>config.journeys.filter(j=>!j.devices||j.devices.includes(kind));
/** The device that suits the screen, or the first one when the project was not designed for it. */
export const firstDevice=(config:PrototypeConfig,width:number)=>config.devices.find(d=>d.kind===deviceFor(width))??config.devices[0];
/** The size at which a device fits a space. It is never enlarged past `limit`, because a Figma canvas turns soft. */
export const fitScale=(device:{width:number;height:number},space:{width:number;height:number},limit=1)=>Math.max(.05,Math.min(limit,space.width/device.width,space.height/device.height));
