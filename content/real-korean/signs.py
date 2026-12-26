import glob,os
from fontTools.ttLib import TTFont
from PIL import Image,ImageDraw,ImageFont,ImageFilter
os.makedirs('fonts',exist_ok=True)
M={'black':'black-han-sans-korean-400','do':'do-hyeon-korean-400','jua':'jua-korean-400','pen':'nanum-pen-script-korean-400','g9':'gothic-a1-korean-900','g4':'gothic-a1-korean-400'}
for k,v in M.items():
  for x in('','L'):
    p=glob.glob(f'npm/node_modules/@fontsource/*/files/{v.replace("korean","latin") if x else v}-normal.woff2')[0]
    f=TTFont(p);f.flavor=None;f.save(f'fonts/{k}{x}.ttf')
N='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
import subprocess
n=subprocess.run("fc-list | grep -i 'NotoSansCJK-B' | head -1 | cut -d: -f1",shell=True,capture_output=True,text=True).stdout.strip() or N
def F(k,s,l=0):
    return ImageFont.truetype(n,s,index=1) if k=='noto' else ImageFont.truetype(f"fonts/{k}{'L' if l else ''}.ttf",s)
def runs(t):
    o=[]
    for c in t:
        l=ord(c)<0x1100
        if o and o[-1][1]==l:o[-1][0]+=c
        else:o.append([c,l])
    return o
def wid(t,k,s): return sum(F(k,s,l).getlength(a) for a,l in runs(t))
def T(d,xy,t,k,s,fill,anchor='mm'):
    if k=='noto':return d.text(xy,t,font=F(k,s),fill=fill,anchor=anchor)
    x,y=xy;w=wid(t,k,s);x-= {'l':0,'m':w/2,'r':w}[anchor[0]]
    b=F(k,s).getbbox('가',anchor='ls');yb=y-(b[1]+b[3])/2
    for a,l in runs(t):
        f=F(k,s,l);d.text((x,yb),a,font=f,fill=fill,anchor='ls');x+=f.getlength(a)
def fit(t,k,w,h):
    s=int(h)
    while s>8 and wid(t,k,s)>w:s-=3
    return s
def sign(name,t,bg,fg,k='black',size=(1600,240),sub=None,edge=None):
    im=Image.new('RGB',size,bg);d=ImageDraw.Draw(im);w,h=size
    if edge:d.rectangle((0,0,w-1,h-1),outline=edge,width=12)
    if sub:
        s=fit(t,k,w*.62,h*.66);T(d,(w*.38,h*.5),t,k,s,fg);T(d,(w*.84,h*.5),sub,'noto',fit(sub,'noto',w*.24,h*.26),fg)
    else:T(d,(w/2,h/2),t,k,fit(t,k,w*.86,h*.66),fg)
    im.save(f'tex/{name}.png')
def vert(name,t,bg,fg,k='jua',size=(260,900)):
    im=Image.new('RGB',size,bg);d=ImageDraw.Draw(im);w,h=size;n_=len(t);c=min(w*.78,h*.9/n_)
    for i,ch in enumerate(t):T(d,(w/2,h/2+(i-(n_-1)/2)*c*1.08),ch,k,int(c),fg)
    d.rectangle((0,0,w-1,h-1),outline='#ffffff',width=6);im.save(f'tex/{name}.png')
sign('cafe','달빛 카페','#7a5236','#fff3d6','jua');sign('snack','토끼 분식','#e07a62','#fffaf0','jua',sub='떡볶이 · 김밥')
sign('cvs','하루 편의점','#6fa287','#fffdf5','jua',sub='24시간');sign('book','하늘 서점','#5f86a8','#fffaf0','jua');sign('bread','봄빛 빵집','#f8e3b4','#7a5236','jua')
sign('pharm','약국','#fffaf0','#4e9a5c','jua');sign('flower','꽃집','#f6ead9','#b4466a','jua');sign('laundry','세탁소','#7fa6c9','#fff','jua')
sign('stat','별 문구점','#f4d36b','#5a3d1e','jua');sign('sing','노래방','#5b1f8f','#ffe96b','black');sign('movie','한빛 극장','#1b1b20','#ffcf5a','black')
for a,t,b,f in [('v1','치과','#fffaf0','#5f86a8'),('v2','태권도','#5f86a8','#fffaf0'),('v3','피아노','#f4d36b','#5a3d1e'),('v4','영어','#e07a62','#fffaf0'),('v5','미용실','#eea0b4','#fffaf0'),('v6','사진관','#2c2c2c','#ffffff'),('v7','한의원','#5a3a1e','#fff0cf'),('v8','카페','#7a5236','#fff3d6'),('v9','분식','#e07a62','#fffaf0'),('v10','서점','#5f86a8','#fffaf0'),('v11','약','#fffaf0','#4e9a5c'),('v12','노래방','#5b1f8f','#ffe96b')]:vert(a,t,b,f)
# 카페 입간판(칠판)
im=Image.new('RGB',(700,1100),'#3f5147');d=ImageDraw.Draw(im);T(d,(350,120),'오늘의 메뉴','pen',130,'#fff3d2')
for i,(a,b) in enumerate([('커피','3,000원'),('우유','2,500원'),('주스','4,000원'),('케이크','5,500원')]):
    T(d,(70,300+i*165),a,'pen',125,'#ffffff','lm');T(d,(640,300+i*165),b,'pen',105,'#ffd98a','rm')
T(d,(350,1000),'어서 오세요!','pen',115,'#f7b7c4');im.save('tex/board.png')
# 분식 메뉴판
im=Image.new('RGB',(1400,700),'#fff7e6');d=ImageDraw.Draw(im);d.rectangle((0,0,1400,110),fill='#e07a62');T(d,(700,55),'메 뉴','black',80,'#fff')
for i,(a,b) in enumerate([('김밥','3,500'),('떡볶이','4,500'),('라면','4,000'),('순대','5,000'),('튀김','4,000'),('우동','5,500')]):
    x=60+(i%2)*690;y=210+(i//2)*180;T(d,(x,y),a,'black',100,'#3a2015','lm');T(d,(x+590,y),b,'do',90,'#d9352b','rm')
im.save('tex/menu.png')
# 지하철
im=Image.new('RGB',(2000,420),'#f5f6f7');d=ImageDraw.Draw(im);d.rectangle((0,330,2000,420),fill='#2f9a4c');d.ellipse((70,50,300,280),fill='#2f9a4c');T(d,(185,163),'2','noto',170,'#fff')
T(d,(380,130),'봄내역','noto',150,'#1c1c1c','lm');T(d,(385,265),'Bomnae Station','noto',62,'#555','lm');d.rounded_rectangle((1420,45,1930,290),30,fill='#f6c728');T(d,(1675,165),'3번 출구','noto',118,'#1c1c1c');im.save('tex/subway.png')
im=Image.new('RGB',(400,700),'#5f86a8');d=ImageDraw.Draw(im);T(d,(200,190),'지하철','noto',105,'#fff');T(d,(200,340),'타는 곳','noto',88,'#fff');T(d,(200,540),'3','noto',240,'#f6c728');im.save('tex/subv.png')
for a,t in [('p1','빵 나왔어요!\n오전 10시'),('p2','1 + 1\n우유'),('p3','책 읽는\n토요일')]:
    im=Image.new('RGB',(500,700),{'p1':'#f7dca6','p2':'#ffef5e','p3':'#cfe3ee'}[a]);d=ImageDraw.Draw(im)
    for i,l in enumerate(t.split('\n')):T(d,(250,260+i*190),l,'jua',fit(l,'jua',430,140),'#3a2a20')
    im.save(f'tex/{a}.png')
