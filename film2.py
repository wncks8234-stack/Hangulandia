from ep import *
def win(f,M,im,t):
    x,y=pt(M,im,.655,.55);glow(f,x,y,150+14*math.sin(t*2.3),(110,200,255),.55*seg(t,.3,1.6))
def win2(f,M,im,t):
    x,y=pt(M,im,.5,.53);glow(f,x,y,520+30*math.sin(t*2),(90,190,255),.22)
T3=(7.6,8.8,10.0)   # 툭, 툭, 툭
def soil(f,M,im,t):  # 뽑힐 때 흙이 튐
    for i,a in enumerate(T3):
        q=(t-a)/.75
        if not 0<q<1:continue
        x,y=pt(M,im,(.225,.50,.775)[i],.875)
        for j in range(12):
            an=-math.pi*(.12+.76*((j*.618)%1));v=190+150*((j*.37)%1);X=x+math.cos(an)*v*q;Y=y+math.sin(an)*v*q*1.7+430*q*q;r=5+6*((j*.73)%1)
            cv2.circle(f,(int(X),int(Y)),int(r),(52,92,140),-1,cv2.LINE_AA)
def leaf(f,M,im,t):petals(f,t,4,3,.7,35,60)
def door(f,M,im,t):
    x,y=pt(M,im,.60,.42);glow(f,x,y,400,(150,240,240),.30*seg(t,18.6,20.4))
def room(f,M,im,t):motes(f,t,18,5,(100,420,980,1560),(190,235,255),.5,26,(3,7))
def wide(f,M,im,t):x,y=pt(M,im,.5,.54);glow(f,x,y,430+26*math.sin(t*2),(120,205,255),.24);room(f,M,im,t)
def steam(f,M,im,t):
    x,y=pt(M,im,.60,.56)
    for i in range(3):
        u=((t-31)*.6+i/3)%1;o=f.copy();cv2.circle(o,(int(x+14*math.sin(u*5+i)),int(y-150*u)),int(16+26*u),(245,248,252),-1,cv2.LINE_AA);a=.34*math.sin(math.pi*u);cv2.addWeighted(o,a,f,1-a,0,f)
    room(f,M,im,t)
CU,CV=.612,.625    # 유리병 가운데
def letters(f,M,im,t):
    room(f,M,im,t);x,y=pt(M,im,CU,CV);a=37.0;b=39.6
    if t<a+.2:
        for ch,t0,sx,col in(('ㅈ',33.9,-1,(214,92,40)),('ㅜ',34.7,1,(36,128,112))):
            u=ez(seg(t,35.8,a-.12));X=lerp(x+sx*125,x,u);Y=y+(-50 if ch=='ㅈ' else 58)*u+12*math.sin(t*2+sx);put(f,glyph(ch,200,col),X,Y,pop(t,t0,d=.7),sx*7*(1-u)*math.sin(t*1.6),1-seg(t,a,a+.2))
    if t>a:
        u=ez(seg(t,b,b+.6));glow(f,x,y,380,(190,240,255),.5*(1-seg(t,a,a+1.2))+.10);k=1+.015*math.sin(t*2.4)
        put(f,glyph('주',280,(214,92,40)),x-lerp(0,100,u),y,pop(t,a,d=.7)*lerp(1,.78,u)*k)
        if t>b+.4:put(f,glyph('스',280,(214,92,40)),x+104,y,pop(t,b+.4,d=.6)*.78*k)
def boil(f,M,im,t):
    x,y=pt(M,im,CU,CV+.02);r=235
    for i in range(16):
        u=(t*.9+i*.37)%1;X=x+r*.75*math.sin(i*2.4)*(1-.3*u);Y=y+r*.7-r*1.5*u;s=int((6+9*((i*.61)%1))*math.sin(math.pi*u))
        if s>2:cv2.circle(f,(int(X),int(Y)),s,(150,215,255),3,cv2.LINE_AA)
def puff(f,M,im,t):
    u=seg(t,43.6,44.7);x,y=pt(M,im,CU,CV-.10)
    if u<1:
        m=np.zeros((H//4,W//4),np.uint8)
        for i in range(17):
            an=i*2.4;d=(60+420*ez(u)**.8)*(.35+.65*((i*.37)%1));cv2.circle(m,(int(x+math.cos(an)*d)//4,int(y+math.sin(an)*d*.85-60*u)//4),int((120+70*u)*(.7+.5*((i*.61)%1)))//4,255,-1,cv2.LINE_AA)
        m=cv2.resize(cv2.GaussianBlur(m,(0,0),7),(W,H),interpolation=cv2.INTER_LINEAR).astype(np.float32)[...,None]/255*(.96*(1-ez(u)));f[:]=(f*(1-m)+np.float32((222,230,240))*m).astype(np.uint8)
def eur(f,M,im,t):
    x,y=pt(M,im,.525,.70);glow(f,x,y,340+20*math.sin(t*2.4),(110,205,255),.30)
    for i in range(9):
        an=i*2.4;r=400+90*((i*.37)%1);b=max(0,math.sin(t*2.2+i*1.9));X,Y=int(x+math.cos(an)*r),int(y-120+math.sin(an)*r*.8);s=int(22*b)
        if s>3:
            for q in((s,0),(0,s)):cv2.line(f,(X-q[0],Y-q[1]),(X+q[0],Y+q[1]),(200,245,255),5,cv2.LINE_AA)
def morn(f,M,im,t):x,y=pt(M,im,.40,.78);glow(f,x,y,300+16*math.sin(t*2),(120,210,255),.26);motes(f,t,10,6,(120,500,960,1400),(190,235,255),.45,20,(3,7))
F_=(.45,.5,1.0)
shots=[S(0,'E2a',(.5,.5,1.0),(.52,.55,1.12),0,win),S(3.3,'E2b',(.5,.52,1.0),(.5,.54,1.07),.6,win2),
S(6.3,[(6.3,'V_H1'),(7.6,'V_H2',.04),(8.8,'V_H3',.04),(10.0,'U_H4',.04)],(.5,.5,1.0),(.5,.52,1.05),.5,soil),
S(11.4,'H5',(.5,.5,1.0),(.5,.52,1.05),.3,leaf),S(13.4,'E2e',(.5,.52,1.05),(.5,.52,1.0),.4,leaf),
S(15.6,'E2f',(.5,.5,1.0),(.52,.47,1.08),.5),S(18.2,'N2g',(.5,.5,1.0),(.5,.53,1.07),.45,door),
S(20.8,'V_L1',(.5,.63,1.20),(.5,.53,1.12),.7,wide,ez),S(24.4,'V2s',(.5,.5,1.0),(.5,.55,1.08),.45,room),
S(27.0,'N3',(.46,.5,1.0),(.46,.45,1.10),.45,room),S(29.4,'L4',(.5,.5,1.0),(.5,.52,1.08),.4,room),S(31.2,'V5',(.5,.5,1.0),(.5,.60,1.10),.4,steam),
S(33.2,[(33.2,'V6s'),(37.0,'V7s',.25)],F_,F_,.4,letters),
S(42.4,'V10s',(.52,.5,1.0),(.52,.55,1.07),.35,eur),S(47.0,'U_L11',(.5,.5,1.0),(.52,.5,1.06),.6,morn)]
# 자막: 한국어 크게, 스페인어는 그 아래 작게. *별표* 안은 강조색
import ep as _ep
KO,ES=92,54
def rich(txt,size,dark,wide=960):
    ws=[];hi=False
    for w in txt.split():
        if w[0]=='*':hi=True
        ws.append((w.strip('*') if w.count('*') else w,(GD if dark else HI) if hi else (CR if dark else None)))
        if w[-1]=='*':hi=False
    L=lambda n:_ep.F_(n).getlength(' '.join(w for w,_ in ws))
    while L(size)>wide:size-=1
    return size,ws
def two(t0,t1,ko,es,dark=False,y=292,kn=KO,en=ES):
    kw=DKE if dark else {};k=rich(ko,kn,dark);e=rich(es,en,dark);return [Soft(t0,t1,[k],y,.13,**kw),Soft(t0+.35,t1,[e],y+int(k[0]*1.24),.08,**kw)]
def end2(t0):
    M=lambda n,t,y,d,c=None:Soft(t0+d,60,[(n,ww(t,c))],y,.05,ew=0)
    return [M(96,'율미와 함께하는 한국어',720,0),M(56,'Curso de coreano con Yoolmi',836,.2),M(76,'강의 · 교재 · 앱',972,.45,HI),M(50,'Lecciones · Material · App',1068,.6,HI)]
caps=sum([two(.8,5.6,'저 창문은 *밤에만* 켜져요.','Esa ventana solo se enciende de noche.',True),two(2.2,5.6,'*Hangulandia에서*','*Desde Hangulandia*',True,1430,84,52),
 two(6.9,11.1,'낮에는 *당근을* 캐요.','De día, cosecha zanahorias.'),two(15.9,18.1,'해가 지면 연구소로 가져가요.','Al atardecer, las lleva al laboratorio.'),
 two(21.5,26.6,'여기서는 *레시피를* 연구해요.','Aquí se investigan recetas.',True),two(27.4,31.0,'*당근* 세 개와 글자 두 개.','Tres zanahorias y dos letras.',True),
 two(33.7,36.6,'두 글자가 만나면','Cuando dos letras se unen,',True),two(37.2,39.3,'*소리가* 태어나요.','nace un sonido.',True),
 two(39.9,42.0,'*주스*','Jugo',True,kn=112,en=62),two(43.0,46.4,'*유레카!*','¡Eureka!',True,kn=116,en=62),two(47.6,51.2,'이제 *마실* *사람만* 있으면 돼요.','Ahora solo falta quien lo pruebe.'),end2(52.0)],[])
if __name__=='__main__':film('E2',shots,caps,51.3)
