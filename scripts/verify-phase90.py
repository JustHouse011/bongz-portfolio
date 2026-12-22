import zipfile,hashlib,json,pathlib,re
z=zipfile.ZipFile('checkpoints/phase90-pre-optimisation.zip');changed=[];pub=0
for name in z.namelist():
 if name.endswith('/'):continue
 if name.startswith(('src/','public/')) or name in ['package.json','package-lock.json','vite.config.ts','tsconfig.json']:
  same=hashlib.sha256(z.read(name)).digest()==hashlib.sha256(pathlib.Path(name).read_bytes()).digest()
  if not same:changed.append(name)
  if name.startswith('public/'):
   assert same,name
   pub+=1
assert not any(p.startswith(('src/styles/','src/config/')) or p in ['package.json','package-lock.json','vite.config.ts','tsconfig.json'] for p in changed),changed
before=z.read('src/components/expertise/ExpertisePaths.ts').decode().replace('\r\n','\n');after=pathlib.Path('src/components/expertise/ExpertisePaths.ts').read_text();pattern=r'function technology\(\)\{[\s\S]*?(?=export function expertisePaths)';assert re.search(pattern,before).group()==re.search(pattern,after).group()
for name in ['src/components/about/CreativePencil.ts','src/components/about/createAboutScene.ts']:
 a=z.read(name).decode().replace('\r\n','\n');b=pathlib.Path(name).read_text();pattern=r'(?:vertexShader|fragmentShader):`([\s\S]*?)`';assert re.findall(pattern,a)==re.findall(pattern,b),name
assert z.testzip() is None
prior=[]
for manifest in ['artifacts/phase83/checkpoint.json','artifacts/expertise-lightbulb/checkpoint.json']:
 m=json.loads(pathlib.Path(manifest).read_text());assert hashlib.sha256(pathlib.Path(m['path']).read_bytes()).hexdigest()==m['sha256'];prior.append(m['path'])
report={'changedExistingSourceFiles':changed,'publicAssetsBytePreserved':pub,'allStylesAndCreativeConfigurationBytePreserved':True,'lightbulbPathDefinitionsUnchanged':True,'existingAboutShaderStringsUnchanged':True,'geometryComparison':'geometry-comparison.json; original vs optimised paths, vertex attributes and writing data exactly equal','priorCheckpointsVerified':prior,'preCheckpoint':{'path':'checkpoints/phase90-pre-optimisation.zip','bytes':pathlib.Path('checkpoints/phase90-pre-optimisation.zip').stat().st_size,'sha256':hashlib.sha256(pathlib.Path('checkpoints/phase90-pre-optimisation.zip').read_bytes()).hexdigest(),'allMembersReadable':True}}
pathlib.Path('artifacts/phase90/preservation.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
