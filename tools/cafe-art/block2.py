from PIL import Image, ImageDraw, ImageFont
import json
F='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
f=ImageFont.truetype(F,18);fb=ImageFont.truetype(F,28);fs=ImageFont.truetype(F,15)
WALLH=278; Z=84.0          # 1칸 높이 = 84px (게임 좌표 1200×799 기준)
RX,RY,LX,LY=64.2,23.67,-64.2,23.44
def geo(N):
    By=373-(47.11*N-278)/2
    return lambda u,v,z=0:(600+RX*u+LX*v,By+RY*u+LY*v-z)
# 크기 기준표 (카운터 높이=1=84px)
SPEC={ # name: (du,dv,h_cells, 한글)
 'counter':(None,1.0,1.0,'카운터·작업대'),
 'char':(0.55,0.55,1.6,'토순이·다람쥐·곰'),
 'ju':(0.6,0.6,0.5,'착즙기'),
 'ck':(1.0,0.8,0.55,'오븐'),
 'ca':(0.8,0.6,0.55,'케이크 믹서'),
 'table':(0.9,0.9,0.8,'테이블'),
 'chair':(0.6,0.6,0.9,'의자'),
 'show':(1.5,1.0,1.3,'진열장'),
 'plant':(0.6,0.6,0.9,'화분'),
}
def shade(c,k): return tuple(max(0,min(255,int(x*k))) for x in c)
def boxpolys(p,u0,v0,du,dv,h,z0=0):
    P=lambda u,v,z:p(u,v,z+z0)
    return ([P(u0,v0+dv,0),P(u0+du,v0+dv,0),P(u0+du,v0+dv,h),P(u0,v0+dv,h)],
            [P(u0+du,v0,0),P(u0+du,v0+dv,0),P(u0+du,v0+dv,h),P(u0+du,v0,h)],
            [P(u0,v0,h),P(u0+du,v0,h),P(u0+du,v0+dv,h),P(u0,v0+dv,h)])
def drawbox(d,p,u0,v0,du,dv,h,col,z0=0,lab=None,font=None,ol=(70,70,70)):
    l,r,t=boxpolys(p,u0,v0,du,dv,h,z0)
    d.polygon(l,fill=shade(col,.86),outline=ol);d.polygon(r,fill=shade(col,.74),outline=ol);d.polygon(t,fill=col,outline=ol)
    if lab: d.text((sum(q[0] for q in t)/4,sum(q[1] for q in t)/4),lab,font=font or f,fill=(30,30,30),anchor='mm')
def drawchar(d,p,u,v,col,lab=None,labels=True):
    du,dv,hc,_=SPEC['char'];h=hc*Z
    x,y=p(u,v);w=RX*(du+dv)/2
    d.rounded_rectangle([x-w/2,y-h,x+w/2,y],int(w/2),fill=col,outline=(70,70,70),width=2)
    if labels and lab: d.text((x,y-h-12),lab,font=f,fill=(30,30,30),anchor='mm')
def layout(st):
    N=[6.5,7.75,9][st]
    k0=[.5,.7,.8][st];kL=[3.9,4.8,5.6][st];c0=[.8,.9,.9][st];cL=[3.4,4.2,4.7][st]
    L=dict(N=N,work=(k0,0,kL,1.0),counter=(c0,3.0,cL,1.0))
    m=[('ju',k0+0.3,0.2)]
    if st==0: m.append(('ck',k0+kL-1.5,0.1))
    else: m+= [('ck',k0+kL*0.45-0.5,0.1),('ca',k0+kL-1.1,0.2)]
    L['mach']=m
    L['show']=(c0+cL+0.4,3.0) if st>=1 else None
    L['tables']=[[(2.0,5.4),(4.4,5.4)],[(1.6,5.6),(3.8,5.6),(6.0,5.6)],[(3.0,5.6),(6.0,5.6),(3.0,7.8),(6.0,7.8)]][st]
    L['rug']=(2.4,5.0,7.2,8.5) if st==2 else None
    L['plant']=[(N-0.9,N-2.2),(N-0.45,4.55),(N-0.9,4.6)][st]
    L['tos']=(c0+cL*0.55,2.3);L['sq']=(k0+0.35,1.45);L['bear']=(c0+0.4,4.6)
    L['door']=N-1.55;L['win']=max(2.2,.47*N)
    return L
def render(st,labels=True,items=True,people=True,scale=1.0):
    L=layout(st);N=L['N'];p0=geo(N);p=lambda u,v,z=0:tuple(c*scale for c in p0(u,v,z))
    W,H=int(1200*scale),int(799*scale)
    im=Image.new('RGB',(W,H),(255,255,255));d=ImageDraw.Draw(im)
    d.polygon([p(0,0,WALLH),p(N,0,WALLH),p(N,0),p(0,0)],fill=(222,222,222),outline=(120,120,120))
    d.polygon([p(0,0,WALLH),p(0,N,WALLH),p(0,N),p(0,0)],fill=(200,200,200),outline=(120,120,120))
    d.polygon([p(0,0),p(N,0),p(N,N),p(0,N)],fill=(236,236,236),outline=(120,120,120))
    for i in range(int(N)+1):
        d.line([p(i,0),p(i,N)],fill=(215,215,215));d.line([p(0,i),p(N,i)],fill=(215,215,215))
    def wl(v0,v1,z0,z1,col,lab=None):
        pts=[p(0,v0,z0),p(0,v1,z0),p(0,v1,z1),p(0,v0,z1)];d.polygon(pts,fill=col,outline=(90,90,90))
        if labels and lab:d.text((sum(q[0] for q in pts)/4,sum(q[1] for q in pts)/4),lab,font=f,fill=(40,40,40),anchor='mm')
    def wr(u0,u1,z0,z1,col,lab=None):
        pts=[p(u0,0,z0),p(u1,0,z0),p(u1,0,z1),p(u0,0,z1)];d.polygon(pts,fill=col,outline=(90,90,90))
        if labels and lab:d.text((sum(q[0] for q in pts)/4,sum(q[1] for q in pts)/4),lab,font=f,fill=(40,40,40),anchor='mm')
    dv=L['door'];wv=L['win']
    wl(dv-.65,dv+.65,0,160,(170,170,170),'문')
    wl(wv-1.0,wv+1.0,70,180,(185,205,225),'창문')
    wl(.5,1.1,175,225,(180,180,180),'시계')
    k0,_,kL,_=L['work']
    wr(k0+.3,k0+kL-.3,110,240,(230,215,205),'벽 타일' if st else '벽 타일')
    Q=[]
    def q(kind,key,*a,**k):Q.append((key,kind,a,k))
    G=(190,190,190)
    u0,v0,du,dv_=L['work'];q('b',(1,0),u0,v0,du,dv_,Z,G,lab='작업대')
    if items:
        for n,u,v in L['mach']:
            du,dv_,hc,kr=SPEC[n];q('b',(2,u+v),u,v,du,dv_,hc*Z,(150,175,215),z0=Z,lab=kr)
    u0,v0,du,dv_=L['counter'];q('b',(4,0),u0,v0,du,dv_,Z,G,lab='카운터')
    if items and L['show']:
        u,v=L['show'];du,dv_,hc,_=SPEC['show'];q('b',(5,0),u,v,du,dv_,hc*Z,(150,200,220),lab='진열장')
    if items:
        if L['rug']:
            a,b,c,e=L['rug'];d.polygon([p(a,b),p(c,b),p(c,e),p(a,e)],fill=(225,205,205),outline=(150,120,120))
            if labels:d.text(p((a+c)/2,e-.4),'러그',font=f,fill=(110,80,80),anchor='mm')
        for (u,v) in L['tables']:
            du,dv_,hc,_=SPEC['table'];q('b',(6,u+v),u-du/2,v-dv_/2,du,dv_,hc*Z,(205,185,160),lab='테이블')
            cu,cv=u+0.85,v;du2,dv2,hc2,_=SPEC['chair'];q('b',(6,cu+cv),cu-du2/2,cv-dv2/2,du2,dv2,0.5*Z,(225,210,190),lab='의자' if labels else None,font=fs);q('b',(6,cu+cv+0.01),cu+du2/2-0.1,cv-dv2/2,0.1,dv2,hc2*Z,(215,198,175))
        u,v=L['plant'];du,dv_,hc,_=SPEC['plant'];q('b',(6,u+v),u-du/2,v-dv_/2,du,dv_,hc*Z,(150,200,150),lab='화분',font=fs)
    if people:
        for key,lab,col in [('tos','토순이',(255,255,255)),('sq','다람쥐',(230,210,190)),('bear','곰',(200,170,140))]:
            u,v=L[key];q('p',(3,u+v) if key!='bear' else (6,u+v),u,v,col,lab)
    for _,kind,a,k in sorted(Q,key=lambda t:t[0]):
        if kind=='b':
            lab=k.pop('lab',None) if labels else (k.pop('lab',None) and None)
            drawbox(d,p,*a,lab=lab,**k)
        else: drawchar(d,p,*a,labels=labels)
    if labels: d.text((30,24),['1단계 · 바닥 6.5칸','2단계 · 바닥 7.75칸','3단계 · 바닥 9칸'][st],font=fb,fill=(40,40,40))
    return im
if __name__=='__main__':
    for st in range(3):
        render(st).save(f'b2-s{st+1}.png')
        render(st,labels=False,items=False,people=False,scale=1.28).save(f'b2-s{st+1}-room.png')
    ims=[Image.open(f'b2-s{i}.png') for i in (1,2,3)]
    S=Image.new('RGB',(1200*3+40,799),'white')
    for i,im in enumerate(ims):S.paste(im,(i*1220,0))
    S.resize((S.width//2,S.height//2)).save('b2-all.png');print('ok')
