"""받은 그림을 상자 시트와 겹쳐 검사한다 (매뉴얼 7번).
python3 check_art.py 시트.png 받은그림.png 결과.png [--skip i,j]
상자마다: 너비·높이 비율(그림/상자), 상자 밖 픽셀 비율, 판정. 결과 그림에 파란 상자 선 + 빨간 밖 픽셀."""
import sys,cv2,numpy as np
def boxes(sheet):
    h=cv2.cvtColor(sheet,cv2.COLOR_BGR2HSV)
    g=((h[...,1]<25)&(h[...,2]>90)&(h[...,2]<215)).astype(np.uint8)
    g=cv2.morphologyEx(g,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
    n,l,s,_=cv2.connectedComponentsWithStats(g)
    out=[(i,s[i]) for i in range(1,n) if s[i,4]>3000]
    out.sort(key=lambda t:t[1][0]);return [(l==i).astype(np.uint8) for i,_ in out]
def main(a):
    sheet=cv2.imread(a[0]);res=cv2.imread(a[1]);skip=set()
    if '--skip' in a:skip={int(x) for x in a[a.index('--skip')+1].split(',')}
    if res.shape!=sheet.shape:res=cv2.resize(res,(sheet.shape[1],sheet.shape[0]))
    hs=cv2.cvtColor(res,cv2.COLOR_BGR2HSV)
    ink=((hs[...,2]<235)|(hs[...,1]>40)).astype(np.uint8)
    ink=cv2.morphologyEx(ink,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    B=boxes(sheet);vis=res.copy();ok_all=True;rows=[]
    # assign ink to nearest box by distance transform
    lab=np.zeros(ink.shape,np.int32);dists=[]
    for m in B:dists.append(cv2.distanceTransform(1-m,cv2.DIST_L2,3))
    D=np.stack(dists);near=D.argmin(0)
    for k,m in enumerate(B):
        if k in skip: continue
        obj=(ink>0)&(near==k)&(D[k]<160)
        ys,xs=np.nonzero(m);bx0,bx1,by0,by1=xs.min(),xs.max(),ys.min(),ys.max()
        oy,ox=np.nonzero(obj)
        if len(ox)<50: rows.append((k,'그림 없음',False));ok_all=False;continue
        ox0,ox1,oy0,oy1=np.percentile(ox,.5),np.percentile(ox,99.5),np.percentile(oy,.5),np.percentile(oy,99.5)
        wr=(ox1-ox0)/(bx1-bx0);hr=(oy1-oy0)/(by1-by0)
        mm=cv2.dilate(m,np.ones((13,13),np.uint8))>0
        outside=obj&~mm;orate=outside.sum()/max(1,obj.sum())
        bot=(oy1-by1)/(by1-by0)
        ok=0.85<=wr<=1.12 and 0.85<=hr<=1.12 and orate<0.12  # 바닥선·조금 큰 것은 putBox(contain·아래 맞춤)가 맞춰 줌
        ok_all&=ok
        rows.append((k,f'너비 {wr:.2f} 높이 {hr:.2f} 밖 {orate*100:.1f}% 바닥 {bot*100:+.0f}%',ok))
        vis[outside]=(0,0,255)
        c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE);cv2.drawContours(vis,c,-1,(255,120,0),2)
    cv2.imwrite(a[2],vis)
    for k,t,ok in rows:print(f'상자 {k+1}: {"통과" if ok else "다시"} — {t}')
    print('전체:', '통과' if ok_all else '다시')
if __name__=='__main__':main(sys.argv[1:])
