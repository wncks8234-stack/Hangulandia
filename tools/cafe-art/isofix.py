# 그림 각도를 방 아이소 각도(기울기 0.367, 약 20도)에 맞춤. 세로선은 그대로.
# 윗면 마름모의 두 변 기울기(su: 뒤→오른쪽, sv: 뒤→왼쪽)를 재서 x'=a·x, y'=y+b·x 로 고침.
# python3 isofix.py 파일... [--su 0.25 --sv 0.58]  (값을 주면 재지 않고 그 값 사용)
import sys,numpy as np
from PIL import Image
T=23.555/64.2
def meas(a):
  m=np.asarray(a)[...,3]>60;ys,xs=np.nonzero(m)
  ty=ys.min();tx=int(np.median(xs[ys==ty]))
  lx=xs.min();ly=ys[xs<=lx+1].min();rx=xs.max();ry=ys[xs>=rx-1].min()
  return (ry-ty)/max(1,rx-tx),(ly-ty)/max(1,tx-lx)
def fix(a,su,sv,W=None):
  A=(su+sv)/(2*T);B=(sv-su)/2
  w,h=a.size;nw=int(round(w*A));dy=int(abs(B)*w)+2
  # 역변환: x=x'/A, y=y'-B*x
  out=a.transform((nw,h+dy),Image.AFFINE,(1/A,0,0,-B/A,1,-(dy if B<0 else 0)),resample=Image.BICUBIC)
  bb=out.getchannel('A').getbbox();out=out.crop(bb)
  if W:out=out.resize((W,round(out.height*W/out.width)),Image.LANCZOS)
  return out
if __name__=='__main__':
  args=sys.argv[1:];su=sv=None
  if '--su' in args:i=args.index('--su');su=float(args[i+1]);del args[i:i+2]
  if '--sv' in args:i=args.index('--sv');sv=float(args[i+1]);del args[i:i+2]
  for f in args:
    a=Image.open(f).convert('RGBA');s1,s2=(su,sv) if su else meas(a);W=a.width
    b=fix(a,s1,s2,W);b.save(f,quality=90,method=6);print(f,'%.3f %.3f ->'%(s1,s2),'%.3f %.3f'%meas(b),b.size)
