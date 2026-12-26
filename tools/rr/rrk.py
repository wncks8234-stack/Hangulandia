# Revised Romanization of Korean with main pronunciation rules (for runtime-style use, no POS)
ON=['g','kk','n','d','tt','r','m','b','pp','s','ss','','j','jj','ch','k','t','p','h']
VO=['a','ae','ya','yae','eo','e','yeo','ye','o','wa','wae','oe','yo','u','wo','we','wi','yu','eu','ui','i']
# coda index -> (final roman, (stay, move_onset_index or None))
CODA=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ']
REP={'':'','ㄱ':'k','ㄲ':'k','ㄳ':'k','ㄴ':'n','ㄵ':'n','ㄶ':'n','ㄷ':'t','ㄹ':'l','ㄺ':'k','ㄻ':'m','ㄼ':'l','ㄽ':'l','ㄾ':'l','ㄿ':'p','ㅀ':'l','ㅁ':'m','ㅂ':'p','ㅄ':'p','ㅅ':'t','ㅆ':'t','ㅇ':'ng','ㅈ':'t','ㅊ':'t','ㅋ':'k','ㅌ':'t','ㅍ':'p','ㅎ':'t'}
# liaison: coda -> (remaining coda roman, onset roman moved)
LIA={'ㄱ':('','g'),'ㄲ':('','kk'),'ㄳ':('k','s'),'ㄴ':('','n'),'ㄵ':('n','j'),'ㄶ':('','n'),'ㄷ':('','d'),'ㄹ':('','r'),'ㄺ':('l','g'),'ㄻ':('l','m'),'ㄼ':('l','b'),'ㄽ':('l','s'),'ㄾ':('l','t'),'ㄿ':('l','p'),'ㅀ':('','r'),'ㅁ':('','m'),'ㅂ':('','b'),'ㅄ':('p','s'),'ㅅ':('','s'),'ㅆ':('','ss'),'ㅇ':('ng',''),'ㅈ':('','j'),'ㅊ':('','ch'),'ㅋ':('','k'),'ㅌ':('','t'),'ㅍ':('','p'),'ㅎ':('','')}
ASP={'g':'k','d':'t','b':'p','j':'ch'}
def dec(ch):
    c=ord(ch)-0xAC00
    if 0<=c<=11171: return c//588,(c%588)//28,c%28
    return None
JAMO={'ㄱ':'g','ㄲ':'kk','ㄴ':'n','ㄷ':'d','ㄸ':'tt','ㄹ':'r','ㅁ':'m','ㅂ':'b','ㅃ':'pp','ㅅ':'s','ㅆ':'ss','ㅇ':'ng','ㅈ':'j','ㅉ':'jj','ㅊ':'ch','ㅋ':'k','ㅌ':'t','ㅍ':'p','ㅎ':'h','ㅏ':'a','ㅐ':'ae','ㅑ':'ya','ㅒ':'yae','ㅓ':'eo','ㅔ':'e','ㅕ':'yeo','ㅖ':'ye','ㅗ':'o','ㅘ':'wa','ㅙ':'wae','ㅚ':'oe','ㅛ':'yo','ㅜ':'u','ㅝ':'wo','ㅞ':'we','ㅟ':'wi','ㅠ':'yu','ㅡ':'eu','ㅢ':'ui','ㅣ':'i'}
def word(w,pred=False):
    S=[dec(c) for c in w]
    n=len(S);hs=[k for k in range(n) if S[k][0]==18];lastH=hs[-1] if hs else -1
    on=[ON[s[0]] for s in S];vo=[VO[s[1]] for s in S];cd=[CODA[s[2]] for s in S]
    fin=[REP[c] for c in cd]
    for i in range(n-1):
        c=cd[i];o=S[i+1][0];O=on[i+1]
        if not c: continue
        if O=='':  # liaison
            stay,mv=LIA[c]
            if c in('ㄷ','ㅌ','ㄾ') and S[i+1][1]==20:  # palatalization 굳이 같이
                mv={'ㄷ':'j','ㅌ':'ch','ㄾ':'ch'}[c]
            if c=='ㅇ': fin[i]='ng';continue
            fin[i]=stay;on[i+1]=mv;continue
        if O=='h':  # coda + ㅎ
            if (S[i+1][1]==20 and S[i+1][2] in(0,4,8,16,17,20)) or (S[i+1][1]==6 and S[i+1][2] in(0,20)):  # 히·혀: 잡혀 japyeo, 닫혀 dachyeo
                hm={'ㄱ':('','k'),'ㄵ':('n','ch'),'ㄷ':('','ch'),'ㄺ':('l','k'),'ㄼ':('l','p'),'ㅂ':('','p'),'ㅈ':('','ch')}.get(c)
                if hm: fin[i],on[i+1]=hm;continue
            if c in('ㄱ','ㄲ','ㄺ'): fin[i]='k';on[i+1]='' if (pred and i+1==lastH) else 'h';continue
            if c in('ㄷ',):fin[i]='t';on[i+1]='' if (pred and i+1==lastH) else 'h';continue
            if c in('ㅂ','ㄼ'): fin[i]='p';on[i+1]='' if (pred and i+1==lastH) else 'h';continue
            if c in('ㅈ','ㅊ','ㅅ','ㅌ'): fin[i]='';on[i+1]='ch' if c in('ㅈ','ㅊ') else 't';continue
            if c in('ㄶ','ㅀ','ㅎ'): fin[i]=REP[c] if c!='ㅎ' else '';on[i+1]='h' if c=='ㅎ' else '';continue
            continue
        if c in('ㅎ','ㄶ','ㅀ') and O in ASP:  # 좋다 jota 많다 manta
            fin[i]={'ㅎ':'','ㄶ':'n','ㅀ':'l'}[c];on[i+1]=ASP[O];continue
        if c=='ㅎ' and O=='n': fin[i]='n';continue
        if c=='ㅎ' and O=='s': fin[i]='';continue
        F=fin[i]
        if O=='r':
            if F=='l': on[i+1]='l';continue
            if F=='n': fin[i]='l';on[i+1]='l';continue   # 신라 silla (simplified)
            if F in('m','ng'): on[i+1]='n';continue
            if F=='k': fin[i]='ng';on[i+1]='n';continue
            if F=='p': fin[i]='m';on[i+1]='n';continue
            if F=='t': fin[i]='n';on[i+1]='n';continue
        if O in('n','m'):
            if F=='k': fin[i]='ng'
            elif F=='t': fin[i]='n'
            elif F=='p': fin[i]='m'
            elif F=='l' and O=='n': on[i+1]='l'
            continue
        if F=='l' and O=='n': on[i+1]='l'
    for i in range(n-1):
        if fin[i] and len(on[i+1])==2 and on[i+1][0]==on[i+1][1]==fin[i]: fin[i]=''
    return ''.join(on[i]+vo[i]+fin[i] for i in range(n))
import re
LEX={};LEXADV={'특히','급히','똑똑히','깨끗이'}
PREND=('해요','했어요','합니다','해서','하고','하게','한','할','해','했다','히')
def rr(s):
    out=[];buf=''
    def flush():
        nonlocal buf
        if buf:
            pred=buf.endswith('다') or buf in LEXADV or any(buf.endswith(e) for e in PREND)
            out.append(LEX.get(buf) or word(buf,pred));buf=''
    for ch in str(s):
        if dec(ch): buf+=ch
        else:
            flush()
            out.append(JAMO.get(ch,ch))
    flush()
    return ''.join(out)
