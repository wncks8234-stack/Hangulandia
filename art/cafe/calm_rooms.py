# 12/28 사장님: "벽지·바닥 무늬가 너무 반복돼서 눈이 아파요, 깔끔하게". 방 18개(우드 빼고): 벽 = 단색 + 크고 연한 그림 몇 개, 바닥 = 큰 무늬 + 연한 색 차이
# python3 calm_rooms.py  → cf-r-wm-<테마>1~3.webp(벽 그림), cf-r-fl-*c.webp(잔잔한 바닥). 자리·색은 world.json items.calm
import os,numpy as np,cv2
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));M=R+'/assets/media/cf-r-'
for sheet,themes in(('wall-motifs',['berry','bunsik','candy','castle','cloud','space']),('wall-motifs2',['hanok','winter','beach','gingham','mint','sea']),('wall-motifs3',['forest','library','blossom','circus','mexico','arcade'])):
    a=np.asarray(Image.open(R+'/art/cafe/src/'+sheet+'.png').convert('RGB'));H,W=a.shape[:2]
    _,lb=cv2.connectedComponents((a.min(2)>246).astype(np.uint8),connectivity=4);bg=lb==lb[2,2]
    fg=cv2.morphologyEx((~bg).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))
    g=cv2.dilate(fg,np.ones((9,9)));k,l2,st,ce=cv2.connectedComponentsWithStats(g)
    cell={}
    for i in range(1,k):
        if st[i,4]>900:cell.setdefault((min(5,int(ce[i][1]/(H/6))),min(2,int(ce[i][0]/(W/3)))),[]).append(i)
    for r,t in enumerate(themes):
        for c in range(3):
            m=np.isin(l2,cell[(r,c)])&(fg>0);ys,xs=np.nonzero(m);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
            al=cv2.GaussianBlur(cv2.erode(m.astype(np.uint8),np.ones((3,3))).astype(np.float32),(3,3),0)
            if (t,c)==('bunsik',1):d=np.clip((190-a.max(2).astype(np.float32))/40,0,1)[...,None]*.6;a=(a*(1-d)+np.array((214,186,158))*d).astype(np.uint8)   # 김은 연하게
            o=Image.fromarray(np.dstack([a,(al*255).astype(np.uint8)])[y0:y1,x0:x1],'RGBA');o.save(f'{M}wm-{t}{c+1}.webp',quality=88,method=6);print(t,c+1,o.size)
for n,(mix,base) in {'check-pink':(.5,None),'terrazzo':(.6,None),'candy':(.34,(247,222,201)),'cloud':(.4,None),'space':(.45,None),
 'wood-dark':(.7,(238,200,164)),'sand-deck':(.55,None),'check-cream':(.45,None),'check-mint':(.45,None),'sea':(.6,(212,234,232)),'forest':(.6,None),'library':(.6,None),'blossom':(.6,None),'circus':(.4,(246,214,198)),'mexico':(.55,None),'arcade':(.45,None)}.items():
    f=np.asarray(Image.open(f'{R}/art/cafe/orig-walls/cf-r-fl-{n}.webp').convert('RGB')).astype(np.float32);me=f.reshape(-1,3).mean(0)
    f=(np.array(base) if base else me)+(f-me)*mix;Image.fromarray(np.clip(f,0,255).astype(np.uint8)).save(f'{M}fl-{n}c.webp',quality=92,method=6)
