import * as THREE from 'three';
import type { CodeSnippet } from '../../../config/codeSnippets';
const palette={keyword:'#e9ab00',type:'#fff',variable:'#c4c4c4',comment:'#777',punctuation:'#a5a5a5'};
export function syntaxCells(line:string):{char:string;color:string}[]{
  const tokens=line.match(/\/\/.*$|'[^']*'|"[^"]*"|\b(?:interface|const|as|true|false|new|return|boolean|string)\b|\b[A-Z][\w]*\b|[a-zA-Z_$][\w$]*|\s+|./g)??[];
  return tokens.flatMap(token=>{
    const color=token.startsWith('//')?palette.comment:/^(interface|const|as|true|false|new|return|boolean|string)$/.test(token)?palette.keyword:/^[A-Z]/.test(token)?palette.type:/^[\w'$"]/.test(token)?palette.variable:palette.punctuation;
    return Array.from(token).map(char=>({char,color}));
  });
}
export class CodeTexture {
  readonly canvas=document.createElement('canvas');
  readonly texture:THREE.CanvasTexture;
  private ctx:CanvasRenderingContext2D;
  private lastCount=-1;
  private lastHighlight=-2;
  private lastCursor=false;
  constructor(readonly snippet:CodeSnippet){
    this.canvas.width=1024;this.canvas.height=700;this.ctx=this.canvas.getContext('2d')!;
    this.texture=new THREE.CanvasTexture(this.canvas);this.texture.colorSpace=THREE.SRGBColorSpace;
    this.texture.minFilter=THREE.LinearFilter;this.texture.generateMipmaps=false;
    this.draw(0,-1,false,0);
  }
  draw(count:number,highlight:number,cursor:boolean,time:number){
    if(count===this.lastCount&&highlight===this.lastHighlight&&cursor===this.lastCursor)return;
    this.lastCount=count;this.lastHighlight=highlight;this.lastCursor=cursor;
    const ctx=this.ctx;
    ctx.clearRect(0,0,1024,700);ctx.fillStyle='rgba(8,8,8,0.94)';ctx.fillRect(0,0,1024,700);
    ctx.strokeStyle='#ffffff22';ctx.lineWidth=2;ctx.strokeRect(1,1,1022,698);ctx.beginPath();ctx.moveTo(0,64);ctx.lineTo(1024,64);ctx.stroke();
    ctx.font='400 25px "Inter Variable"';ctx.fillStyle='#e9ab00';ctx.fillText(this.snippet.filename,36,42);
    ctx.fillStyle='#777';ctx.font='300 19px "Inter Variable"';ctx.fillText('TYPESCRIPT / ENGINEERING',650,42);
    const lines=this.snippet.code.slice(0,count).split('\n');
    const lineHeight=39,top=111,cell=17;
    lines.forEach((line,index)=>{
      const baseline=top+index*lineHeight;
      if(index===highlight){ctx.fillStyle='#e9ab0015';ctx.fillRect(77,baseline-29,922,lineHeight);ctx.fillStyle='#e9ab00';ctx.fillRect(77,baseline-29,2,lineHeight);}
      ctx.font='300 21px "Inter Variable"';ctx.fillStyle='#666';ctx.fillText(String(index+1).padStart(2,'0'),29,baseline);
      ctx.font='400 28px "Inter Variable"';
      const indent=line.length-line.trimStart().length;
      const revealOffset=indent*cell*(1-smoothLine(time,index));
      syntaxCells(line).forEach(({char,color},charIndex)=>{ctx.fillStyle=color;ctx.fillText(char,100+charIndex*cell+revealOffset,baseline)});
    });
    if(cursor&&count<this.snippet.code.length){const row=lines.length-1,col=lines[row].length;ctx.fillStyle='#e9ab00';ctx.fillRect(100+col*cell,top+row*lineHeight-25,2,28);}
    this.texture.needsUpdate=true;
  }
  dispose(){this.texture.dispose();}
}
function smoothLine(time:number,line:number){return Math.min(1,Math.max(0,(time-line*.035)*4));}

