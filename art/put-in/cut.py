import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
I='/home/claude/art-in/'; M='/home/claude/hangulandia/assets/media/'
def load(n): return np.array(Image.open(I+n+'.png').convert('RGB'))
def cut(a,bg=(255,255,255),tol=22,holes=0,er=2,hs=(),pad=0):
    """바탕 지우기. holes: 이 크기 이상 갇힌 바탕색도 지움, hs: 지울 구멍의 씨앗 좌표"""
    bg=np.array(bg,float); d=np.abs(a.astype(float)-bg).max(2); near=d<=tol
    lb,n=nd.label(near); ed=set(np.unique(np.r_[lb[0],lb[-1],lb[:,0],lb[:,-1]]))-{0}
    if holes:
        sz=np.bincount(lb.ravel()); ed|={i for i in range(1,n+1) if sz[i]>=holes}
    for x,y in hs:
        if lb[y,x]: ed.add(lb[y,x])
        else: print('no hole',x,y,a[y,x])
    B=np.isin(lb,list(ed)); core=nd.binary_erosion(~B,iterations=er,border_value=1)
    core2=core
    ix=nd.distance_transform_edt(~core2,return_distances=False,return_indices=True)
    F=a[ix[0],ix[1]].astype(float); v=F-bg; al=((a-bg)*v).sum(2)/np.maximum((v*v).sum(2),1)
    al=np.clip(al,0,1); al[core]=1; al[B]=np.where(al[B]<.12,0,al[B]) if False else 0
    far=nd.binary_dilation(B,iterations=1)&~B
    rgb=np.where((al<1)[...,None],F,a.astype(float))
    return np.dstack([rgb,al*255]).round().astype('uint8')
def bb(o,th=8):
    ys,xs=np.where(o[...,3]>th); return o[ys.min():ys.max()+1,xs.min():xs.max()+1]
def save(o,name,w=None,h=None,q=88):
    im=Image.fromarray(o)
    if w or h:
        s=(w/im.width) if w else h/im.height; im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    im.save(M+name,quality=q,method=6,alpha_quality=95); return im.size
