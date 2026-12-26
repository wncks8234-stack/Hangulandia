# 뒤 작업대 그림을 u 방향(긴 앞면 방향)으로 늘림. 가운데 판을 같은 각도로 이어 붙여요(세로선·각도 유지).
# python3 stretch_back.py  → cf-k2-back-<테마>.webp(3.3칸) 에서 cf-k2-back<단계>-<테마>.webp 를 만듦
import glob,os,numpy as np
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
M=os.path.join(R,'assets/media');LEN=[4.0,4.6,5.2];BASE=3.3
PX=64.2*2.5;PY=23.555*2.5
import sys
ONLY=set(sys.argv[1:])
for f in sorted(glob.glob(M+'/cf-k2-back-*.webp')):
  th=os.path.basename(f)[11:-5]
  if ONLY and th not in ONLY:continue
  a=Image.open(f).convert('RGBA');w,h=a.size
  for L,ln in enumerate(LEN):
    d=ln-BASE;dx=int(round(PX*d));dy=int(round(PY*d))
    s=PY/PX;out=Image.new('RGBA',(w+dx,h+dy+int(PX*.5*s)+2),(0,0,0,0))
    xm=int(w*.42);slab=int(PX*.5)
    left=a.crop((0,0,xm,h));right=a.crop((xm,0,w,h));sl=a.crop((xm-slab,0,xm,h))
    out.paste(left,(0,0),left)
    t=0
    while t<dx:
      k=min(slab,dx-t);piece=sl.crop((0,0,k,h))
      out.alpha_composite(piece,(xm+t,int(round((slab+t)*s))))
      t+=k
    out.alpha_composite(right,(xm+dx,dy))
    out=out.crop(out.getchannel('A').getbbox())
    out.save(os.path.join(M,f'cf-k2-back{L}-{th}.webp'),quality=90,method=4)
  print(th,end=' ')
