import json,os,sys,base64,subprocess,time,re,urllib.request as U,concurrent.futures as cf
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True);L=[]
for f in sys.argv[2:]:
    for l in open(f,encoding='utf-8'):
        c=l.rstrip('\n').split('\t')
        if len(c)<2 or not c[1]: continue
        r=float(c[2]) if len(c)>2 and re.match(r'^[\d.]+$',c[2]) else .8; t=c[1]
        L.append((c[0],t if t[-1] in '.?!' else t+'.',r))
        if len(re.sub(r'[^가-힣]','',t))<=3: L.append(('x'+c[0],' '.join([t.rstrip('.?!')+'.']*3),r))
P=subprocess.check_output(['gcloud','config','get-value','project'],stderr=subprocess.DEVNULL).decode().strip()
TK=[subprocess.check_output(['gcloud','auth','print-access-token']).decode().strip(),time.time()]
def syn(it):
    i,t,r=it;f=f'{OUT}/{i}.mp3'
    if os.path.exists(f) and os.path.getsize(f)>0:return 'skip'
    b=json.dumps({'input':{'text':t},'voice':{'languageCode':'ko-KR','name':'ko-KR-Chirp3-HD-Sulafat'},'audioConfig':{'audioEncoding':'MP3','speakingRate':r,'sampleRateHertz':24000}}).encode();x=''
    for k in range(7):
        try:
            q=U.Request('https://texttospeech.googleapis.com/v1/text:synthesize',b,{'Authorization':'Bearer '+TK[0],'x-goog-user-project':P,'Content-Type':'application/json'})
            d=base64.b64decode(json.load(U.urlopen(q,timeout=60))['audioContent']);open(f,'wb').write(d);return 'ok'
        except Exception as e:x=str(e);time.sleep(3+5*k)
    return 'FAIL '+i+' '+x
with cf.ThreadPoolExecutor(3) as ex:
    R=[]
    for n,r in enumerate(ex.map(syn,L)):
        R.append(r)
        if n%300==0: print(n,len(L),flush=True)
print('items',len(L),'ok',R.count('ok'),'skip',R.count('skip'),'fail',sum(r.startswith('FAIL') for r in R),[r for r in R if r.startswith('FAIL')][:3])
