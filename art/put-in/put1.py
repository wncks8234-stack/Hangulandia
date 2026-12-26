import sys; sys.path.insert(0,'/home/claude')
from cut import *
# 책 표지: 새싹 초록 네모 지우기 → 돌리기
for k in ['LH','SS','GE']:
    a=load('cover-'+k)
    if k=='SS':
        m=np.zeros(a.shape[:2],'uint8'); cv2.rectangle(m,(822,518),(888,634),255,-1)
        # 같은 가죽 자리(왼쪽)를 덮음
        src=a[518-0:634+1,740:740+67].copy() 
        a[518:635,822:889]=src
        b=np.zeros_like(m); cv2.rectangle(b,(819,515),(891,637),255,5); a=cv2.inpaint(a,b,4,cv2.INPAINT_TELEA)
    o=bb(cut(a)); o=np.rot90(o,-1); print(k,o.shape,save(o,f'bk-cover-{k}.webp',w=640))
# 캠프 집
H={'camp-tent-1':(900,[]),'camp-tent-3':(920,[(500,180),(400,180),(365,230),(533,230),(700,380),(200,380)]),'camp-tent-3-day':(920,[(400,180),(500,180),(365,230),(533,230),(700,380),(200,380)]),'camp-treehouse-1':(860,[]),'camp-treehouse-3':(900,[]),'camp-treehouse-3-day':(900,[]),'camp-petalhouse-1':(860,[]),'camp-petalhouse-3':(900,[]),'camp-petalhouse-4':(900,[]),'camp-petalhouse-4-day':(900,[])}
def lit(o):
    """어두운 창 · 문 안 · 등을 노란 빛으로"""
    r=o.astype(float); h=cv2.cvtColor(o[...,:3],cv2.COLOR_RGB2HSV).astype(int); R,G,B=[r[...,i] for i in range(3)]
    return r,h
for n,(w,hs) in H.items():
    a=load(n); c=cut(a)
    if hs:
        near=(a.min(2)>=244); lb,_=nd.label(near)
        # 줄 사이 흰 칸
        S=[(498,177),(400,180),(366,227),(533,227),(680,300),(230,300)]
        ids=set()
        for x,y in S:
            q=lb[y-12:y+13,x-12:x+13]; q=q[q>0]
            if len(q): ids.add(np.bincount(q).argmax())
        mask=np.isin(lb,list(ids-{0})); mask=nd.binary_dilation(mask,iterations=1); c[...,3]=np.where(mask,0,c[...,3]); print(n,'구멍',mask.sum())
    ys,xs=np.where(c[...,3]>8); box=(ys.min(),ys.max()+1,xs.min(),xs.max()+1)
    if n.endswith('-day'): box=BX   # 밤 그림과 같은 자리
    BX=box; o=c[box[0]:box[1],box[2]:box[3]]
    print(n,save(o,n.replace('-3-day','-day').replace('-4-day','-day')+'.webp',w=w,q=86))
# 아이콘
c=cut(load('icons8'),hs=[(551,137)]); lb,k=nd.label(nd.binary_dilation(c[...,3]>20,iterations=4))
B=sorted([s for i,s in enumerate(nd.find_objects(lb),1) if (lb[s]==i).sum()>3000],key=lambda s:(s[0].start>250,s[1].start)); print(len(B))
for s,nm in zip(B,'map bag can basket cafe book note flask'.split()):
    o=bb(c[s]); print(nm,o.shape,save(o,f'ic8-{nm}.webp',h=min(o.shape[0],220)))
# 이름판
P={'tag-1':['wood','postall','cookie','scroll'],'tag-2':['cloud','pot','pole','f1','f2','f3','f4','pole2']}
for n,L in P.items():
    c=cut(load(n),tol=14); lb,k=nd.label(c[...,3]>20)
    B=sorted([s for i,s in enumerate(nd.find_objects(lb),1) if (lb[s]==i).sum()>1500],key=lambda s:(s[0].start>250,s[1].start)); print(n,len(B),[ (s[1].start,s[0].start,s[1].stop-s[1].start,s[0].stop-s[0].start) for s in B])
    for s,nm in zip(B,L):
        if nm!='pole2': Image.fromarray(bb(c[s])).save(f'/home/claude/art-in/_{nm}.png')
c=bb(cut(load('scroll'))); Image.fromarray(c).save('/home/claude/art-in/_mapscroll.png'); print('scroll',c.shape)
# 카페 바깥
for k in '123':
    a=np.vstack([load(f'cafe-s{k}_a'),load(f'cafe-s{k}_b')]); Image.fromarray(a).resize((720,1080),Image.LANCZOS).save(M+f'cf-cafe-s{k}.webp',quality=88,method=6)
