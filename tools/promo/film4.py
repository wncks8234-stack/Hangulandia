from ep import *
def seat(f,M,im,t):motes(f,t,10,6,(100,500,980,1500),(170,220,255),.4,16,(3,7))
def three(f,M,im,t):  # 세 칸이 차례로 들어옴
    g=cam(L('E4g'),23.0,19.15,23.0,(.5,.5,1.0),(.5,.53,1.08),lin)[0].copy();o=ez(seg(t,22.6,24.2));g=bright(g,o,(238,250,255));k=H/1536
    for i in range(3):
        u=ez(seg(t,22.6+i*.55,23.4+i*.55));dy=int((1-u)*H*(1 if i%2 else -1));x0=int(i*W/3)+7;x1=int((i+1)*W/3)-7;src=im[:,8+i*339:8+i*339+330];z=1.0+.05*seg(t,22.5,28);w=x1-x0;h=int(H/z);cw=int(w*h/H*1536/H);hh=int(1536/z);sx=(330-min(330,int(cw)))//2;p=cv2.resize(src[(1536-hh)//2:(1536-hh)//2+hh,sx:330-sx],(w,H),interpolation=cv2.INTER_CUBIC)
        a,b=max(0,dy),min(H,H+dy)
        if b>a:g[a:b,x0:x1]=p[a-dy:b-dy]
    f[:]=g
def hello(f,M,im,t):
    x,y=pt(M,im,.40,.33);bub(f,t,28.4,31.7,bubble('안녕하세요!',88,1),W*.28,560);petals(f,t,5,3,.8,40,60)
P_=lambda n:(lambda f,M,im,t:petals(f,t,n,3,.8,40,60))
def ask(f,M,im,t):
    x,y=pt(M,im,.34,.50);bub(f,t,46.7,49.2,bubble('한국어…?',86,-1),max(400,x+90),y-70);petals(f,t,5,5,.8,40,60)
def bag(f,M,im,t):x,y=pt(M,im,.58,.80);glow(f,x,y,300+16*math.sin(t*3),(120,215,255),.35)
shots=[S(0,'E4a',(.5,.5,1.0),(.45,.55,1.12),0),S(3.6,[(3.6,'E4b_2'),(6.4,'E4c',.35)],(.5,.5,1.0),(.5,.54,1.12),.5,seat),
S(9.4,'B4a2',(.46,.5,1.0),(.54,.5,1.06),.45),S(11.0,'E4d',(.5,.5,1.10),(.52,.46,1.0),.45),
S(13.4,'E4e',(.5,.5,1.0),(.5,.53,1.08),.45),S(16.5,'E4f',(.5,.5,1.0),(.5,.53,1.08),.45),S(19.6,'E4g',(.5,.5,1.0),(.5,.53,1.08),.45),
S(22.6,'P_three',(.5,.5,1.0),(.5,.5,1.0),.05,three),S(27.6,[(27.6,'B7a'),(29.8,'B7b',.25)],(.5,.5,1.0),(.5,.53,1.07),.45,hello),
S(32.2,'B6a',(.5,.54,1.0),(.5,.60,1.30),.6,P_(4)),S(37.4,'B6b',(.5,.40,1.18),(.5,.5,1.0),.6,P_(6)),S(41.4,'B6c',(.5,.5,1.0),(.5,.58,1.08),.5,P_(5)),
S(44.8,[(44.8,'C2a'),(46.4,'C2b',.25)],(.40,.54,1.16),(.36,.56,1.26),.5,ask),S(48.9,'E5a',(.5,.5,1.0),(.5,.56,1.10),.45,bag)]
caps=[C(.8,5.8,[('En este avión hay',83),('muchos asientos vacíos.',83)],dark=True),title(2.2,5.6),C(6.6,9.2,[('Hoy vamos a buscar',83),('a los amigos.',90,'h')],dark=True),
C(13.8,16.2,[('Desde México,',93)]),C(16.9,19.3,[('desde Colombia,',93)]),C(20.0,22.3,[('desde Argentina.',93)]),C(24.0,27.2,[('Los asientos',83),('se van llenando.',90,'h')]),
C(33.0,37.0,[('¡Miren!',88),('¡Es Hangulandia!',98,'h')]),C(41.9,44.4,[('¡Bienvenidos!',100,'h')]),C(45.1,48.5,[('¿Y cómo se aprende',83),('coreano?',93,'h')]),C(49.2,51.2,[('Eso… en la próxima.',86)]),endcap(52.0)]
if __name__=='__main__':film('E4',shots,caps,51.3)
