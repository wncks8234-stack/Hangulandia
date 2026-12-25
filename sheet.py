import cv2,numpy as np,sys
ks=sys.argv[2:];T=[]
for k in ks:
    im=cv2.imread(f'/home/claude/promo/art/{k}.png');h=520;im=cv2.resize(im,(int(im.shape[1]*h/im.shape[0]),h),interpolation=cv2.INTER_AREA);cv2.putText(im,k,(8,30),0,1,(0,0,255),2);T.append(im)
rows=[np.hstack(T[i:i+6]) for i in range(0,len(T),6)];w=max(r.shape[1] for r in rows)
cv2.imwrite(sys.argv[1],np.vstack([cv2.copyMakeBorder(r,0,0,0,w-r.shape[1],cv2.BORDER_CONSTANT) for r in rows]),[1,88])
