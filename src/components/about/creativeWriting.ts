export const creativeCode=`interface CreativeMind {
  design: string;
  engineering: string;
  innovation: string;
}

const mind: CreativeMind = {
  design: "Creativity",
  engineering: "Logic",
  innovation: "Vision",
};

const create = () =>
  Object.values(mind).join(" + ");`;
export interface WritingStroke{points:Float32Array;start:number;end:number;character:number;line:number;column:number;colour:number}
export interface WritingTravel{from:[number,number];to:[number,number];start:number;end:number}
export interface WritingPose{x:number;y:number;lift:number;character:number;line:number;column:number;ink:boolean}
export function writingPose(progress:number,strokes:WritingStroke[],travels:WritingTravel[],out:WritingPose){
 let low=0,high=strokes.length-1;while(low<high){const mid=(low+high)>>1;if(strokes[mid].end<progress)low=mid+1;else high=mid}
 const stroke=strokes[low],previous=strokes[Math.max(0,low-1)],travel=travels[low];
 out.character=stroke.character;out.line=stroke.line;out.column=stroke.column;
 if(progress<stroke.start&&travel){const t=Math.max(0,Math.min(1,(progress-travel.start)/Math.max(.000001,travel.end-travel.start))),ease=t*t*(3-2*t);out.x=travel.from[0]+(travel.to[0]-travel.from[0])*ease;out.y=travel.from[1]+(travel.to[1]-travel.from[1])*ease-Math.sin(t*Math.PI)*5;out.lift=Math.sin(t*Math.PI);out.ink=false;out.character=previous.character;return out}
 const count=stroke.points.length/2,t=Math.max(0,Math.min(1,(progress-stroke.start)/Math.max(.000001,stroke.end-stroke.start)))*(count-1),i=Math.min(count-2,Math.floor(t)),f=t-i;
 out.x=stroke.points[i*2]+(stroke.points[(i+1)*2]-stroke.points[i*2])*f;out.y=stroke.points[i*2+1]+(stroke.points[(i+1)*2+1]-stroke.points[i*2+1])*f;out.lift=0;out.ink=true;return out;
}
