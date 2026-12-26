import sys,numpy as np,cv2
from PIL import Image
def bgmask(a,thr=238):
    white=(a[:,:,:3].min(2)>=thr).astype(np.uint8)
    h,w=white.shape;m=np.zeros((h+2,w+2),np.uint8);ff=white.copy()*255
    for x in range(w):
        for y in (0,h-1):
            if ff[y,x]==255:cv2.floodFill(ff,m,(x,y),128)
    for y in range(h):
        for x in (0,w-1):
            if ff[y,x]==255:cv2.floodFill(ff,m,(x,y),128)
    return ff==128
def alpha(a):
    bg=bgmask(a);al=np.where(bg,0,255).astype(np.uint8)
    al=cv2.GaussianBlur(al,(3,3),0);al[bg&(cv2.erode((~bg).astype(np.uint8),np.ones((3,3)))==0)]=0
    return np.dstack([a[:,:,:3],al])
def comps(rgba,minarea,k):
    fg=(rgba[:,:,3]>0).astype(np.uint8);fg=cv2.dilate(fg,np.ones((k,k),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(fg)
    out=[(st[i][0],st[i][1],st[i][2],st[i][3]) for i in range(1,n) if st[i][4]>minarea]
    return out
src,mode,k=sys.argv[1],sys.argv[2],int(sys.argv[3])
a=np.array(Image.open(src).convert('RGB'))
rgba=alpha(a)
if mode=='one':
    ys,xs=np.where(rgba[:,:,3]>0);x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
    Image.fromarray(rgba[y0:y1+1,x0:x1+1]).save(sys.argv[4],quality=88);print(x1-x0,y1-y0)
else:
    bx=comps(rgba,3000,k);bx.sort(key=lambda b:(round((b[1]+b[3]/2)/300),b[0]))
    for i,(x,y,w,h) in enumerate(bx):
        Image.fromarray(rgba[y:y+h,x:x+w]).save(f'{sys.argv[4]}{i+1}.webp',quality=88);print(i+1,x,y,w,h)
