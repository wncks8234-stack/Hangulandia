# 친구들을 그림에서 떼어 냄 → art/_f_*.png · 나라 그림에서 친구를 뺀 배경 art/_c_*.png
import cv2,numpy as np
from PIL import Image
from planes import cut,el
def save(im,m,name,er=3):
    ys,xs=np.where(m>0);y0,y1,x0,x1=max(0,ys.min()-6),ys.max()+7,max(0,xs.min()-6),xs.max()+7
    a=cv2.GaussianBlur(cv2.erode(m.astype(np.uint8),np.ones((er,er),np.uint8)).astype(np.float32),(0,0),.9)[y0:y1,x0:x1];cv2.imwrite(f'art/{name}.png',np.dstack([im[y0:y1,x0:x1],(a*255).clip(0,255).astype(np.uint8)]));print(name,x0,y0,x1-x0,y1-y0)
def fill(im,box,seeds,thr):
    x0,y0,x1,y1=box;c=im[y0:y1,x0:x1];lum=c.astype(np.float32)@np.float32([.114,.587,.299]);dk=((lum<thr)&(c[...,2].astype(int)>=c[...,0].astype(int)-6)).astype(np.uint8);dk=cv2.dilate(dk,np.ones((3,3),np.uint8));n,lb,st,_=cv2.connectedComponentsWithStats(1-dk,connectivity=4);m=np.zeros_like(dk)
    for x,y in seeds:m|=(lb==lb[y-y0,x-x0]).astype(np.uint8)
    return m
def gc(im,poly,name):  # 겹친 친구: 손으로 두른 자리 안에서 다듬기
    p=np.int32(poly);m=np.full(im.shape[:2],cv2.GC_BGD,np.uint8);t=np.zeros_like(m);cv2.fillPoly(t,[p],1);m[t>0]=cv2.GC_PR_FGD;m[cv2.erode(t,el(31))>0]=cv2.GC_FGD;b=np.zeros((1,65));f=np.zeros((1,65));cv2.grabCut(im,m,None,b,f,6,cv2.GC_INIT_WITH_MASK);r=((m==1)|(m==3)).astype(np.uint8);r=cv2.morphologyEx(cv2.morphologyEx(r,cv2.MORPH_CLOSE,el(13)),cv2.MORPH_OPEN,el(9));save(im,r,name)
if __name__=='__main__':
    for k,box,seed in(('E4e',(200,700,740,1300),(500,1050)),('E4f',(200,740,740,1370),(420,1150)),('E4g',(130,800,700,1340),(420,1120))):
        im,m=cut(k,box,seed,140)
        if k=='E4f':  # 고양이 든 손
            P=np.int32([[590,985],[612,925],[640,898],[672,900],[694,925],[697,965],[680,1010],[655,1050],[622,1075],[585,1050]]);t=np.zeros_like(m);cv2.fillPoly(t,[P],1);m|=t
        if k=='E4e':  # 곰 가방
            t=np.zeros_like(m);cv2.fillPoly(t,[np.int32([[228,1112],[300,1060],[372,1100],[376,1260],[360,1290],[232,1290],[222,1200]])],1);m|=t
        save(im,m,'_f_'+k);mm=cv2.dilate(m,el(21));sh=cv2.inpaint(cv2.resize(im,(512,768)),cv2.resize(mm,(512,768),interpolation=cv2.INTER_NEAREST),7,cv2.INPAINT_TELEA);sh=cv2.resize(sh,(1024,1536),interpolation=cv2.INTER_CUBIC);w=cv2.GaussianBlur(mm.astype(np.float32),(0,0),3)[...,None];cv2.imwrite(f'art/_c_{k}.png',(im*(1-w)+sh*w).astype(np.uint8))
    a=cv2.imread('art/A7a.png');o=np.int32([80,640])
    gc(a,np.int32([[388,140],[392,95],[425,90],[455,100],[500,78],[540,82],[555,62],[585,82],[575,118],[588,150],[595,175],[625,150],[634,185],[612,235],[580,262],[590,300],[520,310],[510,250],[455,238],[430,250],[405,215]])+o,'_f_panda')
    gc(a,np.int32([[553,252],[590,265],[625,248],[665,242],[700,262],[708,295],[730,300],[725,350],[720,385],[752,385],[755,412],[700,460],[690,500],[600,500],[600,400],[560,385],[525,350],[540,300]])+o,'_f_fox')
    gc(a,np.int32([[645,205],[665,165],[720,145],[790,142],[815,135],[845,155],[880,200],[886,245],[850,262],[848,300],[810,315],[800,395],[745,395],[735,320],[722,282],[680,232],[652,228]])+o,'_f_dog')
    import glob
    F=sorted(glob.glob('art/_f_*.png'));o=np.full((2*420,7*300,3),(150,190,150),np.uint8)
    for i,f in enumerate(F[:14]):
        s=cv2.imread(f,-1);k=min(290/s.shape[1],410/s.shape[0]);s=cv2.resize(s,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);y,x=i//7*420,i%7*300;al=s[...,3:]/255;z=o[y:y+s.shape[0],x:x+s.shape[1]];z[:]=z*(1-al)+s[...,:3]*al
    cv2.imwrite('/tmp/f.jpg',o);cv2.imwrite('/tmp/c.jpg',np.hstack([cv2.resize(cv2.imread(f'art/_c_{k}.png'),(512,768)) for k in('E4e','E4f','E4g')]))
