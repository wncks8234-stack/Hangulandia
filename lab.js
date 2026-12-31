/* 레시피 연구소 놀이 화면 (2026-12-26 사장님: 레시피 순서대로 3가지 + 오늘의 히든 = 깜짝 실험 캡슐)
   주스 = 한 글자(듣고 쓰기 → 모음 바꾸기 → 보고 읽기), 쿠키 = 단어(뜻 → 순서 → 듣고 쓰기), 케이크 = 문장(고치기 → 순서 → 듣고 만들기)
   HLLab.open({k, id, d, ko, name, hid, bat, words, say(글), onDone([맞음,…]) → {add, master, research, lpt, max, cafe}, onCafe(), onClose()})
   화면과 문제만 맡고, 당근 · 연구 칸 · 냉장고는 lab-proto.html의 award()가 맡아요. */
(function () {
  const CSS = `#hlb{position:fixed;inset:0;z-index:2147480000;overflow:hidden;overflow:clip;font-family:"Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif;color:#234852;-webkit-user-select:none;user-select:none;touch-action:manipulation;line-height:normal;text-align:left;letter-spacing:0}
#hlb *{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}#hlb button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;padding:0;box-shadow:none;min-width:0;min-height:0}#hlb button:focus-visible{outline:3px solid #22727f;outline-offset:2px}#hlb img{max-width:none}
#hlb #st{position:absolute;left:50%;top:0;width:390px;transform-origin:0 0;overflow:hidden;overflow:clip;background:#c4ecfa;touch-action:manipulation}
#hlb #st *{position:absolute}
#hlb #st .in,#hlb #st .in *{position:static}
#hlb #menu,#hlb #lbx{inset:0}
#hlb .vs{z-index:3}
#hlb #lbx{overflow:hidden;overflow:clip;opacity:0;visibility:hidden;background:#a9f0f8}
/* 방: 위 천장과 아래 작업대는 그대로, 가운데 벽만 폰 키에 맞게 늘어남 */#hlb #lbg{left:50%;width:470px;top:calc(-49px + var(--td,0px));margin-left:-235px;border-style:solid;border-width:142px 0 507px;border-color:transparent}
/* 문제를 푸는 동안: 벽의 기계와 판 줄을 가려 문제만 보이게 */#hlb #vl{left:-60px;right:-60px;top:calc(47px + var(--td,0px));bottom:150px;background:linear-gradient(var(--wl,#e0f4f7) 78%,transparent);opacity:0;transition:opacity .5s}#hlb #lbx.q #vl{opacity:.86}
#hlb #lbx.ng{background:#17324F}#hlb .ng #sl,#hlb .ng #play>div{color:#234852}#hlb .ng .bk b{color:#FFF3CF}#hlb #lbx.ng #fx>div,#hlb #lbx.ng~#fx>div{color:#FFF3CF}
#hlb .ng #x,#hlb .ng #ttl,#hlb .ng #ask h2,#hlb .ng #ask small,#hlb .ng .cp p,#hlb .ng .cp p small,#hlb .ng #end>h1,#hlb .ng #end>p,#hlb .ng #end .txt{color:#FFF3CF}
#hlb #ttl .hn{position:static;display:inline-block;min-width:20px;height:23px;margin-right:2px;padding:0 2px;border-radius:7px;background:#fff;color:#33648F;font-size:15px;line-height:23px;text-align:center;font-style:normal;vertical-align:middle}#hlb #ttl .hn.y{background:#FFE9A8;color:#5A3A12}#hlb #ttl u{position:static;display:inline-block;width:5px}
/* 맨 위: 이름은 천장 가운데, 요리 단계 셋은 천장 줄에 등처럼 달림 */
#hlb #bar{left:0;right:0;top:0;height:68px}
#hlb #x{left:8px;top:-4px;width:48px;height:48px;font-size:20px}
#hlb #ttl{left:56px;right:56px;top:5px;height:22px;line-height:22px;font-size:17px;text-align:center}
#hlb #ss{left:50%;transform:translateX(-50%);top:29px;height:34px}
#hlb #ss i{top:0;width:34px;height:34px;border-radius:50%;background:#fff}
#hlb .ng #ss i{background:#dfeaf5}
#hlb #ss i.on img,#hlb #ss i.ok img,#hlb #ss i.no img{opacity:1}
#hlb #ss i img{left:0;top:0;width:34px;opacity:.4;transition:opacity .4s}
#hlb #ss i::after{content:'';position:absolute;inset:-3px;border-radius:50%;border:3px solid transparent;transition:border-color .4s}
#hlb #ss i.on::after{border-color:#f39a3d}
#hlb #ss i.ok::after{border-color:#3aa66b}
#hlb #ss i.no::after{border-color:#e8c9a8}
#hlb #ask{left:20px;right:20px;top:calc(74px + var(--td,0px)*1.55);height:100px;text-align:center;opacity:0}
/* 문제: 할 일 한 문장 + 재생 버튼과 뜻 */
#hlb #ask .do{left:-6px;right:-6px;top:0;height:24px;line-height:24px;font-size:calc(19px + var(--td,0px)*.16);white-space:nowrap;color:#2b5a66}
#hlb .ng #ask .do{color:#FFF3CF}
#hlb #ask .ql{left:-6px;right:-6px;top:calc(33px + var(--td,0px)*.45);display:flex;align-items:center;justify-content:center;gap:14px;min-height:50px}
#hlb #ask .ql>*{position:relative}
#hlb #ask h2{margin:0;font-weight:700;line-height:1.18;min-width:0}
#hlb #ask .ql.w h2{text-align:left}
#hlb #spk{flex:none;width:calc(50px + var(--td,0px)*.55);height:calc(50px + var(--td,0px)*.55);border-radius:50%;background:#23808e;color:#fff;display:flex;align-items:center;justify-content:center}
#hlb #spk svg{position:relative!important}
#hlb #sl{left:0;right:0;top:196px;height:62px}
#hlb .s{top:0;height:58px;border-radius:15px;border:2px solid transparent;background:rgba(255,255,255,.7);text-align:center;font-size:32px;line-height:54px}
#hlb .s.f{border-style:solid;border-color:#fff;background:#fff}
#hlb .s.now{border-color:#e07b2a}
#hlb .pc{border-radius:17px;background:#fff;text-align:center;font-size:32px;line-height:58px;height:58px}
#hlb .pc span{inset:0}
#hlb .pc.o{height:66px;line-height:62px;border-radius:50%;background:none;font-size:33px}
#hlb .pc.o span,#hlb .vw,#hlb .s.f.o{background:#fff!important}
#hlb .s.o{border-radius:50%}
#hlb .pc.o span{border-radius:50%}
#hlb .pc.o.c span{background:#cfe3f7!important}
#hlb .pc.o.v span,#hlb .vw{background:#f9d3de!important}
#hlb .bk{top:0;border-radius:22px;background:rgba(255,255,255,.7);border:2.5px solid transparent;transition:border-color .3s,background .3s}
#hlb .bk.on{border-color:#e07b2a;background:#fff}
#hlb .js{line-height:1;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:calc(9px + 6px*var(--u,1))}
#hlb .js.c{background:#e4f0fb;color:#33648f}
#hlb .js.v{background:#fdebf0;color:#99405c}
#hlb .js.v.l{align-items:flex-end;justify-content:flex-end;padding:0 calc(7px*var(--u,1)) calc(4px*var(--u,1))}
#hlb .js.v.l.f{font-size:calc(30px*var(--u,1));padding:0 calc(5px*var(--u,1)) 0}
#hlb .js.v.l~.c{box-shadow:0 0 0 4px #fff}
#hlb .js.f{font-size:calc(32px*var(--u,1));color:#234852}
#hlb .js.f.c{background:#cfe3f7}
#hlb .js.f.v{background:#f9d3de}
#hlb .bk b{inset:0;font-size:calc(54px*var(--u,1));text-align:center;opacity:0}
#hlb .nk .js,#hlb .nk .js.f{background:none!important;box-shadow:none!important;color:#234852}#hlb .nk .js.f{font-size:calc(30px*var(--u,1))!important}#hlb .nk .pc.o.c span,#hlb .nk .pc.o.v span{background:#fff!important}
#hlb #nl .sub i{font-style:normal;padding:1px 10px;border-radius:9px;background:#cfe3f7;color:#234852}
#hlb #nl .sub i.v{background:#f9d3de}
#hlb .pc.o.rd span{color:#23808e;display:flex;align-items:center;justify-content:center}
#hlb .pc.o.rd span svg{position:relative!important}
#hlb .pc.o.rd.on span{border-color:#e07b2a;border-width:3px}
#hlb #tos{animation:hlbbr 3.6s ease-in-out infinite alternate}
@keyframes hlbbr{from{translate:0 0}to{translate:0 -4px}}
#hlb #tw{left:0;right:0;top:66px;height:30px;text-align:center;font-size:19px;line-height:30px;color:#2f6270}
#hlb #tw i{display:inline-block;position:relative!important;min-width:30px;height:30px;margin:0 3px;border-radius:50%;border:2px dashed #4d9aa6;font-style:normal;line-height:26px;vertical-align:top}
#hlb #tw i.y{border:2px solid #fff;background:#fff;color:#cf5316;font-weight:700}
#hlb .sw{border-radius:50%;border:7px solid;border-right-color:transparent!important;border-left-color:transparent!important;opacity:0}
#hlb .bob{animation:hlbbob 4s ease-in-out infinite alternate}
@media(prefers-reduced-motion:reduce){#hlb .bob,#hlb #tos{animation:none!important}}
@keyframes hlbbob{from{transform:translateY(-5px)}to{transform:translateY(6px)}}
#hlb #play{inset:0;pointer-events:none}
#hlb #play>*{pointer-events:auto}
#hlb #tos{left:4px;height:178px;transform-origin:50% 100%;z-index:3}
/* 만들어지는 메뉴: 완성 그림 하나를 밑그림(.gh)과 진짜(.rl) 두 겹으로. 주스 = 차오름, 쿠키 = 반죽 → 노릇, 케이크 = 아래부터 */
#hlb #mk{z-index:3;opacity:0}#hlb #mk img{left:0;top:0;width:100%;height:100%}
#hlb .lc{pointer-events:none;height:auto}#hlb #mk .it{left:50%;top:auto;bottom:0;height:auto;translate:-50% 0}
#hlb #mk .gh{filter:grayscale(1) brightness(1.3) contrast(.8);opacity:0}#hlb #mk[data-n="0"] .gh{opacity:.42}#hlb #mk.ju .gh{opacity:0}
#hlb .ng #mk .gh,#hlb .ng #mk.ju[data-n="0"] .it{filter:brightness(0);opacity:.5}#hlb .ng #mk:not([data-n="0"]) .gh,#hlb .ng #mk.ju .gh{opacity:0}
#hlb .pr{width:9px;border-radius:6px;transform-origin:50% 0}
#hlb #mk .lt{width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.92);color:#234852;font-size:18px;font-weight:700;line-height:30px;text-align:center;transition:opacity .4s}
#hlb .nsp{display:inline-grid;place-items:center;width:40px;height:40px;margin-left:8px;vertical-align:middle;color:#23808e!important}#hlb .nsp svg{width:22px;height:22px}
#hlb #jl{display:none}
#hlb #pl{left:283px;width:98px;height:30px;z-index:3;opacity:0;transition:opacity .4s}
#hlb #pl.on{opacity:1}
#hlb #pls{left:0;width:390px;z-index:4}
#hlb .lf{font-size:20px;text-align:center;border-radius:12px;background:#fff;height:32px;line-height:32px;padding:0 9px;white-space:nowrap}
#hlb #say{left:14px;max-width:270px;padding:9px 15px;border-radius:17px;background:#fff;font-size:18px;line-height:1.35;z-index:5;opacity:0;word-break:keep-all}
#hlb #say::after{content:'';position:absolute;left:38px;bottom:-9px;border:solid transparent;border-width:10px 7px 0;border-top-color:#fff}
#hlb #card{left:45px;top:92px;width:300px;background:#fffaf0;border-radius:22px;padding:20px 22px;z-index:6;opacity:0;visibility:hidden;color:#3d2b22}
#hlb #card h3{font-size:25px;text-align:center}
#hlb #card .wd{text-align:center;font-size:19px;color:#7b5c47;margin:2px 0 12px}
#hlb #card .ln{display:flex;align-items:center;gap:13px;font-size:23px;height:56px;opacity:0}
#hlb #card .ln img{width:44px}
#hlb #card em{font-style:normal;font-size:17px;color:#7b5c47;margin-left:5px}
#hlb #nl section small em{font-style:normal;margin-left:6px}
#hlb #rg{border-radius:50%;background:rgba(255,255,255,.55);border:3px solid #fff}
#hlb #pin{width:0;height:0;border:solid transparent;border-width:15px 11px 0;border-top-color:#e07b2a}
#hlb .vw{width:58px;height:58px;border-radius:50%;background:#fff;font-size:30px;line-height:58px;text-align:center}
#hlb #mix{border-radius:50%;background:#f6d36b;width:112px;height:112px}
#hlb #mix b{left:0;right:0;top:13px;font-size:46px;line-height:52px}
#hlb #mix small{left:0;right:0;top:67px;font-size:17px}
#hlb .cp{width:104px;height:107px}
#hlb .cp img{left:0;top:0;width:104px}
#hlb .cp .u{clip-path:inset(0 0 49.5% 0)}
#hlb .cp .d{clip-path:inset(50% 0 0 0)}
#hlb .cp .gi{left:12px;top:6px;width:80px;opacity:0}
#hlb .cp p{left:-20px;right:-20px;top:111px;text-align:center;font-size:20px;line-height:1.2;opacity:0}
#hlb .cp p small{display:block;position:static!important;font-size:15.5px;color:#3c6974}
#hlb #end{inset:0;z-index:6;visibility:hidden;text-align:center}
#hlb #end h1{left:0;right:0;top:calc(78px + var(--td,0px)*1.3);font-size:33px}
#hlb #end p{left:30px;right:30px;top:calc(124px + var(--td,0px)*1.3);font-size:18.5px;line-height:1.45}
#hlb #dk{left:155px;height:150px}
#hlb #sun{left:75px;width:240px;height:240px;opacity:0}
#hlb #sun path{stroke:#fff;stroke-width:9;stroke-linecap:round}
#hlb .btn{height:52px;border-radius:26px;background:#f6d36b;color:#3d2b22;font-size:21px}
#hlb .txt{height:44px;font-size:18px;text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:1px}
#hlb #end .btn{left:65px;right:65px}
#hlb #end .txt{left:0;width:100%}
#hlb #cv{left:0;top:0;width:390px;z-index:7;pointer-events:none}
#hlb #fx{inset:0;z-index:7;pointer-events:none}
#hlb #note{inset:0;z-index:8;visibility:hidden;color:#3d2b22}
#hlb #note.on{visibility:visible}
#hlb #note::before{content:'';position:absolute;inset:0;background:rgba(22,70,82,.45);opacity:0;transition:opacity .4s}
#hlb #note.on::before{opacity:1}
#hlb #pg{left:0;right:0;top:56px;bottom:0;border-radius:26px 26px 0 0;background:#fffaf0;transform:translateY(105%)}
#hlb #pg>.in{display:flex;flex-direction:column;height:100%;padding:16px 24px 22px}
#hlb #pg header{display:flex;justify-content:space-between;align-items:center}
#hlb #pg header b{font-size:26px}
#hlb #nl{flex:1;overflow-y:auto;margin:4px -6px 12px;padding:0 6px}
#hlb #nl .hd{display:flex;align-items:center;gap:14px;padding:6px 0 12px}
#hlb #nl .hd img{height:66px}
#hlb #nl .hd p{font-size:23px;line-height:1.3}
#hlb #nl .hd small{display:block;font-size:17px;color:#7b5c47}
#hlb #nl section{padding:12px 0 16px;border-top:1.5px dashed #e2cfb4}
#hlb #nl section small{display:block;font-size:16px;color:#8a6b55}
#hlb #nl .big{font-size:29px;font-weight:700;line-height:1.35}
#hlb #nl .big span,#hlb #nl .me span{position:relative!important;display:inline-block}
#hlb #nl .sub{font-size:18px;color:#7b5c47}
#hlb #nl .bad .big{color:#cf5316}
#hlb #nl .me{font-size:20px;color:#8c7768}
#hlb #nl span svg{position:absolute!important;left:-3px;width:calc(100% + 6px);height:9px;overflow:visible;clip-path:inset(-6px 100% -6px 0)}
#hlb #nl .me svg{top:50%}
#hlb #nl .big span svg{bottom:-4px}
#hlb #nl span path{fill:none;stroke:#f6c257;stroke-width:4.5;stroke-linecap:round}
#hlb #nl .me path{stroke:#c98a6a;stroke-width:3}
#hlb #pg .btn{flex:none;width:100%}
#hlb .hide{visibility:hidden!important}
#hlb #st{overflow:visible;background:none}#hlb #lbx{overflow:visible;background:none}#hlb #bar{top:calc(var(--td,0px) + var(--sat,0px))}
#hlb .js.t{background:#fdf1d6;color:#8a6212}#hlb .js.t.f{background:#fbe2b6;font-size:calc(22px*var(--u,1))}#hlb .b3 .js{font-size:calc(8px + 5px*var(--u,1))}#hlb .b3 .js.f{font-size:calc(23px*var(--u,1))}#hlb .b3 .js.v.l.f{font-size:calc(23px*var(--u,1))}#hlb #nl .sub i.t{background:#fbe2b6}
#hlb .js.v.l~.js.c{box-shadow:0 0 0 3px #fff}
#hlb #note{left:-60px;right:-60px}#hlb #pg{left:calc(60px - var(--ex,0px));right:calc(60px - var(--ex,0px))}#hlb #nl .big,#hlb #nl .me{overflow-wrap:anywhere}
#hlb.es .js{font-size:calc(5.5px + 6px*var(--u,1))}#hlb.es .b3 .js{font-size:calc(5px + 6px*var(--u,1))}#hlb.es .js.f{font-size:calc(32px*var(--u,1))}#hlb.es .b3 .js.f{font-size:calc(23px*var(--u,1))}
#hlb .hide{visibility:hidden!important}#hlb #ask2{inset:0 -60px;z-index:9;background:rgba(22,70,82,.5)}#hlb #ask2.hide{display:none}#hlb #ask2>.in{position:absolute!important;left:96px;right:96px;top:50%;transform:translateY(-50%);background:#fffaf0;border-radius:24px;padding:24px 22px 14px;text-align:center;color:#3d2b22}#hlb #ask2 b{font-size:24px;display:block}#hlb #ask2 p{font-size:17px;color:#7b5c47;margin:6px 0 16px;line-height:1.4}#hlb #ask2 button{width:100%}
#hlb #ask h2{overflow-wrap:break-word}#hlb #card p{white-space:normal}
`, HTML = `<div id="st"><div id="lbx"><div id="lbg"></div><div id="vl"></div><div id="bar"><button id="x">✕</button><span id="ttl"></span><div id="ss"></div></div><div id="ask"></div><div id="sl"></div><div id="play"></div><img id="tos" src="media/onb-lab-hi.webp" alt=""><svg id="pl" viewBox="0 0 98 30"><ellipse cx="49" cy="15" rx="47" ry="13" fill="#fff" stroke="#4d7f8a" stroke-width="2.4"/><ellipse cx="49" cy="13.5" rx="31" ry="7" fill="#e6f6f8"/></svg><div id="pls"></div><div id="mk"><img class="gh" alt=""></div><span id="jl"></span><p id="say"></p><div id="card"><div class="in"></div></div><div id="end"><svg id="sun" viewBox="-120 -120 240 240"></svg><img id="dk" alt=""><h1></h1><p></p><button type="button" class="btn"></button><button type="button" class="txt"></button></div></div><canvas id="cv"></canvas><div id="fx"></div><div id="ask2" class="hide"><div class="in"><b></b><p></p><button type="button" class="btn"></button><button type="button" class="txt"></button></div></div><div id="note"><div id="pg"><div class="in"><header><b></b><button type="button" class="txt"></button></header><div id="nl"></div><button class="btn"></button></div></div></div></div>`;
  const esc = (t) => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const L='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',V='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',TT=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  const syl=(c,v,t)=>String.fromCharCode(0xAC00+(L.indexOf(c)*21+V.indexOf(v))*28+(t?TT.indexOf(t):0));
  const cut=s=>{const n=s.charCodeAt(0)-0xAC00;return n<0||n>11171?null:[L[n/588|0],V[(n%588)/28|0],TT[n%28]]};
  const shuf=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]),one=a=>a[Math.random()*a.length|0];
  /* 소리가 같은 것끼리 한 반: ㅐ=ㅔ, ㅙ=ㅞ=ㅚ, ㅢ=ㅣ, 받침 ㄷ=ㅅ=ㅈ… 같은 반은 가짜 보기로 안 씀 */
  const VC=v=>({ㅔ:'ㅐ',ㅖ:'ㅐ',ㅒ:'ㅐ',ㅞ:'ㅙ',ㅚ:'ㅙ',ㅢ:'ㅣ'})[v]||v,TC=t=>!t?'':/[ㄱㄲㅋㄳㄺ]/.test(t)?'ㄱ':/[ㄷㅅㅆㅈㅊㅌㅎ]/.test(t)?'ㄷ':/[ㅂㅍㅄㄿ]/.test(t)?'ㅂ':/[ㄴㄵㄶ]/.test(t)?'ㄴ':/[ㅁㄻ]/.test(t)?'ㅁ':t==='ㅇ'?'ㅇ':'ㄹ';
  const snd=s=>{const a=cut(s);return a?a[0]+VC(a[1])+TC(a[2]):s};
  const has=t=>!window.hlKoHas||window.hlKoHas(t);
  const joinC=a=>a.reduce((t,c)=>c[0]==='+'?t+c.slice(1):(t?t+' ':'')+c,'');
  /* ---------- 문제 만들기 (퀴즈와 같은 은행 __QB) ---------- */
  /* 최근에 나온 말 40개: 남은 말이 있으면 그것부터 (고를 말이 적으면 절반까지만 피함) */
  let SEEN=[];try{SEEN=JSON.parse(localStorage.getItem('hl-lab-seen')||'[]')||[]}catch(e){}
  const fresh=(A,k)=>{const n=Math.min(40,A.length/2|0),R=new Set(SEEN.slice(-40)),F=A.filter(x=>!R.has(x[k]));if(F.length)return one(F);const L=A.slice().sort((a,b)=>SEEN.lastIndexOf(a[k])-SEEN.lastIndexOf(b[k]));return one(L.slice(0,Math.max(1,L.length-n)))};
  const seen=a=>{a.forEach(s=>{SEEN=SEEN.filter(z=>z!==s);SEEN.push(s)});SEEN=SEEN.slice(-80);try{localStorage.setItem('hl-lab-seen',JSON.stringify(SEEN))}catch(e){}};
  function maker(o){
    const QB=window.__QB||{},rows=k=>QB[k]||[],E=[...new Set(rows('juE').map(x=>x[0]))],H=[...new Set(rows('juH').filter(x=>x[4]!=='rare').map(x=>x[0]))],ALL=[...new Set(o.d>=2?[...E,...H]:E)].filter(s=>has(s)&&!(cut(s)[1]==='ㅢ'&&cut(s)[0]!=='ㅇ')&&!(/[ㅈㅉㅊ]/.test(cut(s)[0])&&/[ㅑㅕㅛㅠㅒㅖ]/.test(cut(s)[1]))/* 쟈=자, 져=저: 소리가 같아서 못 가림 */),bare=s=>!cut(s)[2],hard=o.d>=2;
    const PV=ALL.filter(bare),by={};PV.forEach(s=>{const c=cut(s)[0];(by[c]=by[c]||[]).push(s)});
    const dec=(j,n,ts=[])=>{/* 가짜 자모: 자음과 모음 섞어서. ts = 받침: 소리가 같은 자음은 보기로 안 냄 (책의 ㄱ과 ㅋ) */const C='ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ',W=hard?'ㅏㅓㅗㅜㅡㅣㅐㅘㅝㅟ':'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ',out=[];for(let i=0;i<60&&out.length<n;i++){const t=one([...(out.length%2?W:C)]);if(!j.includes(t)&&!out.includes(t)&&!j.some(x=>V.includes(x)&&V.includes(t)&&VC(x)===VC(t))&&!(C.includes(t)&&ts.some(x=>TC(x)===TC(t))))out.push(t)}return out};
    const blocks=w=>[...w].map(c=>{const a=cut(c);return a[2]?a:a.slice(0,2)});
    const pickQ=s=>{const B=blocks(s),j=B.flat();return{t:'pick',s,B,g:[0],d:dec(j,j.length>2?3:4,B[0].slice(2))}};
    const dialQ=s=>{const a=cut(s),v=[a[1]],cs=shuf(by[a[0]]||[]);cs.forEach(x=>{const y=cut(x)[1];if(v.length<4&&!v.some(z=>VC(z)===VC(y)))v.push(y)});return v.length<3?null:{t:'dial',s,c:a[0],v:shuf(v)}};
    const readQ=s=>{const a=cut(s),ok=x=>snd(x)!==snd(s),A=shuf(ALL.filter(x=>{const b=cut(x);return ok(x)&&b[2]===a[2]&&b[0]===a[0]})),B=shuf(ALL.filter(x=>{const b=cut(x);return ok(x)&&b[2]===a[2]&&b[1]===a[1]})),z=[...A.slice(0,1),...B.slice(0,1),...shuf(ALL.filter(ok))],out=[];z.forEach(x=>{if(out.length<2&&!out.some(y=>snd(y)===snd(x)))out.push(x)});return{t:'read',s,o:[s,...out]}};
    const juice=()=>{const cs=shuf(Object.keys(by).filter(c=>by[c].length>=5)),c=cs[0],hd=hard?shuf(by[c].filter(s=>H.includes(s))):[],S=[...hd,...shuf(by[c])].filter((s,i,a)=>a.findIndex(z=>snd(z)===snd(s))===i);let a=S[0],b=S[1],e=S[2];
      /* 받침: 씨앗 3챕터를 끝낸 뒤, 당근 사과 주스부터 */if(o.bat){const T=ALL.filter(s=>cut(s)[2]);a=one(T.filter(s=>cut(s)[0]===c))||one(T)||a;if(Math.random()<.5)e=one(T.filter(s=>s!==a&&snd(s)!==snd(a)))||e}
      return{w:[a,b,e].join(', '),j:1,q:[pickQ(a),dialQ(b)||pickQ(b),readQ(e)]}};
    /* 단어 */
    const WD=(()=>{/* 2026-12-26 사장님: 쿠키 = 단어 탐험 단어. 쉬움 씨앗 · 보통 새싹 · 어려움 꽃잎, 배운 챕터까지.
      rd = 씨앗 학생이 배운 글자(1 기본 · 2 쌍자음과 겹모음 · 3 받침): 못 읽는 단어는 안 냄. 1 · 2챕터는 읽을 수 있는 말이 적어서 뒤 챕터 말도 읽을 수 있으면 함께 */const wk=o.wk||99,rd=o.rd||3,nd=w=>{let n=1;for(const c of w){const z=cut(c);if(!z)return 3;if(z[2])return 3;if(/[ㄲㄸㅃㅆㅉ]/.test(z[0])||!/[ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ]/.test(z[1]))n=2}return n},a=rows(['ckA','ckB','ckC'][(o.wl||Math.min(3,o.d))-1]).filter(x=>rd<3?nd(x[0])<=rd:x[2]<=wk).map(x=>({w:x[0],es:x[1],tp:x[3],d:[],now:x[2]<=wk}));const u=new Set();return a.filter(x=>x.w.length>=2&&x.w.length<=(hard?4:3)&&/^[가-힣]+$/.test(x.w)&&x.es&&x.es.length<44&&has(x.w)&&!u.has(x.w)&&u.add(x.w))})();
    const SYL=new Set(WD.flatMap(x=>[...x.w]));/* 가짜 글자도 진짜 단어에 나오는 글자만 (볍·뵙 같은 낯선 글자 빼기) */
    const STOP=' de del la el los las un una a al en y o con por para se ser estar hacer tener que lo algo alguien ',NEAR=['그렇지만 그러나 그런데 하지만','직장 회사','매우 아주 너무 정말 진짜 참 무척','만나다 뵙다','전부 모두 다','계속 자꾸','세탁 빨래','아내 부인','직원 회사원','식당 음식점','이제 지금','그리고 또','그래서 그러니까 그러므로','바깥 밖','아이 어린이 어린아이','함께 같이','조금 좀','바로 금방 곧','기분 마음','교사 선생님','극장 영화관','노트 공책','동네 마을','마트 슈퍼마켓 시장 가게','점심 낮 정오','예쁘다 아름답다 귀엽다 멋있다 잘생기다','기쁘다 즐겁다 행복하다 신나다','슬프다 우울하다 섭섭하다','무료 공짜','시골 고향 동네 마을','멀다 멀리','가깝다 가까이 근처 주변','답답하다 귀찮다 지루하다','똑똑하다 훌륭하다','서다 일어서다 멈추다','크다 높다','돌아가다 돌아오다 다녀오다',/* 2026-12-27 단어 1,522개를 읽고 더함 */'감사 고맙다','미안 실례','여기 이곳 이쪽','거기 그곳 그쪽','저기 저곳 저쪽','놀다 즐기다','건너편 맞은편','잠깐 잠시 금방','최근 요즘 이제 지금','특히 특별히','결정 결심 정하다 선택 고르다','걱정 고민 불안 긴장','넘어지다 떨어지다 빠지다','줄다 줄이다','적당하다 알맞다 옳다 맞다','혼자 스스로 직접 따로','붙이다 붙다','모습 모양','편리 편안 편하다','기뻐하다 기쁘다 기쁨 행복','슬퍼하다 슬프다 슬픔','옛날 이전 과거','멈추다 서다 세우다','변하다 바꾸다 바뀌다','느낌 기분 생각 마음','이용 사용','참다 견디다','거의 대부분의','약간 조금 조금씩','젊다 어리다','보다 바라보다 쳐다보다','출발 떠나다','청소 정리 설거지 집안일','관광 구경 여행','아프다 편찮다','먹다 잡수시다','자다 주무시다','강하다 튼튼하다','늘다 많다'].map(z=>z.split(' '));
    const chooseQ=x=>{/* 뜻이 겹치는 단어는 한 문제에 같이 넣지 않음 (그것 · 그거, 가다 · 다니다) */const key=t=>t.toLowerCase().replace(/\(.*?\)/g,'').split(/[^a-záéíóúñü0-9]+/).map(z=>z.replace(/(?<=..[a-záéíóú])s$/,'')).filter(z=>z&&!STOP.includes(' '+z+' ')),K=key(x.es),G=NEAR.filter(z=>z.includes(x.w)).flat(),fit=y=>y.w!==x.w&&y.es!==x.es&&!G.includes(y.w)&&!key(y.es).some(z=>K.includes(z)),P=shuf(WD.filter(y=>fit(y)&&y.w.length===x.w.length)),/* 같은 주제 단어를 섞어야 뜻을 진짜로 알아야 풂 (사월: 구월 · 오월). 쉬움은 하나만 */TP=shuf(WD.filter(y=>y.tp===x.tp&&fit(y))).slice(0,hard?2:1),R=[...TP,...P,...shuf(WD.filter(fit))],out=[];R.forEach(y=>{if(out.length<2&&!out.includes(y.w))out.push(y.w)});return{t:'choose',s:x.w,es:x.es,o:[x.w,...out]}};
    const orderQ=x=>{const j=[...x.w],d=[],ok=t=>!j.includes(t)&&!d.includes(t)&&!j.some(y=>snd(y)===snd(t));x.d.filter(t=>ok(t)&&SYL.has(t)).slice(0,2).forEach(t=>d.push(t));{const N=[...SYL].filter(t=>t.length===1&&cut(t)),J=j.map(cut).filter(Boolean);shuf(N.filter(t=>{const c=cut(t);return J.some(a=>(a[0]===c[0]?1:0)+(a[1]===c[1]?1:0)+((a[2]||'')===(c[2]||'')?1:0)===2)})).forEach(t=>{if(d.length<2&&ok(t))d.push(t)})}for(let i=0;i<40&&d.length<Math.min(3,6-j.length);i++){const t=one([...one(WD).w]);if(ok(t))d.push(t)}return{t:'order',s:x.w,es:x.es,j,d}};
    const writeQ=x=>{/* 긴 단어는 몇 글자만 비워 둠: 자모 5개까지 */const B=blocks(x.w),g=[];let n=0;shuf(B.map((_,i)=>i)).forEach(i=>{if((!g.length)||n+B[i].length<=5){g.push(i);n+=B[i].length}});g.sort();const j=g.map(i=>B[i]).flat();return{t:'write',s:x.w,es:x.es,B,g,d:dec(j,Math.max(1,6-j.length),g.flatMap(i=>B[i].slice(2)))}};
    const fixWQ=x=>{const p=[...x.w],i=Math.random()*p.length|0,a=cut(p[i]),W=shuf([...'ㅏㅓㅗㅜㅣㅐㅡ']).filter(v=>VC(v)!==VC(a[1])),z=W.slice(0,3).map(v=>syl(a[0],v,a[2])),b=z[0];p[i]=b;return{t:'fix',s:x.w,es:x.es,p,i,b,o:[[...x.w][i],z[1],z[2]]}};
    /* 2026-12-26 사장님: 쿠키 1단계(씨앗) = 단어 하나를 세 번(뜻 · 순서 · 쓰기), 2 · 3단계 = 단어 3개. 같은 주제에서 고름(요일끼리, 과일끼리). 앞 문제 보기에 나온 단어는 뒤에서 안 물음 */const NW=WD.filter(x=>x.now);const word=()=>{const x=fresh(NW.length>=8&&Math.random()<.6?NW:WD,'w'),a=chooseQ(x);if(!hard)return{w:x.w,es:x.es,one:1,q:[a,orderQ(x),writeQ(x)]};const ok=(z,u)=>!a.o.includes(z.w)&&z.es!==x.es&&(!u||z.w!==u.w&&z.es!==u.es),pick=u=>{const S=WD.filter(z=>z.tp===x.tp&&ok(z,u));return fresh(S.length?S:WD.filter(z=>ok(z,u)),'w')},y=pick(),z=pick(y);return{w:[x,y,z].map(c=>c.w).join(', '),es:x.es,q:[a,orderQ(y),writeQ(z)]}};
    /* 문장 */
    const bc=s=>!!cut(s[s.length-1])&&!!cut(s[s.length-1])[2];
    const ST=(()=>{const f=k=>rows(k).map(x=>{const p=[],m=[];x[1].forEach((c,i)=>{if(c[0]==='+'&&p.length){p[p.length-1]+=c.slice(1);m[m.length-1]=[x[1][i-1],c.slice(1)]}else{p.push(c);m.push(null)}});const ds=[];x[2].forEach(c=>{if(c[0]!=='+'&&!p.includes(c)&&!ds.includes(c))ds.push(c)});return{s:joinC(x[1]),es:x[0],p,m,ds,x:x[3]||'',s0:x[4]||1,hi:k==='caH'}}).filter(x=>x.p.length>=2&&(x.p.length<=4&&x.p.every(t=>t.length<=6)&&x.s.length<=17||/* 꽃잎은 다섯 조각 문장까지 */x.hi&&x.p.length===5&&x.p.every(t=>t.length<=4)&&x.s.length<=22&&!/^(비가 와요 그래서|선생님 내일|민수야|커피가 뜨거워서)/.test(x.s))&&new Set(x.p).size===x.p.length&&has(x.s)),u=new Set();const eM=o.sE||8,hM=o.sH==null?8:o.sH;return(hard?[...f('caH'),...f('caE')]:f('caE')).filter(x=>x.s0<=(x.hi?hM:eM)).filter(x=>!u.has(x.s)&&u.add(x.s))})();
    /* 순서를 바꿔 말해도 맞는 덩어리: 조사나 때 말로 끝나는 덩어리끼리 (저는 매일 = 매일 저는). 이어진 문장(-서, -면…)은 순서가 정해져 있어 뺌 */
    const TM=/^(어제|오늘|내일|지금|매일|어젯밤에|작년에|올해|벌써|아직|같이)$/,OK5=/^(동생이 지금|어제 공원에서|어제 시장에서|아빠가 저에게|저는 친구에게|친구가 따뜻한|아까 마시던|탁자 밑에|집에 고양이|주말에 할머니|제 방 창문에서|매일 책을)/,/* 다섯 조각은 하나씩 읽고 되는 것만 *//* 규칙으로는 못 찾지만 읽어 보고 정한 문장: 덩어리 [처음, 끝) */MVS={'그 책을 다시 읽었어요':[[0,2],[2,3]],'친구와 함께 결혼식에 갔어요':[[0,2],[2,3]],'우유를 마시러 부엌에 가요':[[0,2],[2,3]],'호텔 근처에 큰 백화점이 있어요':[[0,2],[2,4]],'설날에는 가족과 떡국을 먹어요':[[0,1],[1,2],[2,3]],'책을 빌리러 도서관에 가요':[[0,2],[2,3]],'우유를 사러 가게에 갔어요':[[0,2],[2,3]],'우리 형은 작년에 의사가 되었어요':[[0,2],[2,3]],'가끔 가족과 옛날 영화를 봐요':[[0,1],[1,2],[2,4]]},mov=x=>{if(MVS[x.s])return MVS[x.s];const p=x.p,n=p.length,G=[];if(n>4&&!OK5.test(x.s)||/제가 (산|사는) /.test(x.s)||x.m.slice(0,-1).some(m=>m&&/^(으면|면|으러|러|지만|고|아서|어서|면서|으면서)$/.test(m[1])))return[];if(p.slice(0,-1).some((t,i)=>!x.m[i]&&/.(서|면|면서|니까|지만|러|려고|다가|는데)$/.test(t)||(/.고$/.test(t)&&!(i===n-2&&/^(싶|있)/.test(p[n-1])))))return[];let s=0;for(let i=0;i<n-1;i++){const m=x.m[i],e=m?!/^(와|과|하고|의|랑|이랑)$/.test(m[1]):TM.test(p[i])&&!(p[i]==='오늘'&&/^(아침|저녁|밤|점심)/.test(p[i+1]));if(e){G.push([s,i+1]);s=i+1}}if(G.length&&/^(아니에요|됐어요|되고|되세요\?)/.test(p[n-1])&&G[G.length-1][1]===n-1)G.pop();return G.length>1?G:[]};
    /* 2026-12-27: 문장을 하나씩 읽고 더한, 다르게 놓아도 맞는 순서 (숫자 = 조각 번호. 1023 = 둘째 조각부터) */
    const ORS={'배가 아파서 밥을 못 먹어요':'20134','만약 비가 오면 집에 있어요':'10234','친구가 따뜻한 커피를 천천히 마셔요':'03124 12034 12304 30124 31204','올해 꼭 한국에 가기를 바라요':'02134 10234 12034 20134 21034','이 책은 한국어를 배우기에 좋아요':'23014','오늘은 날이 좋아서 공원에 가요':'10234 12034 12304 03124','숙제에 대해 하나만 여쭙고 싶어요':'20134','선생님이 학생들을 일찍 가게 했어요':'02134 10234 12034 20134 21034','저는 아침에 일어나서 세수를 해요':'10234 12034 03124 30124','저는 음악을 들으면서 숙제를 해요':'12034 03124 30124','주말에는 집에서 쉬거나 친구를 만나요':'10234','우리 집이 학교보다 더 멀어요':'20134','엄마와 전화를 했어요':'102','친구하고 저는 영화관에 갔어요':'1023 1203 0213 2013 2103','걸으면서 음악을 들어요':'102','추워서 창문을 닫았어요':'102','어제는 정말 바빴어요':'102','물이 너무 뜨거워요':'102','날씨가 정말 좋네요':'102','머리가 너무 아파요':'102','그 사람은 정말 친절해요':'2013','제 동생은 정말 착해요':'2013','작년 여름은 정말 더웠어요':'2013','엄마가 만든 빵이 정말 맛있어요':'30124','천천히 조심해서 말했어요':'102','새 책을 모두 가지고 있어요':'20134','저는 거의 항상 집에서 먹어요':'03124 12034 12304 30124 31204','제가 혼자 다 했어요':'1023 0213 2013 1203 2103','저와 동생은 많이 닮았어요':'1023','시험에 붙으려고 열심히 공부해요':'2013','요리하다가 손을 데었어요':'102','밥을 먹은 후에 이를 닦아요':'30124','더우니까 창문을 엽시다':'102','어렸을 때 부산에서 살았어요':'2013','문이 저절로 열렸어요':'102','선생님께 질문을 드리고 대답을 들었어요':'10234','저는 고양이하고 강아지를 키워요':'1203','노래를 들으면서 청소를 해요':'2013','빵을 구워서 친구와 먹었어요':'2013','시간이 있으면 산책을 해요':'2013','저는 매운 음식을 못 먹어요':'12034','모든 사람이 조용히 앉았어요':'2013','저는 좋은 선생님이 되고 싶어요':'12034','교실에 아무도 없어요':'102','내일 여행을 가서 신나요':'1023','제주에서 귤을 먹고 싶어요':'1023','바람이 불어서 목도리를 해요':'2013','더워서 카디건을 벗어요':'102','화창해서 샌들을 신어요':'102','추워서 장갑을 껴요':'102','날씨가 추워서 코트를 입어요':'2013','배가 아파서 약을 먹어요':'2013','머리가 아파서 병원에 가요':'2013','배가 아프면 병원에 가세요':'2013','피곤해서 낮잠을 자요':'102'},ors=x=>ORS[x.s]?[x.p.map((_,i)=>i).join(''),...ORS[x.s].split(' ')]:[];
    const swapP=(n,p)=>{const b=bc(n);return /^(을|를)$/.test(p)?[b?'이':'가',b?'가':'이']:/^(이|가|은|는)$/.test(p)?[b?'을':'를',b?'를':'을']:null};
    /* 바꿔도 맞는 말이 되는 문장은 '틀린 조각'으로 안 씀 (떡볶이가 먹고 싶어요 · 가게를 열 시에 열어요) */const both=/싶어요$|^가게는 열|시작해요$|읽을게요$|가게 했어요$/;
    const fixable=x=>{if(both.test(x.s))return[];const c=x.m.map((z,i)=>z&&!/하는$/.test(x.p[i])&&i<x.p.length-1&&swapP(...z)?i:-1).filter(i=>i>=0);return c};
    /* 고치기 해설 = 바뀐 조사 이야기 하나 + 앞말의 받침 */const why=(n,p,nx)=>{const b=bc(n),t=/[을를]/.test(p)?0:/[이가]/.test(p)?/^(아니|됐|되)/.test(nx||'')?3:1:2;if(n==='제')return o.ko?'"저"에 "가"가 붙으면 "제가"예요.':'저 + 가 = 제가.';return o.ko?['누구를, 무엇을 → 을/를.','누가, 무엇이 → 이/가.','말하려는 것 뒤에는 은/는.',`"${/^아니/.test(nx||'')?'아니에요':'되다'}" 앞에는 이/가.`][t]+` "${n}"${b?'은':'는'} 받침이 ${b?'있':'없'}어서 "${p}".`:['을/를 marca el objeto.','이/가 marca el sujeto.','은/는 marca el tema.',`Antes de ${/^아니/.test(nx||'')?'아니에요':'되다'} va 이/가.`][t]+` ${n} ${b?'':'no '}tiene batchim: ${p}.`};
    const fixSQ=x=>{const i=one(fixable(x)),[n,p]=x.m[i],[w,bad]=swapP(n,p),/* 셋째 보기는 어떻게 읽어도 틀린 말로: 보통 '에', 바로 뒤가 있어요 · 없어요 · 가까워요 · 가요면 '에'가 맞는 말이 되므로 '의' */go=/^(가(까|요|서|르)|있|없|멀|데었)/.test(x.p[i+1]||''),P=[...x.p];P[i]=n+w;return{t:'fix',x:why(n,p,x.p[i+1]),s:x.s,es:x.es,p:P,i,b:n+w,a:x.p[i],o:[x.p[i],n+bad,n+(go?'의':'에')]}};
    const seqSQ=(x,h)=>{const d=x.ds.slice(0,x.p.length<3?2:1),c=fixable(x);if((!d.length||x.p.length<4&&(x.p.length<3||Math.random()<.5))&&c.length){const i=one(c),[n,p]=x.m[i],w=n+swapP(n,p)[0];if(!d.includes(w))d.push(w)}for(let i=0;d.length<(x.p.length<3?2:1)&&i<30;i++){const w=one(ST).p.slice(-1)[0];/* 정답 조각과 말뿌리가 같은 것(반가워요 · 반갑습니다)은 가짜로 안 씀 */if(!x.p.includes(w)&&!d.includes(w)&&!x.p.some(t=>t[0]===w[0]))d.push(w)}return{t:'order',x:x.x,s:x.s,es:x.es,j:x.p,d,h,mv:h||ORS[x.s]?[]:mov(x),od:h?[]:ors(x)}};
    const FX=ST.filter(x=>x.p.length>=3&&fixable(x).length);
    /* 케이크 2단계 = 꽃잎 문장 둘 + 새싹 문장 하나 */const HI=ST.filter(x=>x.hi),LO=ST.filter(x=>!x.hi);
    const sentence=()=>{const mixd=HI.length>=8&&LO.length>=8,lo=mixd?Math.random()*3|0:-1,P=i=>!mixd?ST:i===lo?LO:HI,F0=P(0).filter(x=>FX.includes(x)),x=fresh(F0.length?F0:FX,'s'),ln=a=>{const b=a.filter(y=>y.p.length>=3);return b.length>=40?b:a/* 고를 문장이 적으면 두 조각 문장도 */},Y=ln(P(1).filter(y=>y.s!==x.s&&y.es!==x.es)),Y1=Y.filter(y=>y.p.some(t=>x.p.includes(t))),y=fresh(Y1.length>8&&Math.random()<.5?Y1:Y,'s'),Z=ln(P(2).filter(z=>z.s!==x.s&&z.s!==y.s&&z.es!==x.es&&z.es!==y.es)),z=fresh(Z,'s');/* 1번에서 답을 다 본 문장을 2번에서 또 묻지 않음 */return{w:x.s,es:x.es,q:[fixSQ(x),seqSQ(y),seqSQ(z,1)]}};
    /* 깜짝 실험: 주스 = 글자만, 쿠키 = 글자 · 단어, 케이크 = 글자 · 단어 · 문장 */
    const SUR={a:()=>{const s=one(ALL.filter(z=>bare(z)||o.bat)),b=one(PV);return one([()=>pickQ(s),()=>dialQ(b)||readQ(s),()=>readQ(s)])()},b:()=>one([chooseQ,orderQ,writeQ,fixWQ])(fresh(WD,'w')),c:()=>Math.random()<.5?fixSQ(fresh(FX,'s')):seqSQ(fresh(ST.filter(x=>x.p.length>=3),'s'))};
    const surprise=()=>{const out=[];shuf({ju:['a','a','a'],ck:['a','b','b'],ca:o.nos?['a','b','b']:['a','b','c']}[o.k]).forEach(g=>{let q;for(let i=0;i<30;i++){q=SUR[g]();if(!out.some(z=>z.t===q.t||z.s===q.s))break}q.g0=g;out.push(q)});return{w:'',q:out}};
    return{juice,word,sentence,surprise,seen,n:{ALL:ALL.length,WD:WD.length,ST:ST.length,FX:FX.length},/* 전수 검사용 (tools/qa/lab-all.py) */all:{ALL,PV,WD,ST,FX,fixable,snd,pickQ,dialQ,readQ,chooseQ,orderQ,writeQ,fixSQ,seqSQ}};
  }
  /* 요리 그림: media/lc-*.webp (요청문과 자르기는 art/lab-cook). i = 떨어지는 재료, cu · cr = 도구, cup = 완성 그림 안에서 컵의 [가운데, 너비] */
  const COOK = {
    ju1:{i:['coin'],cup:[.585,.78]}, ju2:{i:['apple','coin'],cup:[.61,.73]}, ju3:{i:['berryh','coin'],cup:[.5,.93]}, ju4:{i:['lemon','coin'],cup:[.59,.75],fizz:1}, ju5:{i:['blue','coin'],cup:[.49,.92]},
    ck1:{i:['coin'],cu:'cutter'}, ck2:{i:['chip'],cu:'cutter'}, ck3:{i:['almond'],cu:'bag'}, ck4:{i:['butter'],cu:'cutter'}, ck5:{i:['rice'],cu:'press'},
    ca1:{i:['carrot'],cr:'bag'}, ca2:{i:['carrot'],cr:'spat'}, ca3:{i:['berry','blue'],cr:'bag'}, ca4:{i:['carrot'],cr:'spat'}, ca5:{i:['carrot'],cr:'bag',sift:1}
  };
  const pic = (name, style, cls = '') => `<img class="lc ${cls}" src="media/lc-${name}.webp?v=1" alt="" style="${style}">`;
  const API = window.HLLab = { on: false, open, maker, back: () => false };
  function open(o) {
    if (API.on) return; API.on = true;
    if (!document.getElementById('hlb-css')) { const c = document.createElement('style'); c.id = 'hlb-css'; c.textContent = CSS; document.head.appendChild(c); }
    const host = document.createElement('div'); host.id = 'hlb'; if (!o.ko) host.className = 'es'; host.setAttribute('role', 'dialog'); host.setAttribute('aria-modal', 'true'); host.setAttribute('data-nosfx', '');
    host.innerHTML = HTML; document.body.appendChild(host); let dead = false;
    const T = (a, b) => o.ko ? a : b, $ = (i) => host.querySelector('#' + i), RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const el=(h,p)=>{const t=document.createElement('template');t.innerHTML=h;const e=t.content.firstChild;p.appendChild(e);return e};
    const rnd=(a,b)=>a+Math.random()*(b-a),speak=t=>{try{o.say(t)}catch(e){}};
    const mk=o.k,sel=o.id,col={ju1:'#F59B3C',ju2:'#F08A3E',ju3:'#F2788F',ju4:'#F3C94B',ju5:'#9A6BC4'}[o.id]||'#F2A7C0';
let AC=null,OUT=null;/* 2026-12-27: 앱 셸의 소리 길을 같이 씀 → 효과음 크기 · 끄기가 바로 먹음. 셸이 없을 때만 따로 */const gac=()=>{try{const F=window.__hlFxOut;if(F){const r=F();OUT=r&&r.out;return r&&r.c}if(localStorage.getItem('yoolmi-sfx')==='0')return null;if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume();OUT=AC.destination;return AC}catch(e){return null}};
function tn(c,t0,f0,f1,d,ty,v){const o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t0+d);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t0+.006);g.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(g);g.connect(OUT||c.destination);o.start(t0);o.stop(t0+d+.03)}
function nz(c,t0,d,fr,q,v){const n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),x=b.getChannelData(0);for(let k=0;k<n;k++)x[k]=(Math.random()*2-1)*Math.pow(1-k/n,2);const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=fr;f.Q.value=q;const g=c.createGain();g.gain.value=v;s.connect(f);f.connect(g);g.connect(OUT||c.destination);s.start(t0)}
function sfx(k){if(k==='no0'){try{window.parent.__hlSfx&&window.parent.__hlSfx('no')}catch(e){}return}const c=gac();if(!c)return;const t=c.currentTime+.01,v=.7;try{
 if(k==='bell'){tn(c,t,1568,1568,.5,'sine',.2*v);tn(c,t+.13,2093,2093,.7,'sine',.17*v)}
 else if(k==='drop'){tn(c,t,190,70,.16,'sine',.5*v);nz(c,t,.06,900,2,.25*v);tn(c,t+.12,240,120,.08,'sine',.18*v)}
 else if(k==='rip'){nz(c,t,.16,2600,1.2,.45*v);nz(c,t+.05,.12,4200,1.5,.25*v)}
 else if(k==='tik'){tn(c,t,2200,1500,.045,'triangle',.4*v);nz(c,t,.03,3500,5,.4*v)}
 else if(k==='ppok'){tn(c,t,1100,260,.11,'sine',.7*v);nz(c,t,.05,1800,1.5,.4*v);tn(c,t+.03,520,180,.09,'triangle',.2*v)}
 else if(k==='whir'){tn(c,t,90,170,.8,'sawtooth',.09*v);nz(c,t,.85,700,1.2,.4*v)}
 else if(k==='pour'){for(let z=0;z<6;z++)tn(c,t+z*.1,300+z*50,460+z*60,.09,'sine',.14*v);nz(c,t,.6,1500,1.5,.16*v)}
 else if(k==='good')[660,880].forEach((f,n)=>tn(c,t+.08+n*.09,f,f,.25,'sine',.34*v));
 else if(k==='open')[523,659,784,1047,1319].forEach((f,n)=>tn(c,t+.08+n*.08,f,f,.4,'triangle',.28*v))}catch(e){}}

const G={read:['scan',T('글자','Sílaba'),T('보고 읽기','leer')],choose:['pipe',T('단어','Palabra'),T('뜻에 맞는 단어','significado')],pick:['crane',T('글자','Sílaba'),T('듣고 쓰기','oír y escribir')],dial:['dial',T('글자','Sílaba'),T('모음 바꾸기','cambiar la vocal')],write:['dict',T('단어','Palabra'),T('받아쓰기','dictado')],fix:['swap',mk==='ca'?T('고치기','Corregir'):T('단어','Palabra'),T('바뀐 조각 찾기','pieza cambiada')],order:['train',mk==='ca'?T('순서','Orden'):T('단어','Palabra'),T('차례로 넣기','en orden')]};
/* nm · go = 레시피 순서표 */
const MC={ca:{nm:[T('틀 찍기','El molde'),T('크림 바르기','La crema'),T('데코하기','La decoración')],go:[T('고치기','corregir'),T('문장 순서','ordenar'),T('듣고 만들기','escuchar')]},ck:{nm:[T('반죽하기','La masa'),T('모양 내기','La forma'),T('굽기','El horno')],go:[T('뜻 알기','significado'),T('글자 순서','ordenar'),T('듣고 쓰기','dictado')]},ju:{nm:[T('과일 썰기','Cortar'),T('착즙하기','Licuar'),T('컵에 따르기','Servir con hielo')],go:[T('듣고 쓰기','oír y escribir'),T('모음 바꾸기','cambiar vocal'),T('보고 읽기','leer')]}};
let H=844,B=800,S1=1,TD=0,TS=0;/* TD = 긴 휴대폰에서 윗부분을 내려 숨 쉴 자리를 주는 양 */
function fit(){const w=host.clientWidth,h=host.clientHeight,s=Math.min(w/390,h/720,1.5);H=Math.round(h/s);const st=$('st');st.style.height=H+'px';const TD1=Math.round(Math.max(0,Math.min(18,(H-700)*.13)));const TS1=Math.round(TD1*3.3);if($('sl').style.top)$('sl').style.top=parseFloat($('sl').style.top)+TS1-TS+'px';TD=TD1;TS=TS1;/* TS = 문제가 커지는 몫까지 더한 답 칸 자리 */st.style.setProperty('--td',TD+'px');st.style.transform=`scale(${s}) translateX(-50%)`;S1=st.getBoundingClientRect().width/390;st.style.setProperty('--ex',Math.max(0,Math.min(40,(w/s-390)/2))+'px');B=Math.round(H*.955);
 mkFit();$('tos').style.top=B-176+'px';$('pl').style.top=B-32+'px';$('say').style.bottom=H-B+190+'px';
 const c=$('cv');ck=Math.min(2,(devicePixelRatio||1)*s);c.style.height=H+'px';c.width=390*ck;c.height=H*ck;$('lbg').style.bottom=H-B-146+'px'}
/* 문제 종류가 아니라 요리 순서대로 (히든 케이크에 주스 · 오븐 그림이 나오던 것) */const ico=q=>({ju:['crane','dial','scan'],ck:['pipe','train','dict'],ca:['swap','cream','stack']})[mk][Math.max(0,Q.indexOf(q))%3];
let ck=1;
/* 멈춤 · 움직임 */
let run=0;const live=new Set(),wait=ms=>{const r=run;return new Promise((ok,no)=>setTimeout(()=>r===run?ok():no('stop'),ms))},later=(f,ms)=>{const r=run;setTimeout(()=>{if(r===run)f()},ms)};
const an=(e,k,ms,o={})=>{const a=e.animate(k,{duration:RM?1:ms,easing:'cubic-bezier(.35,0,.25,1)',fill:'forwards',...o,...(RM?{delay:0}:{})});live.add(a);const d=()=>live.delete(a);a.finished.then(d,d);return a};
const spr=(f,{z=6,w=10,n=26}={})=>Array.from({length:n+1},(_,i)=>{const t=i/n;return f(i===n?1:1-Math.exp(-z*t)*Math.cos(w*t))}),lin={easing:'linear'};
const pop=(e,d=0)=>an(e,spr(q=>({opacity:Math.min(1,Math.max(0,q*3)),transform:`scale(${.6+.4*q})`})),480,{...lin,delay:d,fill:'both'}),up=(e,d=0)=>an(e,spr(q=>({opacity:Math.min(1,Math.max(0,q*3)),transform:`translateY(${20*(1-q)}px)`})),520,{...lin,delay:d,fill:'both'});
/* 알갱이 + 차오르는 메뉴 */
let PT=[],lt=0;function puff(k,x,y,n,c){if(RM)return;for(let i=0;i<n;i++){const a=k==='drop'?rnd(-2.5,-.6):rnd(0,6.28),v=k==='steam'||k==='dust'||k==='fizz'?rnd(4,14):k==='drop'?rnd(60,170):rnd(30,120);PT.push({k,x:x+(k==='ring'?0:rnd(-7,7)),y,vx:Math.cos(a)*v,vy:k==='steam'||k==='fizz'?-rnd(35,75):k==='dust'?rnd(30,60):Math.sin(a)*v,r:k==='steam'?rnd(7,14):k==='drop'?rnd(2,4.6):rnd(1.6,3.6),t:0,l:k==='steam'?rnd(.9,1.5):k==='ring'?.6:rnd(.5,.9),c:c||'#fff'})}}
/* 요리가 놓이는 자리(작업대 가운데) */const CXS=195;let MW=170,MH=190,NK=0;
function mkFit(){const g=$('mk').querySelector('.gh'),a=(g.naturalWidth/g.naturalHeight)||{ju:.64,ck:1.35,ca:.86}[mk];if(mk==='ck'){MW=176;MH=MW/a;if(MH>150){MH=150;MW=MH*a}}else{MH=Math.min(mk==='ca'?186:204,172/a);MW=MH*a}const e=$('mk');e.style.width=MW+'px';e.style.height=MH+'px';e.style.left=CXS-MW/2+'px';e.style.top=B-6-MH+'px';e.className='vs '+mk}
const CK=COOK[sel]||COOK[mk+1];
/* 단계마다 작업대 위에 놓이는 그림 [이름, 너비]. 마지막은 완성 그림 */
const SHOWN={ju:[['0',184],['1',184],['2',134]],ck:[0,['1',168],['2',184]],ca:[0,['1',0],['2',0]]}[mk];
function put(html,quiet){const m=$('mk'),old=[...m.querySelectorAll('.it')],e=html?el(html,m):null;old.forEach(x=>quiet?x.remove():an(x,[{opacity:1},{opacity:0}],180).finished.then(()=>x.remove(),()=>x.remove()));return e}
function stage(n,fast){NK=Math.min(3,n);$('mk').dataset.n=NK;const a=SHOWN[NK];return put(NK===3?`<img class="it" src="media/cf-m-${sel}.webp" alt="" style="width:${MW}px">`:a?pic(sel+'-'+a[0],`width:${a[1]||MW}px`,'it'):'',fast)}
function draw(now){if(dead)return;requestAnimationFrame(draw);const dt=Math.min(.04,(now-lt)/1000||0);lt=now;const c=$('cv').getContext('2d');
 if(PT.length||$('cv').d){$('cv').d=PT.length;c.setTransform(ck,0,0,ck,0,0);c.clearRect(0,0,390,H);PT=PT.filter(q=>(q.t+=dt)<q.l);for(const q of PT){const u=q.t/q.l;if(q.k==='ring'){c.globalAlpha=1-u;c.strokeStyle=q.c;c.lineWidth=5*(1-u);c.beginPath();c.arc(q.x,q.y,16+38*(1-(1-u)*(1-u)),0,7);c.stroke();continue}q.vy+=(q.k==='drop'?430:0)*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;c.globalAlpha=(1-u)*(q.k==='steam'?.55:1);c.fillStyle=q.c;c.beginPath();c.arc(q.x,q.y,q.k==='steam'?q.r*(1+u):q.r*(1-u*.6),0,7);c.fill()}c.globalAlpha=1}
if(!RM&&$('lbx').style.visibility==='visible'){const TL=now/1000;$('mk').querySelectorAll('.lt').forEach((e,i)=>{e.style.translate=`${(Math.sin(TL*.9+i*2)*4).toFixed(1)}px ${(Math.sin(TL*1.3+i)*3).toFixed(1)}px`})}}
const VE=()=>$('mk');
/* 재료가 떨어질 자리 */
const mkT=()=>$('mk').offsetTop,aimY=()=>B-6-(mk==='ju'?[70,70,150,150][NK]:mk==='ck'?60:MH*.6);
/* 재료 떨어뜨리기: 위에서 하나씩, 닿으면 톡 튀고 안으로 */
function rain(ks,n,x,y,sp,sz=34,gap=110){for(let i=0;i<n;i++){const k=ks[i%ks.length],e=el(pic('i-'+k,`left:${x-sz/2+rnd(-sp,sp)}px;top:0;width:${sz}px`),$('fx')),y0=Math.max(150,y-190),a=rnd(-160,160),b=rnd(-60,60);
  an(e,[{transform:`translateY(${y0}px) rotate(${a}deg) scale(.6)`,opacity:0},{transform:`translateY(${y0+20}px) rotate(${a*.8}deg)`,opacity:1,offset:.12,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:`translateY(${y-sz/2}px) rotate(${b}deg) scale(1,1)`,opacity:1,offset:.6,easing:'ease-out'},{transform:`translateY(${y-sz/2-13}px) rotate(${b*.6}deg)`,opacity:1,offset:.76,easing:'ease-in'},{transform:`translateY(${y-sz/2+10}px) scale(.55)`,opacity:0}],820,{delay:i*gap,fill:'both',easing:'linear'}).finished.then(()=>e.remove(),()=>{});later(()=>sfx('tik'),i*gap+480)}}
/* 도구 하나가 나와서 일하고 들어감 */
function tool(k,w,x,y,fr,ms,o){const e=el(pic(k,`left:${x-w/2}px;bottom:${H-y}px;width:${w}px`),$('fx'));an(e,fr,ms,{easing:'cubic-bezier(.45,0,.3,1)',fill:'both',...o}).finished.then(()=>e.remove(),()=>{});return e}
const sq=(e,x,y,ms=460)=>an(e,spr(q=>({transform:`scale(${1+x*(1-q)},${1-y*(1-q)})`}),{z:5,w:14}),ms,lin);
/* 한 문제 = 요리 한 단계. 끝날 때까지 걸리는 시간(LANDS)만큼 다음 문제가 기다림 */
const LANDS={ju:[1500,2000,2500],ck:[1700,1500,2900],ca:[1500,1600,1500]}[mk];
const gone=e=>e&&an(e,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(30px) scale(.94)'}],260),come=(e,ms=460)=>an(e,spr(q=>({opacity:Math.min(1,Math.max(0,q*3)),transform:`translateY(${-46*(1-q)}px)`})),ms,{...lin,fill:'both'}),shake=(e,ms,n=16)=>an(e,Array.from({length:n+1},(_,z)=>({transform:z===n?'none':`translate(${z%2?2:-2}px,${z%4>1?1:-1}px)`})),ms,lin);
function land(t){const n=NK,m=$('mk'),bt=B-6,x=CXS,it=m.querySelector('.it');
 if(mk==='ju'){if(t.length<3){const q=[[-74,150],[70,164],[-66,98]][n%3];pop(el(`<b class="lt" style="left:${MW/2+q[0]-15}px;bottom:${q[1]-15}px">${t}</b>`,m),900)}
  if(n===0){/* 과일 썰기: 칼이 왼쪽에서 오른쪽으로 톡톡톡 */const K=[-50,-10,30],F=[{transform:'translate(80px,-120px) rotate(-14deg)',opacity:0}];K.forEach((a,k)=>{const f=.2+k*.2;F.push({transform:`translate(${a}px,-48px) rotate(-10deg)`,opacity:1,offset:f},{transform:`translate(${a}px,0) rotate(0deg)`,offset:f+.08,easing:'ease-out'})});F.push({transform:'translate(70px,-60px) rotate(-10deg)',opacity:1,offset:.84},{transform:'translate(110px,-130px)',opacity:0});
   tool('t-knife',132,x,bt-44,F,1300);K.forEach((a,k)=>later(()=>{sfx('drop');sfx('tik');puff('drop',x+a,bt-56,6,col);sq(it,.02,.05,300)},(.28+k*.2)*1300));later(()=>sq(stage(1),-.05,.08),(.28+.4)*1300+60)}
  else if(n===1){/* 착즙하기: 썬 과일이 통에 들어가 드르륵 갈림 */gone(it);NK=2;m.dataset.n=2;const j=put(pic('ju-e','width:134px','it'));come(j);later(()=>rain(CK.i,6,x-6,bt-92,18,30,80),260);
   later(()=>{sfx('whir');shake(j,980);const f=el(pic(sel+'-2','width:134px','it'),m);an(f,[{opacity:0},{opacity:1}],640,{delay:120,fill:'both'});shake(f,980);for(let z=0;z<5;z++)later(()=>puff('fizz',x+rnd(-22,22),bt-110,2,'#fff'),z*150);later(()=>j.remove(),1000)},1000)}
  else{/* 컵에 따르기: 얼음 컵 → 주르륵 → 장식 */gone(it);NK=3;m.dataset.n=3;const cx=x-MW/2+MW*CK.cup[0],cw=MW*CK.cup[1],top=bt-cw*381/260,g=put(pic('cup',`width:${cw}px;left:${MW*CK.cup[0]}px`,'it'));come(g);later(()=>rain(['ice'],3,cx,bt-34,12,30,90),200);
   const up='translate(0,0)',jug=tool(sel+'-p',122,cx+59,top-14,[{transform:'translate(70px,-60px) rotate(24deg)',opacity:0},{transform:`${up} rotate(18deg)`,opacity:1,offset:.22},{transform:`${up} rotate(0deg)`,offset:.36},{transform:`${up} rotate(-8deg)`,offset:.78},{transform:'translate(60px,-50px) rotate(20deg)',opacity:0}],1500,{delay:500});jug.style.transformOrigin='0 64%';
   const f=el(`<img class="it" src="media/cf-m-${sel}.webp" alt="" style="width:${MW}px">`,m),lid=(1-(bt-top)/MH)*100;an(f,[{clipPath:'inset(96% 0 0 0)'},{clipPath:`inset(${lid+6}% 0 0 0)`}],820,{delay:1060,fill:'both',easing:'linear'});
   later(()=>{sfx('pour');const y0=top-48,p=el(`<i class="pr" style="left:${cx-5}px;top:${y0}px;height:${bt-y0-12}px;background:${col}"></i>`,$('fx'));an(p,[{transform:'scaleY(0)'},{transform:'none',offset:.2},{transform:'scaleY(.62)',offset:.86},{opacity:0,transform:'translateY(40px) scaleY(.2)'}],880,lin).finished.then(()=>p.remove(),()=>{});for(let z=0;z<4;z++)later(()=>puff('drop',cx,bt-24-z*22,5,col),z*190)},1060);
   later(()=>{g.remove();an(f,[{clipPath:`inset(${lid+6}% 0 0 0)`},{clipPath:'inset(-10% -10% 0 -10%)'}],260);sq(f,.05,.08);sfx('ppok');puff('spark',x,bt-MH+16,14,'#fff');if(CK.fizz)for(let z=0;z<6;z++)later(()=>puff('fizz',cx+rnd(-20,20),bt-MH*.2,2,'#fff'),z*120)},1980)}}
 else if(mk==='ck'){
  if(n===0){/* 반죽하기: 재료를 넣고 숟가락으로 휘휘 */const b=stage(1);come(b);later(()=>rain(CK.i,sel==='ck5'?8:5,x,bt-92,34,sel==='ck5'?22:28,80),200);
   tool('t-spoon',26,x,bt-78,[{transform:'translateY(-170px)',opacity:0},{transform:'translate(-30px,0) rotate(12deg)',opacity:1,offset:.24},{transform:'translate(30px,-4px) rotate(-12deg)',offset:.4},{transform:'translate(-30px,0) rotate(12deg)',offset:.56},{transform:'translate(30px,-4px) rotate(-12deg)',offset:.72},{transform:'translate(0,0)',opacity:1,offset:.8},{transform:'translateY(-170px)',opacity:0}],1250,{delay:380});
   later(()=>an(b,[{transform:'none'},{transform:'rotate(-3deg)'},{transform:'rotate(3deg)'},{transform:'rotate(-3deg)'},{transform:'rotate(2deg)'},{transform:'none'}],900),620)}
  else if(n===1){/* 모양 내기: 틀로 꾹(마카롱은 짤주머니로 동글동글) */gone(it);later(()=>come(stage(2),420),160);
   if(CK.cu==='bag'){tool('t-bag',52,x,bt-52,[{transform:'translate(-60px,-90px)',opacity:0},{transform:'translate(-50px,0)',opacity:1,offset:.18},{transform:'translate(-50px,-12px)',offset:.32},{transform:'translate(0,-2px)',offset:.46},{transform:'translate(0,-14px)',offset:.58},{transform:'translate(50px,0)',offset:.72},{transform:'translate(50px,-14px)',opacity:1,offset:.84},{transform:'translate(60px,-100px)',opacity:0}],1200,{delay:240});[460,800,1100].forEach(d=>later(()=>sfx('ppok'),d))}
   else{const w=CK.cu==='press'?62:84,K=[-38,38],F=[{transform:'translate(-38px,-140px)',opacity:0}];K.forEach((a,k)=>F.push({transform:`translate(${a}px,-46px)`,opacity:1,offset:.2+k*.34},{transform:`translate(${a}px,0)`,offset:.32+k*.34,easing:'ease-out'},{transform:`translate(${a}px,0)`,offset:.4+k*.34}));F.push({transform:'translate(60px,-140px)',opacity:0});tool('t-'+CK.cu,w,x,bt-44,F,1180,{delay:240});K.forEach((a,k)=>later(()=>{sfx('drop');puff('dust',x+a,bt-50,5,'#FFF6E0');sq(m.querySelector('.it'),.03,.06,300)},240+(.32+k*.34)*1180))}}
  else{/* 굽기: 오븐에 넣고 땡 하면 노릇하게 */NK=3;m.dataset.n=3;const ov=el(pic('oven-0','width:178px','it'),m),on=el(pic('oven-1','width:178px;opacity:0','it'),m);it.style.zIndex=2;an(it,[{transform:'none'},{transform:'translateY(-24px) scale(.9)',offset:.4},{transform:'translate(-14px,-44px) scale(.4)',opacity:1,offset:.85},{transform:'translate(-14px,-44px) scale(.36)',opacity:0}],620,{delay:200}).finished.then(()=>it.remove(),()=>{});come(ov);
   later(()=>{an(on,[{opacity:0},{opacity:1}],240);sfx('drop');[ov,on].forEach(e=>shake(e,900,12));[200,480,760].forEach(d=>later(()=>puff('steam',x+rnd(-30,30),bt-190,3,'#fff'),d))},820);
   later(()=>{sfx('bell');ov.remove();gone(on);come(put(pic(sel+'-3','width:184px','it'),1),420);[0,160].forEach(d=>later(()=>puff('steam',x+rnd(-40,40),bt-80,4,'#fff'),d))},1780);later(()=>{sq(stage(3),-.1,.12);puff('spark',x,bt-MH*.6,14,'#fff');sfx('ppok')},2420)}}
 else{const cake=[.33,.33,.3,0,0][+sel[2]-1]*MH;
  if(n===0){/* 틀 찍기: 틀이 덮였다가 쏙 빠지면 빵이 나옴 */tool('t-tin',MW*(cake?.84:1.02),x,bt-cake+4,[{transform:'translateY(-190px)',opacity:0},{transform:'translateY(-60px)',opacity:1,offset:.22},{transform:'none',offset:.38},{transform:'translateX(-4px)',offset:.46},{transform:'translateX(4px)',offset:.54},{transform:'none',offset:.6},{transform:'translateY(-120px)',opacity:1,offset:.88},{transform:'translateY(-190px)',opacity:0}],1350);later(()=>{sfx('drop');stage(1)},520);later(()=>{sq(m.querySelector('.it'),-.05,-.1);puff('steam',x,bt-MH*.6,5,'#fff')},860)}
  else if(n===1){/* 크림 바르기: 짤주머니는 빙글빙글, 주걱은 쓱쓱 */const y=bt-MH*.62;if(CK.cr==='bag')tool('t-bag',56,x,y,[{transform:'translate(-50px,-70px)',opacity:0},{transform:'translate(-34px,10px)',opacity:1,offset:.18},{transform:'translate(34px,6px)',offset:.36},{transform:'translate(-24px,0)',offset:.54},{transform:'translate(20px,-6px)',offset:.7},{transform:'translate(0,-12px)',opacity:1,offset:.84},{transform:'translate(20px,-100px)',opacity:0}],1300);
   else tool('t-spat',150,x+44,y+14,[{transform:'translate(110px,-30px)',opacity:0},{transform:'translate(-34px,8px)',opacity:1,offset:.26},{transform:'translate(34px,0)',offset:.5},{transform:'translate(-34px,-6px)',offset:.72},{transform:'translate(120px,-40px)',opacity:0}],1300);
   later(()=>sq(stage(2),-.03,-.06),560);[250,520,790].forEach(d=>later(()=>{puff('spark',x+rnd(-40,40),y+8,3,'#FFF8E9');sfx('tik')},d));if(CK.sift)later(()=>{tool('t-sift',116,x+24,y-34,[{transform:'translateX(70px)',opacity:0},{transform:'translateX(-8px)',opacity:1,offset:.25},{transform:'translateX(8px)',offset:.4},{transform:'translateX(-8px)',offset:.55},{transform:'translateX(8px)',opacity:1,offset:.7},{transform:'translateX(70px)',opacity:0}],900);for(let i=0;i<9;i++)later(()=>puff('dust',x+rnd(-44,44),y-34,4,'#7A4A2C'),150+i*55)},600)}
  else{/* 데코하기: 재료가 톡톡 올라감 */const y=bt-MH*.8;rain(CK.i,CK.i.length>1?5:1,x,y,CK.i.length>1?MW*.2:0,CK.i.length>1?28:44,110);later(()=>{sfx('ppok');sq(stage(3),.04,.08);puff('spark',x,y,14,'#fff')},CK.i.length>1?900:560)}}
}
/* 토순이 */
let tn0='';function tos(n,jump){if(tn0!==n){$('tos').src='media/onb-lab-'+n+'.webp';tn0=n}if(jump)an($('tos'),[{transform:'none'},{transform:'translateY(-13px)'},{transform:'none'}],460,{easing:'ease-out'})}
let sayT=0;function say(t,ms){const s=$('say');clearTimeout(sayT);s.textContent=t;an(s,spr(q=>({opacity:Math.min(1,Math.max(0,q*3)),transform:`translateY(${10*(1-q)}px)`})),420,lin);if(ms)sayT=setTimeout(()=>an(s,[{opacity:1},{opacity:0}],250),ms)}const hush=()=>{clearTimeout(sayT);an($('say'),[{opacity:getComputedStyle($('say')).opacity},{opacity:0}],180)};

let Q=[],RS=[],mode='',word=null;
const steps=()=>{$('ss').innerHTML='';$('ss').style.width=(Q.length*62-28)+'px';Q.forEach((q,i)=>el(`<i style="left:${i*62}px"><img src="media/cf-lab-gi-${ico(q)}.webp" alt=""></i>`,$('ss')))};
/* 레시피대로: 순서표가 펼쳐졌다가 위로 접힘 */
async function recipe(){mode='rec';Q=word.q;RS=[];let CD={};try{CD=JSON.parse(localStorage.getItem('yoolmi-lab-card')||'{}')||{}}catch(e){}if(CD[sel]){steps();await wait(260);return play(Q.map((_,i)=>i))}CD[sel]=1;try{localStorage.setItem('yoolmi-lab-card',JSON.stringify(CD))}catch(e){}const c=$('card'),NM=MC[mk].nm;c.firstChild.innerHTML=`<h3>${o.ko?o.name+' 레시피':esc(o.name)}</h3><p class="wd">${mk==='ju'?T('글자 3개를 만들어요','Tres sílabas'):mk==='ck'?word.one?T('단어 하나를 익혀요','Una palabra, tres pasos'):T('단어 3개를 만들어요','Tres palabras'):T('문장 3개를 만들어요','Tres frases')}</p>`+Q.map((q,i)=>`<div class="ln"><img src="media/cf-lab-gi-${ico(q)}.webp" alt=""><span>${i+1}. ${NM[i]} <em>${MC[mk].go[i]}</em></span></div>`).join('');
 {const h=c.querySelector('h3');let f=25;h.style.whiteSpace='nowrap';while(h.scrollWidth>256&&f>15)h.style.fontSize=--f+'px';c.querySelectorAll('.ln span').forEach(z=>{let g=o.ko?23:19;z.style.fontSize=g+'px';z.style.whiteSpace='nowrap';while(z.scrollWidth>199&&g>13)z.style.fontSize=--g+'px'})}
 c.style.visibility='visible';c.style.top=Math.max(76,(B-250-c.offsetHeight)/2+20)+'px';sfx('rip');an(c,spr(q=>({opacity:Math.min(1,Math.max(0,q*3)),transform:`translateY(${-60*(1-q)}px) rotate(${-4*(1-q)}deg)`})),700,lin);tos('point');say(T('이 순서로 만들 거야!','¡Vamos en este orden!'));await wait(600);
 for(const l of c.querySelectorAll('.ln')){sfx('tik');an(l,spr(q=>({opacity:Math.min(1,Math.max(0,q*3)),transform:`translateX(${-18*(1-q)}px)`})),480,lin);await wait(430)}await wait(1100);
 steps();const ic=[...$('ss').children];ic.forEach(e=>e.style.visibility='hidden');fly([...c.querySelectorAll('.ln img')],ic);an(c,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-40px) scale(.9)'}],420);hush();await wait(760);c.style.visibility='hidden';await play(Q.map((_,i)=>i))}
const box=e=>{const r=e.getBoundingClientRect(),s=$('st').getBoundingClientRect();return{x:(r.left-s.left)/S1,y:(r.top-s.top)/S1,w:r.width/S1,h:r.height/S1}};
/* 아이콘이 위 진행 표시로 옮겨 감 */
function fly(a,b){a.forEach((e,i)=>{const p=box(e),q=box(b[i]),m=el(`<img src="${e.getAttribute('src')}" alt="" style="left:${p.x}px;top:${p.y}px;width:${p.w}px">`,$('fx'));e.style.visibility='hidden';an(m,[{transform:'none',transformOrigin:'0 0'},{transform:`translate(${q.x-p.x}px,${q.y-p.y}px) scale(${q.w/p.w})`,transformOrigin:'0 0'}],620,{delay:i*70,fill:'both'}).finished.then(()=>{m.remove();b[i].style.visibility='visible'},()=>{})})}
/* 깜짝 실험: 캡슐 3개. 색은 등급이 아니고 보상도 모두 같음 */
async function surprise(){mode='sur';RS=[];Q=word.q;tos('wow');say(T('캡슐을 톡 눌러 열어 봐!','¡Toca las cápsulas!'));
 const y=Math.round((B-250)/2-30),C=shuf(['mint','pink','butter']).map((c,i)=>{const e=el(`<button class="cp" style="left:${22+i*121}px;top:${y+[8,-14,8][i]}px" aria-label="${T('캡슐','Cápsula')} ${i+1}"><img class="d" src="media/cf-cap-${c}.webp" alt=""><img class="gi" src="media/cf-lab-gi-${ico(Q[i])}.webp" alt=""><img class="u" src="media/cf-cap-${c}.webp" alt=""><p>${{a:T('글자','Sílaba'),b:T('단어','Palabra'),c:T('문장','Frase')}[Q[i].g0]}<small>${G[Q[i].t][2]}</small></p></button>`,$('play'));
  an(e,[{transform:`translateY(-420px) rotate(${-200+i*60}deg)`,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:'translateY(0) rotate(0deg)',offset:.5,easing:'cubic-bezier(.2,.6,.5,1)'},{transform:'translateY(-46px) rotate(14deg)',offset:.68,easing:'cubic-bezier(.5,0,.8,.5)'},{transform:'none',offset:.83,easing:'cubic-bezier(.2,.6,.5,1)'},{transform:'translateY(-12px)',offset:.92},{transform:'none'}],1150,{delay:i*230,fill:'both',easing:'linear'});later(()=>sfx('drop'),575+i*230);return e});
 await new Promise((ok,no)=>{const r=run;let n=0;C.forEach(e=>e.onclick=()=>{if(r!==run||e.op)return;e.op=1;sfx('ppok');const b=box(e);puff('spark',b.x+52,b.y+50,12,'#fff');an(e.querySelector('.u'),spr(q=>({transform:`translate(${20*q}px,${-46*q}px) rotate(${28*q}deg)`,opacity:1-.0*q})),560,lin).finished.then(()=>an(e.querySelector('.u'),[{opacity:1},{opacity:0}],300),()=>{});an(e.querySelector('.d'),[{transform:'none',opacity:1},{transform:'translateY(16px)',opacity:0}],420,{delay:520,fill:'both'});an(e.querySelector('.gi'),spr(q=>({opacity:Math.min(1,Math.max(0,q*3)),transform:`translateY(${26-16*q}px) scale(${.3+.7*q})`})),620,{...lin,delay:90,fill:'both'});up(e.querySelector('p'),320);if(++n===3)setTimeout(()=>r===run?ok():no('stop'),1500)})});
 tos('joy',1);hush();steps();const ic=[...$('ss').children];ic.forEach(e=>e.style.visibility='hidden');fly(C.map(e=>e.querySelector('.gi')),ic);C.forEach(e=>op0(e.querySelector('p')));await wait(850);$('play').innerHTML='';await play([0,1,2])}
const op0=e=>an(e,[{opacity:1},{opacity:0}],220);
const SPK='<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.2 5.6v12.8L18.6 12z" fill="currentColor" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>';
/* 문제 풀기 */
async function play(ids){$('lbx').classList.add('q');for(const i of ids){const q=Q[i],ic=$('ss').children[i];[...$('ss').children].forEach(e=>e.classList.remove('on'));ic.classList.remove('no');ic.classList.add('on');$('play').innerHTML=$('sl').innerHTML='';tos('think');
  const rd=q.t==='read',hear=q.t==='pick'||q.t==='dial'||q.t==='write'||!!q.h;const wd=!q.s.includes(' '),es=q.t==='pick'||q.t==='dial'||rd?'':q.es||'',DO=rd?T('이 글자는 어떤 소리일까요?','¿Cómo suena esta sílaba?'):q.t==='pick'?T('소리를 듣고 글자를 만들어 보세요','Escucha y forma la sílaba'):q.t==='dial'?T('들리는 소리에 맞는 모음을 골라 보세요','Elige la vocal que oyes'):q.t==='write'?T('소리를 듣고 단어를 완성해 보세요','Escucha y completa la palabra'):q.t==='choose'?T('이 뜻의 한국어는 무엇일까요?','¿Cómo se dice en coreano?'):q.t==='fix'?wd?T('틀린 글자 하나를 찾아 고쳐 보세요','Encuentra la sílaba incorrecta'):T('틀린 조각 하나를 찾아 고쳐 보세요','Encuentra la pieza incorrecta'):q.h?T('소리를 듣고 문장을 만들어 보세요','Escucha y forma la frase'):wd?T('뜻에 맞게 글자를 순서대로 눌러 보세요','Toca las sílabas en orden'):T('뜻에 맞게 문장을 만들어 보세요','Forma la frase en coreano');
  $('ask').innerHTML=`<p class="do">${DO}</p><div class="ql${hear&&es?' w':''}">${hear?`<button id="spk" aria-label="${T('다시 듣기','Escuchar')}">${SPK}</button>`:''}${es?`<h2>${esc(es)}</h2>`:''}</div>`;
  if(hear)$('spk').onclick=()=>{speak(q.s);an($('spk'),[{transform:'none'},{transform:'scale(1.12)'},{transform:'none'}],320)};{const d=$('ask').querySelector('.do'),h=$('ask').querySelector('h2');let f=19+TD*.16;while(d.scrollWidth>d.clientWidth&&f>13)d.style.fontSize=(f-=.5)+'px';if(h){/* 뜻은 크게, 두 줄이 넘거나 자리를 넘으면 줄임 */const mh=q.t==='write'?50+TD*.55:q.t==='choose'?66:80;f=Math.round(30+TD*.22);h.style.fontSize=f+'px';while((h.offsetHeight>mh||h.offsetHeight>f*1.3&&es.length<26)&&f>16)h.style.fontSize=--f+'px'}}up($('ask'));await wait(260);if(hear)speak(q.s);
  ER=0;const r=await GM[q.t](q);if(r.ok&&ER>=2)r.rv=1;/* 두 번 틀리고 맞힌 것도 다시 볼 말 */RS[i]=r;$('play').style.pointerEvents='none';speak(q.s);await drop(q,r);ic.classList.remove('on');ic.classList.add(r.ok?'ok':'no');if(o.mask&&r.ok&&!AW){const k=RS.filter(x=>x&&x.ok).length;$('jl').textContent=o.mask(k);hname(k);sfx('ppok');an($('jl'),[{transform:'none'},{transform:'scale(1.25)'},{transform:'none'}],520)}$('play').style.pointerEvents='';an($('ask'),[{opacity:1},{opacity:0}],220);await wait(500)}
 $('lbx').classList.remove('q');await finish()}
const area=()=>({t:$('sl').offsetTop+($('sl').children.length?76:0),b:B-246});
function slots(n,w,x0){const g=8,W=n*w+(n-1)*g;return Array.from({length:n},(_,i)=>{const e=el(`<div class="s o" style="height:${w}px;line-height:${w-4}px;left:${175-W/2+20+i*(w+g)}px;width:${w}px"></div>`,$('sl'));pop(e,i*60);return e})}
let ER=0;const need=r=>!r.ok||r.rv;function bad(e,m){ER++;tos('worry');say(m||T('흠흠, 다시 관찰해 보자.','Mmm, mira otra vez.'),2200);sfx('no0');tn2();an(e,[{transform:'none'},{transform:'translateX(-7px)'},{transform:'translateX(7px)'},{transform:'translateX(-4px)'},{transform:'none'}],380)}
const tn2=()=>{const c=gac();if(c)try{tn(c,c.currentTime+.01,330,240,.22,'sine',.2)}catch(e){}};
/* 자모로 글자 만들기: 글자마다 자음 칸 · 모음 칸 · 받침 칸이 제자리에. 이미 있는 글자는 미리 보여 줌 */
/* 2026-12-27 사장님: 쿠키 어려움(히든 포함)과 케이크는 자음 · 모음 · 받침 이름과 색을 안 알려 줌. 빈 칸 하나에 글자를 직접 맞춤 */
const NK0=()=>mk==='ca'||mk==='ck'&&+sel[2]>=3;
function jamo(q){return new Promise((ok,no)=>{const r=run,n=q.B.length,go=q.g,bt=q.B.some((b,i)=>b[2]&&go.includes(i)),all=shuf([...go.map(i=>q.B[i]).flat(),...q.d]),cols=all.length>6?4:3,rows=Math.ceil(all.length/cols),/* 칸 크기: 글자 수마다 화면 폭에 맞게 크게, 작은 화면에서는 아래 조각 자리(줄마다 72)를 남기는 만큼만. 안쪽 칸은 84 기준 그림을 U배 */Z=Math.round(Math.max(n>3?80:84,Math.min([140,126,110,86][Math.min(n,4)-1],(B-246-181-TS-rows*72)*84/(bt?98:84)))),g=n>3?6:14,U=Z/84,u=x=>Math.round(x*U*10)/10,Z0=84,ZH0=Z0+(bt?14:0),ZH=Math.round(ZH0*U);$('sl').style.top=167+TS+'px';let b=0,err=0,first='',done=false;const W=n*Z+(n-1)*g,nk=NK0(),NM=nk?['','','']:[T('자음','cons.'),T('모음','voc.'),T('받침','batchim')];
 const BK=q.B.map((j,i)=>{const[c,v,t]=j,h='ㅗㅛㅜㅠㅡ'.includes(v),l='ㅘㅙㅚㅝㅞㅟㅢ'.includes(v),on=go.includes(i),hh=t?52:ZH0-12,S=(k,css)=>`<div class="js ${['c','v','t'][k]}" style="${css}">${NM[k]}</div>`;
  const x=on?(l?`<div class="js v l" style="left:${u(6)}px;right:${u(6)}px;top:${u(6)}px;height:${u(hh)}px">${NM[1]}</div>`+S(0,`left:${u(6)}px;top:${u(6)}px;width:${u(t?36:42)}px;height:${u(t?30:40)}px`):h?S(0,`left:${u(6)}px;right:${u(6)}px;top:${u(6)}px;height:${u(t?26:34)}px`)+S(1,`left:${u(6)}px;right:${u(6)}px;top:${u(t?34:ZH0-12-23)}px;height:${u(t?24:29)}px`):S(0,`left:${u(6)}px;top:${u(6)}px;height:${u(hh)}px;width:${u(34)}px`)+S(1,`right:${u(6)}px;top:${u(6)}px;height:${u(hh)}px;width:${u(29)}px`))+(t?S(2,`left:${u(6)}px;right:${u(6)}px;bottom:${u(6)}px;height:${u(ZH0-12-hh-6)}px`):''):'';
  const e=el(`<div class="bk ${t?'b3':''}" style="left:${195-W/2+i*(Z+g)}px;width:${Z}px;height:${ZH}px;--u:${U}">${x}<b style="line-height:${ZH-6}px">${syl(c,v,t)}</b></div>`,$('sl'));pop(e,i*90);if(!on)e.querySelector('b').style.opacity=1;const s=[e.querySelector('.js.c'),e.querySelector('.js.v')];if(t)s.push(e.querySelector('.js.t'));return{e,j,s,f:j.map(()=>!on)}});const nx=()=>go[b];BK[nx()].e.classList.add('on');
 const A={t:167+TS+ZH+14,b:B-246},cw=350/cols,rh=Math.min(92,(A.b-A.t)/rows),y0=A.t+((A.b-A.t)-rh*rows)/2;
 const join=async k=>{const x=BK[k];await wait(260);x.s.forEach(e=>an(e,[{opacity:1},{opacity:0,transform:'scale(.6)'}],240));an(x.e.querySelector('b'),spr(p=>({opacity:Math.min(1,Math.max(0,p*3)),transform:`scale(${.6+.4*p})`})),460,lin);x.e.classList.remove('on');sfx('tik')};
 const end=async g1=>{if(done)return;done=true;try{if(!g1){tos('worry');say(T('정답을 같이 보자.','Veamos la respuesta.'),2200);await wait(500);for(let k=b;k<go.length;k++){const X=BK[go[k]];X.s.forEach((e,z)=>{if(!X.f[z]){e.textContent=X.j[z];e.classList.add('f');pop(e)}});await wait(500);await join(go[k])}await wait(500)}else await wait(420);
  [...$('play').children].forEach(e=>{if(!e.used)an(e,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(1.3)'}],240,{delay:rnd(0,160)})});await wait(320);ok({ok:g1?1:0,e:BK.map(x=>x.e),me:first})}catch(x){no(x)}};
 const nudge=(e,m)=>{say(m,2200);an(e,[{transform:'none'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],300)};
 all.forEach((t,i)=>{const vw=V.includes(t),ro=Math.floor(i/cols),lr=ro===rows-1?(rows*cols-all.length)*cw/2:0,x=20+lr+cw*(i%cols)+cw/2-33,y=y0+rh*ro+(rh-66)/2,e=el(`<button type="button" class="pc o ${vw?'v':'c'}" style="left:${x}px;top:${y}px;width:66px" aria-label="${nk?'':(vw?T('모음','voc.'):T('자음','consonante'))+' '}${t}"><span>${t}</span></button>`,$('play'));pop(e,200+i*70);
  e.onclick=()=>{if(r!==run||e.used||done)return;const k=nx(),K1=BK[k];if(!K1)return;const j=K1.j,z=vw?1:!K1.f[0]?0:j[2]&&!K1.f[2]?2:0;if(K1.f[z]){nudge(e,nk?T('그 자리는 벌써 찼어. 다른 글자를 골라!','Ese lugar ya está lleno. Prueba otra.'):vw?T('모음 칸은 다 찼어. 자음을 골라!','La vocal ya está. Falta una consonante.'):T('자음 칸은 다 찼어. 모음을 골라!','La consonante ya está. Falta la vocal.'));return}
   if(z===0&&t!==j[0]&&j[2]&&t===j[2]){nudge(e,T('그건 받침이야. 첫소리부터 넣어!','Ese va al final. Pon primero el inicial.'));return}
   /* 들어서는 못 가리는 글자(ㅐ와 ㅔ, 받침 ㄱ과 ㅋ)는 틀림으로 안 셈 */if(t!==j[z]&&(z===1?VC(t)===VC(j[1])&&t!=='ㅢ'&&j[1]!=='ㅢ'&&!(j[0]==='ㅇ'&&/[ㅖㅒ]/.test(t)!==/[ㅖㅒ]/.test(j[1])):z===2&&TC(t)===TC(j[2])&&!/[ㅎㄶㅀ]/.test(t+j[2])&&!(q.B[k+1]&&q.B[k+1][0]==='ㅇ'))){nudge(e,T('소리는 같아. 글자가 달라!','Suena igual, pero es otra letra.'));return}
   if(t===j[z]){e.used=1;K1.f[z]=1;const p=box(e),d=box(K1.s[z]);sfx('tik');const full=K1.f.every(Boolean);if(full){b++;if(b<go.length)later(()=>BK[nx()]&&BK[nx()].e.classList.add('on'),620)}an(e,[{transform:'none'},{transform:`translate(${d.x+d.w/2-p.x-33}px,${d.y+d.h/2-p.y-33}px) scale(${Math.min(1,.6*U)})`}],330).finished.then(async()=>{e.style.visibility='hidden';K1.s[z].textContent=t;K1.s[z].classList.add('f');puff('spark',d.x+d.w/2,d.y+d.h/2,5,z===1?'#f3a9bd':z?'#f3c25a':'#8fbde8');if(full)try{await join(k);if(k===go[go.length-1])end(1)}catch(x){no(x)}},()=>{})}
   else{const w=[...j];w[z]=t;const m=[...q.s].map((c,y)=>y===k?(z===2&&!TT.includes(t)?c:syl(w[0],w[1],w[2])):c).join('');first=first||m;if(++err>2)end(0);else{bad(e,T('흠흠, 소리를 다시 들어 보자.','Mmm, escucha otra vez.'));later(()=>speak(q.s),700)}}}})})}
/* 차례로 넣기: 문장 */
function seq(q){return new Promise((ok,no)=>{$('sl').style.top=202+TS+'px';const r=run,big=q.t==='order',n=q.j.length,ml=Math.max(...q.j.concat(q.d).map(t=>t.length));/* 가장 긴 조각: 한 글자 조각만 커 보이지 않게 */let k=0,err=0,first='',WF=null,TOT=0,J=q.j,MV=(q.mv||[]).map(g=>[...g]);const OD=(q.od||[]).map(a=>[...a].map(i=>q.j[i]));
 /* 놓은 칸은 글자 너비로, 남은 칸은 똑같이 나눔 */const lay=m=>{if(!WF)return;let u=0;for(let i=0;i<m;i++)u+=WF(J[i])+8;const e=(TOT-u-8*(n-m-1))/(n-m||1);let x=195-TOT/2;SL.forEach((s,i)=>{const w=i<m?WF(J[i]):e;s.style.left=x+'px';s.style.width=w+'px';x+=w+8})};
 /* 이 조각으로 시작해도 맞는 말이면 덩어리를 앞으로 옮김 */const alt=t=>{const od=OD.find(c=>c[k]===t&&J.slice(0,k).every((z,i)=>z===c[i]));if(od){J=od;return true}const a=MV.findIndex(g=>g[0]===k),b=a<0?-1:MV.findIndex((g,i)=>i>a&&J[g[0]]===t);if(b<0)return false;const g=MV[b],c=J.slice(...g);J=[...J.slice(0,k),...c,...J.slice(k,g[0]),...J.slice(g[1])];const L=MV.map(z=>z[1]-z[0]),O=[...L.slice(0,a),L[b],...L.slice(a,b),...L.slice(b+1)];let p=MV[0][0];MV=O.map(z=>{const y=[p,p+z];p+=z;return y});return true};
 const SL=big?[]:slots(n,q.t==='write'?58:66);if(big){let f=23,W,tot;do{W=q.j.map(t=>t.length<2?Math.min(66,(362-8*(n-1))/n):t.length*(f-2)+(f>19?24:14));tot=W.reduce((a,b)=>a+b+8,-8)}while(tot>366&&--f>12);WF=t=>t.length<2?Math.min(66,(362-8*(n-1))/n):t.length*(f-2)+(f>19?24:14);const eq=(tot-8*(n-1))/n;W=W.map(()=>eq);TOT=tot;let x=195-tot/2;q.j.forEach((t,i)=>{const e=el(`<div class="s" style="left:${x}px;width:${W[i]}px;font-size:${t.length<2&&ml<2?32:f}px"></div>`,$('sl'));pop(e,i*60);SL.push(e);x+=W[i]+8})}SL[0].classList.add('now');
 const all=shuf([...q.j,...q.d]),A=area(),mw=Math.max(...all.map(t=>t.length)),cols=big&&(all.length<5||mw>4)?2:3,rows=Math.ceil(all.length/cols),cw=350/cols,rh=Math.min(92,(A.b-A.t)/rows),ph=Math.min(58,rh-5),y0=A.t+((A.b-A.t)-rh*rows)/2;
 
 all.forEach((t,i)=>{const pw=big?t.length<2?70:t.length*22+(cols>2?22:34):66,lr=Math.floor(i/cols)===rows-1?(rows*cols-all.length)*cw/2:0,x=20+lr+cw*(i%cols)+cw/2-pw/2,y=y0+rh*Math.floor(i/cols)+(rh-(big?ph:58))/2;const b=el(`<button type="button" class="pc ${big?'':'o'}" style="left:${x}px;top:${y}px;width:${pw}px;${big?`height:${ph}px;line-height:${ph-2}px;`+(t.length<2&&ml<2?'font-size:33px':'font-size:23px'):''}"><span style="background:inherit;border-radius:inherit">${t}</span></button>`,$('play'));pop(b,200+i*70);
  b.onclick=()=>{if(r!==run||b.used||k>=n)return;let al=0;if(t===J[k]||(al=alt(t))){if(al)say(T('그 순서로 말해도 맞아!','¡Ese orden también vale!'),2600);b.used=1;lay(k+1);const p=box(b),s=SL[k],d=box(s);k++;sfx('tik');an(b,[{transform:'none'},{transform:`translate(${d.x+d.w/2-p.x-p.w/2}px,${d.y-p.y}px)`}],330).finished.then(()=>{b.style.visibility='hidden';s.textContent=t;s.classList.add('f');s.classList.remove('now');if(SL[k])SL[k].classList.add('now');puff('spark',d.x+d.w/2,d.y+d.h/2,6,'#fff');if(k===n)end(1)},()=>{})}
   else{first=first||t;err++;if(err>2){end(0)}else bad(b,J.includes(t)?T('흠흠, 순서를 다시 보자.','Mmm, revisa el orden.'):q.s.includes(' ')?T('그 말은 여기에 안 들어가.','Esa pieza no va en esta frase.'):big?T('그 글자는 이 단어에 없어.','Esa sílaba no va en la palabra.'):T('흠흠, 소리를 다시 들어 보자.','Mmm, escucha otra vez.'));if(!big&&err<3)later(()=>speak(q.s),700)}}});
 const end=async g=>{const rr=k;k=n;try{if(!g){tos('worry');say(T('정답을 같이 보자.','Veamos la respuesta.'),2000);await wait(500);lay(n);J.forEach((t,i)=>{if(i>=rr){SL[i].textContent=t;SL[i].classList.add('f');SL[i].classList.remove('now');pop(SL[i],(i-rr)*140)}});await wait(500)}
  [...$('play').children].forEach(b=>{if(!b.used){an(b,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(1.3)'}],240,{delay:rnd(0,160)});}});await wait(g?320:620);
  /* 자모가 붙어 글자가 됨 */if(!big){SL.forEach(e=>{const p=box(e);an(e,[{transform:'none',opacity:1},{transform:`translateX(${195-p.x-p.w/2}px) scale(.7)`,opacity:0}],340)});await wait(260)}
  ok({ok:g,e:SL,me:first&&J.slice(0,rr).join(big?' ':'')+(rr?(big?' ':''):'')+first})}catch(x){no(x)}};
})}
/* 섞기: 모음 접시를 돌려 맞추고 가운데를 눌러 섞음 */
let UP=null;const UPF=e=>UP&&UP(e);addEventListener('pointerup',UPF);
function mix(q){return new Promise((ok,no)=>{$('sl').style.top=202+TS+'px';const r=run,A=area(),n=q.v.length,D=Math.min(256,A.b-A.t+46),cy=(A.t-60+A.b)/2+34,cx=195,R=D/2-34;let i=0,rot=0,err=0,me='',lock=false;
 const g=el(`<div style="left:${cx-D/2}px;top:${cy-D/2}px;width:${D}px;height:${D}px"><div id="rg" style="inset:0"></div><div id="wh" style="inset:0"></div><button id="mix" style="left:${D/2-56}px;top:${D/2-56}px" aria-label="${T('섞기','Mezclar')}"><b></b><small>${T('섞기','Mezclar')}</small></button><div id="pin" style="left:${D/2-11}px;top:-13px"></div></div>`,$('play')),wh=$('wh');pop(g);
 const vs=q.v.map((v,k)=>{const a=k/n*6.283-1.571,b=el(`<button class="vw" style="left:${D/2+Math.cos(a)*R-29}px;top:${D/2+Math.sin(a)*R-29}px">${v}</button>`,wh);b.onclick=()=>{if(lock)return;let d=((k-i)%n+n)%n;if(d>n/2)d-=n;turn(d)};return b});
 const show=()=>{const b=$('mix').firstChild;b.textContent=syl(q.c,q.v[i]);an(b,spr(p=>({transform:`scale(${.75+.25*p})`})),360,lin)};
 const turn=d=>{if(!d)return;const a=rot;rot-=d*360/n;i=((i+d)%n+n)%n;sfx('tik');an(wh,[{transform:`rotate(${a}deg)`},{transform:`rotate(${rot}deg)`}],420);vs.forEach(b=>an(b,[{transform:`rotate(${-a}deg)`},{transform:`rotate(${-rot}deg)`}],420));later(()=>{show();if(!lock)speak(syl(q.c,q.v[i]))},200)};
 const rg=$('rg');let x0=null;rg.onpointerdown=e=>{x0=[e.clientX,e.clientY]};UP=e=>{if(!x0||lock||r!==run)return;const c=box(rg),s=$('st').getBoundingClientRect(),f=(x,y)=>Math.atan2((y-s.top)/S1-c.y-c.h/2,(x-s.left)/S1-c.x-c.w/2);let d=f(e.clientX,e.clientY)-f(...x0);x0=null;while(d>3.15)d-=6.283;while(d<-3.15)d+=6.283;turn(Math.max(-2,Math.min(2,Math.round(-d/(6.283/n)))))};
 if(syl(q.c,q.v[0])===q.s)i=1,rot=-360/n,wh.style.transform=`rotate(${rot}deg)`,vs.forEach(b=>b.style.transform=`rotate(${-rot}deg)`);show();
 $('mix').onclick=async()=>{if(lock||r!==run)return;const now=syl(q.c,q.v[i]),b=$('mix');if(now!==q.s&&++err<3){me=me||now;bad(b,T(`"${now}" 소리가 났어. 다시 들어 보자.`,`Sonó "${now}". Escucha otra vez.`));speak(now);later(()=>speak(q.s),1500);return}
  lock=true;const g1=now===q.s;try{if(!g1){tos('worry');say(T('정답을 같이 보자.','Veamos la respuesta.'),2000);const k=q.v.findIndex(v=>syl(q.c,v)===q.s);let d=((k-i)%n+n)%n;if(d>n/2)d-=n;turn(d);await wait(800)}
   sfx('rip');for(let z=0;z<3;z++){const c=el(`<div class="sw" style="left:${D/2-70-z*18}px;top:${D/2-70-z*18}px;width:${140+z*36}px;height:${140+z*36}px;border-color:${col}"></div>`,g);an(c,[{opacity:0,transform:`rotate(${z*60}deg) scale(1.15)`},{opacity:.75,offset:.3},{opacity:0,transform:`rotate(${z*60+420}deg) scale(.6)`}],900,{delay:z*70})}an(wh,[{transform:`rotate(${rot}deg)`,opacity:1},{transform:`rotate(${rot-360}deg) scale(.45)`,opacity:0}],800,{easing:'cubic-bezier(.4,0,.6,1)'});an($('rg'),[{transform:'none',opacity:1},{transform:'scale(.4)',opacity:0}],800);op0($('pin'));op0(b.lastChild);await wait(700);const p=box(b);puff('ring',p.x+56,p.y+56,1);ok({ok:+g1,e:[b],me:g1?'':me||now})}catch(x){no(x)}}})}
/* 바뀐 조각 찾아 바꾸기 */
function swap(q){return new Promise((ok,no)=>{$('sl').style.top=202+TS+'px';const r=run,A=area(),n=q.p.length,lg=!!q.a,mx=Math.max(...q.p.map(t=>t.length),...q.o.map(t=>t.length)),w=lg?Math.min(116,(366-(n-1)*8)/n):Math.min(84,(360-(n-1)*8)/n),W=n*w+(n-1)*8,/* 문장 조각은 글자 수만큼 넓게: 긴 문장도 글자가 작아지지 않게 */fit=a=>(366-(a.length-1)*6-a.length*16)/a.join('').length/.95,cutAt=lg&&fit(q.p)<19?q.p.map((_,k)=>k).slice(1).reduce((b,k)=>{const f=Math.min(fit(q.p.slice(0,k)),fit(q.p.slice(k)));return f>b[1]?[k,f]:b},[0,0])[0]:0,/* 한 줄에 작아지면 두 줄로 */RW=cutAt?[q.p.slice(0,cutAt),q.p.slice(cutAt)]:[q.p],fz=lg?Math.min(26,...RW.map(fit)):46,PW=q.p.map(t=>lg?Math.max(46,t.length*fz*.95+16):w),PX=RW.flatMap((a,z)=>{const P=PW.slice(z*cutAt,z*cutAt+a.length),S=P.reduce((x,y)=>x+y,0)+(a.length-1)*6;return P.map((_,k)=>195-S/2+P.slice(0,k).reduce((x,y)=>x+y+6,0))}),hh=lg?cutAt?58:66:88,AN=q.a||[...q.s][q.i],y=Math.round(A.t+(A.b-A.t)*.1);let err=0,st=0,me='';
 const TL=q.p.map((t,i)=>{const b=el(`<button class="pc" style="left:${lg?PX[i]:195-W/2+i*(w+8)}px;top:${y+(cutAt&&i>=cutAt?hh+6:0)}px;width:${PW[i]}px;height:${hh}px;line-height:${hh}px;font-size:${fz}px">${t}</button>`,$('play'));pop(b,i*90);b.onclick=()=>{if(st||r!==run)return;if(i===q.i){st=1;sfx('ppok');an(b,spr(p=>({transform:`translateY(${-16*p}px)`})),420,lin);b.style.color='#cf5316';opts(b);tos('point');say(T('맞는 조각으로 바꿔!','Cámbiala por la correcta.'),2600)}else{bad(b,T('그 조각은 맞아. 다른 곳을 보자.','Esa está bien. Mira otra.'));if(++err>2)fin(0)}};return b});
 const opts=()=>{const ow=lg?112:74;shuf(q.o).forEach((t,i)=>{const b=el(`<button class="pc" style="left:${195-(q.o.length*(ow+14)-14)/2+i*(ow+14)}px;top:${y+Math.min(cutAt?166:150,A.b-y-50)}px;width:${ow}px;height:${lg?60:70}px;line-height:${lg?60:70}px;font-size:${lg?Math.min(23,(ow-10)/mx/.92):36}px"><span style="background:inherit;border-radius:inherit">${t}</span></button>`,$('play'));pop(b,i*80);b.onclick=()=>{if(st!==1||r!==run)return;if(t===AN){st=2;b.o=1;const p=box(b),d=box(TL[q.i]);an(TL[q.i],[{opacity:1,transform:'translateY(-16px)'},{opacity:0,transform:'translate(60px,-70px) rotate(30deg)'}],360);an(b,[{transform:'none'},{transform:`translate(${d.x+d.w/2-p.x-p.w/2}px,${d.y+16+d.h/2-p.y-p.h/2}px) scale(${lg?1.05:1.22})`}],420,{delay:120}).finished.then(()=>fin(1),()=>{})}else{me=q.p.map((z,k)=>k===q.i?t:z).join(lg?' ':'');bad(b);if(++err>2)fin(0)}}})};
 const fin=async g=>{st=3;try{if(!g){tos('worry');say(T('정답을 같이 보자.','Veamos la respuesta.'),2000)}await wait(g?120:600);[...$('play').children].forEach(e=>an(e,[{opacity:e.o?1:getComputedStyle(e).opacity},{opacity:0}],240));await wait(120);const e=el(`<div class="pc" style="left:${195-W/2}px;top:${y}px;width:${W}px;height:${hh}px;line-height:${hh}px;font-size:${lg?27:46}px;white-space:nowrap">${q.s}</div>`,$('play'));if(lg){let f=27;while(e.scrollWidth>W&&f>14)e.style.fontSize=--f+'px'}pop(e);sfx('tik');await wait(460);ok({ok:g,e:[e],me:g?'':me||q.p.join(lg?' ':'')})}catch(x){no(x)}}})}
/* 보고 읽기: 글자를 보고 맞는 소리 방울 고르기 */
function read1(q){return new Promise((ok,no)=>{const r=run;$('sl').style.top=202+TS+'px';const A={t:104+TS,b:B-246},m=Math.max(0,(A.b-A.t-262)/3),y=A.t+m;let cur=null,err=0,me='',done=0;
 const w=el(`<div class="pc" style="left:138px;top:${y}px;width:114px;height:114px;line-height:110px;font-size:72px;font-weight:700;border-radius:26px">${q.s}</div>`,$('play'));pop(w);
 const TL=shuf(q.o).map((t,i)=>{const e=el(`<button class="pc o rd" style="left:${62+i*100}px;top:${y+136+m}px;width:66px" aria-label="${T('소리','Sonido')} ${i+1}"><span>${SPK}</span></button>`,$('play'));pop(e,180+i*90);e.onclick=()=>{if(done||r!==run)return;TL.forEach(z=>z.classList.toggle('on',z===e));cur=t;speak(t);an(e,[{transform:'none'},{transform:'scale(1.16)'},{transform:'none'}],340);go.classList.remove('hide')};e.t=t;return e});
 const go=el(`<button class="btn hide" style="left:105px;top:${y+136+66+m+18}px;width:180px;height:48px">${T('이 소리예요','Es este')}</button>`,$('play'));
 go.onclick=async()=>{if(done||r!==run||!cur)return;const g=cur===q.s;if(!g){me=me||cur;err++;if(err<3){const e=TL.find(z=>z.t===cur);bad(e,T(`이건 "${cur}" 소리야. 글자를 다시 봐!`,`Ese suena "${cur}". Mira otra vez.`));e.classList.remove('on');cur=null;go.classList.add('hide');return}}
  done=1;try{if(!g){tos('worry');say(T('정답을 같이 들어 보자.','Escuchemos la respuesta.'),2200);await wait(500);speak(q.s);TL.forEach(z=>z.classList.toggle('on',z.t===q.s));await wait(1100)}go.classList.add('hide');sfx('tik');TL.forEach(e=>{if(e.t!==q.s)an(e,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(1.3)'}],240)});const e=TL.find(z=>z.t===q.s),p=box(e),d=box(w);an(e,[{transform:'none',opacity:1},{transform:`translate(${d.x+d.w/2-p.x-33}px,${d.y+d.h/2-p.y-33}px) scale(1.5)`,opacity:0}],420);await wait(420);ok({ok:g?1:0,e:[w],me:g?'':me})}catch(x){no(x)}}})}
/* 뜻에 맞는 단어 반죽 고르기 */
function choose1(q){return new Promise((ok,no)=>{const r=run;$('sl').style.top=150+TS+'px';const A={t:176+TS,b:B-246},rh=Math.min(82,(A.b-A.t)/3),y0=A.t+(A.b-A.t-rh*3)/2;let err=0,me='',done=0;
 const TL=shuf(q.o).map((t,i)=>{const e=el(`<button class="pc" style="left:85px;top:${y0+i*rh+(rh-60)/2}px;width:220px;height:60px;background:none"><span style="border-radius:30px;line-height:58px;font-size:29px;background:#f8e6bd;color:#3d2b22">${t}</span></button>`,$('play'));pop(e,150+i*110);e.t=t;e.onclick=()=>{if(done||r!==run)return;if(t===q.s)fin(1);else{me=me||t;speak(t);if(++err>2)fin(0);else bad(e,T(`"${t}"${(t.charCodeAt(t.length-1)-44032)%28?'은':'는'} 다른 뜻이야. 다시 골라 보자.`,`"${t}" significa otra cosa.`))}};return e});
 const fin=async g=>{done=1;try{if(!g){tos('worry');say(T('정답을 같이 보자.','Veamos la respuesta.'),2000);await wait(500)}TL.forEach(e=>{if(e.t!==q.s)an(e,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(.7)'}],260)});sfx('tik');await wait(420);ok({ok:g,e:[TL.find(e=>e.t===q.s)],me:g?'':me})}catch(x){no(x)}}})}
const GM={read:read1,choose:choose1,pick:jamo,write:jamo,order:seq,dial:mix,fix:swap};
/* 완성된 말이 재료가 되어 병에 퐁당. 틀린 것은 접시에 */
async function drop(q,r){const txt=q.s,b=box(r.e[0]),cy=q.t==='dial'?b.y+36:b.y+b.h/2,fs=txt.length>4?25:txt.length>1?46:58,w=el(`<div style="left:0;top:0;width:390px;height:60px;line-height:60px;text-align:center;font-size:${fs}px;font-weight:700;transform:translateY(${cy-30}px);white-space:nowrap">${txt}</div>`,$('fx'));if(txt.length>12)w.style.fontSize=Math.min(fs,360/txt.length/.8)+'px';
 r.e.forEach(e=>e.style.visibility='hidden');an(w,spr(p=>({transform:`translateY(${cy-30}px) scale(${.7+.3*p})`})),460,lin);if(r.ok){tos('joy',1);sfx('good')}hush();await wait(r.ok?800:1300);
 const jy=aimY(),s2=Math.min(.5,.5*46/fs*(txt.length>4?.9:1));if(r.ok){an(w,Array.from({length:21},(_,i)=>{const t=i/20,up=Math.sin(Math.min(1,t*1.15)*Math.PI)*-34;return{transform:`translateY(${cy-30+(jy-cy)*t*t+up}px) scale(${1+(s2-1)*t})`,opacity:t>.96?0:1}}),760,lin);await wait(740);w.remove();sfx('drop');{const w=LANDS[NK];land(txt);await wait(w)}}
 else{$('pl').classList.add('on');const n=$('pls').children.length,y=B-58-n*32;an(w,Array.from({length:21},(_,i)=>{const t=i/20;return{transform:`translate(${137*t}px,${cy-30+(y-14-cy+30)*t*t-Math.sin(t*3.14)*20}px) scale(${1+(s2*.8-1)*t})`,opacity:t>.93?0:1}}),760,lin);await wait(720);w.remove();const e=el(`<span class="lf" style="top:${y}px;font-size:${txt.length>4?14:19}px">${txt.length>4?(z=>(z[0].length<3&&z[1]&&z[1].length<5?z[0]+' '+z[1]:z[0])+(z.length>1?'…':''))(txt.split(' ')):txt}</span>`,$('pls'));e.style.left=332-e.offsetWidth/2+'px';pop(e);sfx('tik');await wait(350);/* 틀려도 요리는 다음 단계로 (양이 늘 같으니까) */if(NK<3){const w=LANDS[NK];land('    ');await wait(w-350)}}}
/* 완성: 보상은 처음 한 번만 */
let AW=null;
/* 히든 이름 칸: 첫소리 → 맞힐 때마다 글자. 새로 돌아온 글자는 톡 튀어나옴 */
function hname(k){const a=[...o.mask(k)],f=[...o.mask(3)],b=k?[...o.mask(k-1)]:a;$('ttl').innerHTML=a.map((c,i)=>c===' '?'<u></u>':`<i class="hn${c===f[i]?' y':''}">${c}</i>`).join('');const L=[...$('ttl').querySelectorAll('i')];let j=0;a.forEach((c,i)=>{if(c===' ')return;const e=L[j++];if(c!==b[i])an(e,[{transform:'none'},{transform:'translateY(-7px) scale(1.35)'},{transform:'none'}],560,{delay:j*70})})}
async function finish(){if(o.mask){o.name=$('jl').textContent=o.nm;hname(3)}$('play').innerHTML=$('sl').innerHTML='';[...$('ss').children].forEach(e=>e.classList.remove('on'));const re=!!AW;if(!re)try{AW=o.onDone(RS.map(r=>!!r.ok),Q.map(ico))||{}}catch(x){console.error(x);AW={}}
 const ms=RS.filter(need).length,e=$('end'),[h,p]=e.querySelectorAll('h1,p'),[bn,bk]=e.querySelectorAll('button'),d=$('dk'),sn=$('sun'),J=B-196,cafe=AW.cafe&&!re;
 bn.textContent=cafe?T('카페로 가요!','¡Al café!'):T('레시피 노트 보기','Ver mis notas');bn.classList.toggle('onbgo',!!cafe);bn.onclick=cafe?()=>o.onCafe():openNote;bk.textContent=T('연구소로','Al laboratorio');bk.style.display=cafe?'none':'';
 sn.innerHTML=Array.from({length:12},(_,i)=>`<path d="M0-86v-${i%2?15:25}" transform="rotate(${i*30})"/>`).join('');[h,p,bn,bk,d,sn].forEach(x=>{x.getAnimations().forEach(a=>a.cancel());an(x,[{opacity:0},{opacity:0}],1)});e.style.visibility='visible';e.style.pointerEvents='none';const y=Math.max(196,(J-160-150)/2+136),dh=Math.min(180,J-y-128);d.src=`media/cf-m-${sel}.webp`;d.style.top=y+'px';d.style.height=dh+'px';sn.style.top=y+dh/2-120+'px';bn.style.top=J-112+'px';bk.style.top=J-58+'px';
 const fitH=()=>{h.style.fontSize='33px';h.style.whiteSpace='nowrap';let f=33;const m=()=>{const q=document.createRange();q.selectNodeContents(h);return q.getBoundingClientRect().width/S1};while(m()>366&&f>20)h.style.fontSize=--f+'px'};
 /* 2026-12-26 사장님: 틀린 수와 상관없이 항상 같은 양 */{if(NK<3)stage(3);$('mk').querySelectorAll('.lt').forEach(e=>e.style.opacity=0);sfx('bell');for(let i=0;i<5;i++)later(()=>puff('steam',200,mkT()+10,4,'#fff'),i*170);await wait(950);
  d.style.left='0';const dw=MW/MH*dh;d.style.left=195-dw/2+'px';const s0=MH/dh,dx=CXS-195,dy=mkT()+MH/2-(y+dh/2);an($('mk'),[{opacity:0},{opacity:0}],1);an(d,spr(q=>({opacity:1,transform:`translate(${dx*(1-q)}px,${dy*(1-q)}px) scale(${s0+(1-s0)*q})`}),{z:5,w:7}),950,lin);sfx('open');later(()=>{puff('ring',195,y+dh/2,1);puff('spark',195,y+dh/2,18);if(!cafe)/* 첫날은 햇살 줄무늬 없이(12/31) */an(sn,[{opacity:0,transform:'scale(.7) rotate(0deg)'},{opacity:.75,transform:'scale(1) rotate(20deg)',offset:.15},{opacity:.75,transform:'rotate(170deg)'}],9000,lin)},520);await wait(750);tos(mk,1);
  h.textContent=cafe?T('첫 주스 완성!','¡Tu primer jugo!'):AW.master&&!re?T('레시피 마스터!','¡Receta dominada!'):re?T('다시 풀기 끝!','¡Repaso hecho!'):AW.research?T('연구 성공!','¡Buen trabajo!'):o.mask?(o.ko?'이름을 찾았어요! ':'¡Es ')+o.name+(o.ko?'':'!'):o.ko?o.name+' 완성!':'¡Listo! '+o.name;fitH();up(h);p.textContent='';up(p,150);const left=ms?T(` · 다시 볼 말 ${ms}개`,` · ${ms} para repasar`):'';await wait(300);
  if(re)p.textContent=left.replace(' · ','')||T('모두 맞혔어요','Todo correcto');else if(AW.research)p.textContent=T(`연구 ${AW.lpt} / 3 칸을 채웠어요`,`Investigación: ${AW.lpt} / 3`)+left;
  else if(!AW.add)p.textContent=T('냉장고가 가득 찼어요','La nevera está llena')+left;else{const n=AW.add,st=Math.max(1,Math.ceil(n/12));for(let c=st;c<n+st;c+=st){const k=Math.min(n,c);p.textContent=cafe?T(`냉장고에 주스 ${k}잔을 넣었어`,`${k} jugos en tu nevera`):T(`냉장고에 ${k}개를 넣었어요`,`+${k} en la nevera`);sfx('tik');await wait(70)}p.textContent+=left}}
 if(!ms&&!cafe){const m=o.more?o.more():0;if(m){bn.textContent=T('한 번 더','Otra vez')+(m>0?` · ${T('당근','zanahorias')} ${m}`:'');bn.onclick=()=>{o.onMore();close()}}}await wait(300);up(bn);up(bk,110);e.style.pointerEvents='auto'}
/* 레시피 노트 */
const HB='<svg viewBox="0 0 100 9" preserveAspectRatio="none"><path vector-effect="non-scaling-stroke" d="M2 5C30 2 66 6 98 3"/></svg>',WP=[{clipPath:'inset(-6px 100% -6px 0)'},{clipPath:'inset(-6px -6px -6px -6px)'}];
function closeNote(){an($('pg'),[{transform:'none'},{transform:'translateY(105%)'}],320,{easing:'cubic-bezier(.5,0,.8,.4)'});setTimeout(()=>$('note').classList.remove('on'),330)}
async function openNote(){const ms=RS.some(need),b=$('pg').querySelector('.btn');b.style.display=ms?'':'none';b.textContent=T('틀린 것 다시 풀기','Repasar los errores');const NM=MC[mk].nm;$('pg').querySelector('header b').textContent=T('레시피 노트','Mis notas');$('pg').querySelector('.txt').textContent=T('닫기','Cerrar');
 $('nl').innerHTML=`<div class="hd"><img src="media/cf-m-${sel}.webp" alt=""><p>${esc(o.name)}<small>${mode==='rec'?word.j?T('오늘 만든 글자 · ','Sílabas de hoy · ')+word.w:word.one?T('오늘의 말 · ','Hoy · ')+word.w+' ('+esc(word.es)+')':mk==='ck'?T('오늘 만든 단어 · ','Palabras de hoy · ')+word.w:T('오늘 만든 문장 3개','Tres frases de hoy'):T('깜짝 실험에서 만난 말','Del experimento sorpresa')}</small></p></div>`+Q.map((q,i)=>{const r=RS[i],a=q.s.length===1?cut(q.s):null,sb=a&&!q.es?`<i>${a[0]}</i> + <i class="v">${a[1]}</i>${a[2]?` + <i class="t">${a[2]}</i>`:''}`:esc(q.es||'');return`<section class="${need(r)?'bad':''}"><small>${mode==='rec'?i+1+'. '+NM[i]+'<em> · '+MC[mk].go[i]+'</em>':G[q.t][1]+'<em> · '+G[q.t][2]+'</em>'}</small>${r.ok||!r.me?'':`<p class="me">${T('내 답','Tú')} <span>${esc(r.me)}${HB}</span></p>`}<p class="big"><span>${esc(q.s)}${need(r)?HB:''}</span><button type="button" class="nsp" data-i="${i}" aria-label="${T('듣기','Escuchar')}">${SPK}</button></p><p class="sub">${sb}${q.x&&need(r)?`<br>${esc(q.x)}`:''}</p></section>`}).join('');$('nl').scrollTop=0;$('nl').querySelectorAll('.nsp').forEach(b=>b.onclick=()=>speak(Q[+b.dataset.i].s));
 const q=x=>[...$('nl').querySelectorAll(x)];q('.big span,.sub,.nsp').forEach(e=>an(e,[{opacity:0},{opacity:0}],1));$('note').classList.add('on');sfx('rip');an($('pg'),spr(p=>({transform:`translateY(${105*(1-Math.min(1.02,p))}%)`}),{z:7,w:4}),560,lin);
 try{await wait(560);for(const s of q('section')){const m=s.querySelector('.me svg');if(m){an(m,WP,260);await wait(280)}const x=s.querySelector('.big span');an(x,[{opacity:1,clipPath:'inset(-6px 100% -10px -6px)'},{opacity:1,clipPath:'inset(-6px -8px -10px -6px)'}],420,lin);await wait(380);const v=s.querySelector('.big span svg');if(v)an(v,WP,280);s.querySelectorAll('.sub,.nsp').forEach(e=>an(e,[{opacity:0},{opacity:1}],280));await wait(160)}}catch(e){stopOr(e)}}
const stopOr=e=>{if(e!=='stop'){console.error(e);close()}};
async function again(){const ids=RS.map((r,i)=>need(r)?i:-1).filter(i=>i>=0);try{closeNote();$('end').style.visibility='hidden';stage(3-ids.length,1);$('mk').querySelectorAll('.lt').forEach(e=>e.style.opacity=1);an($('mk'),[{opacity:0},{opacity:1}],320);an($('pls'),[{opacity:1},{opacity:0}],300);await wait(450);$('pls').innerHTML='';an($('pls'),[{opacity:1},{opacity:1}],1);$('pl').classList.remove('on');await play(ids)}catch(e){stopOr(e)}}
/* 들어가기: 기계 속으로 */
async function enter(){try{{const g=$('mk').querySelector('.gh');g.onload=()=>{mkFit();if(!NK)stage(0,1)};g.src=`media/cf-m-${sel}.webp`}mkFit();stage(0,1);$('lbg').style.borderImage=`url(media/lc-bg-${o.hid?'hid':mk}.webp?v=1) 284 0 1014 fill`;$('lbx').classList.toggle('ng',!!o.hid);$('lbx').classList.toggle('nk',NK0());$('vl').style.setProperty('--wl',o.hid?'#173f69':{ju:'#e0f4f7',ck:'#fff3e6',ca:'#fde8f0'}[mk]);o.nm=o.nm||o.name;o.name=o.mask?o.mask(0):o.nm;$('jl').textContent=o.name;{const w=()=>$('jl').scrollWidth;let f=14.5;$('jl').style.fontSize=f+'px';while(w()>94&&f>9)$('jl').style.fontSize=(f-=.5)+'px'}if(o.mask)hname(0);else $('ttl').textContent='';{let f=17;$('ttl').style.whiteSpace='nowrap';while($('ttl').scrollWidth>278&&f>12)$('ttl').style.fontSize=--f+'px'}
 const L0=$('lbx');L0.style.visibility='visible';an(L0,[{opacity:0,transform:'scale(.62)'},{opacity:1,transform:'none'}],RM?1:900,{easing:'cubic-bezier(.5,0,.3,1)'});an(host,[{backgroundColor:'rgba(143,217,232,0)'},{backgroundColor:'rgba(143,217,232,1)'}],700);sfx('rip');tos('hi');for(const e of[VE(),$('tos')])an(e,[{opacity:0},{opacity:0}],10);
 await wait(600);an(VE(),spr(q=>({opacity:Math.min(1,Math.max(0,q*3)),transform:`translateY(${-90*(1-q)}px)`})),700,lin);an($('tos'),spr(q=>({opacity:Math.min(1,Math.max(0,q*3)),transform:`translateX(${-90*(1-q)}px)`})),700,{...lin,delay:120,fill:'both'});await wait(560);
 const M=maker(o);word=o.hid?M.surprise():mk==='ju'?M.juice():mk==='ck'?M.word():M.sentence();if(mk!=='ju')seen(word.q.map(q=>q.s));if(o.test)o.test(word,()=>Q,{land,stage,LANDS});if(o.hid)await surprise();else await recipe()}catch(e){stopOr(e)}}
function close(){if(dead)return;run++;try{window.hlVo&&window.hlVo.stop()}catch(e){}try{o.onClose()}catch(e){console.error(e)}const f=()=>{if(dead)return;dead=true;removeEventListener('resize',fit);removeEventListener('pointerup',UPF);live.forEach(x=>{try{x.cancel()}catch(e){}});host.remove();API.on=false};const a=host.animate([{opacity:1},{opacity:0}],{duration:RM?1:320,fill:'forwards'});a.finished.then(f,f)}
const quit=()=>{const q=$('ask2'),[y,n]=q.querySelectorAll('button');q.querySelector('b').textContent=T('그만할까요?','¿Salir?');q.querySelector('p').textContent=T('끝까지 풀어야 메뉴가 만들어져요','Termina para que salga la receta');y.textContent=T('계속하기','Seguir');n.textContent=T('그만하기','Salir');q.classList.remove('hide');y.onclick=()=>q.classList.add('hide');n.onclick=()=>close()};
$('x').setAttribute('aria-label',T('그만하기','Salir'));$('x').onclick=()=>AW?close():quit();{const[a,b]=$('end').querySelectorAll('button');b.onclick=()=>close()}$('pg').querySelector('.txt').onclick=closeNote;$('pg').querySelector('.btn').onclick=again;
API.back=()=>{const q=$('ask2');if(!q.classList.contains('hide')){q.classList.add('hide');return true}if($('note').classList.contains('on')){closeNote();return true}if(AW){if(!(AW.cafe&&$('end').querySelector('.onbgo')))close();return true}quit();return true};
for(const n of['ck','ca','hi','point','think','worry','joy','wow','ju'])new Image().src='media/onb-lab-'+n+'.webp';/* 이 메뉴에 쓰는 요리 그림을 미리 */{const T1={ju:['t-knife','ju-e','cup',sel+'-p'],ck:['t-spoon','t-'+CK.cu,'oven-0','oven-1',sel+'-3'],ca:['t-tin','t-'+(CK.cr==='bag'?'bag':'spat'),...(CK.sift?['t-sift']:[])]}[mk];if(o.hid)['mint','pink','butter'].forEach(n=>{new Image().src='media/cf-cap-'+n+'.webp'});[...T1,...SHOWN.filter(Boolean).map(a=>sel+'-'+a[0]),...CK.i.map(k=>'i-'+k)].forEach(n=>{new Image().src='media/lc-'+n+'.webp?v=1'})}
addEventListener('resize',fit);fit();requestAnimationFrame(draw);try{gac()}catch(e){}enter();

  }
})();
