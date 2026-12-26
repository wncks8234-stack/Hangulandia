import cv2,numpy as np
A='art/'
for k,n in dict(N6d=120,N6e=150,N6f=150,B6c=110,E3b=110).items():
    im=cv2.imread(A+k+'.png');cv2.imwrite(A+f'U_{k}.png',cv2.copyMakeBorder(im,n,0,0,0,cv2.BORDER_REFLECT_101)[:1536])
# 문이 경첩을 축으로 양쪽으로 열리는 그림
a=cv2.imread(A+'U_N6e.png');b=cv2.imread(A+'U_N6f.png');H,W=a.shape[:2]
g=cv2.imread(A+'N6e.png');d=150
xl,xr,cx=232,795,513;top,bot=462+d,1225+d;sp=742+d   # 문 안쪽 자리
m=np.zeros((H,W),np.uint8);cv2.rectangle(m,(xl,sp),(xr,bot),255,-1);cv2.ellipse(m,((xl+xr)//2,sp),((xr-xl)//2,sp-top),0,180,360,255,-1);ma=cv2.GaussianBlur(m,(0,0),1.2)
cv2.imwrite('/tmp/door.jpg',cv2.resize(np.hstack([cv2.addWeighted(a,.6,cv2.cvtColor(m,cv2.COLOR_GRAY2BGR),.4,0),a,b]),None,fx=.5,fy=.5))
N=34
for i in range(N):
    u=(i+1)/N;e=u*u*(3-2*u);th=np.radians(104*e);c=np.cos(th);s=np.sin(th);mf=(ma/255.*1)[...,None]
    o=a*(1-mf)+b*mf;q=np.clip((u-.86)/.14,0,1);o=o*(1-q)+b*q
    for hx,sg in((xl,1),(xr,-1)):
        w=cx-xl if sg==1 else xr-cx;ex=hx+sg*(w*c if abs(w*c)>2 else 2);gr=.13*s;y0,y1=top,bot;ym=(y0+y1)/2
        src=np.float32([(hx,y0),(hx+sg*w,y0),(hx+sg*w,y1),(hx,y1)]);k=1+gr;dst=np.float32([(hx,y0),(ex,ym-(ym-y0)*k),(ex,ym+(y1-ym)*k),(hx,y1)])
        T=cv2.getPerspectiveTransform(src,dst);half=ma.copy();half[:,cx:]=0 if sg==1 else half[:,cx:]
        if sg==-1:half[:,:cx]=0
        al=cv2.warpPerspective(half,T,(W,H),flags=cv2.INTER_AREA).astype(np.float32)[...,None]/255*(1-q);lf=cv2.warpPerspective(a,T,(W,H),flags=cv2.INTER_LINEAR);o=o*(1-al)+lf*(1-.22*s)*al
    cv2.imwrite(A+f'G{i:02d}.png',o.astype(np.uint8))
