# 6편 새 이야기 (12-25 저녁). 자막: 한국어 크게 + 스페인어 작게. 노래 m6_7 (python3 song6b.py 1, 또는 setup.sh가 mp3에서 풀어 줌)
# 완성: BGM=m6_7.wav python3 film6b.py go  · 새 그림 R1b · R2 · R3 · R4b · R5 · R6 · R7. 처음 R1(날개가 거의 같음) · R4(편지 옆이 잘림)는 안 씀. refs/ep6new/prompts.txt 순서. 없으면 회색 칸으로 나옴
from ep import *
P_=lambda n,a0=0:(lambda f,M,im,t:petals(f,t,n,6,.9*seg(t,a0,a0+.8),50,70))
R=(.5,.5,1.0)
KNOCK=[(0,'R1b')]+[q for a in(.02,.27,2.02,2.27) for q in((a,'R2',.04),(a+.13,'R1b',.06))]   # 노래의 나무 소리(0 · .25 · 2 · 2.25초)에 맞춤
shots=[S(0,KNOCK,R,(.5,.40,1.08),0),S(6.0,'R3',(.5,.40,1.16),(.5,.40,1.25),.3),S(14.0,'R4b',R,(.5,.44,1.05),.3,P_(4,14)),
S(22.0,[(22.0,'R5'),(26.0,'R6',.25)],R,(.5,.57,1.10),.3),S(30.0,'R7',(.5,.56,1.10),R,.3,P_(9,30),ez),
S(38.0,'N6c',R,(.5,.57,1.10),.3,P_(6)),S(43.6,[(43.6,'N6i'),(45.4,'N6j',.25)],R,(.5,.54,1.07),.3,P_(8))]
def two(t0,t1,ko,es,hi=False,dark=False,n=112,y=300):  # 한국어 크게, 스페인어 작게
    kc,ec=((GD if hi else CR),CR) if dark else ((HI if hi else None),None)
    return Soft(t0,t1,[(n,ww(ko,kc)),(54,ww(es,ec))],y,.09,**(DKE if dark else {}))
def desde(t0,t1): return Soft(t0,t1,[(92,ww('Desde Hangulandia',GD))],320,.12,**DKE)  # 아래에 두면 오리 발을 가려서 하늘로
def final(t0): return Soft(t0,60,[(128,ww('1월 1일',HI)),(58,ww('1 de enero')),(26,[' ']),(66,ww('coreanayoolmi.com'))],780,.08,ew=0)
caps=[two(.7,3.0,'똑똑!','¡Toc, toc!'),desde(3.7,5.5),two(7.4,13.4,'편지 왔어요!','¡Una carta para ti!',True),two(15.0,21.5,'나랑 꽃 심을래?','¿Plantas flores conmigo?',True,y=760),
two(22.7,29.5,'내 꽃 하나, 네 꽃 하나','Una flor para mí, una para ti.',n=98),two(31.0,37.4,'꽃이 폈어!','¡Mira, ya florecen!',True),
two(38.8,49.4,'1월 1일에 시작해요','Empezamos el 1 de enero.',True,n=104),final(50.9)]
if __name__=='__main__':film('E6',shots,caps,50.0)
