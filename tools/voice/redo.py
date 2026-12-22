# 몇 개만 다시 녹음: Cloud Shell에서  curl -s https://raw.githubusercontent.com/wncks8234-stack/Hangulandia/dev/tools/voice/redo.py | python3
# 2026-12-22: 가디건 -> 카디건 (단어 천천히·보통 + 예문 1개)
import json,base64,subprocess,os,zipfile,urllib.request as U
P=subprocess.check_output(['gcloud','config','get-value','project']).decode().strip()
T=subprocess.check_output(['gcloud','auth','print-access-token']).decode().strip()
W='\uce74\ub514\uac74.';S='\ubc29\uc774 \ub354\uc6cc\uc11c \uce74\ub514\uac74\uc744 \ubc97\uc5b4\uc694.'
J=[('vs-0557',W,0.8),('vn-0557',W,1.0),('ss-1965',S,0.8)]
os.makedirs(os.path.expanduser('~/hl-voice/kd'),exist_ok=True);z=zipfile.ZipFile(os.path.expanduser('~/hl-voice/kd.zip'),'w')
for f,t,r in J:
    b=json.dumps({'input':{'text':t},'voice':{'languageCode':'ko-KR','name':'ko-KR-Chirp3-HD-Sulafat'},'audioConfig':{'audioEncoding':'MP3','speakingRate':r,'sampleRateHertz':24000}}).encode()
    q=U.Request('https://texttospeech.googleapis.com/v1/text:synthesize',b,{'Authorization':'Bearer '+T,'x-goog-user-project':P,'Content-Type':'application/json'})
    d=base64.b64decode(json.load(U.urlopen(q,timeout=60))['audioContent']);z.writestr(f+'.mp3',d);print(f,t,len(d))
z.close();print('done ~/hl-voice/kd.zip')
