import base64
from playwright.sync_api import sync_playwright
D='/home/claude/hangulandia/assets/media/cf-r-'
from PIL import Image
import io
def b64(n):
    b=io.BytesIO();Image.open(D+n).convert('RGBA').save(b,'PNG');return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
ln='#D39A66';ol='#A5693E';pa='#FFF3E6';fr='#F3C295'
def grid(xs,ys,x0,x1,y0,y1,w): return ''.join(f'<path d="M{x} {y0}V{y1}"/>' for x in xs)+''.join(f'<path d="M{x0} {y}H{x1}"/>' for y in ys)
# 문: 위쪽에 문살 창 (아래 나무 판과 손잡이는 그대로)
x0,x1,y0,y1=66,201,72,186
door=f'''<svg xmlns="http://www.w3.org/2000/svg" width="266" height="420"><image href="{b64('door-wood-arch.webp')}" width="266" height="420"/>
<defs><clipPath id="c"><path d="M{x0} {y1}V130Q{x0} {y0} 133.5 {y0}Q{x1} {y0} {x1} 130V{y1}Z"/></clipPath></defs>
<path d="M{x0} {y1}V130Q{x0} {y0} 133.5 {y0}Q{x1} {y0} {x1} 130V{y1}Z" fill="{pa}"/>
<g clip-path="url(#c)" stroke="{ln}" stroke-width="5" fill="none">{grid([88,111,133.5,156,179],[104,126,164],x0,x1,y0,y1,5)}</g>
<path d="M{x0} {y1}V130Q{x0} {y0} 133.5 {y0}Q{x1} {y0} {x1} 130V{y1}Z" fill="none" stroke="#8A5428" stroke-width="4.5" stroke-linejoin="round"/></svg>'''
# 창: 오른쪽 절반에 미닫이 문살, 왼쪽은 하늘
X0,X1,T,B=206,398,29,212   # 기울이기 전 (왼쪽 위 기준), skew -20.05도
win=f'''<svg xmlns="http://www.w3.org/2000/svg" width="420" height="383"><g transform="translate(0,150) skewY(-20.05)">
<rect x="{X0}" y="{T-13}" width="{X1-X0}" height="{B-T+26}" fill="{fr}"/>
<rect x="{X0+16}" y="{T+18}" width="150" height="{B-T-36}" fill="{pa}"/>
<g stroke="{ln}" stroke-width="4.5" fill="none">{grid([X0+40,X0+64,X0+91,X0+118,X0+142],[T+38,T+58,T+125,T+145],X0+16,X0+166,T+18,B-18,4)}</g>
<rect x="{X0+16}" y="{T+18}" width="150" height="{B-T-36}" fill="none" stroke="{ol}" stroke-width="3"/>
<path d="M{X0} {T-13}V{B+13}" stroke="{ol}" stroke-width="4"/></g>
<image href="{b64('win-basic.webp')}" width="420" height="383"/></svg>'''
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':900,'height':500})
    for n,s in(('door-wood-hanji',door),('win-wood-hanji',win)):
        pg.set_content('<body style="margin:0;background:transparent">'+s);pg.wait_for_timeout(200);pg.locator('svg').screenshot(path=f'/tmp/{n}.png',omit_background=True)
W=Image.new('RGB',(1500,900),'#FFF1E4');
for n,x in(('door-wood-hanji',0),('win-wood-hanji',560)):
    m=Image.open(f'/tmp/{n}.png').convert('RGBA');m=m.resize((m.width*2,m.height*2));W.paste(m,(x,0),m)
W.save('/tmp/dwn.png')

from shutil import copy
for n in('door-wood-hanji','win-wood-hanji'): Image.open(f'/tmp/{n}.png').save(D+n+'.webp',quality=94,method=6)
copy(D+'win-basic-m.webp',D+'win-wood-hanji-m.webp')
