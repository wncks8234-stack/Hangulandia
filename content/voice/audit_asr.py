#!/usr/bin/env python3
"""말소리 받아쓰기(sherpa-onnx).  python audit_asr.py <zipformer|sense> <모델 폴더> <media 폴더> <나갈 json> [목록.txt]"""
import sherpa_onnx as so,sys,os,json,re,numpy as np,subprocess as sp
from concurrent.futures import ThreadPoolExecutor as T
k,D,M,O=sys.argv[1:5]
if k=='sense':r=so.OfflineRecognizer.from_sense_voice(model=D+'/model.int8.onnx',tokens=D+'/tokens.txt',language='ko',use_itn=False,num_threads=1)
else:
    p=D+'/%s-epoch-99-avg-1.int8.onnx';q=D+'/decoder-epoch-99-avg-1.onnx'
    r=so.OfflineRecognizer.from_transducer(encoder=p%'encoder',decoder=q,joiner=p%'joiner',tokens=D+'/tokens.txt',num_threads=1,decoding_method='modified_beam_search')
L=open(sys.argv[5]).read().split() if len(sys.argv)>5 else sorted(f[:-4] for f in os.listdir(M) if re.fullmatch(r'(vs|vn|ss)-\d{4}b?\.mp3',f))
def rd(f):
    x=np.frombuffer(sp.run(['ffmpeg','-v','error','-i',f'{M}/{f}.mp3','-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,'<f4')
    return np.concatenate([np.zeros(4800,'f4'),x,np.zeros(8000,'f4')])
R={}
for i in range(0,len(L),16):
    B=L[i:i+16];S=[]
    for f in B:
        s=r.create_stream();s.accept_waveform(16000,rd(f));S.append(s)
    r.decode_streams(S)
    for f,s in zip(B,S):R[f]=s.result.text
json.dump(R,open(O,'w'),ensure_ascii=False,indent=0);print(k,len(R))
