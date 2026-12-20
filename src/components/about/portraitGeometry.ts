import {BufferGeometry,Float32BufferAttribute} from 'three';
/** Duplicated strip boundaries allow actual separation without stretching a shared mesh. */
export function createPortraitGeometry(mobile:boolean){
 const strips=18,columns=mobile?24:32,rows=4,position:number[]=[],uv:number[]=[],bands:number[]=[],indices:number[]=[];
 for(let band=0;band<strips;band++){
  const base=position.length/3;
  for(let y=0;y<=rows;y++)for(let x=0;x<=columns;x++){const u=x/columns,v=(band+y/rows)/strips;position.push(u-.5,v-.5,0);uv.push(u,v);bands.push(band)}
  for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){const a=base+y*(columns+1)+x,b=a+1,c=a+columns+1,d=c+1;indices.push(a,b,c,b,d,c)}
 }
 const geometry=new BufferGeometry();geometry.setAttribute('position',new Float32BufferAttribute(position,3));geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));geometry.setAttribute('aPhotoBand',new Float32BufferAttribute(bands,1));geometry.setIndex(indices);return geometry;
}
