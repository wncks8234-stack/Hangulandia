# 목소리 고르기 견본 (2026-12-31 사장님: 단어가 너무 튐, 또박또박 일관되게). Cloud Shell에서:
# curl -s https://raw.githubusercontent.com/wncks8234-stack/Hangulandia/dev/content/voice/pick.py | python3 -
import json,os,base64,subprocess as sp,urllib.request as U,urllib.error as E,time
os.makedirs(os.path.expanduser('~/hl-voice/pick'),exist_ok=True);os.chdir(os.path.expanduser('~/hl-voice'))
P='project-0b44b47a-3d32-424f-b6d';T=sp.check_output(['gcloud','auth','print-access-token']).decode().strip();H={'Authorization':'Bearer '+T,'x-goog-user-project':P,'Content-Type':'application/json'}
VS=json.load(U.urlopen(U.Request('https://texttospeech.googleapis.com/v1/voices?languageCode=ko-KR',headers=H)))['voices']
N=[(v['name'],v['ssmlGender']) for v in VS if 'Chirp' not in v['name']];print(N)
W='할머니 남자 행복 잠깐 친구 여섯 호떡 우유 읽다 서른 화장실 카페'.split()
L=[(f'w{i:02}',w,r) for i,w in enumerate(W) for r in(.75,.95)]+[('s1','저는 커피를 마시고 싶어요.',.9),('s2','화장실이 어디예요?',.9)]
ok=0
for v,g in N:
    if g!='FEMALE' or not any(k in v for k in('Neural2','Wavenet','Standard')): continue
    for i,t,r in L:
        b=json.dumps({'input':{'text':t},'voice':{'languageCode':'ko-KR','name':v},'audioConfig':{'audioEncoding':'LINEAR16','speakingRate':r,'sampleRateHertz':24000}}).encode()
        for k in range(4):
            try:
                open(f'pick/{v}_{i}_{int(r*100)}.wav','wb').write(base64.b64decode(json.load(U.urlopen(U.Request('https://texttospeech.googleapis.com/v1/text:synthesize',b,H),timeout=60))['audioContent']));ok+=1;break
            except E.HTTPError as e:
                if k==3:print(v,i,e.read()[:200])
                time.sleep(2+3*k)
sp.run('rm -f pick.zip; zip -qr pick.zip pick; ls -la pick.zip',shell=True);print('OK',ok,'DONE')
