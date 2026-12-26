# 재고 그림(2줄: 70%, 30% × 단계 1·2·3) 자르기: python3 cut_stock.py sheet.png drink
import sys,os
sys.path.insert(0,os.path.dirname(__file__))
from cut_sheet import cut
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
f,k=sys.argv[1],sys.argv[2]
it=cut(f);it=sorted(it,key=lambda t:-(t[2]-t[0])*(t[3]-t[1]))[:6];it.sort(key=lambda t:t[1]);rows=[sorted(it[:3],key=lambda t:t[0]),sorted(it[3:],key=lambda t:t[0])]
for suf,row in zip('bc',rows):
  for L,t in zip((1,2,3),row):
    full=Image.open(os.path.join(R,f'assets/media/cf-k2-{k}{L}.webp'));im=t[4];s=full.width/im.width
    im=im.resize((full.width,round(im.height*s)),Image.LANCZOS);im.save(os.path.join(R,f'assets/media/cf-k2-{k}{L}{suf}.webp'),quality=90,method=6);print(k,L,suf,im.size,full.size)
