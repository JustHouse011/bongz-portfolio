"""Puts the corrected dashboard on the laptop in the eZiTransact homepage picture. The laptop, its hinge, the background and the soft
reflection on the screen stay as they were; nothing outside the screen changes.
python scripts/phase1161/replace-ezitransact-screen.py <old png> <dashboard at 2880 x 2048> <output png> <preview folder>"""
import sys,numpy as np
from collections import deque
from PIL import Image,ImageFilter
src,dash,out,prev=sys.argv[1:5];X0,Y0,WD,HT=2500,1000,2700,1650
im=Image.open(src);im.load();A=np.array(im);O=A[Y0:Y0+HT,X0:X0+WD,:3].astype(float)
# Dashboard to laptop, measured from 308 unchanged details (largest error 0.4 px).
H=np.array([[9.19454795e-01,1.60756964e-05,2.51329732e+03],[-6.29647907e-06,9.19481152e-01,1.04300428e+03],[-4.21234980e-09,-5.69515450e-10,1]])
M=np.linalg.inv(H)@np.array([[1,0,X0],[0,1,Y0],[0,0,1]],float);M/=M[2,2]
N=np.asarray(Image.open(dash).convert('RGB').transform((WD,HT),Image.PERSPECTIVE,tuple(M.flatten()[:8]),Image.BICUBIC)).astype(float)
# The screen: flood in from the laptop body through dark, grey pixels, only near the edges, and keep 3 px of the old edge.
lum=O.mean(2);dark=(lum<215)&(np.ptp(O,axis=2)<26);near=np.zeros((HT,WD),bool);near[:56]=near[1560:]=True;near[:,:38]=near[:,2650:]=True;near[:130,:130]=near[:130,2540:]=True
free=dark&near;body=np.zeros((HT,WD),bool);q=deque([(0,0),(0,WD-1),(HT-1,0),(HT-1,WD-1)]);body[0,0]=body[0,-1]=body[-1,0]=body[-1,-1]=True
while q:
 y,x=q.popleft()
 for a,b in((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
  if 0<=a<HT and 0<=b<WD and free[a,b] and not body[a,b]:body[a,b]=True;q.append((a,b))
body[1625:]=True # keyboard deck
screen=~(np.asarray(Image.fromarray((body*255).astype('uint8')).filter(ImageFilter.MaxFilter(7)))>0)
# One connected area only, so no loose keys or gaps under the hinge.
seen=np.zeros_like(screen);q=deque([(400,1300)]);seen[400,1300]=True
while q:
 y,x=q.popleft()
 for a,b in((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
  if 0<=a<HT and 0<=b<WD and screen[a,b] and not seen[a,b]:seen[a,b]=True;q.append((a,b))
screen=seen
# Reflection: strength measured on purple that did not change; white level measured where both screens are plain.
pts=np.array([(50,450,.78),(250,150,.77),(350,150,.78),(550,130,.81),(650,100,.81),(750,80,.83),(850,120,.86),(350,1050,.93),(450,1050,.93),(750,750,.93),(850,750,.93),(950,780,.95),(950,850,.98),(1050,850,.98),(1430,340,.98)])
k=np.linalg.lstsq(np.c_[np.ones(len(pts)),pts[:,:2]],pts[:,2],rcond=None)[0];yy,xx=np.mgrid[0:HT,0:WD];s=np.clip(k[0]+k[1]*xx+k[2]*yy,.7,1)[...,None]
B=25;h,w=HT//B,WD//B;G=np.full((h,w,3),np.nan)
plain=screen&(N.min(2)>242)&(lum>236)
for j in range(h):
 for i in range(w):
  m=plain[j*B:(j+1)*B,i*B:(i+1)*B]
  if m.sum()>60:G[j,i]=np.median((O[j*B:(j+1)*B,i*B:(i+1)*B]+s[j*B:(j+1)*B,i*B:(i+1)*B]*(255-N[j*B:(j+1)*B,i*B:(i+1)*B]))[m],0)
while np.isnan(G).any():
 P=np.pad(G,((1,1),(1,1),(0,0)),constant_values=np.nan);nb=np.stack([P[1+a:1+a+h,1+b:1+b+w] for a in(-1,0,1) for b in(-1,0,1)]);hole=np.isnan(G)
 with np.errstate(all='ignore'):
  import warnings;warnings.simplefilter('ignore');G[hole]=np.nanmean(nb,0)[hole]
W=np.stack([np.asarray(Image.fromarray(G[...,c].astype('float32')).resize((WD,HT),Image.BICUBIC)) for c in range(3)],2);W=np.minimum(W,255)
F=W-s*(255-N);R=O.copy();R[screen]=F[screen]
# Left edge beside the highlighted menu row and its lines: rebuild the 8 px rim from plain rows just above and below.
cols=slice(22,42);change=~screen[:,cols]
def rim(a,b):
 """How much screen each rim pixel shows, 0 to 1, read from plain rows."""
 e=np.median(O[a:b,cols],0);full=np.median(O[a:b,44:50],(0,1));dk=e[0];return dk,np.clip(((e-dk)/(full-dk)).mean(1),0,1)
for top,end in((180,196),(350,480),(632,658)):
 (d0,a0),(d1,a1)=rim(top-16,top),rim(end,end+16)
 for y in range(top,end):
  t=(y-top)/(end-top);dk=d0*(1-t)+d1*t;al=(a0*(1-t)+a1*t)[:,None];R[y,cols]=np.where(change[y][:,None],dk*(1-al)+F[y,cols]*al,R[y,cols])
A[Y0:Y0+HT,X0:X0+WD,:3]=np.clip(np.round(R),0,255);n=Image.fromarray(A,im.mode);n.save(out,'PNG',optimize=True,**{k:v for k,v in im.info.items() if k in('dpi','icc_profile')})
D=(A!=np.asarray(im)).any(2);ys,xs=np.nonzero(D);print('changed area',xs.min(),ys.min(),xs.max(),ys.max(),'reflection',k.round(5),'fits to',np.abs(np.c_[np.ones(len(pts)),pts[:,:2]]@k-pts[:,2]).max().round(3))
r=n.convert('RGB');r.crop((2450,980,5250,2680)).resize((1600,971),Image.LANCZOS).save(f'{prev}/new-screen.png')
c=Image.new('RGB',(1500,1800),'red')
for i,(x,y) in enumerate([(2500,2440),(4700,2440),(2500,1030),(4760,1030),(2500,1330),(4000,2440)]):c.paste(r.crop((x,y,x+450,y+200)).resize((740,329),Image.LANCZOS),((i%2)*750,(i//2)*340))
c.paste(r.crop((3000,2300,4500,2580)),(0,1020));c.paste(r.crop((2520,1250,4020,1750)),(0,1300));c.save(f'{prev}/new-detail.png')
