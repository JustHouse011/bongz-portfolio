// The final wording the owner asked for in Phase 11.8, applied to both generated stories. Run it after either generator
// (scripts/phase108/build-portfolio.mjs or scripts/phase114/build.py). Each rule must find its text once, or already be applied.
// node scripts/phase118/editorial.mjs
import fs from 'node:fs';
const rules={
 ezitransact:[
  ['introduction','The names, balances and transactions on these screens are fictional. The screens were corrected and prepared for this portfolio.',null],
  ['role','I worked with the developers who built the portal. The engineering is theirs; the design is what I am showing here.','I worked with the developers who built the portal, and my responsibility was the design.'],
  ['system','For this portfolio, those patterns were gathered into a small design system. It was made after the product, from its finished screens, and it was not part of the original delivery.','The design system consolidates recurring interface patterns into a structured component library, retrospectively documented from the original product interfaces.'],
  ['outcomes','I do not have usage or business results to share, so this study makes no claim about them.','These outcomes describe what was delivered. Usage and business impact are the next things to measure.'],
  ['experience','Experience eZiTransact','Five journeys to explore'],
  ['experience','Five journeys can be explored in an interactive prototype, made for this portfolio from the corrected screens.','Each one shows a different part of the product.'],
  ['experience','No real money moves, and every person in it is fictional.',null],
 ],
 'enl-mutual-bank':[
  ['introduction','which runs on simulated banking data: every name, balance and transaction shown is illustrative.','which runs on simulated banking data.'],
  ['objectives','The table connects each objective to what was built. I have described intended effects as intentions, because the portal has not yet been measured with customers.','The table connects each objective to what was built.'],
  ['architecture','The diagrams in this chapter were drawn from the finished portal to explain how it is organised.','The diagrams in this chapter document how the finished portal is organised.'],
  ['system','The design system presented here is a retrospective reconstruction. It was rebuilt in Figma from the finished portal, with AI assistance, after the interface had been developed. It records the product as built, gives its recurring parts names, and shows what a shared library could look like. The production code organises its components differently, and the next chapter describes that structure.','The component library brings together the product’s recurring interface patterns, establishing a structured reference for visual consistency, interaction behaviour and future scalability. It is retrospective design system documentation based on the original product interfaces, produced in Figma with AI assistance. The production code organises its components differently, and the next chapter describes that structure.'],
  ['engineering','the reconstructed library follows them','the documented library follows them'],
 ],
};
const inside=(value,text)=>typeof value==='string'?value.includes(text):!!value&&typeof value==='object'&&Object.values(value).some(v=>inside(v,text));
const swap=(value,from,to)=>typeof value==='string'?value.replaceAll(from,to):Array.isArray(value)?value.map(v=>swap(v,from,to)):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).map(([k,v])=>[k,swap(v,from,to)])):value;
for(const [study,list] of Object.entries(rules)){
 const file=`src/case-studies/${study}/story.json`,raw=fs.readFileSync(file,'utf8'),data=JSON.parse(raw),indent=raw.startsWith('{\n')?raw.match(/\n( +)/)[1].length:0;let changed=0;
 for(const [id,from,to] of list){const n=data.chapters.findIndex(c=>c.id===id),chapter=data.chapters[n];if(!chapter)throw Error(`${study}: no chapter ${id}`);
  if(!inside(chapter,from)){if(to&&!inside(chapter,to))throw Error(`${study}/${id}: text not found: ${from}`);continue}
  if(to)data.chapters[n]=swap(chapter,from,to);else chapter.blocks=chapter.blocks.filter(b=>!(b.k==='p'&&b.text===from));
  if(inside(data.chapters[n],from)&&!(to&&to.includes(from)))throw Error(`${study}/${id}: still there: ${from}`);changed++}
 if(data.note&&!data.note.includes('phase118'))data.note+=' Then run scripts/phase118/editorial.mjs.';
 fs.writeFileSync(file,JSON.stringify(data,null,indent||undefined)+(raw.endsWith('\n')?'\n':''));console.log(`${study}: ${changed} of ${list.length} rules applied now`)}
