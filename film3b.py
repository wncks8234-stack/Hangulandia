# 3편 새 판 (12-25 저녁). 자막: 한국어 크게 + 스페인어 작게. 노래 m3_14s(재즈 트리오, 심벌 대신 브러시)
# 완성: BGM=m3_14s.wav python3 film3b.py go · 새 그림 F3a~F3p, F3q, F3q2(refs/go3v2.json)가 art/에 다 있으면 새 장면, 아니면 옛 그림으로 초안
import film3 as old
from film3 import *
KO,ES=92,54
def rich(txt,size,wide=960):  # *별표* 안은 강조색 (2편과 같은 모양)
    ws=[];hi=False
    for w in txt.split():
        if w[0]=='*':hi=True
        ws.append((w.strip('*'),HI if hi else None))
        if w[-1]=='*':hi=False
    while F_(size).getlength(' '.join(w for w,_ in ws))>wide:size-=1
    return size,ws
def two(t0,t1,ko,es,y=292):
    k=rich(ko,KO);return [Soft(t0,t1,[k],y,.13),Soft(t0+.35,t1,[rich(es,ES)],y+int(k[0]*1.24),.08)]
def place(t0,t1):
    f=lambda n,t,y,d:Soft(t0+d,t1,[(n,ww(t,GD))],y,.12,**DKE)
    return [f(84,'Hangulandia에서',1430,0),f(52,'Desde Hangulandia',1534,.35)]
def end2(t0):
    M=lambda n,t,y,d,c=None:Soft(t0+d,60,[(n,ww(t,c))],y,.05,ew=0)
    return [M(96,'율미와 함께하는 한국어',720,0),M(56,'Curso de coreano con Yoolmi',836,.2),M(76,'강의 · 교재 · 앱',972,.45,HI),M(50,'Lecciones · Material · App',1068,.6,HI)]
caps=sum([two(.6,5.8,'오늘은 아주 *특별한 날이에요.*','Hoy es un día muy especial.'),place(3.4,6.2),two(7.4,10.4,'*첫 손님이* 왔어요.','Llegó el primer cliente.'),
two(11.1,15.4,'그리고 딱 한마디 했어요.','Y dijo una sola frase: “Un jugo, por favor.”'),two(18.3,25.6,'글자가 모이면 *주스가* 되고,','Con letras, se hace un jugo.'),
two(26.6,33.2,'낱말이 모이면 *쿠키가* 돼요.','Con palabras, se hornean galletas.'),two(38.9,41.9,'*정말 맛있대요!*','¡Dice que está riquísimo!'),
two(42.7,45.7,'소문이 *금방* 퍼졌어요.','La noticia corrió rápido.'),two(46.6,51.2,'멀리 있는 친구도 *초대하고 싶어요.*','También quiero invitar a los amigos de lejos.'),end2(52.0)],[])
def let(f,M,im,t):  # 글자가 잔으로 모임
    x,y=pt(M,im,.5,.60)
    for i,(ch,sx,sy,col) in enumerate((('ㅈ',-330,-250,(226,120,52)),('ㅜ',-115,-350,(70,140,110)),('ㅅ',115,-350,(214,92,66)),('ㅡ',330,-250,(196,140,40)))):
        u=ez(seg(t,20.6+i*.3,21.6+i*.3));put(f,glyph(ch,170,col),lerp(x+sx,x,u),lerp(y+sy,y,u)+9*math.sin(t*2.2+i)*(1-u),pop(t,18.3+i*.4,d=.6)*lerp(1,.35,u),7*math.sin(t*1.7+i)*(1-u),1-seg(u,.8,1))
def jus(f,M,im,t):
    x,y=pt(M,im,.5,.33);put(f,glyph('주스',200,(214,92,40)),x,max(y,640),pop(t,23.1,d=.6))
def words(f,M,im,t):
    x,y=pt(M,im,.5,.62)
    for i,(w_,sx,sy,col) in enumerate((('당근',-300,-260,(226,120,52)),('우유',0,-380,(70,130,170)),('설탕',300,-260,(190,110,150)))):
        u=ez(seg(t,28.2+i*.2,29.1+i*.2));put(f,glyph(w_,122,col),lerp(x+sx,x,u),lerp(y+sy,y,u)+8*math.sin(t*2+i)*(1-u),pop(t,26.5+i*.4,d=.6)*lerp(1,.4,u),5*math.sin(t*1.6+i)*(1-u),1-seg(u,.8,1))
R=(.5,.5,1.0);KEYS=['F3'+c for c in 'abcdefghijklmnop']+['F3q','F3q2']
new=[S(0,[(0,'F3a'),(3.4,'F3b',.25)],(.5,.55,1.12),R,0,pet(),ez),S(6.8,'F3c',R,(.52,.54,1.09),.45),S(10.8,'F3d',R,(.5,.51,1.05),.45,say),S(15.7,'F3e',(.5,.51,1.05),(.5,.54,1.12),.25),
S(17.8,'F3f',R,(.5,.51,1.05),.45,let),S(22.5,'F3g',(.5,.51,1.05),(.5,.54,1.11),.27,jus),S(26,'F3h',R,(.5,.52,1.06),.45,words),S(29.8,'F3i',(.5,.53,1.07),R,.45),S(31.9,'F3j',R,(.5,.54,1.07),.4),
S(34.2,[(34.2,'F3k'),(38.3,'F3l',.25)],R,(.5,.55,1.10),.45,yum),S(42.2,'F3m',(.45,.5,1.06),(.55,.5,1.06),.45,pet(3)),S(44.0,[(44.0,'F3q'),(44.9,'F3q2',.15)],R,(.5,.53,1.06),.4),
S(46.2,[(46.2,'F3n'),(48.0,'F3o',.35)],R,(.5,.49,1.06),.5,pet(3))]
need=[k for k in KEYS if k!='F3p' and not os.path.exists(f'art/{k}.png')]
if __name__=='__main__':
    if need:print('초안(옛 그림). 없는 새 그림:',need)
    film('E3',old.shots if need else new,caps,51.3,first_dark=False)
