from ep import *
def g1(f,M,im,t):x,y=pt(M,im,.52,.79);glow(f,x,y,300+26*math.sin(t*2.2),(110,205,255),.30)
def para(f,M,im,t):
    x,y=pt(M,im,.5,.639);u=seg(t,9.8,10.6)
    if u>0:put(f,glyph('Para ti',86,(122,78,52),ew=0),x,y,1,0,u*(1-seg(t,12.0,12.2)))
def burst(f,M,im,t):x,y=pt(M,im,.5,.48);glow(f,x,y,900,(170,235,255),.6*ez(seg(t,12.2,13.4)));petals(f,t,9,5,.9,60,60)
MEM=[('D4',.68),('E2e',.60),('E3b',.62),('B6c',.72)]
def rect6():
    im=L('E6f')
    return (.16,.26,.84,.80)
def mem(f,M,im,t):
    x0,y0=pt(M,im,.205,.42);x1,y1=pt(M,im,.795,.725);h=int(y1-y0);w=int(x1-x0)
    for i,(k,cy) in enumerate(MEM):
        a=13.9+i*2.55;b=a+2.55;al=ez(seg(t,a,a+.4))*(1-ez(seg(t,b,b+.4)) if i<3 else 1-ez(seg(t,b,b+.3)))
        if al<=0:continue
        s=L(k);sh,sw=s.shape[:2];z=1.0+.06*seg(t,a,b+.4);cw=int(sw*.96/z);ch=int(cw*h/w);yc=int(sh*cy);c=s[max(0,yc-ch//2):yc+ch//2,(sw-cw)//2:(sw+cw)//2];f=quad(f,cv2.resize(c,(w,h),interpolation=cv2.INTER_AREA),[(x0,y0),(x1,y0),(x1,y1),(x0,y1)],al,40)
    return f
P_=lambda n,a=0:(lambda f,M,im,t:petals(f,t,n,6,.9*seg(t,a,a+.8),50,70))
def spot(f,M,im,t):x,y=pt(M,im,.5,.70);glow(f,x,y,300+20*math.sin(t*2),(140,230,255),.25)
def gate(f,M,im,t):x,y=pt(M,im,.5,.55);glow(f,x,y,560,(170,235,255),.22*seg(t,41,44.5));petals(f,t,8,9,.9*seg(t,41.5,43.5),50,60)
def seatl(f,M,im,t):x,y=pt(M,im,.70,.60);glow(f,x,y,300+20*math.sin(t*2),(140,230,255),.28)
def frees(f,M,im,t):petals(f,t,6,9,.8,50,60)
shots=[S(0,[(0,'E6a'),(3.6,'E6b',.35)],(.5,.5,1.0),(.52,.58,1.12),0,g1),S(6.4,'E6c',(.5,.5,1.0),(.5,.54,1.10),.5),
S(9.2,[(9.2,'E6d'),(12.1,'E6e',.3)],(.5,.5,1.0),(.5,.5,1.08),.5,lambda f,M,im,t:(para(f,M,im,t),burst(f,M,im,t) if t>12.1 else None)[1]),
S(13.6,'P_let',(.5,.5,1.0),(.5,.5,1.03),.6,mem),S(24.2,'A6f',(.5,.60,1.22),(.5,.5,1.0),.6,P_(8,24.2),ez),S(28.2,[(28.2,'A7a'),(30.2,'A7b',.15)],(.5,.5,1.0),(.5,.40,1.08),.5,P_(6,28)),
S(33.4,'E4b',(.5,.5,1.0),(.62,.56,1.16),.5,seatl),S(37.4,[(37.4,'P_d1'),(40.4,'P_d2',.6),(42.8,'P_d3',.6)],(.5,.5,1.0),(.52,.52,1.14),.5,gate),
S(45.6,[(45.6,'E5c'),(47.8,'E5d',.2)],(.5,.5,1.0),(.5,.53,1.08),.45,frees)]
def final(t0): return Soft(t0,60,[(120,ww('1 de enero',HI)),(24,[' ']),(66,ww('coreanayoolmi.com'))],800,.10,ew=0)
caps=[C(.9,6.0,[('Esta carta',83),('lleva un nombre.',90,'h')],dark=True),title(2.2,6.0),
C(14.2,16.3,[('Sembramos flores,',83)],y=520),C(16.8,18.9,[('creamos recetas,',83)],y=520),C(19.3,21.4,[('abrimos un café',83)],y=520),C(21.9,23.9,[('y reunimos amigos.',83)],y=520),
C(28.7,32.9,[('Ya solo faltas tú.',98,'h')]),C(34.0,36.9,[('Este lugar',83),('es tuyo.',95,'h')],dark=True),C(38.0,45.1,[('El 1 de enero',90,'h'),('se abre la puerta.',83)]),
C(46.1,50.2,[('Tu primera lección:',83),('¡gratis!',110,'h')]),final(51.4)]
if __name__=='__main__':film('E6',shots,caps,50.6)
