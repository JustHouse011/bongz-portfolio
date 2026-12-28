type Job={anchor:HTMLElement;weight:number;fitWidth:boolean;resolve:()=>void};
const pending:Job[]=[];let frame=0;
/** Reserve all mounting headings with one write/read/write layout transaction. */
export function reserveHeadingWidths(anchor:HTMLElement,weight:number,fitWidth=false){
 return new Promise<void>(resolve=>{
  pending.push({anchor,weight,fitWidth,resolve});if(frame)return;
  frame=requestAnimationFrame(()=>{
   frame=0;
   const jobs=pending.splice(0).map(job=>({...job,chars:job.anchor.isConnected?Array.from(job.anchor.querySelectorAll<HTMLElement>('.interactive-character')):[]}));
   const batches=jobs.map(job=>({...job,weights:job.chars.map(c=>c.style.getPropertyValue('--character-weight')),widths:[] as number[]}));
   for(const job of batches)for(const char of job.chars)char.style.setProperty('--character-weight',String(job.weight));
   // Opt-in fitting uses the canonical fluid size as its ceiling. Reference headings skip this step.
   for(const job of batches)if(job.fitWidth){
    const heading=job.anchor.querySelector<HTMLElement>('.animated-heading');if(!heading)continue;
    heading.style.removeProperty('font-size');
    const naturalSize=parseFloat(getComputedStyle(heading).fontSize),available=job.anchor.clientWidth;
    const widths=Array.from(heading.querySelectorAll('.heading-line-content')).map(line=>Array.from(line.querySelectorAll<HTMLElement>('.interactive-character')).reduce((sum,char)=>sum+parseFloat(getComputedStyle(char).width),0));
    const widest=Math.max(0,...widths);
    if(available>0&&widest>available)heading.style.fontSize=`${naturalSize*(available/widest)}px`;
   }
   for(const job of batches)job.widths=job.chars.map(c=>parseFloat(getComputedStyle(c).width));
   for(const job of batches){
    job.chars.forEach((char,i)=>{
     const slot=char.closest<HTMLElement>('.character-slot');if(slot)slot.style.width=`${job.widths[i]}px`;
     if(job.weights[i])char.style.setProperty('--character-weight',job.weights[i]);else char.style.removeProperty('--character-weight');
    });
    job.resolve();
   }
  });
 });
}
