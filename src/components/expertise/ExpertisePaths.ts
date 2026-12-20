import {yieldToBrowser} from '../../lib/renderPreparation';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import type {Path} from 'three';
export type PathRole='contour'|'flow'|'guide'|'frame'|'detail'|'tool'|'glyph'|'control'|'wave'|'signature';
export interface VectorPath {id:string;d:string;role:PathRole;group:string;behaviour:number;tier:number;white?:boolean;links?:[number,number]}
export interface SampledPath {points:Float32Array;white:number;guide:number;id?:string;role?:PathRole;group?:string;behaviour?:number;tier?:number;closed?:boolean;pivot?:[number,number];links?:[number,number]}
const stages:VectorPath[][]=[];
function drawing(behaviour:number){
 const paths:VectorPath[]=[];
 const add=(id:string,d:string,role:PathRole='detail',tier=1,group=id,white=false,links?:[number,number])=>{paths.push({id,d,role,tier,group,white,behaviour,links});return paths};
 const line=(id:string,x:number,y:number,x2:number,y2:number,role:PathRole='detail',tier=1,group=id,white=false,links?:[number,number])=>add(id,`M${x} ${y}L${x2} ${y2}`,role,tier,group,white,links);
 const box=(id:string,x:number,y:number,w:number,h:number,role:PathRole='frame',tier=0,group=id,white=false,links?:[number,number])=>add(id,`M${x} ${y}h${w}v${h}h${-w}Z`,role,tier,group,white,links);
 const circle=(id:string,x:number,y:number,r:number,role:PathRole='control',tier=1,group=id,white=false,links?:[number,number])=>add(id,`M${x-r} ${y}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 ${-r*2} 0Z`,role,tier,group,white,links);
 return{paths,add,line,box,circle};
}
function signatures(d:ReturnType<typeof drawing>,centers:[number,number,number][]){centers.forEach(([x,y,r],i)=>d.circle(`signature-loop-${i}`,x,y,r,'signature',2,'construction'))}
function brain(){
 const d=drawing(0);
 d.add('brain-envelope','M298 112C278 79 241 86 227 111C193 95 161 113 159 142C122 145 105 173 116 202C82 220 88 259 106 278C81 307 97 342 123 351C113 384 140 410 170 403C185 439 218 447 244 430C263 455 294 439 300 414C314 441 343 451 365 431C395 448 428 430 433 404C467 410 488 387 481 353C512 343 520 310 498 282C521 255 511 221 485 206C496 176 480 148 447 144C440 113 413 100 384 115C365 88 326 82 307 111Z','contour',0,'brain');
 d.add('brain-midline','M300 115C283 148 316 177 300 209S282 273 300 305S316 367 300 413','contour',1,'brain');
 const folds=['M226 113C206 140 230 156 251 150S284 171 270 192C256 212 222 194 221 225','M160 145C149 168 176 189 195 177S229 187 213 207C195 231 165 212 163 244','M116 203C137 188 158 205 147 227S158 268 181 254C201 241 226 257 216 282','M107 278C130 257 152 275 143 300S165 337 187 321C211 301 230 324 220 347','M123 352C145 334 166 351 159 374S184 399 200 382C214 369 238 383 230 407','M170 403C188 416 207 404 208 386M244 430C231 411 253 393 269 403','M262 214C285 222 279 249 259 253C237 257 240 283 257 290C280 299 278 325 257 331C238 337 245 365 269 365','M249 155C241 172 255 183 269 177M182 183C178 200 190 208 203 201','M183 257C175 278 191 291 206 283M157 304C154 322 166 331 180 325','M204 344C220 354 231 345 230 334M267 370C284 381 277 400 263 400'];
 folds.forEach((path,i)=>{d.add(`cerebral-fold-left-${i}`,path,'contour',1,'brain');});
 // Mirror the measured left-hemisphere curves, preserving cubic control points.
 folds.forEach((path,i)=>{
  let coordinate=0;const reflected=path.replace(/([MLCQS])([^MLCQS]*)/g,(_all,command,values)=>{coordinate=0;return command+values.replace(/-?\d+(?:\.\d+)?/g,(number:string)=>String(coordinate++%2===0?600-Number(number):Number(number)))});
  d.add(`cerebral-fold-right-${i}`,reflected,'contour',1,'brain');
 });
 const neural=['M166 200C208 208 242 260 271 285','M271 285C250 321 209 345 180 374','M271 285C301 271 326 254 350 217','M350 217C384 200 425 220 451 255','M350 217C360 271 390 317 440 343','M271 285C301 325 330 365 362 394'];
 neural.forEach((path,i)=>d.add(`flow-${i}`,path,'flow',1,'neural',i%2===0));
 [[166,200],[271,285],[180,374],[350,217],[451,255],[440,343],[362,394]].forEach(([x,y],i)=>{d.circle(`neural-node-${i}`,x,y,4,'control',0,'neural');d.circle(`neural-ring-${i}`,x,y,8,'control',2,'neural')});
 d.add('tool-pen','M100 488L408 88L432 107L123 506Z','tool',0,'pen');
 d.add('pen-nib','M100 488L85 531L123 506L100 488M85 531L110 498M104 496L109 502','tool',1,'pen');
 for(let i=0;i<7;i++)d.line(`pen-grip-${i}`,120+i*6,471-i*8,139+i*6,486-i*8,'tool',1,'pen');
 d.add('pen-cap','M407 88L417 73Q430 68 445 90L432 107M419 80L433 92','tool',1,'pen');
 d.add('tool-pencil','M139 80L514 459L498 477L122 97Z','tool',0,'pencil');
 d.add('pencil-tip','M514 459L528 493L498 477M528 493L519 471M139 80L122 97L112 87Q104 76 122 64Z','tool',1,'pencil');
 d.line('pencil-graphite',135,94,505,470,'tool',2,'pencil');
 signatures(d,[[300,270,231],[300,270,250],[300,270,204]]);
 d.line('brain-x',28,270,572,270,'guide',3,'construction');d.line('brain-y',300,12,300,553,'guide',3,'construction');
 for(let i=0;i<12;i++){const a=i*Math.PI/6;d.line(`radial-${i}`,300+238*Math.cos(a),270+238*Math.sin(a),300+252*Math.cos(a),270+252*Math.sin(a),'guide',2,'construction')}
 return d.paths;
}
function graphic(){
 const d=drawing(3);
 d.box('frame-main',55,65,490,465,'frame',1,'layout');
 d.add('type-a','M84 370L176 125L269 370M119 279H234','glyph',0,'letter-a',true);
 d.add('type-b','M316 125V370H404C492 370 492 246 405 246H316M316 125H398C478 125 478 246 398 246','glyph',0,'letter-b',true);
 for(const [i,y] of [125,188,246,279,370].entries()){d.line(`grid-row-${i}`,38,y,560,y,'guide',2,'type-guides');d.line(`type-tick-${i}`,35,y-5,35,y+5,'guide',1,'type-guides')}
 for(const [i,x] of [84,119,176,234,269,316,405,492].entries())d.line(`grid-col-${i}`,x,100,x,391,'guide',3,'type-guides');
 d.add('flow-0','M72 463C157 299 376 568 529 411','flow',0,'bezier');
 d.add('flow-1','M69 432C192 525 333 323 510 461','flow',1,'bezier');
 [[72,463,157,299],[529,411,376,568],[69,432,192,525],[510,461,333,323]].forEach(([x,y,x2,y2],i)=>{d.line(`handle-arm-${i}`,x,y,x2,y2,'control',2,'bezier');d.box(`handle-anchor-${i}`,x-5,y-5,10,10,'control',0,'bezier');d.circle(`handle-end-${i}`,x2,y2,4,'control',1,'bezier')});
 d.box('editorial-panel',348,405,174,104,'frame',1,'editorial');
 d.box('card-0',359,416,48,71,'frame',1,'editorial');d.box('card-1',418,416,91,21,'frame',1,'editorial');
 for(let i=0;i<4;i++)d.line(`editorial-line-${i}`,419,451+i*11,507-(i%2)*25,451+i*11,'detail',2,'editorial',true);
 for(let i=0;i<5;i++){d.box(`swatch-${i}`,65+i*67,18,53,29,'frame',0,`swatch-${i}`,i===1);d.line(`swatch-label-${i}`,65+i*67,55,100+i*67,55,'detail',2,`swatch-${i}`)}
 d.add('tool-pen','M34 510L93 441L111 458L52 527Z','tool',0,'pen');d.add('pen-nib','M34 510L24 541L52 527M24 541L43 520','tool',1,'pen');
 signatures(d,[[176,248,123],[405,248,123],[300,280,251]]);
 return d.paths;
}
function product(){
 const d=drawing(4);
 d.box('frame-main',27,85,457,335,'frame',0,'desktop');d.box('topbar',27,85,457,35,'frame',1,'desktop');d.box('frame-side',27,120,88,300,'frame',1,'navigation');
 [43,55,67].forEach((x,i)=>d.circle(`window-${i}`,x,102,3,'detail',1,'desktop'));
 for(let i=0;i<6;i++){d.box(`nav-icon-${i}`,40,143+i*35,9,9,'detail',1,'navigation');d.line(`nav-label-${i}`,57,147+i*35,99,147+i*35,'detail',2,'navigation',i===0)}
 d.box('search',298,94,132,16,'frame',2,'desktop');d.circle('avatar',460,102,7,'control',1,'desktop');
 for(let i=0;i<3;i++){const x=133+i*112;d.box(`card-${i}`,x,139,99,62,'frame',1,`card-${i}`);d.line(`card-label-${i}`,x+10,151,x+64,151,'detail',2,`card-${i}`,true);d.line(`card-value-${i}`,x+10,174,x+43,174,'detail',0,`card-${i}`);d.add(`card-spark-${i}`,`M${x+54} 182l10 -15l10 4l12 -14`,'flow',1,`card-${i}`)}
 d.box('chart-panel',133,216,326,102,'frame',1,'chart');
 for(let i=0;i<4;i++)d.line(`grid-row-${i}`,146,237+i*21,446,237+i*21,'guide',3,'chart');
 d.add('flow-0','M148 296L181 273L216 283L251 245L284 268L319 234L357 252L399 237L446 248','flow',0,'chart');
 d.add('flow-1','M148 305C203 305 214 259 251 274S327 289 357 271S408 266 446 257','flow',1,'chart');
 d.box('table',133,333,326,69,'frame',1,'table');
 for(let i=0;i<4;i++)d.line(`table-row-${i}`,143,347+i*15,449,347+i*15,'detail',2,'table');
 for(let i=0;i<4;i++)d.line(`table-col-${i}`,181+i*68,333,181+i*68,402,'guide',3,'table');
 d.line('stand',251,420,251,446,'frame',1,'desktop');d.line('stand-foot',202,446,301,446,'frame',1,'desktop');
 d.box('phone',376,272,178,287,'frame',0,'phone');d.box('phone-screen',387,297,156,238,'frame',1,'phone');d.line('phone-speaker',432,284,495,284,'detail',1,'phone');
 d.box('phone-input',398,316,134,25,'frame',1,'phone');d.circle('phone-icon',410,328,4,'detail',2,'phone');
 for(let i=0;i<2;i++){d.box(`phone-card-${i}`,398+i*72,355,61,72,'frame',1,'phone');for(let j=0;j<3;j++)d.line(`phone-data-${i}-${j}`,406+i*72,371+j*14,444+i*72,371+j*14,'detail',2,'phone')}
 d.add('phone-chart','M398 463L419 448L440 459L466 436L495 451L532 433','flow',1,'phone');d.box('phone-button',412,489,108,25,'frame',0,'phone');
 d.circle('phone-home',465,547,5,'control',1,'phone');
 for(let i=0;i<4;i++){d.box(`component-${i}`,45+i*72,483,60,39,'frame',1,`component-${i}`,i===1);d.circle(`component-dot-${i}`,55+i*72,495,3,'detail',2,`component-${i}`)}
 d.add('flow-2','M75 483V465H147V483','flow',2,'flow');d.add('flow-3','M219 483V465H291V483','flow',2,'flow');
 signatures(d,[[68,44,20],[251,44,20],[453,44,20]]);
 return d.paths;
}
function software(){
 const d=drawing(5);
 d.box('frame-main',22,78,556,373,'frame',0,'editor');d.box('toolbar',22,78,556,31,'frame',1,'editor');d.box('frame-side',22,109,103,342,'frame',1,'files');
 [39,51,63].forEach((x,i)=>d.circle(`window-${i}`,x,94,3,'detail',1,'editor'));
 for(let i=0;i<3;i++){d.box(`tab-${i}`,134+i*135,111,125,26,'frame',1,`tab-${i}`,i===0);d.line(`tab-icon-${i}`,143+i*135,121,150+i*135,128,'detail',1,`tab-${i}`)}
 for(let i=0;i<9;i++){d.add(`folder-${i}`,`M35 ${139+i*28}h8l3 3h10v10H35Z`,'detail',1,'files');d.line(`file-rule-${i}`,64,148+i*28,111,148+i*28,'detail',2,'files',i===2)}
 d.line('code-gutter',155,144,155,432,'guide',2,'editor');
 for(let i=0;i<16;i++)d.line(`code-number-${i}`,139,154+i*16,146,154+i*16,'guide',3,'editor');
 d.box('terminal',167,407,395,28,'frame',2,'terminal');d.add('terminal-prompt','M177 416l5 5l-5 5M189 426h21','detail',1,'terminal');
 for(let i=0;i<4;i++){const x=45+i*141;d.box(`service-${i}`,x,491,115,50,'frame',1,`service-${i}`,false,[i,i]);d.line(`service-title-${i}`,x+12,506,x+88,506,'detail',2,`service-${i}`);d.line(`service-sub-${i}`,x+12,520,x+64,520,'detail',2,`service-${i}`)}
 d.add('flow-0','M105 451V473H102V491','flow',1,'connections');d.add('flow-1','M291 451V473H243V491','flow',1,'connections');d.add('flow-2','M291 473H384V491','flow',1,'connections');d.add('flow-3','M291 473H525V491','flow',1,'connections');
 d.add('react-orbit','M295 35C227 35 227 67 295 67C363 67 363 35 295 35M295 35C264 0 238 40 272 72C309 104 335 60 295 35M295 35C326 0 352 40 318 72C281 104 255 60 295 35','signature',1,'react');
 d.circle('react-center',295,51,4,'control',0,'react');d.box('ts-symbol',401,25,43,43,'glyph',0,'typescript');
 d.add('ts-letter-t','M407 37h15M414 37v22','glyph',1,'typescript',true);d.add('ts-letter-s','M438 39C419 30 418 48 430 47C444 47 443 64 425 57','glyph',1,'typescript',true);
 signatures(d,[[77,564,11],[287,564,11],[497,564,11]]);
 return d.paths;
}
function architecture(){
 const d=drawing(6);
 const nodes:[[string,number,number,number,number,number],... [string,number,number,number,number,number][]]=[['web',32,93,142,67,0],['mobile',426,93,142,67,1],['frame-main',215,212,170,63,2],['service-0',29,340,144,70,3],['service-1',225,340,150,70,4],['service-2',425,340,144,70,5]];
 nodes.forEach(([id,x,y,w,h,n])=>{d.box(id,x,y,w,h,'frame',0,id,false,[n,n]);d.line(`${id}-rule`,x+12,y+51,x+w-12,y+51,'detail',2,id,false,[n,n])});
 d.add('web-icon','M80 107h31v20H80ZM91 127v7M84 134h24','detail',1,'web',false,[0,0]);d.box('mobile-icon',480,104,16,27,'detail',1,'mobile',false,[1,1]);
 d.add('gateway-icon','M282 225l-8 7l8 7M316 225l8 7l-8 7M305 223l-10 18','detail',1,'frame-main',false,[2,2]);
 d.add('auth-lock','M91 363v-7a10 10 0 0 1 20 0v7M87 363h28v21H87Z','detail',1,'service-0',false,[3,3]);
 d.add('backend-stack','M280 355h40v10h-40ZM280 370h40v10h-40Z','detail',1,'service-1',false,[4,4]);
 d.add('business-logic','M486 352l12 12l-12 12l-12 -12ZM486 376v7','detail',1,'service-2',false,[5,5]);
 const flows:[string,string,[number,number]][]=[['flow-0','M103 160V184H300V212',[0,2]],['flow-1','M497 160V184H300V212',[1,2]],['flow-2','M300 275V307H101V340',[2,3]],['flow-3','M300 275V340',[2,4]],['flow-4','M300 307H497V340',[2,5]],['flow-5','M101 410V445H190V467',[3,6]],['flow-6','M300 410V445H410V467',[4,6]],['flow-7','M497 410V445H410',[5,6]]];
 flows.forEach(([id,path,links])=>d.add(id,path,'flow',1,'network',false,links));
 for(const [i,x] of [144,364].entries()){
  d.add(`database-${i}`,`M${x} 480C${x} 457 ${x+92} 457 ${x+92} 480C${x+92} 502 ${x} 502 ${x} 480V531C${x} 554 ${x+92} 554 ${x+92} 531V480M${x} 506C${x} 528 ${x+92} 528 ${x+92} 506`,'frame',0,`database-${i}`,false,[6,6]);
 }
 d.add('cloud','M238 58C227 34 252 18 272 28C284 4 324 13 328 37C357 28 377 50 361 69H246C234 69 229 62 238 58Z','frame',0,'cloud',false,[7,7]);
 d.add('cloud-flow','M300 69V212','flow',2,'network',false,[7,2]);
 d.add('external','M549 222h27v55h-27M555 235h15M555 248h15M555 261h15','frame',1,'external',false,[8,8]);d.add('external-flow','M385 243H549','flow',1,'network',false,[2,8]);
 signatures(d,[[300,260,244],[300,260,262],[300,260,227]]);
 return d.paths;
}
function technology(){
 const d=drawing(7);
 // Measured from the supplied bulb reference; transparent native line paths.
 d.add('signature-loop-0','M230 430C216 388 191 373 170 341C146 307 136 278 136 247C136 155 210 82 300 82C390 82 464 155 464 247C464 278 454 307 430 341C409 373 384 388 370 430H230Z','signature',0,'bulb-glass');
 d.add('signature-loop-1','M230 430H370C402 430 402 486 370 486H230C198 486 198 430 230 430Z','signature',0,'bulb-base');
 d.add('signature-loop-2','M230 486H370C402 486 402 541 370 541H230C198 541 198 486 230 486Z','signature',0,'bulb-base');
 d.add('bulb-contact','M254 541L270 571H330L346 541','contour',0,'bulb-contact');
 d.add('flow-0','M220 298C220 250 256 210 300 210C344 210 380 250 380 298','flow',0,'bulb-bezier');
 d.line('bulb-handle-left',200,210,279,210,'control',1,'bulb-handles');d.line('bulb-handle-right',321,210,400,210,'control',1,'bulb-handles');
 [[200,210],[400,210],[220,298],[380,298]].forEach(([x,y],i)=>d.circle(`bulb-control-${i}`,x,y,20,'control',0,'bulb-controls'));
 d.add('bulb-anchor','M290 188H310Q322 188 322 200V220Q322 232 310 232H290Q278 232 278 220V200Q278 188 290 188Z','control',0,'bulb-anchor');
 // Rays start at their inner end so path reveal extends outwards.
 for(let i=0;i<9;i++){const angle=(-210+i*30)*Math.PI/180;d.line(`bulb-ray-${i}`,300+200*Math.cos(angle),247+200*Math.sin(angle),300+226*Math.cos(angle),247+226*Math.sin(angle),'detail',1,`bulb-ray-${i}`)}
 d.add('bulb-guide-axis','M300 68V418','guide',3,'construction');d.add('bulb-guide-neck','M215 419H385','guide',3,'construction');
 d.add('bulb-guide-arc','M151 247A149 149 0 0 1 449 247','guide',3,'construction');
 d.paths.forEach(p=>{p.behaviour=p.group==='bulb-base'?7.1:p.group==='bulb-contact'?7.2:p.group==='bulb-bezier'?7.3:p.group==='bulb-handles'?7.4:p.group==='bulb-controls'?7.5:p.group==='bulb-anchor'?7.6:p.id.startsWith('bulb-ray')?7.7+Number(p.id.split('-').at(-1))*.025:7;});
 return d.paths;
}
export function expertisePaths():VectorPath[][]{if(!stages.length)stages.push(brain(),graphic(),product(),software(),architecture(),technology());return stages}
export function spacedVectorPoints(curve:Path,samples:number){
 if(curve.autoClose&&curve.curves.length){const first=curve.curves[0].getPoint(0),last=curve.curves[curve.curves.length-1].getPoint(1);if(first.distanceTo(last)>.0001){curve.currentPoint.copy(last);curve.lineTo(first.x,first.y)}}
 const points=curve.getSpacedPoints(samples-1).slice(0,samples);
 if(curve.autoClose&&points.length)points[points.length-1]=points[0].clone();
 return points;
}
function sampleRaw(paths:VectorPath[],samples:number):SampledPath[]{
 return paths.flatMap(path=>new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${path.d}"/></svg>`).paths.flatMap(shape=>shape.subPaths.filter(curve=>curve.curves.length&&curve.getLength()>.001).map((curve,index)=>({points:new Float32Array(spacedVectorPoints(curve,samples).flatMap(v=>[(v.x-300)/300,(300-v.y)/300])),white:path.white?1:0,guide:path.tier>=2?1:0,id:`${path.id}:${index}`,role:path.role,group:path.group,behaviour:path.role==='tool'?1:path.role==='guide'||path.group==='construction'?2:path.group==='bezier'&&path.role==='flow'?(path.id==='flow-0'?3.15:3.25):path.behaviour,tier:path.tier,closed:curve.autoClose,links:path.links,pivot:[0,0] as [number,number]}))));
}
function groupPivots(result:SampledPath[]){
 const groups=new Map<string,{x:number;y:number;count:number}>();
 result.forEach(path=>{const group=groups.get(path.group??'')??{x:0,y:0,count:0};for(let i=0;i<path.points.length;i+=2){group.x+=path.points[i];group.y+=path.points[i+1];group.count++}groups.set(path.group??'',group)});
 result.forEach(path=>{const group=groups.get(path.group??'')!;path.pivot=[group.x/group.count,group.y/group.count]});return result;
}

export function samplePaths(paths:VectorPath[],samples:number):SampledPath[]{return groupPivots(sampleRaw(paths,samples))}
export async function samplePathsCooperatively(paths:VectorPath[],samples:number,signal?:AbortSignal){
 const result:SampledPath[]=[];let slice=performance.now();
 for(const path of paths){signal?.throwIfAborted();result.push(...sampleRaw([path],samples));if(performance.now()-slice>6){await yieldToBrowser();slice=performance.now()}}
 return groupPivots(result);
}
const preparedStages=new Map<number,Promise<SampledPath[][]>>();
export function prepareExpertisePaths(samples:number){let promise=preparedStages.get(samples);if(!promise){promise=(async()=>{const stages=[];for(const paths of expertisePaths())stages.push(await samplePathsCooperatively(paths,samples));return stages})();preparedStages.set(samples,promise);void promise.catch(()=>preparedStages.delete(samples))}return promise}
