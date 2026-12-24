from eng import *
import os,eng
from scipy import ndimage as nd
HI=(214,92,66);NV=(52,70,132)
alt=dict(B4a2='B4a',B5e='B5a',B6a='B5d',B6b='A6e',B6c='B6b',B6c2='B6c',B7b='B7a',B7c='B4b')
_a=art;_x={}
def art(k):
    if k in _x:return _x[k]
    while not os.path.exists(HERE+f'art/{k}.png'): k=alt[k]
    return _a(k)
eng.art=art
MONO='/mnt/skills/examples/canvas-design/canvas-fonts/GeistMono-Bold.ttf'
def tx(d,x,y,s,size,col,f=None,anchor='lm'): d.text((x,y),s,font=ImageFont.truetype(f or HERE+'hand.ttf',size),fill=col,anchor=anchor)
def draw_on(k,fn,ss=2):
    im=Image.fromarray(art(k)[:,:,::-1]).resize((1024*ss,1536*ss),Image.LANCZOS);fn(ImageDraw.Draw(im),im,ss);return np.array(im.resize((1024,1536),Image.LANCZOS))[:,:,::-1].copy()
def ticket(seal):
    def fn(d,im,s):
        w=(255,250,240);n=NV;g=(130,112,100)
        tx(d,120*s,634*s,'TARJETA DE EMBARQUE',34*s,w);tx(d,752*s,634*s,'TOSUNI AIR',30*s,w)
        tx(d,120*s,712*s,'PASAJERO',26*s,g);tx(d,120*s,772*s,'TÚ',84*s,HI)
        tx(d,330*s,712*s,'DESTINO',26*s,g);tx(d,330*s,764*s,'HANGULANDIA',58*s,n)
        tx(d,120*s,858*s,'SALIDA',26*s,g);tx(d,120*s,906*s,'1 DE ENERO',46*s,n)
        tx(d,372*s,858*s,'ASIENTO',26*s,g);tx(d,372*s,906*s,'1A',46*s,n)
        if seal:
            z=300*s;t=Image.new('RGBA',(z,z),(0,0,0,0));e=ImageDraw.Draw(t);c=(217,88,60,235)
            e.ellipse((12*s,12*s,288*s,288*s),outline=c,width=9*s);e.ellipse((32*s,32*s,268*s,268*s),outline=c,width=4*s)
            tx(e,150*s,118*s,'LISTO',62*s,c,anchor='mm');tx(e,150*s,186*s,'1 ENE',50*s,c,anchor='mm')
            a=t.resize((170*s,170*s),Image.LANCZOS).rotate(14,resample=Image.BICUBIC);im.paste(a,(488*s,792*s),a)
    return fn
def prep():
    q=_a('B2d').copy();r=q[770:945,540:700];r[(np.abs(r.astype(int)-np.array([224,243,255])).sum(2)>14)&(np.indices(r.shape[:2])[1]+np.indices(r.shape[:2])[0]*.0<150)&((np.indices(r.shape[:2])[0]<118)|((np.indices(r.shape[:2])[0]<150)&(np.indices(r.shape[:2])[1]<92)))]=np.median(q[830:860,300:380].reshape(-1,3),0);_x['B2d']=q
    a,b,c=draw_on('B2d',ticket(0)),draw_on('B2e',ticket(0)),draw_on('B2d',ticket(1))
    # 손과 도장은 글자 위에 남기기
    for k,o in (('B2d',a),('B2e',b),('B2d',c)):
        src=art(k);X=np.mgrid[0:1536,0:1024][1];Y=np.mgrid[0:1536,0:1024][0]
        if k=='B2e' or o is c:
            m=((src.astype(int).sum(2)<600)|(np.abs(src.astype(int)-np.array([223,243,255])).sum(2)>40))&(Y>770)&(X>(580 if k=='B2e' else 600))&(Y<1000)
            lb,n=nd.label(m);
            if n: big=1+np.argmax(nd.sum(m,lb,range(1,n+1)));m=nd.binary_fill_holes(lb==big);m=nd.binary_erosion(m,iterations=1);o[m]=src[m]
    _x['T0'],_x['T1'],_x['T2']=a,b,c
prep()
# 걷는 토순이
def walkers():
    im=cv2.imread(HERE+'art/B3b.png');out=[]
    for x0,x1 in((8,363),(402,751),(781,1135),(1164,1519)):
        p=im[246:746,x0:x1];n=p.min(2)>244;lb,_=nd.label(n);e=set(np.unique(np.r_[lb[0],lb[-1],lb[:,0],lb[:,-1]]))-{0};bg=np.isin(lb,list(e))
        a=cv2.GaussianBlur((~nd.binary_dilation(bg,iterations=1)).astype(np.float32)*255,(0,0),.8);q=np.dstack([p[:,:,::-1],a.clip(0,255).astype(np.uint8)])
        k=1.36;out.append(cv2.resize(q,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC))
    return out
WK=walkers()
ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
ROWS=[a.ljust(12)+b for a,b in(('SEÚL','08:10'),('BUSAN','09:25'),('HANGULANDIA','1 ENE'),('JEJU','11:40'),('GYEONGJU','13:05'),('JEONJU','15:30'))]
_ch={}
def cell(c,col):
    if (c,col) not in _ch:
        im=Image.new('RGBA',(60,92),(0,0,0,0));d=ImageDraw.Draw(im);d.text((30,46),c,font=ImageFont.truetype(MONO,70),fill=col+(255,),anchor='mm');_ch[c,col]=np.array(im)
    return _ch[c,col]
def s1(t):
    f,_=cam(art('B1a'),t,0,1.8,(.42,.55,1.0),(.52,.55,1.06),lambda x:x);motes(f,t,12,2,(100,600,1000,1500),(200,215,255),.3);return f
def s1b(t):
    im=art('B1b');z=1.0+.0*t;x=ez(seg(t,2.9,3.8));f,M=view(im,.5,lerp(.5,.46,x),lerp(1.0,1.0,x))
    r=np.random.default_rng(int(t*24));ys=(.336,.384,.432,.480,.529,.578);X0=.1265
    for j,row in enumerate(ROWS):
        hero=j==2;stop=(2.2+.16*j) if not hero else 2.7
        x0,y=pt(M,im,X0,ys[j]);
        for i,c in enumerate(row):
            done=t>stop+i*(.035 if not hero else .062)
            if c==' ' and done:continue
            ch=c if done else ABC[r.integers(36)]
            col=(255,214,110) if hero and done else (240,240,248) if done else (170,176,205)
            dim=.42 if (not hero and t>3.75) else .9
            over(f,cell(ch,col),x0+i*57.6-30+4,y-46,dim if not hero else 1)
    if t>3.75:
        a,b=pt(M,im,.5,ys[2]);glow(f,a,b,520,(90,190,255),.16+.05*math.sin(t*9))
    return f
def s2(t):
    im=poses(t,[(4,'B2a'),(4.95,'B2b'),(6.3,'B2c')],.14)
    if 4.95<t<6.3: im=sway(im,.685,.44,.10,.085,.655,.52,8*math.sin((t-4.95)*11))
    b=abs(math.sin((t-4)*math.pi*1.0))*.008;im=sway(im,.5,.42,.32,.26,.5,.60,0,b)
    f,_=cam(im,t,4,7.7,(.5,.46,1.0),(.5,.50,1.22));return f
def s2d(t):
    k='T0' if t<8.5 else 'T1' if t<9.05 else 'T2';im=art(k);p=pulse(t,(8.5,),.4)
    if 9.05<=t<9.17: im=mixf(art('T1'),im,(t-9.05)/.12)
    f,_=view(im,.5,.52,1.0+.03*seg(t,7.6,10)+.035*p,rot=.8*p,dx=8*p);return f
def s3(t):
    im=art('B3a');f,M=cam(im,t,10,12,(.5,.47,1.0),(.5,.55,1.13),eo);x,y=pt(M,im,.445,.72);glow(f,x,y,190+20*math.sin(t*4),(120,215,255),.42);motes(f,t,12,4,(300,900,700,1450),(140,220,255),.6,60);return f
def s3c(t):
    f,_=cam(art('B3c'),t,12,14.1,(.42,.5,1.0),(.58,.5,1.0),lambda x:x);u=t-12;n=int(u*8)%4;s=WK[(0,1,2,3)[n]]
    x=lerp(-420,640,u/2.05);y=1010+(-10 if n%2 else 0);sh=np.zeros((60,380,4),np.uint8);cv2.ellipse(sh,(190,30),(170,18),0,0,360,(200,160,140,90),-1,cv2.LINE_AA);over(f,sh,x+60,1010+640);over(f,s,x,y);return f
def s4(t):
    im=poses(t,[(14,'B4a'),(15,'B4a2')],.12);u=t-14;q=min(1,u);f,_=cam(im,t,14,16.05,(.5,.55,1.12),(.56,.52,1.2),lambda x:x,dx=2.5*math.sin(t*70)*q,dy=2.5*math.cos(t*83)*q)
    r=np.random.default_rng(int(t*30))
    if u>.35:
        L=np.zeros((H//2,W//2,3),np.uint8)
        for _ in range(int(9*min(1,(u-.3)/.8))):y=int(r.uniform(430,760));x=int(r.uniform(-100,440));cv2.line(L,(x,y),(x+int(r.uniform(90,260)),y),(255,255,255),2,cv2.LINE_AA)
        f=cv2.addWeighted(f,1,cv2.resize(cv2.GaussianBlur(L,(0,0),.8),(W,H)),.34,0)
    return f
def s4b(t):
    f,_=cam(art('B4b'),t,16,18.2,(.40,.62,1.30),(.56,.42,1.12),eo);return f
def s5(t):
    im=sway(art('B5a'),.46,.45,.26,.18,.45,.62,1.4*math.sin((t-18)*3));f,_=cam(im,t,18,19.4,(.45,.52,1.0),(.62,.48,1.18));return f
def win(k,t,a,b):
    im=art(k);f,_=cam(im,t,a,b,(.47,.50,1.0),(.53,.52,1.07),lambda x:x)
    if k=='B5b':motes(f,t,18,4,(150,900,930,1700),(130,220,255),.8,50)
    if k=='B5c':motes(f,t,16,5,(150,800,930,1700),(190,255,225),.7,50)
    if k=='B5d':petals(f,t,14,6)
    return f
def s5e(t):
    im=sway(art('B5e'),.46,.45,.26,.18,.45,.62,1.6*math.sin((t-23.2)*6),.01*math.sin(t*9));f,_=cam(im,t,23.2,24.2,(.52,.50,1.12),(.5,.5,1.0),eo);return f
def s6(t):
    f,_=cam(art('B6a'),t,24,26.6,(.5,.52,1.0),(.5,.60,1.75),lambda x:x**1.5);return f
def s6b(t):
    f,_=cam(art('B6b'),t,26.4,28.2,(.5,.50,1.32),(.5,.43,1.15),eo);petals(f,t,12,7);return f
def s6c(t):
    im=art('B6c');h1,h2=abs(math.sin((t-28)*math.pi*2)),abs(math.sin((t-28)*math.pi*2+1.1))
    im=sway(im,.20,.80,.27,.22,.20,1.0,1.2*math.sin((t-28)*6),.03*h1,0,-.010*h1);im=sway(im,.86,.80,.27,.22,.86,1.0,-1.2*math.sin((t-28)*6),.03*h2,0,-.010*h2)
    f,_=cam(im,t,28,30.1,(.5,.55,1.12),(.5,.53,1.0),eo);petals(f,t,20,8);return f
def s7(t):
    im=poses(t,[(30,'B7a'),(31.55,'B7b')],.2)
    f,_=cam(im,t,30,32.9,(.5,.5,1.0),(.58,.5,1.28));petals(f,t,12,9);return f
def s7c(t):
    f,_=cam(art('B7c'),t,32.75,37,(.5,.55,1.12),(.5,.5,1.0),eo);petals(f,t,10,10,.9);return bright(f,.34*ez(seg(t,33.9,34.7)))
shots=[(0,s1,0),(1.6,s1b,.2),(4,s2,.18),(7.6,s2d,.18),(10,s3,.18),(12,s3c,.18),(14,s4,.12),(16,s4b,.15),(18,s5,.3),(19.2,lambda t:win('B5b',t,19.2,20.9),.2),(20.7,lambda t:win('B5c',t,20.7,22.4),.2),(22.2,lambda t:win('B5d',t,22.2,23.4),.2),(23.2,s5e,.15),(24,s6,.35),(26.4,s6b,.5),(28,s6c,.2),(30,s7,.2),(32.75,s7c,.4)]
caps=[Cap(.35,1.7,[(112,['Nuevo','destino:'])],215),
 Cap(5.0,7.45,[(116,['Pasajero:',('tú.',HI,5.5)])],190),
 Cap(10.15,13.75,[(108,['Equipaje:']),(100,[('solo',None,10.9),('tus',None,11.05),('ganas',HI,11.2)]),(100,[('de',HI,11.35),('aprender.',HI,11.5)])],150),
 Cap(14.05,15.75,[(108,['¿No','sabes','hangul?'])],205,.12),
 Cap(16.0,17.85,[(124,[('No',HI),('importa.',HI)])],205),
 Cap(18.2,19.05,[(116,['Escalas:'])],190),
 Cap(19.25,20.6,[(140,[('Semilla',(176,120,28))])],205),Cap(20.75,22.1,[(140,[('Brote',(70,130,72))])],205),Cap(22.25,23.9,[(140,[('Pétalo',(206,84,112))])],205),
 Cap(24.4,27.95,[(108,['Bienvenidos','a']),(132,[('HANGULANDIA',HI)])],150),
 Cap(30.2,32.65,[(108,['El','embarque','empieza']),(112,[('el',HI),('1',HI),('de',HI),('enero.',HI)])],150),
 Cap(34.0,40,[(84,['1','de','enero']),(158,[('HANGULANDIA',HI)]),(20,[' ']),(66,['Primera','lección','de','Semilla,','gratis']),(62,[('coreanayoolmi.com',(120,92,76))])],760,.07,edge=(255,246,240),ew=.10)]
if __name__=='__main__':
    if len(sys.argv)>1:
        T=[float(x) for x in sys.argv[2:]];F=[cv2.resize(f,(270,480),interpolation=cv2.INTER_AREA) for f in render('',shots,caps,37,'',frames=T)]
        while len(F)%7:F.append(np.zeros_like(F[0]))
        cv2.imwrite(sys.argv[1],np.vstack([np.hstack(F[i:i+7]) for i in range(0,len(F),7)]),[1,90])
    else: render('B_tosuni_air.mp4',shots,caps,37,'mixB.wav')
