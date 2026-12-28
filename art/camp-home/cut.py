"""캠프의 큰 집 그림(12/28) → before/camp-*.webp → (thin.py) → assets/media  (끈 불 · -lit 켠 불 · -day 낮)
   python3 art/camp-home/cut.py      원본: art/camp-home/src (챗GPT, 흰 바탕)"""
import numpy as np, cv2, os
from PIL import Image
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__)); M=H+'/before/'   # 앱에는 thin.py 가 선을 맞춰 넣음
load=lambda n: np.array(Image.open(f'{H}/src/{n}.webp').convert('RGB'))
def cut(a,hs):
    """바깥 흰 바탕 + hs(갇힌 흰 칸의 좌표)를 지우고, 가장자리에 묻은 흰색을 뺌"""
    near=a.min(2)>=240; lb,_=nd.label(near); ids=set(np.unique(np.r_[lb[0],lb[-1],lb[:,0],lb[:,-1]]))-{0}
    for x,y in hs:
        q=lb[y-14:y+15,x-14:x+15]; q=q[q>0]; assert len(q),(x,y); ids.add(np.bincount(q).argmax())
    B=np.isin(lb,list(ids)); B=nd.binary_opening(B,iterations=1)|(B&nd.binary_dilation(B,iterations=1)); fg=~B
    l2,k=nd.label(fg); sz=np.bincount(l2.ravel()); sz[0]=0; fg=l2==sz.argmax(); B=~fg   # 바탕의 얼룩은 버림
    core=nd.binary_erosion(fg,iterations=3,border_value=1)
    ix=nd.distance_transform_edt(~core,return_distances=False,return_indices=True); F=a[ix[0],ix[1]].astype(float); v=F-255
    al=np.clip(((a-255.)*v).sum(2)/np.maximum((v*v).sum(2),1),0,1); al[core]=1; al[B]=0
    return np.dstack([np.where((al<1)[...,None],F,a),al*255]).round().astype('uint8')
def lit(o,darks,tol=34,minA=60,col=(255,222,128),tent=False):
    """어두운 창 · 문 안을 노란 빛으로"""
    r=o.astype(float)
    for dk in darks:
        d=np.sqrt(((o[...,:3].astype(float)-dk)**2).sum(2)); m=nd.binary_opening((d<tol*.6)&(o[...,3]>200),iterations=4)
        lb,k=nd.label(m); sz=np.bincount(lb.ravel()); keep=np.isin(lb,[i for i in range(1,k+1) if sz[i]>=minA])
        keep=nd.binary_dilation(keep,iterations=6)&(d<tol*1.5)
        if tent:   # 텐트 안은 외곽선과 색이 비슷해서, 파랑이 조금 더 많은 것으로 가름
            b=cv2.GaussianBlur(o[...,:3],(5,5),0).astype(int); m=(b[...,2]>=41)&(b[...,0]<114)&(o[...,3]>250)&(b[...,0]-b[...,2]>25)
            m=nd.binary_opening(m,iterations=2); lb,k=nd.label(m); sz=np.bincount(lb.ravel())
            keep=nd.binary_dilation(np.isin(lb,[i for i in range(1,k+1) if sz[i]>=500]),iterations=1); keep=nd.binary_closing(keep,iterations=6)&(b[...,0]<122)
        w=cv2.GaussianBlur(keep.astype('float32'),(3,3),.7)
        r[...,:3]=r[...,:3]*(1-w[...,None])+np.array(col,float)*w[...,None]
    return r.round().clip(0,255).astype('uint8')
# 앱 이름: (원본, 900 안에서의 폭, 갇힌 흰 칸, 어두운 색)
P={'camp-treehouse-3':('tree3',1,[(300,1000),(420,1150)],[(101,101,101)]),
   'camp-tent-3':('tent3',1,[(150,1010)],[(100,68,51)]),
   'camp-petalhouse-3':('petal3',1,[],[(104,90,92)]),
   'camp-petalhouse-4':('petal4',1,[(694,524)],[(86,84,85)])}
if __name__=='__main__':
    for n,(s,z,hs,dk) in P.items():
        o=cut(load(s),hs); ys,xs=np.where(o[...,3]>8); bx=(slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1))
        def out(o,nm):
            im=Image.fromarray(o[bx]); w=round(900*z); im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
            if z<1: q=Image.new('RGBA',(900,im.height),(0,0,0,0)); q.paste(im,((900-w)//2,0)); im=q
            im.save(M+nm+'.webp',quality=86,method=6); print(nm,im.size,os.path.getsize(M+nm+'.webp')//1024)
        out(o,n); out(lit(o,dk,tent=s=='tent3'),n+'-lit')
        if os.path.exists(f'{H}/src/{s}-day.webp'): out(cut(load(s+'-day'),hs),n+'-day')
