# 한 줄 시트를 잘라 이름대로 저장, 폭을 게임 크기에 맞춤: python3 cut_row.py sheet.png 폭px 이름1 이름2 ...
import sys,os
sys.path.insert(0,os.path.dirname(__file__))
from cut_sheet import cut
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
f,W=sys.argv[1],int(sys.argv[2]);names=sys.argv[3:]
it=sorted(sorted(cut(f),key=lambda t:-(t[2]-t[0])*(t[3]-t[1]))[:len(names)],key=lambda t:t[0])
for n,t in zip(names,it):
  im=t[4];im=im.resize((W,round(im.height*W/im.width)),Image.LANCZOS);im.save(os.path.join(R,f'assets/media/cf-k2-{n}.webp'),quality=90,method=6);print(n,im.size)
