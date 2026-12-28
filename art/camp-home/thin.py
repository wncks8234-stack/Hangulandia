"""캠프 집 선을 조금만 얇게(12/28 13:33 사장님: "지금보다 아주 쪼끔만 더 줄일까"). 색은 그대로.
   python3 art/camp-home/thin.py     before/ → assets/media   (cut.py 로 다시 자르면 before/ 에 먼저 복사)"""
import sys, os, glob, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__)); M=H+'/../../assets/media/'
def thin(im,k=.15):
    W0,H0=im.size; a=np.array(im.resize((W0*2,H0*2),Image.LANCZOS)).astype('float32'); r,al=a[...,:3],a[...,3]
    b=cv2.GaussianBlur(r,(5,5),1.1); lum=b.mean(2); L=(lum<118)&(b[...,0]-b[...,2]>28)&(b[...,0]<172)&(al>128); L=nd.binary_opening(L,iterations=1)
    lb,n=nd.label(L); sz=np.bincount(lb.ravel()); sz[0]=0; L=sz[lb]>400   # 잔점은 건드리지 않음
    near=nd.binary_dilation(L,iterations=3); inside=(al>250)&~near; out=al<=128
    d=nd.distance_transform_edt(L); rad=np.minimum(cv2.dilate(d.astype('float32'),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(21,21))),9.)
    rad=cv2.GaussianBlur(rad,(0,0),6); d=cv2.GaussianBlur(d.astype('float32'),(3,3),.8)
    t=np.clip((rad-3)/1.5,0,1)*rad*k                                        # 선 반지름의 k만큼 양쪽에서 덜어 냄
    di,ix=nd.distance_transform_edt(~inside,return_indices=True); do=nd.distance_transform_edt(~out)
    base=r[ix[0],ix[1]]; keep=np.clip(d-t+.5,0,1); keep[~near]=1
    fill=near&(di<=do)&(di<8)                      # 안쪽 가장자리: 옆 면의 색으로
    m=np.where(fill,1-keep,0)[...,None]; m=cv2.GaussianBlur(m.astype('float32'),(3,3),.7)[...,None]
    r2=r*(1-m)+base*m
    s=nd.distance_transform_edt(al>128); tt=np.where(cv2.dilate(L.astype('uint8'),np.ones((9,9)))>0,t,0)   # 바깥 가장자리: 그만큼 깎음
    al2=np.minimum(al,cv2.GaussianBlur((np.clip(s-tt+.5,0,1)*255).astype('float32'),(3,3),.7)); al2=np.where(tt>0,al2,al)
    o=Image.fromarray(np.dstack([r2,al2]).round().clip(0,255).astype('uint8')); return o.resize((W0,H0),Image.LANCZOS)
if __name__=='__main__':
    # 원래 굵기 6 안팎인 집은 그대로 두고, 7~8인 집만 6 안팎으로 맞춤 (폭 900 기준)
    K={'camp-petalhouse-1':.25,'camp-tent-1':.15,'camp-tent':.15,'camp-tent-3':.15,'camp-treehouse-3':.15,'camp-petalhouse-3':.15,'camp-petalhouse-4':.15}
    for f in sorted(glob.glob(H+'/before/*.webp')):
        n=os.path.basename(f)[:-5]; k=K.get(n.replace('-lit','').replace('-day',''))
        if k: thin(Image.open(f).convert('RGBA'),k).save(M+n+'.webp',quality=88,method=6); print(n)
