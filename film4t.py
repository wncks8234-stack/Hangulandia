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
def paises(f,t,a,b,y=650,dy=122,gap=60):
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
    return cam(x.astype(np.uint8),t,32.6,42.2,(.45,.5,1.0),(.47,.49,1.07),lin)[0]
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
    y=np.clip((np.arange(H)-640)/330,0,1);m=(.86*(1-y*y*(3-2*y)))[:,None,None];f[:]=(f*(1-m)+np.float32([255,240,222])*m).astype(np.uint8)
    x,yy=pt(M,im,.20,.72);bub(f,t,44.7,46.0,bubble('안녕하세요!',74,-1),310,1120);petals(f,t,5,5,.8,40,60)
def hello(f,M,im,t):
    x,y=pt(M,im,.40,.33);bub(f,t,30.0,33.0,bubble('안녕하세요!',88,1),W*.28,560);petals(f,t,5,3,.8,40,60)
P_=lambda n:(lambda f,M,im,t:petals(f,t,n,3,.8,40,60))
def ask(f,M,im,t):petals(f,t,5,5,.8,40,60)
def bag(f,M,im,t):x,y=pt(M,im,.58,.80);glow(f,x,y,300+16*math.sin(t*3),(120,215,255),.35)
def end3(t0):
    M=lambda n,t,y,d,c=None:Soft(t0+d,60,[(n,ww(t,c))],y,.05,ew=0)
    return [M(84,'1월 1일 씨앗 레벨부터 시작!',700,0,HI),M(50,'El 1 de enero empieza el nivel Semilla',806,.2),M(74,'동영상 강의 · 교재 · 학습 앱',950,.45),M(48,'Videoclases · Material · App de estudio',1044,.6),M(58,'coreanayoolmi.com',1180,.8,HI)]
shots=[S(0,'E4a',(.5,.5,1.0),(.45,.55,1.12),0),S(3.6,[(3.6,'E4b_2'),(6.0,'E4c',.35)],(.5,.5,1.0),(.5,.54,1.12),.6,seat),
S(8.6,'B4a2',(.46,.5,1.0),(.54,.5,1.06),.5),S(10.1,'E4d',(.5,.5,1.10),(.52,.46,1.0),.5,go_()),
S(12.1,'E4e',(.5,.5,1.0),(.5,.53,1.08),.4,go_()),S(15.1,'E4f',(.5,.5,1.0),(.5,.53,1.08),.4,go_()),S(18.1,'E4g',(.5,.5,1.0),(.5,.53,1.08),.4,go_()),
S(T3,'P_three',(.5,.5,1.0),(.5,.5,1.0),.4,go_(three)),S(29.3,'B4b',(.46,.5,1.0),(.54,.46,1.08),.6),
S(33.0,'B5a',(.5,.5,1.0),(.5,.5,1.0),.6,look),S(41.9,'B7c',(.54,.40,1.10),(.52,.60,1.0),.6,P_(5)),S(44.0,'B6c',(.5,.5,1.0),(.5,.54,1.05),.45,calm),
S(46.3,[(46.3,'B7a'),(48.3,'B7b',.25)],(.5,.5,1.0),(.5,.52,1.07),.5,P_(6))]
caps=[K(.8,5.4,[('한글란디아로 가는',88,1),('첫 비행기예요.',88,0)],['Es el primer vuelo a Hangulandia.'],True),
K(6.1,8.4,[('오늘은 친구들을',88,0),('찾으러 가요.',92,1)],['Hoy vamos a buscar a los amigos.'],True),
K(12.4,14.5,[('멕시코에서,',98,0)],['Desde México,']),K(15.4,17.5,[('콜롬비아에서,',98,0)],['desde Colombia,']),K(18.4,20.3,[('아르헨티나에서,',98,0)],['desde Argentina…']),
K(21.7,26.0,[('그리고 더',88,0),('다양한 곳에서!',92,1)],['¡Y de muchos lugares más!']),K(26.7,29.0,[('자리가 점점',88,0),('채워져요.',92,1)],['Los asientos se van llenando.']),
K(38.9,41.6,[('저기 봐!',80,0),('한글란디아야!',90,1)],['¡Miren! ¡Es Hangulandia!']),K(44.2,45.9,[('환영해요!',104,1)],['¡Bienvenidos!']),
K(47.0,51.0,[('다음 비행기, 같이 탈래?',90,1)],['¿Vienes en el próximo vuelo?'],y=290)]+end3(52.0)
if __name__=='__main__':film('E4T',shots,caps,51.3,D=56.0,first_dark=False)
