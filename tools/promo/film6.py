from ep import *
def g1(f,M,im,t):x,y=pt(M,im,.52,.79);glow(f,x,y,300+26*math.sin(t*2.2),(110,205,255),.30)
def para(f,M,im,t):
    x,y=pt(M,im,.5,.655);u=seg(t,9.8,10.6)
    if u>0:put(f,glyph('Para ti',86,(122,78,52),ew=0),x,y,1,0,u*(1-seg(t,12.0,12.2)))
def burst(f,M,im,t):x,y=pt(M,im,.5,.48);glow(f,x,y,900,(170,235,255),.6*ez(seg(t,12.2,13.4)));petals(f,t,9,5,.9,60,60)
MEM=[('D4',.52),('E2o',.55),('E3l',.55),('E4i',.52)]
def rect6():
    im=L('E6f')
    return (.16,.26,.84,.80)
def mem(f,M,im,t):
    x0,y0=pt(M,im,.165,.40);x1,y1=pt(M,im,.835,.77);h=int(y1-y0);w=int(x1-x0)
    for i,(k,cy) in enumerate(MEM):
        a=13.9+i*2.55;b=a+2.55;al=ez(seg(t,a,a+.4))*(1-ez(seg(t,b,b+.4)) if i<3 else 1-ez(seg(t,b,b+.3)))
        if al<=0:continue
        s=L(k);sh,sw=s.shape[:2];z=1.0+.06*seg(t,a,b+.4);cw=int(sw*.96/z);ch=int(cw*h/w);yc=int(sh*cy);c=s[max(0,yc-ch//2):yc+ch//2,(sw-cw)//2:(sw+cw)//2];f=quad(f,cv2.resize(c,(w,h),interpolation=cv2.INTER_AREA),[(x0,y0),(x1,y0),(x1,y1),(x0,y1)],al,40)
    return f
P_=lambda n,a=0:(lambda f,M,im,t:petals(f,t,n,6,.9*seg(t,a,a+.8),50,70))
def spot(f,M,im,t):x,y=pt(M,im,.5,.70);glow(f,x,y,300+20*math.sin(t*2),(140,230,255),.25)
def gate(f,M,im,t):
    x,y=pt(M,im,.5,.60);glow(f,x,y,560,(150,230,255),.22*seg(t,37,41.8)+.15*(1-seg(t,42,43.5)));petals(f,t,8,9,.9*seg(t,40,42.5),50,60)
def last(f,M,im,t):petals(f,t,8,9,.9,50,60)
shots=[S(0,[(0,'E6a'),(3.5,'E6b',.35)],(.5,.5,1.0),(.52,.58,1.12),0,g1),S(6.2,'E6c',(.5,.5,1.0),(.5,.54,1.10),.5),
S(9.2,[(9.2,'E6d'),(12.1,'E6e',.3)],(.5,.5,1.0),(.5,.5,1.08),.6,lambda f,M,im,t:(para(f,M,im,t),burst(f,M,im,t) if t>12.1 else None)[1]),
S(13.6,'E6f',(.5,.5,1.0),(.5,.5,1.03),.6,mem),S(24.2,'E6g',(.5,.60,1.22),(.5,.5,1.0),.6,P_(8,24.2),ez),S(27.4,[(27.4,'A7a'),(28.4,'A7b',.12)],(.5,.55,1.08),(.5,.52,1.0),.5,P_(6,27)),
S(30.4,[(30.4,'E6h'),(33.0,'E6i',.3)],(.5,.5,1.0),(.5,.53,1.08),.5,spot),S(35.2,'E6j',(.5,.5,1.0),(.54,.53,1.08),.45),
S(37.8,[(37.8,'E6k'),(40.2,'E6l',.5),(42.0,'E6m',.45)],(.5,.5,1.0),(.5,.55,1.10),.6,gate),S(45.4,[(45.4,'E6n'),(47.6,'E6o',.2)],(.5,.55,1.10),(.5,.53,1.0),.4,last)]
def final(t0): return Soft(t0,60,[(120,ww('1 de enero',HI)),(24,[' ']),(66,ww('coreanayoolmi.com'))],800,.10,ew=0)
caps=[C(.9,5.9,[('Esta carta',83),('lleva un nombre.',90,'h')],dark=True),title(2.2,5.8),
C(14.2,16.3,[('Sembramos flores,',83)],y=470),C(16.8,18.9,[('creamos recetas,',83)],y=470),C(19.3,21.4,[('abrimos un café',83)],y=470),C(21.9,23.9,[('y reunimos amigos.',83)],y=470),
C(30.8,34.8,[('Ya solo falta',83),('una persona.',90,'h')]),C(35.6,37.5,[('Este lugar es tuyo.',88,'h')]),C(38.4,44.9,[('El 1 de enero',90,'h'),('se abre la puerta.',83)]),
C(45.8,49.9,[('Tu primera lección:',83),('¡gratis!',110,'h')]),final(51.2)]
if __name__=='__main__':film('E6',shots,caps,50.3)
