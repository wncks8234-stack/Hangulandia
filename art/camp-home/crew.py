"""모닥불 옆 승무원 토순이(12/28 13:40 사장님: 나무집 오른쪽 도토리 바구니 대신) → assets/media/camp-t-crew.webp
   python3 art/camp-home/crew.py    크기와 바닥 그림자를 다른 캠프 토순이와 맞춤"""
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
from cut import cut, load, H
a=load('crew'); o=cut(a,[]); ys,xs=np.where(o[...,3]>8); o=o[ys.min():ys.max()+1,xs.min():xs.max()+1]
h=356; im=Image.fromarray(o).resize((round(o.shape[1]*h/o.shape[0]),h),Image.LANCZOS)
W,HH=im.width+20,h+14; S=np.zeros((HH,W),'float32'); cv2.ellipse(S,(W//2,HH-15),(int(im.width*.47),9),0,0,360,.42,-1); S=cv2.GaussianBlur(S,(0,0),4)
sh=Image.fromarray(np.dstack([np.full((HH,W,3),(48,50,40)),S*255]).astype('uint8')); fg=Image.new('RGBA',(W,HH)); fg.paste(im,(10,2)); sh.alpha_composite(fg)
sh.save(H+'/../../assets/media/camp-t-crew.webp',quality=90,method=6); print(sh.size)
