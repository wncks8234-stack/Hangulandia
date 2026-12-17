# 3D 카페 그림 규격 코드 (12/17). 그림마다 [게임 크기 w, h, 바닥 기준점 ax, ay(그림 안 비율)]를 재서
# cafe-proto.html 의 `const ASZ={...};` 줄을 다시 씀. 바닥 기준점 = 물건이 바닥에 닿는 마름모의 가운데.
# 쓰는 법: python3 tools/cafe-art/anchors.py   (새 그림을 넣은 뒤 꼭 다시 돌리기)
import glob,os,re,json
from PIL import Image
import numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
out={}
for f in sorted(glob.glob(os.path.join(ROOT,'assets/media/cf-k2-*.webp'))+glob.glob(os.path.join(ROOT,'assets/media/cf-tp-*.webp'))+glob.glob(os.path.join(ROOT,'assets/media/cf-cp-*.webp'))):
    k=os.path.basename(f)[3:-5]
    a=np.asarray(Image.open(f).convert('RGBA'))[...,3]>40
    ys,xs=np.nonzero(a);y1=ys.max();h,w=a.shape
    # 바닥 마름모 너비 = 아래쪽 35% 안에서 가장 넓은 줄 (상자 모양은 몸통 너비, 테이블은 받침 너비, 의자는 다리 벌림)
    band=a[int(y1-h*.35):y1+1];W=0;xa=xb=0
    for row in band:
        xs_=np.nonzero(row)[0]
        if len(xs_) and xs_.max()-xs_.min()>W:W=xs_.max()-xs_.min();xa,xb=xs_.min(),xs_.max()
    ax=(xa+xb)/2/w; ay=(y1-W*.367/2)/h
    out[k]=[round(w/2.5,1),round(h/2.5,1),round(ax,3),round(ay,3)]
p=os.path.join(ROOT,'tools/cafe-src/cafe-proto.html');s=open(p).read()
line='const ASZ='+json.dumps(out,separators=(',',':'))+';'
s2,n=re.subn(r'const ASZ=\{.*?\};',lambda m:line,s)
assert n==1,'ASZ line missing';open(p,'w').write(s2);print(len(out),'items')
