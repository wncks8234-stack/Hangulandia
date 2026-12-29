# 단어 탐험 2부 「빈 배낭」 62초 + 끝 글자 5초. 미리 보기: python3 film7.py /tmp/x.jpg [초…] · 완성: BGM=story7.wav python3 film7.py go → E7_v.mp4
import sys
from film3j import *
import numpy as np,cv2,os,math
def tall(k,top=284,mode='sky'):  # 하늘을 위로 늘려 자막 자리를 만들고 양옆이 안 잘리게. 나뭇잎은 거울처럼 이어 붙이고 구름은 빼서 거꾸로 된 구름이 안 생기게
    o=f'art/{k}t.png'
    if os.path.exists(o) or not os.path.exists(f'art/{k}.png'):return
    a=cv2.imread(f'art/{k}.png');r=a[1:top+1][::-1].copy()
    if mode=='sky':
        h=cv2.cvtColor(r,cv2.COLOR_BGR2HSV);leaf=((h[...,0]>19)&(h[...,0]<62)&(h[...,1]>62)).astype(np.uint8)*255
        leaf=cv2.morphologyEx(leaf,cv2.MORPH_CLOSE,np.ones((25,25),np.uint8));n,lab,st,_=cv2.connectedComponentsWithStats(leaf)
        for i in range(1,n):
            if st[i,4]<2500 or st[i,1]+st[i,3]<top-2:leaf[lab==i]=0   # 이음매에 닿은 나뭇잎만(귀 · 새싹 빼기)
        inv=255-leaf;n,lab,st,_=cv2.connectedComponentsWithStats(inv)
        for i in range(1,n):
            if st[i,4]<6000:leaf[lab==i]=255   # 흰 꽃잎 구멍 메우기
        m=cv2.GaussianBlur(cv2.dilate(leaf,np.ones((5,5),np.uint8)),(0,0),2)[...,None]/255.
        row=a[0].astype(np.float32);hv=cv2.cvtColor(a[:1],cv2.COLOR_BGR2HSV)[0];ok=((hv[:,0]>85)&(hv[:,0]<135)).astype(np.float32)
        g=lambda v:cv2.GaussianBlur(v.reshape(1,-1),(0,0),60,borderType=cv2.BORDER_REFLECT)[0];w=g(ok);av=(row*ok[:,None]).sum(0)/max(1,ok.sum());s=np.stack([(g(row[:,c]*ok)+av[c]*.03)/(w+.03) for c in range(3)],1)
        base=np.repeat(s[None],top,0);u=np.linspace(1,0,top)[:,None,None];base=base*(1-.05*u);r=(r*m+base*(1-m)).clip(0,255).astype(np.uint8)
    cv2.imwrite(o,np.vstack([r,a]))
for k in 'W3a W3c W7a W7b W7c W8a W8b W9a W9c W9d W9e W10a W10b'.split():tall(k)
tall('W3b',mode='all')
for k in('W11a','W11b'):tall(k,170,'all')
def tile(ch,n=150):  # 글자 조각
    k=('tile',ch,n)
    if k not in SPC:
        z=2;s=n*z;o=Image.new('RGBA',(s+40,s+56),(0,0,0,0));d=ImageDraw.Draw(o)
        d.rounded_rectangle([12,24,s+28,s+44],s*.2,fill=(196,142,84,255),outline=BR+(255,),width=9);d.rounded_rectangle([12,8,s+28,s+22],s*.2,fill=(255,246,222,255),outline=BR+(255,),width=9)
        d.text((s/2+20,s/2+12),ch,font=F_(int(s*.74)),fill=(214,92,66,255),anchor='mm');SPC[k]=pmul(o.resize((o.width//z,o.height//z),Image.LANCZOS))
    return SPC[k]
def rain(f,t,n,a):
    g=f.copy();r=np.random.default_rng(3)
    for i in range(n):
        x,y,s=r.uniform(-60,1140),r.uniform(0,1920),r.uniform(900,1300);y=(y+t*s)%2020-60;x-=y*.06;cv2.line(g,(int(x),int(y)),(int(x-3),int(y+34)),(250,244,236),2,cv2.LINE_AA)
    cv2.addWeighted(g,a,f,1-a,0,f)
def puff(f,x,y,t,t0):  # 반짝 퍼지는 빛
    u=(t-t0)/.7
    if 0<u<1:
        glow(f,x,y,260*(.4+u),(150,225,255),.6*(1-u))
        for i in range(10):
            a=i*.628;d=70+190*ez(u);cv2.circle(f,(int(x+d*math.cos(a)),int(y+d*math.sin(a))),int(9*(1-u))+1,(170,232,255),-1,cv2.LINE_AA)
def day(f,M,im,t):petals(f,t,5,4,.7,40,70)
def shine(f,M,im,t):motes(f,t,14,5,(80,300,1000,1500),(170,225,255),.45,22,(3,7))
def drop0(f,M,im,t):
    day(f,M,im,t);u=(t-.75)/.42
    if 0<u<1:put(f,DROP(),lerp(700,652,u),lerp(-60,1330,u*u),1)
def DROP():
    if 'drop' not in SPC:
        o=Image.new('RGBA',(120,180),(0,0,0,0));d=ImageDraw.Draw(o);d.polygon([(60,8),(16,100),(104,100)],fill=(120,190,235,255));d.ellipse([12,64,108,164],fill=(120,190,235,255));d.ellipse([30,96,52,132],fill=(225,244,255,255));SPC['drop']=pmul(o.resize((40,60),Image.LANCZOS))
    return SPC['drop']
def fire(f,M,im,t):
    x,y=pt(M,im,.80,.80);glow(f,x,y,300+26*math.sin(t*7)+14*math.sin(t*11.3),(70,150,255),.30);motes(f,t,10,8,(620,900,1000,1500),(90,190,255),.7,70,(2,5))
def star(f,M,im,t):
    r=np.random.default_rng(9)
    for i in range(16):x,y,p=r.uniform(60,1020),r.uniform(40,560),r.uniform(0,6);glow(f,x,y,13+5*math.sin(t*2.6+p),(235,240,255),.55*(.5+.5*math.sin(t*2.6+p)))
    x,y=pt(M,im,.40,.50);glow(f,x,y,190+12*math.sin(t*2),(90,190,255),.25)
def na(f,M,im,t):
    shine(f,M,im,t)
    if t>24.3:x,y=250,1500-150*ez(seg(t,24.3,24.9));puff(f,x,y,t,24.3);put(f,tile('나',190),x,y,pop(t,24.3),-7+3*math.sin(t*3))
def bi(f,M,im,t):
    rain(f,t,46,.45)
    if t>27.0:x,y=pt(M,im,.85,.70);puff(f,x,y-90,t,27.0);put(f,tile('비',170),x-20,y-95,pop(t,27.0),6+3*math.sin(t*3))
def hold(f,M,im,t):shine(f,M,im,t);x,y=pt(M,im,.76,.69);put(f,tile('나',140),x,y-62,1,-6+5*math.sin(t*2.4))
AN=[(30.2,0),(30.9,430),(31.35,395),(31.8,640),(32.15,610),(32.75,908),(32.95,893),(33.2,901),(33.4,900)]   # 해(0) · 꽃(90) · 토순이(180) · 구름(270)
def ndl(t):
    for (a,p),(b,q) in zip(AN,AN[1:]):
        if t<b:return lerp(p,q,ez(seg(t,a,b)))
    return 900+1.5*math.sin(t*9)*max(0,1-(t-33.4)*2)
def needle(f,M,im,t):
    x,y=pt(M,im,.5,.567);x1,_=pt(M,im,.79,.567);R=(x1-x)*.56;a=math.radians(ndl(t)-90);c,s=math.cos(a),math.sin(a);P=lambda u,v:(x+c*u-s*v,y+s*u+c*v)
    q=lambda pts,col:(cv2.fillPoly(f,[np.int32(np.array(pts)*16)],col,cv2.LINE_AA,4),cv2.polylines(f,[np.int32(np.array(pts)*16)],True,(44,64,92),7,cv2.LINE_AA,4))
    q([P(R,0),P(0,R*.17),P(0,-R*.17)],(70,84,226));q([P(-R,0),P(0,R*.17),P(0,-R*.17)],(226,238,246));cv2.circle(f,(int(x),int(y)),int(R*.10),(80,170,220),-1,cv2.LINE_AA);cv2.circle(f,(int(x),int(y)),int(R*.10),(44,64,92),6,cv2.LINE_AA)
    if t>33.2:X_,Y_=pt(M,im,.5,.70);glow(f,X_,Y_,150,(120,215,255),.55*ez(seg(t,33.2,33.6)))
def pieces(f,M,im,t):  # 비나(안 맞음) → 나비(딱)
    shine(f,M,im,t);x,y=pt(M,im,.5,.80);g=135
    a,b=ez(seg(t,36.9,37.3)),ez(seg(t,37.35,37.6));sh=9*math.sin(t*62) if 37.3<t<37.75 else 0
    d=lerp(g*1.0,g*.62,a)+b*g*.5;sw=ez(seg(t,38.1,38.8));cl=back(seg(t,39.,39.35))if t>39. else 0;d=lerp(d,g*.60,cl)
    L_=lambda p:(x+sh+d*math.cos(math.pi*(1-p)),y-(150 if p<.5 or p==1 else -20)*math.sin(math.pi*p))
    bx,by=x-d*math.cos(math.pi*sw)+sh,y-120*math.sin(math.pi*sw);nx,ny=x+d*math.cos(math.pi*sw)+sh,y+46*math.sin(math.pi*sw)
    if t>39.3:puff(f,x,y,t,39.3);glow(f,x,y,300,(140,220,255),.5*ez(seg(t,39.3,39.9)))
    put(f,tile('나',160),nx,ny,1,6*(1-cl)*(1-a));put(f,tile('비',160),bx,by,1,-6*(1-cl)*(1-a))
def fly(f,M,im,t):
    x,y=pt(M,im,.5,.80);al=1-ez(seg(t,40.,40.7))
    if al>0:put(f,tile('나',160),x-81,y-130*(1-al),1,0,al);put(f,tile('비',160),x+81,y-130*(1-al),1,0,al);glow(f,x,y,420,(160,230,255),.8*al)
    petals(f,t,14,6,1,50,-120);shine(f,M,im,t)
# 나비: 오른쪽 위에서 날아와 → 코에 앉아 천천히 날개를 접었다 폄 → 살짝 떠오름. 한 마리를 끝까지 이어서 움직임
NP=[(43.2,.98,.20),(43.9,.74,.44),(44.45,.503,.608),(45.35,.503,.608),(46.1,.50,.505),(47.2,.53,.485),(49.5,.62,.40)]
def nose(f,M,im,t):
    import bisect
    i=min(len(NP)-2,max(0,bisect.bisect([p[0] for p in NP],t)-1));P=[np.array(NP[min(len(NP)-1,max(0,j))][1:]) for j in(i-1,i,i+1,i+2)];u=seg(t,NP[i][0],NP[i+1][0])
    if i in(2,):q=P[1]
    else:q=P[1]+(P[2]-P[1])*ez(u) if i in(1,3) else P[1]+(P[2]-P[1])*u
    sit=ez(seg(t,44.3,44.6))*(1-ez(seg(t,45.2,45.5)));fl=lerp(.72+.28*math.cos(t*21),.86+.14*math.cos((t-44.6)*5),sit)
    x,y=pt(M,im,q[0],q[1]+(1-sit)*.006*math.sin(t*8));z=pt(M,im,1,0)[0]-pt(M,im,0,0)[0];sp=spr('_bn');s_=cv2.resize(sp,(max(8,int(sp.shape[1]*fl)),sp.shape[0]),interpolation=cv2.INTER_AREA)
    put(f,s_,x,y,z/1024,(1-sit)*(9*math.sin(t*3.1)))
    day(f,M,im,t)
def bag(f,M,im,t):
    petals(f,t,6,4,.7,40,60);x,y=pt(M,im,.66,.70);glow(f,x,y,230+16*math.sin(t*3),(120,215,255),.30)
    if t<58:puff(f,x,y,t,56.4)
BP=[(54.6,.97,.30),(55.3,.80,.44),(55.75,.70,.555),(56.02,.675,.545),(56.42,.655,.715)]   # 나비가 스스로 배낭에 쏙
def bagin(f,M,im,t):
    if t<=56.42:
        for a,b in zip(BP,BP[1:]):
            if t<=b[0]:u=ez(seg(t,a[0],b[0]));x,y=pt(M,im,lerp(a[1],b[1],u),lerp(a[2],b[2],u)+.008*math.sin(t*9));break
        k=1-.62*ez(seg(t,56.05,56.42));sp=spr('_bf');w=.62+.38*abs(math.cos(t*13));w=int(sp.shape[1]*w);glow(f,x,y,150*k,(130,220,255),.35);put(f,cv2.resize(sp,(w,sp.shape[0])),x,y,1.25*k,-6+5*math.sin(t*5))
    bag(f,M,im,t)
def offer(f,M,im,t):petals(f,t,8,4,.8,40,60);x,y=pt(M,im,.50,.71);glow(f,x,y,200+16*math.sin(t*3),(120,215,255),.35);shine(f,M,im,t)
R=(.5,.5,1.0)
def Z(t0,k,a,b,xf=.3,fx=day,e=lin):return S(t0,k,a,b,xf,fx,e)
shots=[Z(0,[(0,'X1'),(1.75,'X1b',.2)],R,(.5,.56,1.06),0,drop0),Z(3.3,[(3.3,'W2a'),(4.7,'W2b',.18)],(.5,.6,1.0),(.52,.55,1.06)),Z(6.1,'W2c',(.45,.5,1.0),(.56,.52,1.04)),
Z(8,'W3at',R,(.5,.60,1.10)),Z(9.4,'W3bt',R,(.5,.60,1.08),.25,None),Z(10.8,'W3ct',R,(.5,.58,1.06),.25),
Z(12.4,[(12.4,'W4a')],(.56,.5,1.0),(.54,.56,1.05),.35,None),Z(15.4,[(15.4,'W5a'),(17.2,'W5b',.22)],(.54,.5,1.0),(.54,.55,1.05),.4,fire),
Z(18.6,[(18.6,'W6a'),(20.4,'W6b',.3)],(.45,.5,1.0),(.44,.54,1.05),.45,star),
Z(21.4,'W7at',R,(.52,.58,1.05),.5,shine),Z(22.7,'W7bt',R,(.55,.66,1.12),.25,shine),Z(24.1,'W7ct',R,(.5,.54,1.03),.22,na),
Z(25.8,'W8at',R,(.5,.54,1.02),.3,bi),Z(26.75,'W8bt',R,(.5,.54,1.03),.18,bi),
Z(28.2,'W9at',R,(.5,.57,1.06),.35,hold),Z(30.0,'W9b',(.5,.5,1.0),(.5,.56,1.10),.25,needle),Z(33.7,[(33.7,'W9ct'),(34.4-.02,'W9dt',.12)],R,(.5,.55,1.03),.2,shine)]
shots+=[Z(35.2,'W9et',R,(.5,.55,1.04),.2,shine),
Z(36.4,[(36.4,'W10at'),(38.1,'W10bt',.16)],R,(.5,.60,1.06),.3,pieces),
Z(40.0,[(40.0,'W11at'),(42.0,'W11bt',.25)],(.5,.58,1.05),R,.25,fly,ez),
Z(43.6,[(43.6,'W12an'),(45.5,'W12bn',.3)],R,(.5,.54,1.06),.3,nose),
Z(47.0,'W13a',(.55,.5,1.0),(.58,.48,1.05),.3),Z(48.8,'W13b',(.5,.62,1.14),R,.4,lambda f,M,im,t:petals(f,t,10,6,.9,50,70),ez),
Z(51.2,'W14a',(.56,.5,1.0),(.60,.56,1.07),.4),Z(53.4,'W14b',(.46,.5,1.0),(.48,.53,1.04),.3),
Z(55.0,[(55.0,'W15n'),(56.4,'W15b',.16)],(.47,.5,1.0),(.48,.57,1.05),.3,bagin),Z(58.0,'W15c',(.48,.5,1.0),(.48,.55,1.04),.25,bag),
Z(59.6,[(59.6,'W16a'),(62.9,'W16b',.22)],(.48,.5,1.0),(.48,.55,1.05),.35,offer)]
from film3j import end3 as _e
def end3(t0):
    L=_e(t0)
    for c in L:c.t1=90
    return L
END=65.0;D=70.0
caps=sum([two(.4,3.0,'이 배낭은 *아직* 비어 있어요.','Esta mochila todavía está vacía.'),two(5.6,7.35,'*단어를* 찾으러 가요.','Sale a buscar palabras.'),
two(8.1,12.1,'여기도 없고, *저기도 없고…*','Aquí no. Allí tampoco…'),
two(23.0,25.4,'*나*','yo',kn=140,en=58),two(26.1,28.0,'*비*','lluvia',kn=140,en=58),
two(28.5,29.8,'무슨 *뜻이었더라?*','¿Qué significaba?'),two(34.5,36.1,'아, *나!*','¡Ah, yo!',kn=120,en=62),
two(36.8,39.7,'*조각을* 맞추면…','Si unimos las piezas…'),two(40.3,43.2,'*나비!*','¡Mariposa!',kn=132,en=54),
two(51.55,52.95,'단어는 *가까이* 있었어요.','Las palabras estaban cerca.'),two(60.2,64.6,'다음 단어도 *같이* 담을래요?','¿Guardamos juntos la próxima palabra?'),end3(65.6)],[])
DK=dict(edge=(52,44,70),ew=.10)
def night(t0,t1,ko,es):
    k=rich(ko,KO,True);return [Soft(t0,t1,[k],296,.13,**DK),Soft(t0+.35,t1,[rich(es,ES,True)],296+int(k[0]*1.24),.08,**DK)]
caps+=night(15.8,18.3,'오늘은 *하나도* 못 찾았어요.','Hoy no encontró ninguna.')
# 빠르기(12-29 11:16 율미: 이야기는 아주 조금 여유롭게, 특히 초반). 위의 시각은 처음 판 기준이고, 여기서 한꺼번에 늘림
from warp7 import *
shots=[x for x in shots if x.ims[0][1] not in OUT]
import ep
_r=ep.render
class _C:
    def __init__(s,c):s.c=c
    def draw(s,f,t):s.c.draw(f,G(t))
for x in shots:   # 겹치는 시간을 고르게(뚝뚝 끊겨 보이지 않게)
    if x.xf:x.xf=.36
    x.ims=[(a,k,max(q,.24) if q else q) for a,k,q in x.ims]
def _slow(name,SH,caps,dur,audio,frames=None):
    E=[a for a,_,_ in SH[1:]]+[dur];O=[]
    for (a,fn,x),e in zip(SH,E):
        n1=GI(e-1e-4);g1=G(n1-.01);sl=(g1-G(n1-.02))/.01   # 이 장면이 끝나는 때. 겹치는 동안에도 같은 빠르기로 이어서 움직임(뺀 장면 자리로 튀지 않게)
        O.append((GI(a),(lambda t,fn=fn,n1=n1,g1=g1,sl=sl:fn(G(t) if t<n1-.01 else g1+(t-n1+.01)*sl)),x))
    return _r(name,O,[_C(c) for c in caps],DUR,audio,frames=frames)
ep.render=_slow
if __name__=='__main__':film('E7',shots,caps,END,D=D,first_dark=False)
