# 1편 · 한국어 자막 크게 + 스페인어 작게 (장면은 film1.py 그대로, 자막 모양은 2편과 같음)
import film1
from film1 import *
from film2 import two as _two,end2
def two(t0,t1,ko,es,dark=False,y=300,kn=80,en=47):return _two(t0,t1,ko,es,dark,y,kn,en)
D=film1.D
caps=sum([two(.7,4.0,'이 나라의 꽃은 *말을* *듣고* 자라요.','Las flores de este país crecen escuchando.',True),
 two(5.0,8.6,'고운 말을 들으면 *피어나고*','Con palabras bonitas, *florecen.*'),
 two(9.8,13.1,'거친 말을 들으면 *시들어요.*','Con palabras hirientes, *se marchitan.*',True),
 two(15.2,19.2,'어느 날, 마지막 꽃이 졌어요.','Un día cayó la última flor.'),
 two(20.6,23.6,'남은 건 *씨앗* *하나.*','Solo quedó *una semilla.*'),
 two(24.6,27.6,'심고,','La sembró,',kn=90,en=50),two(28.4,31.4,'돌보고,','la cuidó',kn=90,en=50),two(31.9,34.1,'기다렸어요.','y esperó.',kn=90,en=50),
 two(35.4,38.0,'아직 갈 길이 멀어요.','Todavía falta mucho.'),
 two(41.4,45.4,'나랑 같이 *Hangulandia를* 살려 볼래?','¿Me ayudas a salvar *Hangulandia?*',kn=70),end2(46.5)],[])
if __name__=='__main__':
    if len(sys.argv)>1:
        T=[float(x) for x in sys.argv[2:]];F=[cv2.resize(f,(360,640),interpolation=cv2.INTER_AREA) for f in render('',shots,caps,D,'',frames=T)]
        while len(F)%7:F.append(np.zeros_like(F[0]))
        cv2.imwrite(sys.argv[1],np.vstack([np.hstack(F[i:i+7]) for i in range(0,len(F),7)]),[1,90])
    else: render('E1.mp4',shots,caps,D,'new2.wav')
