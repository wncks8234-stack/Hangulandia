# 비행기를 그림에서 떼어 내고, 비행기 없는 배경을 만듦 → art/_p1(바퀴 있는) _p3(나는) _b_run _b_sun _b_sky _b_land .png
import cv2,numpy as np
from scipy.ndimage import gaussian_filter1d
el=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
def cut(k,box,seed,thr=118):
    im=cv2.imread(f'art/{k}.png');x0,y0,x1,y1=box;c=im[y0:y1,x0:x1];lum=c.astype(np.float32)@np.float32([.114,.587,.299])
    dark=((lum<thr)&(c[...,2].astype(int)>=c[...,0].astype(int)-6)).astype(np.uint8);dk=cv2.dilate(dark,np.ones((3,3),np.uint8))
    n,lb,st,_=cv2.connectedComponentsWithStats(1-dk,connectivity=4);b=np.unique(np.r_[lb[0],lb[-1],lb[:,0],lb[:,-1]]);out=np.isin(lb,b[b>0]);m=(~out).astype(np.uint8)
    n,lb,st,_=cv2.connectedComponentsWithStats(m);m=(lb==lb[seed[1]-y0,seed[0]-x0]).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    full=np.zeros(im.shape[:2],np.uint8);full[y0:y1,x0:x1]=m;return im,full
def sprite(im,m,name):
    ys,xs=np.where(m);y0,y1,x0,x1=ys.min()-6,ys.max()+7,xs.min()-6,xs.max()+7;a=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),.9)[y0:y1,x0:x1];cv2.imwrite(f'art/{name}.png',np.dstack([im[y0:y1,x0:x1],(a*255).astype(np.uint8)]));print(name,x1-x0,y1-y0,'자리',x0,y0)
def hfill(im,m):  # 가로로 이어 채우기(하늘처럼 부드러운 곳)
    o=im.astype(np.float32);bl=cv2.GaussianBlur(o,(0,0),3)
    for y in np.where(m.any(1))[0]:
        x=np.arange(im.shape[1]);g=m[y]==0
        for c in range(3):o[y,~g,c]=np.interp(x[~g],x[g],bl[y,g,c])
    s=cv2.GaussianBlur(o,(0,0),5);w=cv2.GaussianBlur((m>0).astype(np.float32),(0,0),2)[...,None];return (o*(1-w)+s*w).clip(0,255).astype(np.uint8)
def run():
    a,m1=cut('B4a',(60,650,920,1100),(450,940),145);b,m2=cut('B4a2',(60,720,900,1110),(450,930));sprite(a,m1,'_p1');ma=cv2.dilate(m1,np.ones((15,15),np.uint8));mb=cv2.dilate(m2,np.ones((15,15),np.uint8))
    A,B=a.astype(np.float32),b.astype(np.float32);ok=(ma==0)&(mb==0);off=np.stack([[np.median((A-B)[y][ok[y]][:,c]) for c in range(3)] for y in range(1536)]);off=gaussian_filter1d(off,6,axis=0);B=B+off[:,None]
    o=A.copy();u=(ma>0)&(mb==0);o[u]=B[u]
    H0=886  # 활주로 시작
    hill=np.median(A[790:812,150:158].reshape(-1,3),0);bad=(ma>0)&(mb>0)
    # B4a2의 흰 속도선 지우기
    wl=((B.min(2)>225)&(ma>0)&(mb==0));wl[:730]=0;wl=cv2.dilate(wl.astype(np.uint8),np.ones((9,9),np.uint8))>0;bad|=wl
    for x in range(1024):
        col=bad[:,x];ys=np.where(col[:H0])[0]
        if len(ys):
            y0=ys[0];ref=o[max(0,y0-14):y0-3,x].mean(0)
            for y in ys:o[y,x]=ref*(1-min(1,(y-y0)/40))+hill*min(1,(y-y0)/40)
    s=cv2.GaussianBlur(o,(0,0),4);w=cv2.GaussianBlur(bad.astype(np.float32),(0,0),3)[...,None];o=o*(1-w)+s*w
    for (x0,x1,ya,yb) in((132,322,762,768),):  # 비행기 꼬리에 가렸던 언덕 능선
        for x in range(x0,x1):
            u=(x-x0)/(x1-x0);r=ya+(yb-ya)*u-10*np.sin(np.pi*u)*-1;sk=o[700:712,x].mean(0);
            for y in range(712,H0):k=np.clip((y-r)/2.5+.5,0,1);o[y,x]=(sk*(1-(y-712)/110)+o[752,20]*((y-712)/110))*(1-k)+hill*k if y<830 else hill
    o[762:806,372:492]=np.where((o[762:806,372:492].min(2)>200)[...,None]|(cv2.dilate((o[762:806,372:492].min(2)>185).astype(np.uint8),np.ones((9,9),np.uint8))[...,None]>0),hill,o[762:806,372:492])
    # 수풀 띠: 오른쪽 수풀을 뒤집어 이어 붙임
    P=A[795:H0,905:1024];lum=P@np.float32([.114,.587,.299]);g=((P[...,1]>P[...,0]+38)&(P[...,1]>P[...,2]-12)).astype(np.uint8);g=cv2.morphologyEx(g,cv2.MORPH_CLOSE,el(9));n,lb,st,_=cv2.connectedComponentsWithStats(g);g=(lb==1+st[1:,4].argmax()).astype(np.uint8)
    for x in range(g.shape[1]):
        q=np.where(g[:,x])[0]
        if len(q):g[q[0]:,x]=1
    g=cv2.GaussianBlur(g.astype(np.float32),(0,0),1)[...,None];w_=P.shape[1];x=905;f=True
    while x>40:
        x-=w_-6;x_=max(0,x);q,ga=(P[:,::-1],g[:,::-1]) if f else (P,g);q,ga=q[:,x_-x:],ga[:,x_-x:];z=o[795:H0,x_:x_+q.shape[1]];o[795:H0,x_:x_+q.shape[1]]=z*(1-ga)+q*ga;f=not f
    ver=np.median(A[H0-26:H0+360,960:1000],1);
    cv2.imwrite('art/_b_run.png',o.clip(0,255).astype(np.uint8));return
def rest():
    im,m=cut('B4b',(300,440,910,750),(620,600));sprite(im,m,'_p3');mm=cv2.dilate(m,np.ones((17,17),np.uint8));mm[560:775,0:400]=1;mm[640:730,0:560]=1;mm[765:815,95:300]=1;mm[830:]=0
    # 비행운 자리의 구름은 남김
    cl=np.zeros_like(mm);cl[815:]=1;mm[cl>0]=0;cv2.imwrite('art/_b_sky.png',hfill(im,mm))
    im=cv2.imread('art/B7c.png');mm=np.zeros(im.shape[:2],np.uint8);mm[195:290,620:800]=1;pts=np.int32([[0,430],[0,480],[640,285],[640,225]]);cv2.fillPoly(mm,[pts],1);cv2.imwrite('art/_b_land.png',hfill(im,mm))
    im=cv2.imread('art/E4d.png').astype(np.float32);cx,cy=491,690;Y,X=np.mgrid[0:1536,0:1024];r=np.hypot(X-cx,Y-cy);mm=np.zeros((1536,1024),np.uint8);mm[610:885,140:850]=1;o=hfill(im.astype(np.uint8),(mm>0).astype(np.uint8)).astype(np.float32)
    sun=im[560:590,cx-40:cx+40].mean((0,1));R=195;sy=731;d=np.hypot(X-491,Y-sy);gl=np.clip(1-(d-R)/170,0,1)**2*np.clip((860-Y)/150,0,1)*(Y>590);o=o*(1-.55*gl[...,None])+np.float32([110,205,255])*.55*gl[...,None]
    k=np.clip((R-d)/2+.5,0,1)*np.clip((850-Y)/170,0,1)*np.clip((Y-588)/8,0,1);k=k[...,None];o=o*(1-k)+sun*k;w=np.clip((np.minimum(Y-600,892-Y))/22,0,1)*np.clip(np.minimum(X-140,850-X)/20,0,1);cv2.imwrite('art/_b_sun.png',(o*w[...,None]+np.where(((Y>610)&(Y<885)&(X>140)&(X<850))[...,None],o,im)*(1-w[...,None])).clip(0,255).astype(np.uint8))
if __name__=='__main__':
    run();rest();cv2.imwrite('/tmp/m.jpg',np.hstack([cv2.resize(cv2.imread(f'art/{k}.png'),(640,960)) for k in('_b_run','_b_sky','_b_land','_b_sun')]))
