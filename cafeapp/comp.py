# 1부 틀: 인스타에 올린 영상(손 · 휴대폰 · 제목 · 배경)과 같게. 좌표는 율미가 준 화면(sy) 기준, 영상 y = sy-254
import cv2,json,sys,subprocess,math,numpy as np,cairocffi as C
D='/home/claude/film/';W,H=1080,1920
J={k:json.load(open(D+f'fr/{k}.json')) for k in 'plg'};M={k:{m:n for n,m in J[k]['marks']} for k in J};p,l,g=M['p'],M['l'],M['g'];PN=J['p']['n']
SEG=[('p',6,PN,1,0),('l',l['loading']+16,l['room']-2,.52,8),('l',l['room']+14,l['menu'],1.1,9),('l',l['menu'],l['open'],1.1,0),('l',l['open']+4,l['bubble']-34,3.0,0),('l',l['bubble']-34,l['ok'],1.05,0),
('l',l['ok'],l['ok']+205,1.4,0),('g',g['room']+2,g['deco'],1,9),('g',g['deco'],g['decorated'],1.1,0),('g',g['decorated'],g['street'],.68,0),('g',g['street'],g['visit'],1.1,0),('g',g['visit'],g['friend'],1.7,0),('g',g['friend'],J['g']['n']-20,1,0)]
SEQ=[]
for k,a,b,s,x in SEG:
    for i in range(int((b-a)/s)):SEQ.append((k,min(J[k]['n']-1,int(a+i*s)),i,x))
R0=PN-6+6;RN=40;N=len(SEQ)
def fidx(k,n):
    for i,(q,f,_,_) in enumerate(SEQ):
        if q==k and f>=n:return i
ez=lambda t:0 if t<=0 else 1 if t>=1 else t*t*t*(t*(6*t-15)+10)
lerp=lambda a,b,t:a+(b-a)*t
REF=cv2.imread('/mnt/user-data/uploads/a0c64d28-image.jpg')
def bg():
    r=REF[271:2157].astype(np.float32);m=np.ones(r.shape[:2],np.float32);m[:330]=0;m[340:1740,200:985]=0;m[1130:,20:640]=0;m[1740:1860,935:1060]=0
    q=lambda a:cv2.resize(a,(108,192),interpolation=cv2.INTER_AREA)
    s=q(r*m[...,None]);w=q(m);o=np.zeros_like(s);ow=np.zeros_like(w);f=1.
    for sg in(3,8,20,50):
        a=cv2.GaussianBlur(s,(0,0),sg,borderType=cv2.BORDER_REFLECT);b=cv2.GaussianBlur(w,(0,0),sg,borderType=cv2.BORDER_REFLECT);k=np.clip(b*3,0,1)*(1-ow);o+=a/np.maximum(b,1e-4)[...,None]*k[...,None];ow+=k
    o/=np.maximum(ow,1e-4)[...,None];o=cv2.GaussianBlur(o,(0,0),2.4);return cv2.resize(o,(W,H),interpolation=cv2.INTER_CUBIC).clip(0,255).astype(np.uint8)
BG=bg()
def title():
    y0,y1=438,592;c=REF[y0:y1,190:890];lum=c.astype(np.float32).max(2);d=np.clip((165-lum)/75,0,1);d[:,0:12]=0
    ln=cv2.dilate(d,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(19,19)));ln=cv2.GaussianBlur(ln,(0,0),1.1)
    a=np.clip(ln*1.15,0,1);col=np.array([226,241,247],np.float32)*(1-d[...,None])+np.array([42,56,74],np.float32)*d[...,None];return col,a[...,None]
TC,TA=title()
def put_title(out,y):
    y=int(round(y));h,w=TA.shape[:2];z=out[y:y+h,190:190+w];out[y:y+h,190:190+w]=(z*(1-TA)+TC*TA).astype(np.uint8)
def paint(dst,fn):
    s=C.ImageSurface(C.FORMAT_ARGB32,W,H);c=C.Context(s);fn(c);a=np.frombuffer(s.get_data(),np.uint8).reshape(H,W,4);ys=np.where(a[...,3].any(1))[0]
    if len(ys)==0:return
    y0,y1=ys[0],ys[-1]+1;q=a[y0:y1];k=255-q[...,3:].astype(np.uint16);dst[y0:y1]=(q[...,:3]+(dst[y0:y1]*k+127)//255).astype(np.uint8)
def rr(c,x,y,w,h,r):
    c.new_sub_path();c.arc(x+w-r,y+r,r,-math.pi/2,0);c.arc(x+w-r,y+h-r,r,0,math.pi/2);c.arc(x+r,y+h-r,r,math.pi/2,math.pi);c.arc(x+r,y+r,r,math.pi,1.5*math.pi);c.close_path()
rgb=lambda *v:[x/255 for x in v]
LINE=rgb(92,64,43);SKIN=rgb(247,235,228);LITE=rgb(248,242,235);SHAD=rgb(235,213,206);LW=11.5
def curve(c,P,first=True):  # 부드러운 선(캣멀롬)
    if first:c.move_to(*P[0])
    for i in range(len(P)-1):
        a,b,d,e=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]
        c.curve_to(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,*d)
THL=[(44,2100),(54,2000),(65,1900),(77,1800),(89,1650),(97,1560),(105,1500),(121,1455),(147,1434),(176,1429)]
TIP=[(203,1437),(221,1462)]
THR=[(176,1429),(203,1437),(221,1462),(232,1510),(237,1600),(237,1700),(229,1760),(214,1791),(187,1815)]
PAR=[(640,1950),(620,1988),(585,2038),(538,2085),(499,2126),(476,2160)]
FING=[(843,1334,98,115),(843,1449,111,123),(843,1572,104,118),(843,1690,84,94)]
class X:
    def __init__(s,t):
        s.t=t;s.s=lerp(1,.70,ez(min(1,t*1.35)));s.a=-math.pi/2*ez(t);s.cx=lerp(540,503,ez(t));s.cy=lerp(1058,1010,ez(t));s.k=1;s.tx=s.ty=0
    def pt(s,x,y):
        x-=540;y-=1312;c,n=math.cos(s.a),math.sin(s.a);X_,Y_=s.cx+s.s*(c*x-n*y),s.cy+s.s*(n*x+c*y);return s.tx+s.k*X_,s.ty+s.k*Y_
    def go(s,c):c.translate(s.tx,s.ty);c.scale(s.k,s.k);c.translate(s.cx,s.cy);c.rotate(s.a);c.scale(s.s,s.s);c.translate(-540,-1312)
def armc(z):
    # 손목부터 팔: 손은 휴대폰과 함께 눕고, 팔꿈치 쪽은 화면 아래에 남아서 손목이 휨
    e=ez(z.t);L=z.pt(*THL[0]);R=z.pt(*PAR[-1]);dx,dy=-math.sin(z.a),math.cos(z.a);lx,ly=z.pt(34,2190);k=z.s*z.k
    o_=(z.k-1)*900;BL=(lerp(-6,1230,e)+o_,2500);BR=(lerp(372,1690,e)+o_*1.4,2500);w=math.sin(math.pi*min(1,e))
    q=lerp(150,420,e)
    return L,(L[0]+dx*q*k-6*(1-e),L[1]+dy*q*k),(BL[0]-60*w,BL[1]-lerp(200,820,e)),BL,BR,(BR[0],BR[1]-lerp(200,900,e)),(R[0]+dx*lerp(120,420,e)*k-lerp(50,0,e),R[1]+dy*lerp(120,420,e)*k),R
def back(c,z):
    L,l1,l2,BL,BR,r2,r1,R=armc(z);T=[z.pt(*v) for v in THL];P=[z.pt(*v) for v in PAR]
    c.new_path();c.move_to(*BL);c.curve_to(*l2,*l1,*L);curve(c,T+[z.pt(*v) for v in TIP],False);c.line_to(*z.pt(300,1500));c.line_to(*P[0]);curve(c,P,False);c.curve_to(*r1,*r2,*BR);c.close_path()
    c.set_source_rgb(*SKIN);c.fill_preserve();c.save();c.clip()
    # 왼쪽 밝은 띠, 아래 그늘
    h=min(1,z.t*3);c.save();z.go(c);curve(c,[(195,1440),(160,1500),(146,1600),(128,1776),(lerp(96,82,h),1953),(lerp(74,30,h),lerp(2160,2110,h)),(lerp(60,10,h),lerp(2300,2130,h))]);c.line_to(-300,lerp(2300,2130,h));c.line_to(-300,1400);c.close_path();c.set_source_rgb(*LITE);c.fill()
    curve(c,[(640,2015),(567,2047),(500,2090),(450,2125),(415,2165),(lerp(385,520,h),2260)]);c.line_to(700,2260);c.line_to(700,2015);c.close_path();c.set_source_rgb(*SHAD);c.fill();c.restore()
    c.restore();c.set_line_width(LW*z.s*z.k);c.set_line_cap(C.LINE_CAP_ROUND);c.set_line_join(C.LINE_JOIN_ROUND);c.set_source_rgb(*LINE)
    c.new_path();c.move_to(*BL);c.curve_to(*l2,*l1,*L);curve(c,T+[z.pt(*v) for v in TIP],False);c.stroke()
    curve(c,P);c.curve_to(*r1,*r2,*BR);c.stroke()
def phone(c,z):
    z.go(c);rr(c,222,637,636,1350,88);c.set_source_rgb(*rgb(48,29,15));c.fill()
    rr(c,228,643,624,1338,82);c.set_source_rgb(*rgb(92,62,42));c.fill();rr(c,231,646,618,1332,79);c.set_source_rgb(*rgb(79,52,33));c.fill()
    c.set_source_rgb(*rgb(222,201,182))
    for x in(451,629):c.arc(x,664,5.8,0,7);c.fill()
    rr(c,482,658.5,116,11.5,5.7);c.fill()
def front(c,z):
    z.go(c);c.set_line_cap(C.LINE_CAP_ROUND);c.set_line_join(C.LINE_JOIN_ROUND)
    curve(c,THR);c.line_to(150,1800);c.line_to(150,1450);c.close_path();c.save();c.clip();c.set_source_rgb(*SKIN);c.paint()
    curve(c,[(195,1440),(160,1500),(146,1600),(128,1776)]);c.line_to(0,1776);c.line_to(0,1400);c.close_path();c.set_source_rgb(*LITE);c.fill();c.restore()
    curve(c,[THL[-3],THL[-2]]+THR);c.set_source_rgb(*LINE);c.set_line_width(LW);c.stroke()
    for x,y,w,h in FING:
        r=min(w,h)*.47;rr(c,x,y,w,h,r);c.set_source_rgb(*SHAD);c.fill_preserve();c.save();c.clip();rr(c,x-8,y-10,w-1,h+3,r);c.set_source_rgb(*rgb(244,232,225));c.fill();c.restore()
        rr(c,x,y,w,h,r);c.set_source_rgb(*LINE);c.set_line_width(LW);c.stroke()
SX,SY,SW,SH=245,685,591,1279
def zoom(i):  # KEY: (장, 크기, 가로 자리, 세로 자리, 가운데로 끄는 정도). 두 열쇠 사이만 움직이고, 같은 값이면 멈춤
    if i<=KEY[0][0]:return KEY[0][1:]
    for p,q in zip(KEY,KEY[1:]):
        if p[0]<=i<=q[0]:
            u=ez((i-p[0])/max(1,q[0]-p[0]));return tuple(lerp(a,b,u) for a,b in zip(p[1:],q[1:]))
    return KEY[-1][1:]
CA={}
import os
ZOOM=os.environ.get('ZOOM');FIRST=cv2.imread(D+'first.png')
def fr(k,n):
    if (k,n) not in CA:
        if len(CA)>6:CA.pop(next(iter(CA)))
        CA[(k,n)]=cv2.imread(D+f'fr/{k}{n:05d}.jpg')
    return CA[(k,n)]
def port(k,n):
    im=fr(k,n);return im if k=='p' else cv2.rotate(im,cv2.ROTATE_90_CLOCKWISE)
def frame(i):
    k,n,ii,x=SEQ[i];out=BG.copy();z=X(max(0,min(1,(i-R0)/RN)))
    k_,fx_,fy_,w_=zoom(i);X0,Y0=(z.pt(SX+fx_*SW,SY+fy_*SH) if i<R0 else z.pt(SX+SW-fy_*SW,SY+fx_*SH));z.k=k_;z.tx=lerp(X0,540,w_)-k_*X0;z.ty=lerp(Y0,1060,w_)-k_*Y0
    im=port(k,n)
    if x and ii<x and i>ii:
        q=SEQ[i-ii-1];a=(ii+1)/(x+1);im=cv2.addWeighted(im,a,cv2.resize(port(q[0],q[1]),(im.shape[1],im.shape[0]),interpolation=cv2.INTER_AREA),1-a,0)
    paint(out,lambda c:back(c,z))
    def sd(c):
        c.translate(0,10);z.go(c)
        for e in range(5):rr(c,222-e*4,637-e*4,636+e*8,1350+e*8,88+e*4);c.set_source_rgba(.4,.25,.25,.028);c.fill()
    paint(out,sd);paint(out,lambda c:phone(c,z))
    tw,th=int(SW*z.s*z.k+.5),int(SH*z.s*z.k+.5)
    if im.shape[1]>tw*1.02:im=cv2.resize(im,(tw,th),interpolation=cv2.INTER_AREA)
    ih,iw=im.shape[:2];o=z.pt(SX,SY);u=z.pt(SX+SW,SY);v=z.pt(SX,SY+SH);A=np.array([[(u[0]-o[0])/iw,(v[0]-o[0])/ih,o[0]],[(u[1]-o[1])/iw,(v[1]-o[1])/ih,o[1]]],np.float32)
    s=C.ImageSurface(C.FORMAT_A8,W,H);c=C.Context(s);z.go(c);rr(c,SX,SY,SW,SH,62);c.set_source_rgba(1,1,1,1);c.fill();m=np.frombuffer(s.get_data(),np.uint8).reshape(H,s.get_stride())[:,:W]
    wp=cv2.warpAffine(im,A,(W,H),flags=cv2.INTER_CUBIC if z.t in(0,1) else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);ma=m[...,None].astype(np.uint16);out=((wp*ma+out*(255-ma)+127)//255).astype(np.uint8)
    for fk,f0,tx,ty in TAPS:
        d=i-f0
        if -5<=d<=13:
            r=lerp(34,25,min(1,max(0,(d+5)/5))) if d<=1 else lerp(25,52,(d-1)/12);al=min(1,(d+6)/4)*.55 if d<=1 else .55*(1-(d-1)/12)
            px,py=(SX+tx/375*SW,SY+ty/812*SH) if fk=='p' else (SX+SW-ty/375*SW,SY+tx/812*SH);U,V=z.pt(px,py)
            paint(out,lambda c:(c.arc(U,V,r,0,7),c.set_source_rgba(1,.97,.9,al),c.fill_preserve(),c.set_source_rgba(.95,.6,.35,al),c.set_line_width(3),c.stroke()))
    paint(out,lambda c:front(c,z))
    put_title(out,184)
    if ZOOM and i>=N-34:   # 화면 속으로 들어가며 이야기로
        u=ez((i-N+34)/33);cx,cy=z.pt(SX+SW/2,SY+SH/2);k_=1+1.1*u;cx,cy=z.pt(SX+SW-.52*SW,SY+.38*SH);tx,ty=lerp(cx,540,u),lerp(cy,960,u)
        out=cv2.warpAffine(out,np.float32([[k_,0,tx-k_*cx],[0,k_,ty-k_*cy]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);v=ez((i-N+22)/21);out=cv2.addWeighted(FIRST,v,out,1-v,0)
    elif not ZOOM and i>N-14:out=cv2.addWeighted(out,(N-i)/14,np.full_like(out,255),1-(N-i)/14,0)
    return out
TAPS=[(k,next((i for i,(q,f,_,_) in enumerate(SEQ) if q==k and f>=t[0]+4),max(i for i,e in enumerate(SEQ) if e[0]==k)),t[1],t[2]) for k in J for t in J[k]['taps'] if any(q==k and abs(f-(t[0]+4))<4 for q,f,_,_ in SEQ)]
q_=lambda k,n:next(i for i,(a,f,_,_) in enumerate(SEQ) if a==k and f>=n)
WD=(1,.5,.5,0);RM=(1.5,.38,.52,1);QZ=(1.45,.68,.50,1);DC=(1.22,.52,.5,1);RP=(1.5,.37,.52,1);FR=(1.42,.38,.52,1)
Lb,Lq,Lo=q_('l',l['bubble']),q_('l',l['quiz']),q_('l',l['ok']);Gd,Ge,Gs,Gf=q_('g',g['deco']),q_('g',g['decorated']),q_('g',g['street']),q_('g',g['friend'])
def seqk(L):
    K=[(0,)+WD];
    for a,b,v in L:K+=[(a,)+K[-1][1:],(b,)+v]
    return K
# 곰 → 문제 → 서빙 → 꾸미기(칸과 방이 같이 보이게) → 바뀐 방 → 거리(넓게) → 친구 방
KEY=seqk([(Lb-48,Lb+4,RM),(Lq,Lq+30,QZ),(Lo+26,Lo+62,RM),(Gd-14,Gd+22,DC),(Ge,Ge+34,RP),(Gs-6,Gs+26,WD),(Gf-4,Gf+46,FR)])
for p_,k2 in zip(KEY,KEY[1:]):assert k2[0]>=p_[0],(p_,k2)
if __name__=='__main__':
    a=sys.argv[1:]
    if a[0]=='go':
        P_=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p',D+f'v{a[1]}.mp4'],stdin=subprocess.PIPE);h=N//2
        for i in (range(0,h) if a[1]=='0' else range(h,N)):P_.stdin.write(frame(i)[...,::-1].tobytes())
        P_.stdin.close();P_.wait()
    elif a[0]=='one':cv2.imwrite(a[1],frame(int(float(a[2])*30)))
    else:
        print('초',N/30,'taps',len(TAPS));L=[cv2.resize(frame(min(N-1,int(float(x)*30))),(432,768),interpolation=cv2.INTER_AREA) for x in a[1:]]
        while len(L)%6:L.append(L[0]*0)
        cv2.imwrite(a[0],np.vstack([np.hstack(L[i:i+6]) for i in range(0,len(L),6)]))
