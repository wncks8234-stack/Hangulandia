# 12/28 사장님 "가구 각도 안 맞는 것 점검". 이미 넣은 그림의 바닥 선을 방 각도(20.1도)로 맞춤.
# 표의 (앞면 아래로, 옆면 위로) 각도는 그림에서 잰 값. 세로선은 그대로. 한 번만 돌리는 도구(두 번 돌리면 틀어짐).
# python3 art/cafe/angle_fix.py  →  그다음 anchors.py
import os,math,numpy as np,cv2
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));M=R+'/assets/media/cf-';O=R+'/art/cafe/orig/cf-'
T=23.555/64.2;t=lambda d:math.tan(math.radians(d))
def warp(a,m):
    # m: 2x2 (앞방향). 미리 곱한 알파로 옮겨 테두리 번짐 없음
    p=np.asarray(a.convert('RGBA')).astype(np.float32);p[...,:3]*=p[...,3:]/255
    h,w=p.shape[:2];C=np.array([[0,w,0,w],[0,0,h,h]],float);Q=m@C;off=-Q.min(1)+2;W,H=[int(math.ceil(v)) for v in (Q.max(1)-Q.min(1)+4)]
    q=cv2.warpAffine(p,np.hstack([m,off[:,None]]),(W,H),flags=cv2.INTER_CUBIC)
    return unpre(q)
def unpre(q):
    q=np.clip(q,0,255);al=np.maximum(q[...,3:],1e-3);q[...,:3]=np.clip(q[...,:3]*255/al,0,255)
    o=Image.fromarray(q.round().astype(np.uint8),'RGBA');return o.crop(o.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox())
def iso(a,d,u,e=.65,tg=T):
    su,sv=t(d),t(u);k=(su+sv)/(2*tg);c=k**(e-1);return warp(a,np.array([[k**e,0],[c*(sv-su)/2,c]]))
def side(a,xc,u,y0=None,y1=None):
    # 앞면은 맞고 오른쪽 옆면만 가파른 기계: 앞 모서리(xc) 오른쪽을 조금씩 내림. y0~y1 사이는 서서히(위의 물건은 그대로)
    p=np.asarray(a.convert('RGBA')).astype(np.float32);p[...,:3]*=p[...,3:]/255;h,w=p.shape[:2];p=np.pad(p,((0,12),(0,0),(0,0)));h+=12
    X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32));s=np.maximum(0,X-xc*w)*(t(u)-T)
    if y0 is not None:s=s*np.clip((Y-y0*h)/((y1-y0)*h),0,1)
    return unpre(cv2.remap(p,X,(Y-s).astype(np.float32),cv2.INTER_CUBIC))
CH={'':(34,17.2),'-berry':(34,17.2),'-bunsik':(34,17),'-beach':(34.4,17.6),'-hanok':(34,17.4),'-winter':(34,17.2),'-gingham':(34,17.3),'-mint':(34,17.6),'-blossom':(33.6,17.3),'-cloud':(34,18.9),
 '-candy':(28,16.5),'-space':(26,18.2),'-sea':(21,14),'-forest':(27.7,17),'-castle':(27,16.5),'-library':(27.8,17.6),'-circus':(30,15),'-mexico':(28,15),'-arcade':(29.6,15)}
# 기본형 의자(34도)는 20도까지 다 펴면 벤치처럼 늘어나서 22도까지만, 너비는 조금만
JOB={f'k2-chair{k}':(lambda a,v=v:iso(a,*v,.35,t(22)) if v[0]>33 else iso(a,*v,.5)) for k,v in CH.items()}
JOB.update({f'k2-cash-{c}':(lambda a:iso(a,25.5,18.2,.4)) for c in('carrot','gold','mint','pink','wood')})
for s in('','b','c'):
    JOB.update({f'k2-drink{i}{s}':(lambda a,x=x:side(a,x,28,.62,.8)) for i,x in((1,.72),(2,.7),(3,.72))})
    JOB.update({f'k2-oven{i}{s}':(lambda a:side(a,.7,25)) for i in(1,2,3)})
JOB.update({'cp-register':lambda a:iso(a,27,13.3),'tp-napkin':lambda a:iso(a,29.4,17.4),'cp-book':lambda a:iso(a,20,12.5),
 'tp-lz-prop10':lambda a:iso(a,22.8,13.5),
 'k2-rug-lz-rug13':lambda a:iso(a,46,24.5,.5,T/.6), # 러그는 앱이 세로 60%로 눌러 놓음
 'k2-rug-lz-rug12':lambda a:warp(a,np.array([[.8,-.8],[.8*T/.6,.8*T/.6]]))})
if __name__=='__main__':
    for n,f in JOB.items():
        for D in(M,O):
            p=D+n+'.webp'
            if os.path.exists(p):b=f(Image.open(p));b.save(p,quality=92,method=6)
    print(len(JOB),'장')
