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
PAIS=[[('페루','Perú'),('칠레','Chile'),('에콰도르','Ecuador')],[('베네수엘라','Venezuela'),('볼리비아','Bolivia')],[('우루과이','Uruguay'),('파라과이','Paraguay')]]
def paises(f,t,a,b,y=545,dy=122,gap=60):
    i=0
    for r,row in enumerate(PAIS):
        g=[(glyph(k,62),glyph(e,42)) for k,e in row];w=[max(q.shape[1] for q in x) for x in g];x=(W-sum(w)-gap*(len(g)-1))/2
        for (k,e),v in zip(g,w):
            p_=pop(t,a+i*.5);o=1-ez(seg(t,b,b+.35));put(f,k,x+v/2,y+r*dy,p_,0,o);put(f,e,x+v/2,y+r*dy+52,p_,0,o);x+=v+gap;i+=1
# 자막: 한국어 크게, 스페인어 아래 작게
def K(t0,t1,ko,es,dark=False,y=300):
    return Soft(t0,t1,[(n,ww(s,(GD if dark else HI) if h else (CR if dark else None))) for s,n,h in ko]+[(54,ww(s,CR if dark else None)) for s in es],y,.08,**(DKE if dark else {}))
def hello(f,M,im,t):
    x,y=pt(M,im,.40,.33);bub(f,t,30.0,33.0,bubble('안녕하세요!',88,1),W*.28,560);petals(f,t,5,3,.8,40,60)
P_=lambda n:(lambda f,M,im,t:petals(f,t,n,3,.8,40,60))
def ask(f,M,im,t):petals(f,t,5,5,.8,40,60)
def bag(f,M,im,t):x,y=pt(M,im,.58,.80);glow(f,x,y,300+16*math.sin(t*3),(120,215,255),.35)
shots=[S(0,'E4a',(.5,.5,1.0),(.45,.55,1.12),0),S(3.6,[(3.6,'E4b_2'),(6.0,'E4c',.35)],(.5,.5,1.0),(.5,.54,1.12),.5,seat),
S(8.6,'B4a2',(.46,.5,1.0),(.54,.5,1.06),.45),S(10.1,'E4d',(.5,.5,1.10),(.52,.46,1.0),.45),
S(12.1,'E4e',(.5,.5,1.0),(.5,.53,1.08),.3),S(15.1,'E4f',(.5,.5,1.0),(.5,.53,1.08),.3),S(18.1,'E4g',(.5,.5,1.0),(.5,.53,1.08),.3),
S(T3,'P_three',(.5,.5,1.0),(.5,.5,1.0),.05,three),S(29.4,[(29.4,'B7a'),(31.2,'B7b',.25)],(.5,.5,1.0),(.5,.53,1.07),.45,hello),
S(33.6,'B6a',(.5,.54,1.0),(.5,.60,1.30),.6,P_(4)),S(38.1,'B6b',(.5,.40,1.18),(.5,.5,1.0),.3,P_(6)),S(42.1,'B6c',(.5,.5,1.0),(.5,.58,1.08),.5,P_(5)),
S(45.8,[(45.8,'C2a'),(47.0,'C2b',.25)],(.40,.54,1.16),(.36,.56,1.26),.5,ask),S(49.2,'E5a',(.5,.5,1.0),(.5,.56,1.10),.35,bag)]
caps=[K(.8,5.4,[('이 비행기에는',88,0),('빈자리가 많아요.',88,0)],['En este avión hay','muchos asientos vacíos.'],True),
Soft(2.2,5.4,[(84,ww('한글란디아에서',GD)),(54,ww('Desde Hangulandia',GD))],1410,.12,**DKE),K(6.1,8.4,[('오늘은 친구들을',88,0),('찾으러 가요.',92,1)],['Hoy vamos a buscar a los amigos.'],True),
K(12.4,14.8,[('멕시코에서,',98,0)],['Desde México,']),K(15.4,17.8,[('콜롬비아에서,',98,0)],['desde Colombia,']),K(18.4,20.7,[('아르헨티나에서,',98,0)],['desde Argentina…']),
K(21.6,26.2,[('그리고 여기에서도',88,0)],['…y también desde']),K(26.7,29.1,[('자리가 점점',88,0),('채워져요.',92,1)],['Los asientos se van llenando.']),
K(38.4,41.7,[('저기 봐요!',90,0),('한글란디아예요!',98,1)],['¡Miren! ¡Es Hangulandia!']),K(42.5,45.4,[('환영해요!',104,1)],['¡Bienvenidos!']),
K(46.0,48.8,[('한국어는',88,0),('어떻게 배워요?',94,1)],['¿Y cómo se aprende coreano?']),K(49.4,51.2,[('그건… 다음 편에서.',90,0)],['Eso… en la próxima.']),
Soft(52.0,60,[(98,ww('율미의 한국어 강의')),(60,ww('Curso de coreano con Yoolmi')),(30,[' ']),(76,ww('강의 · 교재 · 앱',HI)),(52,ww('Lecciones · Material · App',HI))],740,.04,ew=0)]
if __name__=='__main__':film('E4',shots,caps,51.3)
