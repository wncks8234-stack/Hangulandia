from ep import *
U='/home/claude/promo/app/'
def shot(p):return cv2.imread(U+p)
APP=[shot(k) for k in('app-home-es.jpg','app-town-es.jpg','app-word-es.jpg')];BK=[shot(k) for k in('cover-LH.jpg','lh-p4.jpg','lh-p5.jpg')]
# 빈 화면 · 빈 책의 네 귀퉁이(그림 좌표 0~1). 그림을 받은 뒤 rect()로 찾음
_q={'E5e':(.2255,.4775,.7715,.7115)}
def rect(k,frac=.9):
    if k in _q:return _q[k]
    im=L(k)
    if k in MISS:return None
    h,w=im.shape[:2];c=im[int(h*.42):int(h*.5),int(w*.42):int(w*.58)].reshape(-1,3);m=np.median(c,0);d=np.abs(im.astype(int)-m).max(2)<13;d=cv2.morphologyEx(d.astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9)));n,l,st,_=cv2.connectedComponentsWithStats(d,connectivity=4);i=l[int(h*.46),w//2] or 1+st[1:,4].argmax();x,y,ww_,hh=st[i][:4]
    m=(l==i);r=[np.median(np.where(m[y+int(hh*f)])[0]*0+np.array([np.where(m[y+int(hh*f)])[0].min()])) for f in(.3,.5,.7)];r2=[np.where(m[y+int(hh*f)])[0].max() for f in(.3,.5,.7)];tt=[np.where(m[:,x+int(ww_*f)])[0].min() for f in(.3,.5,.7)];b=[np.where(m[:,x+int(ww_*f)])[0].max() for f in(.3,.5,.7)]
    x0,x1,y0,y1=np.median(r),np.median(r2),np.median(tt),np.median(b);print('빈 칸',k,x0,y0,x1,y1,(x1-x0)/(y1-y0));_q[k]=(x0/w,y0/h,x1/w,y1/h);return _q[k]
def corners(M,im,k,pad=0):
    r=rect(k)
    if not r:return None
    x0,y0,x1,y1=r;return [pt(M,im,x0-pad,y0-pad*.67),pt(M,im,x1+pad,y0-pad*.67),pt(M,im,x1+pad,y1+pad*.67),pt(M,im,x0-pad,y1+pad*.67)]
def fitw(im,P,top=0):  # 칸 비율에 맞춰 위쪽부터 자르기
    a=(P[1][0]-P[0][0])/(P[3][1]-P[0][1]);h,w=im.shape[:2]
    if w/h>a:c=int(h*a);x=(w-c)//2;return im[:,x:x+c]
    c=int(w/a);y=int((h-c)*top);return im[y:y+c]
def lap(f,M,im,t):
    P=corners(M,im,'E5e',.004)
    if P:
        a=L('E5c');b=L('E5d','E5c');s=mixf(a,b,ez(seg(t,11.3,11.5)));s=s[430:430+620];s=cv2.convertScaleAbs(s);f=quad(f,fitw(s,P,.3),P,seg(t,9.7,10.2),10)
        x0,y1=P[3];x1=P[2][0];y=int(y1-34);cv2.line(f,(int(x0+40),y),(int(x1-40),y),(225,225,225),7,cv2.LINE_AA);cv2.line(f,(int(x0+40),y),(int(x0+40+(x1-x0-80)*seg(t,9,14)*.5),y),(107,211,244)[::1],7,cv2.LINE_AA)
    return f
def card(f,im,cx,cy,w,al=1,rot=0,rad=8,fr=None):  # 떠 있는 종이 · 화면 (테두리만, 그림자 없음)
    h=int(w*im.shape[0]/im.shape[1]);a=math.radians(rot);c,s=math.cos(a),math.sin(a);R=lambda x,y:(cx+x*c-y*s,cy+x*s+y*c);b=fr or 7
    P=[R(-w/2-b,-h/2-b),R(w/2+b,-h/2-b),R(w/2+b,h/2+b),R(-w/2-b,h/2+b)];Q=[R(-w/2,-h/2),R(w/2,-h/2),R(w/2,h/2),R(-w/2,h/2)]
    f=quad(f,np.full((h+2*b,int(w)+2*b,3),(54,60,92),np.uint8),P,al,rad+b);return quad(f,im,Q,al,int(rad*im.shape[1]/w))
def book(f,M,im,t):  # 진짜 교재: 표지 → 속 두 쪽
    u=ez(seg(t,14.7,15.3));v=ez(seg(t,16.7,17.4));y=1010+40*(1-u)
    if v>0:
        f=card(f,BK[1],lerp(W/2,285,v),y+20,lerp(560,430,v),v,-3*v);f=card(f,BK[2],lerp(W/2,795,v),y+20,lerp(560,430,v),v,3*v)
    return card(f,BK[0],W/2,lerp(y,y-40,v),lerp(620,450,v),u,0)
def phone(f,M,im,t):  # 진짜 앱 화면
    w,h=540,1169;st=np.hstack([cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA) for a in APP]);k=ez(seg(t,21.0,21.5))+ez(seg(t,22.5,23.0));x=int(k*w);u=ez(seg(t,19.6,20.2))
    return card(f,st[:,x:x+w],W/2,1070+50*(1-u),490,u,0,46,15)
def gl(f,M,im,t):x,y=pt(M,im,.5,.66);glow(f,x,y,330+20*math.sin(t*2.4),(120,215,255),.28)
def stage(f,M,im,t):petals(f,t,6,4,.9*seg(t,35.2,36),50,70)
P_=lambda n,a=0:(lambda f,M,im,t:petals(f,t,n,8,.8*seg(t,a,a+.8),40,60))
def seed(f,M,im,t):x,y=pt(M,im,.68,.77);glow(f,x,y,260+18*math.sin(t*2.2),(120,215,255),.32)
def spro(f,M,im,t):x,y=pt(M,im,.68,.80);glow(f,x,y,240+18*math.sin(t*2.2),(150,235,215),.30)
SO,GR,PK=(196,128,40),(96,142,52),(214,92,112)
IVO=np.array((230,246,253),np.uint8)
def lv(a,b,g=None):  # 아이보리에서 나타나고 아이보리로 사라짐(두 그림이 겹치지 않게)
    def fx(f,M,im,t):
        if g:g(f,M,im,t)
        return cv2.addWeighted(f,k,np.full_like(f,IVO),1-k,0) if (k:=ez(seg(t,a,a+.45))*(1-ez(seg(t,b-.4,b-.02))))<1 else f
    return fx
def LV(t0,t1,name,n,say,L,c):  # 커리큘럼: 레벨 이름 · 강의 수 · 한 줄 약속 · 배우는 것 세 줄
    return Soft(t0,t1,[(124,ww(name,c)),(60,ww(n)),(26,[' ']),(70,ww(say,c)),(16,[' '])]+[(60,ww(x)) for x in L],270,.09,ew=0)
def env(f,M,im,t):x,y=pt(M,im,.5,.62);glow(f,x,y,420+24*math.sin(t*2.2),(160,225,255),.30)
shots=[S(0,[(0,'E5a'),(3.2,'E5b',.3)],(.5,.5,1.0),(.5,.54,1.10),0,gl),S(6.3,[(6.3,'E5c'),(8.0,'E5d',.2)],(.5,.5,1.0),(.5,.53,1.07),.45),
S(9.6,'E5e',(.5,.5,1.0),(.5,.5,1.05),.45,lap),S(12.4,'P_f',(.5,.5,1.05),(.5,.52,1.0),.45),S(14.6,'P_desk',(.5,.5,1.0),(.5,.5,1.05),.45,book),
S(19.4,'P_gar',(.5,.5,1.0),(.5,.5,1.05),.45,phone),
S(24.4,'L5a',(.5,.80,1.0),(.5,.80,1.03),.4,lv(24.75,29.4)),S(29.4,[(29.4,'L5b'),(31.9,'L5c',.25)],(.5,.80,1.0),(.5,.80,1.03),.01,lv(29.4,34.4),ref=False),S(34.4,[(34.4,'L5d'),(36.4,'L5e',.25)],(.5,.80,1.0),(.5,.80,1.03),.01,lv(34.4,39.4,P_(6,36.6)),ref=False),
S(39.4,'E5b',(.5,.60,1.18),(.5,.5,1.0),.5,gl,ez),S(44.6,'P_d4',(.60,.5,1.0),(.60,.56,1.08),.35),S(47.4,'P_env',(.5,.52,1.0),(.5,.54,1.12),.4,env)]
caps=[C(.6,5.6,[('Tosuni sacó',83),('tres cosas.',93,'h')]),title(2.0,5.6),C(6.6,9.3,[('Hola, soy Yoolmi.',90),('Yo te enseño.',83,'h')]),C(10.0,14.1,[('Aprende',83),('con las lecciones.',90,'h')]),
C(14.9,18.9,[('Repasa',83),('con el material.',90,'h')]),C(19.8,23.9,[('Practica',83),('en la app.',90,'h')]),
LV(24.8,28.95,'Semilla','4 lecciones','Aprendes a leer hangul.',['Consonantes y vocales','Batchim y pronunciación','Lectura real y saludos'],SO),
LV(29.8,33.95,'Brote','8 lecciones','Conversación cotidiana.',['Presentarte','Pedir en un café','Pasado y futuro'],GR),
LV(34.8,38.95,'Pétalo','8 lecciones','Gramática y escritura.',['Partículas y verbos','Unir oraciones','Cortesía y tiempos'],PK),
C(39.9,44.2,[('Lecciones, material y app:',74),('todo en un paquete.',90,'h')]),C(45.0,47.0,[('¡Espera!',100,'h')]),C(47.9,51.2,[('Queda una carta.',90,'h')]),endcap(52.0)]
if __name__=='__main__':film('E5',shots,caps,51.3,first_dark=False)
