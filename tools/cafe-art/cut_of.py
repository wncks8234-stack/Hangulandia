# 옷별 새 동작 시트(3줄 × 뒷모습·실망·빈 쟁반) 자르기: python3 cut_of.py sheet.png 옷1 옷2 옷3
import sys,os,shutil,json
sys.path.insert(0,os.path.dirname(__file__))
from cut_sheet import cut
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
f=sys.argv[1];O=sys.argv[2:]
it=cut(f);it=sorted(it,key=lambda t:-(t[2]-t[0])*(t[3]-t[1]))[:9]
it.sort(key=lambda t:t[1]);rows=[sorted(it[i*3:i*3+3],key=lambda t:t[0]) for i in range(3)]
ref=Image.open(os.path.join(R,'assets/media/cf-t_back1.webp'));H=ref.height
for o,row in zip(O,rows):
  s=H/max(t[4].height for t in row)
  for p,t in zip(['back1','sad','tray0'],row):
    im=t[4];im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS);HH=round(max(x[4].height for x in row)*s);c=Image.new('RGBA',(im.width,HH),(0,0,0,0));c.alpha_composite(im.convert('RGBA'),(0,HH-im.height));im=c
    im.save(os.path.join(R,f'assets/media/cf-t_{p}-{o}.webp'),quality=90,method=6)
  shutil.copy(os.path.join(R,f'assets/media/cf-t_back1-{o}.webp'),os.path.join(R,f'assets/media/cf-t_back2-{o}.webp'))
p=os.path.join(R,'tools/cafe-src/cafe-world.json');W=json.load(open(p));L=set(W['world'].get('tosNew',[]))|set(O);W['world']['tosNew']=sorted(L);open(p,'w').write(json.dumps(W,ensure_ascii=False,indent=1));print('ok',O)
