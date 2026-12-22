import type {PrototypeConfig,PrototypeDevice,PrototypeJourney} from '../types';
/**
 * The Figma prototype, shown by the portfolio's shared viewer. Node IDs are the flow starting points of the reconstruction
 * (read 20 December 2026, inventory in docs/phase135-crm-prototype-link-inventory.md).
 *
 * Only the key of the public copy, "eNL × Qalo CRM — Interactive Portfolio Experience", may be given here, through
 * VITE_CRM_FIGMA_KEY. The private master file is never named. Until the owner shares the copy, the viewer shows its
 * waiting state and makes no request to Figma.
 */
const key=(import.meta.env.VITE_CRM_FIGMA_KEY as string|undefined)?.trim()??'';
export const figmaKey=/^[A-Za-z0-9]{22}$/.test(key)?key:'';
const posters=import.meta.glob<string>('./assets/posters/*.webp',{eager:true,query:'?url',import:'default'});
const page={desktop:'1:3',tablet:'1:4',mobile:'1:5'};
type Start=Partial<Record<PrototypeDevice['kind'],[node:string,frame:string]>>;
const journey=(id:string,label:string,text:string,alt:string,start:Start):PrototypeJourney=>({
 id,label,text,devices:Object.keys(start) as PrototypeDevice['kind'][],
 start:Object.fromEntries(Object.entries(start).map(([kind,[node,frame]])=>[kind,{node,poster:posters[`./assets/posters/${kind}-${frame}.webp`],alt}])) as PrototypeJourney['start'],
});
export const prototype:PrototypeConfig={
 fileKey:figmaKey,embedHost:'portfolio',title:'eNL × Qalo CRM',
 label:'EXPERIENCE 01 · INTERACTIVE FIGMA PROTOTYPE',heading:'Explore the Design System',
 copy:'Explore the multi-brand design system, workspace identities and operational journeys through an interactive Figma prototype.',
 launch:'Explore Figma Prototype',note:'Choose a journey and a device, then explore the product.',notice:'Interactive design prototype · Demonstration data',
 hint:'Select buttons, rows and menu items to move around. Forms need no typing.',
 waiting:figmaKey?undefined:'Local preview: the public copy of the prototype is being prepared. It opens here once it is shared.',
 devices:[
  {kind:'desktop',label:'Desktop',width:1440,height:900,page:page.desktop},
  {kind:'tablet',label:'Tablet',width:768,height:1024,page:page.tablet},
  {kind:'mobile',label:'Phone',width:390,height:844,page:page.mobile},
 ],
 journeys:[
  journey('enl-dashboard','eNL · Dashboard and workspace switch','The banking overview, then switch to Qalo','the eNL support overview',{desktop:['3:208578','enl-Overview'],tablet:['9:436310','enl-Overview'],mobile:['9:476062','enl-Overview']}),
  journey('qalo-dashboard','Qalo · Dashboard and workspace switch','The Qalo support overview, then switch to eNL','the Qalo support overview',{desktop:['3:215686','qalo-Overview'],tablet:['9:441809','qalo-Overview'],mobile:['9:480748','qalo-Overview']}),
  journey('enl-conversation','eNL · Take over, ticket, transfer','One conversation from waiting to a colleague','an open eNL conversation in the inbox',{desktop:['3:210212','enl-Inbox_open_conversation'],tablet:['9:438424','enl-Inbox_open_conversation'],mobile:['9:478158','enl-Inbox_open_conversation']}),
  journey('qalo-conversation','Qalo · Take over, ticket, transfer','The same journey in the Qalo workspace','an open Qalo conversation in the inbox',{desktop:['3:217817','qalo-Inbox_open_conversation'],tablet:['9:443864','qalo-Inbox_open_conversation'],mobile:['9:482762','qalo-Inbox_open_conversation']}),
  journey('tickets','eNL · Support tickets','Find, open and update a ticket','the eNL support tickets list',{desktop:['3:215038','enl-Support_Tickets'],tablet:['9:440917','enl-Support_Tickets'],mobile:['9:480272','enl-Support_Tickets']}),
  journey('visitors','eNL · Live Visitors','Simulated visitors and their pages','the eNL Live Visitors dashboard',{desktop:['3:211285','enl-Live_Visitors'],tablet:['9:438701','enl-Live_Visitors'],mobile:['9:478353','enl-Live_Visitors']}),
  journey('products','eNL · Banking products','Open a product and edit it in place','the eNL banking products catalogue',{desktop:['3:224861','enl-Banking_Products'],tablet:['9:447544','enl-Banking_Products'],mobile:['9:485866','enl-Banking_Products']}),
  journey('orders','Qalo · Orders and products','The implemented orders and products module','the Qalo orders area',{desktop:['3:226180','qalo-Orders-Products'],tablet:['9:448124','qalo-Orders'],mobile:['9:486392','qalo-Orders']}),
  journey('users','eNL · Users and roles','Edit an agent, their roles and access','the eNL agents list',{desktop:['3:228140','enl-Agents'],tablet:['9:449144','enl-Agents'],mobile:['9:487347','enl-Agents']}),
  journey('reports','eNL · Reports','Support patterns over time','the eNL support reports',{desktop:['3:230006','enl-Reports'],tablet:['9:449551','enl-Reports'],mobile:['9:487744','enl-Reports']}),
  journey('access','eNL · Workspace access','Platform administration across both workspaces','the workspace access page',{desktop:['3:250144','enl-Platform_administration-Workspace_Access']}),
  journey('supervisor','eNL · Supervisor view','A narrower menu, and a page it cannot open','the eNL overview as a Supervisor',{desktop:['3:251947','enl-Supervisor_overview']}),
  journey('agent','Qalo · Support Agent view','Conversation work only, and a restricted page','the Qalo overview as a Support Agent',{desktop:['3:253021','qalo-Support_Agent_overview']}),
  journey('enl-entry','eNL · Staff sign-in','Sign in, including a wrong password','the eNL staff sign-in page',{desktop:['3:206619','enl-Sign_in'],tablet:['9:434329','enl-Sign_in'],mobile:['9:474129','enl-Sign_in']}),
  journey('qalo-entry','Qalo · Staff sign-in','The same entry with the Qalo identity','the Qalo staff sign-in page',{desktop:['3:207598','qalo-Sign_in'],tablet:['9:435319','qalo-Sign_in'],mobile:['9:475095','qalo-Sign_in']}),
 ],
};
/**
 * The isolated CRM demonstration (Phase 13.5). Development uses the local demo; a production build links only to an address
 * given through VITE_CRM_DEMO_URL, never to this computer. With no address, the launch stays unavailable.
 */
export function chooseDemoUrl(development:boolean,given=''){
 const value=given.trim();
 if(development)return value||'http://127.0.0.1:5322/demo';
 try {
  const url=new URL(value), host=url.hostname.toLowerCase();
  if(url.protocol!=='https:'||url.username||url.password||url.port||!host.includes('.')||host.endsWith('.localhost')||host.endsWith('.local')||host.endsWith('.internal'))return '';
  if(/^\d+\.\d+\.\d+\.\d+$/.test(host)){
   const [a,b]=host.split('.').map(Number);
   if(a===0||a===10||a===127||a>=224||(a===169&&b===254)||(a===172&&b>=16&&b<=31)||(a===192&&b===168))return '';
  }
  return url.href;
 }catch{return '';}
}
export const demoUrl=chooseDemoUrl(import.meta.env.DEV,import.meta.env.VITE_CRM_DEMO_URL as string|undefined);
