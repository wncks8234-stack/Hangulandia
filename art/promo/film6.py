from ep import *
def g1(f,M,im,t):x,y=pt(M,im,.52,.79);glow(f,x,y,300+26*math.sin(t*2.2),(110,205,255),.30)
def para(f,M,im,t):
    x,y=pt(M,im,.5,.639);u=seg(t,8.7,9.3)
    if u>0:put(f,glyph('Para ti',86,(122,78,52),ew=0),x,y,1,0,u*(1-seg(t,10.7,10.9)))
def burst(f,M,im,t):x,y=pt(M,im,.5,.48);glow(f,x,y,900,(170,235,255),.6*ez(seg(t,12.2,13.4)));petals(f,t,9,5,.9,60,60)
P_=lambda n,a0=0:(lambda f,M,im,t:petals(f,t,n,6,.9*seg(t,a0,a0+.8),50,70))
def path(f,M,im,t):x,y=pt(M,im,.5,.74);glow(f,x,y,420+26*math.sin(t*2),(150,225,255),.34);petals(f,t,9,5,.9,60,60)
def chair(f,M,im,t):x,y=pt(M,im,.5,.82);glow(f,x,y,360+18*math.sin(t*2),(150,230,255),.22);petals(f,t,6,8,.9,50,60)
def gate(f,M,im,t):
    x,y=pt(M,im,.5,.58);glow(f,x,y,300+500*ez(seg(t,34.2,36.4)),(170,235,255),.30+.45*seg(t,34.2,35.2)*(1-ez(seg(t,35.5,37.4))));petals(f,t,9,9,.9*seg(t,35.6,36.8),50,60)
R=(.5,.5,1.0)
shots=[S(0,[(0,'E6a'),(3.0,'E6b',.35)],R,(.52,.58,1.10),0,g1),S(5.6,'E6c',R,(.5,.54,1.08),.5),S(8.0,'E6d',R,(.5,.53,1.07),.45,para),
S(10.9,'U_N6a',(.5,.60,1.12),R,.6,path,ez),
S(15.2,'A6a',(.52,.54,1.0),(.52,.58,1.08),.5),S(17.1,'L10',(.52,.5,1.0),(.52,.55,1.06),.35),S(19.0,'U_E3b',R,(.5,.58,1.08),.35,P_(4)),S(20.9,'U_B6c',R,(.5,.5,1.05),.35,P_(4)),
S(23.0,[(23.0,'N6b'),(26.0,'N6c',.25)],R,(.5,.57,1.12),.6,P_(6)),S(29.0,'U_N6d',R,(.5,.52,1.07),.45,chair),
S(32.4,[(32.4,'U_N6e')]+[(34.2+i*.05,f'G{i:02d}',.01) for i in range(34)]+[(35.9,'U_N6f',.01)],R,(.5,.40,1.13),.6,gate,ref=False),S(38.6,'N6g',R,(.5,.54,1.06),.5,P_(6)),S(40.5,'N6h',R,(.44,.60,1.14),.3,P_(8)),
S(44.6,[(44.6,'N6i'),(46.6,'N6j',.25)],R,(.5,.54,1.07),.5,P_(8))]
def final(t0): return Soft(t0,60,[(120,ww('1 de enero',HI)),(24,[' ']),(66,ww('coreanayoolmi.com'))],800,.10,ew=0)
caps=[C(.9,5.2,[('Esta carta',83),('lleva un nombre.',90,'h')],dark=True),title(2.0,5.3),C(11.6,14.8,[('Tosuni te invita.',93,'h')],dark=True),
C(15.5,16.9,[('Una semilla.',93)]),C(17.4,18.8,[('Una receta.',93)],dark=True),C(19.3,20.7,[('Un café.',93)]),C(21.2,22.7,[('Muchos amigos.',93,'h')]),
C(23.6,25.8,[('Todos preparan algo.',83)]),C(26.5,28.7,[('Falta alguien.',93,'h')]),C(29.4,32.1,[('Esta silla',83),('es para ti.',95,'h')]),
C(35.2,38.2,[('El 1 de enero',90,'h'),('se abre Hangulandia.',83)],dark=True),C(40.9,44.2,[('¿Vienes?',120,'h')]),
C(45.1,49.9,[('Tu primera lección:',83),('¡gratis!',110,'h')]),final(51.2)]
if __name__=='__main__':film('E6',shots,caps,50.4)
