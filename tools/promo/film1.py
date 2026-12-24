from eng import *
from PIL import Image,ImageDraw
import eng,os,sys
# 1편 · 시들어 버린 한글나라. 휘는 효과(sway) 없음: 카메라 · 겹침 · 빛 · 잎만.
_al={}
def load(k,ref=None,color=False):
    """ref와 같은 구도면 크기 · 위치(와 색)를 맞춰서 돌려줌"""
    key=(k,ref,color)
    if key in _al:return _al[key]
    im=art(k)
    if ref:
        rf=art(ref);g=lambda x:cv2.createCLAHE(3,(8,8)).apply(cv2.cvtColor(x,cv2.COLOR_BGR2GRAY));o=cv2.SIFT_create(4000);a,da=o.detectAndCompute(g(im),None);b,db=o.detectAndCompute(g(rf),None)
        ms=[m for m,n in cv2.BFMatcher().knnMatch(da,db,k=2) if m.distance<.75*n.distance];M=None
        if len(ms)>12:M,inl=cv2.estimateAffinePartial2D(np.float32([a[m.queryIdx].pt for m in ms]),np.float32([b[m.trainIdx].pt for m in ms]),ransacReprojThreshold=4)
        if M is not None:
            s=math.hypot(M[0,0],M[1,0]);print(k,'→',ref,'크기 %.3f 이동 %.0f,%.0f 점 %d/%d'%(s,M[0,2],M[1,2],int(inl.sum()),len(ms)))
            if .85<s<1.18 and inl.sum()>10: im=cv2.warpAffine(im,M,(im.shape[1],im.shape[0]),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
        else:print(k,'맞춤 못 함',len(ms))
        if color:
            q=np.median(rf[40:330,80:940].reshape(-1,3),0)/np.maximum(np.median(im[40:330,80:940].reshape(-1,3),0),1);im=np.clip(im*q.clip(.8,1.25),0,255).astype(np.uint8)
    _al[key]=im;return im
def seq(t,L):  # [(시작, 그림, 겹치는 초)]
    i=max([n for n,s in enumerate(L) if s[0]<=t]+[0]);im=L[i][1]
    return mixf(L[i-1][1],im,ez((t-L[i][0])/L[i][2])) if i and t<L[i][0]+L[i][2] else im
lin=lambda x:x
class Soft(Cap):  # 튀지 않고 천천히 떠오르는 글자
    def draw(s,f,t):
        if t<s.t0 or t>s.t1+.6:return
        o=1-ez(seg(t,s.t1,s.t1+.6))
        for im,x,y,tt in s.it:
            u=ez(seg(t,tt,tt+.7))
            if u>0:over(f,im,x,y+14*(1-u),u*o)
CR=(255,246,228);GD=(255,219,140);DK=(52,44,70)
def s1(t):
    f,_=cam(seq(t,[(0,load('C1a'),0),(2.6,load('C1b','C1a'),.35)]),t,0,5,(.5,.5,1.0),(.48,.53,1.08),lin);motes(f,t,16,3,(100,700,980,1700),(150,215,255),.45,18,(3,8));return bright(f,ez(1-seg(t,0,1.0)),(28,18,22))
def s2(t):
    f,_=cam(seq(t,[(4.5,load('C2a'),0),(6.8,load('C2b','C2a',True),.27)]),t,4.4,9.6,(.5,.52,1.08),(.5,.5,1.0),lin);petals(f,t,9,5,.9,30,70);return f
_ink={}
def s3(t):
    a,b=load('C2b','C2a',True),load('C3','C2a')
    if not _ink:
        h,w=a.shape[:2];Y,X=np.mgrid[0:h:4,0:w:4].astype(np.float32);r=np.random.default_rng(4);n=sum(cv2.resize(r.normal(0,1,(int(5*2**i*1.5),5*2**i)).astype(np.float32),(X.shape[1],X.shape[0]),interpolation=cv2.INTER_CUBIC)/1.7**i for i in range(4));_ink['d']=np.hypot(X-w*1.02,Y+40)+n*62
    R=lerp(-150,2150,ez(seg(t,8.9,12.6)));m=np.clip((R-_ink['d'])/190,0,1);m=cv2.resize(m*m*(3-2*m),(a.shape[1],a.shape[0]))
    if 'c' not in _ink:
        c=np.zeros(a.shape[:2],np.float32);H0,W0=c.shape;c[int(.45*H0):int(.755*H0),int(.16*W0):int(.85*W0)]=1;_ink['c']=cv2.GaussianBlur(c,(0,0),26)
    m=np.maximum(m,_ink['c']*ez(seg(t,9.9,10.6)))[...,None]
    f,_=cam((a*(1-m)+b*m).astype(np.uint8),t,9,13.8,(.5,.5,1.0),(.54,.47,1.07),lin);return f
def fall(f,t,t0,x,y,y1,s=26):  # 마지막 꽃잎 한 장
    u=(t-t0)/2.0
    if 0<=u<1:
        v=ez(u);sp=petal(s,int(40+150*u)//10*10,(226,176,186));over(f,sp,x+46*math.sin(u*6.2),lerp(y,y1,v),1-seg(u,.9,1))
def tone(im,ref,u):  # 색만 먼저 빠지게 (다음 그림의 하늘색 쪽으로)
    if u<=0:return im
    g=cv2.cvtColor(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY),cv2.COLOR_GRAY2BGR);md=lambda x:np.median(x[60:400,80:940].reshape(-1,3),0)
    q=cv2.addWeighted(im,1-.45*u,g,.45*u,0);k=(md(im)*(1-u)+md(ref)*u)/np.maximum(md(q),1)
    return cv2.LUT(q,np.clip(np.arange(256)[:,None]*k[None],0,255).astype(np.uint8)[None].transpose(1,0,2))
PET=(.71,.655)
def gpetal(ang):  # 땅에 있는 꽃잎과 같은 색 · 같은 모양
    im=Image.new('RGBA',(560,560),(0,0,0,0));d=ImageDraw.Draw(im);P=[(280+232*math.cos(q),280+118*math.sin(q)*(1-.42*math.cos(q))) for q in np.linspace(0,2*math.pi,90)]
    d.polygon(P,fill=(197,188,190,255));d.line(P+P[:2],fill=(112,100,98,255),width=20,joint='curve');d.line([(110,280),(330,274)],fill=(165,155,157,255),width=9)
    return np.array(im.rotate(ang,resample=Image.BICUBIC).resize((178,178),Image.LANCZOS))
def s4(t):
    a,b,c,d=[load(k,'C4a' if k!='C4a' else None) for k in('C4a','C4b','C4c','C4d')]
    if t<15.2:im=mixf(tone(a,b,ez(seg(t,13.9,14.9))),b,ez(seg(t,14.7,15.1)))
    elif t<17.4:im=mixf(tone(b,c,ez(seg(t,15.5,16.5))),c,ez(seg(t,16.3,16.7)))
    else:im=mixf(tone(c,d,ez(seg(t,17.4,17.8))),d,ez(seg(t,17.75,18.0)))
    f,M=cam(im,t,13.4,20.6,(.5,.5,1.0),(.5,.54,1.12),lin)
    x,y=pt(M,c,*PET);x1,y1=pt(M,c,.62,.83)
    u=seg(t,17.75,19.4)
    if t>17.75:
        v=u**1.25;sp=gpetal(int(60-42*v+26*math.sin(u*9)*(1-u)));q=sp.shape[0]/2;over(f,sp,lerp(x,x1,u)+44*math.sin(u*6.28)*(1-u*.4)-q,lerp(y,y1,v)-q,seg(t,17.75,17.9))
    return f
def s5(t):
    f,_=cam(load('A5a2'),t,19.9,22.6,(.5,.58,1.12),(.49,.64,1.24),lin);return f
def s5b(t):
    im=load('A5b');P=130;im=_al.setdefault('A5bp',cv2.copyMakeBorder(im,P,0,0,0,cv2.BORDER_REFLECT)[:im.shape[0]]);f,M=cam(im,t,21.9,24.6,(.53,.5,1.0),(.54,.52,1.07),lin);x,y=pt(M,im,.585,.63+130/1536);glow(f,x,y,330+26*math.sin(t*2),(110,200,255),.34);return f
def s6a(t):
    im=load('A6a');f,M=cam(im,t,23.9,26.6,(.56,.5,1.0),(.56,.52,1.06),lin);x,y=pt(M,im,.6,.79);glow(f,x,y,230,(110,215,255),.28);return f
def s6(t):
    im=seq(t,[(26,load('D1'),0),(28.1,load('D2','D1'),.8),(30.3,load('D3','D1'),.8),(32.4,load('D4','D1'),.9)])
    f,_=cam(im,t,25.9,35,(.5,.5,1.0),(.53,.53,1.12),lin)
    if 28.2<t<30.9:  # 가는 비
        o=min(seg(t,28.2,28.9),1-seg(t,30.2,30.9));r=np.random.default_rng(6);L=np.zeros((H//2,W//2,3),np.uint8)
        for _ in range(70):
            x,y0,v,l=r.uniform(-20,560),r.uniform(0,1),r.uniform(1.0,1.5),r.uniform(14,30);y=((y0+t*v)%1.1)*H/2-20;cv2.line(L,(int(x-y*.06),int(y)),(int(x-(y+l)*.06),int(y+l)),(255,250,245),1,cv2.LINE_AA)
        f=cv2.addWeighted(f,1,cv2.resize(L,(W,H)),.30*o,0)
    if t>32.8:motes(f,t,14,11,(500,900,1000,1650),(200,210,255),.6*seg(t,32.8,33.6),30,(3,8))
    return f
def s7(t):
    f,_=cam(load('C7'),t,34.4,39,(.5,.66,1.45),(.5,.5,1.0),ez);return f
def s8(t):
    f,_=cam(load('C8a'),t,38.2,40.9,(.5,.52,1.06),(.5,.5,1.0),lin);petals(f,t,4,9,.8,25,60);return f
_ey={}
def smile(u):
    """얼굴은 그대로, 눈만: 동그란 눈이 살짝 납작해졌다가 웃는 눈으로"""
    c=load('C8c','C8b',True)
    if u<=0:return c
    if not _ey:
        d=load('C8d','C8c',True);O=[(369,881),(512,860)];A=[(357,887),(523,860)];m=np.zeros(c.shape[:2],np.uint8)
        for x,y in O:cv2.ellipse(m,(x,y),(27,29),0,0,360,255,-1)
        b=c.copy()
        for x,y in O:  # 눈 자리를 둘레 살색으로 부드럽게 메움
            r=46;q=b[y-r:y+r,x-r:x+r].copy();k=m[y-r:y+r,x-r:x+r];b[y-r:y+r,x-r:x+r]=cv2.inpaint(q,k,9,cv2.INPAINT_TELEA)
        g=cv2.GaussianBlur(b,(0,0),7);mm=cv2.GaussianBlur(m,(0,0),3)[...,None]/255.;b=(b*(1-mm)+g*mm).astype(np.uint8);_ey['b']=b
        def cut(im,x,y,rx,ry):
            q=im[y-46:y+46,x-46:x+46];l=q.max(2).astype(np.float32);sk=np.percentile(l,85);dk=np.percentile(l,1);a=np.clip((sk-14-l)/(sk-14-dk),0,1);w=np.zeros(a.shape,np.float32);cv2.ellipse(w,(46,46),(rx,ry),0,0,360,1,-1);return np.dstack([np.full(a.shape+(3,),0,np.float32)+np.median(q[a>.9],0),a*cv2.GaussianBlur(w,(0,0),1.5)])
        _ey['o']=[cut(c,x,y,25,27) for x,y in O];_ey['a']=[cut(d,x,y,42,26) for x,y in A];_ey['p']=O
    f=_ey['b'].copy()
    for n,(x,y) in enumerate(_ey['p']):
        for sp,k,al,dy in((_ey['o'][n],lerp(1,.22,seg(u,0,.55)),1-seg(u,.5,.68),6*seg(u,0,.55)),(_ey['a'][n],lerp(.35,1,ez(seg(u,.45,1))),seg(u,.48,.68),lerp(5,0,seg(u,.45,1)))):
            if al<=0:continue
            q=cv2.warpAffine(sp,np.float32([[1,0,0],[0,k,46*(1-k)+dy]]),(92,92),flags=cv2.INTER_LINEAR);a=q[...,3:]*al;r=f[y-46:y+46,x-46:x+46];r[:]=(r*(1-a)+q[...,:3]*a).astype(np.uint8)
    return f
def s8b(t):
    c=smile(seg(t,42.65,42.95))
    f,_=cam(seq(t,[(40.3,load('C8b'),0),(41.7,c,.27)]),t,40.2,49.5,(.5,.5,1.0),(.5,.52,1.10),lin);petals(f,t,5,9,.8,25,60)
    return bright(f,ez(seg(t,45.6,46.8)),(226,240,250))
shots=[(0,s1,0),(4.5,s2,.6),(9,s3,0),(13.5,s4,.5),(19.9,s5,.5),(21.9,s5b,.3),(24,s6a,.3),(26,s6,.3),(34.5,s7,.4),(38.25,s8,.4),(40.3,s8b,.27)]
D=49.5
def ww(l,c=None):return [(w,c) for w in l.split()]
dk=dict(edge=DK,ew=.10)
caps=[Soft(.7,4.0,[(83,ww('Las flores de este país',CR)),(83,ww('crecen escuchando.',CR))],300,.12,**dk),
 Soft(1.9,4.1,[(89,ww('Desde Hangulandia',GD))],1480,.12,**dk),
 Soft(5.0,8.6,[(83,ww('Con palabras bonitas,')),(93,ww('florecen.',HI:=(214,92,66)))],300,.16),
 Soft(9.8,13.1,[(83,ww('Con palabras hirientes,',CR)),(93,ww('se marchitan.',CR))],300,.16,**dk),
 Soft(15.4,19.2,[(83,ww('Un día cayó')),(83,ww('la última flor.'))],300,.2),
 Soft(20.6,23.6,[(83,ww('Solo quedó')),(93,ww('una semilla.',HI))],300,.2),
 Soft(24.6,27.6,[(93,ww('La sembró,'))],300,.2),
 Soft(28.4,31.4,[(93,ww('la cuidó'))],300,.2),
 Soft(31.9,34.1,[(93,ww('y esperó.'))],300,.2),
 Soft(35.4,38.0,[(86,ww('Todavía falta mucho.'))],310,.2),
 Soft(41.6,45.4,[(89,ww('¿Me ayudas a salvar')),(89,ww('el país del hangul?',HI))],300,.14),
 Soft(46.5,60,[(92,ww('Curso de coreano')),(92,ww('con Yoolmi')),(30,[' ']),(72,ww('Lecciones · Material · App',HI))],760,.05,ew=0)]
if __name__=='__main__':
    if len(sys.argv)>1:
        T=[float(x) for x in sys.argv[2:]];F=[cv2.resize(f,(270,480),interpolation=cv2.INTER_AREA) for f in render('',shots,caps,D,'',frames=T)]
        while len(F)%7:F.append(np.zeros_like(F[0]))
        cv2.imwrite(sys.argv[1],np.vstack([np.hstack(F[i:i+7]) for i in range(0,len(F),7)]),[1,90])
    else: render('E1.mp4',shots,caps,D,'new2.wav')
