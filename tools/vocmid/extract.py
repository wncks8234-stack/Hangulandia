import re
import xml.etree.ElementTree as E,glob,json,html,collections
out=[]
fe=lambda n,a:[f.get('val') for f in n.findall('feat') if f.get('att')==a]
for f in sorted(glob.glob('/tmp/kd/r/krdict/*.xml')):
    T=open(f,encoding='utf-8',errors='replace').read()
    for m in re.finditer(r'<LexicalEntry .*?</LexicalEntry>',T,re.S):
        t=m.group(0)
        if 'val="중급"' not in t and 'val="초급"' not in t:continue
        t=re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f]','',t)
        try:e=E.fromstring(t)
        except E.ParseError as x:print('건너뜀',t[:60],x);continue
        lv=(fe(e,'vocabularyLevel') or [''])[0]
        if lv in('초급','중급'):
            ss=[]
            for s in e.findall('Sense'):
                eq={ (fe(q,'language') or [''])[0]:((fe(q,'lemma') or [''])[0],(fe(q,'definition') or [''])[0]) for q in s.findall('Equivalent')}
                ex=[((fe(x,'type') or [''])[0],(fe(x,'example') or [''])[0]) for x in s.findall('SenseExample')]
                ss.append({'d':(fe(s,'definition') or [''])[0],'es':eq.get('스페인어',('',''))[0],'esd':eq.get('스페인어',('',''))[1],'en':eq.get('영어',('',''))[0],'ex':ex[:6]})
            w=e.find('Lemma');wf=e.findall('WordForm');pr=[]
            for x in wf:
                if (fe(x,'type') or [''])[0]=='발음':pr+=fe(x,'pronunciation')
            out.append({'id':e.get('val'),'w':(fe(w,'writtenForm') or [''])[0],'h':(fe(e,'homonym_number') or ['0'])[0],'u':(fe(e,'lexicalUnit') or [''])[0],'pos':(fe(e,'partOfSpeech') or [''])[0],'lv':lv,'cat':fe(e,'semanticCategory'),'sub':fe(e,'subjectCategiory')+fe(e,'subjectCategory'),'or':(fe(e,'origin') or [''])[0],'pr':pr[:2],'s':ss})
json.dump(out,open('/tmp/kd/w.json','w'),ensure_ascii=False)
C=collections.Counter
print(len(out),C(x['lv'] for x in out));M=[x for x in out if x['lv']=='중급'];print(C(x['pos'] for x in M).most_common());print('분류',C((x['cat'] or ['-'])[0].split('>')[0].strip() for x in M).most_common(20));print('소분류',len(C((x['cat'] or ['-'])[0] for x in M)),C((x['cat'] or ['-'])[0] for x in M).most_common(25));print('주제',C((x['sub'] or ['-'])[0] for x in M).most_common(12))
print('스페인어 없음',sum(1 for x in M if not any(s['es'] and '(No hay' not in s['es'] for s in x['s'])));import random;random.seed(3)
for x in random.sample(M,12):print(x['w'],x['pos'],x['pr'],x['cat'],[(s['es'],s['ex'][:1]) for s in x['s'][:3]])
