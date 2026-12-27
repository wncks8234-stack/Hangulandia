"""손글씨 글꼴의 스페인어 강세 표시(á é í ó ú)를 글자 굵기에 맞게 두껍게 함.
글자 줄기는 약 80인데 강세가 약 40이라 작은 글씨에서 잘 안 보였음 (2026-12-27).
쓰는 법: python3 art/font/accents.py <원본 woff> <결과 woff>"""
import sys,math
from fontTools.ttLib import TTFont
def main(a,b,K=1.75):
    f=TTFont(a);gl=f['glyf'];cm=f.getBestCmap();done=set()
    for ch in 'áéíóúÁÉÍÓÚ':
        n=cm.get(ord(ch))
        if not n or n in done:continue
        done.add(n);G=gl[n];co=G.coordinates;s=0;best=None
        for e in G.endPtsOfContours:
            P=list(range(s,e+1));y=min(co[i][1] for i in P)
            if best is None or y>best[0]:best=(y,P)
            s=e+1
        P=best[1];X=[co[i][0] for i in P];Y=[co[i][1] for i in P];mx,my=sum(X)/len(X),sum(Y)/len(Y)
        sxx=sum((x-mx)**2 for x in X);syy=sum((y-my)**2 for y in Y);sxy=sum((x-mx)*(y-my) for x,y in zip(X,Y))
        t=.5*math.atan2(2*sxy,sxx-syy);ux,uy=math.cos(t),math.sin(t)
        w=[-(x-mx)*uy+(y-my)*ux for x,y in zip(X,Y)];l=[(x-mx)*ux+(y-my)*uy for x,y in zip(X,Y)]
        print(ch,'길이',round(max(l)-min(l)),'굵기',round(max(w)-min(w)),'→',round((max(w)-min(w))*K))
        for i,p,q in zip(P,l,w):q*=K;co[i]=(round(mx+p*ux-q*uy),round(my+p*uy+q*ux+6))
        G.recalcBounds(gl)
    f.save(b)
main(*sys.argv[1:3])
