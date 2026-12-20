import type {JourneyStop,SceneOf} from '../types';
/**
 * What the portal's own screens ask for, counted on 17 December 2026 from the recorded screens (docs/figma-reconstruction/
 * data/screens-desktop) and LandingPage.tsx. One question, choice, document, photograph, code or tick counts as one.
 * Optional questions count. One director, one signatory and one owner.
 */
const stop=(id:string,at:number,lane:number,name:string,asks:number,label?:string,place?:Pick<JourneyStop,'drop'|'anchor'>):JourneyStop=>({id,at,lane,name,asks,label,...place});
const start={anchor:'start'} as const,end={anchor:'end'} as const,drop={drop:true} as const;
export const stops:JourneyStop[]=[
 stop('home',0,0,'Homepage',0,'Homepage',end),
 stop('account',2.2,-1,'Choose an account',1,'Choose\nan account'),
 stop('business',1.6,1,'Choose a business account',1),stop('type',2.4,1,'Choose a business type',1,'Choose a\nbusiness type'),stop('profile',3.2,1,'Create the company profile',1),
 stop('id',5,0,'Choose an ID type',1,'ID type',start),stop('sa-id',6.8,0,'ID details',2,'South\nAfrican ID'),
 stop('passport',6.8,-1,'Passport details',2,'Passport',end),stop('visa',8.4,-1,'Visa or work permit',2,'Visa or\nwork permit'),
 stop('face',10,0,'Face check',1,'Face\ncheck'),stop('contact',11.5,0,'Contact details',3,'Contact'),stop('code',12.8,0,'Security code',1,'Code'),stop('login',14.5,0,'Login details',3,'Login',end),
 stop('about',16.2,-1,'About you',4,'About you'),stop('address',18.8,-1,'Address',7,'Address',end),stop('proof',20.6,-2,'Proof of address',1,'Proof of address'),stop('income',22.4,-1,'Income',2,'Income',start),
 stop('d1',15.8,1,'Directors: personal details',4),stop('d2',16.4,1,'Directors: address',5,'Directors'),stop('d3',17,1,'Directors: identity',2),
 stop('b1',18,1,'Business details',3),stop('b2',18.6,1,'Business address',8,'Business',drop),stop('b3',19.2,1,'Business contact and compliance',3),
 stop('docs',20.3,1,'Company documents',5,'Documents'),stop('s1',21.4,1,'Authorised signatory',14,'Signatory',drop),stop('s2',22,1,'Signatory documents',3),
 stop('o1',23,1,'Who owns the company',6,'Owners'),stop('o2',23.6,1,'Ownership agreement',1),stop('review',24.8,1,'Review',0,'Review',drop),
 stop('terms',26.4,0,'Terms',1,'Terms',start),stop('done',28.2,0,'Thank you',0,'Thank\nyou'),
];
const shared=['face','contact','code','login'],company=['d1','d2','d3','b1','b2','b3','docs','s1','s2','o1','o2','review','terms','done'];
export const routes:SceneOf<'routes'>['routes']=[
 {label:'A person',series:0,note:'The shortest route.',stops:['home','account','id','sa-id',...shared,'about','address','income','terms','done']},
 {label:'A person, Nala account',series:0,note:'This account also asks for proof of address.',stops:['home','account','id','sa-id',...shared,'about','address','proof','income','terms','done']},
 {label:'A private company',series:1,note:'The same start, then the people and papers behind the company.',stops:['home','business','type','profile','id','sa-id',...shared,...company]},
 {label:'A company, with a passport',series:1,note:'A passport adds a visa or work permit.',stops:['home','business','type','profile','id','passport','visa',...shared,...company]},
];
const steps=(ids:string[])=>ids.filter(id=>id!=='home'&&id!=='done').map(id=>{const {name,asks}=stops.find(s=>s.id===id)!;return{name,asks}});
export const effort:SceneOf<'effort'>={type:'effort',unit:'things asked',top:15,ticks:[0,5,10,15],wash:1,
 series:[{label:'Opening a personal account',steps:steps(routes[0].stops)},{label:'Opening a company account',steps:steps(routes[2].stops)},{label:'Making a transfer',steps:[{name:'Accounts, amount and reference',asks:4},{name:'Security code',asks:1}]}],
 peaks:[{series:0,step:8,text:'Address: 7',side:'top'},{series:1,step:16,text:'Authorised signatory: 14',side:'left'}],
 caption:'How much each screen asks a customer for, counted from the portal’s own screens with a South African ID and one director, signatory and owner. Move across the graph to read any screen.'};
export const routeMap:SceneOf<'routes'>={type:'routes',unit:'things asked so far',stops,routes,second:2,alt:'Map of the account applications. Personal and company routes share the identity, contact and login steps, then separate and meet again at the terms.',
 caption:'Each dot is one screen in the portal. Both applications share the steps in the middle.'};
