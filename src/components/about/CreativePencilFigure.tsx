import glyphData from './code-glyphs.json';
import {creativeCode} from './creativeWriting';
const glyphs=glyphData as Record<string,{d:string;advance:number}>;
export function CreativePencilFigure(){
 let row=0,column=0;
 const characters=Array.from(creativeCode).map((char,index)=>{if(char==='\n'){row++;column=0;return null}const x=36+column++*12.9,y=180+row*25;return glyphs[char]?.d?<path key={index} d={glyphs[char].d} transform={`translate(${x} ${y}) scale(21.5)`}/>:null});
 return <figure className="about-pencil" aria-label="A technical pencil physically writing TypeScript">
  <svg className="about-pencil-fallback" viewBox="0 0 600 600" aria-hidden="true"><g fill="#ddd">{characters}</g><g transform="translate(450 505) rotate(32)" stroke="#FFB912" strokeWidth="2" fill="none"><path d="M0 0L-10-35V-212L-7-222V-235H7V-222L10-212V-35Z M-3-13H3 M-10-35H10 M-3.4-35V-216 M3.4-35V-216 M-10-201H10 M-10-207H10 M-10-212H10"/></g></svg>
  <pre className="about-pencil-source"><code>{creativeCode}</code></pre>
 </figure>;
}
