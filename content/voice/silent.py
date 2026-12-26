"""소리가 비어 있는 녹음 정리 (2026-12-27 사장님: 텃밭 퀴즈 글자 소리가 안 나옴)
녹음할 때 말소리 없이 0.4초만 저장된 파일이 118개. 1) vs/vn 중 하나가 멀쩡하면 그것으로 채움(빠르기 0.8↔1.0)
2) 둘 다 비었으면 표에서 빼서 기기 음성으로 읽음  3) redo-list.tsv에 적어 다시 녹음할 때 씀. 새로 녹음한 뒤에도 이 검사를 돌릴 것: python3 content/voice/silent.py --check"""
import os,re,sys,json,subprocess
from concurrent.futures import ThreadPoolExecutor as P
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));M=R+'/assets/media/'
SRC=[R+'/src/screens/'+f+'.dc.html' for f in('Quiz','Main','Mapa','Nivel')]
def mx(f):
    r=subprocess.run(['ffmpeg','-hide_banner','-i',M+f,'-af','volumedetect','-f','null','-'],capture_output=True,text=True).stderr
    m=re.search(r'max_volume: (-?[\d.]+)',r);return float(m[1]) if m else -99
F=sorted(f for f in os.listdir(M) if re.match(r'(ss|vs|vn)-\d+\.mp3$',f))
with P(4) as p:bad={f for f,v in zip(F,p.map(mx,F)) if v<-24}
T=open(SRC[0],encoding='utf8').read();J=json.JSONDecoder()
S={v:k for k,v in J.raw_decode(T[T.find('this._auS = {')+12:])[0].items()};i=T.find('vocAuMap() {');V={v:k for k,v in J.raw_decode(T[T.find('{"',i):])[0].items()}
used=lambda f:(S if f[0]=='s' else V).get(f[3:7])
bad={f for f in bad if used(f)};print('빈 녹음',len(bad),[used(f) for f in sorted(bad)][:20])
if '--check' in sys.argv: sys.exit(1 if bad else 0)
redo=[];drop=[]
for f in sorted(bad):
    n=f[3:7];redo.append(f[:2]+n+'\t'+used(f))
    if f[0]=='s' : drop.append((f,'s'));continue
    o=('vn' if f[1]=='s' else 'vs')+f[2:]
    if o in bad: drop.append((f,'v'));continue
    subprocess.run(['ffmpeg','-v','error','-y','-i',M+o,'-af','atempo='+('0.8' if f[1]=='s' else '1.25'),'-ar','24000','-ac','1','-b:a','32k','-write_xing','0',M+'_t.mp3'],check=True);os.replace(M+'_t.mp3',M+f)
for p in SRC:
    t=open(p,encoding='utf8').read()
    for f,k in drop:
        a='"%s":"%s"'%(used(f),f[3:7])
        t=t.replace(a+',','').replace(','+a,'')
    t=t.replace(".mp3?v=2'",".mp3?v=3'")
    open(p,'w',encoding='utf8').write(t)
open(R+'/content/voice/redo-list.tsv','w',encoding='utf8').write('\n'.join(redo)+'\n');print('채움',len(redo)-len(drop),'기기 음성',len(drop))
