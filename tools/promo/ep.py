# 2~6편 공통 틀. 장면 목록만 적으면 됨: S(시작, 그림들, 카메라 시작, 끝, 겹침, 덧그리기). 휘는 효과 없음
from film1 import *
from film1 import load as _load
from PIL import ImageFont
F_=lambda n:ImageFont.truetype('/home/claude/promo/hand.ttf',n)
BR=(84,54,44);CM_=(255,252,238);MISS=set()
def L(k,ref=None,color=False):
    if not os.path.exists(f'art/{k}.png'):
        MISS.add(k);im=np.full((1536,1024,3),(205,200,215),np.uint8);cv2.putText(im,k,(330,820),0,6,(120,100,140),16);return im
    if ref and not os.path.exists(f'art/{ref}.png'):ref=None
    return _load(k,ref,color)
class S:
    def __init__(s,t0,ims,a=(.5,.5,1.0),b=(.5,.5,1.08),xf=.35,fx=None,ease=lin,ref=True):
        s.t0,s.a,s.b,s.xf,s.fx,s.ease=t0,a,b,xf,fx,ease;s.ims=[(t0,ims,0)] if isinstance(ims,str) else [((x+(.27,))[:3]) for x in ims];s.ref=ref
    def bake(s,t1):
        s.t1=t1;k0=s.ims[0][1];s.L=[(t,L(k,k0 if s.ref and k!=k0 else None,s.ref and k!=k0),x) for t,k,x in s.ims]
    def __call__(s,t):
        im=seq(t,s.L);f,M=cam(im,t,s.t0-s.xf,s.t1+.4,s.a,s.b,s.ease)
        if s.fx:
            r=s.fx(f,M,im,t);f=f if r is None else r
        return f
def pmul(im): a=np.asarray(im.convert('RGBA')).astype(np.float32);a[...,:3]=a[...,2::-1]*(a[...,3:]/255);return a
def put(f,sp,cx,cy,k=1,rot=0,al=1):
    if al<=0 or k<=.004:return
    h,w=sp.shape[:2];c,s=math.cos(math.radians(rot))*k,math.sin(math.radians(rot))*k;A=np.float32([[c,-s,0],[s,c,0]]);A[:,2]=np.float32([cx,cy])-A[:,:2]@np.float32([w/2,h/2])
    P=A@np.float32([[0,w,0,w],[0,0,h,h],[1,1,1,1]]);x0,y0=np.maximum(np.floor(P.min(1)).astype(int)-1,0);x1,y1=np.minimum(np.ceil(P.max(1)).astype(int)+2,(W,H))
    if x1<=x0 or y1<=y0:return
    A[:,2]-=(x0,y0);q=cv2.warpAffine(sp,A,(int(x1-x0),int(y1-y0)),flags=cv2.INTER_LINEAR)*al;r=f[y0:y1,x0:x1];r[:]=np.clip(r*(1-q[...,3:]/255)+q[...,:3],0,255).astype(np.uint8)
def back(x,s=1.5): x=min(max(x,0),1);return 1+(s+1)*(x-1)**3+s*(x-1)**2
def pop(t,a,b=99,d=.4): return back((t-a)/d)*(1-ez(seg(t,b,b+.25))) if t>a else 0
_g={}
def glyph(t,n,col=BR,edge=(255,250,236),ew=.11):
    k=(t,n,col)
    if k not in _g:im,_,_=word(t,n,col,edge=edge,ew=ew);_g[k]=pmul(Image.fromarray(im))
    return _g[k]
def bubble(t,n=92,tail=-1,col=BR):
    """말풍선: tail -1 왼쪽 아래, 1 오른쪽 아래"""
    k=('b',t,n,tail)
    if k not in _g:
        f=F_(n*2);w=int(f.getlength(t))+n*3;h=int(n*4.1);o=Image.new('RGBA',(w+40,h+130),(0,0,0,0));d=ImageDraw.Draw(o);x=(w+40)*(.30 if tail<0 else .70);P=[(x-34,h-10),(x+40,h-10),(x+tail*62,h+92)]
        d.polygon(P,fill=BR+(255,));d.rounded_rectangle([10,10,w+30,h],h*.42,fill=CM_+(255,),outline=BR+(255,),width=11);d.polygon([(x-22,h-16),(x+28,h-16),(x+tail*52,h+72)],fill=CM_+(255,));d.text(((w+40)/2,h/2+4),t,font=f,fill=col+(255,),anchor='mm');_g[k]=pmul(o.resize((o.width//2,o.height//2),Image.LANCZOS))
    return _g[k]
def quad(f,im,P,al=1,rad=0):  # 화면 · 책 표지처럼 빈 자리에 진짜 그림 넣기 (P: 화면 좌표 4점)
    h,w=im.shape[:2];M=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),np.float32(P));g=cv2.warpPerspective(im,M,(W,H),flags=cv2.INTER_AREA);m=np.zeros((h,w),np.uint8)
    if rad:cv2.rectangle(m,(rad,0),(w-rad,h),255,-1);cv2.rectangle(m,(0,rad),(w,h-rad),255,-1);[cv2.circle(m,(x,y),rad,255,-1,cv2.LINE_AA) for x in(rad,w-rad-1) for y in(rad,h-rad-1)]
    else:m[:]=255
    m=cv2.warpPerspective(m,M,(W,H),flags=cv2.INTER_LINEAR)[...,None].astype(np.float32)/255*al;return (f*(1-m)+g*m).astype(np.uint8)
HI=(214,92,66);CR=(255,246,228);GD=(255,219,140);DKE=dict(edge=(52,44,70),ew=.10)
def ww(l,c=None):return [(w,c) for w in l.split()]
def C(t0,t1,lines,y=300,dark=False,gap=.13):
    """lines=[(글, 크기, 'h'면 강조색)]"""
    return Soft(t0,t1,[(x[1],ww(x[0],(GD if dark else HI) if len(x)>2 else (CR if dark else None))) for x in lines],y,gap,**(DKE if dark else {}))
def title(t0,t1): return Soft(t0,t1,[(89,ww('Desde Hangulandia',GD))],1480,.12,**DKE)
CARD=(226,240,250)
def endcap(t0): return Soft(t0,60,[(92,ww('Curso de coreano')),(92,ww('con Yoolmi')),(30,[' ']),(72,ww('Lecciones · Material · App',HI))],760,.05,ew=0)
def film(name,shots,caps,fade,D=54.0,first_dark=True):
    for i,s in enumerate(shots):s.bake(shots[i+1].t0 if i+1<len(shots) else D)
    def over(f,t):
        if first_dark and t<.9:f=bright(f,ez(1-seg(t,0,.9)),(28,18,22))
        return bright(f,ez(seg(t,fade,fade+.9)),CARD) if t>fade else f
    SH=[(s.t0,(lambda t,s=s:s(t)),s.xf if i else 0) for i,s in enumerate(shots)]
    # 글자 전에 어두움 · 크림색을 덮기 위해 마지막 장면들에 적용
    SH=[(a,(lambda t,fn=fn:over(fn(t),t)),x) for a,fn,x in SH]
    if MISS:print('아직 없는 그림',sorted(MISS))
    if len(sys.argv)>1 and sys.argv[1]!='go':
        T=[float(x) for x in sys.argv[2:]] or list(np.arange(.8,D,D/35));Fm=[cv2.resize(f,(216,384),interpolation=cv2.INTER_AREA) for f in render('',SH,caps,D,'',frames=T)]
        while len(Fm)%9:Fm.append(np.zeros_like(Fm[0]))
        cv2.imwrite(sys.argv[1],np.vstack([np.hstack(Fm[i:i+9]) for i in range(0,len(Fm),9)]),[1,90])
    else:
        render(name+'_v.mp4',SH,caps,D,os.environ.get('BGM',f'm{name[1]}_1.wav'))
# ---- 앱 그림 얹기 ----
from prep import sp as _sp
SPC={}
def spr(k,w=None):
    if (k,w) not in SPC:SPC[(k,w)]=pmul(_sp(k,w) if not k.startswith('_') else Image.open(f'art/{k}.png').convert('RGBA'))
    return SPC[(k,w)]
def pin(f,M,im,s,u,v,w,rot=0,al=1,k=1,flip=False):  # 그림 폭의 w만큼 크기로, 그림 좌표(u,v)를 가운데로
    x0,y0=pt(M,im,u-w/2,v);x1,_=pt(M,im,u+w/2,v);x,y=pt(M,im,u,v);put(f,s[:,::-1] if flip else s,x,y,(x1-x0)/s.shape[1]*k,rot,al)
def dim(f,a): return cv2.convertScaleAbs(f,alpha=1-a)

def bub(f,t,a,b,s_,x,y):  # 말풍선: 톡 나오고, 그 자리에서 옅어지며 사라짐
    put(f,s_,x,y,pop(t,a),0,1-ez(seg(t,b,b+.35)))
