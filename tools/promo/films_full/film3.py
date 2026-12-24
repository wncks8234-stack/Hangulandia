from ep import *
pet=lambda n=5:(lambda f,M,im,t:petals(f,t,n,7,.8,40,70))
def say(f,M,im,t):
    x,y=pt(M,im,.36,.42);put(f,bubble('주스 주세요.',84,-1),max(400,x+110),y-40,pop(t,12.2,14.75))
def jl(f,M,im,t):
    x,y=pt(M,im,.5,.50)
    for i,(ch,sx,sy,col) in enumerate((('ㅈ',-330,-250,(226,120,52)),('ㅜ',-110,-360,(70,140,110)),('ㅅ',110,-360,(214,92,66)),('ㅡ',330,-250,(196,140,40)))):
        a=18.6+i*.28;u=ez(seg(t,20.0+i*.12,21.0+i*.12));put(f,glyph(ch,170,col),lerp(x+sx,x,u),lerp(y+sy*.55-40,y+60,u)+10*math.sin(t*2.2+i),pop(t,a)*lerp(1,.35,u),8*math.sin(t*1.7+i),1-seg(u,.75,1))
def jw(f,M,im,t):
    x,y=pt(M,im,.5,.66);glow(f,x,y,300,(90,190,255),.26);x,y=pt(M,im,.5,.40);put(f,glyph('주스',210,(214,92,40)),x,y,pop(t,22.0,24.7)*(1+.015*math.sin(t*2.5)))
def cw(f,M,im,t):
    x,y=pt(M,im,.5,.42)
    for i,(w_,sx,col) in enumerate((('당근',-300,(226,120,52)),('우유',0,(70,130,170)),('설탕',300,(190,110,150)))):
        u=ez(seg(t,27.3+i*.15,28.4+i*.15));put(f,glyph(w_,120,col),lerp(x+sx,x+sx*.4,u),lerp(y-30,y+300,u)+8*math.sin(t*2+i),pop(t,25.7+i*.3)*lerp(1,.45,u),5*math.sin(t*1.6+i),1-seg(u,.75,1))
def oven(f,M,im,t):x,y=pt(M,im,.5,.6);glow(f,x,y,420+20*math.sin(t*3),(90,180,255),.25)
def yum(f,M,im,t):
    x,y=pt(M,im,.60,.36);put(f,bubble('맛있어요!',92,-1),x+30,y-20,pop(t,39.5,41.7))
shots=[S(0,[(0,'E3a'),(3.0,'E3b',.25)],(.5,.55,1.12),(.5,.5,1.0),0,pet(),ez),S(6.4,'E3c',(.5,.5,1.0),(.52,.52,1.10),.5),
S(10,'E3d',(.5,.5,1.0),(.5,.5,1.04),.45,say),S(15,'E3e',(.5,.5,1.04),(.5,.52,1.10),.25),
S(18.2,'E3f',(.5,.5,1.0),(.5,.5,1.03),.45,jl),S(21.7,'E3g',(.5,.5,1.03),(.5,.53,1.10),.27,jw),
S(25,'E3h',(.5,.5,1.0),(.5,.52,1.06),.45,cw),S(28.6,'E3i',(.5,.5,1.06),(.5,.52,1.0),.4,oven),S(31.2,'E3j',(.5,.5,1.0),(.5,.54,1.08),.35),
S(34.2,[(34.2,'E3k'),(38.9,'E3l',.25)],(.5,.5,1.0),(.5,.54,1.12),.45,yum),
S(42,'E3m',(.44,.5,1.06),(.56,.5,1.06),.4,pet(3)),S(44.2,[(44.2,'A6h'),(45.0,'A6h2',.12)],(.5,.5,1.0),(.5,.52,1.08),.45,pet(4)),
S(46.4,[(46.4,'E3n'),(48.3,'E3o',.5)],(.5,.5,1.0),(.5,.48,1.06),.6,pet(3))]
caps=[C(.6,5.8,[('Hoy es un día',83),('muy especial.',93,'h')]),title(3.5,6.0),C(7.0,9.7,[('El primer cliente',83)]),C(10.3,14.7,[('dijo una sola frase:',83),('“Un jugo, por favor.”',74,'h')]),
C(18.6,24.6,[('Con letras,',83),('se hace un jugo.',90,'h')]),C(25.5,33.6,[('Con palabras,',83),('se hornean galletas.',90,'h')]),
C(39.9,41.7,[('¡Qué rico!',104,'h')]),C(42.4,45.9,[('La noticia',83),('corrió rápido.',90,'h')]),C(46.9,50.8,[('Quiero invitar también a',76),('los amigos que están lejos.',76,'h')]),endcap(51.7)]
if __name__=='__main__':film('E3',shots,caps,50.9,first_dark=False)
