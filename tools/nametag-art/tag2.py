import math,base64,io,json
from PIL import Image
O='#6E4426'
S=lambda w,h,b:f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 {w} {h}" preserveAspectRatio="none" width="{w}" height="{h}"><g stroke-linejoin="round" stroke-linecap="round">{b}</g></svg>'
def im(p,box=None,mx=300):
    a=Image.open(p).convert('RGBA');a=a.crop(box) if box else a;a.thumbnail((mx,mx),Image.LANCZOS);f=io.BytesIO();a.save(f,'PNG');return 'data:image/png;base64,'+base64.b64encode(f.getvalue()).decode(),a.size
M='/home/claude/hangulandia/assets/media/'
R={}
sh=lambda x,y,rx,ry=5:f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="rgba(76,96,34,.22)"/>'
# 1 토순이가 안은 판 (앱 그림의 토순이)
u,(iw,ih)=im(M+'tos-f2.webp',None,300)
w,h=196,104
b=sh(98,98,84)+f'<rect x="16" y="50" width="164" height="45" rx="13" fill="#F8D9A6" stroke="{O}" stroke-width="2.8"/><path d="M20 84Q98 92 176 84V86Q174 92 166 92H30Q21 92 20 84Z" fill="#E9B878"/><path d="M27 55H170" stroke="#FDEBCB" stroke-width="3"/><path d="M40 74q22-3 44 0M112 66q20-3 40 0" stroke="#E6BC82" stroke-width="1.8" fill="none"/><rect x="16" y="50" width="164" height="45" rx="13" fill="none" stroke="{O}" stroke-width="2.8"/>'
R['a']=dict(n='토순이가 안은 판',svg=S(w,h,f'<clipPath id="k"><rect width="{w}" height="56"/></clipPath><g clip-path="url(#k)"><image href="{u}" x="106" y="1" width="{80*iw/ih:.0f}" height="80"/></g>'+b+''.join(f'<ellipse cx="{x}" cy="52" rx="8.500" ry="7" fill="#FFFDF8" stroke="{O}" stroke-width="2.300"/><path d="M{x-2} 54v3M{x+2.500} 54v3" stroke="{O}" stroke-width="1.300"/>' for x in(121,155))),w=w,h=h,b=108,x=0,t='left:52px;width:100px;top:52px;line-height:42px;font-size:20px;color:#5A3718',i='left:18px;top:53px;height:36px')
# 2 당근
w,h=190,62
b=sh(96,56,70)+f'<path d="M150 30Q160 6 184 8Q180 20 172 24Q190 24 187 33Q180 40 170 37Q182 46 176 54Q160 54 150 38Z" fill="#8CC152" stroke="#4F7A2A" stroke-width="2.6"/><path d="M156 30Q168 20 176 14M158 33H178M157 36Q166 42 170 47" fill="none" stroke="#5F8A2C" stroke-width="1.6"/><path d="M6 32Q40 8 118 8Q154 8 156 32Q154 54 118 54Q40 55 6 32Z" fill="#FF9A47" stroke="#8A4516" stroke-width="2.8"/><path d="M20 39Q50 49 118 49Q146 49 152 36Q153 52 118 52Q48 53 20 39Z" fill="#EC7F2C"/><path d="M42 19Q70 13 104 13" fill="none" stroke="#FFC48E" stroke-width="4"/><path d="M34 41q8-2 10-7M136 14q3 5 0 9" fill="none" stroke="#D96B1D" stroke-width="2"/>'
R['b']=dict(n='당근',svg=S(w,h,b),w=w,h=h,b=114,x=0,t='left:56px;width:88px;top:9px;line-height:44px;font-size:20px;color:#5A2A08',i='left:24px;top:14px;height:34px')
# 3 하얀 울타리
w,h=236,66;p=''
for k,x in enumerate(range(8,229,24)):
    p+=f'<path d="M{x-7} 62V18L{x} 8L{x+7} 18V62Z" fill="#FFFDF6" stroke="{O}" stroke-width="2.4"/><path d="M{x+3.4} 20V60" stroke="#E6DCCB" stroke-width="3"/>'
b=sh(118,62,112,4)+f'<rect x="2" y="26" width="232" height="9" rx="3" fill="#F4EBDA" stroke="{O}" stroke-width="2.2"/><rect x="2" y="47" width="232" height="8" rx="3" fill="#F4EBDA" stroke="{O}" stroke-width="2.2"/>{p}<rect x="52" y="19" width="132" height="37" rx="11" fill="#FFE9BD" stroke="{O}" stroke-width="2.6"/><path d="M62 24H174" stroke="#FFF7E2" stroke-width="3"/>'
for x,y,c in((20,56,'#FFD34E'),(212,57,'#F7A8B8'),(34,60,'#FFFFFF')):b+=f'<path d="M{x} {y+7}q-7-1-9-6q7 0 9 6q2-6 9-6q-2 5-9 6Z" fill="#8FC24A" stroke="#5F8A2C" stroke-width="1.2"/>'+''.join(f'<circle cx="{x+4.4*math.cos(a*1.257-1.57):.1f}" cy="{y-2+4.4*math.sin(a*1.257-1.57):.1f}" r="3.1" fill="{c}" stroke="{O}" stroke-width="1"/>' for a in range(5))+f'<circle cx="{x}" cy="{y-2}" r="2.5" fill="#E9963A"/>'
R['c']=dict(n='하얀 울타리',svg=S(w,h,b),w=w,h=h,b=120,x=0,t='left:90px;width:86px;top:19px;line-height:37px;font-size:19px;color:#5A3718',i='left:58px;top:21px;height:32px')
# 4 구름
w,h=186,68
c='M34 60Q8 60 8 42Q8 27 24 25Q28 9 48 11Q60 -1 80 7Q98 -2 114 9Q134 3 144 19Q176 17 178 41Q178 60 152 60Z'
b=f'<path d="{c}" fill="#FFFFFF" stroke="#7FA9C9" stroke-width="2.8"/><path d="M12 45Q18 55 36 55H150Q170 55 174 43Q176 58 152 58H34Q14 58 12 45Z" fill="#DCEEFA"/><path d="M34 27Q38 17 50 18M78 13Q88 9 98 13" fill="none" stroke="#EFF8FE" stroke-width="4"/><g fill="#F9BFC9"><ellipse cx="22" cy="46" rx="5" ry="3"/><ellipse cx="164" cy="46" rx="5" ry="3"/></g>'
R['d']=dict(n='폭신 구름',svg=S(w,h,b),w=w,h=h,b=112,x=0,t='left:66px;width:88px;top:14px;line-height:42px;font-size:20px;color:#3F5F7A',i='left:30px;top:17px;height:36px')
# 5 쿠키
w,h=170,60;pts=[]
def sc(cx,cy,rw,rh,n):
    q='';P=[(cx+rw*math.copysign(abs(math.cos(a))**.42,math.cos(a)),cy+rh*math.copysign(abs(math.sin(a))**.42,math.sin(a))) for a in [2*math.pi*k/n for k in range(n)]];return P
def scal(x0,y0,x1,y1,nx,ny,r):
    dx=(x1-x0)/nx;dy=(y1-y0)/ny;d=f'M{x0} {y0}'
    for k in range(nx):d+=f'a{dx/2:.2f} {r} 0 0 1 {dx:.2f} 0'
    for k in range(ny):d+=f'a{r} {dy/2:.2f} 0 0 1 0 {dy:.2f}'
    for k in range(nx):d+=f'a{dx/2:.2f} {r} 0 0 1 {-dx:.2f} 0'
    for k in range(ny):d+=f'a{r} {dy/2:.2f} 0 0 1 0 {-dy:.2f}'
    return d+'Z'
b=sh(85,56,72,4)+f'<path d="{scal(9,8,161,52,13,4,5)}" fill="#E8B46C" stroke="#8A5424" stroke-width="2.6"/><path d="M14 47H156V51Q155 54 150 54H20Q14 54 14 47Z" fill="#D2954A"/><rect x="17" y="12" width="136" height="35" rx="12" fill="#FFF4E0" stroke="#D9A866" stroke-width="1.8"/><path d="M27 17H140" stroke="#FFFFFF" stroke-width="3.4"/>'+''.join(f'<rect x="{x}" y="{y}" width="6" height="2.6" rx="1.3" transform="rotate({r} {x+3} {y+1})" fill="{c}"/>' for x,y,r,c in((140,20,30,'#F48FA4'),(144,36,-40,'#7CC6E8'),(130,41,10,'#F2C14E'),(56,42,-15,'#8FCB6B')))
R['e']=dict(n='아이싱 쿠키',svg=S(w,h,b),w=w,h=h,b=116,x=0,t='left:54px;width:84px;top:12px;line-height:35px;font-size:20px;color:#7A4720',i='left:20px;top:13px;height:33px')
# 6 두루마리
w,h=200,62
def rod(x):return f'<rect x="{x-6}" y="7" width="12" height="46" rx="4" fill="#C98A50" stroke="{O}" stroke-width="2.6"/><path d="M{x-2} 12V48" stroke="#E7B27C" stroke-width="2.6"/><rect x="{x-4}" y="1" width="8" height="8" rx="3" fill="#F2C24E" stroke="{O}" stroke-width="2.2"/><rect x="{x-4}" y="51" width="8" height="8" rx="3" fill="#F2C24E" stroke="{O}" stroke-width="2.2"/>'
b=sh(100,59,88,3)+f'<path d="M14 12Q100 6 186 12V48Q100 54 14 48Z" fill="#FFF6DF" stroke="{O}" stroke-width="2.6"/><path d="M22 17Q100 11 178 17M22 43.500Q100 49 178 43.500" fill="none" stroke="#E5B7A8" stroke-width="1.8"/><path d="M22 13V47M178 13V47" stroke="#EAD7B4" stroke-width="5"/>{rod(12)}{rod(188)}'
R['f']=dict(n='두루마리',svg=S(w,h,b),w=w,h=h,b=115,x=0,t='left:74px;width:92px;top:9px;line-height:42px;font-size:20px;color:#5A3718',i='left:36px;top:12px;height:36px')
# 7 깃발 줄 (글자마다 깃발)
w,h=224,76;f='';import numpy as np
cs=['#FBD5DC','#FFE39A','#CDE9B8','#BFE1F5'];y=lambda x:16+22*(1-((x-112)/100)**2)
xs=[52,92,132,172]
for x,c in zip(xs,cs):f+=f'<path d="M{x-18} {y(x-18):.1f}L{x+18} {y(x+18):.1f}L{x+17} {y(x)+27:.1f}L{x} {y(x)+36:.1f}L{x-17} {y(x)+27:.1f}Z" fill="{c}" stroke="{O}" stroke-width="2.3"/>'
pole=lambda x:f'<rect x="{x-3.5}" y="8" width="7" height="64" rx="3" fill="#D99A5B" stroke="{O}" stroke-width="2.2"/><circle cx="{x}" cy="7" r="5" fill="#F9CE4C" stroke="{O}" stroke-width="2.2"/><path d="M{x} 74q-8-1-9-9q7 2 9 9q2-7 9-8q-1 7-9 8Z" fill="#8FC24A" stroke="#5F8A2C" stroke-width="1.2"/>'
b=f+f'<path d="M'+'L'.join(f'{x} {y(x):.1f}' for x in range(12,213,8))+f'" fill="none" stroke="{O}" stroke-width="2.6"/>'+pole(12)+pole(212)
R['g']=dict(n='깃발 줄',svg=S(w,h,b),w=w,h=h,b=102,x=0,t='flags',i=f'left:{52-15}px;top:{y(52)+1:.0f}px;height:29px',xs=xs[1:],ys=[y(x) for x in xs[1:]])
# 8 화분
w,h=196,84
b=sh(98,79,66)+f'<path d="M30 28L44 74Q46 80 54 80H142Q150 80 152 74L166 28Z" fill="#E88F62" stroke="#7D3F22" stroke-width="2.8"/><path d="M136 30H164L151 74Q149 78 142 78H122Q134 60 136 30Z" fill="#D2764A"/><path d="M48 38L57 70" stroke="#F6B48F" stroke-width="5"/><rect x="18" y="6" width="160" height="24" rx="9" fill="#F0A075" stroke="#7D3F22" stroke-width="2.8"/><path d="M28 12H166" stroke="#FACBAF" stroke-width="3.600"/><rect x="52" y="37" width="94" height="33" rx="10" fill="#FFF6E4" stroke="#7D3F22" stroke-width="2.200"/>'
R['h']=dict(n='이름 화분',svg=S(w,h,b),w=236,h=92,b=88,x=0,t='left:98px;width:74px;top:41px;line-height:36px;font-size:20px;color:#6B3518',i='left:70px;top:44px;height:30px')
json.dump(R,open('/tmp/t/m/w/tag2.json','w'))
