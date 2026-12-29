# 여행 영상 2부(이야기). 12-29 계획판. 새 그림이 오면 여기에 넣기
from ep import *
def seat(f,M,im,t):motes(f,t,10,6,(100,500,980,1500),(170,220,255),.4,16,(3,7))
T3=21.0
def three(f,M,im,t):  # 세 친구 세 칸 (구름이 걷히면 다 같이 있음)
    k=H/1536;f[:]=(255,250,238)
    for i in range(3):
        x0=int(i*W/3)+7;x1=int((i+1)*W/3)-7;src=im[:,8+i*339:8+i*339+330];z=1.0+.05*seg(t,T3,T3+8);w=x1-x0;cw=int(w*1536/z/H);hh=int(1536/z);sx=max(0,(330-cw)//2);f[:,x0:x1]=cv2.resize(src[(1536-hh)//2:(1536-hh)//2+hh,sx:330-sx],(w,H),interpolation=cv2.INTER_CUBIC)
    paises(f,t,T3+1.6,T3+5.0)
# 다른 나라들: 자막 아래에 작게, 박자(0.5초)에 하나씩. 한국어 아래 스페인어
PAIS=[[('페루','Perú'),('칠레','Chile'),('에콰도르','Ecuador')]]
def paises(f,t,a,b,y=640,dy=122,gap=60):
    i=0
    for r,row in enumerate(PAIS):
        g=[(glyph(k,62),glyph(e,42)) for k,e in row];w=[max(q.shape[1] for q in x) for x in g];x=(W-sum(w)-gap*(len(g)-1))/2
        for (k,e),v in zip(g,w):
            p_=pop(t,a+i*.5);o=1-ez(seg(t,b,b+.35));put(f,k,x+v/2,y+r*dy,p_,0,o);put(f,e,x+v/2,y+r*dy+52,p_,0,o);x+=v+gap;i+=1
# 자막: 한국어 크게, 스페인어 아래 작게
def K(t0,t1,ko,es,dark=False,y=300):
    return Soft(t0,t1,[(n,ww(s,(GD if dark else HI) if h else (CR if dark else None))) for s,n,h in ko]+[(54,ww(s,CR if dark else None)) for s in es],y,.08,**(DKE if dark else {}))
# 비행기 창문으로 내려다보기: 창틀은 직접 그림, 밖은 B6a, 구름은 B6a의 구름을 떼어 씀
_w={}
def wall():
    if 'wall' in _w:return _w['wall']
    k=2;o=Image.new('RGBA',(W*k,H*k));d=ImageDraw.Draw(o);g=np.linspace(0,1,H*k)[:,None,None];a,b=np.float32([250,238,222]),np.float32([240,220,202]);o.paste(Image.fromarray(np.broadcast_to(a*(1-g)+b*g,(H*k,W*k,3)).astype(np.uint8)))
    R_=lambda m,r,**q:d.rounded_rectangle([(X0-m)*k,(Y0-m)*k,(X1+m)*k,(Y1+m)*k],(r+m)*k,**q)
    for x in(26,W-26):d.line([x*k,0,x*k,H*k],fill=(222,196,176,255),width=6*k)
    d.line([0,1790*k,W*k,1790*k],fill=(222,196,176,255),width=6*k)
    R_(92,RD,fill=(255,247,236,255),outline=(150,108,86,255),width=8*k);R_(58,RD,fill=(238,218,202,255));R_(44,RD,fill=(250,238,224,255));R_(14,RD,fill=(214,190,174,255));R_(6,RD,fill=(150,108,86,255));R_(0,RD,fill=(0,0,0,0))
    _w['wall']=pmul(o.resize((W,H),Image.LANCZOS));return _w['wall']
X0,X1,Y0,Y1,RD=170,910,690,1640,330
def cloud():
    if 'c' not in _w:
        im=L('B6a');h,w=im.shape[:2];hs=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);m=((hs[...,1]<62)&(hs[...,2]>196)).astype(np.uint8);m[:int(h*.66)]=0;n,lb,st,_=cv2.connectedComponentsWithStats(m);m=(lb==1+st[1:,4].argmax()).astype(np.uint8);y0=int(h*.66)
        ff=1-m;n,lb,st,_=cv2.connectedComponentsWithStats(ff);keep=lb==lb[y0-5,w//2];m=(~keep).astype(np.uint8)*255;m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41)));m=cv2.dilate(m,np.ones((5,5),np.uint8));im=im.copy();gr=(im[...,1].astype(int)>im[...,2].astype(int)+2)&(im[...,0].astype(int)<im[...,1].astype(int)+12);gr=cv2.dilate(gr.astype(np.uint8),np.ones((3,3),np.uint8))>0;gr&=cv2.morphologyEx(m,cv2.MORPH_GRADIENT,np.ones((13,13),np.uint8))>0;im[gr]=(176,190,214);m=cv2.GaussianBlur(m,(0,0),1.4)[y0:].astype(np.float32);q=np.ones(w,np.float32);e=np.linspace(0,1,230);e=e*e*(3-2*e);q[:230]=e;q[-230:]=e[::-1];r=np.ones(len(m),np.float32);r[-150:]=np.linspace(1,0,150);m=m*q[None]*r[:,None];_w['c']=np.dstack([im[y0:].astype(np.float32)*m[...,None]/255,m])
    return _w['c']
def glass(k):  # 창문 유리 자리 찾기: 갈색 윤곽선 안쪽만
    if ('g',k) not in _w:
        im=L(k,None if k=='B5a' else 'B5a');b=(im[...,2].astype(int)*3+im[...,1].astype(int)*6+im[...,0].astype(int))/10;ln=((b<168)&(im[...,2].astype(int)>im[...,0].astype(int)+8)).astype(np.uint8);ln=cv2.dilate(ln,np.ones((3,3),np.uint8))
        n,lb,st,_=cv2.connectedComponentsWithStats(1-ln,connectivity=4);m=(lb==lb[470,800]).astype(np.uint8);x,y,w,h,a=st[lb[470,800]];print('유리',k,x,y,w,h,a)
        m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));m=cv2.dilate(m,np.ones((5,5),np.uint8));_w['g',k]=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.1)[...,None]
    return _w['g',k]
def outside(t):  # 창밖: 하늘과 구름이 흐르다가, 38초에 시선이 아래로 내려가며 한글란디아
    im=L('B6a');u=ez(seg(t,37.0,39.0));k=lerp(1.22,.98+.05*seg(t,39,42.5),u);cx=lerp(.79-.016*(t-33),.55,u);cy=lerp(.205,.545,u)
    return cv2.warpAffine(im,np.float32([[k,0,672-cx*1024*k],[0,k,715-cy*1536*k]]),(1024,1536),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def look(f,M,im,t):
    e=outside(t);out=[]
    for k in(('B5a',) if t<38.9 else ('B5e',) if t>39.08 else ('B5a','B5e')):
        a=L(k,None if k=='B5a' else 'B5a').astype(np.float32);g=glass(k);out.append(a*(1-g)+e*g)
    x=out[0] if len(out)==1 else out[0]*(1-seg(t,38.9,39.08))+out[1]*seg(t,38.9,39.08)
    return cam(x.astype(np.uint8),t,35.0,41.8,(.45,.5,1.0),(.47,.49,1.07),lin)[0]
TR=()  # 율미: 나라 사이 구름은 넣지 않기
def trip(f,t):  # 나라와 나라 사이: 구름이 지나가고 비행기가 슝
    for c0 in TR:
        p=(t-c0)/.62
        if abs(p)>=1:continue
        a=ez(min(1,(1-abs(p))/.55));f[:]=bright(f,a,(255,240,232));c=cloud();cf=c[:,::-1];x=-p*1500
        for i in range(7):put(f,cf if i%2 else c,540+x*(1+.10*(i%3))+(-330 if i%2 else 330),160+i*290,1.75,0,min(1,(1-abs(p))/.3))
        c0>TR[0] and put(f,spr('_plane'),540+p*1050,900-p*170,1.15,-4)
def go_(fn=None):
    def g(f,M,im,t):
        r=fn(f,M,im,t) if fn else None;f=f if r is None else r;f=f.copy() if not f.flags.writeable else f;trip(f,t);return f
    return g
def calm(f,M,im,t):  # 도착: 뒤쪽 집들은 안개로 옅게, 친구들과 비행기만 또렷하게
    y=np.clip((np.arange(H)-700)/230,0,1);m=(.90*(1-y*y*(3-2*y)))[:,None,None];f[:]=(f*(1-m)+np.float32([255,240,222])*m).astype(np.uint8)
    bub(f,t,44.75,46.0,bubble('안녕하세요!',74,-1),310,1120);petals(f,t,5,5,.8,40,60)
def hello(f,M,im,t):
    x,y=pt(M,im,.40,.33);bub(f,t,30.0,33.0,bubble('안녕하세요!',88,1),W*.28,560);petals(f,t,5,3,.8,40,60)
P_=lambda n:(lambda f,M,im,t:petals(f,t,n,3,.8,40,60))
def ask(f,M,im,t):petals(f,t,5,5,.8,40,60)
def bag(f,M,im,t):x,y=pt(M,im,.58,.80);glow(f,x,y,300+16*math.sin(t*3),(120,215,255),.35)
# ---- 움직이는 비행기 장면 (12-29 율미: 사진 넘기는 느낌 → 비행기와 배경을 따로 움직임). 재료: planes.py ----
_q={}
def rgba(k):
    if k not in _q:im=cv2.imread(f'art/{k}.png',-1).astype(np.float32);im[...,:3]*=im[...,3:]/255;_q[k]=im
    return _q[k]
def plane(f,k,x,y,s,rot,al=1,tint=None):  # 자리는 비행기 가운데
    sp=rgba(k)
    if tint:sp=sp*np.float32([*tint,1])
    put(f,sp,x,y,s,rot,al)
def hblur(im,n):n=int(n);return im if n<3 else cv2.blur(im,(n|1,1))
def ground():  # 활주로 층(세로 886부터). 줄 · 등 · 풀을 층마다 다른 빠르기로 흘림
    if 'g' in _q:return _q['g']
    im=cv2.imread('art/B4a.png');row=np.median(im[886:1240,955:1015],1);row[80:92]=row[78];row=row.copy()
    for y in range(886,1240):
        if (y-886) in range(20,86) or (y-886) in range(100,300):
            pass
    base=np.repeat(row[:,None],1080,1);L_=im[1085:1245,430:610].copy();far=im[915:968,12:66].copy();gr=im[1236:1536];gr=np.hstack([gr[:,240:660],gr[:,240:660][:,::-1]])
    def key(p,col,t=26):
        d=np.abs(p.astype(np.float32)-col).max(2);return np.clip((d-t)/18,0,1)
    _q['g']=(base,L_,far,gr);return _q['g']
def tile(im,off,w):n=im.shape[1];ix=(np.arange(w)+int(off))%n;return im[:,ix]
def dist(t):u=max(0,t-8.4);return 260*u+560*u**2.1   # 지나온 거리
def pose(t):return lerp(470,560,ez(seg(t,8.4,10.6)))+70*ez(seg(t,10.9,12.4)),1090+1.6*math.sin(t*71)*(1-seg(t,9.9,10.1))-150*ez(seg(t,9.95,11.2))-60*ez(seg(t,11.0,12.5)),-13.5*ez(seg(t,9.55,10.45))+3*ez(seg(t,11.2,12.4))
def runway(f,M,im,t):
    B=cv2.imread('art/_b_run.png') if 'run' not in _q else _q['run'];_q['run']=B;d=dist(t);v=(dist(t+.02)-dist(t-.02))/.04;up=max(0,t-10.05);drop=520*up**1.9;s=1.25
    # 먼 하늘 · 언덕: 천천히
    far=cv2.warpAffine(B,np.float32([[s,0,-100-d*.012],[0,s,drop*.5]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    y0=int(886*s+drop*.5)
    if y0<H:
        base,L_,fr_,gr=ground();G=np.zeros((650,900,3),np.uint8);rw=354;rowc=base[:,0]
        G[:rw]=np.median(base,1).astype(np.uint8)[:,None]
        # 흰 점선
        x=np.arange(900);on=((x+d*.8/s)%196<138);G[196:209][:,on]=(222,238,250)
        # 먼 등 · 가까운 등
        h,w=fr_.shape[:2]
        for i in range(-1,5):
            xx=int(i*330-(d*.5/s)%330)
            a,b=max(0,xx),min(900,xx+w)
            if b>a:G[30:30+h,a:b]=fr_[:,a-xx:b-xx]
        h,w=L_.shape[:2]
        for i in range(-1,4):
            xx=int(i*435-(d/s)%435);a,b=max(0,xx),min(900,xx+w)
            if b>a:G[199:199+h-6,a:b]=L_[6:,a-xx:b-xx]
        G[350:]=tile(gr,d*1.12/s,900)[:300]
        G=hblur(G,min(46,v*.012));g=cv2.resize(G,None,fx=s,fy=s,interpolation=cv2.INTER_LINEAR)[:,:W];n=min(H-y0,len(g))
        far[y0:y0+n]=g[:n]
        if y0+n<H:far[y0+n:]=far[y0+n-1]
    f[:]=far
    # 비행기: 달리다가 앞을 들고 떠오름
    x,y,r=pose(t)
    if y0<H:  # 그림자
        k=1-ez(seg(t,9.95,10.5))
        if k>0:o=f.copy();cv2.ellipse(o,(int(x),int(1342+drop*.5)),(int(400),24),0,0,360,(150,140,170),-1,cv2.LINE_AA);cv2.addWeighted(o,.45*k,f,1-.45*k,0,f)
    for i in range(7):  # 바퀴 뒤 먼지
        u=(t*1.9+i/7)%1
        if 9.0<t<10.4:cv2.circle(f,(int(x-300-u*420),int(1330+drop*.5-u*60)),int(10+34*u),(236,240,250),-1,cv2.LINE_AA) if u<.55 else None
    plane(f,'_p1',x,y,1.0,r)
def streak(f,t,y,n,col,sp=2600,seed=3):  # 바람 줄
    r=np.random.default_rng(seed)
    for i in range(n):
        a,b,c,l=r.random(4);x=(a*2200-(t*sp*(.7+.6*c)))%2200-500;yy=int(y+(b-.5)*620);o=f[max(0,yy-3):yy+4];w=int(120+200*l);x0,x1=int(max(0,x)),int(min(W,x+w))
        if x1>x0:cv2.line(f,(x0,yy),(x1,yy),col,4,cv2.LINE_AA)
def puffs(f,t,L_,tint=(1,.93,.93),blur=0):  # 앞을 스치는 구름: (시작 가로, 세로, 크기, 빠르기, 뒤집기, 진하기)
    c=cloud()*np.float32([*tint,1])
    for x,y,s,v,fl,al in L_:put(f,c[:,::-1] if fl else c,x-v*t,y,s,0,al)
def climb(f,M,im,t):  # 구름 위로: 배경은 천천히, 비행기는 앞으로, 앞 구름은 빠르게
    if 'sun' not in _q:_q['sun']=cv2.imread('art/_b_sun.png')
    u=t-10.9;s=1.42-.03*u;f[:]=cv2.warpAffine(_q['sun'],np.float32([[s,0,-150-46*u],[0,s,-90+34*u]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    x,y,r=pose(t);plane(f,'_p1',x,y,1.0,r,1,tuple(lerp(1,v,seg(t,10.9,11.6)) for v in(.92,.95,1.0)));puffs(f,u,((1500,1860,1.5,1050,0,1),(2900,1900,1.6,1150,1,1)),(.93,.80,1.0))
def cruise(f,M,im,t):
    t=t-2.0  # 친구들을 태우고: 왼쪽 아래에서 들어와 오른쪽 위로
    if 'sky' not in _q:_q['sky']=cv2.imread('art/_b_sky.png')
    u=t-29;s=1.34;f[:]=cv2.warpAffine(_q['sky'],np.float32([[s,0,-60-34*u],[0,s,-30+20*u]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    p=ez(seg(t,28.9,31.0));q=seg(t,30.6,33.6);x=lerp(-420,520,p)+260*q*q+40*seg(t,29,33);y=lerp(1190,860,p)-150*q*q+5*math.sin(t*1.9);z=lerp(1.42,1.22,p)-.10*q
    for i in range(2):  # 비행운
        ax,ay=x-250*z,y+(70+38*i)*z;P=np.int32([[ax,ay],[ax,ay+10],[ax-900,ay+290],[ax-900,ay+262]]);o=f.copy();cv2.fillPoly(o,[P],(250,238,255),cv2.LINE_AA);cv2.addWeighted(o,.38,f,.62,0,f)
    plane(f,'_p3',x,y,z,0);puffs(f,u,((100,1810,1.3,60,1,1),(720,1840,1.3,60,0,1),(1340,1810,1.3,60,1,1)),(1,.90,.98));puffs(f,u,((1500,1790,1.35,560,0,1),(2700,1840,1.5,620,1,1),(4100,1800,1.4,640,0,1)),(1,.90,.98))
def descend(f,M,im,t):  # 한글란디아로 내려감
    if 'land' not in _q:_q['land']=cv2.imread('art/_b_land.png')
    u=seg(t,41.5,44.6);s=lerp(1.25,1.42,ez(u));f[:]=cv2.warpAffine(_q['land'],np.float32([[s,0,540-lerp(500,540,u)*s],[0,s,min(0,lerp(0,1920-1536*1.42,ez(u)))]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    p=seg(t,41.3,44.7);x=lerp(-160,900,p);y=lerp(420,1010,p**1.25);z=lerp(.62,.80,p);plane(f,'_p3',x,y,z,25+3*math.sin(p*3));petals(f,t,8,5,.8,40,90)
def door(f,M,im,t):  # 첫 장면: 문 쪽으로 다가감
    pass
# ---- 기내에 친구들이 한 명씩 (12-29). 재료: friends.py. 좌석 위로 뿅 올라옴 ----
_LS=[  # 왼쪽 좌석 윤곽(그림 좌표). 앞줄부터. 오른쪽은 좌우 뒤집기
 [(0,934),(45,936),(92,950),(132,977),(160,1014),(176,1068),(181,1130),(181,1536),(0,1536)],
 [(0,843),(40,834),(100,831),(170,835),(228,853),(268,884),(293,930),(303,1000),(306,1066),(330,1076),(330,1536),(0,1536)],
 [(0,850),(124,834),(143,812),(178,798),(240,794),(308,799),(348,819),(373,858),(383,920),(384,966),(391,972),(391,1536),(0,1536)],
 [(0,840),(250,800),(268,783),(308,776),(368,780),(398,797),(413,840),(418,912),(422,1000),(422,1536),(0,1536)],
 [(0,820),(322,776),(345,764),(400,764),(425,775),(440,810),(444,880),(444,1536),(0,1536)]]
def _seat(r):
    if ('s',r) not in _q:
        m=np.zeros((1536,1024),np.uint8)
        for q in _LS[:r+1]:
            P=np.int32(q);cv2.fillPoly(m,[P],255,cv2.LINE_AA);P=P.copy();P[:,0]=1023-P[:,0];cv2.fillPoly(m,[P],255,cv2.LINE_AA)
        m[:,455:570]=0;_q['s',r]=m.astype(np.float32)[...,None]/255
    return _q['s',r]
# (줄, 가로, 다 올라왔을 때 그림 가운데 높이, 크기, 그림, 뒤집기, 나오는 초)
PAX=[(4,424,752,.30,'_f_panda',0,24.6),(4,603,752,.30,'_f_dog',1,25.1),(2,318,808,.40,'_f_E4g',1,23.2),(2,706,770,.50,'_f_fox',0,23.9),
(1,190,818,.50,'_f_E4e',1,21.9),(1,834,824,.50,'_f_E4f',0,22.5)]
def _tos():  # 통로의 승무원 토순이는 늘 맨 앞
    if 'tos' not in _q:
        d=np.abs(cv2.imread('art/E4c.png').astype(int)-cv2.imread('art/E4b_2.png')).max(2);m=(d>14).astype(np.uint8);m[:600]=0;m[1300:]=0;m[:,:370]=0;m[:,660:]=0;m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8));m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8));c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=max(c,key=cv2.contourArea);o=np.zeros_like(m);cv2.drawContours(o,[c],-1,1,-1);_q['tos']=cv2.GaussianBlur(cv2.dilate(o,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),.9)[...,None]
    return _q['tos']
CUTY={'_f_E4e':372,'_f_E4f':372,'_f_E4g':236}  # 가방이 좌석 옆으로 보이지 않게 아래를 자름
def cabin(f,M,im,t):
    A=im.astype(np.float32);C=A.copy()
    for r in(4,3,2,1,0):
        hit=False
        for (row,x,y,s,k,fl,t0) in PAX:
            if row!=r or t<t0:continue
            u=back(min(1,(t-t0)/.42),1.3);hit=True
            if k in('_f_sofia','_f_daniel'):
                j=t-t0;k+='_joy' if j<1.2 or t>28.2 else '_wave' if (int((t-t0-1.2)/.45)%2==0 and t<27.6) else '_0'
            sp=rgba(k)*np.float32([.965,.95,1.0,1]);h=sp.shape[0]*s
            if k in CUTY:sp[CUTY[k]:]=0
            B=np.zeros((1920,1080,3),np.uint8);B[:1536,:1024]=C.astype(np.uint8);w=(t-29.35-.05*(x%5))/.42;dip=26*s/.5*math.sin(math.pi*(w%1))**2 if 0<w<4 else 0;put(B,sp[:,::-1] if fl else sp,x,y+(1-u)*h*.8+dip,s);C=B[:1536,:1024].astype(np.float32)
        if hit:m=_seat(r);C=C*(1-m)+A*m
    g=cam(C.astype(np.uint8),t,T3-.4,31.7,(.5,.52,1.0),(.5,.50,1.05),lin)[0];f[:]=g;motes(f,t,10,6,(100,500,980,1500),(170,220,255),.35,16,(3,7));paises(f,t,T3+1.4,T3+4.7)
    bub(f,t,27.2,28.9,bubble('안… 녕?',74,-1),300,700)
    bub(f,t,29.4,31.0,bubble('안녕!',104,-1),300,690);bub(f,t,29.65,31.0,bubble('안녕!',88,1),800,720)
def hop(k,t0):
    def g(f,M,im,t):
        if ('c',k) not in _q:_q['c',k]=cv2.imread(f'art/_c_{k}.png')
        x0,y0={'E4e':(213,711),'E4f':(202,749),'E4g':(148,813)}[k];sp=rgba('_f_'+k);h,w=sp.shape[:2];d=0
        for a in(.55,.97,1.95):
            u=(t-t0-a)/.36
            if 0<u<1:d=max(d,4*u*(1-u)*(44 if a!=.97 else 26))
        B=_q['c',k].copy();o=B.copy();cx=x0+w*.56;cv2.ellipse(o,(int(cx),y0+h-14),(int(w*.36*(1-d/150)),17),0,0,360,(118,140,176),-1,cv2.LINE_AA);k_=.42;B=cv2.addWeighted(o,k_,B,1-k_,0)
        C=np.zeros((1920,1080,3),np.uint8);C[:1536,:1024]=B;put(C,sp,x0+w/2,y0+h/2-d);f[:]=cam(C[:1536,:1024],t,t0-.4,t0+3.4,(.5,.5,1.0),(.5,.53,1.08),lin)[0]
    return g
def ticket():
    if 'tk' not in _q:
        o=Image.new('RGBA',(920,440),(0,0,0,0));d=ImageDraw.Draw(o);d.rounded_rectangle([12,12,908,428],46,fill=(255,250,240,255),outline=BR+(255,),width=13);d.rounded_rectangle([19,19,901,120],40,fill=(247,178,188,255));d.rectangle([19,80,901,120],fill=(247,178,188,255));d.text((460,70),'TARJETA DE EMBARQUE',font=F_(56),fill=BR+(255,),anchor='mm')
        d.text((60,200),'한글란디아행',font=F_(104),fill=(214,92,66,255),anchor='lm');d.text((62,300),'HANGULANDIA',font=F_(62),fill=BR+(255,),anchor='lm');d.text((62,374),'승객: 바로 너!',font=F_(52),fill=BR+(255,),anchor='lm')
        for y in range(136,420,26):d.line([700,y,700,y+13],fill=(200,160,150,255),width=6)
        d.text((804,212),'1',font=F_(130),fill=BR+(255,),anchor='mm');d.text((804,300),'ENERO',font=F_(54),fill=BR+(255,),anchor='mm');d.text((804,364),'1월 1일',font=F_(46),fill=BR+(255,),anchor='mm');_q['tk']=pmul(o)
    return _q['tk']
def invite(f,M,im,t):  # 토순이가 탑승권을 내밂
    petals(f,t,6,3,.8,40,60)
    if t>48.35:x,y=pt(M,im,.40,.51);put(f,ticket(),x-150,y+14,.52*pop(t,48.35,d=.5),-7+1.2*math.sin(t*1.6))
def end3(t0):
    M=lambda n,t,y,d,c=None:Soft(t0+d,60,[(n,ww(t,c))],y,.05,ew=0)
    return [M(84,'1월 1일 씨앗 레벨부터 시작!',700,0,HI),M(50,'El 1 de enero empieza el nivel Semilla',806,.2),M(74,'동영상 강의 · 교재 · 학습 앱',950,.45),M(48,'Videoclases · Material · App de estudio',1044,.6),M(58,'coreanayoolmi.com',1180,.8,HI)]
shots=[S(0,[(0,'E4a')],(.5,.5,1.0),(.36,.57,2.3),0,ease=lambda u:.16*u+.84*max(0,(u-.55)/.45)**3),S(3.75,[(3.75,'E4b_2'),(6.0,'E4c',.3)],(.5,.56,1.22),(.5,.53,1.04),.45,seat,ease=lambda u:1-(1-u)**2),
S(8.6,'B4a',(.5,.5,1.0),(.5,.5,1.0),.35,runway),S(10.95,'E4d',(.5,.5,1.0),(.5,.5,1.0),.5,climb),
S(12.1,'E4e',(.5,.5,1.0),(.5,.53,1.08),.4,hop('E4e',12.1)),S(15.1,'E4f',(.5,.5,1.0),(.5,.53,1.08),.4,hop('E4f',15.1)),S(18.1,'E4g',(.5,.5,1.0),(.5,.53,1.08),.4,hop('E4g',18.1)),
S(T3,'E4b_2',(.5,.5,1.0),(.5,.5,1.0),.4,cabin),S(31.3,'B4b',(.5,.5,1.0),(.5,.5,1.0),.45,cruise),
S(35.4,'B5a',(.5,.5,1.0),(.5,.5,1.0),.6,look),S(41.4,'B7c',(.5,.5,1.0),(.5,.5,1.0),.45,descend),S(44.0,'B6c',(.5,.5,1.0),(.5,.54,1.05),.45,calm),
S(46.3,[(46.3,'B7a'),(48.3,'B7b',.25)],(.5,.5,1.0),(.5,.52,1.07),.5,invite)]
caps=[K(.8,5.4,[('한글란디아로 가는',88,1),('첫 비행기예요.',88,0)],['Es el primer vuelo a Hangulandia.'],True),
K(6.1,8.4,[('오늘은 친구들을',88,0),('찾으러 가요.',92,1)],['Hoy vamos a buscar a los amigos.'],True),
K(12.4,14.5,[('멕시코에서,',98,0)],['Desde México,']),K(15.4,17.5,[('콜롬비아에서,',98,0)],['desde Colombia,']),K(18.4,20.3,[('아르헨티나에서,',98,0)],['desde Argentina…']),
K(21.7,26.0,[('그리고 더',88,0),('다양한 곳에서!',92,1)],['¡Y de muchos lugares más!']),K(26.7,29.0,[('자리가 점점',88,0),('채워져요.',92,1)],['Los asientos se van llenando.']),
K(38.9,41.0,[('저기 봐!',80,0),('한글란디아야!',90,1)],['¡Miren! ¡Es Hangulandia!']),K(44.2,45.9,[('환영해요!',104,1)],['¡Bienvenidos!']),
K(47.0,51.0,[('다음 비행기, 같이 탈래?',90,1)],['¿Vienes en el próximo vuelo?'],y=290)]+end3(52.0)
if __name__=='__main__':film('E4T',shots,caps,51.3,D=56.0,first_dark=False)
