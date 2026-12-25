from ep import *
# 다른 나라들: 자막 아래에 작게, 박자(0.5초)에 하나씩. 한국어 아래 스페인어
PAIS=[[('페루','Perú'),('칠레','Chile'),('에콰도르','Ecuador')],[('베네수엘라','Venezuela'),('볼리비아','Bolivia')],[('우루과이','Uruguay'),('파라과이','Paraguay')]]
def paises(f,t,a,b,y=545,dy=122,gap=60):
    i=0
    for r,row in enumerate(PAIS):
        g=[(glyph(k,62),glyph(e,42)) for k,e in row];w=[max(q.shape[1] for q in x) for x in g];x=(W-sum(w)-gap*(len(g)-1))/2
        for (k,e),v in zip(g,w):
            p_=pop(t,a+i*.5);o=1-ez(seg(t,b,b+.35));put(f,k,x+v/2,y+r*dy,p_,0,o);put(f,e,x+v/2,y+r*dy+52,p_,0,o);x+=v+gap;i+=1
# 자막: 한국어 크게, 스페인어 아래 작게
def K(t0,t1,ko,es,dark=False,y=300):
    return Soft(t0,t1,[(n,ww(s,(GD if dark else HI) if h else (CR if dark else None))) for s,n,h in ko]+[(54,ww(s,CR if dark else None)) for s in es],y,.08,**(DKE if dark else {}))
def hello(f,M,im,t):
    x,y=pt(M,im,.5,.36)
    if t<33.5:
        for i,(ch,dx) in enumerate((('안…',-330),('녕…',0),('하세요!',318))):put(f,glyph(ch,112,(214,92,66)),x+dx,y+12*math.sin(t*2.2+i),pop(t,30.8+i*.75,33.2),5*math.sin(t*1.5+i))
def seat(f,M,im,t):motes(f,t,10,6,(100,500,980,1500),(170,220,255),.4,16,(3,7))
def cl(f,M,im,t):petals(f,t,4,5,.8*seg(t,38.1,39.1),40,60)
def ask(f,M,im,t):petals(f,t,5,5,.8,40,60)
def bag(f,M,im,t):x,y=pt(M,im,.74,.66);glow(f,x,y,260+16*math.sin(t*3),(120,215,255),.35*seg(t,49.3,49.9))
# 120박자 곡(m4_7) 기준: 12초 첫 나라, 38초 한글란디아
def seat2(f,M,im,t):seat(f,M,im,t);paises(f,t,21.6,26.0)
shots=[S(0,'E4a',(.5,.5,1.0),(.45,.55,1.12),0),S(3.6,[(3.6,'E4b_2'),(6.0,'E4c',.35)],(.5,.5,1.0),(.5,.54,1.12),.5,seat),
S(8.6,'B4a2',(.46,.5,1.0),(.54,.5,1.06),.45),S(10.1,'E4d',(.5,.5,1.10),(.52,.46,1.0),.45),
S(12.1,'E4e',(.5,.5,1.0),(.5,.53,1.08),.3),S(15.1,'E4f',(.5,.5,1.0),(.5,.53,1.08),.3),S(18.1,'E4g',(.5,.5,1.0),(.5,.53,1.08),.3),
S(21.1,[(21.1,'E4h'),(26.4,'E4i',.35)],(.5,.5,1.0),(.5,.53,1.08),.4,seat2),S(30.1,[(30.1,'E4j'),(33.3,'E4k',.22)],(.5,.5,1.0),(.5,.53,1.08),.45,hello),
S(35.6,[(35.6,'E4l'),(38.1,'E4m',.6)],(.5,.5,1.0),(.5,.46,1.12),.45,cl),S(42.1,'E4n',(.5,.5,1.06),(.5,.48,1.0),.6,lambda f,M,im,t:petals(f,t,5,3,.8,40,60)),
S(45.8,'E4o',(.5,.5,1.0),(.5,.5,1.05),.5,ask),S(49.2,'E4p',(.5,.5,1.05),(.55,.53,1.12),.25,bag)]
caps=[K(.8,5.4,[('이 비행기에는',88,0),('빈자리가 많아요.',88,0)],['En este avión hay','muchos asientos vacíos.'],True),
Soft(2.2,5.4,[(84,ww('한글란디아에서',GD)),(54,ww('Desde Hangulandia',GD))],1410,.12,**DKE),K(6.1,8.4,[('오늘은 친구들을',88,0),('찾으러 가요.',92,1)],['Hoy vamos a buscar a los amigos.'],True),
K(12.4,14.8,[('멕시코에서,',98,0)],['Desde México,']),K(15.4,17.8,[('콜롬비아에서,',98,0)],['desde Colombia,']),K(18.4,20.7,[('아르헨티나에서,',98,0)],['desde Argentina…']),
K(21.3,26.0,[('그리고 여기에서도',88,0)],['…y también desde']),K(26.7,29.7,[('자리가 점점',88,0),('채워져요.',92,1)],['Los asientos se van llenando.']),
K(38.4,41.7,[('저기 봐요!',90,0),('한글란디아예요!',98,1)],['¡Miren! ¡Es Hangulandia!']),
K(46.0,48.8,[('한국어는',88,0),('어떻게 배워요?',94,1)],['¿Y cómo se aprende coreano?']),K(49.4,51.2,[('그건… 다음 편에서.',90,0)],['Eso… en la próxima.']),
Soft(52.0,60,[(98,ww('율미의 한국어 강의')),(60,ww('Curso de coreano con Yoolmi')),(30,[' ']),(76,ww('강의 · 교재 · 앱',HI)),(52,ww('Lecciones · Material · App',HI))],740,.04,ew=0)]
if __name__=='__main__':film('E4',shots,caps,51.3)
