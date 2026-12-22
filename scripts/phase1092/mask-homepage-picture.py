"""Phase 10.9.2: replaces the names and the account number in the eNL homepage picture with the fictional ones used in the case study.
Each old line is fitted first (size, weight, place, slope, strength), so the new line is drawn exactly the same way. Nothing outside the
boxes changes.   python scripts/phase1092/mask-homepage-picture.py <original png> <output png> <preview folder>"""
import sys,os,json,numpy as np
from PIL import Image,ImageDraw,ImageFont

def minimize(f,start,steps,rounds=26):
 """Plain coordinate search: no extra library needed."""
 p=list(start);e=f(p);st=list(steps)
 for _ in range(rounds):
  moved=False
  for i in range(len(p)):
   for d in (st[i],-st[i]):
    q=p[:];q[i]+=d;n=f(q)
    if n<e:p,e,moved=q,n,True;break
  if not moved:st=[a/2 for a in st]
 return e,tuple(p)
src,out,prev=sys.argv[1:4]
FONT=os.path.expandvars(r'%LOCALAPPDATA%\Microsoft\Windows\Fonts\Inter-VariableFont_opsz,wght.ttf')
if not os.path.exists(FONT):FONT=r'C:\Windows\Fonts\Inter-VariableFont_opsz,wght.ttf'
S,D,P=(3600,660),(2030,530),(3130,1570)
# area, box inside it (left, top, right, bottom), old words, new words, first size
L=[(S,(137,319,270,338),'Account 1026738902','Account 0000000001',14.5),(S,(137,339,238,355),'Nthabeleng Likotsi','Naledi Lorem',12),
 (D,(262,389,341,403),'Nthabeleng Likotsi','Naledi Lorem',9.5),(D,(262,429,339,443),'Kamogelo Dlamini','Karabo Dolor',9.5),(D,(262,470,317,484),'Fundile Ntuli','Fanele Nulla',9.5),
 (D,(261,510,333,524),'Thabo Mthembu','Tumelo Magna',9.5),(D,(260,551,335,565),'Phindile Khumalo','Palesa Krona',9.5),(P,(90,715,214,737),'Nthabeleng Likotsi','Naledi Lorem',15)]
im=Image.open(src);im.load();A=np.array(im);base=A.copy();UP=6;cache={}
def ink(text,size,weight,x,y,slope,w,h):
 k=(round(size*UP*4)/4,round(weight/10)*10)
 if k not in cache:
  f=ImageFont.truetype(FONT,k[0]);f.set_variation_by_axes([14,k[1]]);cache[k]=f
 m=Image.new('L',((w+40)*UP,(h+40)*UP),0);ImageDraw.Draw(m).text((20*UP,20*UP),text,font=cache[k],fill=255,anchor='ls')
 m=m.transform((w*UP,h*UP),Image.AFFINE,(1,0,(20-x)*UP,-slope,1,(20-y+slope*x)*UP),Image.BICUBIC)
 return np.asarray(m.resize((w,h),Image.BOX),float)/255
report=[]
for (ox,oy),(l,t,r,b),old,new,size0 in L:
 l+=ox;r+=ox;t+=oy;b+=oy;w,h=r-l,b-t;box=base[t:b,l:r,:3].astype(float)
 # The card behind the words is an even surface: fit a plane to its clean pixels, in and around the box.
 Y,X=np.mgrid[t-2:b,l-2:r+8];area=base[t-2:b,l-2:r+8,:3].astype(float);lum=area.sum(2);clean=lum>=np.percentile(lum,55);M=np.stack([np.ones(clean.sum()),X[clean]-l,Y[clean]-t],1)
 plane=np.linalg.lstsq(M,area[clean],rcond=None)[0];yy,xx=np.mgrid[0:h,0:w];bg=np.stack([np.ones((h,w)),xx,yy],2)@plane
 dark=bg-box;q=dark.sum(2);strong=q>np.percentile(q,97);col=np.median(box[strong],0);full=(bg[strong]-box[strong]).mean(0)
 shade=(dark*full).sum(2)/(full@full)
 def loss(p,ret=False):
  m=ink(old,p[0],p[1]*100,p[2],p[3],p[4]/100,w,h);g=(m*shade).sum()/max(1e-6,(m*m).sum());e=((m*g-shade)**2).mean();return (e,g) if ret else e
 best=None
 for s in np.linspace(.88,1.14,9):
  for y in np.linspace(h*.6,h*.85,5):
   for x in (1,2.5):
    for sl in (-.3,.2,.7):
     c=(loss((size0*s,3,x,y,sl)),(size0*s,3,x,y,sl))
     if best is None or c<best:best=c
 for _ in range(2):
  best=min(best,minimize(loss,best[1],(.4,.5,.5,.5,.3)))
 p=best[1];e,_=loss(p,True);was=ink(old,p[0],p[1]*100,p[2],p[3],p[4]/100,w,h);g=np.clip(shade,0,None)[was>.08].sum()/was[was>.08].sum();g*=1.2 if size0 in(12,15) else 1;m=ink(new,p[0],p[1]*100,p[2],p[3],p[4]/100,w,h)
 rng=np.random.default_rng(7);noise=np.std(area[clean].mean(1)-(M@plane).mean(1))
 px=bg+rng.normal(0,min(noise,1.2),(h,w,1))-m[...,None]*g*full
 A[t:b,l:r,:3]=np.clip(np.round(px),0,255);report.append(dict(box=[l,t,r,b],new=new,size=round(float(p[0]),2),weight=round(p[1]*100),slope=round(float(p[4]),2),strength=round(float(g),2),error=round(float(e**.5),3)))
 print(report[-1])
n=Image.fromarray(A,im.mode);n.save(out,'PNG',optimize=True,**{k:v for k,v in im.info.items() if k in('dpi','icc_profile')})
diff=(A!=base).any(2)
for x in report:
 l,t,r,b=x['box'];diff[t:b,l:r]=False
print('pixels changed outside the boxes:',int(diff.sum()))
for i,(ox,oy,w,h) in enumerate([(3650,930,420,120),(2240,890,420,260),(3150,2260,400,60)]):
 c=Image.new('RGB',(w*3,h*6+10),'red');c.paste(Image.fromarray(base).convert('RGB').crop((ox,oy,ox+w,oy+h)).resize((w*3,h*3),Image.LANCZOS),(0,0));c.paste(n.convert('RGB').crop((ox,oy,ox+w,oy+h)).resize((w*3,h*3),Image.LANCZOS),(0,h*3+10));c.save(f'{prev}/mask-{i}.png')
json.dump(report,open(f'{prev}/mask.json','w'),indent=1)
