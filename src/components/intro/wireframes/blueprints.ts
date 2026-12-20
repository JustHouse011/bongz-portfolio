import type { WireframeKind } from '../../../config/introScene';
export interface Blueprint { width:number; height:number; layers:number[][]; labels:{text:string;x:number;y:number;size?:number;gold?:boolean}[]; }
export function createBlueprint(kind: WireframeKind): Blueprint {
  const width = kind === 'mobile' ? 300 : 600, height = kind === 'mobile' ? 600 : 400;
  const layers: number[][] = [[],[],[],[],[]];
  const labels: Blueprint['labels'] = [];
  const line=(layer:number,x:number,y:number,x2:number,y2:number)=>layers[layer].push(x,y,x2,y2);
  const rect=(layer:number,x:number,y:number,w:number,h:number)=>{
    line(layer,x,y,x+w,y);line(layer,x+w,y,x+w,y+h);line(layer,x+w,y+h,x,y+h);line(layer,x,y+h,x,y);
  };
  const text=(value:string,x:number,y:number,size=13,gold=false)=>labels.push({text:value,x,y,size,gold});
  rect(0,2,2,width-4,height-4);
  if(kind==='desktop'){
    line(1,0,43,600,43);line(1,118,43,118,400);line(1,118,106,600,106);
    [18,33,48].forEach(x=>rect(2,x,18,5,5));
    text('PRODUCT / OVERVIEW',139,77,16,true);rect(2,412,60,160,27);text('Search',426,79,12);
    for(let i=0;i<5;i++){rect(2,18,76+i*45,11,11);line(2,42,81+i*45,94,81+i*45);}
    for(let i=0;i<3;i++){rect(3,139+i*150,124,132,64);text(['REVENUE','ENGAGEMENT','CONVERSION'][i],149+i*150,144,10);line(3,150+i*150,165,198+i*150,165);}
    rect(3,139,208,280,98);rect(3,438,208,133,98);
    const chart=[[150,280],[192,266],[230,272],[270,239],[312,248],[355,226],[404,218]];
    chart.slice(1).forEach((p,i)=>line(3,...chart[i] as [number,number],...p as [number,number]));
    for(let i=0;i<4;i++){line(4,139,327+i*17,571,327+i*17);[155,293,440,527].forEach(x=>line(4,x,335+i*17,x+30,335+i*17));}
    text('1440 / 12 COL / 24 GUTTER',18,382,10,true);
  }else if(kind==='mobile'){
    rect(1,110,15,80,6);line(1,0,43,300,43);text('09:41',22,31,12);text('EXPERIENCE',22,80,19,true);
    rect(2,22,104,256,126);rect(2,38,121,48,48);line(2,105,132,252,132);line(2,105,150,225,150);
    rect(3,22,252,256,40);text('Your name',37,278,14);rect(3,22,307,256,40);text('Email address',37,333,14);
    rect(3,22,369,256,53);text('CONTINUE',100,402,14,true);
    rect(4,22,444,120,72);rect(4,158,444,120,72);line(4,0,548,300,548);
    [45,115,185,255].forEach(x=>{rect(4,x-7,568,14,14)});
    text('8 / 16 / 24',22,537,10);
  }else if(kind==='landing'){
    line(1,0,48,600,48);text('STUDIO',22,30,16,true);[390,455,520].forEach(x=>line(1,x,27,x+45,27));
    text('Ideas into',30,103,35);text('experiences.',30,143,35);rect(2,30,173,142,33);text('EXPLORE',48,195,12,true);
    rect(2,330,72,244,145);line(2,330,72,574,217);line(2,574,72,330,217);
    line(3,30,246,574,246);text('SELECTED WORK',30,272,12,true);
    for(let i=0;i<3;i++){rect(3,30+i*185,291,167,73);line(4,30+i*185,381,140+i*185,381);}
  }else if(kind==='system'){
    text('DESIGN SYSTEM / FOUNDATIONS',22,32,17,true);line(1,0,49,600,49);
    [22,80,138,196].forEach(x=>rect(2,x,70,44,38));text('Aa',294,109,55);text('Inter / 100—900',397,91,14);
    text('COLOUR TOKENS',22,134,11);text('TYPE SCALE',294,134,11);
    rect(3,22,165,150,38);text('PRIMARY',58,190,12,true);rect(3,190,165,150,38);text('SECONDARY',220,190,12);
    rect(3,360,165,218,38);text('Input field',374,191,14);
    rect(3,22,231,52,25);rect(3,49,236,17,15);text('TOGGLE / ACTIVE',90,249,11,true);
    rect(4,22,283,150,36);rect(4,190,283,150,36);rect(4,360,283,218,36);
    text('DEFAULT',40,306,11);text('FOCUS',210,306,11,true);text('DISABLED',379,306,11);
    [8,16,24,32,48].forEach((v,i)=>{rect(4,22+i*111,350,v,16);text(String(v),22+i*111,388,11)});
  }else{
    text('USER JOURNEY / EXPERIENCE FLOW',22,32,17,true);line(1,0,49,600,49);
    const arrow=(x:number,y:number,x2:number,y2:number)=>{line(3,x,y,x2,y2);line(3,x2,y2,x2-8,y2-5);line(3,x2,y2,x2-8,y2+5)};
    rect(2,25,105,130,68);text('DISCOVER',43,145,15);rect(2,440,105,130,68);text('EXPERIENCE',450,145,15);
    line(2,300,91,355,139);line(2,355,139,300,187);line(2,300,187,245,139);line(2,245,139,300,91);
    text('INTENT?',270,145,12,true);arrow(155,139,240,139);arrow(360,139,435,139);
    rect(4,237,277,130,66);text('REFINE',263,317,15);line(4,300,187,300,277);
    line(4,237,310,90,310);line(4,90,310,90,179);text('ITERATE / VALIDATE',27,370,12,true);
  }
  return {width,height,layers,labels};
}
