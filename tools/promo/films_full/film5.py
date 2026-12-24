from ep import *
U='/home/claude/work/detail/up2/'
def shot(p):return cv2.imread(U+p)
APP=[shot(k) for k in('app-home-es.jpg','app-town-es.jpg','app-word-es.jpg')];BK=[shot(k) for k in('cover-LH.jpg','lh-p4.jpg','lh-p5.jpg')]
# 빈 화면 · 빈 책의 네 귀퉁이(그림 좌표 0~1). 그림을 받은 뒤 rect()로 찾음
_q={}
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
        a=L('E5c');b=L('E5d','E5c');s=mixf(a,b,ez(seg(t,11.0,11.2)));s=s[430:430+620];s=cv2.convertScaleAbs(s);f=quad(f,fitw(s,P,.3),P,seg(t,9.2,9.7),10)
        x0,y1=P[3];x1=P[2][0];y=int(y1-34);cv2.line(f,(int(x0+40),y),(int(x1-40),y),(225,225,225),7,cv2.LINE_AA);cv2.line(f,(int(x0+40),y),(int(x0+40+(x1-x0-80)*seg(t,9,14)*.5),y),(107,211,244)[::1],7,cv2.LINE_AA)
    return f
def book(f,M,im,t):
    P=corners(M,im,'E5g')
    if P:
        c=mixf(cv2.resize(BK[0],(700,990)),cv2.resize(BK[1],(700,990)),ez(seg(t,17.0,17.3)));f=quad(f,fitw(c,P),P,seg(t,15.2,15.7),6)
    return f
def phone(f,M,im,t):
    P=corners(M,im,'E5i',.002)
    if P:
        w,h=540,1169;st=np.vstack([cv2.resize(a,(w,h)) for a in APP]) if False else np.hstack([cv2.resize(a,(w,h)) for a in APP]);k=ez(seg(t,22.9,23.4))+ez(seg(t,24.9,25.4));x=int(k*w);f=quad(f,fitw(st[:,x:x+w],P),P,seg(t,21.2,21.7),26)
    return f
def gl(f,M,im,t):x,y=pt(M,im,.5,.66);glow(f,x,y,330+20*math.sin(t*2.4),(120,215,255),.28)
def stage(f,M,im,t):petals(f,t,6,4,.9*seg(t,35.2,36),50,70)
shots=[S(0,[(0,'E5a'),(3.0,'E5b',.3)],(.5,.5,1.0),(.5,.54,1.10),0,gl),S(6,[(6,'E5c'),(7.6,'E5d',.2)],(.5,.5,1.0),(.5,.53,1.07),.5),
S(9.2,'E5e',(.5,.5,1.0),(.5,.5,1.05),.5,lap),S(13,'E5f',(.5,.5,1.05),(.5,.52,1.0),.45),S(15.2,'E5g',(.5,.5,1.0),(.5,.5,1.05),.45,book),S(18.8,'E5h',(.5,.5,1.0),(.5,.53,1.07),.45),
S(21.2,'E5i',(.5,.5,1.0),(.5,.5,1.04),.45,phone),S(27,[(27,'E5j'),(31,'E5k',.4),(35,'E5l',.35)],(.5,.5,1.0),(.5,.53,1.09),.5,stage),
S(39,[(39,'E5m'),(42,'E5n',.3)],(.5,.5,1.0),(.5,.53,1.08),.5,lambda f,M,im,t:petals(f,t,4,8,.8*seg(t,42,43),40,60)),S(45,'E5o',(.5,.5,1.0),(.5,.52,1.07),.3),S(47.8,'E5p',(.5,.5,1.0),(.5,.55,1.12),.4)]
caps=[C(.6,5.4,[('Tosuni sacó',83),('tres cosas.',93,'h')]),title(2.0,5.4),C(6.3,8.9,[('Hola, soy Yoolmi.',90),('Yo te enseño.',83,'h')]),C(9.7,14.6,[('Aprende',83),('con las lecciones.',90,'h')]),
C(15.7,20.7,[('Repasa',83),('con el material.',90,'h')]),C(21.8,26.6,[('Practica',83),('en la app.',90,'h')]),
C(27.5,30.7,[('Semilla · 4 lecciones',83,'h'),('Aprendes a leer hangul.',74)]),C(31.5,34.7,[('Brote · 8 lecciones',83,'h'),('Conversación cotidiana.',74)]),C(35.5,38.7,[('Pétalo · 8 lecciones',83,'h'),('Gramática y escritura.',74)]),
C(39.5,44.7,[('Lecciones, material y app:',74),('todo en un paquete.',90,'h')]),C(45.6,50.7,[('¡Espera!',100,'h'),('Queda una carta.',83)]),endcap(51.7)]
if __name__=='__main__':film('E5',shots,caps,50.9,first_dark=False)
