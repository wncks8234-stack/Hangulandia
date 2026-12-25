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
# 다른 나라들: 자막 아래에 작게, 박자(0.5초)에 하나씩
PAIS=[['Perú','Chile','Ecuador'],['Venezuela','Bolivia'],['Uruguay','Paraguay']]
def paises(f,t,a,b,y=470,n=66,dy=104,gap=46):
    i=0
    for r,row in enumerate(PAIS):
        g=[glyph(w,n) for w in row];tw=sum(x.shape[1] for x in g)+gap*(len(g)-1);x=(W-tw)/2
        for q in g:put(f,q,x+q.shape[1]/2,y+r*dy,pop(t,a+i*.5),0,1-ez(seg(t,b,b+.35)));x+=q.shape[1]+gap;i+=1
def hello(f,M,im,t):
    x,y=pt(M,im,.40,.33);bub(f,t,30.0,33.0,bubble('안녕하세요!',88,1),W*.28,560);petals(f,t,5,3,.8,40,60)
P_=lambda n:(lambda f,M,im,t:petals(f,t,n,3,.8,40,60))
def ask(f,M,im,t):
    x,y=pt(M,im,.34,.50);bub(f,t,47.4,48.9,bubble('한국어…?',86,-1),max(400,x+90),y-70);petals(f,t,5,5,.8,40,60)
def bag(f,M,im,t):x,y=pt(M,im,.58,.80);glow(f,x,y,300+16*math.sin(t*3),(120,215,255),.35)
shots=[S(0,'E4a',(.5,.5,1.0),(.45,.55,1.12),0),S(3.6,[(3.6,'E4b_2'),(6.0,'E4c',.35)],(.5,.5,1.0),(.5,.54,1.12),.5,seat),
S(8.6,'B4a2',(.46,.5,1.0),(.54,.5,1.06),.45),S(10.1,'E4d',(.5,.5,1.10),(.52,.46,1.0),.45),
S(12.1,'E4e',(.5,.5,1.0),(.5,.53,1.08),.3),S(15.1,'E4f',(.5,.5,1.0),(.5,.53,1.08),.3),S(18.1,'E4g',(.5,.5,1.0),(.5,.53,1.08),.3),
S(T3,'P_three',(.5,.5,1.0),(.5,.5,1.0),.05,three),S(29.4,[(29.4,'B7a'),(31.2,'B7b',.25)],(.5,.5,1.0),(.5,.53,1.07),.45,hello),
S(33.6,'B6a',(.5,.54,1.0),(.5,.60,1.30),.6,P_(4)),S(38.1,'B6b',(.5,.40,1.18),(.5,.5,1.0),.3,P_(6)),S(42.1,'B6c',(.5,.5,1.0),(.5,.58,1.08),.5,P_(5)),
S(45.8,[(45.8,'C2a'),(47.0,'C2b',.25)],(.40,.54,1.16),(.36,.56,1.26),.5,ask),S(49.2,'E5a',(.5,.5,1.0),(.5,.56,1.10),.35,bag)]
caps=[C(.8,5.4,[('En este avión hay',83),('muchos asientos vacíos.',83)],dark=True),title(2.2,5.4),C(6.1,8.4,[('Hoy vamos a buscar',83),('a los amigos.',90,'h')],dark=True),
C(12.4,14.8,[('Desde México,',93)]),C(15.4,17.8,[('desde Colombia,',93)]),C(18.4,20.7,[('desde Argentina…',93)]),C(21.8,26.2,[('…y también desde',83)]),C(26.7,29.1,[('Los asientos',83),('se van llenando.',90,'h')]),
C(38.2,41.7,[('¡Miren!',88),('¡Es Hangulandia!',98,'h')]),C(42.5,45.4,[('¡Bienvenidos!',100,'h')]),C(46.0,48.8,[('¿Y cómo se aprende',83),('coreano?',93,'h')]),C(49.4,51.2,[('Eso… en la próxima.',86)]),endcap(52.0)]
if __name__=='__main__':film('E4',shots,caps,51.3)
