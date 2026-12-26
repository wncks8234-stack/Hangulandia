import sys; sys.path.insert(0,'/home/claude')
from cut import *
a=np.vstack([load('ev-door_a'),load('ev-door_b')]); c=cut(a,bg=(255,0,255),tol=90,er=2)
# 분홍 물 빼기
r=c.astype(int); m=(c[...,3]>0)&(np.minimum(r[...,0],r[...,2])-r[...,1]>40); print('분홍 남음',m.sum()); 
ys,xs=np.where(c[...,3]>20); print('문 자리',xs.min(),xs.max(),ys.min(),ys.max())
o=bb(c); Image.fromarray(o).save('/home/claude/art-in/_evdoor.png'); print(o.shape)
# 선 위치
g=o[...,:3].astype(int).sum(2); y=700; row=g[y]; print('어두운 선 x',[x for x in range(o.shape[1]) if row[x]<330 and o[y,x,3]>200])
x=o.shape[1]//4; col=g[:,x]; print('선 y',[y for y in range(o.shape[0]) if col[y]<330 and o[y,x,3]>200])
t=load('ev-tosuni'); d=cut(t,bg=tuple(np.median(t[:6].reshape(-1,3),0)),tol=90,er=2); lb,k=nd.label(d[...,3]>40)
B=sorted([s for i,s in enumerate(nd.find_objects(lb),1) if (lb[s]==i).sum()>20000],key=lambda s:s[1].start); print(len(B))
for s,n in zip(B,('ev-tos-think','ev-tos-point')): print(save(bb(d[s]),n+'.webp',h=560))
w=load('ev-wall'); w=np.rot90(w[:int(852*.5547)],-1); print(w.shape); Image.fromarray(w).save('/home/claude/art-in/_evwall.png')
S=Image.new('RGB',(1500,900),(90,110,160)); S.paste(Image.fromarray(o).resize((o.shape[1]*860//o.shape[0],860)),(0,0),Image.fromarray(o).resize((o.shape[1]*860//o.shape[0],860))); S.paste(Image.fromarray(w).resize((410,888)),(560,0))
for i,n in enumerate(('ev-tos-think','ev-tos-point')): q=Image.open(M+n+'.webp').convert('RGBA'); S.paste(q,(990+i*240,0),q.resize(q.size))
S.save('/tmp/s.png')
