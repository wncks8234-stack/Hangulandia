# join2와 같지만, 찍힌 그림 가장자리에 남은 회색(#808080) 줄을 잘라 내고 이어요
import cv2,numpy as np
from join2 import F
def trim(a):
    g=lambda v:(np.abs(v.astype(int)-128).max(-1)<14).mean()>.9
    h,w=a.shape[:2];b,r=h,w
    while g(a[b-1,:w-20]) and b>h-20:b-=1
    while g(a[:h-20,r-1]) and r>w-20:r-=1
    cut=(b<h,r<w);return a[:b-cut[0],:r-cut[1]]   # 섞인 한 줄 더
def join(fs,ks):
    assert len(fs)==2*len(ks),(len(fs),len(ks))
    for i,k in enumerate(ks):
        q=[trim(cv2.imread(f)) for f in fs[2*i:2*i+2]];p=[cv2.resize(x,(1024,768),interpolation=cv2.INTER_AREA) for x in q]
        print(k,q[0].shape,q[1].shape,'이음매',round(np.abs(p[0][-1].astype(int)-p[1][0]).mean(),1));cv2.imwrite(f'art/{k}.png',np.vstack(p))
def widen(k,o,top=284):  # 위 하늘을 늘려 9:16에 가깝게: 양옆이 덜 잘림
    a=cv2.imread(f'art/{k}.png');n=a[:60];c=cv2.GaussianBlur(a[:3],(0,0),25).mean(0,keepdims=True);g=np.repeat(c,top,0)
    d=a[:142]-cv2.GaussianBlur(a[:142],(0,0),9).astype(np.float32);tex=np.vstack([d,d[::-1]])[:top];cv2.imwrite(f'art/{o}.png',np.vstack([np.clip(g+tex,0,255).astype(np.uint8),a]))
