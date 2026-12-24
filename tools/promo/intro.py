# 시리즈 인트로 시안 3개: A 꽃 · B 글자 · C 편지. python3 intro.py A [stills.jpg t...]
from film1 import *
from PIL import ImageFont
import subprocess
F=lambda n:ImageFont.truetype('hand.ttf',n)
BR=(84,54,44);CM=(255,252,238);PK=(253,218,212);MD='/home/claude/hangulandia/assets/media/'
def pm(rgba): a=np.asarray(rgba.convert('RGBA')).astype(np.float32);a[...,:3]=a[...,2::-1]*(a[...,3:]/255);return a
def put(f,sp,cx,cy,k=1,rot=0,al=1,ky=None):  # 가운데 기준, 부드러운 위치
    if al<=0 or k<=.004:return
    h,w=sp.shape[:2];ky=k if ky is None else ky;c,s=math.cos(math.radians(rot)),math.sin(math.radians(rot))
    A=np.float32([[c*k,-s*ky,0],[s*k,c*ky,0]]);A[:,2]=np.float32([cx,cy])-A[:,:2]@np.float32([w/2,h/2])
    P=A@np.float32([[0,w,0,w],[0,0,h,h],[1,1,1,1]]);x0,y0=np.maximum(np.floor(P.min(1)).astype(int)-1,0);x1,y1=np.minimum(np.ceil(P.max(1)).astype(int)+2,(W,H))
    if x1<=x0 or y1<=y0:return
    A[:,2]-=(x0,y0)
    if abs(k)<.6: 
        sp=cv2.resize(sp,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);A[:,:2]*=2
    q=cv2.warpAffine(sp,A,(int(x1-x0),int(y1-y0)),flags=cv2.INTER_LINEAR)*al;r=f[y0:y1,x0:x1];r[:]=np.clip(r*(1-q[...,3:]/255)+q[...,:3],0,255).astype(np.uint8)
def back(x,s=1.9): x=min(max(x,0),1);return 1+(s+1)*(x-1)**3+s*(x-1)**2
def pop(t,a,d=.38): return back((t-a)/d) if t>a else 0
def arc(T,size,Rr,up=True,sw=13,sp=5):
    f=F(size);w=[f.getlength(c)+sp for c in T];tot=sum(w);cw=int(tot+260);Hh=int(size*2.2+Rr*(1-math.cos(min(1.4,tot/2/Rr))));o=Image.new('RGBA',(cw,Hh),(0,0,0,0));n=int(size*2.4)
    for col,s in((CM,sw),(BR,0)):
        x=-tot/2
        for c,q in zip(T,w):
            th=(x+q/2)/Rr;g=Image.new('RGBA',(n,n),(0,0,0,0));ImageDraw.Draw(g).text((n/2-q/2,n/2+size*.38),c,font=f,fill=col+(255,),anchor='ls',stroke_width=s,stroke_fill=col+(255,))
            g=g.rotate(-math.degrees(th)*(1 if up else -1),resample=Image.BICUBIC);d=Rr*(1-math.cos(th));y=(size+d) if up else (Hh-size-d)
            px,py=int(cw/2+Rr*math.sin(th)-n/2),int(y-n/2);tmp=Image.new('RGBA',o.size,(0,0,0,0));tmp.paste(g,(px,py));o.alpha_composite(tmp);x+=q
    return pm(o)
def label(t,size=72,bg=CM):
    f=F(size);q=f.getlength(t);o=Image.new('RGBA',(int(q+72),112),(0,0,0,0));d=ImageDraw.Draw(o);d.rounded_rectangle([2,2,o.width-3,109],27,fill=bg+(255,));d.text((o.width/2,56),t,font=f,fill=BR+(255,),anchor='mm');return pm(o)
def rabbits():  # 인스타 로고 토끼: 눈 뜬 얼굴 / 윙크
    S=4;im=cv2.imread('/mnt/user-data/uploads/Downloads/yoolmi-ig-logo.jpg');b=cv2.resize(im,None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC);b=cv2.bilateralFilter(b,9,30,8);c=b[80*S:468*S,180*S:480*S].copy();h,w=c.shape[:2]
    m=np.zeros((h+2,w+2),np.uint8);cv2.floodFill(c.copy(),m,(3,3),0,(16,)*3,(16,)*3,4|(255<<8)|cv2.FLOODFILL_MASK_ONLY|cv2.FLOODFILL_FIXED_RANGE);a=255-m[1:-1,1:-1]
    n,l,st,_=cv2.connectedComponentsWithStats(a);l=(l==1+st[1:,4].argmax()).astype(np.uint8)*255;a=cv2.GaussianBlur(cv2.erode(l,np.ones((7,7))),(0,0),1.8)
    q=S/.6/3;p=lambda v:int(v*S/1.8)
    o=c.copy();x0,x1,y0,y1=p(328),p(406),p(455),p(523);bg=np.median(c[p(440):p(452),p(330):p(400)].reshape(-1,3),0)
    mk=np.zeros((h,w),np.float32);cv2.rectangle(mk,(x0,y0),(x1,y1),1,-1);mk=cv2.GaussianBlur(mk,(0,0),5)[...,None];o=(o*(1-mk)+bg*mk).astype(np.uint8)
    ex,ey,rx,ry=p(172),p(508),p(27),p(35);eye=c[ey-ry:ey+ry,ex-rx:ex+rx].astype(np.float32);d=np.zeros(eye.shape[:2],np.float32);cv2.ellipse(d,(rx,ry),(rx-6,ry-6),0,0,360,1,-1);d=cv2.GaussianBlur(d,(0,0),2)[...,None]
    X,Y=p(366),p(508);R=o[Y-ry:Y+ry,X-rx:X+rx];R[:]=(R*(1-d)+eye*d).astype(np.uint8)
    f=lambda z:pm(Image.fromarray(np.dstack([z[:,:,::-1],a])));return f(o),f(c)
def flower():
    im=art('C4a');cx,cy,r=515,735,300;c=im[cy-r:cy+r,cx-r:cx+r];hsv=cv2.cvtColor(c,cv2.COLOR_BGR2LAB).astype(int);g=np.full(c.shape[:2],cv2.GC_BGD,np.uint8);cv2.circle(g,(r,r-10),245,cv2.GC_PR_FGD,-1);cv2.circle(g,(r,r-10),110,cv2.GC_FGD,-1)
    g[(c[...,1]>c[...,2].astype(int)-4)&(g!=cv2.GC_FGD)]=cv2.GC_BGD
    cv2.grabCut(c,g,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK);m=np.isin(g,(1,3)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(15,15)));n,l,st,_=cv2.connectedComponentsWithStats(m);m=(l==1+st[1:,4].argmax()).astype(np.uint8)*255
    b=cv2.resize(c,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC);m=cv2.GaussianBlur(cv2.resize(m,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC),(0,0),2.5);return pm(Image.fromarray(np.dstack([b[:,:,::-1],m])))
def med(k,x=1): i=Image.open(MD+k+'.webp').convert('RGBA');i=i.crop(i.getbbox());return pm(i.resize((int(i.width*x),int(i.height*x)),Image.LANCZOS))
def star(n=90):
    P=[]
    for i in range(8):
        a=i*math.pi/4-math.pi/2;r=(.48 if i%2==0 else .15)*4*n;P.append((2*n+r*math.cos(a),2*n+r*math.sin(a)))
    o=Image.new('RGBA',(4*n,4*n),(0,0,0,0));ImageDraw.Draw(o).polygon(P,fill=(240,180,70,255));return pm(o.resize((n,n),Image.LANCZOS))
RO,RW=rabbits();FL=flower();ST=star();SPR=med('bd-sprout',1.8);SP0=SPR[:int(SPR.shape[0]*.70)];SEED=med('pl-seed2');SOIL=med('pl-soil',2.0);PT=[med('pl-petal1',1),med('pl-petal3',1)]
TT=arc('EL PAÍS DEL HANGUL',104,860);LG=arc('COREANA YOOLMI',104,900,up=False);LB=label('(1) EL PAÍS MARCHITO')
def base(t):
    f=np.full((H,W,3),PK[::-1],np.uint8)  # 율미 표지처럼 가장자리에 작은 그림
    for i,(s,x,y,k,r) in enumerate([(SPR,150,330,.21,-10),(FL,930,300,.11,12),(PT[0],845,430,.8,30),(FL,120,1610,.10,-14),(SPR,945,1590,.2,10),(PT[1],250,1530,.6,-30),(PT[0],70,1050,.75,-15),(PT[1],1010,1010,.6,25)]):
        put(f,s,x,y+7*math.sin(t*1.6+i*1.7),k,r+3*math.sin(t*1.3+i),.9)
    return f
def rab(f,t,tw,x,y,k,rot=0,al=1): put(f,RW if t>tw else RO,x,y,k,rot,al)
def logo_txt(f,t,a,y=1290,out=9): put(f,LG,540,y,pop(t,a)*(1-ez(seg(t,out,out+.22))))
def spark(f,t,a,x=790,y=760,out=9): put(f,ST,x,y,1.05*pop(t,a,.3)*(1-ez(seg(t,out,out+.2))),20*math.sin((t-a)*3))
_sc=[]
def window(f,cx,cy,R,u=0,al=1):  # 동그란 창 속의 1편 첫 장면. u 0→1 이면 안으로 들어감
    if not _sc:_sc.append(cv2.resize(load('C1a'),(1280,1920),interpolation=cv2.INTER_CUBIC))
    v=ez(min(1,u/.6));k=lerp(.62,1,v);A=np.float32([[k,0,cx-1280*k*lerp(.515,.5,v)],[0,k,cy-1920*k*lerp(.525,.5,v)]]);s=cv2.warpAffine(_sc[0],A,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    m=np.zeros((H,W),np.uint8);cv2.circle(m,(int(cx*16),int(cy*16)),int(R*16),255,-1,cv2.LINE_AA,4);m=m[...,None].astype(np.float32)/255*al;return (f*(1-m)+s*m).astype(np.uint8)
def coverpart(f,t,a,r0=0,go=1.35):  # a: 표지 시작
    if t<a:return f
    u=seg(t,a+go,a+go+.95);e=ez(u);R=lerp(r0,372,back((t-a)/.42,1.2)) if u==0 else lerp(372,1250,e**1.7);f=window(f,540,960,max(R,1),e);o=1-ez(seg(u,0,.25))
    put(f,TT,540,560,pop(t,a+.15),al=o);put(f,LB,540,1446,pop(t,a+.32),al=o);return f
def fA(t):
    f=base(t)
    k=ez(seg(t,2.75,3.0))
    if t<1.25:
        gy=1190;so=1-ez(seg(t,1.0,1.2));put(f,SOIL,540,gy,so)
        if t<.52:u=seg(t,0,.30);put(f,SEED if False else SD,540,lerp(330,gy-38,u*u)-46*abs(math.sin(min(1,max(0,(t-.30)/.2))*math.pi)),1.0,200*u)
        if t>.5:
            p=pop(t,.5,.34)*so;put(f,SP0,540,gy-30-SP0.shape[0]*p/2,p)
    if t>1.0:
        p=pop(t,1.0,.55)*(1-k);put(f,FL,540,900,.98*p,-50*(1-ez(seg(t,1.0,1.6)))+3*math.sin(t*1.5))
        rab(f,t,2.0,540,870,.40*pop(t,1.4)*(1-k))
        logo_txt(f,t,1.62,1430,2.72);spark(f,t,2.02,790,700,2.72)
    return coverpart(f,t,2.85)
def _seed():
    o=Image.new('RGBA',(520,360),(0,0,0,0));d=ImageDraw.Draw(o);P=[(260+225*math.cos(q)*(1),180+125*math.sin(q)*(1-.35*math.cos(q))) for q in np.linspace(0,2*math.pi,90)];d.polygon(P,fill=(205,140,80,255));d.line(P+P[:2],fill=BR+(255,),width=20,joint='curve');d.arc([110,95,330,220],195,260,fill=(236,182,125,255),width=16);return pm(o.resize((130,90),Image.LANCZOS))
SD=_seed()
def _jamo():  # '율미'를 자모 다섯 조각으로
    f=F(640);o=Image.new('L',(1500,900),0);d=ImageDraw.Draw(o);d.text((750,450),'율미',font=f,fill=255,anchor='mm');a=np.array(o);n,l,st,ce=cv2.connectedComponentsWithStats((a>90).astype(np.uint8));L=[]
    for i in range(1,n):
        x,y,w,h,ar=st[i]
        if ar<300:continue
        m=np.where(cv2.dilate((l==i).astype(np.uint8),np.ones((7,7)))>0,a,0)[max(0,y-50):y+h+50,max(0,x-50):x+w+50].astype(np.uint8);hl=cv2.GaussianBlur(cv2.dilate(m,cv2.getStructuringElement(2,(39,39))),(0,0),1.5)
        r=Image.new('RGBA',(m.shape[1],m.shape[0]),CM+(0,));r.putalpha(Image.fromarray(hl));b=Image.new('RGBA',r.size,BR+(0,));b.putalpha(Image.fromarray(m));r.alpha_composite(b)
        L.append((pm(r),x-50+m.shape[1]/2-750,y-50+m.shape[0]/2-450,w,h))
    return L
JM=_jamo()
def order():
    q=sorted(JM,key=lambda j:j[1]);left=[j for j in q if j[1]<0];right=[j for j in q if j[1]>=0];return sorted(left,key=lambda j:j[2])+right
JO=order();KJ=.92
def fB(t):
    f=base(t);T0=[-.3,.14,.32,.56,.74];g=1.42;k=ez(seg(t,2.85,3.1))
    for i,(s,x,y,w,h) in enumerate(JO):
        u=seg(t,T0[i]-.12,T0[i]+.2);Y=lerp(-260,900+y*KJ,u*u)-(34*math.sin(min(1,max(0,(t-T0[i]-.2)/.2))*math.pi) if t>T0[i]+.2 else 0);X=540+x*KJ
        if i==0 and t>=g:continue
        o=ez(seg(t,g,g+.25));put(f,s,X+(x*.5)*o,Y+(y*.4)*o,KJ*(1-.5*o),0,1-o)
    if t>=g:  # ㅇ 이 커져서 로고의 동그라미
        s,x,y,w,h=JO[0];q=back((t-g)/.5,1.1);cx,cy=lerp(540+x*KJ,540,q),lerp(900+y*KJ,960-60*(1-k),q);R=lerp(min(w,h)*KJ/2-14,390,q)
        if t<2.95:
            cv2.circle(f,(int(cx*16),int(cy*16)),int((R+26)*16),CM[::-1],-1,cv2.LINE_AA,4);cv2.circle(f,(int(cx*16),int(cy*16)),int((R+12)*16),BR[::-1],-1,cv2.LINE_AA,4);cv2.circle(f,(int(cx*16),int(cy*16)),int((R-8)*16),(196,226,250),-1,cv2.LINE_AA,4)
            rab(f,t,2.2,540,cy-4,.44*pop(t,1.72)*(1-k));logo_txt(f,t,1.92,1440,2.82);spark(f,t,2.22,770,690,2.82)
    return coverpart(f,t,2.95,390)
def _env():
    im=art('A4b');s=1024/346;P=np.float32([[30.5,244],[259,206.5],[301,336],[72,379]])*s
    # 네 꼭짓점을 실제 그림에서 맞춤
    M_=cv2.getPerspectiveTransform(P,np.float32([[0,0],[1000,0],[1000,600],[0,600]]));return cv2.warpPerspective(im,M_,(1000,600),flags=cv2.INTER_CUBIC)
EV=_env()
def _parts():
    w,h=820,540;cx=w/2
    def poly(P,fill,lw=9,size=(w,h)):
        o=Image.new('RGBA',(size[0]*2,size[1]*2),(0,0,0,0));d=ImageDraw.Draw(o);Q=[(x*2,y*2) for x,y in P];d.polygon(Q,fill=fill+(255,));d.line(Q+Q[:2],fill=BR+(255,),width=lw*2,joint='curve');return o.resize(size,Image.LANCZOS)
    A=(253,241,212);B=(248,230,193);bk=Image.new('RGBA',(w*2,h*2),(0,0,0,0));d=ImageDraw.Draw(bk);d.rounded_rectangle([10,10,w*2-10,h*2-10],44,fill=(238,205,165,255),outline=BR+(255,),width=18);bk=bk.resize((w,h),Image.LANCZOS)
    m=Image.new('L',(w*2,h*2),0);ImageDraw.Draw(m).rounded_rectangle([10,10,w*2-10,h*2-10],44,fill=255);m=m.resize((w,h),Image.LANCZOS)
    fr=Image.new('RGBA',(w*2,h*2),(0,0,0,0));d=ImageDraw.Draw(fr);W2,H2=w*2,h*2
    d.polygon([(10,30),(W2*.53,H2*.56),(10,H2-10)],fill=A+(255,));d.polygon([(W2-10,30),(W2*.47,H2*.56),(W2-10,H2-10)],fill=A+(255,));d.polygon([(10,H2-10),(W2/2,H2*.44),(W2-10,H2-10)],fill=B+(255,))
    d.line([(20,H2-24),(W2/2,H2*.44),(W2-20,H2-24)],fill=BR+(255,),width=14,joint='curve');d.line([(14,34),(W2*.455,H2*.485)],fill=BR+(255,),width=14);d.line([(W2-14,34),(W2*.545,H2*.485)],fill=BR+(255,),width=14)
    d.rounded_rectangle([10,10,W2-10,H2-10],44,outline=BR+(255,),width=18);d.line([(60,19),(W2-60,19)],fill=(0,0,0,0),width=20)
    fr=fr.resize((w,h),Image.LANCZOS);fa=np.array(fr);fa[...,3]=np.minimum(fa[...,3],np.array(m));fr=Image.fromarray(fa)
    fl=poly([(12,8),(w/2,300),(w-12,8)],B,9,(w,320))
    sx,sy=int((511-0)*1024/346*0)+0,0
    return pm(bk),pm(fr),pm(fl)
BK,FR,FP=_parts()
def _seal():  # 당근 도장은 그려 둔 그림에서
    im=art('A4b');cx,cy,r=int(165*2.96),int(296*2.96),100;c=im[cy-r:cy+r,cx-r:cx+r];g=np.full(c.shape[:2],cv2.GC_PR_BGD,np.uint8);hsv=cv2.cvtColor(c,cv2.COLOR_BGR2HSV);g[(hsv[...,1]>125)]=cv2.GC_PR_FGD;cv2.circle(g,(r,r),45,cv2.GC_FGD,-1);yy,xx=np.mgrid[0:2*r,0:2*r];g[np.hypot(xx-r,yy-r)>r-3]=cv2.GC_BGD
    cv2.grabCut(c,g,None,np.zeros((1,65)),np.zeros((1,65)),5,cv2.GC_INIT_WITH_MASK);m=np.isin(g,(1,3)).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(m);m=(l==1+st[1:,4].argmax()).astype(np.uint8);C,_=cv2.findContours(m,0,2);C=[cv2.convexHull(C[0])];m[:]=0;cv2.drawContours(m,C,-1,255,-1)
    return pm(Image.fromarray(np.dstack([cv2.resize(c,None,fx=1.6,fy=1.6,interpolation=cv2.INTER_CUBIC)[:,:,::-1],cv2.GaussianBlur(cv2.resize(m,None,fx=1.6,fy=1.6,interpolation=cv2.INTER_CUBIC),(0,0),1.6)])))
SL=_seal()
def _card():
    o=Image.new('RGBA',(1480,1640),(0,0,0,0));ImageDraw.Draw(o).rounded_rectangle([8,8,1471,1631],70,fill=CM+(255,),outline=(243,190,185,255),width=14);return pm(o.resize((740,820),Image.LANCZOS))
CD=_card()
def _para():
    o=Image.new('RGBA',(400,150),(0,0,0,0));ImageDraw.Draw(o).text((200,75),'Para ti',font=F(92),fill=BR+(255,),anchor='mm');return pm(o)
PR=_para()
def cardbox(f,cx,cy,w,h):  # 초대장 종이: 크기가 바뀌어도 테두리는 그대로
    o=Image.new('RGBA',(W,H),(0,0,0,0));S=2;w,h=int(w),int(h);q=Image.new('RGBA',(w*S,h*S),(0,0,0,0));d=ImageDraw.Draw(q);d.rounded_rectangle([4,4,w*S-5,h*S-5],72,fill=CM+(255,));d.rounded_rectangle([34,34,w*S-35,h*S-35],52,outline=(243,190,185,255),width=8);put(f,pm(q.resize((w,h),Image.LANCZOS)),cx,cy)
LBP=label('(1) EL PAÍS MARCHITO',72,(251,214,207))
def fC(t):
    f=base(t);u=seg(t,0,.28);ey=lerp(420,1180,u*u)-30*math.sin(min(1,max(0,(t-.28)/.2))*math.pi);dn=ez(seg(t,1.75,2.1));ey+=1000*dn;fo=ez(seg(t,.85,1.2))
    r=ez(seg(t,1.17,1.67));z=ez(seg(t,1.75,2.12));b=ez(seg(t,3.05,3.35));o=1-ez(seg(t,3.0,3.2));top=ey-270
    if t<2.2:
        put(f,BK,540,ey)
        if fo>.5: put(f,FP,540,top+8-160*(2*fo-1),1,0,1,-(2*fo-1))
    if t>1.17:
        cy=lerp(lerp(lerp(1200,840,r),930,z),985,b);ck=lerp(.86,1.12,z);g=f.copy();cardbox(g,540,cy,lerp(740*ck,960,b),lerp(820*ck,1330,b))
        if o>0:rab(g,t,2.4,540,cy-60*ck,.40*ck*(.8+.2*o),0,o)
        yb=int(min(H,ey+240)) if t<1.75 else H;f[:yb]=g[:yb]
        if z>0 and o>0:put(f,LG,540,1192,.80*pop(t,2.08),al=o);put(f,ST,775,700,1.05*pop(t,2.42,.3),20*math.sin((t-2.42)*3),o)
    if t<2.2:
        put(f,FR,540,ey)
        if fo<=.5: put(f,FP,540,top+8+160*(1-2*fo),1,0,1,1-2*fo)
        put(f,PR,540,ey+190,1);put(f,SL,540,top+292,.86*(1-ez(seg(t,.72,.87))))
    a=3.2
    if t>a:
        u=seg(t,a+1.75,a+2.7);e=ez(u);R=350*back((t-a)/.42,1.2) if u==0 else lerp(350,1250,e**1.7);f=window(f,540,960,max(R,1),e);q=1-ez(seg(u,0,.25))
        put(f,TT,540,583,.86*pop(t,a+.15),al=q);put(f,LBP,540,1448,pop(t,a+.32),al=q)
    return f
DUR=5.4
FN=dict(A=fA,B=fB,C=fC)
if __name__=='__main__':
    n=sys.argv[1];DUR=6.2 if n=='C' else 5.4
    if len(sys.argv)>2:
        Fm=[cv2.resize(FN[n](float(x)),(270,480),interpolation=cv2.INTER_AREA) for x in sys.argv[3:]]
        while len(Fm)%7:Fm.append(np.zeros_like(Fm[0]))
        cv2.imwrite(sys.argv[2],np.vstack([np.hstack(Fm[i:i+7]) for i in range(0,len(Fm),7)]),[1,90])
    else:
        p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-i',f'int{n}.wav','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',f'INT{n}.mp4'],stdin=subprocess.PIPE)
        for i in range(int(DUR*30)):p.stdin.write(FN[n](i/30).tobytes())
        p.stdin.close();p.wait()
