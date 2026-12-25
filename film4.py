from ep import *
def seat(f,M,im,t):motes(f,t,10,6,(100,500,980,1500),(170,220,255),.4,16,(3,7))
T3=21.0
def three(f,M,im,t):  # 세 칸이 차례로 들어옴
    g=cam(L('E4g'),T3+.4,T3-3.45,T3+.4,(.5,.5,1.0),(.5,.53,1.08),lin)[0].copy();o=ez(seg(t,T3,T3+1.6));g=bright(g,o,(238,250,255));k=H/1536
    for i in range(3):
        u=ez(seg(t,T3+i*.5,T3+.8+i*.5));dy=int((1-u)*H*(1 if i%2 else -1));x0=int(i*W/3)+7;x1=int((i+1)*W/3)-7;src=im[:,8+i*339:8+i*339+330];z=1.0+.05*seg(t,T3,T3+8);w=x1-x0;h=int(H/z);cw=int(w*h/H*1536/H);hh=int(1536/z);sx=(330-min(330,int(cw)))//2;p=cv2.resize(src[(1536-hh)//2:(1536-hh)//2+hh,sx:330-sx],(w,H),interpolation=cv2.INTER_CUBIC)
        a,b=max(0,dy),min(H,H+dy)
        if b>a:g[a:b,x0:x1]=p[a-dy:b-dy]
    f[:]=g;paises(f,t,T3+1.5,T3+5.4)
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
def window(f,M,im,t):
    u=seg(t,33.2,42.6);z=1.28+.10*u;cx,cy=.55,.60;k=(Y1-Y0+60)/1536*z*1.28;A=np.float32([[k,0,540-cx*1024*k],[0,k,(Y0+Y1)/2+10-cy*1536*k]]);v=cv2.warpAffine(im,A,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    o=ez(seg(t,37.5,40.6));q=1-ez(seg(t,37.7,38.5));v=bright(v,q,(255,238,232)) if q>0 else v;c=cloud();cf=c[:,::-1]
    # 뒤에서 앞으로 겹친 구름이 양옆과 아래로 물러나요
    for i,(x,y,s,dx,dy,fl) in enumerate(((330,860,1.0,-900,-60,0),(780,960,1.05,900,-40,1),(300,1130,1.1,-960,60,1),(800,1250,1.1,960,90,0),(520,1420,1.25,-60,560,0),(560,1620,1.3,60,420,1))):
        dr=(1 if i%2 else -1)*9*(t-36);put(v,cf if fl else c,x+dx*o+dr,y+dy*o,s,0,1-.9*seg(o,.25,.8) if i<4 else 1)
    put(v,wall(),W/2,H/2);s=1+.045*u;return cv2.warpAffine(v,np.float32([[s,0,540*(1-s)],[0,s,1165*(1-s)]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def hello(f,M,im,t):
    x,y=pt(M,im,.40,.33);bub(f,t,30.0,33.0,bubble('안녕하세요!',88,1),W*.28,560);petals(f,t,5,3,.8,40,60)
P_=lambda n:(lambda f,M,im,t:petals(f,t,n,3,.8,40,60))
def ask(f,M,im,t):petals(f,t,5,5,.8,40,60)
def bag(f,M,im,t):x,y=pt(M,im,.58,.80);glow(f,x,y,300+16*math.sin(t*3),(120,215,255),.35)
shots=[S(0,'E4a',(.5,.5,1.0),(.45,.55,1.12),0),S(3.6,[(3.6,'E4b_2'),(6.0,'E4c',.35)],(.5,.5,1.0),(.5,.54,1.12),.5,seat),
S(8.6,'B4a2',(.46,.5,1.0),(.54,.5,1.06),.45),S(10.1,'E4d',(.5,.5,1.10),(.52,.46,1.0),.45),
S(12.1,'E4e',(.5,.5,1.0),(.5,.53,1.08),.3),S(15.1,'E4f',(.5,.5,1.0),(.5,.53,1.08),.3),S(18.1,'E4g',(.5,.5,1.0),(.5,.53,1.08),.3),
S(T3,'P_three',(.5,.5,1.0),(.5,.5,1.0),.05,three),S(29.4,[(29.4,'B7a'),(31.2,'B7b',.25)],(.5,.5,1.0),(.5,.53,1.07),.45,hello),
S(33.6,'B6a',(.5,.5,1.0),(.5,.5,1.0),.5,window),S(42.1,'B6c',(.5,.5,1.0),(.5,.58,1.08),.5,P_(5)),
S(45.8,[(45.8,'C2a'),(47.0,'C2b',.25)],(.40,.54,1.16),(.36,.56,1.26),.5,ask),S(49.2,'E5a',(.5,.5,1.0),(.5,.56,1.10),.35,bag)]
caps=[K(.8,5.4,[('이 비행기에는',88,0),('빈자리가 많아요.',88,0)],['En este avión hay','muchos asientos vacíos.'],True),
Soft(2.2,5.4,[(84,ww('한글란디아에서',GD)),(54,ww('Desde Hangulandia',GD))],1410,.12,**DKE),K(6.1,8.4,[('오늘은 친구들을',88,0),('찾으러 가요.',92,1)],['Hoy vamos a buscar a los amigos.'],True),
K(12.4,14.8,[('멕시코에서,',98,0)],['Desde México,']),K(15.4,17.8,[('콜롬비아에서,',98,0)],['desde Colombia,']),K(18.4,20.7,[('아르헨티나에서,',98,0)],['desde Argentina…']),
K(21.6,26.2,[('그리고 더',88,0),('다양한 곳에서!',92,1)],['¡Y de muchos lugares más!']),K(26.7,29.1,[('자리가 점점',88,0),('채워져요.',92,1)],['Los asientos se van llenando.']),
K(38.6,41.7,[('저기 봐요!',90,0),('한글란디아예요!',98,1)],['¡Miren! ¡Es Hangulandia!']),K(42.5,45.4,[('환영해요!',104,1)],['¡Bienvenidos!']),
K(46.0,48.8,[('한국어는',88,0),('어떻게 배워요?',94,1)],['¿Y cómo se aprende coreano?']),K(49.4,51.2,[('그건… 다음 편에서.',90,0)],['Eso… en la próxima.']),
Soft(52.0,60,[(98,ww('율미의 한국어 강의')),(60,ww('Curso de coreano con Yoolmi')),(30,[' ']),(76,ww('강의 · 교재 · 앱',HI)),(52,ww('Lecciones · Material · App',HI))],740,.04,ew=0)]
if __name__=='__main__':film('E4',shots,caps,51.3)
