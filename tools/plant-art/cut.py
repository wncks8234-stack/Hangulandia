# 심기 애니 그림 자르기 (2026-12-24, ChatGPT 시트 2장 → assets/media/pl-*.webp). 실행: python3 tools/plant-art/cut.py
import cv2, numpy as np, os
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__)); O=os.path.join(H,'../../assets/media/')
def key(path, everywhere):
    im=cv2.imread(path)[:,:,:3].astype(np.float32); h,w=im.shape[:2]
    bg=np.median(np.concatenate([im[:6].reshape(-1,3),im[-6:].reshape(-1,3)]),0)
    d=np.linalg.norm(im-bg,axis=2); near=d<(70 if everywhere else 26)
    if not everywhere:
        lb,_=nd.label(near); e=set(np.unique(np.concatenate([lb[0],lb[-1],lb[:,0],lb[:,-1]])))-{0}; near=np.isin(lb,list(e))
    inside=nd.distance_transform_edt(~near); sure=inside>3.2
    _,(iy,ix)=nd.distance_transform_edt(~sure,return_indices=True); F=im[iy,ix]
    a=np.clip(((im-bg)*(F-bg)).sum(2)/np.maximum(((F-bg)**2).sum(2),1),0,1); a[sure]=1; a[(inside==0)&(a<.12)]=0
    rgb=np.where((inside<=3.2)[...,None],F,im)
    return np.dstack([rgb,a*255]).clip(0,255).astype(np.uint8)
def boxes(A,cols,rows):
    h,w=A.shape[:2]; lb,n=nd.label(nd.binary_dilation(A[:,:,3]>40,iterations=2)); out={}
    for i,s in enumerate(nd.find_objects(lb)):
        if (lb[s]==i+1).sum()<300: continue
        cy=(s[0].start+s[0].stop)/2; cx=(s[1].start+s[1].stop)/2
        out.setdefault((int(cy//(h/rows)),int(cx//(w/cols))),[]).append((s,i+1))
    return lb,out
def save(img,name,q=88): cv2.imwrite(O+name,img,[cv2.IMWRITE_WEBP_QUALITY,q]); print(name,img.shape[1::-1],os.path.getsize(O+name)//1024,'KB')
G=key(H+'/sheet-grow.png',False); lb,B=boxes(G,3,2)
S=480; k=S/360
def frame(cell,name,x0,x1,bot):  # 흙 둔덕이 원래 식물 그림(360칸)의 x0~x1, 바닥 bot에 오게
    ids=[i for _,i in B[cell]]; m=np.isin(lb,ids); A=G.copy(); A[~m]=0
    ys,xs=np.where(A[:,:,3]>128); yb=ys.max(); row=np.where((A[yb-70:yb,:,3]>128).any(0))[0]; mx0,mx1=row.min(),row.max()
    sc=(x1-x0)*k/(mx1-mx0); M=np.float32([[sc,0,x0*k-mx0*sc],[0,sc,bot*k-yb*sc]])
    P=A.astype(np.float32); P[:,:,:3]*=P[:,:,3:]/255
    P=cv2.warpAffine(cv2.GaussianBlur(P,(0,0),.45),M,(S,S),flags=cv2.INTER_AREA); a=P[:,:,3:]; P[:,:,:3]=np.where(a>0,P[:,:,:3]*255/np.maximum(a,1),0)
    save(P.clip(0,255).astype(np.uint8),name)
for c,n in [((0,0),'pl-soil.webp'),((0,1),'pl-seed1.webp'),((0,2),'pl-seed2.webp')]: frame(c,n,78,281,340)
for c,n in [((0,0),'pl-soil-s.webp'),((1,0),'pl-spr1.webp'),((1,1),'pl-spr2.webp'),((1,2),'pl-spr3.webp')]: frame(c,n,96,263,340)
R=key(H+'/sheet-props.png',True); lb,B=boxes(R,4,2)
def prop(parts,name,width):
    ids=[i for _,i in parts]; m=np.isin(lb,ids); y0=min(s[0].start for s,_ in parts);y1=max(s[0].stop for s,_ in parts);x0=min(s[1].start for s,_ in parts);x1=max(s[1].stop for s,_ in parts)
    A=R.copy(); A[~m]=0; A=A[y0:y1,x0:x1].astype(np.float32); sc=min(1,width/(x1-x0)); P=A; P[:,:,:3]*=P[:,:,3:]/255
    P=cv2.resize(P,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA); a=P[:,:,3:]; P[:,:,:3]=np.where(a>0,P[:,:,:3]*255/np.maximum(a,1),0); save(P.clip(0,255).astype(np.uint8),name)
for c,n,w in [((0,0),'pl-cloud1.webp',380),((0,1),'pl-cloud2.webp',380),((0,2),'pl-drop.webp',120),((0,3),'pl-splash.webp',240),((1,0),'pl-star.webp',200),((1,1),'pl-para.webp',300),((1,2),'pl-wind.webp',360)]: prop(B[c],n,w)
for i,p in enumerate(sorted(B[(1,3)],key=lambda t:t[0][1].start)): prop([p],'pl-petal%d.webp'%(i+1),70)
