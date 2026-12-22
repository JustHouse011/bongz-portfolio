"""Rebuilds the eNL homepage picture sizes with the Phase 9.0.2 recipe, then checks that nothing visible changed outside the edited lines.
python scripts/phase1092/rebuild-homepage-variants.py <edited png> <folder with the previous files> <mask.json>"""
import sys,os,json,shutil,numpy as np
from PIL import Image
new,old,boxes=sys.argv[1:4];d='public/images/hero';boxes=[b['box'] for b in json.load(open(boxes))]
shutil.copyfile(new,f'{d}/eNL Mutual Bank.png');im=Image.open(new);im.load();base=im.convert('RGBa')
for w in [768,1280,1920,2560,3200,4000,5000]:
 h=round(im.height*w/im.width);r=(base.resize((w,h),Image.LANCZOS) if w!=im.width else base).convert('RGBA');name=f'enl-mutual-bank-{w}.webp'
 r.save(f'{d}/{name}','WEBP',quality=90,method=6,alpha_quality=100,exact=True)
 a,b=(np.asarray(Image.open(f'{p}/{name}').convert('RGB'),int) for p in (old,d));x=np.abs(a-b).max(2);k=w/im.width
 for l,t,q,v in boxes:x[max(0,int(t*k)-18):int(v*k)+18,max(0,int(l*k)-18):int(q*k)+18]=0
 print(name,os.path.getsize(f'{old}/{name}'),'->',os.path.getsize(f'{d}/{name}'),'largest difference elsewhere',x.max())
