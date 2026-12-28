# 12/28 사장님 "케이크 보관함이 붕 떠 보여요": 둥근 받침이 작업대 폭보다 넓어 왼쪽 발이 허공에 있었음.
# 발을 지우고(받침이 바로 닿게) 조금 줄임(.92, 너무 줄이면 혼자 작아 보임: 사장님 16:58). 자리는 벽 쪽으로 붙임(world.json fix.cake). 한 번만 돌림. 그다음 anchors.py
import os,sys,numpy as np
from PIL import Image
M=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/assets/media/cf-k2-cakec'
K=float(sys.argv[1]) if len(sys.argv)>1 else .92
for i in(1,2,3):
  for s in('','b','c'):
    f=f'{M}{i}{s}.webp';a=Image.open(f).convert('RGBA');p=np.asarray(a).copy();m=p[...,3]>100;h,w=m.shape
    x=np.arange(w);bot=h-1-m[::-1].argmax(0);r=(x-(w-1)/2)/(w/2)
    ok=(abs(r)<.5)|((abs(r)>.9)&(abs(r)<.985))          # 발이 없는 곳의 받침 아랫선
    A=np.c_[np.ones(ok.sum()),np.sqrt(1-r[ok]**2)];(yc,b),*_=np.linalg.lstsq(A,bot[ok],rcond=None)
    y=np.where(abs(r)<.985,yc+b*np.sqrt(np.clip(1-r**2,0,1)),h)+.2
    Y=np.arange(h)[:,None];foot=(abs(r)>.5)&(abs(r)<.96)
    al=p[...,3]*np.where(foot[None],np.clip(y[None]-Y+.5,0,1),1);p[...,3]=al.astype(np.uint8)
    o=Image.fromarray(p,'RGBA');o=o.crop(o.getbbox());o=o.resize((round(o.width*K),round(o.height*K)),Image.LANCZOS);o.save(f,quality=92,method=6);print(i,s,round(yc),round(b),o.size)
