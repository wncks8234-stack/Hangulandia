import sys; sys.path.insert(0,'/home/claude')
from cut import *
D='/tmp/claude-tool-results/32e06676-27dc-5c32-86c6-435bfae3cbbe/mcp-claude-in-chrome-blob-1798285853'
g=lambda f:np.array(Image.open(D+f+'.png').convert('RGB'))
w=np.vstack([g('444-4bilj3-d9e20b5e')[:768,:852],g('445-daejvc-d185136d')[:768,:852],g('445-83dbbj-ea133a8b')[:310,:852]]); Image.fromarray(w).save(M+'ev-wall.webp',quality=84,method=6)
o=np.array(Image.open('/home/claude/art-in/_evdoor.png'))
# 문짝: 창과 빛 줄을 지운 판
for n,(a,b) in {'a':(83,426),'b':(425,766)}.items():
    p=o[168:1409,a:b].copy(); H,W=p.shape[:2]
    y0,y1=330-168,905-168; src=p[1120-168].copy(); 
    for (u,v) in ((330,905),(965,1030)):
        u-=168;v-=168
        for y in range(u,v):
            t=(y-u)/(v-u); p[y]=(p[u-1]*(1-t)+p[v]*t).round()
    Image.fromarray(p).save(M+f'ev-door-{n}.webp',quality=90,method=6); print(n,p.shape)
# 문틀: 표시판 지우고 안쪽 비우기
f=o[78:].copy()
for x in range(225,626): f[:104,x]=f[:104,222]
inn=f.copy(); mask=np.zeros(f.shape[:2],'uint8')
r=62; x0,x1,y0=82,768,168-78+2
cv2.rectangle(mask,(x0,y0+r),(x1,f.shape[0]),255,-1); cv2.rectangle(mask,(x0+r,y0),(x1-r,y0+r+2),255,-1); cv2.circle(mask,(x0+r,y0+r),r,255,-1); cv2.circle(mask,(x1-r,y0+r),r,255,-1)
f[...,3]=np.where(mask>0,0,f[...,3]); f=f[:-70]; Image.fromarray(f).save(M+'ev-frame.webp',quality=90,method=6); print('틀',f.shape)
b=o[:172,236:614].copy(); Image.fromarray(bb(b)).save('/tmp/box.png')
t=load('ev-tosuni'); d=cut(t,bg=tuple(np.median(t[:6].reshape(-1,3),0)),tol=100,er=2,holes=25); r=d.astype(int); m=(d[...,3]>0)&(np.minimum(r[...,0],r[...,2])-r[...,1]>70); print('분홍',m.sum()); lb,k=nd.label(d[...,3]>40)
B=sorted([s for i,s in enumerate(nd.find_objects(lb),1) if (lb[s]==i).sum()>60000],key=lambda s:s[1].start); print(len(B),[(s[1].start,s[1].stop) for s in B])
for s,n in zip(B,('ev-tos-think','ev-tos-point')): save(bb(d[s]),n+'.webp',h=520)
S=Image.new('RGB',(1500,900),(90,110,160)); q=Image.fromarray(f); q.thumbnail((500,860)); S.paste(q,(0,0),q)
for i,n in enumerate(('ev-door-a','ev-door-b','ev-tos-think','ev-tos-point')): q=Image.open(M+n+'.webp').convert('RGBA'); q.thumbnail((330,600)); S.paste(q,(510+i*245,0),q)
S.save('/tmp/s.png')
