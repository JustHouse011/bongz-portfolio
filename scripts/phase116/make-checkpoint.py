"""Make a checkpoint and check every file in it against the disk. An existing checkpoint is never overwritten.
python scripts/phase116/make-checkpoint.py <new name> <previous name>   (from the project folder)
It holds all source, tests, scripts and documents, the files in the project folder itself, and the review evidence the previous checkpoint held."""
import datetime,hashlib,json,os,sys,zipfile
name,previous=sys.argv[1:3];target=f'checkpoints/{name}.zip';record=f'checkpoints/{name}.verification.json'
if os.path.exists(target) or os.path.exists(record):sys.exit(f'{target} already exists')
def walk(top):
    for folder,folders,files in os.walk(top):
        folders[:]=sorted(f for f in folders if f!='__pycache__')
        for f in sorted(files):yield os.path.join(folder,f).replace(os.sep,'/')
def digest(stream):
    h=hashlib.sha256()
    while block:=stream.read(1<<20):h.update(block)
    return h.hexdigest()
members=sorted(f for f in os.listdir('.') if os.path.isfile(f))
for tree in ('.github','src','public','scripts','tests','docs'):members+=walk(tree)
with zipfile.ZipFile(f'checkpoints/{previous}.zip') as old:before=[f for f in old.namelist() if not f.endswith('/')]
members+=[f for f in before if f.startswith('artifacts/') and os.path.isfile(f)]
members+=sorted(f'artifacts/phase10/{f}' for f in os.listdir('artifacts/phase10') if f.startswith('frozen-baseline'))
members+=list(walk('artifacts/phase1161')) if os.path.isdir('artifacts/phase1161') else []
members=list(dict.fromkeys(members));gone=[f for f in before if f not in set(members)]
with zipfile.ZipFile(target,'x',zipfile.ZIP_DEFLATED) as z:
    for f in members:z.write(f,f)
with zipfile.ZipFile(target) as z:
    crc=z.testzip() is None;differ=[]
    for f in members:
        with z.open(f) as a,open(f,'rb') as b:
            if digest(a)!=digest(b):differ.append(f)
    count=len(z.namelist())
with open(target,'rb') as f:sha=digest(f)
result={'created':datetime.datetime.now().isoformat(timespec='seconds'),'files':count,'bytes':os.path.getsize(target),'sha256':sha,'crc':'pass' if crc else 'FAIL','contentsMatch':not differ and count==len(members)}
with open(record,'x',encoding='utf8') as f:json.dump(result,f,indent=1)
print(json.dumps(result,indent=1));print('differ',differ);print('in the previous checkpoint but not this one',gone)
