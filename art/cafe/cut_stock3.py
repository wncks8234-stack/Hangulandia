# 진열대 3줄 그림(가득·70%·30% × 단계 1·2·3) 자르기. 시트 하나에 같은 배율(3단계 폭 = 기존 3단계 폭)
# python3 cut_stock3.py sheet.png oven
import sys,os
sys.path.insert(0,os.path.dirname(__file__))
from cut_sheet import cut
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
f,k=sys.argv[1],sys.argv[2]
import tempfile
import numpy as np
S=Image.open(f).convert('RGB');H=S.height;rows=[]
a=np.asarray(S).min(axis=2)<235;cnt=a.sum(axis=1)
def best(y0):
  lo,hi=int(y0-H*.12),int(y0+H*.12);return lo+int(np.argmin(cnt[lo:hi]))
cuts=[0,best(H/3),best(2*H/3),H]
for i in range(3):
  # 줄마다 따로 자름(위아래 물건이 닿아 붙는 것 방지)
  tf=tempfile.mktemp(suffix='.png');S.crop((0,cuts[i],S.width,cuts[i+1])).save(tf)
  r=cut(tf);r=sorted(r,key=lambda t:-(t[2]-t[0])*(t[3]-t[1]))[:3];rows.append(sorted(r,key=lambda t:t[0]))
refw=int(sys.argv[3]) if len(sys.argv)>3 else Image.open(os.path.join(R,f'assets/media/cf-k2-{k}3.webp')).width;s=refw/rows[0][2][4].width
for suf,row in zip(['','b','c'],rows):
  for L,t in zip((1,2,3),row):
    im=t[4];im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS);im.save(os.path.join(R,f'assets/media/cf-k2-{k}{L}{suf}.webp'),quality=90,method=6);print(k,L,suf,im.size)
