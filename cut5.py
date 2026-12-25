# 5편 커리큘럼 그림: 1편 그림에서 토순이 · 식물만 남기고 아이보리 배경으로 → art/L5a..e.png
import cv2,numpy as np
from scipy import ndimage as nd
IV=np.float32((230,246,253))  # BGR 아이보리
def rabbit(im,seeds,excl=(),th=128,rb=25):
    g=im.astype(np.int32);lum=g.sum(2)/3;line=((lum<th)&(g[...,2]-g[...,0]>rb)).astype(np.uint8)
    for x0,y0,x1,y1 in excl:line[y0:y1,x0:x1]=0
    free=1-cv2.dilate(line,np.ones((3,3),np.uint8));h,w=line.shape;n,l=cv2.connectedComponents(free,connectivity=4)
    bg=np.isin(l,np.unique(np.r_[l[0],l[:,0],l[:,-1],l[-1]]))&(free>0);bg=cv2.dilate(bg.astype(np.uint8),np.ones((3,3),np.uint8))&(1-line)
    ob=1-bg;ob=cv2.morphologyEx(ob,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)));n,l=cv2.connectedComponents(ob);m=np.zeros_like(ob)
    for x,y in seeds:
        if l[y,x]:m|=(l==l[y,x]).astype(np.uint8)
        else:print('빗나감',x,y)
    return nd.binary_fill_holes(m).astype(np.uint8)
def make(k,out,seeds,ell,tan,lo=26,hi=62,excl=(),sub=(),fl=None,keep=None,post=None,poly=()):
    im=cv2.imread(f'art/{k}.png')[:,:,:3];h,w=im.shape[:2];m=rabbit(im,seeds,excl);
    for q in poly:cv2.fillPoly(m,[np.int32(q)],1)
    if fl:  # 꽃: 분홍 선 안쪽을 통째로 남김
        x0,y0,x1,y1,px,py,th=fl;q=np.zeros_like(m);q[y0:y1,x0:x1]=rabbit(im[y0:y1,x0:x1].copy(),[(px-x0,py-y0)],(),th,28);m|=q
    a=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),.9)
    Y,X=np.mgrid[:h,:w].astype(np.float32);G=np.zeros((h,w),np.float32)
    for cx,cy,rx,ry in ell:G=np.maximum(G,np.clip((1-np.sqrt(((X-cx)/rx)**2+((Y-cy)/ry)**2))*3,0,1)**.8)
    d=np.sqrt(((cv2.GaussianBlur(im,(0,0),1).astype(np.float32)-np.float32(tan))**2).sum(2));x=np.clip((d-lo)/(hi-lo),0,1);b=x*x*(3-2*x)*G
    H_=nd.binary_fill_holes((b>.2)|(m>0))&~((b>.2)|(m>0));n,l,st,_=cv2.connectedComponentsWithStats(H_.astype(np.uint8));b=np.maximum(b,cv2.GaussianBlur((np.isin(l,[i for i in range(1,n) if st[i,4]<9000])).astype(np.float32),(0,0),1.2)*np.clip(G*1.5,0,1))
    n,l,st,_=cv2.connectedComponentsWithStats(((b>.12)|(m>0)).astype(np.uint8));bad=[i for i in range(1,n) if st[i,4]<2600 and not(keep and keep[0]<st[i,0]<keep[2] and keep[1]<st[i,1]<keep[3])];b[cv2.dilate(np.isin(l,bad).astype(np.uint8),np.ones((9,9)))>0]=0
    for x0,y0,x1,y1 in sub:b[y0:y1,x0:x1]=0
    al=np.maximum(a,b)[...,None];o=im*al+IV*(1-al);o=np.clip(o,0,255).astype(np.uint8);o=post(o) if post else o;cv2.imwrite(f'art/{out}.png',o)
def can(o):  # 바위에 가려졌던 물뿌리개 밑부분 이어 그리기
    k=4;R=o[1200:1450,60:420];B=cv2.resize(R,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC);P=lambda *q:(np.float32(q)*k).astype(np.int32);ln=(48,72,84);fl=tuple(int(v) for v in np.median(R[165:185,150:200].reshape(-1,3),0))
    cv2.polylines(B,[P((39,143),(41,153),(47,161),(56,165),(70,166))],False,ln,19*k,cv2.LINE_AA);cv2.polylines(B,[P((39,143),(41,153),(47,161),(56,165),(70,166))],False,fl,7*k,cv2.LINE_AA)
    cv2.fillPoly(B,[P((72,150),(84,150),(112,175),(150,192),(200,184),(196,199),(180,204),(90,204),(74,197))],fl,cv2.LINE_AA)
    cv2.polylines(B,[P((71,140),(71,185),(74,196),(84,203),(180,204),(198,201),(204,195))],False,ln,7*k,cv2.LINE_AA);o[1200:1450,60:420]=cv2.resize(B,(360,250),interpolation=cv2.INTER_AREA);return o
def tanof(k,x,y):return np.median(cv2.imread(f'art/{k}.png')[y-15:y+15,x-15:x+15].reshape(-1,3),0)
if __name__=='__main__':
    T=lambda k,x,y:tanof(k,x,y)
    make('A6a','L5a',[(480,960),(300,1230)],[(690,1265,290,120)],T('A6a',800,1000),keep=(560,1110,760,1230),poly=[((380,1180),(470,1125),(500,1150),(543,1215),(542,1245),(525,1272),(495,1276),(465,1268)),((495,1140),(515,1160),(605,1118),(618,1150),(627,1205),(628,1240),(615,1262),(590,1225),(545,1222),(515,1165))])
    make('A6b','L5b',[(480,930),(430,1150)],[(670,1295,290,150)],T('A6b',800,1000),keep=(600,1130,740,1270))
    make('A6c','L5c',[(480,900),(350,1220),(200,1340)],[(650,1290,305,185),(668,1160,140,120)],T('A6c',760,900),keep=(570,1070,760,1170),post=can)
    make('D3','L5d',[(380,870),(350,1080)],[(700,1100,280,110)],T('D3',900,1000),fl=(560,768,850,1075,697,840,160),keep=(500,840,590,960))
    make('D4','L5e',[(380,870),(350,1080)],[(700,1100,280,110)],T('D4',900,1000),fl=(560,725,850,1075,700,800,185),keep=(500,840,590,960))
    for k,sc,cx,by in(('L5a',.78,535,1330),('L5b',.67,535,1420),('L5c',.67,520,1440),('L5d',1.02,540,1215),('L5e',1.02,540,1215)):  # 1080×1920 화면에 놓기: 위는 글자 자리
        im=cv2.imread(f'art/{k}.png');M=np.float32([[sc,0,540-sc*cx],[0,sc,1640-sc*by]]);cv2.imwrite(f'art/{k}.png',cv2.warpAffine(im,M,(1080,1920),flags=cv2.INTER_AREA if sc<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=tuple(float(v) for v in IV)))
