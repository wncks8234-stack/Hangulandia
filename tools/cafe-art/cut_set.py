# 2줄 시트(1줄 아일랜드, 2줄 뒤 작업대) 자르기: python3 cut_set.py sheet.png 테마1 테마2 ...
import sys,os,tempfile
sys.path.insert(0,os.path.dirname(__file__))
from cut_sheet import cut
from PIL import Image
import numpy as np
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
f=sys.argv[1];names=sys.argv[2:]
S=Image.open(f).convert('RGB');H=S.height;a=np.asarray(S).min(axis=2)<235;cnt=a.sum(axis=1)
lo,hi=int(H*.35),int(H*.65);m=lo+int(np.argmin(cnt[lo:hi]))
for (y0,y1),pre,W in (((0,m),'isl',465),((m,H),'back',642)):
  tf=tempfile.mktemp(suffix='.png');S.crop((0,y0,S.width,y1)).save(tf)
  it=sorted(sorted(cut(tf),key=lambda t:-(t[2]-t[0])*(t[3]-t[1]))[:len(names)],key=lambda t:t[0])
  for n,t in zip(names,it):
    im=t[4];im=im.resize((W,round(im.height*W/im.width)),Image.LANCZOS);im.save(os.path.join(R,f'assets/media/cf-k2-{pre}-{n}.webp'),quality=90,method=6);print(pre,n,im.size)
