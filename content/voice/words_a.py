# 단어 전부 다시 녹음 (2026-12-31 사장님: 1번 목소리 = ko-KR-Neural2-A). Cloud Shell에서:
# curl -s https://raw.githubusercontent.com/wncks8234-stack/Hangulandia/dev/content/voice/words_a.py | python3 -
# 천천히 vs- = 0.75배, 보통 vn- = 0.95배. 이 목소리는 같은 글이면 늘 같은 소리라 속도를 바꿔도 억양이 같음. 다듬기는 put_words.py
import json,os,base64,subprocess as sp,urllib.request as U,urllib.error as E,time,concurrent.futures as cf
D=os.path.expanduser('~/hl-voice/wa');os.makedirs(D,exist_ok=True);os.chdir(os.path.dirname(D))
P='project-0b44b47a-3d32-424f-b6d';T=sp.check_output(['gcloud','auth','print-access-token']).decode().strip();H={'Authorization':'Bearer '+T,'x-goog-user-project':P,'Content-Type':'application/json'}
W=json.load(U.urlopen('https://raw.githubusercontent.com/wncks8234-stack/Hangulandia/dev/src/data/quiz/voice-words.json'))
L=[(p+n,w,r) for w,n in W.items() for p,r in(('vs-',.75),('vn-',.95))]
def syn(a):
    i,t,r=a;f=f'{D}/{i}.wav';x=''
    if os.path.exists(f) and os.path.getsize(f)>8000:return 1
    b=json.dumps({'input':{'text':t},'voice':{'languageCode':'ko-KR','name':'ko-KR-Neural2-A'},'audioConfig':{'audioEncoding':'LINEAR16','speakingRate':r,'sampleRateHertz':24000}}).encode()
    for k in range(7):
        try:
            open(f,'wb').write(base64.b64decode(json.load(U.urlopen(U.Request('https://texttospeech.googleapis.com/v1/text:synthesize',b,H),timeout=60))['audioContent']));return 1
        except Exception as e:x=str(e);time.sleep(2+4*k)
    print('FAIL',i,t,x,flush=True);return 0
n=0
with cf.ThreadPoolExecutor(6) as ex:
    for k,r in enumerate(ex.map(syn,L)):
        n+=r
        if k%500==0:print(k,len(L),flush=True)
sp.run('rm -f wa.zip; zip -qr wa.zip wa; ls -la wa.zip',shell=True);print('OK',n,'of',len(L),'DONE')
