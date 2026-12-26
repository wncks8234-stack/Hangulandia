import cv2,numpy as np,subprocess,sys,os,math
from PIL import Image,ImageDraw,ImageFont
W,H,FPS=1080,1920,30
HERE='/home/claude/promo/'
_c={}
def art(k):
    if k not in _c:
        im=cv2.imread(HERE+'art/'+k+'.png')[:,:,:3]; _c[k]=im
    return _c[k]
ez=lambda x:(lambda x:x*x*(3-2*x))(min(1,max(0,x)))
eo=lambda x:1-(1-min(1,max(0,x)))**3
def seg(t,a,b): return min(1,max(0,(t-a)/(b-a)))
lerp=lambda a,b,x:a+(b-a)*x
def view(im,cx,cy,z,rot=0,dx=0,dy=0):  # cx,cy: 그림 안 중심(0~1), z=1이면 세로가 딱 맞음
    h,w=im.shape[:2]; s=H/h*z; hw,hh=W/2/s,H/2/s
    x=min(w-hw,max(hw,cx*w)) if w>2*hw else w/2; y=min(h-hh,max(hh,cy*h))
    if rot==0 or z>1.03: pass
    a=math.radians(rot); c,sn=math.cos(a)*s,math.sin(a)*s
    M=np.float32([[c,-sn,W/2+dx-c*x+sn*y],[sn,c,H/2+dy-sn*x-c*y]])
    return cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC if s>1 else cv2.INTER_AREA,borderMode=cv2.BORDER_REFLECT),M
def mixf(a,b,x): return a if x<=0 else b if x>=1 else cv2.addWeighted(a,1-x,b,x,0)
def pt(M,im,x,y):  # 그림 좌표(0~1) → 화면
    h,w=im.shape[:2];return M@np.array([x*w,y*h,1])
# ---- 빛·꽃잎 ----
def soft(r,p=2):
    y,x=np.mgrid[-1:1:complex(0,2*r),-1:1:complex(0,2*r)];d=np.sqrt(x*x+y*y);return (np.clip(1-d,0,1)**p).astype(np.float32)
_s={}
def glow(f,x,y,r,col,a):  # 더하는 빛
    r=max(3,int(r)); r4=max(2,r//4); k=(r4,)
    if k not in _s:_s[k]=soft(r4)
    x0,y0=int(x)-r,int(y)-r; m=cv2.resize(_s[k],(2*r,2*r),interpolation=cv2.INTER_LINEAR)
    X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(W,x0+2*r),min(H,y0+2*r)
    if X1<=X0 or Y1<=Y0:return
    m=m[Y0-y0:Y1-y0,X0-x0:X1-x0,None]*a; roi=f[Y0:Y1,X0:X1]
    roi[:]=(255-(255-roi.astype(np.float32))*(1-m*np.float32(col)/255)).astype(np.uint8)
def petal(sz,ang,col):
    s=int(sz*2.6); im=Image.new('RGBA',(s*3,s*3),(0,0,0,0)); d=ImageDraw.Draw(im); c=s*1.5; a=sz*3*.62; b=sz*3*.40
    P=[(c+a*math.cos(t)*(1-.18*(abs(math.cos(t/2))**18)),c+b*math.sin(t)) for t in np.linspace(0,2*math.pi,48)]
    d.polygon(P,fill=col+(235,)); d.line(P+[P[0]],fill=(222,140,150,255),width=max(2,int(sz*.22)))
    return np.array(im.rotate(ang,resample=Image.BICUBIC).resize((s,s),Image.LANCZOS))
def over(f,sp,x,y,a=1):  # RGBA 스프라이트 얹기 (왼쪽 위)
    x,y=int(round(x)),int(round(y));h,w=sp.shape[:2];X0,Y0,X1,Y1=max(0,x),max(0,y),min(W,x+w),min(H,y+h)
    if X1<=X0 or Y1<=Y0 or a<=0:return
    s=sp[Y0-y:Y1-y,X0-x:X1-x];m=s[:,:,3:].astype(np.float32)/255*a;roi=f[Y0:Y1,X0:X1];roi[:]=(roi*(1-m)+s[:,:,2::-1]*m).astype(np.uint8)
_pt={}
def petals(f,t,n=16,seed=1,a=1,wind=60,speed=170):
    r=np.random.default_rng(seed)
    for i in range(n):
        x0,y0,sz,sp,ph,rt=r.uniform(-100,W),r.uniform(0,H+200),r.uniform(9,19),r.uniform(.7,1.3),r.uniform(0,6),r.uniform(-90,90)
        y=(y0+t*speed*sp)%(H+200)-100;x=(x0+t*wind*sp+45*math.sin(t*1.6+ph))%(W+200)-100
        k=(int(sz)//3*3+3,int((rt*t+ph*60)%360)//20*20,i%2)
        if k not in _pt:_pt[k]=petal(k[0],k[1],((255,201,207),(255,221,222))[k[2]])
        over(f,_pt[k],x,y,a)
def motes(f,t,n=22,seed=2,box=(0,0,W,H),col=(150,220,255),a=.8,up=26,r0=(4,11)):  # 떠다니는 빛 알갱이
    r=np.random.default_rng(seed);x0,y0,x1,y1=box
    for i in range(n):
        x,y,sz,ph,sp=r.uniform(x0,x1),r.uniform(0,1),r.uniform(*r0),r.uniform(0,6.28),r.uniform(.5,1.4)
        yy=y1-((y*(y1-y0)+t*up*sp)%(y1-y0));k=.5+.5*math.sin(t*2.1*sp+ph);e=min(1,(yy-y0)/120,(y1-yy)/120)
        glow(f,x+18*math.sin(t*.8+ph),yy,sz*2,col,a*k*max(0,e))
# ---- 글자 ----
INK=(92,58,40)
def font(s): return ImageFont.truetype(HERE+'hand.ttf',s)
def word(txt,size,col=INK,edge=(255,250,240),ew=.16):
    k=2;f=font(size*k);p=int(size*.4)*k;b=f.getbbox(txt);w,h=int(f.getlength(txt)),int(size*1.35)*k
    im=Image.new('RGBA',(w+2*p,h+2*p),(0,0,0,0));d=ImageDraw.Draw(im)
    d.text((p,p),txt,font=f,fill=col+(255,),stroke_width=int(size*ew*k),stroke_fill=edge+(255,)) if ew else None
    d.text((p,p),txt,font=f,fill=col+(255,),stroke_width=int(size*.018*k),stroke_fill=col+(255,))
    return np.array(im.resize((im.width//k,im.height//k),Image.LANCZOS)),f.getlength(txt)/k,p//k
_w={}
class Cap:
    """lines=[(글자 크기, [(단어, 색, 나오는 시각 또는 None)...])] : 단어가 하나씩 톡 올라와요"""
    def __init__(s,t0,t1,lines,y=300,gap=.13,lh=1.12,**kw): s.t0,s.t1,s.kw,s.it=t0,t1,kw,[];s.build(lines,y,gap,lh)
    def build(s,lines,y,gap,lh):
        n=0
        for size,ws in lines:
            ws=[(w,None,None) if isinstance(w,str) else (w+(None,None))[:3] for w in ws]
            R=[word(w,size,c or INK,**s.kw) for w,c,_ in ws];sp=size*.27;tot=sum(r[1] for r in R)+sp*(len(R)-1);x=(W-tot)/2
            assert tot<W-90,(ws,tot)
            for (w,c,at),(im,adv,p) in zip(ws,R):
                tt=at if at is not None else s.t0+n*gap;s.it.append((im,x-p,y-p,tt));x+=adv+sp;n+=1
            y+=size*lh
    def draw(s,f,t):
        if t<s.t0 or t>s.t1+.25:return
        o=1-seg(t,s.t1,s.t1+.25)
        for im,x,y,tt in s.it:
            u=(t-tt)/.32
            if u<=0:continue
            k=1+2.2*(min(u,1)-1)**3+1.2*(min(u,1)-1)**2 if u<1 else 1
            over(f,im,x,y+34*(1-k),min(1,u*2.2)*o)
def render(name,shots,caps,dur,audio,over_all=None,frames=None):
    """shots=[(시작, 함수(t)->BGR, 앞 장면과 섞는 초)]"""
    def frame(t):
        i=max(k for k,s in enumerate(shots) if s[0]<=t+1e-6);t0,fn,xf=shots[i];f=fn(t)
        if xf and t<t0+xf and i>0: f=mixf(shots[i-1][1](t),f,ez((t-t0)/xf))
        f=f.copy() if not f.flags.writeable or not f.flags.owndata else f
        if over_all: f=over_all(f,t) if over_all(f,t) is not None else f
        for c in caps:c.draw(f,t)
        return f
    if frames is not None:
        return [frame(t) for t in frames]
    p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i',audio,'-map','0:v','-map','1:a','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','19','-preset','fast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart','tmp_'+name],stdin=subprocess.PIPE)
    for n in range(int(dur*FPS)): p.stdin.write(frame(n/FPS).tobytes())
    p.stdin.close();assert p.wait()==0;os.replace('tmp_'+name,name)
# ---- 그림 일부 흔들기(이음매 없이) ----
def sway(im,cx,cy,rx,ry,px,py,ang=0,sc=0,dx=0,dy=0):
    h,w=im.shape[:2];cx,cy,rx,ry,px,py=cx*w,cy*h,rx*w,ry*h,px*w,py*h
    x0,x1,y0,y1=[int(v) for v in(max(0,cx-rx),min(w,cx+rx),max(0,cy-ry),min(h,cy+ry))]
    X,Y=np.meshgrid(np.arange(x0,x1,dtype=np.float32),np.arange(y0,y1,dtype=np.float32))
    k=np.clip((1-((X-cx)/rx)**2-((Y-cy)/ry)**2)*1.9,0,1);k=k*k*(3-2*k);a=-math.radians(ang)*k;s=1/(1+sc*k)
    u,v=X-px,Y-py;c,n=np.cos(a),np.sin(a)
    mx=(px+(u*c-v*n)*s-dx*w*k).astype(np.float32);my=(py+(u*n+v*c)*s-dy*h*k).astype(np.float32)
    o=im.copy();o[y0:y1,x0:x1]=cv2.remap(im,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);return o
def cam(im,t,a,b,p,q,ease=ez,**k):
    x=ease((t-a)/(b-a));z=p[2]*(q[2]/p[2])**x;return view(im,lerp(p[0],q[0],x),lerp(p[1],q[1],x),z,**k)
def poses(t,seq,xf=.12):  # [(시작, 이름)...] 자세가 짧게 겹치며 바뀜
    i=max([k for k,s in enumerate(seq) if s[0]<=t]+[0]);im=art(seq[i][1])
    if i and t<seq[i][0]+xf: im=mixf(art(seq[i-1][1]),im,ez((t-seq[i][0])/xf))
    return im
def bright(f,a,col=(226,246,255)):
    return f if a<=0 else cv2.addWeighted(f,1-a,np.full_like(f,col),a,0)
def pulse(t,ts,d=.35):  # 톡 할 때 튀는 정도
    v=0
    for q in ts:
        u=(t-q)/d
        if 0<=u<1:v=max(v,(1-u)**2*math.sin(u*math.pi*2.2+.5))
    return v
