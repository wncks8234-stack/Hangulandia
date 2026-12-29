T0=21
import cv2,numpy as np,sys
def spikes(p):
    c=cv2.VideoCapture(p);G=[]
    while 1:
        ok,f=c.read()
        if not ok:break
        G.append(cv2.cvtColor(cv2.resize(f,(270,480),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY).astype(np.float32))
    d=[0]+[abs(a-b).mean() for a,b in zip(G,G[1:])];out=[]
    for i in range(3,len(d)-4):
        back=abs(G[i+1]-G[i-1]).mean()   # 한 장만 튀었다가 돌아온 곳
        if d[i]>5 and d[i+1]>5 and back<.6*min(d[i],d[i+1]):out.append(('튐',round(i/30,2),round(float(d[i]),1)))
        elif d[i]>3*max(d[i-1],d[i-2],d[i+1],d[i+2],1.2):out.append(('끊김',round(i/30,2),round(float(d[i]),1)))
    print(p,len(G),out)
    T=lambda i:round(i/30,2)
    dup=[T(i) for i in range(1,len(d)) if d[i]<.02];print('멈춘 장',len(dup),[x for x in dup if x>T0]);print('차이 큰 곳',[(T(i),round(float(d[i]),1)) for i in range(1,len(d)) if d[i]>9])
for p in sys.argv[1:]:spikes(p)
