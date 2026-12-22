"""Create an exclusive final review archive; verify CRC and every entry against its source."""
from pathlib import Path
import zipfile,hashlib,json,datetime
root=Path.cwd();demo=root.parent/'Qalo-CRM-demo';target=root/'checkpoints/phase138-final-review.zip'
if target.exists():raise SystemExit('Refusing to overwrite existing checkpoint')
items=[]
for tree in ['src','public','scripts','tests','docs','publication','.github']:
 for p in (root/tree).rglob('*'):
  if p.is_file() and '__pycache__' not in p.parts:items.append((p,p.relative_to(root).as_posix()))
for p in root.iterdir():
 if p.is_file() and (p.suffix in ['.json','.ts','.js','.mjs','.html','.md'] or p.name=='.gitignore'):items.append((p,p.name))
for tree in ['src','public','scripts','tests']:
 for p in (demo/tree).rglob('*'):
  if p.is_file() and '__pycache__' not in p.parts and p.suffix.lower() not in ['.psd','.psb']:items.append((p,'isolated-demo/'+p.relative_to(demo).as_posix()))
for p in demo.iterdir():
 if p.is_file() and (p.suffix in ['.json','.ts','.js','.mjs','.html'] or p.name in ['.vercelignore','.gitignore','.env.example']):items.append((p,'isolated-demo/'+p.name))
def digest(f):
 h=hashlib.sha256()
 while b:=f.read(1024*1024):h.update(b)
 return h.hexdigest()
with zipfile.ZipFile(target,'x',zipfile.ZIP_DEFLATED,compresslevel=1) as z:
 for p,n in items:z.write(p,n)
with zipfile.ZipFile(target) as z:
 crc=z.testzip();differences=[]
 for p,n in items:
  with z.open(n) as a,p.open('rb') as b:
   if digest(a)!=digest(b):differences.append(n)
with target.open('rb') as f:sha=digest(f)
report={'created':datetime.datetime.now().isoformat(),'archive':str(target),'files':len(items),'bytes':target.stat().st_size,'sha256':sha,'crc':'pass' if crc is None else crc,'contentsMatch':not differences,'differences':differences,'scope':'Portfolio source, public assets, docs, tests, tooling, publication assets and root config; isolated-demo source, browser assets, config and tests. Dependencies, generated build outputs, large historic recordings and checkpoints excluded; complete recovery archive preserves earlier working state.'}
target.with_suffix('.verification.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
