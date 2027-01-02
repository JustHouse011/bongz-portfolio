# Historical review authoring utility. Do not rerun against the integrated runtime: preserve the original before-and-after record.
import hashlib,html,json,re,shutil,subprocess
from pathlib import Path
r=Path(__file__).resolve().parents[2];o=r/'docs/phase143';s=r
story=json.loads((s/'src/case-studies/ezitransact/story.json').read_text(encoding='utf8'))
text=(o/'ezitransact-narrative.md').read_text(encoding='utf8')
headings=re.findall(r'^## (\d{2}) — (.+)$',text,re.M)
assert len(headings)==15
proposal=[{'id':c['id'],'number':n,'existingHeading':c['title'],'proposedHeading':t,'existingNavigation':c['nav']} for c,(n,t) in zip(story['chapters'],headings)]
assert [x['number'] for x in proposal]==[c['n'] for c in story['chapters']]
(o/'proposed-headings.json').write_text(json.dumps(proposal,ensure_ascii=False,indent=2),encoding='utf8')
visual=[]
def record(c,b):
 if b['k']=='scene':visual.append({'chapter':c['id'],'scene':b['name']})
 if b['k']=='fig':visual.append({'chapter':c['id'],'figure':b,'status':'Keep existing image, proportions, placement and behaviour'})
 if b['k']=='decision':record(c,b['visual'])
for c in story['chapters']:
 for b in c['blocks']:record(c,b)
(o/'visual-preservation-map.json').write_text(json.dumps({'status':'Proposed prose only; no portfolio source replaced','chapters':proposal,'visuals':visual,'walkthroughs':story['demo'],'prototype':'Existing integration and publication configuration untouched; no master URLs copied'},ensure_ascii=False,indent=2),encoding='utf8')
comparison=['# Before-and-after editorial comparison','','The proposal retains the existing short version plus fourteen chapter structure. All current scenes, assets and interactions remain untouched in the portfolio.','','## Heading comparison','','| ID | Existing | Proposed |','| --- | --- | --- |']
for x in proposal:comparison.append('| '+x['id']+' | '+x['existingHeading']+' | '+x['proposedHeading']+' |')
comparison+=['','## Scope of the editorial changes','','- One-account proposition becomes a concise pitch with explicit design ownership.','- Task-based responsibility replaces a generic list of outputs.','- Six decisions retain their reasoning and trade-offs, with stronger connections to merchant intention.','- Dashboard, applications and payments explain the operational purpose of the hierarchy and interaction patterns.','- Mobile remains a focused companion with kit adaptation acknowledged, not a claim of complete responsive parity.','- The retrospective library is separated from original design delivery and production adoption.','- Design/engineering alignment discusses behavioural references rather than code ownership or an undocumented handover.','- Launch, design scope, prototype coverage, intended benefits and unmeasured business impact are separated.','- Proposed recovery, fee review, architecture and accessibility improvements carry the reflection forward.','','## Complete prior narrative','','The following is the existing portfolio wording for comparison, not replacement text.']
def strings(v):
 if isinstance(v,str):return [v]
 if isinstance(v,list):return [t for x in v for t in strings(x)]
 if isinstance(v,dict):return [t for k,x in v.items() if k in {'text','title','caption','rows','items','t','x','head','l','v','label','next'} for t in strings(x)]
 return []
for c in story['chapters']:
 comparison+=['','### '+c['n']+' — '+c['title'],'']
 for b in c['blocks']:comparison+=strings(b)+['']
comparison+=['','## Complete proposed narrative','','The exact replacement proposal follows. It remains subject to owner approval.','',text]
(o/'before-and-after.md').write_text('\n\n'.join(comparison),encoding='utf8')
# Private reader: plain document presentation, no new portfolio components or motion.
def inline(t):
 t=html.escape(t);return re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',t)
lines=text.splitlines();body=[];i=0
while i<len(lines):
 line=lines[i]
 if line.startswith('|'):
  rows=[]
  while i<len(lines) and lines[i].startswith('|'):
   cells=[v.strip() for v in lines[i].strip('|').split('|')]
   if not all(re.fullmatch(r':?-+:?',v.replace(' ','')) for v in cells):rows.append(cells)
   i+=1
  body.append('<div class="table"><table>'+''.join('<tr>'+''.join(('<th>' if n==0 else '<td>')+inline(c)+('</th>' if n==0 else '</td>') for c in row)+'</tr>' for n,row in enumerate(rows))+'</table></div>');continue
 if line.startswith('## '):
  n=line[3:5];body.append('<h2 id="chapter-'+n+'">'+inline(line[3:])+'</h2>')
 elif line.startswith('### '):body.append('<h3>'+inline(line[4:])+'</h3>')
 elif line.startswith('# '):body.append('<h1>'+inline(line[2:])+'</h1>')
 elif line.strip():body.append('<p>'+inline(line)+'</p>')
 i+=1
links=[('editorial-audit.md','Editorial audit'),('evidence-and-claim-boundaries.md','Evidence boundaries'),('professional-ownership-audit.md','Ownership'),('design-decisions-and-trade-offs.md','Decisions'),('before-and-after.md','Before and after'),('proposed-headings.json','Headings'),('visual-references.html','Visual references'),('validation.md','Validation'),('checkpoint.json','Recovery checkpoint')]
nav='<nav aria-label="Review documents">'+''.join('<a href="'+href+'">'+label+'</a>' for href,label in links)+'</nav>'
style='body{margin:0;background:#0b0b0d;color:#eee;font:18px/1.7 Inter,system-ui,sans-serif}main{max-width:900px;margin:auto;padding:40px 24px 100px}h1,h2,h3{line-height:1.12}h1{font-size:clamp(40px,7vw,72px)}h2{margin-top:90px;color:#d6b36a;font-size:clamp(28px,4vw,42px);scroll-margin-top:24px}h3{margin-top:40px}a{color:#d6b36a}nav{display:flex;gap:12px;flex-wrap:wrap;font-size:15px}p{max-width:75ch}.note{border-left:2px solid #d6b36a;padding-left:16px;font-size:15px;color:#bbb}.table{max-width:100%;overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:16px}th,td{border-bottom:1px solid #444;padding:12px;text-align:left;vertical-align:top}img{max-width:100%;height:auto}figure{margin:40px 0}figcaption{font-size:15px;color:#bbb}.toc{columns:2;margin:32px 0}.toc a{display:block;font-size:15px;margin:8px 0}@media(max-width:600px){.toc{columns:1}main{padding:28px 20px}td,th{padding:8px}}'
prefix='<!doctype html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>eZiTransact — private editorial review</title><style>'+style+'</style><main>'
toc='<div class="toc" aria-label="Proposed chapters">'+''.join('<a href="#chapter-'+n+'">'+n+' — '+html.escape(t)+'</a>' for n,t in headings)+'</div>'
note='<p class="note">Private editorial review. The existing portfolio narrative and approved compositions are unchanged. <a href="http://127.0.0.1:5173/work/ezitransact">Open the current interactive case study</a>.</p>'
panel='<details id="review-controls"><summary>Review documents and chapter navigation</summary>'+nav+toc+'</details>'
(o/'index.html').write_text(prefix+note+panel+'<article id="narrative">'+''.join(body)+'</article></main></html>',encoding='utf8')
# Review copies of existing approved assets; no extraction, editing or master access.
images=o/'images';images.mkdir(exist_ok=True)
selected={'dash':'Financial overview and invoice hierarchy','eWelcome':'ePay preparation and document list','e5d':'Settlement requirements within the ePay application','e8':'Review before submission','safe':'Comparable safe selection','who':'Recipient selection within account context','paid':'Receipt and amount breakdown','home':'Payment-first mobile organisation','bad':'Wrong-PIN recovery','welcome':'Identity within onboarding','system-top':'Retrospective design reference','system-components':'Documented component states'}
figures=[];imagehash={}
for name,caption in selected.items():
 src=s/f'src/case-studies/ezitransact/assets/story/{name}.webp';dest=images/f'{name}.webp';shutil.copyfile(src,dest)
 assert src.read_bytes()==dest.read_bytes();imagehash[dest.name]=hashlib.sha256(dest.read_bytes()).hexdigest()
 figures.append('<figure><img src="images/'+name+'.webp" alt="'+html.escape(story['pictures'][name]['alt'])+'" loading="lazy"><figcaption>'+html.escape(caption)+'</figcaption></figure>')
(o/'visual-references.html').write_text(prefix+note+'<h1>Existing visual evidence</h1><p>Unmodified review copies of current approved assets. The portfolio retains its cinematic compositions and interactive demonstrations.</p>'+''.join(figures)+'</main></html>',encoding='utf8')
(o/'image-copy-verification.json').write_text(json.dumps(imagehash,indent=2),encoding='utf8')
print('Generated reader, 15 proposed headings, full before/after comparison, visual map and 12 verified image copies.')
