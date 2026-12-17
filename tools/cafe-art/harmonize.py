# 3D 카페 색 맞추기 (12/17): 방·캐릭터 그림체(채도 중간값 40~90, 테두리 따뜻한 갈색 #7a5236 근처)에 맞춰
# 가구·기계 그림의 채도를 낮추고 테두리 색을 통일. 원본은 tools/cafe-art/orig/ 에 두고 거기서 다시 만듦.
# 쓰는 법: python3 tools/cafe-art/harmonize.py [파일 이름들]   (없으면 cf-k2-* 전부)
import sys,os,glob,shutil,numpy as np,cv2
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ORIG=os.path.join(ROOT,'tools/cafe-art/orig');os.makedirs(ORIG,exist_ok=True)
TARGET_S=95       # 물건 하나의 채도 중간값 목표 (0~255)
LINE=np.array([168,120,88],np.float32)  # 테두리 기준색 #a87858 (12/17: 방 벽·문·카운터 선 밝기에 맞춤, 회색값 ~125)
fs=sys.argv[1:] or sorted(glob.glob(os.path.join(ROOT,'assets/media/cf-k2-*.webp')))
for f in fs:
    o=os.path.join(ORIG,os.path.basename(f))
    if not os.path.exists(o):shutil.copy(f,o)
    a=np.asarray(Image.open(o).convert('RGBA')).copy();rgb=a[...,:3];al=a[...,3]
    hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV).astype(np.float32);m=al>200
    med=np.median(hsv[...,1][m]);k=min(1.0,max(.55,TARGET_S/max(med,1)))
    hsv[...,1]*=k
    # 아주 밝은 반짝임(흰 하이라이트)은 살짝 눌러 플라스틱 광택을 줄임
    hl=(hsv[...,2]>246)&(hsv[...,1]<40);hsv[...,2][hl]=hsv[...,2][hl]*.97
    # 그림 안 진한 그늘(광택 그림체)을 조금 밝게: 방 그림처럼 납작하게
    sh=(hsv[...,2]>=175)&(hsv[...,2]<215);hsv[...,2][sh]=hsv[...,2][sh]*.85+215*.15
    out=cv2.cvtColor(np.clip(hsv,0,255).astype(np.uint8),cv2.COLOR_HSV2RGB).astype(np.float32)
    # 테두리(어두운 픽셀)는 기준 갈색 쪽으로
    v=hsv[...,2];w=np.clip((175-v)/70,0,1)[...,None]*.92
    out=out*(1-w)+LINE*w
    Image.fromarray(np.dstack([out.astype(np.uint8),al])).save(f,quality=90,method=6)
    print(os.path.basename(f),'sat',int(med),'x',round(k,2))
