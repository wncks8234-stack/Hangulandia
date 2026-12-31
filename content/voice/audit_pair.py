# 단어의 천천히(vs-)와 보통(vn-)을 짝지어 억양 · 길이가 다른지 재기 (2026-12-31). 파일을 하나씩만 보면 못 찾음. 필요: praat-parselmouth librosa
import json,subprocess as sp,numpy as np,parselmouth,librosa,warnings
from multiprocessing import Pool
warnings.filterwarnings('ignore')
M='assets/media/';W=json.load(open('src/data/quiz/voice-words.json'))
def rd(f):
    x=np.frombuffer(sp.run(['ffmpeg','-v','error','-i',M+f+'.mp3','-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,'<f4').astype(float)
    e=np.convolve(np.abs(x),np.ones(160)/160,'same');k=np.where(e>.02*max(e.max(),1e-6))[0];return x[k[0]:k[-1]+1] if len(k) else x
def pit(x):
    p=parselmouth.Sound(x,16000).to_pitch(time_step=.01,pitch_floor=110,pitch_ceiling=500).selected_array['frequency'];return p
def an(kv):
    w,n=kv
    try:
        a,b=rd('vs-'+n),rd('vn-'+n);pa,pb=pit(a),pit(b)
        A,B=[librosa.feature.mfcc(y=x.astype('f4'),sr=16000,n_mfcc=20,hop_length=160)[1:] for x in(a,b)]
        A=(A-A.mean(1,keepdims=True));B=(B-B.mean(1,keepdims=True))
        ti=(librosa.feature.mfcc(y=a.astype('f4'),sr=16000,n_mfcc=20)[1:].mean(1)-librosa.feature.mfcc(y=b.astype('f4'),sr=16000,n_mfcc=20)[1:].mean(1))
        D,P=librosa.sequence.dtw(A,B);d=D[-1,-1]/len(P)
        q=[(pa[min(i,len(pa)-1)],pb[min(j,len(pb)-1)]) for i,j in P];q=[12*np.log2(x/y) for x,y in q if x>0 and y>0]
        q=np.array(q) if len(q)>4 else np.array([0.])
        ran=lambda p:12*np.log2(np.percentile(p[p>0],95)/np.percentile(p[p>0],5)) if (p>0).sum()>4 else 0
        return w,dict(n=n,la=len(a)/16000,lb=len(b)/16000,r=len(a)/len(b),d=float(d),t=float(np.linalg.norm(ti)),f=float(np.sqrt((q**2).mean())),fshape=float(q.std()),ma=float(np.median(pa[pa>0])) if (pa>0).any() else 0,mb=float(np.median(pb[pb>0])) if (pb>0).any() else 0,ra=float(ran(pa)),rb=float(ran(pb)))
    except Exception as e: return w,dict(n=n,err=str(e)[:80])
if __name__=='__main__':
    with Pool(2) as p:R=dict(p.map(an,list(W.items()),chunksize=20))
    json.dump(R,open('/tmp/pair.json','w'),ensure_ascii=False)
    g=[v for v in R.values() if 'r' in v];print(len(g),[ (k,v['err']) for k,v in R.items() if 'err' in v][:3])
    for k in['r','d','t','f','fshape','ra','rb']:print(k,np.round(np.percentile([v[k] for v in g],[5,25,50,75,95]),2))
    print('길이비 1.1~1.4 밖',sum(not 1.1<=v['r']<=1.4 for v in g),'억양 2반음 넘게 다름',sum(v['f']>2 for v in g),'3반음',sum(v['f']>3 for v in g))
    print('천천히가 더 짧음',[(k,round(v['r'],2)) for k,v in R.items() if v.get('r',9)<1][:12])
