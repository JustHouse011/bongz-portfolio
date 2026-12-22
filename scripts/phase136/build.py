"""Phase 13.6: turns the approved Phase 13.3 text (docs/phase133-crm-case-study.md) into the study's story.json.
python scripts/phase136/build.py   (from the project folder)
The wording is the approved wording. Figures that an approved Phase 13.4 scene now shows are replaced by that scene,
and the few lines the Phase 13.5 and 13.6 briefs changed are applied in EDITS, so every change is listed in one place."""
import json, re
SRC = 'docs/phase133-crm-case-study.md'
OUT = 'src/case-studies/enl-qalo-crm/story.json'
text = open(SRC, encoding='utf8').read()

# Wording the later briefs set (Phase 13.5 §14, Phase 13.6 §16) or that changed with the isolated demo.
EDITS = [
    ('**Experience it:** the Figma prototype and the live demo (see "Experience the product").',
     '**Experience it:** the interactive Figma prototype and the live CRM demo (see "Designed. Engineered. Experienced.").'),
    ('No Viewer exists in the demonstration data, so this view comes from the source rules, not a capture.',
     'No Viewer exists in the original demonstration data, so this view comes from the source rules. The portfolio demo adds one read-only Demo Viewer so the role can be tried.'),
]
for a, b in EDITS:
    assert text.count(a) == 1, a
    text = text.replace(a, b)

def rich(s):
    s = re.sub(r'(?<!\*)\*(?!\*)([^*]+?)(?<!\*)\*(?!\*)', r'\1', s)  # single *italics* are not used in the story format
    return s.replace('`', '')

def plain(s):
    return rich(s).replace('**', '')

alts = {}
chapters = []
parts = re.split(r'\n## ', '\n' + text.split('\n---\n', 1)[1])
for part in parts:
    if not part.strip():
        continue
    head, _, body = part.partition('\n')
    m = re.match(r'(\d\d) · (.+)', head)
    if m:
        n, title = m.groups()
    else:
        n, title = '00', 'In one minute'
    blocks, lines, i = [], body.split('\n'), 0
    while i < len(lines):
        line = lines[i]
        if not line.strip() or line.strip() == '---':
            i += 1; continue
        if line.startswith('```'):
            j = i + 1
            while not lines[j].startswith('```'): j += 1
            blocks.append({'k': 'scene', 'name': 'iaTree'}); i = j + 1; continue
        if line.startswith('!['):
            items = []
            while i < len(lines) and lines[i].startswith('!['):
                alt, src = re.match(r'!\[(.+?)\]\(.+?/([\w-]+)\.webp\)', lines[i]).groups()
                alts[src] = alt; items.append({'id': src}); i += 1
            blocks.append({'k': 'fig', 'layout': {1: 'wide', 2: 'duo', 3: 'trio'}[len(items)], 'items': items,
                           'caption': ' · '.join(alts[x['id']] for x in items)})
            continue
        if line.startswith('|'):
            rows = []
            while i < len(lines) and lines[i].startswith('|'):
                cells = [plain(c.strip()) for c in lines[i].strip().strip('|').split('|')]
                if not set(''.join(cells)) <= set('-: '): rows.append(cells)
                i += 1
            blocks.append({'k': 'table', 'head': rows[0], 'rows': rows[1:]} if any(rows[0]) else {'k': 'profile', 'rows': rows[1:]})
            continue
        if line.startswith('### '):
            blocks.append({'k': 'h', 'text': rich(line[4:])}); i += 1; continue
        if line.startswith('> '):
            blocks.append({'k': 'lead', 'text': rich(line[2:])}); i += 1; continue
        if re.match(r'(- |\d+\. )', line):
            items = []
            while i < len(lines) and (re.match(r'(- |\d+\. )', lines[i]) or lines[i].startswith('  ')):
                cur = lines[i]
                if cur.startswith('  ') and items:
                    sub = cur.strip()
                    if sub.startswith('- '):
                        items[-1] += (' ' if items[-1].endswith(':**') or items[-1].endswith(':') else ' ') + rich(sub[2:])
                    elif sub:
                        items[-1] += ' ' + rich(sub)
                else:
                    num = re.match(r'(\d+)\. ', cur)
                    items.append((f'**{num.group(1)}.** ' if num else '') + rich(re.sub(r'^(- |\d+\. )', '', cur)))
                i += 1
            blocks.append({'k': 'list', 'items': items}); continue
        if re.fullmatch(r'\*\*[^*]+\*\*', line.strip()):
            blocks.append({'k': 'h', 'text': plain(line)}); i += 1; continue
        blocks.append({'k': 'p', 'text': rich(line)}); i += 1
    chapters.append({'n': n, 'title': title, 'blocks': blocks})

def find(ch, pred):
    for k, b in enumerate(ch['blocks']):
        if pred(b): return k
    raise KeyError(ch['n'])

def fig_with(ch, pid):
    return find(ch, lambda b: b['k'] == 'fig' and any(x['id'] == pid for x in b['items']))

def scene(name): return {'k': 'scene', 'name': name}

by = {c['n']: c for c in chapters}
def replace(n, pid, *names):
    c = by[n]; k = fig_with(c, pid); c['blocks'][k:k + 1] = [scene(x) for x in names]
def replace_block(n, pred, *names):
    c = by[n]; k = find(c, pred); c['blocks'][k:k + 1] = [scene(x) for x in names]
def insert_after(n, pred, *names):
    c = by[n]; k = find(c, pred); c['blocks'][k + 1:k + 1] = [scene(x) for x in names]
def drop(n, pred):
    c = by[n]; del c['blocks'][find(c, pred)]

# Where the approved storyboard (Phase 13.4) places each scene.
insert_after('02', lambda b: b['k'] == 'lead', 'complexity')
replace('03', 'lib-application-shell', 'chain')
drop('04', lambda b: b['k'] == 'table' and b['head'][0] == 'Role')           # shown by the permission matrix in the roles scene
replace('04', 'app-role-supervisor', 'roles')
replace('05', 'app-enl-overview', 'workspace')
insert_after('06', lambda b: b['k'] == 'scene' and b['name'] == 'iaTree', 'architecture')
replace('07', 'fig-enl-overview', 'assembly')
replace('07', 'app-enl-conversation', 'journey')
for pid in ('app-enl-tickets', 'app-enl-visitors', 'app-enl-reports'):
    drop('07', lambda b, pid=pid: b['k'] == 'fig' and b['items'][0]['id'] == pid)   # these screens are in the gallery
c = by['07']; k = fig_with(c, 'app-enl-products'); c['blocks'][k]['items'] = [{'id': 'app-enl-products'}]; c['blocks'][k]['layout'] = 'wide'; c['blocks'][k]['caption'] = alts['app-enl-products']
by['07']['blocks'].append(scene('gallery'))
replace('08', 'app-qalo-overview-dark', 'glass')
replace('08', 'lib-buttons', 'designSystem')
drop('08', lambda b: b['k'] == 'table' and b['head'][0] == 'Foundation')     # the counts are in the design system scene
replace('09', 'fig-screens-enl', 'parity')
drop('09', lambda b: b['k'] == 'table')                                       # the measured figures are in the parity scene
replace_block('10', lambda b: b['k'] == 'table', 'engineering')
replace_block('11', lambda b: b['k'] == 'table', 'validation')
replace('12', 'fig-tab-enl-overview', 'responsive')
c = by['13']; k = find(c, lambda b: b['k'] == 'h' and b['text'] == 'Experience the product'); c['blocks'][k:] = [scene('experiences')]
c = by['14']; k = find(c, lambda b: b['k'] == 'list')
c['blocks'][k] = {'k': 'cards', 'items': [{'t': re.match(r'\*\*(.+?):\*\*', i).group(1), 'x': (lambda s: s[0].upper() + s[1:])(re.sub(r'^\*\*.+?:\*\* ', '', i))} for i in c['blocks'][k]['items']]}
drop('15', lambda b: b['k'] in ('p', 'h') and b['text'].lstrip('*').startswith('Two organisations.'))   # the closing scene says it
by['15']['blocks'].append(scene('closing'))

nav = {'00': 'In one minute', '01': 'Two identities', '02': 'The challenge', '03': 'My role', '04': 'Four roles', '05': 'Shared foundations',
       '06': 'Information architecture', '07': 'Workflows', '08': 'Visual language', '09': 'Code to design', '10': 'Engineering',
       '11': 'Validation', '12': 'Responsive', '13': 'Outcomes', '14': 'Looking ahead', '15': 'Conclusion'}
ids = {'00': 'summary', '01': 'identities', '02': 'challenge', '03': 'role', '04': 'roles', '05': 'foundations', '06': 'architecture',
       '07': 'workflows', '08': 'visual-language', '09': 'code-to-design', '10': 'engineering', '11': 'validation', '12': 'responsive',
       '13': 'outcomes', '14': 'looking-ahead', '15': 'conclusion'}
tone = {'03': 'paper', '11': 'paper', '12': 'paper'}
out = {'chapters': [{'id': ids[c['n']], 'n': c['n'], 'nav': nav[c['n']], 'title': c['title'], 'tone': tone.get(c['n'], 'black'), 'blocks': c['blocks']} for c in chapters],
       'alts': alts}
used = sorted({x['id'] for c in chapters for b in c['blocks'] if b['k'] == 'fig' for x in b['items']})
import os, struct
def size(path):
    # Width and height from a WebP header (VP8, VP8L or VP8X), so no image library is needed.
    d = open(path, 'rb').read(30); kind = d[12:16]
    if kind == b'VP8X': return 1 + int.from_bytes(d[24:27], 'little'), 1 + int.from_bytes(d[27:30], 'little')
    if kind == b'VP8L': b = int.from_bytes(d[21:25], 'little'); return (b & 0x3FFF) + 1, ((b >> 14) & 0x3FFF) + 1
    w, h = struct.unpack('<HH', d[26:30]); return w & 0x3FFF, h & 0x3FFF
folder = 'src/case-studies/enl-qalo-crm/assets/story/'
def kind(w, h): return 'mobile' if w < 500 else 'tablet' if w < 900 else 'desktop'
pics = {}
for pid in used:
    w, h = size(folder + pid + '.webp')
    pics[pid] = {'w': w, 'h': h, 'small': os.path.exists(folder + pid + '-720.webp'), 'alt': alts[pid], 'kind': kind(w, h)}
out['pictures'] = pics
json.dump(out, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(chapters), 'chapters;', sum(len(c['blocks']) for c in chapters), 'blocks; figures use', used)
print('scenes:', [b['name'] for c in chapters for b in c['blocks'] if b['k'] == 'scene'])
