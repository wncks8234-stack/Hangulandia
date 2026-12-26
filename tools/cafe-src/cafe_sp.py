"""12/25 사장님: 영업 문제 모양 3가지(q3.js) · 특별 손님 3명 92문제(cafe-sp.json) · 물건 도감.
build_cafe.py가 카페 스크립트를 다 만든 뒤 마지막에 apply(cjs)로 넣음. 소피아·다니엘은 그림(cf-sf_*, cf-dn_*)이 있어야 켜짐."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
css=r""".cup.no{display:none}.cup .pre{font-size:20px;color:#4A3628;word-break:keep-all}.cup .ysent{margin:0;word-break:keep-all;color:#4A3628}.cup .s.mk{background:#FFE9E2;color:#B8452A}
.qdo{display:block;text-align:center;font-size:13px;color:#8A6A4E;margin:4px 0 0}
.opts.fx{display:flex!important;flex-wrap:wrap;justify-content:center;gap:8px}.opts.fx .opt{width:auto!important;min-width:64px;padding:0 14px!important}
.opt.good{background:#CFE8C0!important;color:#2F5F22}.opt.bad{background:#F6CFC4!important;color:#9A3B22}.qex{display:block;font-size:12.5px;opacity:.85;margin-top:2px}
.qy .opts{grid-template-columns:repeat(3,1fr)!important}.qy .opts.lg{grid-template-columns:1fr!important;gap:6px}.qy .opts.lg .opt{height:46px!important;font-size:17px!important}
.dgw{overflow:auto;display:flex;flex-direction:column;gap:8px;padding-bottom:10px}.dgh{display:flex;align-items:center;gap:14px;padding:4px 2px 6px}.dgn{font-size:15px;color:#8A6A4E;flex:none;text-align:center}.dgn b{font-size:28px;color:#4A3628}.dgn small{display:block;font-size:12px}
.dgp{flex:1;min-width:0}.dgbar{height:10px;border-radius:99px;background:#F1E6D8;overflow:hidden}.dgbar i{display:block;height:100%;background:#F2A35E;border-radius:99px}.dgp p{margin:6px 0 0;font-size:12.5px;color:#6B5644;word-break:keep-all}.dgp em{font-style:normal;color:#C9601C;font-weight:700;margin-left:6px}
.dgs{display:flex;flex-direction:column;gap:6px;background:#FFF6E3;border-radius:16px;padding:10px 12px}.dgs>div{display:flex;align-items:center;gap:10px}.dgs img{width:40px;height:40px;border-radius:50%;object-fit:cover;object-position:top;background:#fff}.dgs p{margin:0;font-size:13.5px;color:#4A3628;word-break:keep-all}.dgs em{font-style:normal;color:#C9601C;margin-left:8px}.dgs small{display:block;font-size:12px;color:#8A6A4E}
.dgr{flex:none;border-bottom:1px solid #F1E6D8}.dgt{width:100%;display:flex;justify-content:space-between;align-items:center;background:none;border:0;padding:11px 4px;min-height:44px;font:inherit;color:#4A3628;cursor:pointer}.dgt b{font-size:15px}.dgt span{font-size:13px;color:#8A6A4E}.dgr.full .dgt span{color:#B9831A;font-weight:700}
.dgg{display:none;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:8px;padding:2px 0 12px}.dgr.on .dgg{display:grid}.dgi{height:62px;border-radius:14px;background:#FFF9F1;display:flex;align-items:center;justify-content:center;overflow:hidden;cursor:pointer;padding:6px;box-sizing:border-box}.dgi img,.dgim img{max-width:100%;max-height:100%;object-fit:contain}.dgi>*{max-width:100%;max-height:100%}.dgi.no>*,.dgim.no>*{filter:brightness(0)!important;opacity:.13}.dgr.full .dgi{background:#FFF3D2}
.godp .dgim{height:110px;display:flex;align-items:center;justify-content:center!important}.godp.dgd h3,.godp.dgd p{text-align:center}.godp.dgd .gp{align-self:center;margin:6px auto 0}.godp .dgf{display:flex!important;gap:10px;justify-content:center!important;font-size:13px;font-weight:700}
"""
def _pre(c):
    import re
    return re.sub(r'([^{}]+)\{([^{}]*)\}',lambda m:','.join('#cafe '+x.strip() for x in m.group(1).strip().split(','))+'{'+m.group(2)+'}',c)
CSS = '\n/* 12/25 문제 모양 · 특별 손님 · 도감 */\n' + _pre(css)

def apply(s):
    def R(a,b,n=1):
        nonlocal s
        assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
    # ---------- 데이터: 옛 율미 문제 → 특별 손님 92문제
    i=s.index('const YQ=['); j=s.index('];',i)+2
    s=s[:i]+r"""/* 12/25 사장님: 특별 손님(율미 · 소피아 · 다니엘) 92문제 — 검토 시트 "3D 카페" 48~139행. c=반(1 씨앗 2 새싹 3 꽃잎) b=앱 책 id l=들려줄 말.
   확률은 놓은 물건으로(시트 13~15행). 그림이 없는 손님은 ready:0 → 안 나옴 */
const SPQ=__CAFE_SPQ__.map(q=>Object.assign(q,{x:window.__exT(q.x)}));
const SPG={ym:{name:'율미 선생님',es:'la profe Yoolmi',face:'a/yoolmi_face.webp',ready:1,cls:[1,2,3],base:20,up:[['kw',null,10],['cloth',['hanok'],10]],say:['진짜 한국어 문제예요! 맞혀 볼래요?','¡Una pregunta de coreano de verdad!'],how:['한글 소품 +10 · 한복 +10','Adorno hangul +10 · Hanbok +10']},
 sf:{name:'소피아',es:'Sofía',face:'a/sf_face.webp',ready:__SF_READY__,cls:[1,2],base:10,up:[['tp',['berry','winter'],15],['cloth',['berry'],10]],say:['읽기랑 쓰기는 저랑 같이 연습해요!','¡Practiquemos lectura y escritura!'],how:['컵케이크 스탠드 · 토끼 인형 +15 · 딸기 모자 +10','Torre de cupcakes o conejito +15 · Gorro de fresa +10']},
 dn:{name:'다니엘',es:'Daniel',face:'a/dn_face.webp',ready:__DN_READY__,cls:[3],base:10,up:[['cp',['wood','bunsik','mint'],15],['cloth',['wood'],10]],say:['문법이 궁금해요. 도와줄래요?','Tengo una duda de gramática. ¿Me ayudas?'],how:['계산대 · 호출 벨 · 테이크아웃 컵 +15 · 바리스타 앞치마 +10','Caja, timbre o vasos +15 · Delantal de barista +10']}};
"""+s[j:]
    R("'owl','ym','dg','bs']);","'owl','ym','dg','bs','sf','dn']);")
    # ---------- 등장
    R(" if(!re&&S.yoolmi&&S.arrived===n-1){g={G:{k:'ym',name:'율미 선생님',coin:30,t:3},gi:3,m:MENU[0],ym:pick(YQ),yo:true};S.yoolmi=false}",
      " const spx=re?-1:(S.sps||[]).findIndex(x=>S.arrived>=x.at);\n  if(spx>=0&&S.sel.size){const k=S.sps.splice(spx,1)[0].k;g={G:{k,name:SPG[k].name,coin:30,t:3},gi:3,m:pickMenu(),ym:spQ(k),yo:true}}")
    R("function spawn(){","""/* 특별 손님 확률(%) · 오늘 올 손님(최대 2명, 같은 손님은 1번) · 문제(읽은 책 것 먼저) */
 function spOdds(k){const G=SPG[k];if(!G||!G.ready||!G.cls.includes(CLS))return 0;let o=G.base+(k==='ym'&&(S.exp|0)>=2?10:0);G.up.forEach(([sl,ts,n])=>{const e=S.eq[sl];if(e&&(!ts||ts.includes(e)))o+=n});return Math.min(o,k==='ym'?40:35)}
 function spPick(){const F=window.__spForce;if(!F&&(S.helping||(typeof obSt==='function'&&obSt()===1)))return [];const n=nGuests(),L=F||shuf(Object.keys(SPG)).filter(k=>Math.random()*100<spOdds(k));return L.slice(0,2).map((k,i)=>({k,at:i?Math.max(1,n-3):n-1})).reverse()}
 const SPU={};
 function spQ(k){const rd=b=>{try{return localStorage.getItem('yoolmi-book-'+b)==='1'}catch(e){return false}},A=SPQ.map((q,i)=>({q,i})).filter(x=>x.q.g===k&&x.q.c===(k==='dn'?3:k==='sf'?Math.min(2,CLS):CLS));let L=A.filter(x=>!x.q.b.length||x.q.b.some(rd));if(L.length<3)L=A.slice(0,Math.max(5,L.length));SPU[k]=SPU[k]||[];let N=L.filter(x=>!SPU[k].includes(x.i));if(!N.length){SPU[k]=[];N=L}const x=pick(N);SPU[k].push(x.i);return x.q}
 function spawn(){""")
    R("g.el=sprite('a/ym_wave.webp',DOOR.x,DOOR.y,CH);","const K=g.G.k,SG=SPG[K];g.el=sprite(`a/${K}_wave.webp`,DOOR.x,DOOR.y,CH);")
    R("t.innerHTML='율미 선생님<small>la profe Yoolmi</small>'","t.innerHTML=`${SG.name}<small>${SG.es}</small>`")
    R("walkPts(g.el,'ym',gRoute(S.exp,seat.ap),()=>sitDown(g.el,'ym',seat,()=>{","walkPts(g.el,K,gRoute(S.exp,seat.ap),()=>sitDown(g.el,K,seat,()=>{")
    R("g.el.querySelector('img').src='a/ym_3.webp';","g.el.querySelector('img').src=`a/${K}_3.webp`;")
    R("b.innerHTML='<b style=\"font-size:11px;color:#8A5A12\">율미 선생님의 특별 문제</b>';g.el.appendChild(b)","b.innerHTML=`<b style=\"font-size:11px;color:#8A5A12\"><span>${SG.name}</span> <span>특별 문제</span></b>`;g.el.appendChild(b)")
    i=s.index(' function walkY(g,seat)'); j=s.index(' function orderY(g)'); s=s[:i]+s[j:]
    i=s.index(' function orderY(g)'); j=s.index(' function walk(e,k,x,y,done,ms)')
    s=s[:i]+r""" /* 12/25: 특별 손님은 보너스 — 맞히면 메뉴 1개 서빙 + 지폐, 틀려도 재료·지폐·콤보·별 손해 없음 (사장님 12/20 15:44) */
 function orderY(g){if(S.busy||g.solved)return;S.busy=true;const Q=g.ym,SG=SPG[g.G.k],O=shuf([Q.a,...Q.o]),long=O.some(o=>o.length>7);let sel=-1;sheet.classList.add('on');
  const esc1=t=>t.replace('\"','“').replace('\"','”');
  const head=`<div class="who"><span class="face" style="background:#FFF0C4"><img src="${SG.face}" style="height:64px;border-radius:50%"></span><div class="say">${SG.say[0]}<small>${SG.say[1]}</small></div></div>
  <div class="ticket" style="background:#FFF6D8"><div class="tt"><span>${SG.name}</span> <span>특별 문제</span><small>${Q.es||'힌트 없는 어려운 문제 · Sin pista en español'}</small></div><div class="pr"><span class="cc s"></span>+${WN(price(g))}</div></div>`;
  function draw(fb){let n=0;const bl=esc1(Q.q).replace(/___/g,()=>`<span class="yb">${sel>=0?(Q.a.includes(', ')?Q.a.split(', ')[n++]:Q.a):'?'}</span>`);
   sheet.innerHTML=`<div class="qz qy">${head}${Q.l?`<div class="ask"><span class="lsn"><button type="button" class="ply">듣기 · Oír</button></span></div>`:''}<div class="ysent">${bl}</div><div class="opts ${long?'lg':''}">${O.map((o,i)=>`<button class="opt yo ${sel>=0?(o===Q.a?'good':i===sel?'bad':'used'):''}" data-i="${i}">${o}</button>`).join('')}</div>${fb||''}</div>`;
   const pl=sheet.querySelector('.ply');if(pl)pl.onclick=()=>sayKo(Q.l);
   sheet.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(sel>=0)return;sel=+b.dataset.i;g.solved=1;const ok=O[sel]===Q.a;cafeFx(ok?'ok':'no');if(!ok)(S.wrongs=S.wrongs||[]).push({k:'',nm:SG.name,menu:SG.name,task:'특별 문제',ask:Q.q.replace(/___/g,'＿'),listen:Q.l||'',show:Q.a,ex:Q.x,pick:O[sel],to:0});
    draw(`<div class="fb ${ok?'ok':'no'}">${ok?'정답이에요! 보너스 지폐를 받아요 · ¡Correcto!':'아쉬워요. 괜찮아요, 줄어드는 건 없어요 · No pierdes nada'}</div><div class="yx">${Q.x}</div><button class="big">${ok?'서빙하기 · Servir':'다음에 또 도전할게요 · Otra vez será'}</button>`);
    sheet.querySelector('.big').onclick=()=>{sheet.classList.remove('on');if(ok){if(g.G.k==='ym')S.stamps++;S.combo++;showCombo();make(g)}else{S.spMiss=(S.spMiss|0)+1;leave(g,false)}}})}
  if(/dbg/.test(location.search))window.__q={ans:[Q.a]};draw();if(Q.l)setTimeout(()=>sayKo(Q.l),350)}
"""+s[j:]
    # ---------- 주문 화면: 모양 3가지
    R("function draw(fb,cls,last){const cup=Q.type==='mc'?","function draw(fb,cls,last){const one=Q.ans.length===1&&Q.type!=='mc',cup=Q.sent?`<span class=\"ysent\">${Q.sent.replace('\\u0001',`<span class=\"yb\">${pk[0]?chunk(pk[0]):'?'}</span>`)}</span>`:Q.fix||one?(Q.made?`<span class=\"s mk\">${Q.made}</span>`:''):(Q.pre?`<span class=\"pre\">${Q.pre}</span>`:'')+(Q.type==='mc'?")
    R(""">${pk[i]?chunk(pk[i]):''}</span>`).join('');
   const hs=""",""">${pk[i]?chunk(pk[i]):''}</span>`).join(''));
   const hs=""")
    R("""<div class="cup">${cup}</div><div class="opts">${Q.opts.map((o,i)=>`<button class="opt ${used.has(i)?'used':''}\"""","""<div class="cup ${cup?'':'no'}">${cup}</div><div class="opts ${Q.fix?'fx':''}">${Q.opts.map((o,i)=>`<button class="opt ${one&&pk.done?(o===Q.ans[0]?'good':used.has(i)?'bad':'used'):used.has(i)?'used':''}\"""")
    R("if(Q.type==='mc'){const w=Q.opts.findIndex((o,i)=>o!==Q.ans&&!used.has(i));","if(Q.type==='mc'||Q.ans.length===1){const w=Q.opts.findIndex((o,i)=>o!==(Array.isArray(Q.ans)?Q.ans[0]:Q.ans)&&!used.has(i));")
    R("""맞아요! “${Q.show}” 토순이가 만들어요 · ¡Correcto!`)""","""맞아요! “${Q.show}” 토순이가 만들어요 · ¡Correcto!`)+(Q.fix&&Q.ex?`<small class="qex">${Q.ex}</small>`:'')""")
    R("const TASK_REQ={","const TASK_DO={'주문한 글자를 골라요':'들은 글자를 골라요 · Elige la sílaba que oyes','맞는 단어를 골라요':'뜻에 맞는 단어를 골라요 · Elige la palabra','빈칸을 채워요':'빈칸에 들어갈 말을 골라요 · Completa la frase','틀린 곳을 찾아요':'틀린 곳을 눌러요 · Toca el error','듣고 글자를 만들어요':'순서대로 놓아요 · Ponlo en orden','글자를 순서대로 놓아요':'순서대로 놓아요 · Ponlo en orden','문장을 만들어요':'순서대로 놓아요 · Ponlo en orden'};\nconst TASK_REQ={'주문한 글자를 골라요':'소리를 듣고 글자를 골라 주세요','맞는 단어를 골라요':'뜻에 맞는 단어를 골라 주세요','빈칸을 채워요':'빈칸을 채워 주세요','틀린 곳을 찾아요':'잘못 만든 곳을 찾아 주세요',")
    R("const TASK_ES={","const TASK_ES={'주문한 글자를 골라요':'Elige la sílaba que oyes','맞는 단어를 골라요':'Elige la palabra correcta','빈칸을 채워요':'Completa la frase','틀린 곳을 찾아요':'Encuentra el error',")
    # 할 일 한 줄(문제 바로 아래)
    R("""발음 · ¿Cómo suena?</button></span></div>`:Q.ask?`<div class="ask"><b>${Q.ask}</b></div>`:''}""","""발음 · ¿Cómo suena?</button></span><small class="qdo">${TASK_DO[Q.task]||''}</small></div>`:Q.ask?`<div class="ask"><b>${Q.ask}</b><small class="qdo">${TASK_DO[Q.task]||''}</small></div>`:''}""")
    # 틀린 문제 보기: 설명도
    R("""<b class="ok">${w.show}</b></div>""","""<b class="ok">${w.show}</b></div>${w.ex?`<div class="yx">${w.ex}</div>`:''}""")
    # 결과: 특별 손님을 못 맞혀도 별이 줄지 않음
    R("const n=S.so?Math.max(1,S.res.length):nGuests(),ok=","const n=Math.max(1,(S.so?Math.max(1,S.res.length):nGuests())-(S.spMiss|0)),ok=")
    R("a.yo?'a/yoolmi_face.webp'","a.yo?SPG[a.k].face",2)
    # ---------- 다시 올 손님: 앱을 껐다 켜도 남음
    R("S.queue=S.retry.splice(0);","S.queue=[...(S.queue||[]),...S.retry.splice(0)].slice(-6);S.sps=spPick();S.spMiss=0;")
    # ---------- 도감
    R("const tabs=['뽑기','매장','직원'],","const tabs=['뽑기','매장','직원','도감'],")
    R("items=['꾸미기','뽑기'].includes(S.tab)","items=['꾸미기','뽑기','도감'].includes(S.tab)")
    R("${S.tab==='뽑기'?gacha_():S.tab==='꾸미기'?deco_():","${S.tab==='뽑기'?gacha_():S.tab==='도감'?dogam_():S.tab==='꾸미기'?deco_():")
    R("sheet.querySelector('.x').onclick=idle;{const mb=sheet.querySelector('.mvbtn');","sheet.querySelector('.x').onclick=idle;if(S.tab==='도감')dogamBind();{const mb=sheet.querySelector('.mvbtn');")
    R(" function shop(){",r""" /* 12/25 사장님: 물건 도감. 뽑기로 모으는 물건 전부를 테마별로. 없는 물건은 그림자. 모은 수 → 친구를 도와줄 때 내 몫 지폐 +10~50% (12/20 결정). 가진 목록(own)만 세므로 새로 저장하는 것 없음 */
 const DGN=[[15,10],[30,20],[50,30],[80,40]];
 const dgAll=()=>GM.flatMap(m=>m.slots).flatMap(k=>TS(k).filter(t=>!(XP[k]&&!XP[k][t.id])).map(t=>({k,t:t.id,own:(k+':'+t.id) in S.own})));
 const dgPct=()=>{const A=dgAll(),n=A.filter(x=>x.own).length;return n>=A.length?50:DGN.reduce((p,[a,b])=>n>=a?b:p,0)};
 const dgCell=x=>`<div class="dgi ${x.own?'':'no'}" data-k="${x.k}" data-t="${x.t}" role="button" tabindex="0">${itemIm(x.k,x.t,0).replace('<img ','<img loading="lazy" ')}</div>`;
 let DGO=null;
 const dgRows=()=>{const A=dgAll(),R=THEMES.map(t=>({id:t.id,nm:t.name,L:A.filter(x=>x.t===t.id)}));R.push({id:'_o',nm:'토순이 옷 더',L:A.filter(x=>OUTF.some(o=>o.id===x.t))},{id:'_z',nm:'낱개 물건',L:A.filter(x=>x.t.startsWith('lz-'))});return R.filter(r=>r.L.length)};
 function dogam_(){const R=dgRows(),A=R.flatMap(r=>r.L),n=A.filter(x=>x.own).length,T=A.length,p=dgPct(),nx=[...DGN,[T,50]].find(([a])=>n<a);if(!DGO)DGO=(R.find(r=>r.L.some(x=>x.own)&&r.L.some(x=>!x.own))||R[0]).id;
  const sp=Object.keys(SPG).filter(k=>SPG[k].ready&&SPG[k].cls.includes(CLS));
  return `<div class="dgw"><div class="dgh"><div class="dgn"><b>${n}</b> / ${T}<small>모은 물건<i class="esi">Tu colección</i></small></div><div class="dgp"><div class="dgbar"><i style="width:${Math.round(100*n/(nx?nx[0]:T))}%"></i></div><p>${nx?`<span>${nx[0]-n}개 더 모으면 친구를 도울 때 내 지폐 +${nx[1]}%</span>`:'<span>모두 모았어요!</span>'}${p?`<em>지금 +${p}%</em>`:''}</p></div></div>
  ${sp.length?`<div class="dgs">${sp.map(k=>`<div><img src="${SPG[k].face}" alt=""><p><b>${SPG[k].name}</b><em>올 확률 ${spOdds(k)}%</em><small>${KOU()?SPG[k].how[0]:SPG[k].how[1]}</small></p></div>`).join('')}</div>`:''}
  ${R.map(r=>{const m=r.L.filter(x=>x.own).length,f=m===r.L.length;return `<div class="dgr ${r.id===DGO?'on':''} ${f?'full':''}" data-r="${r.id}"><button class="dgt"><b>${r.nm}</b><span>${f?'완성 · ':''}${m}/${r.L.length}</span></button><div class="dgg">${r.id===DGO?r.L.map(dgCell).join(''):''}</div></div>`}).join('')}</div>`}
 const KOU=()=>{try{return (localStorage.getItem('yoolmi-lang')||'es')==='ko'}catch(e){return true}};
 function dogamBind(){const R=dgRows(),W=sheet.querySelector('.dgw');W.onclick=e=>{const c=e.target.closest('.dgi'),h=e.target.closest('.dgt');
   if(h){const r=h.parentNode,op=!r.classList.contains('on');W.querySelectorAll('.dgr.on').forEach(x=>{x.classList.remove('on');x.querySelector('.dgg').innerHTML=''});DGO=op?r.dataset.r:'-';if(op){r.classList.add('on');r.querySelector('.dgg').innerHTML=R.find(x=>x.id===r.dataset.r).L.map(dgCell).join('');r.scrollIntoView({block:'nearest',behavior:'smooth'})}return}
   if(c){const k=c.dataset.k,t=c.dataset.t,own=(k+':'+t) in S.own,g=GG[gGrade(t)],m=GM.find(x=>x.slots.includes(k)),lv=TH(t)&&TH(t).lv>lvOf(),o=gOv();
    o.innerHTML=`<div class="godp dgd"><div class="dgim ${own?'':'no'}">${itemIm(k,t,0)}</div><h3>${itNm(k,t)}</h3><div class="dgf"><span style="color:${g.c}">${g.t}</span><span>${m?m.nm:''}</span></div><p>${own?'<span>모은 물건이에요. 꾸미기에서 놓아 보세요.</span>':lv?'<span>카페가 더 커지면 캡슐에서 나와요.</span>':'<span>캡슐 배달이나 오늘의 진열대에서 만날 수 있어요.</span>'}</p><button class="gp">알겠어요</button></div>`;o.querySelector('.gp').onclick=()=>{o.classList.remove('on');o.innerHTML=''}}}}
 function shop(){""")

    s=s.replace('__CAFE_SPQ__',json.dumps(json.load(open(os.path.join(H,'cafe-sp.json'))),ensure_ascii=False,separators=(',',':')),1)
    for k,f in (('__SF_READY__','sf'),('__DN_READY__','dn')): s=s.replace(k,'1' if os.path.exists(os.path.join(H,'..','..','assets','media','cf-%s_wave.webp'%f)) else '0',1)
    return s
