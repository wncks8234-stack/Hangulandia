/* 퀴즈 텃밭 놀이 화면 (2026-12-26 사장님: 밤하늘 → 레벨 색 아침 → 말이 씨앗 → 당근 뽑기 → 별자리 · 오답 노트)
   HLFarm.open({ rect, lev, ko, title, titleRect, titleFs, fieldTop, goal:[{t,p,key,big}], qs:[문제], brief, tidy, say(글), check(d, 글), typed:{id:1}, label(d), onAns(d, ok, 다시?), onDone({ok,n}) → {gain, mast, prac, many, lap: 다시 심은 뒤 당근 없이 수확만 한 판이면 [맞힌 수, 목표]}, onAgain(), onClose() })
   화면만 맡고, 기록과 당근은 Quiz.dc.html의 hf* 함수가 맡아요. */
/* 보기가 배우는 말이 아니라 설명하는 말일 때(아래 · 자음 · 둘 다 …) 스페인어 화면에서는 스페인어로. 보기가 모두 이 표에 있을 때만 바꿈 */
window.HLOpt = (() => {
  const M = { '하늘·땅·사람': 'cielo · tierra · persona', '입·혀·목': 'boca · lengua · garganta', '해·달·별': 'sol · luna · estrellas', '물·불·나무': 'agua · fuego · árbol', '자음': 'consonantes', '모음': 'vocales', '아래': 'debajo', '오른쪽': 'a la derecha', '둘 다': 'las dos', '없어요': 'ninguna', '7가지': '7', '14가지': '14', '5가지': '5', '10가지': '10', '사동 · 하게 해요': '사동 · hace que otro lo haga', '피동 · 당해요': '피동 · recibe la acción', '주동 · 직접 해요': '주동 · lo hace el sujeto', '능동 · 직접 해요': '능동 · lo hace el sujeto' };
  return (d) => { const L = (d && d.o || []).map(String); return L.some((t) => M[t]) && L.every((t) => M[t] || !/[가-힣]/.test(t)) ? (t) => M[t] || t : (t) => t; };
})();
(function () {
  const CSS = `#hf{position:fixed;z-index:2147480000;overflow:hidden;overflow:clip;font-family:"Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif;color:#3d2b22;-webkit-user-select:none;user-select:none;touch-action:manipulation;letter-spacing:0;line-height:1.3;text-align:left}
#hf *{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}#hf button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;padding:0;box-shadow:none;min-width:0;min-height:0}#hf button:focus-visible{outline:3px solid #7a5233;outline-offset:2px}
#hf #st{position:absolute;left:50%;top:0;width:390px;transform-origin:0 0;background:#2f3566}
#hf #st *{position:absolute}
#hf #st .in,#hf #st .in *{position:static}
#hf .sky{top:0;bottom:0;left:-420px;right:-420px;opacity:0;transition:opacity 2.6s ease-in-out}
#hf .sky.on{opacity:1}
#hf #orb{width:46px;height:46px;border-radius:50%;left:0;top:0;transition:transform 2.6s ease-in-out,background-color 2.6s}
#hf #st.nt *{transition:none!important}
#hf #rays{left:-15px;top:-15px;width:76px;opacity:0;transition:opacity 2s,filter 2.6s}#hf #rays.on{opacity:1}#hf #omoon{left:0;top:0;width:46px;opacity:0;transition:opacity 2s}#hf #omoon.on{opacity:1}
#hf #clouds{inset:0;opacity:.35;transition:opacity 2.6s}
#hf .cl{left:0;opacity:.9;animation:hfdrift 90s linear infinite}
#hf .c1{top:96px;animation-delay:-28s}
#hf .c2{top:44px;animation-delay:-66s;animation-duration:120s}
#hf .c3{top:158px;opacity:.65;animation-delay:-52s;animation-duration:150s}
@keyframes hfdrift{from{transform:translateX(-160px)}to{transform:translateX(420px)}}
/* 12/26 새 풍경(한옥 마을): 레벨 풍경 + 밤 풍경을 겹쳐 두고 밤에만 켬 */
#hf #hills{left:-420px;right:-420px;top:-98px;height:172px}#hf #hills i{position:absolute;inset:0;background:0 0/auto 172px repeat-x;background-position-x:288px;transition:opacity 2.6s ease-in-out}#hf #hills .n{background-image:url(media/fm-hill-nt.webp?v=1);opacity:0;filter:brightness(1.22)}#hf #hills.nt .n{opacity:1}
#hf .c4{top:206px;opacity:.7;animation-delay:-104s;animation-duration:170s}
/* 토순이 동작: 동작마다 한 겹, 칸을 차례로 바꿈 */
#hf .fm{pointer-events:none}#hf .fm i{position:absolute;inset:0;background-repeat:no-repeat;background-position:0 0;visibility:hidden}#hf .fm i.on{visibility:visible}
#hf #tos{left:0;top:0;width:264px;height:277px;margin:1px 0 0 -44px;transform-origin:43% 98%;opacity:0}
#hf #pc{left:0;top:0;width:390px;height:100%;z-index:7;pointer-events:none}
#hf #dawn{top:0;bottom:0;left:-420px;right:-420px;opacity:0}
#hf #moon{left:62px;top:150px;width:42px;height:auto;opacity:0;transform:translateY(90px);transition:opacity 1.6s,transform 2.2s ease-in}
#hf #moon.on{opacity:1;transform:none}
#hf #stars{inset:0;opacity:0;transition:opacity 3s}
#hf #stars.on{opacity:1}
#hf #stars i{width:3px;height:3px;border-radius:50%;background:#fff}
#hf #field{left:0;width:390px;height:380px;transition:filter 2.6s ease-in-out}
#hf #field>.bg{left:0;top:0;width:390px}
#hf .pl{width:60px;height:170px;top:0}
#hf .clip{left:0;bottom:0;width:60px;height:170px;overflow:hidden}
#hf .car{left:5px;width:50px;bottom:-106px}
#hf .mo{left:4px;width:52px;bottom:-8px;opacity:0}
#hf .ho{left:3px;width:54px;bottom:-16px;opacity:0}
#hf .sp{left:9px;width:42px;bottom:-7px;opacity:0;transform-origin:50% 100%}
#hf #top{left:20px;right:20px;top:18px;height:30px;font-size:18px;transition:color 2.6s}
#hf #top b{font-weight:400;left:0;line-height:30px}
#hf #top span{right:0;line-height:30px}
#hf .btn{height:54px;border-radius:27px;background:#F6D36B;font-size:21px}
#hf .txt{height:44px;font-size:18px;text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:1px}
#hf #q{left:18px;right:18px}
#hf #card{left:0;right:0;background:#fffaf0;border-radius:20px;text-align:center;padding:14px 14px 0}
#hf #card small{display:block;font-size:16.5px;line-height:1.35;color:#7b5c47;min-height:22px}
#hf #card p{font-size:30px;line-height:1.3;margin-top:4px;word-break:keep-all}
#hf .op{left:0;right:0;border-radius:17px;background:#fffaf0;font-size:22px;transition:background-color .35s,opacity .35s}
#hf .op.g{background:#cdebc6}
#hf .op.w{background:#ffdcb8}
#hf .op.d{opacity:.55}
#hf #slip{left:0;right:0;bottom:0;background:#fffaf0;border-radius:24px 24px 0 0;padding:18px 22px 20px;transform:translateY(110%);transition:transform .45s cubic-bezier(.3,.7,.3,1)}
#hf #slip.on{transform:none}
#hf #slip p{font-size:19px;line-height:1.45;word-break:keep-all}
#hf #slip button{width:100%;margin-top:14px;height:50px}
#hf #end{left:24px;right:24px;text-align:center;color:#fff;opacity:0;visibility:hidden;transition:opacity 1s}
#hf #end.on{opacity:1;visibility:visible}
#hf #end h1{left:0;right:0;top:0;font-size:33px;font-weight:400;line-height:1.3}
#hf #end p{left:0;right:0;top:200px;font-size:18px;line-height:1.5}
#hf #end .btn{left:40px;right:40px;top:247px;height:50px;color:#3d2b22}
#hf #end .txt{left:0;right:0;top:292px;width:100%}
#hf #con{left:0;top:54px;width:342px;height:140px;overflow:visible}
#hf #con path{fill:none;stroke:#FFE9A8;stroke-width:1.6;stroke-dasharray:100;stroke-dashoffset:100;opacity:.55}
#hf .ws{width:110px;margin-left:-55px;text-align:center;font-size:19px;line-height:24px;color:#fff6e0;opacity:0;white-space:nowrap}
#hf .ws svg{position:static!important;display:block;margin:0 auto 1px}
#hf .lab{width:80px;margin-left:-40px;text-align:center;font-size:15px;color:#fff6e0;opacity:0;white-space:nowrap}
#hf #note{inset:0;z-index:8;visibility:hidden}
#hf #note.on{visibility:visible}
#hf #note::before{content:'';position:absolute;inset:0;background:rgba(28,30,62,.55);opacity:0;transition:opacity .4s}
#hf #note.on::before{opacity:1}
#hf #pg{left:0;right:0;top:64px;bottom:0;border-radius:26px 26px 0 0;background:#fffaf0;transform:translateY(105%)}
#hf #pg::after{content:'';position:absolute;left:0;right:0;top:calc(100% - 1px);height:70px;background:#fffaf0}#hf #pg>.in{display:flex;flex-direction:column;height:100%;padding:16px 24px 22px}
#hf #pg header{display:flex;justify-content:space-between;align-items:center}
#hf #pg header b{font-size:26px}
#hf #pg header .txt{color:#7b5c47}
#hf #nl{flex:1;overflow-y:auto;margin:6px -6px 14px;padding:0 6px;-webkit-overflow-scrolling:touch}
#hf #nl section{padding:14px 0 18px;border-bottom:1.5px dashed #e2cfb4}
#hf #nl section:last-child{border:0}
#hf #nl small{display:block;font-size:16px;color:#8a6b55}
#hf #nl h3{font-size:24px;font-weight:400;line-height:1.35;margin-top:2px;word-break:keep-all}
#hf #nl .me{font-size:20px;color:#a08c7c;margin-top:12px}
#hf #nl .ok{font-size:27px;font-weight:700;color:#CF5316;line-height:1.35;margin-top:4px;word-break:keep-all}
#hf #nl .me span,#hf #nl .ok span{position:relative!important;display:inline-block}
#hf #nl svg{position:absolute!important;left:-3px;width:calc(100% + 6px);height:9px;overflow:visible}
#hf #nl .me svg{top:50%}
#hf #nl .ok svg{bottom:-4px}
#hf #nl path{fill:none;stroke-width:3;stroke-linecap:round}
#hf #nl svg{clip-path:inset(-6px 100% -6px 0)}
#hf #nl .me path{stroke:#c98a6a}
#hf #nl .ok path{stroke:#F6C257;stroke-width:4.5}
#hf #nl .x{font-size:18px;line-height:1.5;margin-top:12px;color:#4d3a2f;word-break:keep-all}
#hf #pg .btn{flex:none;width:100%;height:52px}
#hf #cam{inset:0;transform-origin:50% 100%}
#hf #act{left:0;top:0;width:176px;height:184px;transform-origin:50% 98%;opacity:0}
#hf .shd{width:74px;height:12px;border-radius:50%;background:#7a4a2a;opacity:0}
#hf #basf{clip-path:inset(46% 0 0 0)}#hf .fly{left:0;top:0;width:32px}
#hf #s3{inset:0;opacity:0;perspective:900px;overflow:hidden;z-index:4;perspective-origin:50% 60%}
#hf #sw{inset:0}
#hf #bed i{top:0;bottom:0;width:78px;background:#A4CC7E;border:3px solid #67402A}
#hf #bed i:first-child{left:-6px;border-radius:0 26px 26px 0}
#hf #bed i:last-child{right:-6px;border-radius:26px 0 0 26px}
#hf #bed{left:-60px;right:-60px;top:0;bottom:-60px;transform-origin:50% calc(100% - 60px);background:repeating-linear-gradient(90deg,#B4825A 0 74px,#A87750 74px 85px)}
#hf .hl{width:128px;margin:-53px 0 0 -62px}
#hf .cv{width:62px;height:30px;border-radius:50%;background:#B07A4E;margin:-17px 0 0 -31px;opacity:0}
#hf #goal{left:0;right:0;text-align:center;font-size:30px;line-height:46px;font-weight:700;color:#3a271d;white-space:nowrap}
#hf #goal .w{position:relative;display:inline-block;margin:0 4px;opacity:0}
#hf #goal .big{font-size:43px;line-height:62px}
#hf #goal svg{left:-3px;bottom:-2px;width:calc(100% + 6px);height:9px;overflow:visible}
#hf #goal path{fill:none;stroke:#F28A3C;stroke-width:4;stroke-linecap:round;stroke-dasharray:100;stroke-dashoffset:100}
#hf #fx{z-index:6}
#hf .bs{width:104px;height:126px;margin:-63px 0 0 -52px;padding-top:26px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 104 126'%3E%3Cpath d='M53 4C80 28 100 54 100 82c0 26-20 40-48 40S4 108 4 82C4 54 26 28 53 4z' fill='%23C98A4B' stroke='%2367402A' stroke-width='4.5' stroke-linejoin='round'/%3E%3Cpath d='M53 14v16M28 46c-7 10-10 20-10 30M76 46c7 10 10 20 10 30' fill='none' stroke='%23A66C36' stroke-width='4' stroke-linecap='round'/%3E%3C/svg%3E") 0 0/100% 100% no-repeat;color:#fff6e0;font-size:27px;line-height:1.08;opacity:0;display:flex;align-items:center;justify-content:center;text-align:center}
#hf .bs.sm{font-size:22px}
#hf .got{left:140px;width:196px;text-align:center;font-size:27px;color:#fff6e0;opacity:0}
#hf .bs span{position:static!important}
#hf #cam,#hf #cam *,#hf #pc,#hf #fx,#hf #fx *,#hf #goal,#hf #s3,#hf #s3 *{pointer-events:none!important}
#hf .hide{display:none!important}
@media(prefers-reduced-motion:reduce){#hf .cl{animation:none!important}}
#hf #gnd{left:-420px;right:-420px;top:0;height:420px;background:url(media/qf-field-strip.webp?v=4) 420px 0/390px auto repeat-x,linear-gradient(transparent 60px,#B7855B 60px)}#hf #field>.bg{display:none}

#hf #top{left:8px;right:20px;top:calc(10px + var(--sat,0px));height:40px}#hf #top #qx{left:0;top:0;width:40px;height:40px;font-size:20px;color:inherit}#hf #top b{left:44px;line-height:40px;white-space:nowrap}#hf #top span{line-height:40px}
#hf #tl{font-weight:700;white-space:nowrap;-webkit-text-stroke:7px #fffaf0;paint-order:stroke fill;transform-origin:50% 50%;line-height:1.2}
#hf #goal{white-space:normal;padding:0 18px;line-height:1.5}#hf #goal .w{margin:0 3px;white-space:nowrap}#hf #goal .big{line-height:1.45}
#hf #card{padding:13px 14px 12px}#hf #card .hint{display:block;font-size:16px;line-height:1.3;color:#7b5c47;margin-top:4px;position:static}#hf #card .sit{display:block;font-size:16px;color:#a15a1c;position:static;line-height:1.35}
#hf #card .bl{display:inline-block;min-width:38px;border-bottom:3px dashed #b0896b;line-height:1.05;color:#CF5316}
#hf .spk{position:relative!important;display:inline-flex!important;align-items:center;justify-content:center;width:60px;height:60px;border-radius:50%!important;background:#FBE3C2!important;color:#7a4a1c!important;margin:4px 0 0!important}#hf .spk svg{position:static}
#hf .op{line-height:1.22;padding:0 12px!important;word-break:keep-all;text-align:center}#hf .op.sd{border-radius:50%;display:flex;align-items:center;justify-content:center;color:#7a4a1c;padding:0!important}#hf .op.sd svg{position:static}#hf .op.on{background:#FFE2B8}#hf .op.sel{background:#FFE2B8}
#hf #ops .btn{left:70px;right:70px;height:50px;color:#3d2b22}#hf #ops input{left:0;right:0;height:56px;border-radius:17px;border:2px solid #8a7566;background:#fffaf0;font:inherit;font-size:23px;text-align:center;color:#3d2b22;padding:0 12px;outline:none;-webkit-user-select:text;user-select:text}
#hf .pics{display:block;margin:2px auto 0;position:static!important}#hf .pics *{position:static}
#hf #ask2{inset:0;z-index:9;background:rgba(28,30,62,.5)}#hf #ask2>.in{position:absolute;left:36px;right:36px;top:50%;transform:translateY(-50%);background:#fffaf0;border-radius:24px;padding:24px 22px 14px;text-align:center}#hf #ask2 b{font-size:24px;display:block}#hf #ask2 p{font-size:17px;color:#7b5c47;margin:6px 0 16px;line-height:1.4}#hf #ask2 button{width:100%}
#hf #nl .me,#hf #nl h3{overflow-wrap:anywhere}#hf #nl .prs{font-size:22px;line-height:1.5}
#hf .hfc{position:absolute!important;inset:0!important;z-index:20!important;background:none!important;pointer-events:none}#hf .hfc *{animation:none!important}#hf .hfc .g3nite,#hf .hfc .g3fld{background:none!important}#hf .hfc .g3fld::before{display:none}
#hf #end p b,#hf #slip p b,#hf #slip p br{position:static!important}
#hf #slip{left:calc(-1*var(--ex,0px));right:calc(-1*var(--ex,0px))}#hf #note{left:-60px;right:-60px}#hf #pg{left:calc(60px - var(--ex,0px));right:calc(60px - var(--ex,0px))}
/* 텃밭 첫 화면: 모든 레벨이 밤하늘에서 시작 */
.g3nite{background:url(media/fm-moon.webp?v=1) 12.7% 193px/44px auto no-repeat,radial-gradient(circle 1.6px at 12% 130px,#fff 90%,transparent),radial-gradient(circle 1.6px at 30% 250px,#fff 90%,transparent),radial-gradient(circle 1.6px at 74% 160px,#fff 90%,transparent),radial-gradient(circle 1.6px at 88% 300px,#fff 90%,transparent),radial-gradient(circle 1.6px at 62% 330px,#fff 90%,transparent),radial-gradient(circle 1.6px at 8% 340px,#fff 90%,transparent),radial-gradient(circle 1.6px at 93% 90px,#fff 90%,transparent),linear-gradient(#2f3566,#4b4a80 32%,#7d6a96 56%)!important}
.g3nite .g3qlk{color:#fff6e0!important}.g3nite .hl-plq{color:#fff6e0!important;text-shadow:none!important}
.g3nite .g3fld::before{content:"";position:absolute;left:0;right:0;bottom:calc(100% - 74px);height:172px;z-index:-1;background:url(media/fm-hill-nt.webp?v=1) calc(50% + 0px) 0/auto 172px repeat-x}@media (max-height:720px){.g3nite .g3fld::before{height:130px;bottom:calc(100% - 70px);background-size:auto 130px}.g3nite{background-position:12.7% 128px,0 0,0 0,0 0,0 0,0 0,0 0,0 0,0 0!important}}
`, HTML = `<div id="st" class="nt"><div id="cam"><div id="skies"></div><div id="dawn"></div><div id="stars"></div><img id="moon" src="media/fm-moon.webp?v=1" alt=""><div id="orb"><img id="rays" src="media/fm-sun.webp?v=1" alt=""><img id="omoon" src="media/fm-moon.webp?v=1" alt=""></div><div id="clouds"><img class="cl c1" width="124" src="media/fm-cloud-1.webp?v=1" alt=""><img class="cl c2" width="70" src="media/fm-cloud-2.webp?v=1" alt=""><img class="cl c3" width="120" src="media/fm-cloud-3.webp?v=1" alt=""><img class="cl c4" width="96" src="media/fm-cloud-4.webp?v=1" alt=""></div><div id="field"><div id="hills"><i class="d"></i><i class="n"></i></div><div id="gnd"></div><img class="bg" src="media/qf-field-strip.webp?v=4" alt=""><div id="pls"></div><i id="shd" class="shd" style="left:0;top:0"></i><div id="far" class="fm" style="left:0;top:0;width:176px;height:184px;transform-origin:50% 98%"></div><img id="bas" src="media/qf-basket-0.webp" alt="" style="left:160px;top:200px;width:156px"><div id="flys"></div><img id="basf" src="media/qf-basket-0.webp" alt="" style="left:160px;top:200px;width:156px"></div><div id="wd"></div><div id="tos" class="fm"></div><div id="act" class="fm"></div></div><div id="top" class="hide"><button id="qx" type="button">✕</button><b id="tt"></b><span id="cnt"></span></div><h1 id="tl"></h1><div id="goal"></div><canvas id="pc"></canvas><div id="fx"></div><div id="q" class="hide"><div id="card"><div class="in"><small></small><p></p></div></div><div id="ops"></div></div><div id="end"><h1></h1><svg id="con" viewBox="0 0 342 140"><path/></svg><div id="wst"></div><p></p><button type="button" class="btn"></button><button type="button" class="txt"></button></div><div id="note"><div id="pg"><div class="in"><header><b></b><button type="button" class="txt"></button></header><div id="nl"></div><button type="button" class="btn"></button></div></div></div><div id="slip"><div class="in"><p></p><button type="button" class="btn"></button></div></div><div id="ask2" class="hide"><div class="in"><b></b><p></p><button type="button" class="btn"></button><button type="button" class="txt"></button></div></div><div id="s3"><div id="bed"><i></i><i></i></div><div id="sw"></div></div></div>`;
  const esc = (t) => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  /* 챕터마다 오늘의 목표 한 문장 (^ 제목, * 밑줄 치는 핵심) */
  const GOALS = {"LH": [["자음과 모음을^/합쳐*/글자를*/만들고/읽어요*", "Une/consonantes y vocales^/para formar*/y leer*/sílabas*"], ["쌍자음·복합 모음의^/비슷한/소리를*/구별해서*/읽어요*", "Dobles y compuestas:^/distingue*/sonidos*/parecidos/al leer*"], ["받침과 발음^/규칙을*/알고/자연스럽게*/읽어요*", "Batchim y pronunciación:^/aprende/las reglas*/y lee*/con naturalidad*"], ["거리의/간판과*/메뉴판으로*/실전 읽기를^/해요", "Lectura real:^/lee/letreros*/y menús*/coreanos"]], "SS": [["이름,*/나이,*/나라,*/직업을*/말하며/나를 소개해요^", "Di tu nombre,*/tu edad,*/tu país*/y tu/profesión:*/preséntate^"], ["물건과 장소의^/이름을*/묻고*/어디에*/있는지/말해요*", "Cosas y lugares:^/pregunta*/qué*/son/y dónde*/están"], ["날짜와 시간을^/묻고*/나의/하루를*/차례대로*/말해요", "Fechas y horas:^/pregunta/cuándo*/y cuenta/tu día*/en orden*"], ["계절마다*/달라지는/날씨와 옷을^/색깔까지*/넣어/말해요", "Clima y ropa:^/di/qué tiempo*/hace/y qué/llevas*"], ["기분과 몸이^/어떤지*/서로/묻고*/이유도*/말해요", "Emociones y salud:^/di/cómo*/te sientes*/y explica/por qué*"], ["카페와 가게에서^/메뉴를*/주문하고*/값을*/묻고/계산해요*", "Cafés y tiendas:^/pide*/del menú,*/pregunta/el precio*/y paga*"], ["어제와 내일,^/그리고/지금*/하는/일을*/말해요", "Ayer y mañana:^/cuenta/qué hiciste,*/qué haces*/y qué/harás*"], ["나의/꿈과 여행^/계획을*/친구에게*/한국어로*/말해요", "Sueños y viaje:^/di/qué quieres*/hacer/y adónde*/ir"]], "GE": [["명사와 조사를^/알맞게*/이어*/분명한/문장을*/만들어요", "Sustantivos y partículas:^/únelos*/bien/para/formar/oraciones*"], ["동사와 형용사의^/모양을*/바꿔*/두/문장을*/이어요*", "Verbos y adjetivos:^/cambia*/su forma*/y une*/dos/oraciones*"], ["꾸며 주는 말로^/무엇이*/어떤지*/더/자세히*/말해요", "Modificadores:^/di/cuál,*/cuántos,*/cómo*/y cuándo*"], ["문장의 성분을^/알고/한국어/순서대로*/바르게*/써요*", "Componentes de la oración:^/ordénalos*/como/en coreano*/y escribe*/bien"], ["문장 잇기로^/짧은*/말을/길고*/자연스럽게*/만들어요", "Unir oraciones:^/convierte/frases cortas*/en ideas/largas*/y naturales*"], ["높임 표현으로^/어른께*/상황에*/맞게/공손하게*/말해요", "Honoríficos:^/habla/con respeto*/a los mayores*/según/la situación*"], ["시간과 부정^/표현으로/한 일과*/안 한*/일을/말해요", "Tiempo y negación:^/di/qué hiciste*/y qué/no*/hiciste"], ["사동과 피동으로^/시킨*/일과/당한*/일을/말해요", "Causativa y pasiva:^/di quién*/causa*/la acción/y quién/la recibe*"]]};
  /* 자음 문제만 열린 첫날에는 자음 이야기만(12/31 사장님: 모순 없게) */ const onlyCons = () => { try { return !['yoolmi-book-vow', 'yoolmi-book-make', 'yoolmi-hw-LH-w1'].some((k) => localStorage.getItem(k) === '1'); } catch (e) { return false; } };
  const goal = (L, n, ko) => String((L === 'LH' && n === 1 && onlyCons() ? ['자음의^/이름과*/소리를*/알아봐요*', 'Reconoce/las consonantes^/por su nombre*/y sonido*'] : (GOALS[L] || [])[n - 1] || ['', ''])[ko ? 0 : 1]).split('/').filter(Boolean).map((t) => ({ t: t.replace(/[\^*]$/, ''), big: /\^$/.test(t), key: /\*$/.test(t) }));
  const API = window.HLFarm = { on: false, open, goal, back: () => false };
  function open(o) {
    if (API.on) return; API.on = true;
    if (!document.getElementById('hf-css')) { const c = document.createElement('style'); c.id = 'hf-css'; c.textContent = CSS; document.head.appendChild(c); }
    const host = document.createElement('div'); host.id = 'hf'; host.setAttribute('role', 'dialog'); host.setAttribute('aria-modal', 'true'); host.setAttribute('data-nosfx', '');
    const R = o.rect, ZM = parseFloat(getComputedStyle(document.documentElement).zoom || '1') || 1; /* 폰 폭마다 앱이 통째로 커지고 작아져요(zoom) */ Object.assign(host.style, R ? { left: R.left / ZM + 'px', top: R.top / ZM + 'px', width: R.width / ZM + 'px', height: R.height / ZM + 'px' } : { inset: '0' });
    host.innerHTML = HTML; document.body.appendChild(host); let dead = false;
    let ghost = null; if (o.home) { ghost = o.home.cloneNode(true); ghost.classList.add('hfc');{const cz=o.home.closest('.g3cov');if(cz)ghost.style.zoom=getComputedStyle(cz).zoom} ghost.setAttribute('aria-hidden', 'true'); ghost.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id')); const gt = ghost.querySelector('[data-hft]'); if (gt) gt.style.visibility = 'hidden'; host.appendChild(ghost); }
    const T = (a, b) => o.ko ? a : b, li = o.ko ? 0 : 1;
    const $ = (i) => host.querySelector('#' + i), el = (h, p) => { const d = document.createElement('div'); d.innerHTML = h; const e = d.firstElementChild; p.append(e); return e; };
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* 하늘: 새벽 → 밤 */
/* 처음은 모두 밤하늘. 해가 오르며 레벨 색 하늘로 (12/26 12:34 사장님). LV = [새벽, 아침, 낮, 오후] */
const LV={LH:['#454b8e,#d79a6c 52%,#ffdc8c','#ffd98a,#ffeab4 48%,#fff7de','#ffe19a,#fff0c4 50%,#fff9e6','#ffd98c,#ffe9b4 50%,#fff3d2'],SS:['#3d5688,#79b397 50%,#efe9a6','#a3d9b4,#cfebc6 48%,#f8f6d6','#9fdcb8,#ccebc8 50%,#f1f8de','#a9dba6,#d6ecba 50%,#fdf1c6'],GE:['#544a90,#cd89ad 50%,#ffd6c0','#f5b3ca,#fbd3de 48%,#fff0e4','#f7bbd2,#fcdae5 50%,#fff3ee','#f4b0c4,#facfd4 50%,#ffe9d2']};const lev=o.lev;
const SKY=['#2f3566,#4b4a80 50%,#7d6a96',...LV[lev].slice(1),'#f7bd8c,#ffd3a0 45%,#ffe9c4','#e08a72,#f6a981 40%,#ffd09a','#6a5a96,#b57d9f 42%,#f2a98c','#2f3566,#4b4a80 50%,#7d6a96'];
const ORB=[[-60,330],[16,52],[90,30],[172,6],[250,40],[318,150],[352,330],[326,8]];
const LIT=['.76,.86','1,1','1.03,1','1,1','.98,1','.93,1','.78,.9','.74,.85'];
$('skies').innerHTML=SKY.map(s=>`<div class="sky" style="background:linear-gradient(${s} 70%)"></div>`).join('');$('skies').style.inset=0;$('hills').firstChild.style.backgroundImage=`url(media/fm-hill-${lev.toLowerCase()==='lh'?'lh':lev.toLowerCase()==='ge'?'ge':'ss'}.webp?v=1)`;
function sky(n){$('moon').classList.toggle('on',n===0);[...$('skies').children].forEach((e,i)=>e.classList.toggle('on',i<=n));const o=ORB[n],m=n===7;$('orb').style.transform=`translate(${o[0]}px,${o[1]}px)`;$('rays').style.filter=n>4?'sepia(.35) saturate(1.7) hue-rotate(-14deg) brightness(.98)':lev==='LH'?'sepia(.25) saturate(2) hue-rotate(-6deg) brightness(.99)':'none';$('omoon').classList.toggle('on',m);$('hills').classList.toggle('nt',m||n===0);
 $('stars').classList.toggle('on',m||n===0);$('rays').classList.toggle('on',n>0&&n<7);$('clouds').style.opacity=m||n===0?.12:.95;ambient(m||!n?'fire':'pollen');const l=LIT[n].split(',');$('field').style.filter=$('act').style.filter=`brightness(${l[0]}) saturate(${l[1]})`;$('top').style.color=n>5||n===0?'#fff':'#3d2b22'}
let H=844,F=506,LIFT=0;
function fit(){const w=host.clientWidth,h=host.clientHeight,s=Math.min(w/390,Math.max(w>600?0:h/720,Math.min(h/720,1.5)));H=Math.round(h/s);F=H-338;const st=$('st');st.style.height=H+'px';st.style.transform=`scale(${s}) translateX(-50%)`;$('field').style.top=F+'px';st.style.setProperty('--ex',Math.max(0,Math.min(40,(w/s-390)/2))+'px');
$('end').style.top=Math.max(20,(F-350)/2-8)+'px';lay();fitCv()}
/* 소리: 카페 캡슐 뽑기와 같은 것 */
let AC=null,OUT=null;/* 2026-12-27: 앱 셸의 소리 길을 같이 씀 → 효과음 크기 · 끄기가 바로 먹음. 셸이 없을 때만 따로 */const gac=()=>{try{const F=window.__hlFxOut;if(F){const r=F();OUT=r&&r.out;return r&&r.c}if(localStorage.getItem('yoolmi-sfx')==='0')return null;if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume();OUT=AC.destination;return AC}catch(e){return null}};
function tn(c,t0,f0,f1,d,ty,v){const o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t0+d);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t0+.006);g.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(g);g.connect(OUT||c.destination);o.start(t0);o.stop(t0+d+.03)}
function nz(c,t0,d,fr,q,v){const n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),x=b.getChannelData(0);for(let k=0;k<n;k++)x[k]=(Math.random()*2-1)*Math.pow(1-k/n,2);const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=fr;f.Q.value=q;const g=c.createGain();g.gain.value=v;s.connect(f);f.connect(g);g.connect(OUT||c.destination);s.start(t0)}
function sfx(k){if(fast)return;const c=gac();if(!c)return;const t=c.currentTime+.01,v=.7;try{
 if(k==='bell'){tn(c,t,1568,1568,.5,'sine',.2*v);tn(c,t+.13,2093,2093,.7,'sine',.17*v)}
 else if(k==='drop'){tn(c,t,190,70,.16,'sine',.5*v);nz(c,t,.06,900,2,.25*v);tn(c,t+.12,240,120,.08,'sine',.18*v)}
 else if(k==='rip'){nz(c,t,.16,2600,1.2,.45*v);nz(c,t+.05,.12,4200,1.5,.25*v)}
 else if(k==='tik'){tn(c,t,2200,1500,.045,'triangle',.4*v);nz(c,t,.03,3500,5,.4*v)}
 else if(k==='ppok'){tn(c,t,1100,260,.11,'sine',.7*v);nz(c,t,.05,1800,1.5,.4*v);tn(c,t+.03,520,180,.09,'triangle',.2*v)}
 else if(k==='good')[660,880].forEach((f,n)=>tn(c,t+.08+n*.09,f,f,.25,'sine',.34*v));
 else if(k==='open')[523,659,784,1047,1319].forEach((f,n)=>tn(c,t+.08+n*.08,f,f,.4,'triangle',.28*v))}catch(e){}}
/* 멈춤· */
/* 인트로 빠르기: 1보다 크면 천천히 */
const SLOW=1.15;let SP=1;const later=(f,ms)=>setTimeout(f,ms*SP);
let run=0,fast=false,wake=null;const live=new Set();
const wait=ms=>{const r=run;return new Promise((ok,no)=>{const f=()=>{clearTimeout(t);wake=null;r===run?ok():no('stop')};const t=setTimeout(f,fast?0:ms*SP);wake=f})};
const an=(e,k,ms,o={})=>{const a=e.animate(k,{duration:fast||RM?1:ms*SP,easing:'cubic-bezier(.35,0,.25,1)',fill:'forwards',...o,delay:fast||RM?0:(o.delay||0)*SP});live.add(a);const d=()=>live.delete(a);a.finished.then(d,d);return a};
/* 통통 튀는 움직임: f(p) p는 0→1을 살짝 넘었다가 자리 잡음 */
const spr=(f,{z=6,w=10,n=26}={})=>Array.from({length:n+1},(_,i)=>{const t=i/n;return f(i===n?1:1-Math.exp(-z*t)*Math.cos(w*t))});
const lin={easing:'linear'};
/* 알갱이: 흙 · 잎 · 물 · 빛 */
const cv=$('pc'),cx2=cv.getContext('2d');let PT=[],AMB=[],amb='',ck=1;
function fitCv(){ck=Math.min(2,devicePixelRatio*innerScale());cv.width=390*ck;cv.height=H*ck}
const rnd=(a,b)=>a+Math.random()*(b-a);
function puff(k,x,y,n){if(RM)return;for(let i=0;i<n;i++){const a=k==='soil'?rnd(-2.7,-.45):k==='ring'?0:k==='water'?rnd(-2.4,-.7):rnd(0,6.283),v=k==='soil'?rnd(50,170):k==='leaf'?rnd(40,120):k==='water'?rnd(30,80):k==='dust'?rnd(12,46):rnd(40,125);
 PT.push({k,x:x+rnd(-6,6)*(k==='ring'?0:1),y,vx:Math.cos(a)*v,vy:k==='dust'?-rnd(4,26):Math.sin(a)*v,r:k==='soil'?rnd(1.8,4.6):k==='dust'?rnd(4,8):k==='leaf'?rnd(3,5):k==='water'?rnd(1.5,2.8):rnd(1.4,3.2),t:0,l:k==='ring'?.55:k==='dust'?rnd(.5,.9):rnd(.5,.95),a:rnd(0,6),w:rnd(-6,6),c:k==='soil'?['#8d5f3c','#A87750','#C08A5E'][i%3]:k==='leaf'?['#8CCB7E','#6FB35F'][i%2]:k==='water'?'#7cc0ea':'#FFD873'})}}
function ambient(k){amb=k;AMB=RM||!k?[]:Array.from({length:k==='fire'?12:16},()=>({x:rnd(0,390),y:rnd(40,F),p:rnd(0,6.3),s:rnd(.4,1)}))}
let lt=0;function draw(now){const dt=Math.min(.04,(now-lt)/1000||0);lt=now;if(dead)return;requestAnimationFrame(draw);if(!PT.length&&!AMB.length&&!cv.d)return;cv.d=PT.length||AMB.length;const c=cx2;c.setTransform(ck,0,0,ck,0,0);c.clearRect(0,0,390,H);
 for(const q of AMB){q.p+=dt*q.s;const x=q.x+Math.sin(q.p)*22,y=(q.y-=dt*(amb==='fire'?3:7)*q.s)+Math.cos(q.p*.7)*8;if(q.y<20)q.y=F;c.globalAlpha=amb==='fire'?.25+.55*(.5+.5*Math.sin(q.p*1.6)):.55;c.fillStyle=amb==='fire'?'#FFE88A':'#FFFBEA';c.beginPath();c.arc(x,y,amb==='fire'?2.6:1.2+q.s*1.4,0,7);c.fill()}
 PT=PT.filter(q=>(q.t+=dt)<q.l);for(const q of PT){const u=q.t/q.l;q.vy+=(q.k==='soil'||q.k==='water'?430:q.k==='leaf'?120:0)*dt;if(q.k!=='soil'&&q.k!=='water'){q.vx*=.96;q.vy*=.97}q.x+=q.vx*dt;q.y+=q.vy*dt;c.globalAlpha=(1-u)*(q.k==='dust'?.3:1);
  if(q.k==='ring'){c.strokeStyle='#FFE9A8';c.lineWidth=5*(1-u);c.beginPath();c.arc(q.x,q.y,14+34*(1-(1-u)*(1-u)),0,7);c.stroke();continue}
  c.fillStyle=q.k==='dust'?'#E4C29A':q.c;c.beginPath();if(q.k==='leaf'){c.save();c.translate(q.x,q.y);c.rotate(q.a+q.w*q.t);c.ellipse(0,0,q.r,q.r*.5,0,0,7);c.restore()}else c.arc(q.x,q.y,q.k==='dust'?q.r*(1+u*.8):q.r*(q.k==='spark'?1-u:1),0,7);c.fill()}c.globalAlpha=1}
const UPY=48,UP=(d=0)=>`translateY(${-UPY-d}px)`;let P=[],got=0,miss=[];
function plants(){$('pls').innerHTML='';P=K.map((k,i)=>{const n=K.length,x=195-30+(i-(n-1)/2)*Math.min(74,60.8*(n>5?1:1.08));const e=el(`<div class="pl" style="left:${x}px;top:-30px"><div class="clip"><img class="car" src="media/hf-carrot.webp" alt=""></div><img class="mo" src="media/hf-mound.webp" alt=""><img class="ho" src="media/qf-hole.webp?v=1" alt=""><img class="sp" src="media/bd-sprout.webp" alt=""></div>`,$('pls'));return{e,x,c:e.querySelector('.car'),m:e.querySelector('.mo'),h:e.querySelector('.ho'),s:e.querySelector('.sp')}})}
const op=(e,a,z,ms=300,o)=>an(e,[{opacity:a},{opacity:z}],ms,o);
function basket(n){$('bas').src=$('basf').src='media/qf-basket-'+(n<1?0:n<5?1:2)+'.webp'}
/* 12/26 새 동작 그림. 숫자 = 칸, 뒤 숫자 = 머무는 시간(ms). 마지막에 -1이면 처음부터 되풀이 */
const FMN={hop:6,talk:5,water:5,pull:6,joy:4,ok:4,idle:4,rest:4,star:3};
const FMS={idle:[[0,2600],[1,140],[0,2100],[2,260],[0,1700],[3,1500],[-1]],talk:[[1,170],[2,190],[3,170],[1,150],[0,260],[2,170],[1,160],[4,130],[-1]],say:[[0,1400],[4,140],[0,1500],[-1]],hop:[[1,70],[2,90],[3,130],[2,60],[4,80]],pull:[[0,150],[1,260],[0,130],[1,190],[2,300],[3,140],[4,160],[5,430]],toss:[[2,300],[1,130],[0,240]],yay:[[1,120],[2,280],[3,260],[0,200]],think:[[0,900],[1,1400],[0,1500],[1,1800],[-1]],pat:[[2,460],[3,820]],step:[[1,90],[3,210],[4,80]],joy:[[0,110],[1,130],[2,260],[3,230],[1,110],[2,240],[3,700]],ok:[[0,650],[1,900],[2,1300],[3,2200]],rest:[[0,900],[1,1200],[2,1500],[3,1800],[2,1600],[-1]],star:[[0,1100],[1,1900],[2,2600]],water:[[0,120],[1,130],[2,130],[3,0]]};
const FMP={toss:'joy',yay:'joy',think:'ok',pat:'ok',step:'hop'},FMA={tos:['hop','talk'],far:['idle','hop','pull','joy','ok','rest','star'],act:['water']};
for(const e in FMA)$(e).innerHTML=FMA[e].map(n=>`<i data-n="${n}" style="background-image:url(media/fm-${n}.webp?v=1);background-size:${FMN[n]*100}% 100%"></i>`).join('');
function fm(e,q,then,hold){e=$(e);clearTimeout(e.__t);const S=FMS[q],n=FMN[q]?q:FMP[q]||'talk',w=e.querySelector(`[data-n="${n}"]`);let i=0;const put=k=>{w.style.backgroundPositionX=k/(FMN[n]-1)*100+'%'};
 put(S[RM||fast?S.length-(S[S.length-1][0]<0?S.length:1):0][0]);e.querySelectorAll('i').forEach(x=>x.classList.toggle('on',x===w));if(hold)return;
 const st=()=>{if(dead)return;if(i>=S.length)return then&&then();if(S[i][0]<0)i=0;put(S[i][0]);const d=S[i++][1];if(d)e.__t=setTimeout(st,d*SP)};if(RM||fast){if(then)e.__t=setTimeout(then,900)}else st()}
const idle=()=>fm('far','idle');
function farmer(n){n==='rest'?goTo(HOME).then(()=>fm('far','rest'),()=>{}):idle()}
/* 토순이 자리(밭 좌표): 그림 속 흙더미가 그 당근 자리에 딱 오게. 오른쪽 당근은 왼쪽에 서서(뒤집어) 뽑음 */
const HOME={x:4,y:143,f:1},spot=i=>{const c=P[i].x+30,f=c<100?1:-1;return{x:c-(f>0?.3:.7)*176,y:-33,f}};let AT={...HOME};
const tf=(x,y,f)=>`translate(${x}px,${y}px) scaleX(${f})`;
const shd=(x,y,k)=>({transform:`translate(${x+88-37}px,${y+172}px) scale(${1-.35*k})`,opacity:.2*(1-.5*k)});
/* 깡충깡충: 웅크림(제자리) → 뜀 → 착지(제자리). 뜰 때만 앞으로 가요 */
let MV=Promise.resolve();const goTo=t=>MV=MV.catch(()=>{}).then(()=>go1(t));
async function go1(t){const a=AT,d=Math.hypot(t.x-a.x,(t.y-a.y)*.7);if(d<6){AT=t;idle();an($('far'),[{transform:tf(t.x,t.y,t.f)},{transform:tf(t.x,t.y,t.f)}],1);return}
 const n=Math.max(1,Math.min(3,Math.round(d/92))),f=t.x>a.x+4?-1:1,h=Math.min(30,14+d/n*.18),k=[],q=[];AT=t;
 for(let i=0;i<n;i++)for(let j=0;j<=12;j++){const u=j/12,v=Math.max(0,Math.min(1,(u-.2)/.6)),e=(i+v)/n,x=a.x+(t.x-a.x)*e,y=a.y+(t.y-a.y)*e,z=Math.sin(Math.PI*v),o=(i+u)/n;k.push({transform:tf(x,y-h*z,f),offset:o});q.push({...shd(x,y,z),offset:o})}
 const D=380*n;fm('far','step',0);for(let i=0;i<n;i++){if(i)later(()=>fm('far','step'),380*i);later(()=>puff('dust',a.x+(t.x-a.x)*(i+1)/n+88,F+a.y+(t.y-a.y)*(i+1)/n+176,3),380*i+300)}
 an($('shd'),q,D,lin);await an($('far'),k,D,lin).finished;an($('far'),[{transform:tf(t.x,t.y,t.f)},{transform:tf(t.x,t.y,t.f)}],1);idle()}
const toSt=e=>{const sc=innerScale(),s=$('st').getBoundingClientRect(),b=e.getBoundingClientRect();return[(b.left+b.width/2-s.left)/sc,(b.top+b.height/2-s.top)/sc]};
async function intro(short){const g=$('goal'),fx=$('fx'),T=$('tl'),A=$('tos');
 later(()=>{an($('dawn'),[{opacity:0},{opacity:1}],1300,{easing:'ease-in-out'});$('orb').style.transform='translate(-20px,250px)'},250);later(()=>sky(1),800);later(()=>an($('dawn'),[{opacity:1},{opacity:0}],1300,{easing:'ease-in-out'}),1560);later(()=>{$('stars').classList.remove('on');$('moon').classList.remove('on')},500);
 /* 첫 화면의 밭 자리에서 제자리로 */if(LIFT){an($('field'),[{transform:`translateY(${LIFT}px)`},{transform:`translateY(${LIFT}px)`,offset:.35},{transform:'none'}],1500)}
 await wait(o.tidy||900);
 const G=o.goal,ti=G.findIndex(w=>w.big);g.innerHTML=G.map((w,i)=>(w.big&&i?'<br>':'')+`<span class="w${w.big?' big':''}">${w.key?`<span class="k" style="position:relative">${esc(w.t)}<svg viewBox="0 0 100 9" preserveAspectRatio="none"><path pathLength="100" vector-effect="non-scaling-stroke" d="M2 5.5C28 2 66 2.5 98 5"/></svg></span>`:esc(w.t)}${w.p||''}</span>`+(w.big&&i<G.length-1?'<br>':'')).join('');
 const W=[...g.querySelectorAll('.w')],last=W[ti];let bf=43,gf=G.length>1&&G.map(w=>w.t).join('').length>26?26:30;g.style.fontSize=gf+'px';last.style.fontSize=bf+'px';while(last.offsetWidth>350&&bf>24){bf-=2;last.style.fontSize=bf+'px'}while(g.offsetHeight>230&&gf>19){gf-=1;g.style.fontSize=gf+'px'}
 g.style.top=Math.max(64,F-60-g.offsetHeight)+'px';op(g,1,1,1);
 /* 제목이 문장 자리로, 토순이는 깡충깡충 들어온다 */
 fm('tos','hop');later(()=>fm('tos','hop',()=>fm('tos','say')),390);
 const tx=208,ty=F+318-272,hop=(x0,x1,u)=>({transform:`translate(${x0+(x1-x0)*u}px,${ty-46*Math.sin(Math.PI*u)}px) rotate(${-3*Math.sin(Math.PI*u)}deg)`,opacity:1});
 const HX=[400,304,tx],hk=[];for(let i=0;i<2;i++)for(let j=0;j<=10;j++)hk.push(hop(HX[i],HX[i+1],j/10));
 an(A,hk,760,lin);later(()=>{puff('dust',304+70,F+314,5);sfx('tik')},380);later(()=>{puff('dust',tx+70,F+314,6);puff('soil',tx+70,F+314,5);sfx('tik')},760);
 {const[bx,by]=toSt(last),[ax,ay]=toSt(T),k=bf/parseFloat(T.style.fontSize)-1;if(T.dataset.two){op(T,1,0,360);op(last,0,1,420,{delay:160});await wait(660)}else an(T,spr(p=>({transform:`translate(${(bx-ax)*p}px,${(by-ay)*p}px) scale(${1+k*p})`,webkitTextStrokeWidth:7*(1-Math.min(1,p))+'px'}),{z:6,w:0}),640,lin);if(!T.dataset.two)await wait(660);last.style.opacity=1;T.style.display='none'}
 const mx=tx+44,my=ty+138;fm('tos','talk');
 for(const w of W){if(w===last)continue;const[x,y]=toSt(w),dx=mx-x,dy=my-y;an(A,[{transform:`translate(${tx}px,${ty}px)`},{transform:`translate(${tx}px,${ty-7}px)`},{transform:`translate(${tx}px,${ty}px)`}],230);
  an(w,spr(p=>({opacity:Math.min(1,p*4),transform:`translate(${dx*.16*(1-p)}px,${(dy*.16+10)*(1-p)}px) scale(${.92+.08*p})`}),{z:5.5,w:0}),420,lin);later(()=>sfx('tik'),190);await wait(short?60:250)}
 fm('tos','say');await wait(short?160:430);
 const U=[...g.querySelectorAll('path')],Kk=[...g.querySelectorAll('.k')];U.forEach((u,i)=>{an(u,[{strokeDashoffset:100},{strokeDashoffset:0}],340,{delay:i*150});an(Kk[i],[{color:'#3a271d'},{color:'#CF5316'}],300,{delay:i*150+60})});
 await wait(short?900:1950);
 const XY=W.map(toSt);for(let q=0;q<60;q++)XY.forEach((a,i)=>XY.forEach((b,j)=>{if(j<=i)return;const m=G[i].key&&G[j].key?80:G[i].key||G[j].key?66:54,dx=b[0]-a[0]||1,dy=(b[1]-a[1])*.8||.5,d=Math.hypot(dx,dy);if(d<m){const u=(m-d)/2/d;a[0]-=dx*u;b[0]+=dx*u;a[1]-=dy*u;b[1]+=dy*u}[a,b].forEach(c=>{c[0]=Math.max(44,Math.min(346,c[0]));c[1]=Math.max(96,Math.min(F-52,c[1]))})}));
 const Z=W.map((w,i)=>{const[x,y]=XY[i];const z=el(`<div class="bs" style="left:${x}px;top:${y}px"><span style="font-size:${G[i].t.length>5?17:G[i].t.length>3?21:27}px">${G[i].key?esc(G[i].t.replace(/[을를,:]$/,'')):''}</span></div>`,fx),d=i*85,sc=G[i].key?.6:.42;
  an(w,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(.7)'}],240,{delay:d,easing:'ease-in'});later(()=>sfx('tik'),d+190);
  an(z,[{opacity:0,transform:`scale(${sc*.75})`},{opacity:1,transform:`scale(${sc})`}],320,{easing:'cubic-bezier(.2,.7,.3,1)',delay:d+120});return[z,x,y,sc]});
 await wait(short?900:1150);
 /* 씨앗 수와 문제 수를 맞춤 */while(Z.length>K.length){const z=Z.pop();op(z[0],1,0,200)}while(Z.length<K.length){const s0=Z[Z.length-1],z=el('<div class="bs" style="left:'+(s0[1]+20)+'px;top:'+(s0[2]+16)+'px"><span></span></div>',fx);an(z,[{opacity:0},{opacity:1,transform:'scale(.42)'}],200);Z.push([z,s0[1]+20,s0[2]+16,.42])}
 await(short||K.length<5?sow2:sow)(Z);fx.innerHTML='';g.innerHTML='';
 await grow(K.map((_,i)=>i));
 AT={x:-190,y:HOME.y,f:1};an($('far'),[{opacity:1},{opacity:1}],1);[$('bas'),$('basf')].forEach(e=>an(e,[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],420,{easing:'cubic-bezier(.2,.7,.3,1)'}))}
const innerScale=()=>$('st').getBoundingClientRect().width/390;
/* 위에서 내려다본 밭: 카메라가 올라가는 동안 씨앗이 떠 있다가 후두둑 떨어진다 */
/* 두 번째 판부터: 카메라 이동 없이 씨앗이 바로 밭으로 */
async function sow2(Z){op($('tos'),1,0,260);Z.forEach(([z,zx,zy,sc],i)=>{const x=P[i].x+30,d=i*90;an(z,Array.from({length:17},(_,j)=>{const t=j/16;return{transform:`translate(${(x-zx)*t}px,${(F+128-zy)*t*t-46*Math.sin(t*3.14)}px) scale(${sc*(1-.35*t)}) rotate(${-30*t}deg)`,opacity:t>.95?0:1}}),640,{...lin,delay:d});later(()=>{sfx('drop');puff('soil',x,F+136,6);puff('dust',x,F+140,3);op(P[i].m,0,1,120)},d+610)});await wait(1300)}
async function sow(Z){const s=$('s3'),bd=$('bed'),sw=$('sw'),X=[108,282],top=H*.24,gap=Math.min(210,H*.26),pos=i=>[X[i%2],top+(i/2|0)*gap],side=`rotateX(24deg) scaleY(${(262/H).toFixed(3)})`;
 sw.innerHTML=K.map((k,i)=>{const[x,y]=pos(i),p=`left:${x}px;top:${y}px`;return`<img class="hl" src="media/qf-hole.webp?v=1" alt="" style="${p}"><i class="cv" style="${p}"></i>`}).join('');const cv=[...sw.querySelectorAll('.cv')],hl=[...sw.querySelectorAll('.hl')];
 op($('tos'),1,0,220);op(s,0,1,160);an(bd,[{transform:side},{transform:'none'}],820,{easing:'cubic-bezier(.3,0,.15,1)'});an(sw,[{opacity:0,transform:'translateY(40px)'},{opacity:0,offset:.5,transform:'translateY(26px)'},{opacity:1,transform:'none'}],860);
 /* 왼쪽 말은 왼쪽 줄, 오른쪽 말은 오른쪽 줄로 */
 const o=Z.map((_,i)=>i).sort((a,b)=>Z[a][1]-Z[b][1]),hole=[];o.slice(0,3).sort((a,b)=>Z[a][2]-Z[b][2]).forEach((z,j)=>hole[z]=j*2);o.slice(3).sort((a,b)=>Z[a][2]-Z[b][2]).forEach((z,j)=>hole[z]=j*2+1);
 let last=0;Z.forEach(([z,zx,zy,sc],i)=>{const h=hole[i],[x,y]=pos(h),dx=x-zx,dy=y-zy,d=620+(h>>1)*150+(h%2)*80,sg=i%2?1:-1;last=Math.max(last,d);
  an(z,[{transform:`scale(${sc})`,opacity:1},{transform:`translate(${dx*.12}px,-30px) scale(${sc*1.25}) rotate(${sg*7}deg)`,opacity:1}],d,{easing:'cubic-bezier(.2,.6,.4,1)'});
  an(z,[{transform:`translate(${dx*.12}px,-30px) scale(${sc*1.25}) rotate(${sg*7}deg)`,opacity:1,easing:'cubic-bezier(.55,0,.95,.7)'},{transform:`translate(${dx}px,${dy-4}px) scale(${sc*.55}) rotate(${sg*-20}deg)`,opacity:1,offset:.68,easing:'ease-out'},{transform:`translate(${dx}px,${dy-24}px) scale(${sc*.62}) rotate(${sg*-34}deg)`,opacity:1,offset:.84,easing:'ease-in'},{transform:`translate(${dx}px,${dy-4}px) scale(${sc*.5}) rotate(${sg*-40}deg)`,opacity:1}],620,{delay:d});
  later(()=>{sfx('drop');puff('soil',x,y-4,9);puff('dust',x,y+4,5)},d+415);an(hl[h],[{transform:'none'},{transform:'translateY(4px)'},{transform:'none'}],200,{delay:d+415});
  an(z,[{opacity:1},{opacity:0}],110,{delay:d+640});an(cv[h],spr(p=>({opacity:Math.min(1,p*4),transform:`scale(${.4+.6*p})`})),420,{...lin,delay:d+620})});
 await wait(last+1000);for(const p of P)an(p.m,[{opacity:0},{opacity:1}],1);
 op(sw,1,0,260);an(bd,[{transform:'none'},{transform:side}],720,{easing:'cubic-bezier(.5,0,.6,1)'});an(s,[{opacity:1},{opacity:1,offset:.84},{opacity:0}],860);await wait(780);sw.innerHTML=''}
/* 물 주고 자라기: 포기마다 한 걸음 → 멈춰서 붓기 → 새싹 → 당근 잎 */
async function grow(L){
 const all=L.length>3&&!brief,o=[...L].reverse(),mv=brief?170:210,pr=brief?220:290,st=mv+pr,A=$('act'),cam=$('cam'),wy=F-37,at=i=>P[i].x+30-25,W=[],Q=[];
 const T=o.length*st+520,x0=at(o[0])+70;let px=x0;W.push({t:0,x:x0,y:0,o:0});W.push({t:60,x:x0,y:0,o:1});
 o.forEach((i,j)=>{const x=at(i),b=60+j*st;for(let k=1;k<=6;k++){const u=k/6;W.push({t:b+mv*u,x:px+(x-px)*u,y:-6*Math.sin(Math.PI*u),o:1})}W.push({t:b+st,x,y:0,o:1});px=x;Q.push([1,mv/2],[0,mv/2],[2,70],[3,pr-70])});
 const e0=60+o.length*st;for(let k=1;k<=4;k++)W.push({t:e0+k*105,x:px-22*k,y:-6*Math.abs(Math.sin(Math.PI*k/2)),o:1-k/4});W.push({t:T,x:px-88,y:0,o:0});Q.push([1,120],[0,0]);
 FMS.water=[[0,60],...Q];fm('act','water');an(A,W.map(w=>({transform:`translate(${w.x}px,${wy+w.y}px)`,opacity:w.o,offset:Math.min(1,w.t/T)})),T,lin);
 if(all)an(cam,[{transform:'none'},{transform:'scale(1.1) translate(-15px,14px)',offset:.2},{transform:'scale(1.1) translate(14px,14px)',offset:.72},{transform:'none'}],T+700,{easing:'ease-in-out'});
 o.forEach((i,j)=>{const p=P[i],x=p.x+30,b=60+j*st+mv+70;
  if(!fast&&!RM)for(let k=0;k<5;k++)later(()=>{PT.push({k:'water',x:x+rnd(-5,5),y:wy+141,vx:-10,vy:20,r:rnd(1.6,2.6),t:0,l:.3,a:0,w:0,c:'#7cc0ea'})},b+k*(pr-90)/5);
  const d=b+pr*.6;an(p.s,[{opacity:0,transform:'scale(.3)'},{opacity:1,offset:.3},{opacity:1,transform:'scale(.95)'}],380,{delay:d,easing:'cubic-bezier(.2,.7,.3,1)'});
  const e=d+(brief?520:760);an(p.s,[{opacity:1},{opacity:0}],180,{delay:e});an(p.m,[{opacity:1},{opacity:1}],10,{delay:e});later(()=>puff('soil',x,F+138,4),e+60);
  an(p.c,[{transform:'none'},{transform:UP(0)}],560,{easing:'cubic-bezier(.2,.7,.3,1)',delay:e})});
 await wait(Math.max(T,60+o.length*st+(brief?900:1300)));an(A,[{opacity:0},{opacity:0}],1)}
/* 4 뽑기 */
let GOT=[],ANS={},OKS={};let bob=null,next=null;
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const SPK='<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.500L12 5.500v13L7.500 14.500H4z" fill="currentColor"/><path d="M15 9a4.500 4.500 0 0 1 0 6M17.500 6.500a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'.replace(/(\d)\.500/g,'$1.5');
/* 문제 하나를 화면에 맞는 모양으로 */
const K=o.qs.map(d=>{const tr=li?window.HLOpt(d):t=>t,a=d.o?tr(String(d.o[0])):o.ans(d),q=li&&d.p==='자음 · 모음'?'consonantes · vocales':d.t||d.p||d.w||d.ln||(d.f==='order'?d.es:'')||'';return{d,f:o.typed&&o.typed[d.i]?'type':d.f,a:d.ask?d.ask[li]:'',q,h:d.h||'',o:(d.o||[]).map(t=>tr(String(t))),ans:a,x:d.x?d.x[li]||d.x[0]:'',n:o.label(d),m:a.length<=8&&d.f!=='match'?a.replace(/[.]$/,''):(d.say&&d.say.length<=8?d.say:String(o.label(d)).replace(/\s*\([^)]*\)/g,'')||o.label(d))}});
const clock=t=>{const[,h,m]=t.split(':'),A=(+h%12)*30+m/2,B=m*6;return`<svg class="pics" width="92" height="92" viewBox="0 0 92 92"><circle cx="46" cy="46" r="42" fill="#fff" stroke="#8a7566" stroke-width="3"/>${[...Array(12)].map((_,i)=>`<path d="M46 9v${i%3?4:8}" stroke="#8a7566" stroke-width="2.5" stroke-linecap="round" transform="rotate(${i*30} 46 46)"/>`).join('')}<path d="M46 46V25" stroke="#3d2b22" stroke-width="5" stroke-linecap="round" transform="rotate(${A} 46 46)"/><path d="M46 46V14" stroke="#E07B2A" stroke-width="3.500" stroke-linecap="round" transform="rotate(${B} 46 46)"/><circle cx="46" cy="46" r="3.500" fill="#3d2b22"/></svg>`};
const pos=w=>{const P={'위':[60,16,1],'아래':[60,92,1],'옆':[112,62,1],'안':[60,58,1],'앞':[60,74,1],'뒤':[60,34,0]}[w]||[60,16,1],cat=`<g transform="translate(${P[0]} ${P[1]})"><path d="M-13-4l-2-13 9 6h12l9-6-2 13a14 14 0 1 1-26 0z" fill="#F6C98B" stroke="#67402A" stroke-width="2.400" stroke-linejoin="round"/><circle cx="-5" cy="0" r="1.800" fill="#3d2b22"/><circle cx="5" cy="0" r="1.800" fill="#3d2b22"/><path d="M-2 5q2 2 4 0" fill="none" stroke="#3d2b22" stroke-width="1.800" stroke-linecap="round"/></g>`,box=`<g opacity="${w==='안'?.55:1}"><rect x="34" y="42" width="52" height="38" rx="5" fill="#D9A066" stroke="#67402A" stroke-width="2.400"/><path d="M34 52h52" stroke="#67402A" stroke-width="2" opacity=".5"/></g>`;return`<svg class="pics" width="150" height="108" viewBox="-15 0 150 108">${P[2]&&w!=='안'?box+cat:cat+box}</svg>`};
const fitT=(e,mx,mn,lines)=>{let f=mx;e.style.fontSize=f+'px';const H1=()=>e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1;while(f>mn&&H1()){f-=1;e.style.fontSize=f+'px'}};
let LAYQ=null;function lay(){if(LAYQ)LAYQ()}
/* 카드 + 보기 자리: 하늘 안에 들어가게 높이를 나눔 */
function place(rows,cols,want){const box=$('ops'),c=$('card'),inn=c.firstElementChild,L=[...box.children].filter(e=>!e.dataset.free),ex=[...box.children].filter(e=>e.dataset.free);LAYQ=()=>{c.style.height='auto';const top0=58,av=F-66-top0;let g=9,h=want||52;const ch=Math.max(inn.querySelector('p,.spk,.pics')?84:50,inn.offsetHeight+25),fx=ex.length?59:0;while(h>38&&ch+12+rows*h+(rows-1)*g+fx>av){h-=1;if(h<46)g=7}const tot=ch+12+rows*h+(rows-1)*g+fx;$('q').style.top=Math.max(54,Math.min(100,top0+(av-tot)/2.6))+'px';c.style.height=ch+'px';const w=354,cw=(w-(cols-1)*9)/cols;L.forEach((e,i)=>{const x=i%cols,y=i/cols|0;e.style.top=ch+12+y*(h+g)+'px';e.style.height=h+'px';if(e.classList.contains('sd')){e.style.width=h+'px';e.style.left=w/2+(x-(cols-1)/2)*(h+26)-h/2+'px';e.style.right='auto'}else{e.style.left=x*(cw+9)+'px';e.style.width=cw+'px';e.style.right='auto'}});ex.forEach(e=>e.style.top=ch+12+rows*(h+g)+4+'px');L.forEach(e=>{if(!e.classList.contains('sd')&&e.tagName==='BUTTON')fitT(e,cols>1?24:22,14)})};LAYQ()}
const DONE=()=>$('q').classList.add('hide');
async function ask(i,n,N,re){
 const k=K[i],d=k.d,p=P[i],r=run;$('top').classList.remove('hide');$('cnt').textContent=n+' / '+N;const kl=el(`<div class="lab" style="left:${p.x+30}px;top:${F+150}px">${esc(k.n)}</div>`,$('cam'));{const kw=kl.scrollWidth;if(kw>80){kl.style.width=kw+'px';kl.style.marginLeft=-kw/2+'px';const c=p.x+30;if(c-kw/2<8)kl.style.left=8+kw/2+'px';if(c+kw/2>382)kl.style.left=382-kw/2+'px'}}an(kl,spr(q=>({opacity:Math.min(1,q*3),transform:`translateY(${10*(1-q)}px)`})),480,{...lin,delay:260});
 const cd=$('card').firstElementChild,box=$('ops');box.innerHTML='';box.style.left=box.style.right=0;const hear=k.f==='listen',txt=k.q;
 const main=hear?`<button type="button" class="spk" aria-label="${T('다시 듣기','Escuchar')}">${SPK}</button>`:(d.pic?(d.pic.indexOf('clock')===0?clock(d.pic):pos(d.pic.slice(4))):'')+(txt?`<p>${k.f==='type'&&d.f!=='fill'?esc(txt):esc(txt).replace('＿','<span class="bl">&nbsp;</span>')}</p>`:'');
 cd.innerHTML=`<small>${esc(k.f==='type'&&d.f!=='fill'?T('한국어로 써 봐요','Escríbelo en coreano'):k.f==='type'?T('빈칸을 써 봐요','Escribe lo que falta'):k.a)}</small>${d.sc?`<span class="sit">${esc(d.sc[li])}</span>`:''}${main}${k.h?`<span class="hint">${esc(k.h)}</span>`:''}`;
 {const pp=cd.querySelector('p');if(pp){let f=txt.length<4?46:txt.length>16?24:txt.length>10?27:31;pp.style.fontSize=f+'px'}}
 const btn=(t,c='')=>{const e=el(`<button type="button" class="op ${c}"></button>`,box);if(t!=null)e.textContent=t;return e};
 let ok,me='',sm=cd.querySelector('small');$('q').classList.remove('hide');
 const show=()=>{op($('q'),1,1,1);[$('card'),...box.children].forEach((e,j)=>an(e,[{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],400,{easing:'cubic-bezier(.2,.7,.3,1)',delay:j*65,fill:'both'}));goTo(spot(i)).catch(()=>{});if(!RM)bob=p.c.animate([{transform:UP(0)},{transform:UP(3)},{transform:UP(0)}],{duration:2400,iterations:Infinity,easing:'ease-in-out'})};
 const tap=e=>an(e,[{transform:'none'},{transform:'scale(.965)'},{transform:'none'}],190),chk=()=>{if(r!==run)throw'stop'};
 const sb=cd.querySelector('.spk');if(sb){sb.onclick=()=>{o.say(d.say);tap(sb)};later(()=>{if(r===run)o.say(d.say)},520)}
 if(k.f==='match'){const A=shuf(d.pr.map((x,j)=>j)),B=shuf(d.pr.map((x,j)=>j)),L=[];d.pr.forEach((_,j)=>{const a=btn(d.pr[A[j]][0]),b=btn(d.pr[B[j]][1]);a.k=A[j];b.k=B[j];a.s=0;b.s=1;L.push(a,b)});place(d.pr.length,2,46);show();let sel=null,left=d.pr.length,err=0;
  await new Promise(res=>L.forEach(e=>e.onclick=()=>{if(e.dn)return;sfx('tik');if(!sel||sel.s===e.s){if(sel)sel.classList.remove('sel');sel=e;e.classList.add('sel');return}if(sel.k===e.k){[sel,e].forEach(z=>{z.classList.remove('sel');z.classList.add('g');z.dn=1});sfx('good');sel=null;if(!--left)setTimeout(res,500)}else{err++;const z=[sel,e];z.forEach(y=>{y.classList.remove('sel');y.classList.add('w');an(y,[{transform:'none'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],320)});setTimeout(()=>z.forEach(y=>y.classList.remove('w')),420);sel=null}}));chk();ok=err<=1;me=T(err+'번 엇갈림',err+' errores')}
 else if(k.f==='type'){const inp=el('<input data-free="1" data-hlkb="ko" inputmode="none" type="text" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" lang="ko">',box),go=el(`<button type="button" class="btn" data-free="1">${T('확인','Listo')}</button>`,box);inp.placeholder=T('여기에 써요','Escribe aquí');place(0,1);const L0=LAYQ;LAYQ=()=>{L0();const c=$('card').offsetHeight;$('q').style.top='50px';inp.style.top=c+10+'px';go.style.top=c+76+'px'};LAYQ();show();setTimeout(()=>{try{inp.focus({preventScroll:true})}catch(e){}},620);
  await new Promise(res=>{const f=()=>{if(!inp.value.trim()){try{inp.focus()}catch(e){}return}res()};go.onclick=f;inp.onkeydown=e=>{if(e.key==='Enter')f()}});chk();me=inp.value.trim();try{inp.blur();window.__hlKB&&window.__hlKB.hide()}catch(e){}inp.readOnly=true;ok=o.check(d,me);inp.style.background=ok?'#cdebc6':'#ffdcb8';go.style.visibility='hidden';sfx('tik');if(!ok)await wait(200)}
 else if(k.f==='read'){const L=shuf(k.o).map((t,j)=>{const e=btn(null,'sd');e.innerHTML=SPK;e.t=t;e.setAttribute('aria-label',T('소리 ','Sonido ')+(j+1));return e}),go=el(`<button type="button" class="btn" data-free="1" style="visibility:hidden">${T('이 소리예요','Es este')}</button>`,box);place(1,L.length,72);show();let sel=null;
  await new Promise(res=>{L.forEach(e=>e.onclick=()=>{L.forEach(z=>z.classList.remove('on'));e.classList.add('on');sel=e;o.say(e.t);tap(e);go.style.visibility='visible'});go.onclick=()=>sel&&res()});chk();ok=sel.t===k.ans;me=sel.t;go.style.visibility='hidden';L.forEach(e=>{e.onclick=()=>o.say(e.t);e.classList.remove('on');e.classList.add(e.t===k.ans?'g':e===sel?'w':'d')});if(!ok)later(()=>o.say(k.ans),700)}
 else{const S=k.o.map(String),L=shuf(S).map(t=>btn(t)),two=S.length===4&&S.every(t=>t.length<=7)||S.length===2&&S.every(t=>t.length<=8);place(two?S.length/2:S.length,two?2:1);show();
  const t=await new Promise(res=>L.forEach(e=>e.onclick=()=>res(e)));chk();L.forEach(e=>e.onclick=null);tap(t);sfx('tik');me=t.textContent;ok=me===k.ans;L.forEach(e=>{const y=e.textContent===k.ans;e.classList.add(y?'g':e===t?'w':'d')})}
 bob&&bob.cancel();bob=null;op(kl,1,0,240).finished.then(()=>kl.remove(),()=>{});OKS[i]=ok;try{o.onAns(d,ok,!!re)}catch(e){console.error(e)}
 {const b0=cd.querySelector('.bl');if(b0)b0.textContent=k.ans}if(d.f==='sound'||d.f==='listen'&&ok)later(()=>o.say(d.w||d.say),420);
 if(ok){if(k.x&&!d.sc)sm.textContent=k.x;if(LAYQ)LAYQ();await pull(i);await wait(k.x&&k.x.length>30?1500:900)}
 else{try{window.parent.__hlSfx&&window.parent.__hlSfx('no')}catch(e){}fm('far','think');an(p.c,[{transform:UP(0)},{transform:UP(3)},{transform:UP(0)}],420);await wait(700);
  $('slip').querySelector('p').innerHTML=(k.f==='type'?`<b>${esc(k.ans)}</b><br>`:'')+esc(k.x||T('다시 이어 봐요.','Inténtalo otra vez.'));$('slip').querySelector('.btn').textContent=T('다음','Siguiente');$('slip').classList.add('on');await new Promise(res=>next=res);chk();$('slip').classList.remove('on');
  miss.push(i);ANS[i]=me;an(p.c,[{transform:UP(0)},{transform:'none'}],420,{easing:'cubic-bezier(.5,0,.8,.5)'});await wait(400);an(p.m,[{opacity:0},{opacity:0}],1);fm('far','pat',idle);await wait(1150);an(p.m,[{opacity:1},{opacity:1}],1);an(p.s,[{opacity:1,transform:'scale(.95)'},{opacity:1,transform:'scale(.95)'}],1);await wait(120)}
 an($('q'),[{opacity:1},{opacity:0}],300);await wait(320);LAYQ=null;DONE();return ok}
$('slip').querySelector('button').onclick=()=>next&&next();

/* 뽑기: 잡고 → 당기고 → 놓았다 → 더 세게 → 버티다 → 쏙 → 들어 보이고 → 바구니로 던짐. 당근은 언제나 하나(그림 속 당근 → 날아가는 당근) */
async function pull(i){const p=P[i],S=spot(i),cx=p.x+30,cy=F+136;await goTo(S);
 an(p.c,[{opacity:0},{opacity:0}],1);an(p.m,[{opacity:0},{opacity:0}],1);fm('far','pull');
 later(()=>puff('soil',cx,cy,4),560);await wait(1030);sfx('ppok');puff('soil',cx,cy,14);puff('leaf',cx,cy-44,3);await wait(300);op(p.h,0,1,180);await wait(430);
 /* 던지기: 손에 있던 자리에서 중력 하나로 */
 const x0=S.x+(S.f>0?.234:.766)*176,y0=S.y+.56*184,x1=238,y1=272,T=.72,up=52,dn=y1-y0+up,q=Math.sqrt(up)/(Math.sqrt(up)+Math.sqrt(dn)),g=2*dn/((1-q)*T)**2,v=g*q*T,a0=14*S.f,dr=Math.sign(x1-x0)||1;
 const f=el('<img class="fly" src="media/hf-carrot.webp" alt="">',$('flys'));fm('far','toss',idle);sfx('tik');
 await an(f,Array.from({length:25},(_,j)=>{const u=j/24,t=u*T;return{transform:`translate(${x0+(x1-x0)*u-16}px,${y0-v*t+g*t*t/2-34}px) rotate(${a0*(1-u)+dr*16*Math.sin(Math.PI*u)}deg)`}}),T*1000,lin).finished;
 got++;GOT.push(i);sfx('good');puff('leaf',x1,F+232,4);[$('bas'),$('basf')].forEach(e=>an(e,[{transform:'none',easing:'ease-out'},{transform:'translateY(5px)',offset:.25,easing:'ease-in-out'},{transform:'translateY(-2px)',offset:.6,easing:'ease-in-out'},{transform:'none'}],340,lin));later(()=>{basket(got);f.remove()},90);fm('far','yay',idle);
 {const w=el(`<div class="got">${esc(K[i].m)}</div>`,$('fx'));w.style.top=F+168+'px';an(w,[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none',offset:.2},{opacity:1,transform:'none',offset:.78},{opacity:0,transform:'translateY(-5px)'}],1500,{delay:90,fill:'both'});setTimeout(()=>w.remove(),1700)}}

/* 5 하루 끝: 거둔 말이 별자리가 된다 */
const SP6=[[46,26],[132,64],[226,22],[302,70],[214,116],[96,122]];
const starSvg='<svg width="20" height="20" viewBox="-10 -10 20 20"><path d="M0-9C1.4-2.6 2.6-1.4 9 0 2.6 1.4 1.4 2.6 0 9-1.4 2.6-2.6 1.4-9 0-2.6-1.4-1.4-2.6 0-9z" fill="#FFE59A"/></svg>';
function clearEnd(){$('wst').innerHTML='';$('con').firstChild.getAnimations().forEach(a=>a.cancel());host.querySelectorAll('.lab').forEach(e=>e.remove())}
async function finish(re){const e=$('end'),[h,p]=e.querySelectorAll('h1,p'),bt=e.querySelector('.btn'),lk=e.querySelector('.txt'),n=miss.length,all=[h,p,bt,lk];clearEnd();sky(7);farmer('rest');$('cnt').textContent='';$('top').classList.add('hide');
 let D={};if(!re)try{D=o.onDone({ok:got,n:K.length})||{}}catch(x){console.error(x)}
 const ct=(a)=>!got?T('괜찮아요, 다시 뽑아 봐요','¡Vamos otra vez!'):D.lap?T(`${a}문제를 다시 맞혔어요`,a===1?'¡1 respuesta otra vez!':`¡${a} respuestas otra vez!`):T(`당근 ${a}개를 뽑았어요`,a===1?'¡1 zanahoria!':`¡${a} zanahorias!`),l1=D.mast?T('챕터 수확 완료! 밭을 다 거뒀어요','¡Capítulo cosechado!'):D.many?T('오늘 많이 풀었어요. 푹 쉬어도 좋아요~','Hoy practicaste mucho. ¡Descansa!'):n?T(`새싹 ${n}개는 아직 자라는 중이에요`,n===1?'1 brote sigue creciendo':`${n} brotes siguen creciendo`):D.lap?T('다시 떠올린 말은 더 오래 남아요','Lo que recuerdas otra vez dura más'):T('오늘 배운 말이 모두 별이 됐어요','Todo lo que aprendiste ya es estrella'),l2=D.gain?T(`당근 +${D.gain}`,`+${D.gain} zanahorias`):re&&got?T('다음 판에서 또 맞히면 수확에 들어가요','Acierta otra vez en la próxima ronda y cuenta'):D.lap&&got?T(`챕터 수확 ${D.lap[0]} / ${D.lap[1]}`,`Cosecha del capítulo: ${D.lap[0]} / ${D.lap[1]}`):D.prac&&got?T('이미 맞힌 문제라 당근은 없어요','Ya las sabías: sin zanahorias nuevas'):'';
 bt.textContent=n?T('오답 노트 보기','Ver mis errores'):T('한 판 더','Otra ronda');lk.textContent=T('텃밭으로','Al huerto');bt.onclick=n?openNote:()=>close(true);
 all.forEach(x=>{x.getAnimations().forEach(a=>a.cancel());op(x,0,0,1)});e.classList.add('on');h.textContent=ct(0);p.innerHTML=esc(l1)+(l2?`<br><b>${esc(l2)}</b>`:'');p.style.top=got>4?'208px':'200px';const y0=(got>4?208:200)+p.offsetHeight+12;bt.style.top=y0+'px';lk.style.top=y0+55+'px';await wait(1100);
 an(h,spr(q=>({opacity:Math.min(1,q*4),transform:`translateY(${22*(1-q)}px)`})),560,lin);for(let i=1;i<=got;i++){h.textContent=ct(i);sfx('tik');await wait(110)}
 const top=parseFloat(e.style.top)+54,S=GOT.map((k,i)=>{const[x,y]=SP6[i],w=el(`<div class="ws" style="left:${x}px;top:${54+y-10}px;font-size:${K[k].m.length>9?14:K[k].m.length>6?16:19}px">${starSvg}<span>${esc(K[k].m)}</span></div>`,$('wst'));{const t=w.lastChild;t.style.cssText='position:relative;display:inline-block';const u=t.offsetWidth/2,q=24+x;let m=0;if(q+u>384)m=384-q-u;if(q-u<6)m=6-q+u;t.style.left=m+'px'}return[w,x,y]});
 for(let i=0;i<S.length;i++){const[w,x,y]=S[i],dx=238-24-x,dy=F+196-top-y;
  an(w,Array.from({length:21},(_,j)=>{const t=j/20,q=1-Math.pow(1-t,3);return{opacity:Math.min(1,t*5),transform:`translate(${dx*(1-q)+Math.sin(t*Math.PI)*(i%2?26:-26)}px,${dy*(1-q)}px) scale(${.5+.5*q})`}}),980,lin);later(()=>{sfx('good');puff('spark',24+x,top+y,3)},900);await wait(270)}
 await wait(850);const c=$('con').firstChild;c.setAttribute('pathLength',100);c.setAttribute('d',S.length>1?'M'+S.map(s=>s[1]+' '+s[2]).join('L'):'M0 0');an(c,[{strokeDashoffset:100},{strokeDashoffset:0}],1100,{easing:'ease-in-out'});
 if(!n||D.mast){for(let k=0;k<4;k++)later(()=>puff('leaf',rnd(60,330),rnd(top-20,top+120),7),k*260);}goTo(HOME).then(()=>fm('far','star',()=>fm('far','rest')),()=>{});if(D.gain)later(()=>sfx('open'),300);
 await wait(500);[p,bt,lk].forEach((x,j)=>an(x,spr(q=>({opacity:Math.min(1,q*3),transform:`translateY(${18*(1-q)}px)`})),520,{...lin,delay:j*110}));e.style.pointerEvents='auto'}

/* 오답 노트: 내 답에 줄이 그어지고 맞는 답이 써진다 */
const HB='<svg viewBox="0 0 100 9" preserveAspectRatio="none"><path vector-effect="non-scaling-stroke" d="M2 5C30 2 66 6 98 3"/></svg>';
const WIPE=[{clipPath:'inset(-6px 100% -6px 0)'},{clipPath:'inset(-6px -6px -6px -6px)'}];
function closeNote(now){const n=$('note'),g=$('pg');if(!n.classList.contains('on'))return;if(now){n.classList.remove('on');g.getAnimations().forEach(a=>a.cancel());return}an(g,[{transform:'none'},{transform:'translateY(105%)'}],320,{easing:'cubic-bezier(.5,0,.8,.4)'});setTimeout(()=>closeNote(true),330)}
async function openNote(){const n=$('note'),g=$('pg'),q=x=>[...$('nl').querySelectorAll(x)];
 g.querySelector('header b').textContent=T('오답 노트','Mis errores');g.querySelector('.txt').textContent=T('닫기','Cerrar');g.querySelector('.btn').textContent=T('새싹 다시 뽑기','Repetir los brotes');
 $('nl').innerHTML=miss.map(i=>{const k=K[i],d=k.d,ls=d.say?`"${d.say}"`:'',h=k.f==='match'?'':k.f==='listen'?ls:k.q,ok=k.f==='match'?`<span class="prs" style="clip-path:none">${d.pr.map(p=>esc(p[0])+' = '+esc(p[1])).join('<br>')}</span>`:`<span>${esc(k.q.includes('＿')?k.q.replace('＿',k.ans):k.ans)}${HB}</span>`;return`<section><small>${esc(k.a)}</small>${h?`<h3>${esc(h).replace('＿',' ____ ')}</h3>`:''}${k.f==='match'?'':`<p class="me">${T('내 답','Tú')} <span>${esc(ANS[i])}${HB}</span></p>`}<p class="ok">${ok}</p>${k.x?`<p class="x">${esc(k.x)}</p>`:''}</section>`}).join('');$('nl').scrollTop=0;
 const hide=q('.ok span,.x');hide.forEach(e=>op(e,0,0,1));n.classList.add('on');sfx('rip');an(g,spr(p=>({transform:`translateY(${105*(1-Math.min(1.02,p))}%)`}),{z:7,w:4}),560,lin);
 try{await wait(560);for(const s of q('section')){const m=s.querySelector('.me svg');if(m&&m.parentNode.offsetHeight>36){m.parentNode.style.textDecoration='line-through 2px #c98a72';m.remove()}else if(m){an(m,WIPE,260);sfx('rip');await wait(300)}
  const w=s.querySelector('.ok span'),v=s.querySelector('.ok svg'),x=s.querySelector('.x');an(w,[{opacity:1,clipPath:'inset(-6px 100% -10px -6px)'},{opacity:1,clipPath:'inset(-6px -8px -10px -6px)'}],620,{easing:'linear'});await wait(560);if(v)an(v,WIPE,300);if(x)op(x,0,1,360,{delay:120});await wait(240)}}catch(e){if(e!=='stop')throw e}}

let brief=false;const catchStop=e=>{if(e!=='stop'){console.error(e);close()}};
async function play(short){try{brief=short;SP=short?1:SLOW;await intro(short);SP=1;brief=false;for(let i=0;i<K.length;i++){if(!i)farmer('hi');await ask(i,i+1,K.length);sky(Math.min(6,2+Math.round((i+1)*4/K.length)))}await wait(900);await finish()}catch(e){catchStop(e)}}
async function again(){try{$('end').classList.remove('on');host.querySelectorAll('.lab').forEach(e=>e.remove());$('end').style.pointerEvents='none';const L=miss;miss=[];op($('far'),1,0,220);op($('shd'),.2,0,220);$('orb').style.transform='translate(262px,6px)';await wait(700);await grow(L);AT={x:-190,y:HOME.y,f:1};an($('far'),[{opacity:1},{opacity:1}],1);for(let j=0;j<L.length;j++)await ask(L[j],j+1,L.length,1);await finish(1)}catch(e){catchStop(e)}}
function close(more){if(dead)return;run++;const a=host.animate([{opacity:1},{opacity:0}],{duration:RM?1:320,fill:'forwards'});try{window.__hlKB&&window.__hlKB.hide()}catch(e){}try{o.onClose(!!more)}catch(e){console.error(e)}const f=()=>{if(dead)return;dead=true;removeEventListener('resize',fit);live.forEach(x=>{try{x.cancel()}catch(e){}});host.remove();API.on=false;if(more&&o.onMore)o.onMore()};a.finished.then(f,f)}
const quit=()=>{const q=$('ask2'),[y,n]=q.querySelectorAll('button');q.querySelector('b').textContent=T('그만할까요?','¿Salir?');q.querySelector('p').textContent=T('맞힌 문제는 저장돼 있어요','Tus aciertos ya están guardados');y.textContent=T('계속하기','Seguir');n.textContent=T('그만하기','Salir');q.classList.remove('hide');y.onclick=()=>q.classList.add('hide');n.onclick=()=>close()};
$('qx').onclick=quit;$('qx').setAttribute('aria-label',T('그만하기','Salir'));
/* 기기 뒤로 가기 */API.back=()=>{const q=$('ask2');if(!q.classList.contains('hide')){q.classList.add('hide');return true}if($('note').classList.contains('on')){closeNote();return true}if($('end').classList.contains('on')&&$('end').style.pointerEvents==='auto'){close();return true}if(!$('top').classList.contains('hide'))quit();return true};
$('pg').querySelector('.btn').onclick=()=>{closeNote();setTimeout(again,330)};$('pg').querySelector('.txt').onclick=()=>closeNote();$('end').querySelector('.txt').onclick=()=>close();
for(const n of['media/qf-basket-1.webp','media/qf-basket-2.webp','media/hf-carrot.webp','media/qf-hole.webp?v=1','media/bd-sprout.webp'])new Image().src=n;
addEventListener('resize',fit);fit();$('dawn').style.background=`linear-gradient(${LV[lev][0]} 70%)`;plants();clearEnd();$('far').style.opacity=$('bas').style.opacity=$('basf').style.opacity=0;basket(0);sky(0);$('tt').textContent=o.title;
{const t=$('tl'),r=o.titleRect,s=innerScale(),b=host.getBoundingClientRect();t.textContent=o.title;t.style.fontSize=(o.titleFs||34)*ZM/s+'px';if(r){t.style.left=(r.left-b.left)/s-(b.width/s-390)/2+'px';t.style.top=(r.top-b.top)/s+'px';t.style.width=r.width/s+'px';t.style.textAlign='center';if(r.height/s>parseFloat(t.style.fontSize)*1.8){t.style.whiteSpace='normal';t.dataset.two=1}}else{t.style.left=0;t.style.width='390px';t.style.textAlign='center';t.style.top='226px'}LIFT=o.fieldTop!=null?(o.fieldTop-b.top)/s-F:0;if(LIFT)an($('field'),[{transform:`translateY(${LIFT}px)`},{transform:`translateY(${LIFT}px)`}],1)}
if(ghost){const Q=x=>[...ghost.querySelectorAll(x)],E=[...Q('.hl-x'),...Q('.hl-plq'),...Q('[data-hfc]'),...Q('[data-hfl]'),...Q('.g3nrow>*'),...Q('.g3qlk'),...Q('.g3day'),...Q('.g3crw>*'),...Q('.g3bwr')];E.forEach((e,i)=>an(e,[{opacity:1,transform:'none'},{opacity:1,transform:'scale(1.08)',offset:.35},{opacity:0,transform:'translateY(14px) scale(.6)'}],300,{delay:60+i*44,easing:'ease-in'}));setTimeout(()=>{ghost&&ghost.remove();ghost=null},60+E.length*44+340)}
requestAnimationFrame(draw);requestAnimationFrame(()=>requestAnimationFrame(()=>$('st').classList.remove('nt')));gac();play(!!o.brief);


  }
  window.HLFarmCss = () => { if (!document.getElementById('hf-css')) { const c = document.createElement('style'); c.id = 'hf-css'; c.textContent = CSS; document.head.appendChild(c); } };
  try { window.HLFarmCss(); } catch (e) {}
})();
