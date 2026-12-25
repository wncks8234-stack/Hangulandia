from ep import *
def win(f,M,im,t):
    x,y=pt(M,im,.655,.55);glow(f,x,y,150+14*math.sin(t*2.3),(110,200,255),.55*seg(t,.3,1.6))
def win2(f,M,im,t):
    x,y=pt(M,im,.5,.53);glow(f,x,y,520+30*math.sin(t*2),(90,190,255),.22)
def leaf(f,M,im,t):petals(f,t,4,3,.7,35,60)
def door(f,M,im,t):
    x,y=pt(M,im,.5,.55);glow(f,x,y,520,(150,240,240),.30*seg(t,18.2,20.6))
def room(f,M,im,t):
    x,y=pt(M,im,.5,.84);glow(f,x,y,430+24*math.sin(t*1.8),(255,240,150),.30);motes(f,t,20,5,(120,460,960,1560),(255,245,190),.6,30,(3,8))
def shade(f,M,im,u,v,w):
    x,y=pt(M,im,u,v);x1,_=pt(M,im,u+w/2,v);r=int(x1-x);o=f.copy();cv2.ellipse(o,(int(x),int(y)),(r,int(r*.2)),0,0,360,(70,45,20),-1,cv2.LINE_AA);cv2.addWeighted(o,.4,f,.6,0,f)
MU,MV,MW=.565,.600,.44   # 기계 자리(그림 좌표)
def tos(f,M,im,t,u=.235,v=.79,w=.25):
    shade(f,M,im,u,v+.155,w*.8);pin(f,M,im,spr('vil-tos-lab',630),u,v+.004*math.sin(t*2.1),w)
def wide(f,M,im,t):
    room(f,M,im,t);pin(f,M,im,spr('cf-lab-mj-body',960),MU,MV,MW);x,y=pt(M,im,MU,MV-.02);glow(f,x,y,300,(210,250,255),.28+.05*math.sin(t*2.6))
    pin(f,M,im,spr('cf-lab-silo',480),.80,.40+.004*math.sin(t*1.7),.17);tos(f,M,im,t)
def silo(f,M,im,t):
    room(f,M,im,t);v=.55;pin(f,M,im,spr('cf-lab-silo',720),.5,v,.60);x,y=pt(M,im,.5,v);glow(f,x,y,420,(180,225,255),.16+.05*math.sin(t*2.4));sparkle(f,t,x,y)
def sparkle(f,t,x,y,n=7,R=(300,400),c=(200,245,255)):
    for i in range(n):
        a=i*2.4;r=R[0]+(R[1]-R[0])*((i*.37)%1);b=max(0,math.sin(t*2.2+i*1.9));X,Y=int(x+math.cos(a)*r),int(y+math.sin(a)*r*.9);s=int(20*b)
        if s>3:
            for q in((s,0),(0,s)):cv2.line(f,(X-q[0],Y-q[1]),(X+q[0],Y+q[1]),c,5,cv2.LINE_AA)
BX,BY=.5,.505;BW=.66   # 가까이 본 유리공
def mach(f,M,im,t):pin(f,M,im,spr('cf-lab-mj-body',960),.5,.655,BW)
def letters(f,M,im,t):
    room(f,M,im,t);mach(f,M,im,t);x,y=pt(M,im,.5,.54);a=34.8;b=38.6
    if t<a+.2:
        for ch,t0,sx,col in(('ㅈ',30.9,-1,(214,92,40)),('ㅜ',31.8,1,(36,128,112))):
            u=ez(seg(t,33.2,a-.15));X=lerp(x+sx*118,x,u);Y=y+(-52 if ch=='ㅈ' else 58)*u+12*math.sin(t*2+sx);put(f,glyph(ch,190,col),X,Y,pop(t,t0,d=.7),sx*7*(1-u)*math.sin(t*1.6),1-seg(t,a,a+.2))
    if t>a:
        u=ez(seg(t,b,b+.7));glow(f,x,y,360,(200,245,255),.55*(1-seg(t,a,a+1.3))+.14);put(f,glyph('주',270,(214,92,40)),x-lerp(0,84,u),y,pop(t,a,d=.7)*lerp(1,.70,u)*(1+.015*math.sin(t*2.4)))
        if t>b+.5:put(f,glyph('스',270,(214,92,40)),x+86,y,pop(t,b+.5,d=.6)*.70*(1+.015*math.sin(t*2.4)))
def strm():
    if 'st' not in SPC:q=spr('cf-lab-mj-stream',960).copy();q[:int(q.shape[0]*.742)]=0;SPC['st']=q
    return SPC['st']
def pour(f,M,im,t):
    room(f,M,im,t);mach(f,M,im,t);x,y=pt(M,im,.5,.54);[put(f,glyph(c,270,(214,92,40)),x+d,y,.70*(1+.015*math.sin(t*2.4))) for c,d in(('주',-84),('스',86))];u=seg(t,41.9,42.5)
    if u>0:pin(f,M,im,strm(),.5,.655,BW,al=u);X,Y=pt(M,im,.5,.81);glow(f,X,Y,210+12*math.sin(t*3),(90,190,255),.34*u)
def eureka(f,M,im,t):
    room(f,M,im,t);x,y=pt(M,im,.5,.60);glow(f,x,y,620,(170,225,255),.30);shade(f,M,im,.5,.90,.42);pin(f,M,im,spr('vil-tos-lab',900),.5,.665+.005*math.sin(t*2.4),.52,k=.94+.06*min(pop(t,45.2,d=.6),1.06));sparkle(f,t,x,y-60,9,(400,470))
def cup(f,M,im,t):x,y=pt(M,im,.5,.72);glow(f,x,y,330+16*math.sin(t*2),(110,205,255),.26)
shots=[S(0,'E2a',(.5,.5,1.0),(.52,.55,1.13),0,win),S(3.6,'E2b',(.5,.52,1.0),(.5,.54,1.08),.6,win2),
S(7,[(7,'E2c'),(9.4,'E2d',.2)],(.5,.5,1.0),(.5,.5,1.06),.6,leaf),S(12.2,'E2e',(.5,.52,1.06),(.5,.52,1.0),.45,leaf),
S(15.2,'E2f',(.5,.5,1.0),(.52,.47,1.10),.6),S(18.8,'E2g',(.5,.5,1.0),(.5,.53,1.08),.5,door),
S(22,'L_holo',(.5,.62,1.09),(.5,.5,1.0),.6,wide,ez),S(27.2,'L_holo',(.5,.5,1.05),(.5,.5,1.12),.5,silo),
S(30.2,'L_holo',(.5,.5,1.0),(.5,.5,1.05),.5,letters),S(41.2,'L_holo',(.5,.5,1.05),(.5,.56,1.08),0,pour),S(45,'L_holo',(.5,.5,1.0),(.5,.54,1.08),.4,eureka),
S(48.2,'P_one',(.5,.5,1.0),(.5,.54,1.07),.5,cup)]
caps=[C(.8,5.6,[('Esa ventana solo',83),('se enciende de noche.',83)],dark=True),title(2.2,5.6),C(7.6,11.9,[('De día,',83),('cosecha zanahorias.',90,'h')]),
C(15.6,18.4,[('Al atardecer,',83),('las lleva al laboratorio.',83)]),C(23.0,26.8,[('Aquí se investigan',83),('recetas.',93,'h')],dark=True),
C(27.6,29.9,[('Tres zanahorias',90,'h'),('y dos letras.',83)],dark=True),C(30.7,34.2,[('Cuando dos letras',83),('se unen,',83)],dark=True),C(35.0,38.2,[('nace un sonido.',93,'h')],dark=True),
C(38.9,41.1,[('Y luego,',83),('una palabra.',93,'h')],dark=True),C(41.8,44.6,[('Jugo.',110,'h')],dark=True),C(45.4,47.8,[('¡Eureka!',120,'h')],dark=True),C(48.9,51.2,[('Ahora solo falta',83),('quien lo pruebe.',90,'h')]),endcap(52.0)]
if __name__=='__main__':film('E2',shots,caps,51.3)
