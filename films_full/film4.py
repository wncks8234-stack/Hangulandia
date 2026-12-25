from ep import *
# 다른 나라들: 자막 아래에 작게, 박자(0.5초)에 하나씩
PAIS=[['Perú','Chile','Ecuador'],['Venezuela','Bolivia'],['Uruguay','Paraguay']]
def paises(f,t,a,b,y=470,n=66,dy=104,gap=46):
    i=0
    for r,row in enumerate(PAIS):
        g=[glyph(w,n) for w in row];tw=sum(x.shape[1] for x in g)+gap*(len(g)-1);x=(W-tw)/2
        for q in g:put(f,q,x+q.shape[1]/2,y+r*dy,pop(t,a+i*.5),0,1-ez(seg(t,b,b+.35)));x+=q.shape[1]+gap;i+=1
def hello(f,M,im,t):
    x,y=pt(M,im,.5,.36)
    if t<33.5:
        for i,(ch,dx) in enumerate((('안…',-330),('녕…',0),('하세요!',318))):put(f,glyph(ch,112,(214,92,66)),x+dx,y+12*math.sin(t*2.2+i),pop(t,30.8+i*.75,33.2),5*math.sin(t*1.5+i))
def seat(f,M,im,t):motes(f,t,10,6,(100,500,980,1500),(170,220,255),.4,16,(3,7))
def cl(f,M,im,t):petals(f,t,4,5,.8*seg(t,38.1,39.1),40,60)
def ask(f,M,im,t):
    x,y=pt(M,im,.32,.44);put(f,bubble('한국어…?',86,-1),max(400,x+100),y-50,pop(t,46.8,48.8))
def bag(f,M,im,t):x,y=pt(M,im,.74,.66);glow(f,x,y,260+16*math.sin(t*3),(120,215,255),.35*seg(t,49.3,49.9))
# 120박자 곡(m4_7) 기준: 12초 첫 나라, 38초 한글란디아
def seat2(f,M,im,t):seat(f,M,im,t);paises(f,t,21.6,26.0)
shots=[S(0,'E4a',(.5,.5,1.0),(.45,.55,1.12),0),S(3.6,[(3.6,'E4b_2'),(6.0,'E4c',.35)],(.5,.5,1.0),(.5,.54,1.12),.5,seat),
S(8.6,'B4a2',(.46,.5,1.0),(.54,.5,1.06),.45),S(10.1,'E4d',(.5,.5,1.10),(.52,.46,1.0),.45),
S(12.1,'E4e',(.5,.5,1.0),(.5,.53,1.08),.3),S(15.1,'E4f',(.5,.5,1.0),(.5,.53,1.08),.3),S(18.1,'E4g',(.5,.5,1.0),(.5,.53,1.08),.3),
S(21.1,[(21.1,'E4h'),(26.4,'E4i',.35)],(.5,.5,1.0),(.5,.53,1.08),.4,seat2),S(30.1,[(30.1,'E4j'),(33.3,'E4k',.22)],(.5,.5,1.0),(.5,.53,1.08),.45,hello),
S(35.6,[(35.6,'E4l'),(38.1,'E4m',.6)],(.5,.5,1.0),(.5,.46,1.12),.45,cl),S(42.1,'E4n',(.5,.5,1.06),(.5,.48,1.0),.6,lambda f,M,im,t:petals(f,t,5,3,.8,40,60)),
S(45.8,'E4o',(.5,.5,1.0),(.5,.5,1.05),.5,ask),S(49.2,'E4p',(.5,.5,1.05),(.55,.53,1.12),.25,bag)]
caps=[C(.8,5.4,[('En este avión hay',83),('muchos asientos vacíos.',83)],dark=True),title(2.2,5.4),C(6.1,8.4,[('Hoy vamos a buscar',83),('a los amigos.',90,'h')],dark=True),
C(12.4,14.8,[('Desde México,',93)]),C(15.4,17.8,[('desde Colombia,',93)]),C(18.4,20.7,[('desde Argentina…',93)]),C(21.3,26.0,[('…y también desde',83)]),C(26.7,29.7,[('Los asientos',83),('se van llenando.',90,'h')]),
C(38.4,41.7,[('¡Miren!',88),('¡Es Hangulandia!',98,'h')]),C(46.0,48.8,[('¿Y cómo se aprende',83),('coreano?',93,'h')]),C(49.4,51.2,[('Eso… en la próxima.',86)]),endcap(52.0)]
if __name__=='__main__':film('E4',shots,caps,51.3)
