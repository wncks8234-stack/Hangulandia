# 12/28 사장님 "케이크만 각도가 달라 보여요, 다시 뽑아요": 둥근 진열장 → 오븐과 같은 네모 상자(ChatGPT 3x3: 열=단계, 줄=가득·70%·30%)
# python3 cut_cake.py [게임 너비]  → 흰 배경 지우기, 상자는 방 각도로, 위의 당근·크림은 납작해지지 않게 따로 얹기. 그다음 anchors.py
import os,sys,math,numpy as np,cv2
D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D)
from angle_fix import unpre,M,T
from PIL import Image
S=cv2.imread(D+'/src/cake-case-sheet.png')[...,::-1].copy();n=S.shape[0]//3;GW=float(sys.argv[1]) if len(sys.argv)>1 else 94
t=lambda d:math.tan(math.radians(d));SU,SV=t(10.8),t(35)      # 받은 그림의 앞면·옆면 기울기
Q=1/1.648;OUT=(140,80,28)
P=[(176,125),(178,105),(196,90),(220,86),(236,74),(262,69),(290,74),(326,52),(350,54),(346,44),(364,31),(392,33),(417,47),(433,70),(431,92),(420,100),(442,105),(454,122),(464,140),(454,164),(434,181),(402,191),(370,191),(340,195),(290,196),(252,190),(230,177),(206,175),(182,160)]
COL=[dict(x0=180,k=1,c=[],roof=(255,190,188)),
     dict(x0=157,k=1.05,c=[(197,155,38),(369,172,41),(222,95,18),(385,115,16)],roof=(255,190,188)),
     dict(x0=146,k=1.04,c=[],roof=(255,243,226))]
def alpha(a):
    bg=(a.min(2)>236).astype(np.uint8);_,lb=cv2.connectedComponents(bg,connectivity=4);bg=lb==lb[2,2]
    k,l2,st,_=cv2.connectedComponentsWithStats((~bg).astype(np.uint8));fg=l2==1+st[1:,4].argmax()
    d=cv2.distanceTransform(fg.astype(np.uint8),cv2.DIST_L2,5);al=fg.astype(np.float32);e=fg&(d<3);al[e]=np.clip((250-a.min(2).astype(np.float32)[e])/170,0,1)
    g=a.astype(np.float32).copy();g[e&(al<.98)]=OUT;return np.dstack([g*al[...,None],al*255])
def topping(a,C):
    roi=np.zeros(a.shape[:2],np.uint8);cv2.fillPoly(roi,[np.array([((C['x0']+(x-180)*C['k'])*Q,y*Q) for x,y in P]).round().astype(np.int32)],1)
    for x,y,r in C['c']:cv2.circle(roi,(round(x*Q),round(y*Q)),round(r*Q),1,-1)
    dark=(a.max(2)<185)|((a[...,0]<200)&(a[...,2]<90))
    free=((roi>0)&~dark).astype(np.uint8);k,lb=cv2.connectedComponents(free,connectivity=4)
    ring=(roi>0)&(cv2.erode(roi,np.ones((3,3)))==0);out=set(np.unique(lb[ring&(free>0)]))-{0}
    m=((roi>0)&~np.isin(lb,list(out))).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)));k,lb,st,_=cv2.connectedComponentsWithStats(m);return (lb==1+st[1:,4].argmax()).astype(np.uint8)
def cell(r,c):
    a=S[r*n:(r+1)*n,c*n:(c+1)*n].copy();return np.roll(a,round(36*Q)-np.where((a.min(2)<200).any(1))[0][0],0)     # 줄마다 위치가 조금 달라 맨 위를 맞춤
def shape(C,grow=0):
    roi=np.zeros((n,n),np.uint8);cv2.fillPoly(roi,[np.array([((C['x0']+(x-180)*C['k'])*Q,y*Q) for x,y in P]).round().astype(np.int32)],1)
    for x,y,r in C['c']:cv2.circle(roi,(round(x*Q),round(y*Q)),round(r*Q),1,-1)
    return cv2.dilate(roi,np.ones((3,3)),iterations=grow)
# 얹을 것: 1단계의 크림+당근 하나를 모두에 씀(2단계는 체리를 더함)
A0=cell(0,0);M0=topping(A0,COL[0]);ys,xs=np.nonzero(M0);PV=np.array([(xs.min()+xs.max())/2,ys.max()-(ys.max()-ys.min())*.3])
soft=lambda a,m:np.dstack([a.astype(np.float32),np.full((n,n),255.)])*cv2.GaussianBlur(m.astype(np.float32),(3,3),0)[...,None]
TOP=soft(A0,M0);cm=np.zeros((n,n),np.uint8)
for x,y,rr in((197,155,33),(369,172,36)):cv2.circle(cm,(round(x*Q),round(y*Q)),round(rr*Q),1,-1)
for L in(((198,130),(204,112),(214,101),(228,97)),((370,142),(375,124),(384,115),(396,114))):cv2.polylines(cm,[(np.array(L)*Q).round().astype(np.int32)],False,1,8)
CH=cv2.warpAffine(soft(cell(0,1),cm),np.float32([[1,0,13*Q],[0,1,0]]),(n,n));TOP2=CH+TOP*(1-CH[...,3:]/255)
for r in range(3):
  for c in range(3):
    a=cell(r,c);C=COL[c];m=shape(C,3 if c==1 else 0)
    if c==2:cv2.circle(m,(round(237*Q),round(215*Q)),round(50*Q),0,-1)   # 금별은 그대로
    xl,xr=int((C['x0']-4)*Q)-1,int((C['x0']+284*C['k'])*Q)+2
    top=lambda X:np.array([np.where(a[:,x].min(1)<175)[0][0] for x in X])+2.2
    XL,XR=np.arange(xl-26,xl-2),np.arange(xr+2,xr+26);s1,k1=np.polyfit(XL,top(XL),1);s2,k2=np.polyfit(XR,top(XR),1);bx=(k2-k1)/(s1-s2);X=np.arange(n);ly=np.where(X<bx,s1*X+k1,s2*X+k2)
    yy=np.arange(n)[:,None];z=(X>=xl-1)&(X<=xr+1);e=(m>0)|(z[None]&(yy<ly+3)&(yy<150*Q))
    b=a.copy();b[e&(yy>=ly)]=C['roof'];b[e&(yy<ly)]=255
    lm=np.zeros((n,n),np.uint8);cv2.polylines(lm,[(np.array([(xl-3,s1*(xl-3)+k1),(bx,s1*bx+k1),(xr+3,s2*(xr+3)+k2)])*8).round().astype(np.int32)],False,255,5,cv2.LINE_AA,3);lm=lm[...,None]/255.
    base=alpha((b*(1-lm)+np.array(OUT)*lm).astype(np.uint8))
    k=(SU+SV)/(2*T);cy=k**-.5;ax=k**.5;sh=cy*(SV-SU)/2;W,H=n+90,n+130;off=np.array([10,60.])
    A=np.array([[ax,0],[sh,cy]]);q=cv2.warpAffine(base,np.hstack([A,off[:,None]]),(W,H),flags=cv2.INTER_CUBIC)
    B=np.array([[1.02,0],[sh*.4,.96]]);at=np.array([(xl+xr)/2,PV[1]]);o2=A@at+off-B@PV
    u=np.clip(cv2.warpAffine(TOP2 if c==1 else TOP,np.hstack([B,o2[:,None]]),(W,H),flags=cv2.INTER_CUBIC),0,255);q=u+np.clip(q,0,255)*(1-u[...,3:]/255)
    o=unpre(q);w=round(GW*2.5);o=o.resize((w,round(o.height*w/o.width)),Image.LANCZOS);o.save(f"{M}k2-cakec{c+1}{['','b','c'][r]}.webp",quality=92,method=6);print(c+1,'abc'[r],o.size)
