from eng import *
import os
HI=(214,92,66)
alt=dict(A3c='A3b',A2b2='A2b',A3b2='A3b',A4a2='A4a',A5a2='A5a',A6g='A6c',A6f='A6e',A6h='A6c',A6h2='A6h',A7a='A6c',A7b='A7a',A7c='A2a')
_a=art
def art(k):
    while not os.path.exists(HERE+f'art/{k}.png'): k=alt[k]
    return _a(k)
import eng; eng.art=art
def s1(t):
    f,_=cam(art('A1a'),t,0,2.0,(.52,.52,1.0),(.52,.52,1.07)); motes(f,t,14,3,(60,900,800,1800),(150,225,255),.35);return f
def s1b(t):
    u=t-1.1;a=9*math.exp(-u*1.5)*math.sin(u*13)
    im=sway(art('A1b'),.41,.46,.27,.20,.47,.36,a);f,_=cam(im,t,1.1,2.7,(.47,.48,1.12),(.47,.47,1.0),eo);return f
def s2(t):
    f,_=cam(art('A2a'),t,2.67,4.0,(.5,.55,1.0),(.5,.56,1.12));f=bright(f,.55*(1-seg(t,2.67,3.5))**2);motes(f,t,26,4,(200,500,900,1850),(150,225,255),.7,60);return f
def match(k,ref):  # 벽 색을 앞 그림에 맞추기
    if k+'~' not in eng._c:
        im,rf=art(k),art(ref);g=np.median(rf[60:300,100:900].reshape(-1,3),0)/np.median(im[60:300,100:900].reshape(-1,3),0);eng._c[k+'~']=np.clip(im*g,0,255).astype(np.uint8)
    return eng._c[k+'~']
def s2b(t):
    a,b=art('A2b'),match('A2b2','A2b');im=mixf(a,b,ez(seg(t,4.98,5.08)));x=seg(t,4,6);u=((t-4)/.3333)%1;n=int((t-4)/.3333)
    # 바닥은 그대로 두고 오리만 통통
    h=math.sin(u*math.pi);w=1.7*(1 if n%2 else -1)*h
    im=sway(im,.50 if t<5.03 else .535,.66 if t<5.03 else .69,.17 if t<5.03 else .22,.15 if t<5.03 else .19,.5 if t<5.03 else .535,.78 if t<5.03 else .84,w,.03*h,0,-.012*h)
    z=1.12*(1.62/1.12)**(x**1.2);f,_=view(im,lerp(.5,.525,x),lerp(.56,.62,x),z);motes(f,t,16,4,(200,500,900,1850),(150,225,255),.5,60);return f
def s2c(t):
    u=t-6;im=sway(art('A2c'),.47,.62,.52,.42,.5,1.0,1.6*math.sin(u*4.2),.012*math.sin(u*8.4))
    f,_=cam(im,t,6,8,(.5,.66,1.30),(.52,.66,1.17),eo);motes(f,t,18,5,(500,300,1080,1500),(150,225,255),.55,40);return f
TP=(9.333,10.0,10.667)
def s3a(t):
    u=t-8;d=eo(u/.32);b=abs(math.sin(min(u,.9)*7))*math.exp(-u*5)
    im=sway(art('A3a'),.49,.67,.24,.17,.49,.79,14*math.exp(-u*3)*math.sin(u*15),0,0,-.02*b);f,_=cam(im,t,8,9.4,(.49,.6,1.22),(.49,.6,1.1));return f
def s3b(t):
    p=pulse(t,TP[:2]);im=sway(art('A3b'),.49,.67,.21,.15,.49,.79,9*p,.05*p)
    f,_=view(im,.49,.6,1.06+.05*seg(t,9.33,10.67)+.05*p);return f
def s3c(t):
    p=pulse(t,TP[2:]);x=seg(t,10.667,12.05);f,_=view(art('A3c'),.5,.55,1.0+.10*x+.05*p,rot=.5*math.sin(t*46)*x)
    glow(f,540,1050,300+700*x,(130,215,255),.75*x**2);return bright(f,.9*seg(t,11.75,12.02)**2)
def s3d(t):
    u=t-12;im=sway(art('A3b2'),.5,.5,.6,.35,.5,.8,1.0*math.sin(u*9),.015*math.sin(u*12));f,_=cam(im,t,12,13,(.49,.58,1.18),(.49,.57,1.02),eo);f=bright(f,.9*(1-seg(t,12,12.4))**2)
    motes(f,t,30,7,(200,400,900,1500),(130,215,255),.9,160);return f
def s4(t):
    
    if t<13.85: f,_=cam(art('A4a'),t,12.95,13.95,(.45,.52,1.05),(.42,.55,1.18))
    else: f,_=cam(sway(art('A4a2'),.54,.275,.16,.12,.54,.275,6*math.sin(t*3),0,0,.012*math.sin(t*4)),t,13.8,14.8,(.53,.40,1.0),(.53,.42,1.05))
    motes(f,t,26,8,(120,500,820,1400),(140,220,255),.8,70,(5,13));return f
def s4b(t):
    im=art('A4b');f,M=cam(im,t,14.6,16,(.5,.6,1.06),(.5,.6,1.2));x,y=pt(M,im,.70,.71);glow(f,x,y,210+25*math.sin(t*4),(120,205,255),.35);motes(f,t,14,9,(500,900,950,1500),(140,220,255),.7,60);return f
def cold(f): return f
def s5a(t):
    f,_=cam(poses(t,[(16,'A5a'),(17.35,'A5a2')],.3),t,16,18.4,(.5,.52,1.0),(.49,.68,1.38));return f
def s5b(t):
    im=art('A5b');u=t-18.3;im=sway(im,.55,.55,.42,.40,.5,.98,.9*math.sin(u*2.6),.010*math.sin(u*2.6));f,M=cam(im,t,18.3,20,(.53,.50,1.0),(.54,.52,1.05));x,y=pt(M,im,.585,.63);glow(f,x,y,330+40*math.sin(t*3),(110,200,255),.42);motes(f,t,12,10,(350,700,850,1400),(130,215,255),.8,50);return f
def s5c(t):
    f,_=cam(art('A5c'),t,19.8,21.5,(.44,.52,1.05),(.58,.52,1.05));return f
def s6(t):
    im=poses(t,[(21.33,'A6a'),(22.33,'A6b'),(23.33,'A6c')],.16);p=pulse(t,(23.33,),.6)
    if t>23.33: im=sway(im,.66,.79,.12,.09,.66,.86,5*math.sin((t-23.33)*9)*math.exp(-(t-23.33)*1.5),.25*p)
    f,M=cam(im,t,21.33,24.4,(.56,.5,1.0),(.56,.53,1.07));f=view(f,.5,.5,1+.04*p)[0] if p>0 else f
    x,y=pt(M,im,.6 if t<23.33 else .66,.79)
    glow(f,x,y,260,(110,215,255),.35 if t<22.33 else .15+.5*p);
    if t>23.33:motes(f,t,26,11,(350,700,1050,1650),(140,230,255),.85,120)
    return f
_g={}
def bloom(t):
    if not _g:
        a=art('A6d').astype(np.float32);g=a@np.float32([.114,.587,.299]);_g['a']=np.clip(a*.35+g[...,None]*np.float32([.66,.63,.62]),0,255).astype(np.uint8)
        h,w=a.shape[:2];Y,X=np.mgrid[0:h:4,0:w:4].astype(np.float32);r=np.random.default_rng(2);n=cv2.resize(r.normal(0,1,(13,9)).astype(np.float32),(X.shape[1],X.shape[0]),interpolation=cv2.INTER_CUBIC)
        _g['d']=np.hypot((X-w*.5)*1.1,Y-h*.98)+n*46
    im,fl=_g['a'],art('A6f');x=seg(t,24.45,26.5);R=lerp(-60,1850,x**1.25);m=np.clip((R-_g['d'])/130,0,1);m=cv2.resize(m*m*(3-2*m),(im.shape[1],im.shape[0]))[...,None]
    o=(im*(1-m)+fl*m).astype(np.uint8)
    edge=cv2.resize(np.exp(-((R-60-_g['d'])/70)**2),(im.shape[1],im.shape[0]))[...,None]*.55;o=(255-(255-o.astype(np.float32))*(1-edge*np.float32([.62,.92,1]))).astype(np.uint8)
    f,_=cam(o,t,24.3,27.1,(.5,.95,1.42),(.5,.5,1.0));petals(f,t,18,3,seg(t,25.6,26.4));return f
def snap(t,t0): return view  # 자리
def s6g(t):
    f,_=cam(mixf(art('A6g'),art('A6g_' if os.path.exists(HERE+'art/A6g_.png') else 'A6g'),ez(seg(t,27.1,27.6))),t,27,28.1,(.5,.55,1.16),(.5,.55,1.05),eo);motes(f,t,20,12,(200,700,900,1500),(90,180,255),.8,120);return bright(f,.7*(1-seg(t,27,27.18)))
def s6h(t):
    f,_=cam(poses(t,[(28,'A6h'),(28.67,'A6h2')],.12),t,28,29.4,(.5,.56,1.16),(.5,.55,1.05),eo);petals(f,t,8,5);return bright(f,.7*(1-seg(t,28,28.18)))
def s7(t):
    n=int((t-29.33)/.6667);im=art('A7a' if n%2==0 else 'A7b');
    u=((t-29.33)/.6667)%1
    if n and u<.18: im=mixf(art('A7b' if n%2==0 else 'A7a'),im,ez(u/.18))
    f,_=cam(im,t,29.33,32.5,(.5,.58,1.2),(.5,.55,1.0),eo);petals(f,t,24,6);return bright(f,.6*(1-seg(t,29.33,29.6)))
def s7c(t):
    im=art('A7c');f,M=cam(im,t,32.3,34.9,(.5,.5,1.0),(.515,.58,1.7),lambda x:x**4);x,y=pt(M,im,.5,.58)
    glow(f,x,y,500+120*math.sin(t*2.2),(140,220,255),.35);petals(f,t,14,8,1,30,110);motes(f,t,24,13,(200,600,900,1800),(140,220,255),.8,80)
    e=ez(seg(t,34.0,34.7));return bright(f,.88*e)
shots=[(0,s1,0),(1.1,s1b,.12),(2.667,s2,.25),(4,s2b,.12),(6,s2c,.16),(8,s3a,.18),(9.333,s3b,.12),(10.667,s3c,.10),(12.03,s3d,0),(12.95,s4,.2),(14.6,s4b,.25),(16,s5a,.45),(18.3,s5b,.35),(19.8,s5c,.35),(21.333,s6,.3),(24.35,bloom,.3),(27,s6g,.10),(28,s6h,.10),(29.333,s7,.10),(32.3,s7c,.4)]
Y=290
caps=[Cap(.35,2.55,[(108,['¿Esperabas']),(108,['a','alguien?'])],205),
 Cap(6.1,7.85,[(118,[('Llegó',HI),('algo',HI)]),(118,['para','ti.'])],205,.1),
 Cap(9.3,11.8,[(128,[('Toc,',None,9.333),('toc,',None,10.0),('toc…',HI,10.667)])],205),
 Cap(13.05,15.75,[(108,['La','última']),(108,[('semilla',HI),('de',HI),('luz.',HI)])],140),
 Cap(16.7,20.95,[(108,['Alguien','la','guardó']),(108,[('para',HI),('ti.',HI)])],205,.2),
 Cap(21.8,24.2,[(104,['Con','cada','palabra']),(104,['que',('aprendes,',HI)])],205,.16),
 Cap(25.85,29.05,[(104,['el','país','del','hangul']),(116,[('florece.',HI)])],140,.14),
 Cap(29.6,31.95,[(120,['El',('1',HI),('de',HI),('enero,',HI)])],140,.13),
 Cap(32.35,33.95,[(112,['la','puerta','la']),(120,[('abres',HI),('tú.',HI)])],170,.13),
 Cap(34.35,40,[(84,['1','de','enero']),(158,[('HANGULANDIA',HI)]),(20,[' ']),(66,['Primera','lección','de','Semilla,','gratis']),(62,[('coreanayoolmi.com',(120,92,76))])],720,.07,ew=0)]
if __name__=='__main__':
    if len(sys.argv)>1:
        T=[float(x) for x in sys.argv[2:]];F=[cv2.resize(f,(270,480),interpolation=cv2.INTER_AREA) for f in render('',shots,caps,37,'',frames=T)]
        while len(F)%7:F.append(np.zeros_like(F[0]))
        cv2.imwrite(sys.argv[1],np.vstack([np.hstack(F[i:i+7]) for i in range(0,len(F),7)]),[1,90])
    else: render('A_invitacion.mp4',shots,caps,37,'mixA.wav')
