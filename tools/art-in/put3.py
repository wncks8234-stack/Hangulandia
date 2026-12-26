import sys; sys.path.insert(0,'/home/claude')
from cut import *
# 토순이 동작: 한 칸 300×420(화면 134px 높이의 3배), 발 가운데 x=150, 땅 y=408
info={'farm-1':.795,'farm-2':.7845,'farm-3':.7589,'farm-4':.7415,'farm-5':.7726,'farm-6':.795,'farm-7':.7719,'farm-8':.7634,'farm-9':.7787}
nm={'farm-1':'hop','farm-2':'talk','farm-3':'water','farm-4':'pull','farm-5':'joy','farm-6':'ok','farm-7':'idle','farm-8':'rest','farm-9':'star'}
W,Hh=430,450; out={}
def comps(n):
    c=cut(load(n)); lb,k=nd.label(nd.binary_dilation(c[...,3]>20,iterations=3)); L=[]
    ob=nd.find_objects(lb); big=[i for i in range(k) if (lb[ob[i]]==i+1).sum()>9000]; small=[i for i in range(k) if 300<(lb[ob[i]]==i+1).sum()<=9000]
    G={i:[i] for i in big}
    for j in small: # 흙 무더기는 가까운 토순이에게
        cy=ob[j][0].stop; cx=(ob[j][1].start+ob[j][1].stop)/2
        b=min((i for i in big if abs(ob[i][0].stop-cy)<60),key=lambda i:abs((ob[i][1].start+ob[i][1].stop)/2-cx)); G[b].append(j)
    for i in big:
        m=np.isin(lb,[g+1 for g in G[i]]); o=c.copy(); o[...,3]=np.where(m,o[...,3],0); ys,xs=np.where(o[...,3]>20)
        ys2,xs2=np.where((lb==i+1)&(c[...,3]>20)); L.append(dict(o=o,x0=xs.min(),x1=xs.max(),y0=ys.min(),y1=ys.max(),by=ys2.max(),mx=(xs2.min()+xs2.max())/2))
    L.sort(key=lambda d:(d['y1']>420,d['x0'])); return L
for n in info:
    L=comps(n); rows=[[d for d in L if d['y1']<=420],[d for d in L if d['y1']>420]]
    ref=L[0]; std=ref['y1']-ref['y0']
    s=390/ (451*info[n])   # 서 있는 키 약 451px(원본)
    if n=='farm-1': s=390/std
    if n=='farm-9': s*=.84
    if n=='farm-4': s*=.97
    print(n,len(L),'키',std,round(std/info[n]),'배율',round(s,3))
    fr=[]
    for R in rows:
        if not R: continue
        g=max(d['by'] for d in R)
        for d in R:
            # 장화 가운데(아래 40px 갈색)로 가로 맞춤
            a=d['o']; yb=d['by']; seg=a[max(0,yb-30):yb-4]; rd=(seg[...,3]>200)&(seg[...,0].astype(int)-seg[...,2]>70)&(seg[...,0]>140)&(seg[...,0]<225)&(seg[...,1]<110)
            xs=np.where(rd.any(0))[0]; bx=(xs.min()+xs.max())/2 if len(xs) else d['mx']
            fr.append((d,g,bx))
    if n=='farm-4': # 흙 자리로 맞춤
        base=fr[0][2]-fr[0][0]['x0']; fr=[(d,g,d['x0']+base if k<5 else bx) for k,(d,g,bx) in enumerate(fr)]
    F=[]
    for d,g,bx in fr:
        im=Image.fromarray(d['o']); M2=(1/s,0,bx-185/s,0,1/s,g-440/s)
        # 고운 축소
        big=im.transform((W*2,Hh*2),Image.AFFINE,(.5/s,0,bx-185/s,0,.5/s,g-440/s),Image.BICUBIC) if s<1 else im.transform((W,Hh),Image.AFFINE,M2,Image.BICUBIC)
        F.append(big.resize((W,Hh),Image.LANCZOS))
    S=Image.new('RGBA',(W*len(F),Hh),(0,0,0,0))
    for k,f in enumerate(F): S.paste(f,(k*W,0)); 
    S.save(M+f'fm-{nm[n]}.webp',quality=86,method=6); out[nm[n]]=S
Z=Image.new('RGB',(W*3,Hh*9//2),(150,190,220)); y=0
for k,S in out.items(): t=S.resize((S.width//2,S.height//2)); Z.paste(t,(0,y),t); y+=Hh//2
Z.save('/tmp/s.png')
# 풍경
for i,k in enumerate(['ss','lh','ge','nt'],1):
    a=load(f'farm-bg-{i}')[:,:768]; h=np.hstack([a[:384],a[384:768]]).astype(float)
    if i<4:
        near=h.min(2)>=247; lb,_=nd.label(near); ids=set(np.unique(lb[0]))-{0}; sky=np.isin(lb,list(ids))
    else: near=h.min(2)>=200; lb,_=nd.label(near); sky=np.isin(lb,list(set(np.unique(lb[0]))-{0}))
    al=1-cv2.GaussianBlur(nd.binary_dilation(sky,iterations=1).astype('float32'),(3,3),.8); al[nd.binary_erosion(sky,iterations=2,border_value=1)]=0
    o=np.dstack([h,al*255]).round().clip(0,255).astype('uint8'); L,Rr=h[-1,0],h[-1,-1]; print(k,[int((al[:,x]<.5).sum()) for x in (0,767,768,1535)])
    Image.fromarray(o).save(M+f'fm-hill-{k}.webp',quality=86,method=6)
# 구름 · 해 · 달
def blue(n):
    a=load(n); a=a[:next((y for y in range(a.shape[0]) if a[y,5].min()>240),768)]; b=np.median(a[:6].reshape(-1,3),0); d=np.abs(a.astype(int)-b).max(2)
    c=cut(a,bg=b,tol=34,er=3); return c
c=blue('farm-bg-5'); lb,k=nd.label(c[...,3]>40); B=sorted([s for i,s in enumerate(nd.find_objects(lb),1) if (lb[s]==i).sum()>1500],key=lambda s:(s[0].start>200,s[1].start)); print('구름',len(B))
for i,s in enumerate(B[:5],1): save(bb(c[s]),f'fm-cloud-{i}.webp',w=260)
c=blue('farm-bg-6'); x=560; print(c.shape)
save(bb(c[:,:x]),'fm-sun.webp',w=240); save(bb(c[:,x:]),'fm-moon.webp',w=150)
Z=Image.new('RGB',(1536,1100),(90,110,160)); y=0
for k in ['ss','lh','ge','nt']: i=Image.open(M+f'fm-hill-{k}.webp').convert('RGBA').resize((768,192)); Z.paste(i,(0,y),i); Z.paste(i,(768,y),i); y+=195
x=0
for f in ['cloud-1','cloud-2','cloud-3','cloud-4','cloud-5','sun','moon']: i=Image.open(M+f'fm-{f}.webp').convert('RGBA'); i.thumbnail((210,240)); Z.paste(i,(x,800),i); x+=215
Z.save('/tmp/s2.png')
