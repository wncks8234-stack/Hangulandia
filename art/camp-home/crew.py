"""모닥불 옆 승무원 토순이(12/28 13:40 사장님: 나무집 오른쪽 도토리 바구니 대신) → assets/media/camp-t-crew.webp
   python3 art/camp-home/crew.py    크기와 바닥 그림자를 다른 캠프 토순이와 맞춤"""
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
from cut import cut, load, H
a=load('crew'); o=cut(a,[])
# 털색을 친구들과 맞추고(노란 기 줄임), 오돌토돌한 바깥선을 매끈하게
r=o[...,:3].astype('float32'); w=np.clip((r.min(2)-170)/50,0,1)[...,None]; r=r+w*np.array([1,6,9]); al=o[...,3].astype('float32')
al=np.clip((cv2.GaussianBlur(al,(0,0),4)-127)*.045+.5,0,1)*255; e=nd.distance_transform_edt(al>127); lum=r.mean(2)
k=np.clip((9-e)/3,0,1)*(al>0); r=r*(1-k[...,None])+np.array([128,74,40])*k[...,None]
o=np.dstack([r.clip(0,255),al]).round().astype('uint8')
ys,xs=np.where(o[...,3]>8); o=o[ys.min():ys.max()+1,xs.min():xs.max()+1]
h=352; im=Image.fromarray(o).resize((round(o.shape[1]*h/o.shape[0]),h),Image.LANCZOS)
W,HH=im.width+20,h+14; S=np.zeros((HH,W),'float32'); cv2.ellipse(S,(W//2,HH-15),(int(im.width*.47),9),0,0,360,.42,-1); S=cv2.GaussianBlur(S,(0,0),4)
sh=Image.fromarray(np.dstack([np.full((HH,W,3),(48,50,40)),S*255]).astype('uint8')); fg=Image.new('RGBA',(W,HH)); fg.paste(im,(10,2)); sh.alpha_composite(fg)
sh.save(H+'/../../assets/media/camp-t-crew.webp',quality=90,method=6); print(sh.size)
