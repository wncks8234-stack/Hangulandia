# 뒤 작업대 그림을 u 방향(긴 앞면 방향)으로 늘림. 가운데 판을 같은 각도로 이어 붙여요(세로선·각도 유지).
# 12/28: 무늬가 반쪽씩 잘리던 테마는 KEEP 표대로(빈 곳만 늘이고, 무늬는 통째로 반복)
# python3 stretch_back.py  → cf-k2-back-<테마>.webp(3.3칸) 에서 cf-k2-back<단계>-<테마>.webp 를 만듦
import glob,os,numpy as np
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
M=os.path.join(R,'assets/media');LEN=[4.0,4.6,5.2];BASE=3.3
PX=64.2*2.5;PY=23.555*2.5
import sys
ONLY=set(sys.argv[1:])
# 테마: (늘여도 되는 구간들(너비 비율), 단계마다 통째로 반복할 구간들)
W3=lambda a,b,c:[a,b,c]
KEEP={'wood':([(.20,.80)],W3([(.265,.424)],[(.265,.424)]*2,[(.265,.424)]*3)),'arcade':([(.215,.335),(.53,.64)],W3([],[(.22,.53)],[(.22,.53)]*2)),'forest':([(.19,.78)],W3([],[],[])),'candy':([(.19,.80)],W3([],[],[])),
 'berry':([(.155,.174),(.70,.765)],W3([],[],[])),'castle':([(.265,.31),(.51,.57)],W3([],[],[(.262,.745)])),
 'sea':([(.17,.33),(.49,.70)],W3([],[],[])),'cloud':([(.19,.29),(.54,.82)],W3([],[],[])),'blossom':([(.19,.33),(.50,.82)],W3([],[],[])),
 'mexico':([(.125,.165),(.65,.72)],W3([],[],[(.125,.655)])),'circus':([(.20,.74)],W3([(.296,.4385)],[(.296,.4385)]*3,[(.296,.4385)]*4)),
 'winter':([(.16,.82)],W3([(.218,.422)],[(.218,.422)]*2,[(.218,.422)]*3)),'beach':([(.17,.80)],W3([],[],[])),
 'library':([(.19,.34),(.505,.825)],W3([],[(.505,.76)],[(.505,.76)]*2))}
def slope(a):  # 그림의 실제 앞면 기울기(윗선·아랫선 평균). 이음새에 턱이 안 생기게
  m=np.asarray(a)[...,3]>120;h,w=m.shape;x=np.arange(int(w*.22),int(w*.8));k=[]
  for y in(m[:,x].argmax(0),h-1-m[::-1][:,x].argmax(0)):k.append(np.polyfit(x,y,1)[0])
  return float(np.mean(k))
def keep(a,th,L,dx):
  import cv2
  w,h=a.size;st,ti=KEEP[th];s=slope(a);ti=sorted(ti[L]);src=[];cur=0.
  for x0,x1 in ti:src+=[(cur,x1*w)];cur=x0*w   # x1까지 그린 뒤 x0으로 돌아가 한 번 더
  src+=[(cur,float(w))]
  tot=sum(b-a_ for a_,b in src);need=w+dx-tot
  inn=sum(max(0,min(b,q*w)-max(a_,p_*w)) for a_,b in src for p_,q in st);r=1+need/inn
  X=[]
  for a_,b in src:
    x=a_
    while x<b:
      X.append(x);x+=1/r if any(p_*w<=x<q*w for p_,q in st) else 1
  X=np.array(X,np.float32);n=len(X);H=h+int(dx*s)+4
  p=np.asarray(a).astype(np.float32);p[...,:3]*=p[...,3:]/255
  gx=np.tile(X,(H,1));gy=np.arange(H,dtype=np.float32)[:,None]-s*(np.arange(n,dtype=np.float32)-X)[None]
  q=np.clip(cv2.remap(p,gx,gy.astype(np.float32),cv2.INTER_LINEAR),0,255);q[...,:3]=np.clip(q[...,:3]*255/np.maximum(q[...,3:],1e-3),0,255)
  return Image.fromarray(q.round().astype(np.uint8),'RGBA')
for f in sorted(glob.glob(M+'/cf-k2-back-*.webp')):
  th=os.path.basename(f)[11:-5]
  if ONLY and th not in ONLY:continue
  a=Image.open(f).convert('RGBA');w,h=a.size
  for L,ln in enumerate(LEN):
    d=ln-BASE;dx=int(round(PX*d));dy=int(round(PY*d))
    if th in KEEP:
      out=keep(a,th,L,dx);out=out.crop(out.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox())
      out.save(os.path.join(M,f'cf-k2-back{L}-{th}.webp'),quality=90,method=4);continue
    s=slope(a);dy=int(round(dx*s));out=Image.new('RGBA',(w+dx,h+dy+int(PX*.5*s)+2),(0,0,0,0))
    xm=int(w*.42);slab=int(PX*.5)
    left=a.crop((0,0,xm,h));right=a.crop((xm,0,w,h));sl=a.crop((xm-slab,0,xm,h))
    out.paste(left,(0,0),left)
    t=0
    while t<dx:
      k=min(slab,dx-t);piece=sl.crop((0,0,k,h))
      out.alpha_composite(piece,(xm+t,int(round((slab+t)*s))))
      t+=k
    out.alpha_composite(right,(xm+dx,dy))
    out=out.crop(out.getchannel('A').getbbox())
    out.save(os.path.join(M,f'cf-k2-back{L}-{th}.webp'),quality=90,method=4)
  print(th,end=' ')
