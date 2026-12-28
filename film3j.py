# 3편 2부 「주스 주세요」 (12-28). 그림 J1~J9b. 미리 보기: python3 film3j.py /tmp/x.jpg [초…] · 완성: BGM=m3_14s.wav python3 film3j.py go → E3J_v.mp4
from ep import *
KO,ES=88,52
def rich(txt,size,dark=False,wide=900):
    ws=[];hi=False
    for w in txt.split():
        if w[0]=='*':hi=True
        ws.append((w.strip('*'),(GD if dark else HI) if hi else (CR if dark else None)))
        if w[-1]=='*':hi=False
    while F_(size).getlength(' '.join(w for w,_ in ws))>wide:size-=1
    return size,ws
def two(t0,t1,ko,es,y=296,kn=KO,en=ES):
    k=rich(ko,kn);return [Soft(t0,t1,[k],y,.13),Soft(t0+.35,t1,[rich(es,en)],y+int(k[0]*1.24),.08)]
def end3(t0):
    M=lambda n,t,y,d,c=None:Soft(t0+d,60,[(n,ww(t,c))],y,.05,ew=0)
    return [M(84,'1월 1일 씨앗 레벨부터 시작!',700,0,HI),M(50,'El 1 de enero empieza el nivel Semilla',806,.2),M(74,'동영상 강의 · 교재 · 학습 앱',950,.45),M(48,'Videoclases · Material · App de estudio',1044,.6),M(58,'coreanayoolmi.com',1180,.8,HI)]
A=(.5,.5,1.0)
class S(S):  # 색은 맞추지 않음(꽃 피는 장면이 보랏빛이 됨), 자리만 맞춤
    def bake(s,t1):
        s.t1=t1;k0=s.ims[0][1];s.L=[(t,L(k,k0 if k!=k0 else None,False),x) for t,k,x in s.ims]
def sun(f,M,im,t):motes(f,t,14,5,(80,400,1000,1500),(170,225,255),.45,22,(3,7))
def jl(f,M,im,t):x,y=pt(M,im,.33,.66);glow(f,x,y,210+14*math.sin(t*2.2),(90,190,255),.24);sun(f,M,im,t)
def yard(f,M,im,t):petals(f,t,5,4,.7,40,70)
def prac(f,M,im,t):  # 혼자 연습
    yard(f,M,im,t);x,y=pt(M,im,.50,.36)
    for ch,t0,dx,dy in(('주…',17.0,-70,0),('스…',18.5,95,-34)):put(f,glyph(ch,150,(214,92,40)),x+dx,y+dy+7*math.sin(t*2+dx),pop(t,t0,20.9,d=.6),4*math.sin(t*1.5+dx))
def shout(f,M,im,t):
    sun(f,M,im,t)
def bloom(f,M,im,t):
    sun(f,M,im,t)
    if t>27.4:petals(f,t,14,6,seg(t,27.4,28.2),50,120)
def many(f,M,im,t):petals(f,t,8,7,.8,40,90);sun(f,M,im,t)
shots=[S(0,'J1',A,(.45,.54,1.10),0,jl),S(5.0,[(5.0,'J2'),(8.1,'J2b',.22)],(.54,.5,1.0),(.58,.54,1.05),.45,sun),
S(10.6,[(10.6,'J3'),(13.6,'J3b',.22)],(.54,.5,1.0),(.57,.56,1.07),.45,yard),S(16.2,'J4',(.56,.5,1.0),(.56,.52,1.03),.45,prac),
S(21.4,'J5',(.5,.56,1.04),(.5,.60,1.16),.18,shout,ez),S(25.0,[(25.0,'J6'),(27.4,'J6b',.25)],A,(.5,.53,1.08),.3,bloom),
S(31.0,[(31.0,'J7'),(33.6,'J7b',.22)],(.53,.5,1.0),(.52,.54,1.04),.45,sun),S(37.0,'J8',A,(.42,.52,1.08),.45,sun),S(40.0,'J8b',(.5,.52,1.07),A,.4,many),S(43.6,'J8c',A,(.5,.54,1.06),.4,many),
S(46.6,[(46.6,'J9'),(49.4,'J9b',.22)],(.56,.5,1.0),(.58,.54,1.04),.55,yard)]
caps=sum([two(.7,4.7,'이 주스에는 아직 *주인이 없어요.*','Este jugo todavía no tiene dueño.'),two(5.6,10.2,'누가 *자꾸* 쳐다봐요.','Alguien no deja de mirarlo.'),
two(11.2,15.8,'말을 걸고 싶은데, *용기가* 안 나요.','Quiere hablar, pero le falta valor.'),two(16.7,20.9,'그래서 *몰래* 연습해요.','Por eso practica a escondidas.'),
two(21.7,24.7,'*주스 주세요!*','¡Un jugo, por favor!',kn=124,en=62),two(27.7,30.6,'한마디면 *충분해요.*','Con una frase basta.'),two(33.9,36.6,'*맛있어요!*','¡Qué rico!',kn=116,en=62),
two(40.5,46.2,'한마디씩, *자리가* 채워져요.','Frase a frase, se llenan las mesas.'),two(47.3,51.2,'당신의 *첫마디는* 뭐예요?','¿Cuál será tu primera frase?'),end3(52.0)],[])
if __name__=='__main__':film('E3J',shots,caps,51.4,D=56.0,first_dark=False)
