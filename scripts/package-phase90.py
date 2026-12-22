import pathlib,zipfile,hashlib,json
root=pathlib.Path('.');archive=root/'checkpoints/phase90-review.zip'
assert not archive.exists(),'Preserve existing review checkpoint'
files=[]
for folder in ['src','public','scripts','tests','docs']:
 files.extend(p for p in (root/folder).rglob('*') if p.is_file() and not p.name.startswith('.env'))
for name in ['package.json','package-lock.json','vite.config.ts','tsconfig.json','playwright.config.ts','eslint.config.js','index.html','README.md','home7-asset-audit.json','artifacts/phase77/before.json']:
 p=root/name
 if p.exists():files.append(p)
for p in (root/'artifacts/phase90').rglob('*'):
 if p.is_file() and p.suffix in ['.json','.log','.png','.html','.txt'] and not p.name.endswith('.trace.json') and p.name!='checkpoint.json':files.append(p)
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for p in sorted(set(files)):z.write(p,p.as_posix())
with zipfile.ZipFile(archive) as z:
 assert z.testzip() is None
 for name in ['src/App.tsx','src/providers/PageTransitionProvider.tsx','src/components/about/CreativePencil.ts','public/images/about/bongz-line-portrait.svg','public/images/logo/bongz-logo.svg','docs/phase90-fluidity-performance.md','package-lock.json']:
  assert hashlib.sha256(z.read(name)).digest()==hashlib.sha256(pathlib.Path(name).read_bytes()).digest(),name
 count=len(z.namelist())
result={'path':archive.as_posix(),'bytes':archive.stat().st_size,'sha256':hashlib.sha256(archive.read_bytes()).hexdigest(),'members':count,'allMembersReadable':True,'requiredFilesByteVerified':True,'excluded':'Dependencies,caches,credentials,large videos and raw traces; recordings/traces remain in artifacts/phase90'}
pathlib.Path('artifacts/phase90/checkpoint.json').write_text(json.dumps(result,indent=2));print(json.dumps(result))
