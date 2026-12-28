# 카페 단계 그림 3장: 원 안에 맞춘 정면 모습. 선 굵기 하나, 색은 앱 카페 그림에서
L='#8A5F3E';W='#F3B669';WD='#E59C4B';CR='#FFF6E4';RO='#B9ADA8';RD='#A39690';GL='#FFE9A8';GR='#C5DE8C';SK='#D8EEF8'
def carrot(x,y,s,rot=20):
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({s})"><path d="M-1-9C-8-16-13-12-9-6M1-9C8-16 13-12 9-6M0-9C-4-19 4-19 0-9" fill="#8CC152" stroke="#6E9A4C" stroke-width="2" stroke-linejoin="round"/><path d="M-8-5Q-9-10 0-10Q9-10 8-5Q6 8 0 15Q-6 8-8-5Z" fill="#F58E3C" stroke="#D9752B" stroke-width="2" stroke-linejoin="round"/></g>'
def sign(x,y,r=15):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{CR}" stroke="{L}" stroke-width="3.6"/>'+carrot(x+.5,y+.6,r/19)
def roof(cx,y,w,h,t):  # cx 가운데, y 처마, w 반너비, h 높이, t 용마루 반너비
    a=f'M{cx-w} {y-7}Q{cx-w*.72} {y-h*.32} {cx-t} {y-h}H{cx+t}Q{cx+w*.72} {y-h*.32} {cx+w} {y-7}Q{cx+w+4} {y+4} {cx+w-7} {y+5}Q{cx} {y-6} {cx-w+7} {y+5}Q{cx-w-4} {y+4} {cx-w} {y-7}Z'
    s=''.join(f'<path d="M{cx+k*t*.62:.1f} {y-h+3}Q{cx+k*w*.40:.1f} {y-h*.45:.1f} {cx+k*w*.50:.1f} {y-3}" fill="none" stroke="{RD}" stroke-width="3.6"/>' for k in(-1,0,1))
    return f'<path d="{a}" fill="{RO}" stroke="{L}" stroke-width="4.2"/>'+s+f'<rect x="{cx-t-5}" y="{y-h-6}" width="{2*t+10}" height="10" rx="5" fill="{RO}" stroke="{L}" stroke-width="3.8"/>'
def lamp(x,y):return f'<path d="M{x} {y-9}V{y-3}" stroke="{L}" stroke-width="3.4"/><rect x="{x-7}" y="{y-3}" width="14" height="15" rx="6.5" fill="{GL}" stroke="{L}" stroke-width="3.6"/>'
def win(x,y,w,h):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="4" fill="{GL}" stroke="{L}" stroke-width="3.6"/><path d="M{x+w/2} {y}V{y+h}" stroke="{L}" stroke-width="2.8"/>'
def door(x,y,w,h):return f'<path d="M{x} {y+h}V{y+5}Q{x} {y} {x+5} {y}H{x+w-5}Q{x+w} {y} {x+w} {y+5}V{y+h}Z" fill="{W}" stroke="{L}" stroke-width="3.6"/><path d="M{x+w/2} {y}V{y+h}" stroke="{L}" stroke-width="2.8"/><rect x="{x+4.5}" y="{y+6}" width="{w/2-8}" height="{h*.42}" rx="2" fill="{CR}"/><rect x="{x+w/2+3.5}" y="{y+6}" width="{w/2-8}" height="{h*.42}" rx="2" fill="{CR}"/>'
def bush(x,y,s=1):return f'<g transform="translate({x} {y}) scale({s})"><path d="M-17 0Q-21-12-10-13Q-6-23 3-17Q14-20 14-10Q21-6 16 0V6H-17Z" fill="#A9CF6B"/></g>'
def wrap(b,hill=150,sky=SK):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" stroke-linejoin="round" stroke-linecap="round"><defs><clipPath id="c"><circle cx="100" cy="100" r="100"/></clipPath></defs><g clip-path="url(#c)"><rect width="200" height="200" fill="{sky}"/><path d="M-5 {hill}Q100 {hill-14} 205 {hill}V205H-5Z" fill="{GR}"/>{b}</g></svg>'
# 1 수레
aw=''.join(f'<path d="M{44+i*22.4:.1f} 78V90a11.2 10 0 0 0 22.4 0V78Z" fill="{"#F9D16E" if i%2==0 else CR}"/>' for i in range(5))
awl=''.join(f'<path d="M{44+i*22.4:.1f} 90a11.2 10 0 0 0 22.4 0" fill="none" stroke="{L}" stroke-width="3.6"/>' for i in range(5))
s1=(f'<path d="M55 88V130M145 88V130" stroke="{L}" stroke-width="7"/>'
 f'<rect x="58" y="92" width="84" height="34" fill="{CR}"/>'
 f'<path d="M56 52H144L156 80H44Z" fill="#F9D16E" stroke="{L}" stroke-width="4.2"/>'+aw+f'<path d="M44 79H156V90M44 79V90" fill="none" stroke="{L}" stroke-width="3.6"/>'+awl+
 # 주스 병 · 잔
 f'<path d="M76 104h20v18a3 3 0 0 1-3 3H79a3 3 0 0 1-3-3Z" fill="#FBA94C" stroke="{L}" stroke-width="3.8"/><path d="M79 104v-4h14v4" fill="{CR}" stroke="{L}" stroke-width="3.6"/>'
 f'<path d="M108 109h16l-2.4 16h-11.2Z" fill="#FBA94C" stroke="{L}" stroke-width="3.6"/><path d="M117 109l3-10" stroke="{L}" stroke-width="3.4"/>'
 f'<rect x="42" y="124" width="116" height="11" rx="5" fill="{W}" stroke="{L}" stroke-width="3.6"/><path d="M49 135H151V158H49Z" fill="{W}" stroke="{L}" stroke-width="3.6"/>'
 +''.join(f'<circle cx="{x}" cy="161" r="15" fill="{CR}" stroke="{L}" stroke-width="4.2"/><circle cx="{x}" cy="161" r="4" fill="{L}"/>' for x in(68,132))+sign(100,146,13.5))
# 2 한옥 카페
s2=(bush(34,157,1)+bush(168,157,1)+f'<rect x="46" y="90" width="108" height="64" fill="{CR}" stroke="{L}" stroke-width="4.2"/>'
 f'<path d="M50 92V152M150 92V152" stroke="{WD}" stroke-width="7"/>'+win(58,110,24,24)+win(118,110,24,24)+door(86,108,28,46)
 +f'<rect x="38" y="152" width="124" height="10" rx="5" fill="{W}" stroke="{L}" stroke-width="3.8"/>'+roof(100,92,76,42,34)+sign(100,88,16))
# 3 이 층 카페
s3=(bush(27,164,.95)+bush(173,164,.95)
 +f'<rect x="60" y="58" width="80" height="44" fill="{CR}" stroke="{L}" stroke-width="4"/>'+win(72,67,20,17)+win(108,67,20,17)
 +f'<rect x="54" y="88" width="92" height="7" rx="3.5" fill="{W}" stroke="{L}" stroke-width="3.4"/>'
 +f'<rect x="42" y="116" width="116" height="48" fill="{CR}" stroke="{L}" stroke-width="4.2"/><path d="M46 118V162M154 118V162" stroke="{WD}" stroke-width="7"/>'
 +win(55,131,25,20)+win(120,131,25,20)+door(86,126,28,38)+f'<rect x="34" y="162" width="132" height="9" rx="4.5" fill="{W}" stroke="{L}" stroke-width="3.8"/>'
 +roof(100,117,80,18,52)+roof(100,58,60,30,26)+lamp(31,130)+lamp(169,130)+sign(100,112,14))
for i,b in enumerate((s1,s2,s3)):open(f's{i+1}.svg','w').write(wrap(b,(156,154,164)[i]))
