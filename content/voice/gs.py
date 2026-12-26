# 문장·글자 음성(천천히) 만들기: Cloud Shell에서  python3 gs.py <voice> <outdir> <rate> [목록.tsv]
import json,os,sys,base64,subprocess,urllib.request as U,time,concurrent.futures as cf
LST=sys.argv[4] if len(sys.argv)>4 else 'sent-list.tsv'
L=[l.rstrip('\n').split('\t') for l in U.urlopen('https://raw.githubusercontent.com/wncks8234-stack/Hangulandia/dev/content/voice/'+LST).read().decode().splitlines() if '\t' in l]
P=subprocess.check_output(['gcloud','config','get-value','project']).decode().strip()
T=subprocess.check_output(['gcloud','auth','print-access-token']).decode().strip()
V,OUT,R=sys.argv[1],sys.argv[2],float(sys.argv[3]);os.makedirs(OUT,exist_ok=True)
def syn(it):
    i,t=it;f=f'{OUT}/{i}.mp3'
    if os.path.exists(f) and os.path.getsize(f)>0:return 'skip'
    tx=t if t[-1] in '.?!' else t+'.'
    b=json.dumps({'input':{'text':tx},'voice':{'languageCode':'ko-KR','name':V},'audioConfig':{'audioEncoding':'MP3','speakingRate':R,'sampleRateHertz':24000}}).encode()
    x=''
    for k in range(6):
        try:
            q=U.Request('https://texttospeech.googleapis.com/v1/text:synthesize',b,{'Authorization':'Bearer '+T,'x-goog-user-project':P,'Content-Type':'application/json'})
            data=base64.b64decode(json.load(U.urlopen(q,timeout=60))['audioContent'])
            open(f,'wb').write(data);return 'ok'
        except Exception as e:x=str(e);time.sleep(3+4*k)
    return 'FAIL '+i+' '+x
with cf.ThreadPoolExecutor(3) as ex:r=list(ex.map(syn,L))
print('items',len(L),'ok',r.count('ok'),'skip',r.count('skip'),[x for x in r if x.startswith('FAIL')][:3])
