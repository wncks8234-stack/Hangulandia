from ep import *
G=[pmul(Image.open(f'art/_glass{i}.png')) for i in range(11)]
pet=lambda n=5:(lambda f,M,im,t:petals(f,t,n,7,.8,40,70))
def say(f,M,im,t):
    x,y=pt(M,im,.36,.42);bub(f,t,12.6,15.4,bubble('주스 주세요.',84,-1),max(400,x+110),y-40)
def happy(f,M,im,t):
    x,y=pt(M,im,.66,.52)
    for i,(dx,dy) in enumerate(((-250,-150),(235,-190),(-170,-300),(300,-40))):
        u=((t-16+i*.55)%2.2)/2.2;k=.8*math.sin(math.pi*u)
        if k>.05:put(f,heart(),x+dx,y+dy-60*u,k,12*math.sin(i*2+t),min(1,k*2))
def heart():
    if 'h' not in SPC:
        im=Image.new('RGBA',(260,240),(0,0,0,0));d=ImageDraw.Draw(im);P=[(130+6.6*16*math.sin(q)**3,108-6.6*(13*math.cos(q)-5*math.cos(2*q)-2*math.cos(3*q)-math.cos(4*q))) for q in np.linspace(0,2*math.pi,120)];d.polygon(P,fill=(242,130,130,255));d.line(P+P[:2],fill=BR+(255,),width=12,joint='curve');SPC['h']=pmul(im.resize((116,107),Image.LANCZOS))
    return SPC['h']
def ell(f,x,y,rx,ry,a=.25):
    o=f.copy();cv2.ellipse(o,(int(x),int(y)),(int(rx),int(ry)),0,0,360,(58,105,160),-1,cv2.LINE_AA);cv2.addWeighted(o,a,f,1-a,0,f)
def table(f,y=1330):  # 앞쪽 나무 탁자
    cv2.rectangle(f,(0,y),(W,H),(140,198,250),-1);cv2.rectangle(f,(0,y),(W,y+9),(62,104,160),-1)
    for i,yy in enumerate((90,190,310,440)):cv2.line(f,(80+i*130,y+yy),(560+i*120,y+yy),(120,180,238),5,cv2.LINE_AA)
def jl(f,M,im,t):  # 글자가 잔에 떨어져 주스가 됨
    table(f);cx,cy=W/2,1090;L_=(('ㅈ',-330,-330,(226,120,52)),('ㅜ',-115,-420,(70,140,110)),('ㅅ',115,-420,(214,92,66)),('ㅡ',330,-330,(196,140,40)))
    n=sum(ez(seg(t,21.0+i*.75,21.6+i*.75)) for i in range(4))*2.5;ell(f,cx+18,1478,215,34);a=int(n);al=n-a;g=G[a];put(f,g,cx,cy+18,1.0)
    if al>0 and a<10:put(f,G[a+1],cx,cy+18,1,0,al)
    for i,(ch,sx,sy,col) in enumerate(L_):
        u=seg(t,20.3+i*.75,21.15+i*.75);v=ez(u);put(f,glyph(ch,180,col),lerp(cx+sx,cx,v),lerp(cy+sy,cy-60+190*(1-i*.16),v)-90*math.sin(math.pi*v)+10*math.sin(t*2.2+i)*(1-v),pop(t,18.0+i*.4,d=.7)*lerp(1,.42,v),8*math.sin(t*1.7+i)*(1-v),1-seg(u,.86,1))
    if t>24.2:glow(f,cx,cy+60,420,(90,190,255),.34*seg(t,24.2,25));put(f,glyph('주스',230,(214,92,40)),cx,cy-440,pop(t,24.3,d=.7)*(1+.012*math.sin(t*2.5)))
def cw(f,M,im,t):  # 낱말로 쿠키
    table(f);cx,cy=W/2,1290;p=spr('cf-pr-ck',640);b=29.6
    for i,(w_,sx,sy,col) in enumerate((('당근',-300,-300,(226,120,52)),('우유',0,-430,(70,130,170)),('설탕',300,-300,(190,110,150)))):
        u=seg(t,28.6+i*.25,29.5+i*.25);v=ez(u);put(f,glyph(w_,128,col),lerp(cx+sx,cx,v),lerp(cy+sy,cy-40,v)-60*math.sin(math.pi*v)+9*math.sin(t*2+i)*(1-v),pop(t,26.6+i*.55,d=.7)*lerp(1,.4,v),5*math.sin(t*1.6+i)*(1-v),1-seg(u,.86,1))
    if t>b:
        glow(f,cx,cy,520,(120,215,255),.6*(1-seg(t,b,b+1.6))+.12);k=pop(t,b+.1,d=.7)
        ell(f,cx,cy+165,330*min(k,1),40);put(f,p,cx,cy,k*1.12)
        for i in range(3):
            u=((t-b)*.35+i/3)%1;X=cx-130+i*130+22*math.sin(u*6+i);o=f.copy();cv2.line(o,(int(X),int(cy-190-150*u)),(int(X+20*math.sin(u*7)),int(cy-250-150*u)),(255,255,255),13,cv2.LINE_AA);a=.5*math.sin(math.pi*u)*seg(t,b+.6,b+1.2);cv2.addWeighted(o,a,f,1-a,0,f)
def yum(f,M,im,t):
    bub(f,t,38.7,41.8,bubble('맛있어요!',92,-1),W*.60,600);happy2(f,t)
def happy2(f,t):
    for i,(X,Y) in enumerate(((170,900),(930,860),(330,760),(760,770))):
        u=((t-38+i*.6)%2.4)/2.4;k=math.sin(math.pi*u)*seg(t,38.4,39)
        if k>.05:put(f,heart(),X,Y-70*u,k,12*math.sin(i*2+t),min(1,k*2))
def fly(f,M,im,t):  # 멀리 떠나는 비행기
    u=seg(t,46,52.2);x,y=lerp(-170,W*.84,u),lerp(585,500,u);k=lerp(.34,.24,u)
    for i in range(26):
        X=x-60*k-i*22;Y=y+i*22*.186+26*k;o=.42*(1-i/26);cv2.circle(f,(int(X),int(Y)),max(2,int(9*k*2*(1-i/40))),tuple(int(q+(255-q)*o) for q in f[min(H-1,max(0,int(Y))),min(W-1,max(0,int(X)))]),-1,cv2.LINE_AA)
    put(f,spr('_plane'),x,y,k,9)
    petals(f,t,4,3,.8,40,70)
shots=[S(0,[(0,'E3a'),(3.4,'E3b',.25)],(.5,.55,1.12),(.5,.5,1.0),0,pet(),ez),S(6.8,'P_door',(.5,.5,1.0),(.52,.54,1.09),.45),
S(10.8,'E3d',(.5,.5,1.0),(.52,.5,1.05),.45,say),S(15.8,'E3d',(.80,.62,1.52),(.80,.62,1.62),.35,happy),
S(17.6,'P_kit',(.5,.5,1.0),(.5,.5,1.06),.45,jl),S(26,'P_kit',(.5,.5,1.10),(.5,.5,1.16),.45,cw),
S(33.6,'P_table',(.5,.5,1.0),(.56,.60,1.10),.45),S(36.6,[(36.6,'P_guestA'),(38.4,'P_guestB',.25)],(.5,.5,1.0),(.5,.56,1.07),.4,yum),
S(42.2,[(42.2,'A6h'),(43.8,'A6h2',.12)],(.5,.5,1.0),(.5,.54,1.08),.45,pet(4)),S(46,'A6f',(.5,.5,1.0),(.5,.46,1.06),.5,fly)]
caps=[C(.6,5.8,[('Hoy es un día',83),('muy especial.',93,'h')]),title(3.5,6.2),C(7.4,10.4,[('El primer cliente',83)]),C(11.1,15.4,[('dijo una sola frase:',83),('“Un jugo, por favor.”',74,'h')]),
C(18.3,25.6,[('Con letras,',83),('se hace un jugo.',90,'h')]),C(26.6,33.2,[('Con palabras,',83),('se hornean galletas.',90,'h')]),
C(38.9,41.9,[('¡Qué rico!',104,'h')]),C(42.7,45.6,[('La noticia',83),('corrió rápido.',90,'h')]),C(46.6,51.2,[('Quiero invitar también a',76),('los amigos que están lejos.',76,'h')]),endcap(52.0)]
if __name__=='__main__':film('E3',shots,caps,51.3,first_dark=False)
