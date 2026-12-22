# 캐릭터 6자세 시트 → assets/media/onb-<이름>-<자세>.webp (높이 420): python3 cut_onb.py sheet.png 이름
import sys,os
sys.path.insert(0,os.path.dirname(__file__))
from cut_sheet import cut
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
f,nm=sys.argv[1],sys.argv[2]; P=['hi','point','talk','wow','joy','think']
it=sorted(sorted(cut(f),key=lambda t:-(t[2]-t[0])*(t[3]-t[1]))[:6],key=lambda t:t[0])
H=420
for p,t in zip(P,it):
  im=t[4]; im=im.resize((round(im.width*H/im.height),H),Image.LANCZOS)
  im.save(os.path.join(R,f'assets/media/onb-{nm}-{p}.webp'),quality=90,method=6); print(nm,p,im.size)
