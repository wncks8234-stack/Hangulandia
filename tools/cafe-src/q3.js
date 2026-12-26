/* 12/25 사장님: 3D 카페 영업 문제 모양 3가지 — 고르기 60 · 틀린 곳 찾기 20 · 순서 맞추기 20.
   틀린 곳·순서는 2번 연속 안 나옴(고르기는 60%라 이어질 수 있음, 3번까지). 검사: node tools/qa/cafe/q3_check.js */
const Q3=(()=>{
 const L='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',V='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',T=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
 const CS={ㄱ:'ㅋㄲ',ㅋ:'ㄱㄲ',ㄲ:'ㄱㅋ',ㄷ:'ㅌㄸ',ㅌ:'ㄷㄸ',ㄸ:'ㄷㅌ',ㅂ:'ㅍㅃㅁ',ㅍ:'ㅂㅃ',ㅃ:'ㅂㅍ',ㅈ:'ㅊㅉ',ㅊ:'ㅈㅉ',ㅉ:'ㅈㅊ',ㅅ:'ㅆㅈ',ㅆ:'ㅅ',ㄴ:'ㄹㅁㄷ',ㄹ:'ㄴ',ㅁ:'ㄴㅂ',ㅇ:'ㅎ',ㅎ:'ㅇ'};
 const VS={ㅏ:'ㅓㅑ',ㅓ:'ㅏㅗㅕ',ㅑ:'ㅕㅏ',ㅕ:'ㅑㅓ',ㅗ:'ㅜㅓㅛ',ㅜ:'ㅗㅡㅠ',ㅛ:'ㅠㅗ',ㅠ:'ㅛㅜ',ㅡ:'ㅜㅣ',ㅣ:'ㅡㅟ',ㅐ:'ㅏㅣ',ㅔ:'ㅓㅣ',ㅒ:'ㅑㅐ',ㅖ:'ㅕㅔ',ㅘ:'ㅝㅏ',ㅝ:'ㅘㅓ',ㅙ:'ㅘㅐ',ㅞ:'ㅝㅔ',ㅚ:'ㅟㅗ',ㅟ:'ㅚㅣ',ㅢ:'ㅟㅡ'};
 const TS={'ㄴ':'ㅁㅇ','ㅁ':'ㄴㅇ','ㅇ':'ㄴㅁ','ㄹ':'ㄴ','ㄱ':'ㅂㅇ','ㅂ':'ㄱㅁ','ㅅ':'ㄱㄴ','ㅆ':'ㄴ','ㄷ':'ㄱ','ㅌ':'ㄱ','ㅍ':'ㄱ','ㅈ':'ㄱ','ㅊ':'ㄱ','ㅋ':'ㅂ','ㄲ':'ㅂ'};
 const isS=c=>c>='가'&&c<='힣',de=c=>{const n=c.charCodeAt(0)-0xAC00;return [L[Math.floor(n/588)],V[Math.floor(n%588/28)],T[n%28]]},mk=(l,v,t)=>String.fromCharCode(0xAC00+(L.indexOf(l)*21+V.indexOf(v))*28+T.indexOf(t||''));
 /* 소리가 같은 글자는 같은 열쇠 (12/22 규칙: 해/헤 · 예/얘 같은 짝을 한 문제에 넣지 않음) */
 const F7={'ㄲ':'ㄱ','ㅋ':'ㄱ','ㄳ':'ㄱ','ㄺ':'ㄱ','ㅅ':'ㄷ','ㅆ':'ㄷ','ㅈ':'ㄷ','ㅊ':'ㄷ','ㅌ':'ㄷ','ㅎ':'ㄷ','ㅍ':'ㅂ','ㅄ':'ㅂ','ㄿ':'ㅂ','ㄵ':'ㄴ','ㄶ':'ㄴ','ㄼ':'ㄹ','ㄽ':'ㄹ','ㄾ':'ㄹ','ㅀ':'ㄹ','ㄻ':'ㅁ'};
 const key=c=>{let [l,v,t]=de(c);if(v==='ㅐ')v='ㅔ';if(v==='ㅒ')v='ㅖ';if(v==='ㅖ'&&l!=='ㅇ')v='ㅔ';if(v==='ㅙ'||v==='ㅚ')v='ㅞ';if(v==='ㅢ'&&l!=='ㅇ')v='ㅣ';if('ㅈㅉㅊ'.includes(l))v=({ㅑ:'ㅏ',ㅕ:'ㅓ',ㅛ:'ㅗ',ㅠ:'ㅜ'})[v]||v;return l+v+(F7[t]||t)};
 const near=c=>{const [l,v,t]=de(c),o=[];[...(CS[l]||'')].forEach(x=>o.push([mk(x,v,t),l,x]));[...(VS[v]||'')].forEach(x=>o.push([mk(l,x,t),v,x]));if(t)[...(TS[t]||'')].forEach(x=>o.push([mk(l,v,x),t,x]));return o.filter(x=>key(x[0])!==key(c))};
 const pk=a=>a[Math.floor(Math.random()*a.length)],sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 let COM=null,WORDS=null;
 const boot=()=>{if(COM)return;const B=window.__QB;COM=new Set();WORDS=new Set();['ckE','ckH'].forEach(p=>(B[p]||[]).forEach(x=>{WORDS.add(x[1].join(''));x[1].forEach(s=>[...s].forEach(c=>COM.add(c)))}));['caE','caH'].forEach(p=>(B[p]||[]).forEach(x=>x[1].forEach(s=>[...s].forEach(c=>isS(c)&&COM.add(c)))))};
 /* 자연스러운 글자(앱 단어에 나오는 글자)를 먼저 씀 */
 const near2=c=>{boot();const n=near(c),g=n.filter(x=>COM.has(x[0]));return g.length?g:n};
 const J={
  pick([tg]){const seen=new Set([key(tg)]),w=[];sh(near(tg)).forEach(x=>{const k=key(x[0]);if(w.length<3&&!seen.has(k)){seen.add(k);w.push(x[0])}});if(w.length<2)return null;return {task:'주문한 글자를 골라요',ans:[tg],opts:sh([tg,...w]),show:tg,listen:tg}},
  err([tg]){const c=pk(near(tg));if(!c)return null;const p=de(c[0]).filter(Boolean),r=de(tg).filter(Boolean);if(new Set(p).size<p.length)return null;return {task:'틀린 곳을 찾아요',made:c[0],ans:[c[2]],opts:p,show:tg,listen:tg,ex:`${c[2]} → ${c[1]}`,fix:1}}};
 /* 2026-12-26 율미: 글자를 바꾸다 거친 말이 되면 안 씀(견찰 · 잡년 …) */const BAD=/견찰|잡년|쌍년|썅|년놈|야동|할아보지|보지|자지|잠지|똥|똉|씹|씨발|시발|시팔|씨팔|좆|존나|졸라|병신|지랄|염병|새끼|미친|창녀|변태|강간|섹|젖|뒈|호로|후장|빠구|딸딸|개년|개놈|걸레|엿먹|꺼져|니미|애미|애비/;const rude=(a,ok)=>{const m=a.match(new RegExp(BAD.source,'g'));return !!m&&m.some(x=>!ok.includes(x))};
 const wordFake=sy=>{const i=pk(sy.map((s,i)=>i).filter(i=>sy[i].length===1&&isS(sy[i])));if(i==null)return null;const c=pk(near2(sy[i]));if(!c)return null;const a=sy.slice();a[i]=c[0];return WORDS.has(a.join(''))||rude(a.join(''),sy.join(''))?null:{i,a,w:a.join(''),f:c[0]}};
 const K={
  pick([es,sy]){boot();const w=sy.join(''),o=[];for(let n=0;n<40&&o.length<2;n++){const f=wordFake(sy);if(f&&!o.includes(f.w)&&f.w!==w)o.push(f.w)}if(!o.length)return null;return {ask:es,task:'맞는 단어를 골라요',ans:[w],opts:sh([w,...o]),show:w}},
  err([es,sy]){boot();if(sy.length<2)return null;for(let n=0;n<40;n++){const f=wordFake(sy);if(f&&f.a.filter(x=>x===f.f).length===1)return {ask:es,task:'틀린 곳을 찾아요',ans:[f.f],opts:f.a,show:sy.join(''),ex:`${f.f} → ${sy[f.i]}`,fix:1}}return null}};
 const PAIR=[['은','는'],['이','가'],['을','를'],['과','와'],['이에요','예요'],['으로','로'],['이랑','랑'],['이나','나']];
 const bat=w=>{const c=(w||'').replace(/[^가-힣]/g,'').slice(-1);return c?T.indexOf(de(c)[2]):-1};
 /* 빈칸 후보: 조사(받침 짝 · 에/에서) / 활용(앞 글자가 같은 가짜 조각) / 단어 */
 const cand=([es,ch,ds])=>{const o=[];ch.forEach((p,i)=>{if(!i)return;if(p[0]==='+'){const b=p.slice(1),pr=PAIR.find(q=>q.includes(b)),k=bat(ch[i-1]);if(pr&&k>=0){const h=pr.indexOf(b)===0,good=b==='로'||b==='으로'?(k>0&&k!==8)===h:(k>0)===h;if(good)o.push({i,p,w:'+'+pr[h?1:0],t:'josa'})}
    if((p==='+에'&&ds.includes('+에서'))||(p==='+에서'&&ds.includes('+에')))o.push({i,p,w:p==='+에'?'+에서':'+에',t:'josa'})}});
  ds.forEach(d=>{if(d[0]==='+'||!isS(d[0]))return;let best=null,bs=0;ch.forEach((p,i)=>{if(p[0]==='+'||!isS(p[0])||p===d)return;const a=de(p[0]),b=de(d[0]);const s=p[0]===d[0]?3:a[0]===b[0]&&a[1]===b[1]?2:0;if(s>bs){bs=s;best={i,p,w:d,t:p.length>1||d.length>1?'form':'word'}}});if(best){o.push(best);return}
   /* 닮은 조각이 없으면 단어: 조사 앞이나 '주세요' 앞 낱말 자리 */const nn=ch.map((p,i)=>i).filter(i=>ch[i][0]!=='+'&&ch[i+1]&&(ch[i+1][0]==='+'||/^(주세요|있어요)/.test(ch[i+1]))&&ch[i].length>1&&d.length>1&&!/[요다]$/.test(d)&&!/[서고]$/.test(d));if(nn.length===1)o.push({i:nn[0],p:ch[nn[0]],w:d,t:'word'})});
  return o.filter(c=>c.w!==c.p&&!ch.includes(c.w))};
 const cPick=x=>{const c=cand(x);if(!c.length)return null;const r=Math.random(),t=r<.5?'josa':r<.8?'form':'word',g=c.filter(y=>y.t===t);return pk(g.length?g:c)};
 const joinQ=a=>a.reduce((t,c)=>c[0]==='+'?t+c.slice(1):(t?t+' ':'')+c,'');
 /* 2026-12-26 율미: 조사 문제의 해설은 그 조사 이야기만(예전에는 문장의 다른 설명이 나옴) */
 const JX=(ch,c)=>{let es=0;try{es=localStorage.getItem('yoolmi-lang')!=='ko'}catch(e){}const b=c.p.slice(1),w=(ch[c.i-1]||''),k=bat(w);
  if(b==='에'||b==='에서')return es?'“에”: hora, destino o dónde está algo. “에서”: dónde se hace algo.':'"에"는 시간 · 가는 곳 · 있는 곳, "에서"는 무언가를 하는 곳에 써요.';
  if(b==='로'||b==='으로')return es?(b==='로'?`“${w}” no tiene batchim (o es ㄹ), por eso va “로”.`:`“${w}” tiene batchim, por eso va “으로”.`):(b==='로'?(k===8?`"${w}"은 받침이 ㄹ이라서 "로"예요.`:`"${w}"는 받침이 없어서 "로"예요.`):`"${w}"은 받침(${T[k]})이 있어서 "으로"예요.`);
  const v=(bat(b)>0?'이':'가')+' 맞아요';
  return es?(k>0?`“${w}” tiene batchim (${T[k]}), por eso va “${b}”.`:`“${w}” no tiene batchim, por eso va “${b}”.`):(k>0?`"${w}"은 받침(${T[k]})이 있어서 "${b}"${v}.`:`"${w}"는 받침이 없어서 "${b}"${v}.`)};
 /* 2026-12-26 율미: 순서 맞추기에서 말 덩어리(낱말+조사)를 바꿔도 맞는 문장. 숫자는 처음 덩어리 자리 */
 const ALT=[[/^어제\/(친구를\/만났|밥을\/먹었|집에서\/쉬었|영화를\/봤|비빔밥을\/먹었|한국어를\/공부했|책을\/읽었|엄마한테\/전화했)어요/,'102'],[/^저는\/매일\/운동해요/,'102'],[/^교실에\/아무도\/없어요/,'102'],[/^오늘\/(날씨가\/좋아요|기분이\/나빠요)/,'102'],[/^(더워서\/카디건을|화창해서\/샌들을|추워서\/창문을|추워서\/장갑을|피곤해서\/낮잠을|더우니까\/창문을|걸으면서\/음악을|요리하다가\/손을|제주에서\/귤을)\//,'102'],[/^천천히\/조심해서\/말했어요/,'102'],[/^같이\/(공원에|밥)\//,'102'],[/^문이\/저절로\//,'102'],[/^바람이\/많이\//,'102'],[/^날씨가\/정말\//,'102'],[/^(머리가|물이)\/너무\//,'102'],[/^제가\/혼자\/다\//,'102 021']];
 const altOf=t=>{const g=[];t.forEach(c=>{if(c[0]==='+'&&g.length)g[g.length-1].push(c);else g.push([c])});const k=g.map(x=>x.map(y=>y.replace(/^\+/,'')).join('')).join('/'),h=ALT.find(a=>a[0].test(k));return h?h[1].split(' ').map(o=>[...[...o].map(n=>g[+n]),...g.slice(o.length)].flat()):[]};
 const C={
  pick(x){const c=cPick(x);if(!c)return null;const [es,ch,,ex]=x,more=cand(x).filter(y=>y.i===c.i&&y.w!==c.w).map(y=>y.w).slice(0,1),a=ch.slice();a[c.i]=(c.p[0]==='+'?'+':'')+'\u0001';return {ask:es,sent:joinQ(a),task:'빈칸을 채워요',ans:[c.p],opts:sh([c.p,c.w,...more]),show:joinQ(ch),ex:c.t==='josa'?JX(ch,c):ex,kind:c.t}},
  err(x){const c=cPick(x);if(!c)return null;const [es,ch,,ex0]=x,a=ch.slice(),ex=c.t==='josa'?JX(ch,c):ex0;a[c.i]=c.w;if(a.filter(y=>y===c.w).length>1)return null;return {ask:es,task:'틀린 곳을 찾아요',ans:[c.w],opts:a,show:joinQ(ch),ex:`${c.w.replace('+','-')} → ${c.p.replace('+','-')}`+(ex?` · ${ex}`:''),fix:1,kind:c.t}},
  order(x){const [es,ch,,ex]=x;if(ch.length<3)return null;const n=ch.length>4?ch.length-3:0,t=ch.slice(n);return {ask:es,pre:n?joinQ(ch.slice(0,n)):'',task:'문장을 만들어요',ans:t,alts:altOf(t),opts:sh(t),show:joinQ(ch),ex}}};
 const SAY={ju:['주스 주세요!','¡Un jugo, por favor!'],ck:['쿠키 주세요!','¡Una galleta, por favor!'],ca:['케이크 주세요!','¡Un pastel, por favor!']};
 const base=(k,x)=>{if(k==='ju'){const [tg,jm,tl]=x;return {task:'듣고 글자를 만들어요',ans:jm,opts:sh(tl),show:tg,listen:tg}}if(k==='ck'){const [es,sy,ds]=x;return {ask:es,task:'글자를 순서대로 놓아요',ans:sy,opts:sh(sy.length>2?sy:[...sy,...ds.slice(0,1)]),show:sy.join('')}}const [es,ch,ds,ex]=x;return {ask:es,task:'문장을 만들어요',ans:ch,opts:sh([...ch,...ds]),show:joinQ(ch),ex}};
 let last='',run=0;
 const shape=()=>{let s;if(typeof window!=='undefined'&&window.__q3s&&window.__q3s.length)return window.__q3s.shift();/* 점검용 */for(let n=0;n<20;n++){const r=Math.random();s=r<.6?'pick':r<.8?'err':'order';if(s!==last||(s==='pick'&&run<3))break}run=s===last?run+1:1;last=s;return s};
 const make=(k,x,s)=>{const G={ju:J,ck:K,ca:C}[k],o=(G[s]&&G[s](x))||(s==='err'&&G.pick(x))||(s==='order'&&k==='ck'&&x[1].length<2&&G.pick(x))||(k==='ca'&&C.order(x))||base(k,x);return Object.assign({type:'build',shape:s,say:SAY[k][0],sayEs:SAY[k][1]},o)};
 return {make,shape,cand,key,near,_:{J,K,C,rude,near2,boot}}})();
