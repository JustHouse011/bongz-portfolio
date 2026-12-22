"""Turns the approved eZiTransact text into page content, and the corrected screens into pictures.
Run: python scripts/phase114/build.py <folder with the exported screens>   (needs Pillow)
The text is never edited here. It fails if a chapter, picture or scene has no place."""
import json,os,re,sys
from PIL import Image
SRC=sys.argv[1];HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(HERE,'..','..')
OUT=os.path.join(ROOT,'src','case-studies','ezitransact');DOC=os.path.join(ROOT,'docs','phase112-ezitransact-case-study.md')
IDS=['summary','introduction','world','role','problem','structure','onboarding','applications','dashboard','money','phone','identity','system','outcomes','experience']
NAV=['In one minute','Introduction','The merchant','My role','The problem','Structure','Sign-up','Applications','Dashboard','Money','Phone','Identity','System','Outcomes','Experience']
TONE=dict(world='cream',problem='navy',structure='navy',onboarding='cream',applications='navy',dashboard='cream',money='navy',phone='cream',system='paper',experience='navy')
PHONES={'home','scan','pay','ok','bad'};pics={};used=[]
# A scene takes the place of the still pictures that show the same thing.
SCENE={'ecosystem':'ecosystem','structure':'menu','payment':'payment','goal3':'question','x3':'shape','home':'hand'}
DROP={'amt'}
def picture(name,alt):
    i=name.rsplit('.',1)[0];pics.setdefault(i,alt);return i
def curly(t):
    t=re.sub(r"(?<=\w)'|'(?=\s)",'’',t);return re.sub(r'"([^"\n]*)"',r'“\1”',t)
lines=curly(open(DOC,encoding='utf8').read()).split('\n');chapters=[];cur=None;i=0;head={};seen=set()
def rows(i):
    r=[]
    while i<len(lines) and lines[i].startswith('|'):r.append([c.strip() for c in lines[i].strip('|').split('|')]);i+=1
    return r,i
def add(b):
    cur['blocks'].append(b)
def figure(g):
    ids=[picture(s,a) for a,s in g];layout='narrow' if ids[0] in PHONES else 'full' if len(ids)==1 else 'duo'
    return {'k':'fig','layout':layout,'items':[{'id':k} for k in ids],'caption':g[0][0]}
while i<len(lines):
    l=lines[i]
    if not l.strip() or l.startswith('# '):
        if l.startswith('# '):head['title']=l[2:]
        i+=1;continue
    if l.startswith('## '):
        m=re.match(r'## (?:(\d+)\. )?(.*)',l);cur={'id':IDS[len(chapters)],'n':m[1] or '00','nav':NAV[len(chapters)],'title':m[2],'tone':TONE.get(IDS[len(chapters)],'black'),'blocks':[]};chapters.append(cur);i+=1;continue
    if l.startswith('### '):
        m=re.match(r'### Decision (\d): (.*)',l)
        if m:add({'k':'decision','n':'0'+m[1],'title':m[2][0].upper()+m[2][1:],'rows':[],'visual':None})
        else:add({'k':'h','text':l[4:]})
        i+=1;continue
    if l.startswith('!['):
        g=[]
        while i<len(lines) and lines[i].startswith('!['):
            m=re.match(r'!\[(.*?)\]\(phase112-images/(.*?)\)',lines[i]);g.append((m[1],m[2]));i+=1
        if cur is None:head['hero']=g[0][0];continue
        keys=[s.split('.')[0] for _,s in g];scene=next((SCENE[k] for k in keys if k in SCENE),None)
        if cur['id']=='dashboard' and keys[0]=='dash':scene='dashboard'
        if keys[0] in DROP:continue
        b={'k':'scene','name':scene} if scene else figure(g)
        if scene:seen.add(scene)
        d=next((x for x in reversed(cur['blocks']) if x['k']=='decision'),None)
        if d and d['visual'] is None:d['visual']=b
        else:add(b)
        if keys[0]=='x4':add({'k':'scene','name':'paper'});seen.add('paper')
        continue
    if l.startswith('|'):
        r,i=rows(i);h,body=r[0],r[2:]
        if all(re.fullmatch(r'\*\*\d+\*\*',c) for c in h):add({'k':'stats','items':[{'v':v.strip('*'),'l':t} for v,t in zip(h,body[0])]})
        elif not any(h):
            kv=[{'t':a.strip('*'),'x':b} for a,b in body];d=next((x for x in reversed(cur['blocks']) if x['k']=='decision'),None)
            if cur['id']=='introduction':add({'k':'profile','rows':[[x['t'],x['x']] for x in kv]})
            else:assert d and not d['rows'],l;d['rows']=kv
        else:
            add({'k':'table','head':h,'rows':[[c.replace('**','') for c in q] for q in body]})
            if cur['id']=='system':add({'k':'scene','name':'drift'});seen.add('drift')
            if cur['id']=='experience':add({'k':'demo'})
        continue
    if re.match(r'(\d+\.|-) ',l):
        g=[]
        while i<len(lines) and re.match(r'(\d+\.|-) ',lines[i]):g.append(re.sub(r'^(\d+\.|-) ','',lines[i]));i+=1
        add({'k':'list','items':g});continue
    i+=1
    if cur is None:head['summary']=l;continue
    if re.fullmatch(r'\*[^*]+\*',l):
        if cur['blocks'][-1]['k']=='stats':cur['blocks'][-1]['note']=l.strip('*')
        else:add({'k':'p','text':l.strip('*')})
    elif re.fullmatch(r'\*\*[^*]+\*\*',l):add({'k':'lead','text':l.strip('*')})
    else:add({'k':'p','text':l})
for c in chapters:
    if c['tone']!='black':c['blocks'].insert(0,{'k':'scene','name':'row'})
    for b in c['blocks']:
        if b['k']=='decision':assert b['rows'] and b['visual'],b['title']
chapters[-1]['blocks']+=[{'k':'scene','name':'wall'},{'k':'close'}]
assert len(chapters)==15 and seen=={'ecosystem','menu','payment','question','shape','hand','dashboard','paper','drift'},(len(chapters),seen)
alt=lambda k,t:pics.setdefault(k,t)
demo=[('Open an account',[('welcome','Choose to sign up.'),('goal3','Say what you want from eZiTransact. This comes before any form.'),('bizDone','Add the business name, the type of store and how to reach you.'),('addrDone','Say where the business trades.'),('code','Enter the code sent to the phone.'),('id','Prove who you are with a South African ID or a passport.'),('cam','Take a picture of the document.'),('ready','The account is open.')]),
('Apply for ePay',[('eWelcome','See which documents are needed before starting.'),('e2d','Choose the type of business and the industry.'),('e5d','Say where settlements should go, and how often.'),('e6d','Describe how the business trades.'),('e7','Choose the payment types to accept.'),('e8','Check every section, then confirm and sign.'),('eEnd','Find out what happens next, and when.')]),
('Apply for eXpress',[('safe','Compare the two safes by the same facts.'),('x2d','Describe the business.'),('x4','See which business documents to upload.'),('x6b','Say who owns the business.'),('x10','Upload the owner’s documents.'),('xEnd','The application is in for review.')]),
('Send money',[('tr','Start with the balance: R24,200.'),('who','Choose who to pay.'),('amt','Enter R300.'),('pin','Confirm with a PIN.'),('paid','The receipt shows R302 paid, the R2 fee and R300 received.'),('tr2','The balance is now R23,898.'),('hist','The transfer is the first line in the history.')]),
('Pay with QR on a phone',[('home','Scan sits in the centre of the tab bar.'),('scan','Place the code between the guides.'),('pay','Pay R25 to the shop.'),('bad','A wrong PIN is explained, and the entry is cleared.'),('p2','Try again.'),('ok','The receipt gives the same facts as on the desktop.')])]
for t,s in demo:
    for k,x in s:alt(k,f'{t}: {x}')
alt('x3','The eXpress application, business details')
alt('menu','The dashboard, where the application for eXpress begins')
for k,t in dict(dash='The eZiTransact dashboard with four business figures, two charts and recent invoices').items():pics[k]=t
pictures={}
for k,t in pics.items():
    own=os.path.join(ROOT,'docs','phase112-images',k+'.webp');p=own if k in('system-top','system-components','before-after') else os.path.join(SRC,k+'.png')
    im=Image.open(p).convert('RGB');small=im.width>=1000
    im.save(os.path.join(OUT,'assets','story',k+'.webp'),'WEBP',quality=84,method=6)
    if small:im.resize((720,round(720*im.height/im.width)),Image.LANCZOS).save(os.path.join(OUT,'assets','story',k+'-720.webp'),'WEBP',quality=80,method=6)
    pictures[k]={'w':im.width,'h':im.height,'small':small,'alt':t,'kind':'mobile' if im.width<500 else 'desktop'}
keep={f'{k}.webp' for k in pictures}|{f'{k}-720.webp' for k,v in pictures.items() if v['small']}
for f in os.listdir(os.path.join(OUT,'assets','story')):
    if f not in keep:os.remove(os.path.join(OUT,'assets','story',f))
json.dump({'meta':head,'chapters':chapters,'pictures':pictures,'demo':[{'t':t,'steps':[{'id':k,'text':x} for k,x in s]} for t,s in demo]},open(os.path.join(OUT,'story.json'),'w',encoding='utf8',newline='\n'),ensure_ascii=False,indent=1)
print(len(chapters),'chapters',len(pictures),'pictures',sum(os.path.getsize(os.path.join(OUT,'assets','story',f)) for f in keep)//1024,'KB',head)
