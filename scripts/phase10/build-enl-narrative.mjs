// Turns the owner's 10-owner-narrative.md into narrative.json, without changing a word.
// Marks: "## 01. Name" starts a chapter, "> " its headline, "### " a subheading, "? " the central question,
// "#### " a label inside one, "---" closes a run of subheadings.
// Usage: node scripts/phase10/build-enl-narrative.mjs "<path to 10-owner-narrative.md>"
//        node scripts/phase10/build-enl-narrative.mjs "<path to 11-critical-evaluation.md>" evaluation
import {readFile,writeFile} from 'node:fs/promises';
const source=(await readFile(process.argv[2],'utf8')).replace(/\r/g,'').replace(/<!--[\s\S]*?-->/g,'');
const typographic=text=>text.replace(/(^|[\s(])"/g,'$1“').replace(/"/g,'”').replace(/'/g,'’');
const block=text=>{const clean=typographic(text),lead=clean.match(/^\*\*(.+?)\*\*\s*/);return lead?{lead:lead[1],text:clean.slice(lead[0].length)}:{text:clean}};
const parse=lines=>{const out=[];for(const line of lines){
 const last=out.at(-1);
 if(line==='---')out.push({kind:'break'});
 else if(line.startsWith('#### '))out.push({kind:'h4',text:typographic(line.slice(5))});
 else if(line.startsWith('### '))out.push({kind:'h3',text:typographic(line.slice(4))});
 else if(line.startsWith('? '))out.push({kind:'question',...block(line.slice(2))});
 else if(line.startsWith('- ')){if(last?.kind==='list')last.items.push(block(line.slice(2)));else out.push({kind:'list',items:[block(line.slice(2))]})}
 else out.push({kind:'p',...block(line)});
}return out};
const [front,...parts]=source.split(/^## (?=\d+\. )/m),lines=text=>text.split('\n').map(l=>l.trim()).filter(Boolean);
const [title,summary,disciplines,intro]=lines(front).map(l=>typographic(l.replace(/^[#>] /,'')));
const chapters=parts.map(part=>{const [head,...rest]=lines(part),[,number,label]=head.match(/^(\d+)\. (.+)/),headline=rest[0].startsWith('> ')?rest.shift().slice(2):null;
 // A chapter without a headline uses its own name.
 return{number:+number,...(headline?{label:typographic(label)}:{}),title:typographic(headline??label),blocks:parse(rest)}});
// Proof that nothing was lost or added: compare every word with the document.
const words=text=>text.split(/\s+/).filter(Boolean);
const expected=words(typographic(source).replace(/^(#+|>|\?|-) |^---$/gm,'').replace(/\*\*/g,' '));
const flat=b=>b.items?b.items.map(i=>`${i.lead??''} ${i.text}`).join(' '):`${b.lead??''} ${b.text??''}`;
const built=words([title,summary,disciplines,intro].filter(Boolean).concat(chapters.map(c=>[`${String(c.number).padStart(2,'0')}. ${c.label??''}`,c.title,...c.blocks.map(flat)].join(' '))).join(' '));
const differs=expected.findIndex((w,i)=>w!==built[i]);if(differs>=0||expected.length!==built.length)throw new Error(`Differs at word ${differs}: "${expected.slice(differs-3,differs+4).join(' ')}" / "${built.slice(differs-3,differs+4).join(' ')}"`);
await writeFile(new URL(`../../src/case-studies/enl-mutual-bank/${process.argv[3]??'narrative'}.json`,import.meta.url),JSON.stringify({title,summary,disciplines,intro,chapters},null,1)+'\n');
console.log(`${chapters.length} chapters, ${built.length} words identical to the document`);
