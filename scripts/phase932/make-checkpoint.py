"""Create a recovery/review checkpoint without overwriting an existing one, then verify it byte for byte.
Usage: python make-checkpoint.py <name> "<purpose>"   (run from the project root)
Members follow the earlier checkpoints: source, public, scripts, tests, docs, .github, root configuration,
previous verification records, the review artifacts carried by phase931-pre-mobile.zip and the Phase 9.3.1/9.3.2 artifacts
(raw loading frames excluded)."""
import hashlib, json, os, sys, zipfile
name, purpose = sys.argv[1], sys.argv[2]
zpath, vpath = f'checkpoints/{name}.zip', f'checkpoints/{name}.verification.json'
if os.path.exists(zpath) or os.path.exists(vpath):
    sys.exit(f'{zpath} already exists; checkpoints are never overwritten')
ROOT_FILES = ['.gitignore', 'README.md', 'eslint.config.js', 'index.html', 'package-lock.json', 'package.json',
              'playwright.config.ts', 'tsconfig.json', 'vite.config.ts']
TREES = ['src', 'public', 'scripts', 'tests', 'docs', '.github']  # .github kept as in earlier checkpoints
BASE = 'checkpoints/phase931-pre-mobile.zip'
CURRENT = ['phase931', 'phase932']
def walk(top):
    for d, dirs, files in os.walk(top):
        dirs[:] = sorted(x for x in dirs if x not in ('node_modules', 'dist', 'dist-before', '__pycache__'))
        for f in sorted(files):
            yield os.path.join(d, f).replace(os.sep, '/')
members = [f for f in ROOT_FILES if os.path.isfile(f)]
for t in TREES:
    members += list(walk(t)) if os.path.isdir(t) else []
members += sorted(f'checkpoints/{f}' for f in os.listdir('checkpoints') if f.endswith('.verification.json') and f != f'{name}.verification.json')
# Review artifacts: exactly those carried by the previous checkpoint, plus everything from the current phases.
with zipfile.ZipFile(BASE) as base:
    members += [m for m in base.namelist() if m.startswith('artifacts/') and os.path.isfile(m)]
for a in CURRENT:
    for f in walk(f'artifacts/{a}') if os.path.isdir(f'artifacts/{a}') else []:
        if '/loading/' in f and f.endswith('.jpg'):
            continue  # raw screencast frames: summarised in report.json and the review recordings
        members.append(f)
members = list(dict.fromkeys(members))
with zipfile.ZipFile(zpath, 'x', zipfile.ZIP_DEFLATED) as z:
    for m in members:
        z.write(m, m)
mismatch, missing = [], []
with zipfile.ZipFile(zpath) as z:
    crc = z.testzip() is None
    for m in z.namelist():
        if not os.path.exists(m):
            missing.append(m)
        elif open(m, 'rb').read() != z.read(m):
            mismatch.append(m)
sha = hashlib.sha256(open(zpath, 'rb').read()).hexdigest()
record = {'checkpoint': zpath, 'purpose': purpose, 'sha256': sha, 'members': len(members), 'crcTest': 'pass' if crc else 'FAIL',
          'membersByteIdenticalToDisk': len(members) - len(mismatch) - len(missing), 'mismatches': mismatch, 'missingFromDisk': missing}
with open(vpath, 'x', newline='\r\n') as f:
    json.dump(record, f, indent=1)
print(json.dumps(record, indent=1))
