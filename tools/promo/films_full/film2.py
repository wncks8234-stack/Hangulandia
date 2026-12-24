from ep import *
JX,JY=.50,.60  # 유리병 가운데(그림 좌표)
def win(f,M,im,t):
    x,y=pt(M,im,.655,.55);glow(f,x,y,150+14*math.sin(t*2.3),(110,200,255),.55*seg(t,.3,1.6))
def win2(f,M,im,t):
    x,y=pt(M,im,.5,.53);glow(f,x,y,520+30*math.sin(t*2),(90,190,255),.22)
def leaf(f,M,im,t):petals(f,t,4,3,.7,35,60)
def door(f,M,im,t):
    x,y=pt(M,im,.5,.55);glow(f,x,y,520,(150,240,240),.30*seg(t,18.2,20.6))
def lab(f,M,im,t):motes(f,t,22,5,(80,500,1000,1650),(150,225,255),.55,22,(3,9))
def tube(f,M,im,t):motes(f,t,16,8,(150,600,950,1600),(120,200,255),.5,60,(3,8))
def letters(f,M,im,t):
    x,y=pt(M,im,JX,JY);a=36.3
    if t<a+.2:
        for ch,t0,sx,col in(('ㅈ',33.5,-1,(226,120,52)),('ㅜ',34.2,1,(70,140,110))):
            u=ez(seg(t,t0+.5,35.9));X=lerp(x+sx*330,x+(0),u);Y=lerp(y-430,y+(-70 if ch=='ㅈ' else 62),u)-70*math.sin(math.pi*u);put(f,glyph(ch,230,col),X,Y,pop(t,t0)*lerp(1,.86,u),sx*10*(1-u)+3*math.sin(t*2),1-seg(t,a,a+.2))
    if t>a:
        glow(f,x,y,430,(150,235,255),.5*(1-seg(t,a,a+1.4))+.12);put(f,glyph('주',330,(214,92,40)),x,y-10,pop(t,a,d=.5)*(1+.02*math.sin(t*2.4)),0)
def puff(f,M,im,t):
    if t<40.3:
        d=5*seg(t,39.2,40.3);f=cv2.warpAffine(f,np.float32([[1,0,d*math.sin(t*47)],[0,1,d*.6*math.sin(t*61)]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
    return bright(f,.9*(1-ez(seg(t,40.32,40.9)))*(t>=40.3),(240,246,250))
def juice(f,M,im,t):
    x,y=pt(M,im,.5,.68);glow(f,x,y,330+20*math.sin(t*2.2),(90,190,255),.30);motes(f,t,14,4,(200,700,900,1500),(120,210,255),.6,30,(3,8))
shots=[S(0,'E2a',(.5,.5,1.0),(.52,.55,1.13),0,win),S(3.3,'E2b',(.5,.52,1.0),(.5,.54,1.08),.6,win2),
S(6,[(6,'E2c'),(8.3,'E2d',.2)],(.5,.5,1.0),(.5,.5,1.06),.6,leaf),S(11,'E2e',(.5,.52,1.06),(.5,.52,1.0),.45,leaf),
S(14,'E2f',(.5,.5,1.0),(.52,.47,1.10),.6),S(18,'E2g',(.5,.5,1.0),(.5,.53,1.08),.5,door),
S(21,'E2h',(.5,.40,1.16),(.5,.5,1.0),.7,lab,ez),S(26.3,'E2i',(.5,.5,1.0),(.5,.53,1.07),.4),S(29.6,'E2j',(.46,.5,1.05),(.54,.5,1.05),.45,tube),
S(33,[(33,'E2k'),(36.3,'E2l',.35)],(.5,.5,1.0),(.5,.52,1.07),.45,letters),S(39,[(39,'E2m'),(40.3,'E2n',.08)],(.5,.52,1.05),(.5,.52,1.08),.3,puff,ref=True),
S(42.5,'E2o',(.5,.52,1.0),(.5,.55,1.08),.35,juice),S(47.2,[(47.2,'E2p'),(48.9,'E2q',.6)],(.5,.5,1.0),(.5,.51,1.05),.6)]
caps=[C(.8,5.3,[('Esa ventana solo',83),('se enciende de noche.',83)],dark=True),title(2.0,5.3),C(6.6,12.6,[('De día,',83),('cosecha zanahorias.',90,'h')]),
C(14.4,17.4,[('Al atardecer,',83),('las lleva al laboratorio.',83)]),C(21.9,25.9,[('Aquí se investigan',83),('recetas.',93,'h')],dark=True),
C(26.7,29.3,[('Tres zanahorias,',90)],dark=True),C(30.0,32.6,[('un experimento.',93,'h')],dark=True),C(33.4,36.1,[('Cuando dos letras',83),('se unen,',83)],dark=True),C(36.7,38.8,[('nace un sonido.',93,'h')],dark=True),
C(41.1,42.3,[('…Ups.',100)],dark=True),C(43.0,46.8,[('¡Eureka!',120,'h')],dark=True),C(47.9,50.8,[('Ahora solo falta',83),('quien lo pruebe.',90,'h')]),endcap(51.7)]
if __name__=='__main__':film('E2',shots,caps,50.9)
