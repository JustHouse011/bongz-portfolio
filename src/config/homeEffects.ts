export type Point = readonly [number,number];
export interface HomeRegion {name:string;polygon:Point[];depth:number;direction:Point;}
export interface HomeArtwork {id:string;source:string;aspect:number;screen:Point[];body?:Point[];regions:HomeRegion[];personality:'portrait'|'banking'|'payments'|'enterprise'|'people';}
const box=(x:number,y:number,w:number,h:number):Point[]=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
export function screenPoint(screen:readonly Point[],u:number,v:number):Point{return [(1-v)*((1-u)*screen[0][0]+u*screen[1][0])+v*((1-u)*screen[3][0]+u*screen[2][0]),(1-v)*((1-u)*screen[0][1]+u*screen[1][1])+v*((1-u)*screen[3][1]+u*screen[2][1])];}
function cards(screen:Point[],spec:readonly (readonly [string,number,number,number,number])[]):HomeRegion[]{return spec.map(([name,x,y,w,h],i)=>({name,polygon:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([u,v])=>screenPoint(screen,u,v)),depth:.45+i*.09,direction:[i%2?1:-1,i<2?-1:1]}));}
const ezi:Point[]=[[.463,.287],[.945,.288],[.945,.714],[.463,.714]];
const crm:Point[]=[[.522,.272],[.9,.198],[.9,.662],[.522,.64]];
const hr:Point[]=[[.26,.29],[.741,.29],[.741,.716],[.26,.716]];
export const homeArtworks:HomeArtwork[]=[
 {id:'home',source:'/images/hero/Bongz-hero-4000.webp',aspect:4000/2251,screen:[],regions:[],personality:'portrait'},
 {id:'project-enl-mutual-bank',source:'/images/hero/eNL Mutual Bank.png',aspect:2,personality:'banking',screen:box(.408,.211,.278,.336),regions:[
  {name:'Website',polygon:[[.117,.268],[.389,.268],[.385,.576],[.11,.576]],depth:.28,direction:[-1,-.3]},
  {name:'Internet banking',polygon:[[.408,.211],[.685,.211],[.688,.546],[.568,.546],[.568,.583],[.533,.583],[.533,.546],[.405,.546]],depth:.48,direction:[0,-1]},
  {name:'Send Money',polygon:[[.704,.269],[.974,.269],[.982,.577],[.698,.577]],depth:.38,direction:[1,-.3]},
  {name:'Left mobile',polygon:box(.407,.615,.087,.335),depth:.78,direction:[-1,1]},
  {name:'Centre mobile',polygon:box(.51,.582,.095,.368),depth:1,direction:[0,.65]},
  {name:'Right mobile',polygon:box(.625,.623,.082,.327),depth:.85,direction:[1,1]},
 ]},
 {id:'project-ezitransact',source:'/images/hero/eZitransact.png',aspect:5460/3642,personality:'payments',screen:ezi,body:[[.437,.714],[.95,.713],[.986,.756],[.986,.774],[.442,.774],[.435,.757]],regions:cards(ezi,[['Customer and revenue cards',.202,.145,.385,.173],['Profit and invoice cards',.602,.145,.367,.173],['Invoice statistics',.202,.337,.29,.387],['Sales analytics',.515,.337,.454,.387],['Recent invoices',.202,.75,.767,.23]])},
 {id:'project-qalo-enl-crm',source:'/images/hero/crm.png',aspect:3800/2850,personality:'enterprise',screen:crm,body:[[.522,.64],[.9,.662],[.914,.694],[.815,.751],[.275,.696],[.275,.684]],regions:cards(crm,[['Support queue',.13,.247,.245,.155],['Resolution cards',.385,.247,.575,.155],['Agent workflow',.13,.425,.83,.09],['Enterprise analytics',.13,.54,.83,.36]])},
 {id:'project-apricity-hr',source:'/images/hero/Apricity.png',aspect:5460/3642,personality:'people',screen:hr,body:[[.255,.715],[.747,.715],[.776,.763],[.773,.789],[.231,.789],[.233,.761]],regions:cards(hr,[['People summary',.135,.181,.485,.135],['Leave and payroll',.64,.181,.343,.135],['Workforce trend',.135,.336,.396,.256],['Employee distribution',.542,.336,.27,.256],['Recruitment pipeline',.135,.615,.396,.118],['Quick actions',.542,.615,.27,.118]])},
];
export const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
export const smooth=(a:number,b:number,v:number)=>{const t=clamp01((v-a)/(b-a));return t*t*(3-2*t)};
/** Pixel-exact CSS object-fit:cover projection, including asymmetric object-position. */
export function coverRect(rect:{x:number;y:number;width:number;height:number},aspect:number,position:Point){const scale=Math.max(rect.width/aspect,rect.height),width=scale*aspect,height=scale;return{x:rect.x+(rect.width-width)*position[0],y:rect.y+(rect.height-height)*position[1],width,height};}
