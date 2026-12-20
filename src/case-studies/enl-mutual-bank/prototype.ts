import type {PrototypeConfig,PrototypeDevice} from '../types';
/**
 * Publication gate. The owner approved the section on 19 December 2026. Set this to false to leave the section and the Figma address
 * out of the production build again; local development always shows them.
 */
const published=true;
const posters=import.meta.env.DEV||published?import.meta.glob<string>('./assets/prototype/*.webp',{eager:true,import:'default'}):{};
type Nodes=Record<PrototypeDevice['kind'],string>;
const start=(name:string,node:Nodes,alt:string)=>Object.fromEntries((['desktop','tablet','mobile'] as const).map(kind=>[kind,{node:node[kind],poster:posters[`./assets/prototype/${name}-${kind}.webp`],alt}])) as PrototypeConfig['journeys'][number]['start'];
/** The public copy of the prototype, which holds only its three pages. Key and node ids come from its flows (docs/phase109-prototype-access.md). To use another file, replace the key and the ids here. */
const build=():PrototypeConfig=>({
 fileKey:'6B5ioRxWknK1oFHoFTFVqo',embedHost:'portfolio',title:'eNL Mutual Bank Customer Portal',
 label:'INTERACTIVE PRODUCT EXPERIENCE',heading:'Experience the Customer Portal',
 copy:'Explore the digital banking experience through an interactive product prototype. Navigate the customer portal, discover its functionality and experience the key banking journeys.',
 launch:'Launch interactive prototype',note:'Explore the interactive product experience.',notice:'Interactive design prototype · Demonstration data',still:'See the still walkthrough',
 hint:'Select buttons, tabs and menu items to move around. Forms need no typing.',
 devices:[{kind:'desktop',label:'Desktop',width:1440,height:900,page:'1:288'},{kind:'tablet',label:'Tablet',width:768,height:1024,page:'1:289'},{kind:'mobile',label:'Mobile',width:390,height:844,page:'1:290'}],
 journeys:[
  {id:'onboarding',label:'Become a customer',text:'Open a personal or business account',start:start('onboarding',{desktop:'4:746',tablet:'9:28811',mobile:'9:49850'},'the opening page, with login and new accounts')},
  {id:'dashboard',label:'Explore your finances',text:'Log in and reach the dashboard',start:start('dashboard',{desktop:'4:789',tablet:'9:28853',mobile:'9:49904'},'the login form')},
  {id:'payments',label:'Move money',text:'Pay a beneficiary, a bill or PayShap',start:start('payments',{desktop:'9:24538',tablet:'9:36607',mobile:'9:58218'},'payments, with the list of beneficiaries')},
  {id:'accounts',label:'Manage your accounts',text:'See balances and act on an account',start:start('accounts',{desktop:'4:8942',tablet:'9:35456',mobile:'9:56667'},'the list of bank accounts')},
  {id:'services',label:'Everyday banking',text:'Buy airtime, data and electricity',start:start('services',{desktop:'9:27132',tablet:'9:39243',mobile:'9:59663'},'buying airtime and data')},
  {id:'documents',label:'Banking documents',text:'Find and open a statement',start:start('documents',{desktop:'4:17734',tablet:'9:44305',mobile:'9:62678'},'the list of statements')},
 ],
});
export const prototype=import.meta.env.DEV||published?build():undefined;
