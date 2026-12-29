# 처음 판 시각 → 늘린 시각. 노래 마디(2초)와 맞춤: 26 아침 · 34 나침반 · 42 조각 · 46 나비
import numpy as np
KN=[(0,0),(8,10),(12.4,15.6),(21.4,26),(28.2,33.6),(36.4,42.2),(40,46),(65,73),(70,78)]
_a,_b=zip(*KN)
GI=lambda t:float(np.interp(t,_a,_b)) if t<=70 else t+8
G=lambda t:float(np.interp(t,_b,_a)) if t<=78 else t-8
