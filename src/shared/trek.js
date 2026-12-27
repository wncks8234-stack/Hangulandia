/* 한글란디아 탐험 (맵에서 열림, 2026-12-27 사장님 확정). 조각 하나를 보면 이야기 하나가 열린다.
   HLTrek.open(id, { ko, next, onDone, gift, book, onClose })   id = '1-1' … '4-3' (씨앗)   HLTrek.BK = 비법책 → 이야기 번호
   시나리오: Docs "맵 이야기 시나리오". 이 파일은 무대(그림 · 말풍선 · 손동작)와 씨앗 이야기 12개.
   규칙: 점수 · X · "틀렸어요" 없음. 두 번 안 맞으면 맞는 조각이 흔들려 알려 준다. 한국어 소리는 녹음(hlVo)만, 없으면 발음 표기만. */
(() => {
  'use strict';
  const D = document, W = window;
  const calm = () => { try { return W.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const sfx = (k) => { try { W.parent.__hlSfx(k); } catch (e) {} };
  const vo = (t, end) => { try { return W.hlVo.say(t, end); } catch (e) { return false; } };
  const has = (t) => { try { return !!W.hlVo.f(t); } catch (e) { return false; } };
  const M = (n) => 'media/' + n + '.webp', B = (id) => '_blob/' + id;
  const ART = { tree: B('54c75937338fe4bf72d6187274787421'), apple: B('d5bb8b53e6cd7f10b0caaeb22fb7a836'), fire: B('610146dce43fcabd8ee13461d876f9e3'), grass: B('25806e5dc7c4a5b286ae258c1a3858bb'), meat: B('41151db26fd1c863c924c0aa3ad8d2a9'), mos: B('513f9bb8cbdda37a3e89956dd2db9dd7'), moon: B('d1feafc792a4d765135360d6f840e851'), home: B('93679de151034745c8321ed40a92858b'), scis: B('58e4612ed377ca8a2883abbbd29e490e') };
  const BK = { cons: '1-1', vow: '1-2', make: '1-3', dcons: '2-1', cvow: '2-2', make2: '2-3', bat: '3-1', gyeop: '3-2', brule: '3-3', sim4: '4-1', sign4: '4-2', word4: '4-3', ss1a: 's1-1', ss1b: 's1-2', ss1c: 's1-3' }; /* s = 새싹 */
  const F = "'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif";

  const CSS = `#hl-trek{position:fixed;inset:0;z-index:400;background:#E9D3AE;overflow:hidden;opacity:0;transition:opacity .5s ease;font-family:${F};color:#3F3129;user-select:none;-webkit-user-select:none;touch-action:none}
#hl-trek.on{opacity:1}
#hl-trek .st{position:absolute;top:0;bottom:0;left:50%;width:var(--w);transform:translateX(-50%);overflow:hidden}
#hl-trek .bg,#hl-trek .ng,#hl-trek .fd{position:absolute;inset:0}
#hl-trek .bg>div{position:absolute;inset:0}#hl-trek .bg>div>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 100%}
#hl-trek .bg.fx{transform:scaleX(-1)}
#hl-trek .ng{background:radial-gradient(circle at 24% 72%,rgba(24,24,62,.12) 0,rgba(24,24,62,.86) 46%);opacity:0;transition:opacity 1.6s ease;pointer-events:none;z-index:1}
#hl-trek .fd{background:#2C2233;opacity:0;transition:opacity .55s ease;pointer-events:none;z-index:60}
#hl-trek .ac{position:absolute;transform:translateX(-50%);transition:left .9s ease,bottom .9s ease,opacity .5s ease,filter 1.2s ease,scale .5s ease;pointer-events:none}
#hl-trek .ac>img,#hl-trek .ac>svg{display:block;width:100%;height:auto}#hl-trek .ac>img.ov{position:absolute;left:0;bottom:0;transition:opacity .4s ease}
#hl-trek .ac.sh:after{content:'';position:absolute;left:12%;right:12%;bottom:-3%;height:9%;border-radius:50%;background:rgba(96,56,28,.2);z-index:-1}
#hl-trek .ac.hop>img{animation:tkHop .5s ease-in-out infinite}
@keyframes tkHop{50%{transform:translateY(-5%)}}
#hl-trek .tp{position:absolute;left:0;right:0;top:0;height:calc(58px + env(safe-area-inset-top,0px));padding-top:env(safe-area-inset-top,0px);display:flex;align-items:center;justify-content:center;gap:7px;z-index:50;pointer-events:none}
#hl-trek .tp i{width:9px;height:9px;border-radius:50%;border:2px solid #FFFBF3;box-sizing:border-box}#hl-trek .tp i.on{background:#FFFBF3}#hl-trek .tp i.now{background:#FFC44D;border-color:#FFFBF3;width:13px;height:13px}
#hl-trek .cx{position:absolute;left:12px;top:calc(8px + env(safe-area-inset-top,0px));width:44px;height:44px;border:0;border-radius:50%;background:#FFFBF3;padding:0;display:flex;align-items:center;justify-content:center;z-index:52;cursor:pointer}
#hl-trek .sb{position:absolute;left:50%;top:max(64px,11%);width:88%;max-width:calc(var(--u)*336);transform:translate(-50%,6px);box-sizing:border-box;background:#FFFBF3;border:2px solid #6E4B33;border-radius:calc(var(--u)*22);padding:calc(var(--u)*15) calc(var(--u)*18);text-align:center;font-size:calc(var(--u)*22.5);line-height:1.34;word-break:keep-all;text-wrap:balance;opacity:0;transition:opacity .28s ease,transform .28s ease;z-index:30;pointer-events:none}
#hl-trek .sb.on{opacity:1;transform:translate(-50%,0)}
#hl-trek .sb svg.tl{position:absolute;top:calc(100% - 2px);left:var(--tx);width:calc(var(--u)*26);height:calc(var(--u)*18);margin-left:calc(var(--u)*-13);overflow:visible}
#hl-trek .sb.no svg.tl{display:none}
#hl-trek .sb .kw{display:inline-flex;align-items:center;justify-content:center;gap:8px;margin-top:6px;font-size:calc(var(--u)*30);font-weight:700;line-height:1.15}
#hl-trek .sb .kw.lg{flex-direction:column;gap:3px;font-size:calc(var(--u)*27);white-space:nowrap}#hl-trek .sb .kw small{font-size:calc(var(--u)*17);font-weight:400;color:#7A5B3E}#hl-trek .sb .kw.lg small{white-space:normal;line-height:1.2}
#hl-trek .sb button{pointer-events:auto;border:0;background:none;font:inherit;color:inherit;padding:4px 10px;min-height:44px;cursor:pointer;display:inline-flex;align-items:center;gap:8px}
#hl-trek .sb .go{position:absolute;right:calc(var(--u)*14);bottom:calc(var(--u)*8);width:0;height:0;border:calc(var(--u)*6) solid transparent;border-top:calc(var(--u)*9) solid #C98B4E;border-bottom:0;animation:tkGo 1.3s ease-in-out infinite}@keyframes tkGo{50%{transform:translateY(3px)}}
#hl-trek .sl{position:absolute;box-sizing:border-box;display:flex;align-items:center;justify-content:center;transform:translate(-50%,-50%);font-weight:700;line-height:1;cursor:pointer;z-index:22;white-space:nowrap}
#hl-trek .sl.op{border:2px dashed #A87B4F;border-radius:calc(var(--u)*12);background:rgba(255,251,243,.55)}
#hl-trek .sl.op.nx{border-color:#E08A2E;background:rgba(255,240,205,.85)}
#hl-trek .sl.ok{border:0;background:none}#hl-trek .sl.cp,#hl-trek .sl.cp.op{background:#FFFBF3;border-color:#6E4B33}#hl-trek .sl.cp.ok{border:2px solid #6E4B33;border-radius:calc(var(--u)*12)}#hl-trek .sl.cp.nx{background:#FFF0CD;border-color:#E08A2E}
#hl-trek .sl .in{animation:tkIn .35s cubic-bezier(.3,1.5,.5,1) both}@keyframes tkIn{from{scale:.6}to{scale:1}}
#hl-trek .bl{position:absolute;display:flex;gap:calc(var(--u)*10);transform:translate(-50%,-50%);z-index:21}
#hl-trek .bl .bx{position:relative;width:calc(var(--u)*96);height:calc(var(--u)*96);background:#FFFBF3;border:2px solid #6E4B33;border-radius:calc(var(--u)*18);box-sizing:border-box}
#hl-trek .bl .fx{position:absolute;transform:translate(-50%,-50%);font-weight:700;line-height:1}
#hl-trek .bl .bx.dn .jm{opacity:0}#hl-trek .bl .bx .wh{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:calc(var(--u)*62);font-weight:700;opacity:0;transition:opacity .4s ease}#hl-trek .bl .bx.dn .wh{opacity:1}
#hl-trek .ty{position:absolute;left:0;right:0;bottom:calc(max(2.2%,env(safe-area-inset-bottom,0px)));height:calc(var(--u)*92);display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*8);z-index:40}
#hl-trek .pc{position:relative;flex:none;border:0;padding:0;background:none;font:inherit;color:#4A3021;cursor:grab;touch-action:none;transition:translate .32s cubic-bezier(.3,.9,.4,1),scale .2s ease,opacity .2s ease,width .35s ease .1s,margin .35s ease .1s;display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent}
#hl-trek .pc img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none}
#hl-trek .pc span{position:relative;display:flex;flex-direction:column;align-items:center;font-weight:700;pointer-events:none}
#hl-trek .pc.l{width:calc(var(--u)*68);height:calc(var(--u)*58)}#hl-trek .pc.l span{font-size:calc(var(--u)*35);line-height:1;margin-top:-13%}
#hl-trek .pc.w{width:calc(var(--u)*84);height:calc(var(--u)*62)}#hl-trek .pc.w span{font-size:calc(var(--u)*32);line-height:1;margin-top:-12%}
#hl-trek .pc.w span{white-space:nowrap}#hl-trek .pc.xl span{font-size:calc(var(--u)*23)}#hl-trek .pc.xl img{object-fit:fill}
#hl-trek .pc.sm{height:calc(var(--u)*56)}#hl-trek .pc.sm span{font-size:calc(var(--u)*19)}
#hl-trek .pc.s{width:calc(var(--u)*122);height:calc(var(--u)*72)}#hl-trek .pc.s span{font-size:calc(var(--u)*19);line-height:1.15;margin-top:-9%}
#hl-trek .pc.s span{margin-right:7%}#hl-trek .pc.s.two{width:calc(var(--u)*150);height:calc(var(--u)*86)}#hl-trek .pc.s.two span{font-size:calc(var(--u)*18);line-height:1.1}#hl-trek .pc.s.two svg{display:none}#hl-trek .pc.s svg{width:calc(var(--u)*24);height:calc(var(--u)*20)}
#hl-trek .pc.dg{transition:none;cursor:grabbing;z-index:9;scale:1.08}#hl-trek .pc.sel{scale:1.1}#hl-trek .pc.sel img{filter:brightness(1.05) saturate(1.25)}
#hl-trek .pc.pc.us{opacity:0;pointer-events:none;width:0;margin:0 calc(var(--u)*-4)}
#hl-trek .pc.hi{animation:tkHi 1s ease-in-out infinite}@keyframes tkHi{25%{rotate:-5deg}75%{rotate:5deg}}
#hl-trek .pc.nn{animation:tkNo .4s ease}@keyframes tkNo{25%{rotate:-6deg}75%{rotate:6deg}}
#hl-trek .ch{position:absolute;left:0;right:0;bottom:3%;display:flex;justify-content:center;gap:calc(var(--u)*14);z-index:42}
#hl-trek .ch button{min-height:52px;padding:0 calc(var(--u)*24);border:0;border-radius:18px;background:#3F3129;color:#FFFBF3;font:700 calc(var(--u)*20)/1.2 ${F};cursor:pointer}
#hl-trek .ch button small{display:block;font-size:calc(var(--u)*14);font-weight:400;margin-top:2px}#hl-trek .ch button.t{background:#FFFBF3;color:#3F3129}
#hl-trek .ch button.p{background:#FFFBF3;color:#3F3129;border:2px solid #6E4B33;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 14px 10px;width:calc(var(--u)*150)}#hl-trek .ch button.p img{height:calc(var(--u)*62);width:auto}
#hl-trek .ln{position:absolute;left:50%;transform:translate(-50%,6px);display:flex;align-items:center;justify-content:center;background:#FFFBF3;border:2px solid #6E4B33;border-radius:calc(var(--u)*20);padding:calc(var(--u)*11) calc(var(--u)*17);font-size:calc(var(--u)*27);font-weight:700;line-height:1.2;white-space:pre;opacity:0;transition:opacity .28s ease,transform .28s ease;z-index:23}#hl-trek .ln.on{opacity:1;transform:translate(-50%,0)}#hl-trek .ln .in{display:inline-block;color:#C4631B;animation:tkIn .35s cubic-bezier(.3,1.5,.5,1) both}#hl-trek .ln .q{position:relative;display:inline-block;margin:0 calc(var(--u)*3);height:calc(var(--u)*46)}#hl-trek .ln.ec svg{display:none}#hl-trek .ln.ec{border:0;background:none;color:#3F3129;-webkit-text-stroke:calc(var(--u)*6) #FFFBF3;paint-order:stroke fill}#hl-trek .ln svg.tl{position:absolute;top:calc(100% - 2px);left:var(--tx);width:calc(var(--u)*26);height:calc(var(--u)*18);overflow:visible}
#hl-trek .wy{position:absolute;left:50%;width:calc(var(--u)*384);transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:calc(var(--u)*6) calc(var(--u)*8);z-index:23;opacity:0;translate:0 10px;transition:opacity .4s ease,translate .9s ease-in}#hl-trek .wy.on{opacity:1;translate:0 0}#hl-trek .wy.up{opacity:0;translate:0 -26px}#hl-trek .wy .gp{display:flex;animation:tkBob 4.4s ease-in-out infinite}#hl-trek .wy .gp:nth-child(2n){animation-delay:-1.9s}#hl-trek .wy .gp:nth-child(3n){animation-delay:-3.1s}@keyframes tkBob{50%{transform:translateY(-4px)}}#hl-trek .wy .so{position:relative;height:calc(var(--u)*64);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:calc(var(--u)*24);line-height:1;white-space:nowrap}#hl-trek .wy .so+.so{margin-left:calc(var(--u)*-7)}#hl-trek .wy .so>img{position:absolute;inset:0;width:100%;height:100%;object-fit:fill}#hl-trek .wy .so>span{position:relative;margin-top:-10%;top:calc(var(--u)*-2)}#hl-trek .wy .so.dn{color:#B4541A}
#hl-trek .mn{display:block;font-size:calc(var(--u)*18);font-weight:400;line-height:1.25;color:#7A5B3E;text-align:center;white-space:normal;word-break:normal;text-wrap:balance;animation:tkMn .5s ease .25s both}@keyframes tkMn{from{opacity:0}}#hl-trek .ln.me{flex-wrap:wrap;transition:opacity .28s ease,transform .28s ease,translate .3s ease}#hl-trek .ln .mn{width:0;min-width:100%;margin-top:calc(var(--u)*3)}#hl-trek .ln.me{box-sizing:border-box}#hl-trek .wy .mn{flex:0 0 auto;max-width:88%;margin:0 6%;font-size:calc(var(--u)*19);color:#3F3129;background:#FFFBF3;border-radius:calc(var(--u)*12);padding:calc(var(--u)*4) calc(var(--u)*13)}#hl-trek .wy .br{flex:0 0 100%;height:0;margin-top:calc(var(--u)*-6)}
#hl-trek .wd{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:15;opacity:0;transition:opacity .6s ease}#hl-trek .wd path{fill:none;stroke:#FFFBF3;stroke-width:4;stroke-linecap:round}#hl-trek .wd svg{position:absolute;left:0;width:46%;animation:tkWd 2.6s linear infinite}#hl-trek .wd.l{transform:scaleX(-1)}@keyframes tkWd{from{translate:-110% 0}to{translate:330% 0}}
#hl-trek .lt{position:absolute;left:50%;top:47%;width:calc(var(--u)*276);aspect-ratio:288/340;transform:translate(-50%,-44%) scale(.94);opacity:0;transition:opacity .45s ease,transform .45s ease;z-index:44;background:url(media/ep-paper.webp) center/100% 100%;box-sizing:border-box;padding:calc(var(--u)*60) calc(var(--u)*20) 0 calc(var(--u)*40);font-size:calc(var(--u)*17);line-height:calc(var(--u)*25);text-align:left}#hl-trek .lt.on{opacity:1;transform:translate(-50%,-50%)}#hl-trek .lt b{display:block;font-size:calc(var(--u)*20);margin-bottom:calc(var(--u)*3)}#hl-trek .lt p{margin:0;white-space:nowrap}#hl-trek .lt p.n{clip-path:inset(0 100% 0 0);transition:clip-path 1.5s linear;color:#B4541A;font-weight:700}#hl-trek .lt p.n.w{clip-path:inset(0 0 0 0)}#hl-trek .lt .pt{position:absolute;left:0;right:0;top:calc(100% + var(--u)*12);display:flex;justify-content:center;gap:calc(var(--u)*8)}#hl-trek .lt .pt i{width:calc(var(--u)*19);height:calc(var(--u)*19);background:#FFFBF3;border-radius:80% 10% 80% 10%;box-sizing:border-box;border:2px solid #6E4B33;transition:background 1s ease}#hl-trek .lt .pt i.f{background:#F6A5B3}
#hl-trek .lf{position:absolute;inset:0;z-index:30;touch-action:none;cursor:grab}
#hl-trek .rg{position:absolute;left:50%;top:50%;width:calc(var(--u)*286);height:calc(var(--u)*286);transform:translate(-50%,-50%) scale(.9);border:0;background:none;padding:0;cursor:pointer;opacity:0;transition:opacity .4s ease,transform .4s ease;z-index:24;-webkit-tap-highlight-color:transparent}#hl-trek .rg.on{opacity:1;transform:translate(-50%,-50%)}#hl-trek .rg svg{width:100%;height:100%;display:block}#hl-trek .rg path{transition:fill .25s ease}#hl-trek .rg b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:700 calc(var(--u)*50)/1 ${F};color:#3F3129;-webkit-text-stroke:calc(var(--u)*7) #FFFBF3;paint-order:stroke fill;pointer-events:none}#hl-trek .rg b.p{animation:tkIn .3s cubic-bezier(.3,1.5,.5,1) both}
#hl-trek .fl{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:14;opacity:0;transition:opacity .9s ease}#hl-trek .fl i{position:absolute;top:-6%;width:calc(var(--u)*13);height:calc(var(--u)*10);border-radius:80% 10% 80% 10%;animation:tkFall linear infinite}#hl-trek .fl.petal i{background:#F6B3BD}#hl-trek .fl.leaf i{background:#E0853A}#hl-trek .fl.snow i{background:#FFF;border-radius:50%;width:calc(var(--u)*9);height:calc(var(--u)*9)}#hl-trek .fl.rain i{width:2px;height:calc(var(--u)*24);border-radius:2px;background:rgba(108,150,196,.75);animation-name:tkRain}@keyframes tkFall{25%{translate:18px 0}50%{translate:-8px 0}75%{translate:20px 0}to{top:106%;rotate:300deg}}@keyframes tkRain{to{top:106%}}
#hl-trek .pk{position:absolute;inset:-6px;border:0;background:none;padding:0;pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent}
#hl-trek .ck{position:absolute;left:50%;top:50%;width:calc(var(--u)*290);transform:translate(-50%,-50%) scale(.92);opacity:0;transition:opacity .4s ease,transform .4s ease;z-index:24}#hl-trek .ck.on{opacity:1;transform:translate(-50%,-50%)}#hl-trek .ck svg{display:block;width:100%;touch-action:none;cursor:grab;font-family:${F}}#hl-trek .ck .h{transform-origin:100px 100px;transition:transform .16s ease-out}
#hl-trek .py{position:absolute;left:50%;top:47%;transform:translate(-50%,-50%);width:calc(var(--u)*300);display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*8);z-index:23;opacity:0;transition:opacity .35s ease}#hl-trek .py.on{opacity:1}#hl-trek .py .pt{display:flex;flex-wrap:wrap;justify-content:center;gap:calc(var(--u)*6);min-height:calc(var(--u)*50)}#hl-trek .py b{font-size:calc(var(--u)*32);line-height:1.2;color:#3F3129;-webkit-text-stroke:calc(var(--u)*6) #FFFBF3;paint-order:stroke fill;min-height:1.2em}
#hl-trek .nt{border:2px solid #4F7A6B;border-radius:6px;background:#BFDDCB;color:#2F5447;font:700 calc(var(--u)*18)/1 ${F};width:calc(var(--u)*86);height:calc(var(--u)*46);padding:0;cursor:pointer}#hl-trek .nt.src{width:calc(var(--u)*112);height:calc(var(--u)*60);font-size:calc(var(--u)*22)}#hl-trek .ty .ok{border:0;background:#3F3129;color:#FFFBF3;border-radius:18px;font:700 calc(var(--u)*20)/1 ${F};min-height:52px;padding:0 calc(var(--u)*24);margin-left:calc(var(--u)*14);cursor:pointer}
#hl-trek .pc i.g{position:absolute;left:50%;bottom:calc(100% - var(--u)*2);transform:translateX(-50%);font-style:normal;font-weight:700;font-size:calc(var(--u)*16);line-height:1.2;white-space:nowrap;color:#5F4633;-webkit-text-stroke:calc(var(--u)*5) #FFFBF3;paint-order:stroke fill;opacity:0;transition:opacity .2s ease;pointer-events:none}#hl-trek .pc.sel i.g,#hl-trek .pc.dg i.g{opacity:1}#hl-trek .nte{position:absolute;z-index:16;pointer-events:none;width:calc(var(--u)*24);animation:tkNt 2.4s ease-out both}@keyframes tkNt{0%{opacity:0;translate:0 0}20%{opacity:1}100%{opacity:0;translate:calc(var(--dx)*1px) calc(var(--u)*-92)}}#hl-trek .cd{position:absolute;left:50%;transform:translate(-50%,8px);background:#FFFBF3;border:2px solid #6E4B33;border-radius:calc(var(--u)*18);padding:calc(var(--u)*12);display:flex;gap:calc(var(--u)*12);opacity:0;transition:opacity .35s ease,transform .35s ease;z-index:22;text-align:center;font-size:calc(var(--u)*17);line-height:1.25}#hl-trek .cd.on{opacity:1;transform:translate(-50%,0)}
#hl-trek .ch.g{flex-wrap:wrap;gap:calc(var(--u)*10);padding:0 calc(var(--u)*18);bottom:2.4%}#hl-trek .ch.g button{flex:0 0 calc(50% - var(--u)*5);background:#FFFBF3;color:#3F3129;border:2px solid #6E4B33;padding:calc(var(--u)*6) 4px;min-height:52px}#hl-trek .ch.g button small{display:block;font-size:calc(var(--u)*14);font-weight:400;color:#7A5B3E;margin-top:2px}#hl-trek .ch.g button.mo{flex-basis:auto;border:0;background:none;min-height:44px;padding:0 20px;font-size:calc(var(--u)*17);text-decoration:underline;text-underline-offset:4px}
#hl-trek .tt{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#FFFBF3;z-index:62;opacity:0;transition:opacity .6s ease;pointer-events:none;padding:0 28px}#hl-trek .tt.on{opacity:1}
#hl-trek .tt small{font-size:calc(var(--u)*20);line-height:1.3}#hl-trek .tt b{font-size:calc(var(--u)*36);line-height:1.25;margin-top:8px;font-weight:700;word-break:keep-all}
@media (prefers-reduced-motion:reduce){#hl-trek *{animation:none!important;transition-duration:.01s!important}}`;
  /* 새싹 · 꽃잎: 큰 한국어 말과 완성한 문장의 스페인어 뜻. 글 → 뜻 (trek-ss.js · trek-ge.js가 add로 더함) */
  const nk = (t) => String(t).replace(/[\s.,!~…]/g, ''), MEAN = {}, addMean = (o) => Object.keys(o).forEach((k) => { MEAN[nk(k)] = o[k]; });
  addMean({ '누구세요?': '¿Quién es?', '저는 토순이예요': 'Soy Tosuni.', '이 나무는 열 살이에요': 'Este árbol tiene diez años.', '가방은 어디에 있어요?': '¿Dónde está el bolso?' });
  const SPK = '<svg viewBox="0 0 24 20" aria-hidden="true"><path d="M2 7h4l5-5v16l-5-5H2z" fill="currentColor"/><path d="M15 6q3 4 0 8M18.500 3q5 7 0 14" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>';

  /* 꽃봉오리 · 꽃 · 마른 풀: 앱 그림의 선(갈색 #5B3A24)에 맞춰 그림 */
  const flower = (open, dry) => { const p = dry ? '#D9C7B4' : '#F6B3BD', g = dry ? '#B5A078' : '#9CC25B', L = 'stroke="#5B3A24" stroke-width="3" stroke-linejoin="round"';
    return `<svg viewBox="0 0 80 120"><path d="M40 62V116" stroke="#5B3A24" stroke-width="9" stroke-linecap="round"/><path d="M40 62V115" stroke="${g}" stroke-width="4" stroke-linecap="round"/><path d="M40 100Q22 100 14 84Q34 82 40 100ZM40 96Q58 96 66 80Q46 78 40 96Z" fill="${g}" ${L}/>` + (open ? [0, 72, 144, 216, 288].map((a) => `<path d="M40 40C24 32 26 10 40 10C54 10 56 32 40 40Z" fill="${p}" ${L} transform="rotate(${a} 40 40)"/>`).join('') + `<circle cx="40" cy="40" r="8" fill="#FFD866" ${L}/>` : `<path d="M40 66C20 62 22 36 40 22C58 36 60 62 40 66Z" fill="${p}" ${L}/><path d="M40 66C34 54 34 40 40 24M40 66C46 54 46 40 40 24" fill="none" ${L}/><path d="M26 58Q40 74 54 58Q48 70 40 70Q32 70 26 58Z" fill="${g}" ${L}/>`) + '</svg>'; };
  const reeds = (dry) => '<div style="position:relative;height:0;padding-bottom:118%;filter:' + (dry ? 'sepia(1) saturate(1.9) hue-rotate(-10deg) brightness(1.02)' : 'saturate(1.35) brightness(1.12)') + '">' + [[-8, 52, 2], [22, 56, 3], [56, 52, 2], [4, 54, 0], [42, 58, 0]].map((q) => `<img src="${ART.grass}" alt="" style="position:absolute;left:${q[0]}%;bottom:${q[2] * 6}%;width:${q[1]}%;height:${74 + (q[0] % 5) * 4}%;object-fit:fill">`).join('') + '</div>';

  function open(id, o) { { const a = document.getElementById('hl-aip'); if (a) a.remove(); /* 미션 완료 카드가 이야기 첫 말을 가리지 않게 */ }
    if (D.getElementById('hl-trek')) return;
    const ko = o.ko, T = (a, b) => (ko ? a : b), back = W.__hlBack;
    const lv = /^g/.test(id) ? 'g' : /^s/.test(id) ? 'p' : 's', nn = id.replace(/^\D/, ''), ch = +nn[0], no = +nn[2], top = lv === 'p' && ch === 8, sky = lv === 'g' ? Math.ceil(ch / 2) : lv === 'p' ? [0, 1, 1, 1, 2, 2, 2, 3, 3][ch] : [0, 2, 3, 1, 4][ch]; /* 배경 그림: s 씨앗 들판 · p 새싹 계단 · g 꽃잎 하늘 마을(섬 위를 가까이 당긴 tk-g-*, 짝수 화와 7화는 좌우를 뒤집어 다른 자리처럼) */ const pre = lv === 'g' ? 'tk-g-' : 'jr-' + lv + '-', fx = lv === 'g' && [2, 4, 6, 7].includes(ch) ? ' fx' : '';
    let over = false, U = 1, H = 1, R = 0;
    /* 이야기는 맵 화면과 떼어 놓은 상자(shadow) 안에서 돎: 친구가 한 칸 움직일 때마다 맵 전체의 모양을 다시 계산해 버벅이던 것(맵 CSS의 :has 때문) */
    const host = D.createElement('div'), box = D.createElement('div'), root = host.attachShadow({ mode: 'open' });
    host.id = 'hl-trek'; host.className = 'gdi-ov'; host.style.cssText = 'position:fixed;inset:0;z-index:400'; host.setAttribute('data-noassist', ''); host.setAttribute('data-nosfx', '');
    root.appendChild(box); box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && !b.closest('[data-nosfx]')) sfx('tap'); });
    box.id = 'hl-trek'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', T('한글란디아 탐험', 'Aventura en Hangulandia'));
    box.innerHTML = `<style>${CSS}</style><div class="st"><div class="bg${fx}"><div class="b"><img src="media/${top ? 'jr-p-top' : pre + 'b' + sky}.webp"${top ? ' style="filter:saturate(.45) sepia(.28) brightness(.94)"' : ''} alt=""></div><div class="r"><img src="media/${top ? 'jr-p-top' : pre + 'r' + sky}.webp" alt=""></div></div><div class="ng"></div>
      <div class="tp">${[1, 2, 3].map((k) => `<i class="${k < no ? 'on' : k === no ? 'now' : ''}"></i>`).join('')}</div>
      <div class="sb no" aria-live="polite"><div class="tx"></div><span class="go" hidden></span><svg class="tl" viewBox="0 0 26 18" aria-hidden="true"><path d="M1 0Q9 5 8 17Q20 10 25 0" fill="#FFFBF3" stroke="#6E4B33" stroke-width="2" stroke-linejoin="round"/><path d="M0 -2H26V.6H0Z" fill="#FFFBF3"/></svg></div>
      <div class="ty"></div><div class="fd"></div><div class="tt"><small></small><b></b></div>
      <button type="button" class="cx" aria-label="${T('나가기', 'Salir')}"><svg width="14" height="14" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="#3F3129" stroke-width="1.8" stroke-linecap="round"/></svg></button></div>`;
    const $ = (s) => box.querySelector(s), st = $('.st'), bub = $('.sb'), tx = $('.tx'), go = $('.go'), ty = $('.ty'), rv = $('.r');
    const A = {};
    const size = () => { H = box.offsetHeight; const w = Math.min(box.offsetWidth, H * .64); U = Math.min(w / 390, H / 720); box.style.setProperty('--w', w + 'px'); box.style.setProperty('--u', U + 'px'); heal0(R); };
    const heal0 = (r) => { R = r; const e = r >= 1.35 ? 'none' : `radial-gradient(circle at 50% 100%,#000 ${Math.max(0, r - .1) * H}px,transparent ${r * H}px)`; rv.style.webkitMaskImage = rv.style.maskImage = e; rv.style.visibility = r > 0 ? '' : 'hidden'; };

    /* ---- 무대에서 쓰는 말 ---- */
    const S = {
      T, flower, reeds, ART, M,
      wait: (ms) => new Promise((r) => setTimeout(() => { if (!over) r(); }, calm() ? Math.min(ms, 250) : ms)),
      /* 기다리기, 화면을 누르면 바로 다음으로 */
      rest: (ms) => new Promise((r) => { const t0 = Date.now(), end = () => { clearTimeout(t); st.removeEventListener('click', tap); if (!over) r(); }, tap = () => { if (Date.now() - t0 > 500) end(); }, t = setTimeout(end, ms); st.addEventListener('click', tap); }),
      /* 완성한 문장 밑에 뜻 한 줄 */
      mean(w, t, es, up) { const m = es || MEAN[nk(t)]; if (!m) return; if (up) return S.show('', m, m); /* 돌이 얼굴 높이에 있으면 위 말풍선에 */ if (w.classList.contains('ln')) w.style.width = w.offsetWidth + 2 + 'px'; else w.insertAdjacentHTML('beforeend', '<i class="br"></i>'); const e = D.createElement('small'); e.className = 'mn'; e.lang = 'es'; e.textContent = m; w.classList.add('me'); w.appendChild(e); if (w.classList.contains('ln') && !st.querySelector('.cd')) w.style.translate = '0 ' + -e.offsetHeight + 'px'; /* 말풍선은 위로 자라서 얼굴을 덮지 않음 */ },
      /* 그림 놓기: x 가운데 %, y 바닥에서 %, w 폭(390 기준) */
      put(k, p) { let e = A[k]; if (!e) { e = A[k] = D.createElement('div'); e.className = 'ac'; st.insertBefore(e, bub); if (p.op == null && !calm()) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' }); /* 툭 나타나지 않게 */ } const q = e.__p = Object.assign(e.__p || {}, p);
        if (p.act && !e.__a) { e.__a = W.HLAct.make(e, p.act, p.pose); } if (p.img) { let m = e.querySelector('img:not(.ov)'); if (!m) { m = D.createElement('img'); m.alt = ''; e.insertBefore(m, e.firstChild); m.src = p.img; } else if (m.getAttribute('src') !== p.img) { const o2 = m.cloneNode(); o2.className = 'ov'; e.appendChild(o2); m.src = p.img; const f = () => { o2.style.opacity = 0; setTimeout(() => o2.remove(), 450); }; if (m.decode) m.decode().then(f, f); else f(); } } if (p.html) e.innerHTML = p.html;
        e.style.left = q.x + '%'; e.style.bottom = q.y + '%'; e.style.width = `calc(var(--u)*${q.w})`; e.style.zIndex = q.z || 5; e.style.opacity = q.op == null ? 1 : q.op; e.style.filter = q.dry ? 'saturate(.42) brightness(1.03)' : q.fi || '';
        ['sh', 'hop'].forEach((c) => e.classList.toggle(c, !!q[c])); if (p.t != null) e.style.transitionDuration = p.t + 's'; return e; },
      /* 친구의 동작: S.act('tos', 'jump'). 끝나면 다음으로 */
      act(k, n) { const e = A[k]; return e && e.__a && !over ? e.__a.play(n) : Promise.resolve(); },
      talk(k, t, kw) { const e = A[k]; if (e && e.__a) { const n = String(t).replace(/<[^>]*>/g, '').length; e.__a.talk(Math.min(2600, 420 + n * 62) + (kw ? 500 : 0)); } },
      /* 걸어서(새는 날아서) x까지. 빠르기가 같고 발이 땅에 붙어 있음. o = { y 바닥에서 %, v 빠르기, keep 도착해도 자세 그대로 } */
      walk(k, x, o) { const e = A[k]; o = o || {}; if (!e || !e.__a) return Promise.resolve(); const q = e.__p, a = e.__a, x0 = q.x, y0 = q.y, y1 = o.y == null ? y0 : o.y, w = st.offsetWidth, d = Math.hypot((x - x0) / 100 * w, (y1 - y0) / 100 * H) / U, fl = a.flies(), v = (o.v || (fl ? 230 : 150)), ms = Math.max(calm() ? 1 : 260, d / v * 1000), ramp = Math.min(.3, 260 / ms); a.flip(fl ? x > x0 : x < x0); e.style.transition = 'opacity .5s ease,filter 1.2s ease';
        const go = !fl && x > x0 ? a.turn() : Promise.resolve();
        return go.then(() => new Promise((r) => { const t0 = performance.now(); let last = -1; const f = (n) => { if (over || A[k] !== e) return; const t = Math.min(1, (n - t0) / ms), z = 1 / (1 - ramp); /* 처음과 끝만 살짝 천천히 */ const m = t < ramp ? z * t * t / (2 * ramp) : t > 1 - ramp ? 1 - z * (1 - t) * (1 - t) / (2 * ramp) : z * (t - ramp / 2);
            q.x = x0 + (x - x0) * m; q.y = y0 + (y1 - y0) * m; const bob = fl ? Math.sin((n - t0) / 190) * .5 * Math.min(1, (1 - t) * 6) : 0; e.style.left = q.x + '%'; e.style.bottom = q.y + bob + '%'; const g = fl ? (n - t0) / 85 : d * m / (q.w * .98) * 8; if (Math.floor(g) !== last) { last = Math.floor(g); a.step(g); }
            if (t < 1) requestAnimationFrame(f); else { q.x = x; q.y = y1; if (!o.keep) { a.flip(false); a.play('stand'); } r(); } }; requestAnimationFrame(f); })); },
      /* 새싹: 뒤로 돌아 계단을 올라감(뒷모습). 멀어질수록 작아지고, 계단 폭은 배경 그림의 원근을 따름 */
      up(k, to, o) { const e = A[k]; o = o || {}; if (!e || !e.__a) return Promise.resolve(); const q = e.__p, a = e.__a, x0 = q.x, y0 = q.y, V = 79, s1 = (V - (to || 58)) / (V - y0), x1 = o.x == null ? 50 : o.x, ms = calm() ? 1 : (o.ms || 3600); a.flip(false); e.style.transition = 'opacity .7s ease'; e.style.transformOrigin = '50% 100%';
        return a.back().then(() => new Promise((r) => { const t0 = performance.now(); let last = -1; const f = (n) => { if (over || A[k] !== e) return; const t = Math.min(1, (n - t0) / ms), m = t < .12 ? t * t / .24 : t - .06, z = Math.pow(s1, m / .94), g = (n - t0) / 118; e.style.scale = z; e.style.bottom = V - (V - y0) * z + Math.abs(Math.sin(g * Math.PI / 4)) * .5 * z + '%'; e.style.left = x1 + (x0 - x1) * z * Math.max(0, 1 - t * 1.6) + '%'; if (Math.floor(g) !== last) { last = Math.floor(g); a.climb(g); } if (o.fade && t > .8) e.style.opacity = 0; if (t < 1) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); })); },
      /* 겁먹고 뒷걸음질: 보던 쪽을 본 채 x까지 */
      shy(k, x, ms) { const e = A[k], a = e && e.__a; if (!a || calm()) { if (e) S.put(k, { x }); return Promise.resolve(); } const q = e.__p, x0 = q.x; a.flip(true); e.style.transition = 'opacity .5s ease'; return new Promise((r) => { const t0 = performance.now(); let last = 99; const f = (n) => { if (over || A[k] !== e) return; const t = Math.min(1, (n - t0) / ms), m = t * (2 - t); q.x = x0 + (x - x0) * m; e.style.left = q.x + '%'; const g = Math.floor((1 - m) * 9); if (g !== last) { last = g; a.step(g); } if (t < 1) requestAnimationFrame(f); else { q.x = x; a.flip(false); a.play('shy'); r(); } }; requestAnimationFrame(f); }); },
      /* 내 말풍선: 낱말 카드를 빈칸에 올려 말을 완성함. parts = 글 또는 { need, w }. y = 위에서 %, tx = 꼬리 자리 % */
      line(parts, y, tx) { const w = D.createElement('div'); w.className = 'ln'; w.style.top = (y || 46) + '%'; w.style.setProperty('--tx', (tx || 22) + '%'); const slots = [], ln = parts.reduce((a, p) => a + (typeof p === 'string' ? p : p.need).length, 0); if (ln > 17) w.style.fontSize = `calc(var(--u)*${ln > 19 ? 21.5 : 24})`; parts.forEach((p) => { const e = D.createElement('span'); if (typeof p === 'string') e.textContent = p; else { e.className = 'q'; e.style.width = `calc(var(--u)*${p.w})`; const s = S.slot({ host: e, rx: .5, ry: .5, w: p.w, h: 46, fs: 27, need: p.need }); s.fit = (t) => { e.style.width = 'auto'; e.style.height = 'auto'; e.className = 'dn'; e.innerHTML = `<span class="in">${t}</span>`; }; slots.push(s); } w.appendChild(e); }); w.insertAdjacentHTML('beforeend', '<svg class="tl" viewBox="0 0 26 18" aria-hidden="true"><path d="M1 0Q5 10 3 17Q15 10 25 0" fill="#FFFBF3" stroke="#6E4B33" stroke-width="2" stroke-linejoin="round"/><path d="M0 -2H26V.6H0Z" fill="#FFFBF3"/></svg>'); st.appendChild(w); requestAnimationFrame(() => w.classList.add('on')); w.slots = slots; w.off = () => { w.classList.remove('on'); setTimeout(() => w.remove(), 350); return S.wait(260); }; return w; },
      /* 꽃잎: 하늘에 뜬 말 돌. 빈 돌에 말을 놓아 문장을 만듦. parts = 글 또는 { need }, 앞에 띄어쓰기가 있으면 새 덩어리. y = 위에서 % */
      way(parts, y) { const w = D.createElement('div'); w.className = 'wy'; w.style.top = (y || 40) + '%'; const slots = []; let g = null; parts.forEach((p) => { const t = typeof p === 'string' ? p : p.need, glue = p.glue || t[0] === '+', x = t.replace(/^\+/, ''); if (!g || !glue) { g = D.createElement('div'); g.className = 'gp'; w.appendChild(g); } const e = D.createElement('div'), n = x.replace(/[ .?!]/g, '').length; e.className = 'so'; e.style.width = `calc(var(--u)*${Math.max(62, 36 + n * 23.5 + (/ /.test(x) ? 7 : 0))})`; e.innerHTML = `<img src="${M('ep-slab')}" alt="">`; if (typeof p === 'string') e.insertAdjacentHTML('beforeend', `<span>${x}</span>`); else { const s = S.slot({ host: e, rx: .5, ry: .42, w: 14 + n * 23.5, h: 38, fs: 24, need: x }); s.fit = (v) => { e.classList.add('dn'); s.el.remove(); e.insertAdjacentHTML('beforeend', `<span class="in">${v}${p.end || ''}</span>`); }; slots.push(s); } g.appendChild(e); }); st.appendChild(w); if (bub.classList.contains('on')) w.style.top = Math.max((y || 40) / 100 * H, bub.offsetTop + bub.offsetHeight + 26 * U) + 'px'; /* 말풍선이 길면 그 아래로 */ requestAnimationFrame(() => w.classList.add('on')); w.slots = slots; w.off = () => { w.classList.add('up'); setTimeout(() => w.remove(), 900); return S.wait(420); }; return w; },
      /* 바람: 1 뒤에서 앞으로, -1 앞에서, 0 그침 */
      wind(d) { const o0 = st.querySelector('.wd'); if (o0) { o0.style.opacity = 0; setTimeout(() => o0.remove(), 700); } if (!d || calm()) return; const w = D.createElement('div'); w.className = 'wd' + (d < 0 ? ' l' : ''); w.setAttribute('aria-hidden', 'true'); w.innerHTML = [[50, 0], [59, 1.1], [67, .5], [76, 1.7]].map((q) => `<svg viewBox="0 0 180 40" style="top:${q[0]}%;animation-delay:-${q[1]}s"><path d="M4 26Q50 10 96 24T150 18Q168 8 160 4T146 10"/></svg>`).join(''); st.appendChild(w); requestAnimationFrame(() => { w.style.opacity = .8; }); },
      /* 편지: 지금까지 쓴 문장 뒤에 한 줄을 더 씀. 아래 꽃잎이 하나 더 물듦 */
      async letter(to, L, keep) { const n = L.length, w = D.createElement('div'); w.className = 'lt'; w.innerHTML = `<b>${to}</b>` + L.map((x, i) => `<p class="${i === n - 1 ? 'n' : ''}">${x}</p>`).join('') + '<div class="pt">' + Array.from({ length: 8 }, (_, i) => `<i class="${i < n - 1 ? 'f' : ''}"></i>`).join('') + '</div>'; st.appendChild(w); await S.wait(60); w.classList.add('on'); sfx('paper'); await S.wait(700); w.querySelector('.n').classList.add('w'); vo(L[n - 1].replace(/\.$/, '')); await S.rest(1700); w.querySelectorAll('.pt i')[n - 1].classList.add('f'); sfx('pop'); await S.rest(1700); w.off = () => { w.classList.remove('on'); setTimeout(() => w.remove(), 500); }; if (!keep) { w.off(); await S.wait(350); } return w; },
      /* 등불 올리기: 손가락으로 위로 밀면 따라 올라가고, 어느 높이부터는 저절로 떠오름 */
      lift(k) { return new Promise((r) => { const e = A[k], q = e.__p, L = D.createElement('div'); L.className = 'lf'; st.appendChild(L); let y0 = 0, b0 = 0, on = false, fin = false; e.style.transition = 'opacity .5s ease'; const set = (b) => { q.y = Math.max(q.y, b); e.style.bottom = q.y + '%'; if (q.y > 58 && !fin) { fin = true; L.remove(); sfx('chirp'); S.put(k, { y: 74, t: 2.6 }); e.style.transition = ''; e.style.transitionDuration = '2.6s'; setTimeout(r, 2300); } }; L.addEventListener('pointerdown', (v) => { on = true; y0 = v.clientY; b0 = q.y; try { L.setPointerCapture(v.pointerId); } catch (x) {} }); L.addEventListener('pointermove', (v) => { if (on) S.hush(), set(b0 + (y0 - v.clientY) / H * 100); }); ['pointerup', 'pointercancel'].forEach((t) => L.addEventListener(t, () => { on = false; })); L.__set = set; }); },
      /* 나이테 세기: 큰 단면을 누를 때마다 안쪽부터 한 줄씩 칠해지고 수를 말함 */
      rings(W2) { return new Promise((done) => { const N = W2.length, w = D.createElement('button'); w.type = 'button'; w.className = 'rg'; w.setAttribute('data-nosfx', ''); w.setAttribute('aria-label', T('나이테 세기', 'Contar los anillos')); const wob = (r, k) => { let d = ''; for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2, q = r * (1 + .022 * Math.sin(a * 3 + k) + .014 * Math.sin(a * 5 + k * 1.7)); d += (i ? 'L' : 'M') + (100 + Math.cos(a) * q).toFixed(1) + ' ' + (100 + Math.sin(a) * q * .96).toFixed(1); } return d + 'Z'; };
          w.innerHTML = '<svg viewBox="0 0 200 200" aria-hidden="true"><path d="' + wob(96, 1) + '" fill="#A8713F" stroke="#5B3A24" stroke-width="3" stroke-linejoin="round"/>' + Array.from({ length: N }, (_, i) => N - 1 - i).map((i) => `<path class="k${i}" d="${wob(8 + (i + 1) * 80 / N, 1 + i * .12)}" fill="#F7DDB0" stroke="#C08A4E" stroke-width="2.200" stroke-linejoin="round"/>`).join('') + '</svg><b></b>'; st.appendChild(w); requestAnimationFrame(() => w.classList.add('on')); const b = w.querySelector('b'); let n = 0, t0 = 0; w.off = () => {};
          w.onclick = (ev) => { ev.stopPropagation(); if (n >= N || Date.now() - t0 < 260) return; t0 = Date.now(); const e = w.querySelector('.k' + n); for (let i = 0; i <= n; i++) w.querySelector('.k' + i).style.fill = i === n ? '#FFC44D' : '#FBD58A'; e.style.stroke = '#A8713F'; b.textContent = W2[n]; b.classList.remove('p'); void b.offsetWidth; b.classList.add('p'); sfx('pop'); vo(W2[n]); n++; if (n >= N) setTimeout(() => { if (over) return; w.classList.remove('on'); setTimeout(() => w.remove(), 450); done(); }, 1250); }; }); },
      /* 하늘에서 내리는 것: petal · rain · leaf · snow. 다시 부르면 바뀌고, 빈 값이면 그침 */
      fall(kind) { const o0 = st.querySelector('.fl'); if (o0) { o0.style.opacity = 0; setTimeout(() => o0.remove(), 900); } if (!kind || calm()) return; const w = D.createElement('div'); w.className = 'fl ' + kind; w.setAttribute('aria-hidden', 'true'); const n = kind === 'rain' ? 34 : 15; w.innerHTML = Array.from({ length: n }, (_, i) => { const d = kind === 'rain' ? .9 + (i % 5) * .12 : 7 + (i * 37 % 50) / 10; return `<i style="left:${(i * 61.8) % 104 - 2}%;animation-duration:${d}s;animation-delay:-${(i * 1.7) % d}s;scale:${kind === 'rain' ? 1 : .7 + (i % 4) * .16}"></i>`; }).join(''); st.appendChild(w); requestAnimationFrame(() => { w.style.opacity = 1; }); },
      /* 그림을 직접 눌러 고르기. ok = 맞는 이름(없으면 아무거나). 다른 것을 누르면 살짝 흔들림 */
      pick(keys, ok) { return new Promise((r) => { let n = 0; const L = [], wob = (e) => e.animate([{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '5deg' }, { rotate: '0deg' }], { duration: 420, easing: 'ease-in-out' }); keys.forEach((k) => { const e = A[k], b = D.createElement('button'); b.type = 'button'; b.className = 'pk'; b.setAttribute('data-nosfx', ''); b.__k = k; b.__ok = !ok || ok === k; b.setAttribute('aria-label', (e.__p && e.__p.al) || k); e.appendChild(b); L.push(b); b.onclick = (v) => { v.stopPropagation(); if (ok && k !== ok) { sfx('paper'); wob(e); if (++n >= 2) wob(A[ok]); return; } sfx('pop'); L.forEach((x) => x.remove()); r(k); }; }); }); },
      /* 시계 돌리기: 짧은바늘을 끌거나 숫자를 눌러 want 시로. 하늘빛이 시각을 따라 바뀜 */
      clock(want, from, sky) { return new Promise((r) => { const w = D.createElement('div'); w.className = 'ck'; const P = (a, q) => [100 + Math.sin(a) * q, 100 - Math.cos(a) * q]; w.innerHTML = '<svg viewBox="0 0 200 200" role="slider" aria-label="' + T('시계', 'Reloj') + '" aria-valuemin="1" aria-valuemax="12"><circle cx="100" cy="100" r="95" fill="#FFFBF3" stroke="#6E4B33" stroke-width="4"/>' + Array.from({ length: 12 }, (_, i) => { const [x, y] = P((i + 1) * Math.PI / 6, 77); return `<text x="${x}" y="${y + 6.5}" text-anchor="middle" font-size="19" font-weight="700" fill="#3F3129">${i + 1}</text>`; }).join('') + '<path class="m" d="M100 100V36" stroke="#6E4B33" stroke-width="5" stroke-linecap="round"/><path class="h" d="M100 106V56" stroke="#E0762E" stroke-width="10" stroke-linecap="round"/><circle cx="100" cy="100" r="7" fill="#6E4B33"/></svg>'; st.appendChild(w); requestAnimationFrame(() => w.classList.add('on')); const v = w.firstChild, h = v.querySelector('.h'); let hr = from, on = false, fin = false; const set = (x) => { hr = x; h.style.transform = `rotate(${x * 30}deg)`; v.setAttribute('aria-valuenow', x); if (sky) sky(x); }; set(from); const at = (e) => { const q = v.getBoundingClientRect(); let a = Math.atan2(e.clientX - q.left - q.width / 2, -(e.clientY - q.top - q.height / 2)) * 6 / Math.PI; a = Math.round((a + 12) % 12) || 12; if (a !== hr) { set(a); sfx('tap'); } }; const end = () => { if (!on || fin) return; on = false; if (hr === want) { fin = true; sfx('bell'); setTimeout(() => { w.classList.remove('on'); setTimeout(() => w.remove(), 450); r(); }, 900); } }; v.addEventListener('pointerdown', (e) => { if (fin) return; on = true; try { v.setPointerCapture(e.pointerId); } catch (x) {} at(e); }); v.addEventListener('pointermove', (e) => { if (on && !fin) at(e); }); v.addEventListener('pointerup', end); v.addEventListener('pointercancel', end); w.__set = (x) => { set(x); on = true; end(); }; }); },
      /* 돈 내기: 천 원을 눌러 올리고 값이 되면 냄. words = ['천 원', …] */
      pay(want, words) { return new Promise((r) => { ty.innerHTML = ''; let n = 0; const w = D.createElement('div'); w.className = 'py'; w.innerHTML = `<div class="pt"></div><b></b>`; st.appendChild(w); requestAnimationFrame(() => w.classList.add('on')); const pt = w.firstChild, lb = w.lastChild, note = () => { const b = D.createElement('button'); b.type = 'button'; b.className = 'nt'; b.setAttribute('data-nosfx', ''); b.textContent = '천 원'; return b; }; const draw = () => { lb.textContent = n ? words[n - 1] : ''; }; const src = note(); src.classList.add('src'); ty.appendChild(src); const ok = D.createElement('button'); ok.type = 'button'; ok.className = 'ok'; ok.textContent = T('낼게요', 'Pagar'); ty.appendChild(ok); src.onclick = (e) => { e.stopPropagation(); if (n >= words.length) return; n++; const b = note(); b.style.rotate = (n * 47 % 9) - 4 + 'deg'; b.onclick = (v) => { v.stopPropagation(); b.remove(); n--; sfx('paper'); draw(); }; pt.appendChild(b); sfx('paper'); draw(); vo(words[n - 1]); }; ok.onclick = (e) => { e.stopPropagation(); if (n === want) { sfx('bell'); ty.innerHTML = ''; setTimeout(() => { w.classList.remove('on'); setTimeout(() => w.remove(), 400); r(); }, 700); } else { sfx('paper'); w.animate([{ translate: '0 0' }, { translate: '-6px 0' }, { translate: '6px 0' }, { translate: '0 0' }], { duration: 320 }); if (S.payBad) S.payBad(n); } }; draw(); }); },
      /* 물길 긋기: 위에서 아래로 손가락을 끌면 물이 따라 흐름 */
      flow(img) { return new Promise((r) => { const L = D.createElement('div'); L.style.cssText = 'position:absolute;inset:0;z-index:2;touch-action:none;cursor:pointer'; L.innerHTML = `<img src="${img}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 100%">`; L.className = 'fw'; const m = L.firstChild; let y = 20, on = false, fin = false; const set = (v) => { y = Math.max(y, v); m.style.webkitMaskImage = m.style.maskImage = `linear-gradient(#000 ${y - 5}%,transparent ${y + 5}%)`; if (y >= 86 && !fin) { fin = true; let k = y; const f = () => { k += 1.4; m.style.webkitMaskImage = m.style.maskImage = `linear-gradient(#000 ${k - 5}%,transparent ${k + 5}%)`; if (k < 108) requestAnimationFrame(f); else r(); }; f(); } }; set(20); st.appendChild(L); const at = (e) => { const q = L.getBoundingClientRect(), v = (e.clientY - q.top) / q.height * 100; if (v < y + 22) set(v); }; L.addEventListener('pointerdown', (e) => { on = true; try { L.setPointerCapture(e.pointerId); } catch (x) {} at(e); }); L.addEventListener('pointermove', (e) => { if (on) at(e); }); ['pointerup', 'pointercancel'].forEach((t) => L.addEventListener(t, () => { on = false; })); L.__set = set; }); },
      /* 배경 바꾸기(어두워졌다가) */
      async scene(img) { await S.fade(1); const b = $('.bg .b'), rr = $('.bg .r'); rr.style.display = 'none'; b.innerHTML = `<img src="${img}" alt="">`; const m = b.firstChild; if (m.decode) await m.decode().catch(() => {}); await S.wait(200); await S.fade(0); },
      /* 노래: 음표가 떠오름 */
      notes(x, y, n) { const k = S.__nt = (S.__nt || 0) + 1; /* 빈 값이면 그침 */ if (x == null || calm()) return; for (let i = 0; i < (n || 4); i++) setTimeout(() => { if (over || S.__nt !== k) return; const e = D.createElement('div'); e.className = 'nte'; e.style.cssText = `left:${x + (i % 3) * 5 - 5}%;bottom:${y}%;--dx:${(i % 2 ? 1 : -1) * 14}`; e.innerHTML = '<svg viewBox="0 0 24 30"><path d="M9 24V5L20 2V20" fill="none" stroke="#6E4B33" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="6" cy="24.500" rx="4.200" ry="3.400" fill="#E0762E" stroke="#6E4B33" stroke-width="2"/><ellipse cx="17" cy="20.500" rx="4.200" ry="3.400" fill="#E0762E" stroke="#6E4B33" stroke-width="2"/></svg>'; st.appendChild(e); setTimeout(() => e.remove(), 2500); }, i * 520); },
      /* 배경 그림의 자리에 꼭 맞춰 놓기: x · y · w · h = 배경 그림(2:3) 안에서의 % (좌우 뒤집힌 화에서도 같이 뒤집힘) */
      onBg(html, x, y, w, h) { const f = D.createElement('div'); f.style.cssText = 'position:absolute;inset:auto;left:50%;top:0;height:100%;aspect-ratio:2/3;transform:translateX(-50%);pointer-events:none'; f.innerHTML = `<div style="position:absolute;left:${x}%;top:${y}%;width:${w}%;height:${h}%">${html}</div>`; $('.bg').appendChild(f); return f; },
      gone(k) { const e = A[k]; if (!e) return; delete A[k]; if (e.__a) setTimeout(() => e.__a.off(), 700); e.style.opacity = 0; setTimeout(() => e.remove(), 600); },
      last: null, hush() { bub.classList.remove('on'); },
      /* 말풍선. who = 말하는 그림 이름. kw = 크게 보여 줄 한국어 [글, 발음] */
      show(who, a, b, kw) { S.last = [who, a, b, kw]; const e = who && A[who]; bub.classList.toggle('no', !e); if (e) { const r = bub.offsetWidth, l = st.offsetWidth * e.__p.x / 100 - (st.offsetWidth - r) / 2; bub.style.setProperty('--tx', Math.max(34, Math.min(r - 34, l)) + 'px'); }
        tx.innerHTML = `<div>${T(a, b.replace(/<br>/g, ' '))}</div>` + (kw ? `<button type="button" class="kw${kw[0].length > 6 ? ' lg' : ''}" data-nosfx>${has(kw[0]) ? SPK.replace('<svg', '<svg width="26" height="22"') : ''}${kw[0]}<small${MEAN[nk(kw[0])] ? ' lang="es"' : ''}>${MEAN[nk(kw[0])] || kw[1] || ''}</small></button>` : ''); const k = tx.querySelector('.kw'); if (k) k.onclick = (ev) => { ev.stopPropagation(); vo(kw[0]); }; go.hidden = true; bub.classList.add('on'); if (who) S.talk(who, T(a, b), kw); },
      say(who, a, b, kw) { return new Promise((r) => { const next = () => { bub.classList.remove('on'); setTimeout(() => { if (over) return; S.show(who, a, b, kw); if (kw) vo(kw[0]); go.hidden = false; const t0 = Date.now(); const tap = (e) => { if (over || Date.now() - t0 < 350 || (e.target.closest && e.target.closest('.cx,.kw'))) return; st.removeEventListener('click', tap); go.hidden = true; r(); }; st.addEventListener('click', tap); }, bub.classList.contains('on') ? 0 : 160); }; next(); }); },
      night(v) { $('.ng').style.opacity = v; },
      /* 발밑부터 색이 돌아옴 */
      heal(to, ms) { sfx('chirp'); return new Promise((r) => { if (calm()) { heal0(to); return r(); } const f0 = R, t0 = performance.now(), d = ms || 2400; const f = (n) => { if (over) return; const k = Math.min(1, (n - t0) / d), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; heal0(f0 + (to - f0) * e); if (k < 1) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); }); },
      fade(on) { $('.fd').style.opacity = on ? 1 : 0; return S.wait(600); },
      async title(a, b) { $('.fd').style.opacity = .8; $('.tt small').textContent = a; $('.tt b').textContent = b; $('.tt').classList.add('on'); await S.wait(2300); $('.tt').classList.remove('on'); $('.fd').style.opacity = 0; await S.wait(500); },
      /* 자리: at = 붙을 그림, rx · ry = 그 그림 안에서의 자리(0~1), w · h · fs = 크기(390 기준), t = 처음 글자 */
      slot(p) { const e = D.createElement('div'); e.className = 'sl' + (p.need ? ' op' : '') + (p.chip ? ' cp' : ''); e.__s = p; p.el = e; e.style.width = `calc(var(--u)*${p.w})`; e.style.height = `calc(var(--u)*${p.h})`; e.style.fontSize = `calc(var(--u)*${p.fs || 30})`; e.style.left = p.rx * 100 + '%'; e.style.top = p.ry * 100 + '%'; if (p.t) e.textContent = p.t; const a = p.host || A[p.at]; a.style.pointerEvents = 'none'; e.style.pointerEvents = 'auto'; a.appendChild(e); return p; },
      /* 글자 상자: '나' = ㄴ+ㅏ 를 자리에 끼워 만듦. y = 위에서 % */
      blocks(list, y, x) { const w = D.createElement('div'); w.className = 'bl'; w.style.left = (x || 50) + '%'; w.style.top = y + '%'; st.appendChild(w); const slots = []; w.__b = [];
        list.forEach((b) => { const q = D.createElement('div'); q.className = 'bx'; q.innerHTML = `<span class="wh">${b.w}</span>`; w.appendChild(q); w.__b.push(q); const P = { r: [[.32, .5, 36, 56], [.71, .5, 34, 66]], d: [[.5, .3, 56, 38], [.5, .72, 66, 34]], x: [[.34, .27, 42, 36], [.52, .71, 72, 42]], rf: [[.32, .3, 34, 38], [.7, .3, 30, 40], [.5, .76, 60, 32]] }[b.v || 'r'];
          b.j.forEach((c, i) => { const [rx, ry, sw, sh] = P[i]; const fixed = c[0] === '='; const fs = b.v === 'rf' ? 32 : 40; if (fixed) { const t = D.createElement('span'); t.className = 'fx jm'; t.textContent = c.slice(1); t.style.cssText = `left:${rx * 100}%;top:${ry * 100}%;font-size:calc(var(--u)*${fs})`; q.appendChild(t); } else { const s = S.slot({ host: q, rx, ry, w: sw, h: sh, fs, need: c }); s.el.classList.add('jm'); s.b = q; slots.push(s); } }); });
        w.done = () => w.__b.forEach((q) => q.classList.add('dn')); w.off = () => { w.style.transition = 'opacity .4s'; w.style.opacity = 0; setTimeout(() => w.remove(), 450); }; w.slots = slots; return w; },
      /* 조각을 자리에 올리기. pieces: { t 글자, k 'l' | 'w' | 's'(소리), rom 발음, key 맞는 자리 이름, snd 소리 }
         slots: slot()으로 만든 것. 맞는 짝이 모두 끝나면 끝. say = 다시 들려줄 소리, bad(piece, slot) = 엉뚱한 답의 반응 */
      task(q) { return new Promise((done) => { ty.innerHTML = ''; let sel = null; const miss = {}; const open = q.slots.filter((s) => s.need); let P = []; const ask = bub.classList.contains('on') ? S.last : null; let bk = 0;
        const need = () => open.filter((s) => s.need && !s.full && P.some((p) => !p.used && p.key === s.need));
        const mark = () => { open.forEach((s) => s.el.classList.toggle('nx', !!sel && !s.full)); };
        const choose = (p) => { sel = p; P.forEach((x) => x.el.classList.toggle('sel', x === p)); mark(); };
        const hear = (p) => { const s = p.snd || p.t; if (s) vo(s); };
        const drop = (p, s) => { if (p.key !== s.need && q.swap && q.swap.includes(p.key) && q.swap.includes(s.need)) { const o2 = open.find((x) => x !== s && !x.full && x.need === p.key); if (o2) { o2.need = s.need; s.need = p.key; } } /* 바꿔 놓아도 맞는 말 */ if (p.key === s.need) { p.used = s.full = true; choose(null); p.el.classList.add('us'); p.el.style.translate = ''; s.el.classList.remove('op', 'nx'); s.el.classList.add('ok'); if (!s.keep) s.el.innerHTML = `<span class="in">${s.show || p.t}</span>`; if (s.fit) s.fit(s.show || p.t); sfx('pop'); P.forEach((x) => x.el.classList.remove('hi')); if (q.good) q.good(p, s); if (!need().length) { clearTimeout(bk); if (ask && S.last !== ask) S.hush(); setTimeout(() => { if (over) return; ty.innerHTML = ''; done(); }, 760); if (A.tos && !S.still) S.act('tos', 'jump'); } else if (s.after) vo(s.after); return; }
          p.el.style.translate = ''; p.el.classList.remove('nn'); void p.el.offsetWidth; p.el.classList.add('nn'); sfx('paper'); choose(null); if (A.tos && !S.still) { S.act('tos', 'think'); clearTimeout(S.__th); S.__th = setTimeout(() => { if (A.tos && A.tos.__a.pose() === 'think') S.act('tos', 'stand'); }, 1500); } const n = miss.n = (miss.n || 0) + 1; let own = false; if (q.bad) own = q.bad(p, s); clearTimeout(bk); if (own && ask) bk = setTimeout(() => { if (!over && need().length) { S.show(...ask); S.last = ask; } }, 2900); /* 처음 질문이 다시 나옴 */ if (!own && q.say) setTimeout(() => vo(q.say), 350); if (n >= 2) { const t = need()[0]; const c = P.find((x) => !x.used && x.key === (s.full ? t && t.need : s.need)) || (t && P.find((x) => !x.used && x.key === t.need)); if (c) c.el.classList.add('hi'); } };
        const hit = (x, y) => { let b = null, bd = 1e9; open.forEach((s) => { if (s.full) return; const r = s.el.getBoundingClientRect(), dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom), d = Math.hypot(dx, dy); if (d < bd) { bd = d; b = s; } }); return bd < 46 * U ? b : null; };
        const ord = q.fixed ? q.pieces : q.pieces.map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map((a) => a[1]);
        const wide = (c) => (c.t.length > 2 ? Math.min(150, 38 + c.t.replace(/ /g, '').length * 19 + (/ /.test(c.t) ? 6 : 0)) : 84), sm = ord.every((c) => c.k === 'w') && ord.reduce((a, c) => a + wide(c) + 8, 0) > 380;
        P = ord.map((p0) => { const p = Object.assign({}, p0, sm ? { sm: 1 } : {}), k = p.k || 'l', e = D.createElement('button'); e.type = 'button'; e.className = 'pc ' + k + (/<br>/.test(p0.rom || '') ? ' two' : ''); e.setAttribute('data-nosfx', ''); e.setAttribute('data-noassist', ''); p.key = p.key || p.t; p.el = e; e.__k = p.key; if (k === 'w' && p.t.length > 2) { e.classList.add('xl'); if (p.sm) e.classList.add('sm'); e.style.width = `calc(var(--u)*${p.sm ? Math.min(118, 34 + p.t.replace(/ /g, '').length * 17) : Math.min(150, 38 + p.t.replace(/ /g, '').length * 19 + (/ /.test(p.t) ? 6 : 0))})`; } e.setAttribute('aria-label', k === 's' ? T('소리 ', 'Sonido ') + p.rom : p.t);
          e.innerHTML = `<img src="${M(k === 'l' ? 'ms-12-2' : k === 'w' ? 'ms-12-3' : 'ms-12-4')}" alt="">` + (k === 's' ? `<span>${has(p.snd || p.t) ? SPK : ''}${p.rom}</span>` : `<span>${p.t}</span>`); { const m = k === 'w' && W.HLTrekEs ? W.HLTrekEs(p.t) : ''; if (m) e.insertAdjacentHTML('beforeend', `<i class="g" lang="es">${m}</i>`); } /* 고르면 뜻 */ ty.appendChild(e);
          let x0 = 0, y0 = 0, mv = false, dn = false; const Z = () => 1;
          e.addEventListener('pointerdown', (v) => { if (p.used) return; dn = true; mv = false; x0 = v.clientX; y0 = v.clientY; try { e.setPointerCapture(v.pointerId); } catch (x) {} });
          e.addEventListener('pointermove', (v) => { if (!dn) return; const dx = v.clientX - x0, dy = v.clientY - y0; if (!mv && Math.hypot(dx, dy) > 7) { mv = true; e.classList.add('dg'); choose(p); hear(p); } if (mv) e.style.translate = dx / Z() + 'px ' + dy / Z() + 'px'; });
          const up = (v) => { if (!dn) return; dn = false; e.classList.remove('dg'); if (mv) { const s = v.type === 'pointerup' && hit(v.clientX, v.clientY - 6); if (s) drop(p, s); else { e.style.translate = ''; choose(null); } return; } if (sel === p) { const n = open.filter((s) => !s.full); if (n.length === 1) drop(p, n[0]); else hear(p); } else { choose(p); hear(p); } };
          e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
          e.addEventListener('keydown', (v) => { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); if (sel === p) { const n = open.filter((s) => !s.full && s.need === p.key)[0] || open.filter((s) => !s.full)[0]; if (n) drop(p, n); } else { choose(p); hear(p); } } });
          return p; });
        open.forEach((s) => { s.el.onclick = () => { if (!s.full && sel) drop(sel, s); }; });
        if (q.say) setTimeout(() => { if (!over) vo(q.say); }, 500); }); },
      /* 가운데 보여 주는 종이(달력 · 하루 그림) */
      card(html, y) { const c = D.createElement('div'); c.className = 'cd'; c.style.top = (y || 30) + '%'; c.innerHTML = html; st.appendChild(c); requestAnimationFrame(() => c.classList.add('on')); return { el: c, off() { c.classList.remove('on'); setTimeout(() => c.remove(), 400); } }; },
      choose(list, g) { return new Promise((r) => { const c = D.createElement('div'); c.className = 'ch' + (g ? ' g' : ''); list.forEach((x, i) => { const b = D.createElement('button'); b.type = 'button'; b.className = x.cls || ''; b.innerHTML = (x.img ? `<img src="${x.img}" alt="">` : '') + x.t; b.onclick = (e) => { e.stopPropagation(); c.remove(); r(i); }; c.appendChild(b); }); st.appendChild(c); }); },
      vo, sfx, A,
    };
    const close = () => { if (over) return; over = true; try { W.hlVo.stop(); } catch (e) {} W.__hlBack = back; W.removeEventListener('resize', size); D.removeEventListener('keydown', key, true); if (W.HLLive) W.HLLive.cover(false); box.classList.remove('on'); host.style.pointerEvents = 'none'; setTimeout(() => host.remove(), 520); if (o.onClose) o.onClose(); };
    const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    D.addEventListener('keydown', key, true); W.addEventListener('resize', size); W.__hlBack = () => { close(); return true; };
    $('.cx').onclick = (e) => { e.stopPropagation(); close(); };
    D.body.appendChild(host); if (W.HLLive && !top) { W.HLLive.add($('.bg .b'), lv + '-b' + sky); W.HLLive.add($('.bg .r'), lv + '-r' + sky); if (lv === 'g') box.querySelectorAll('.bg .lv').forEach((e) => { const y = [0, 7, 5, 6, 6][sky]; e.style.transformOrigin = '50% 100%'; e.style.transform = `translateX(-50%) translateY(${((1 - .72) - y / 100) / .72 * 100}%) scale(${1 / .72})`; }); /* 당긴 만큼 물 · 구름도 같이(art/act/zoom.py의 Z와 같은 값) */ } size(); heal0([0, 0, .42, .72][no]);
    requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('on'))); setTimeout(() => { if (!over && W.HLLive) W.HLLive.cover(true); }, 700);
    (async () => {
      /* 시작 전에: 나오는 친구 그림과 되살아난 배경을 받아서 풀고, 아주 작게 한 번 그려 둠(첫걸음과 색이 돌아올 때 멈칫하지 않게). 이야기가 화면을 덮으면 뒤의 맵은 쉼 */
      const who = [...new Set(['tos'].concat((String(EP[id]).match(/act: '\w+'/g) || []).map((x) => x.slice(6, -1))).concat(lv === 's' ? [] : ['tos-2']).concat(lv === 'g' ? ['maru'] : []))], late = (p, ms) => Promise.race([p, S.wait(ms)]);
      ['ms-12-2', 'ms-12-3'].concat(lv === 'g' ? ['ep-slab', 'ep-paper'] : []).forEach((n) => { S.__im = (S.__im || []).concat(Object.assign(new Image(), { src: M(n) })); }); /* 카드 돌이 글자보다 늦게 뜨지 않게 */
      await Promise.all([S.wait(560), late(Promise.all(who.map(W.HLAct.load).concat([...box.querySelectorAll('.bg img')].map((m) => (m.decode ? m.decode().catch(() => {}) : 0)))), 4000)]);
      const warm = D.createElement('div'); warm.setAttribute('aria-hidden', 'true'); warm.style.cssText = 'position:absolute;left:0;bottom:0;z-index:1;opacity:.01;pointer-events:none'; warm.innerHTML = who.map((n) => `act-${n}`).concat('jr-' + lv + '-r' + sky).map((n) => `<i style="position:absolute;width:3px;height:3px;background:url(media/${n}.webp) 0 0/auto"></i>`).join(''); st.appendChild(warm); setTimeout(() => warm.remove(), 2500);
      await S.wait(260);
      await EP[id](S);
      S.hush(); if (o.onDone) o.onDone(id);
      const nx = o.next && o.next();
      const g = o.gift && W.HLShelf && o.gift(id); // 처음 마쳤을 때만 비법책을 받음
      if (g) { const r = await W.HLShelf.gift({ ko, c: g.c, names: g.names, bg: lv + '-r' + sky, next: !!nx }); close(); if (r === 'next') setTimeout(() => open(nx, o), 560); else if (r === 'open') setTimeout(() => o.book(id), 560); return; }
      const i = await S.choose((nx ? [{ t: T('다음 이야기', 'Siguiente') }] : []).concat([{ t: T('맵으로', 'Al mapa'), cls: nx ? 't' : '' }]));
      close(); if (nx && i === 0) setTimeout(() => open(nx, o), 560);
    })();
  }

  /* ---- 씨앗 「집으로 가는 길」 ---- */
  const L = (t, key) => ({ t, k: 'l', key }), Y = (t, key) => ({ t, k: 'w', key }), V = (snd, rom, key) => ({ t: snd, snd, rom, k: 's', key: key || snd });
  /* 토순이가 왼쪽에서 걸어 들어옴 */
  const enter = async (S, x, y) => { S.put('tos', { act: 'tos', x: -22, y: y || 18, w: 118, z: 12, sh: 1 }); await S.walk('tos', x || 19); };
  /* 다 같이 오른쪽으로 걸어 나감. 친구가 먼저, 토순이가 바로 뒤 */
  const follow = async (S) => { S.hush(); const L = Object.keys(S.A).filter((k) => S.A[k].__p.go); await S.wait(120); L.forEach((k, i) => { const e = S.A[k]; setTimeout(() => S.walk(k, 135, { keep: 1, y: e.__a && e.__a.flies() ? e.__p.y + 16 : null }), i * 180); }); await S.wait(L.length ? 320 : 0); await S.walk('tos', 128, { keep: 1 }); };

  const SEED = {
    async '1-1'(S) {
      S.put('home', { img: ART.home, x: 50, y: 50.5, w: 24, z: 2 });
      await S.title(S.T('한글란디아 탐험', 'Aventura en Hangulandia'), S.T('집으로 가는 길', 'El camino a casa'));
      S.put('ex', { act: 'ex', x: 50, y: -1, w: 236, z: 12 }); await S.wait(350); S.act('ex', 'up');
      await S.say('ex', '이번엔, 네 차례야.', 'Ahora te toca a ti.');
      S.act('ex', 'invite'); await S.say('ex', '저 멀리 우리 집이 보여.<br>같이 가 줄래?', 'Allá lejos está nuestra casa.<br>¿Me acompañas?');
      S.hush(); S.gone('ex'); await S.wait(500); await enter(S);
      S.put('map', { img: M('ms-21-1'), x: 59, y: 27, w: 290, z: 10, op: 0 }); await S.wait(60); S.put('map', { op: 1 });
      await S.say('tos', '지도에서 글자가 떨어졌어.<br>글자가 돌아오면 길도 보일 거야.', 'Las letras se cayeron del mapa.<br>Si vuelven, veremos el camino.');
      const H = [[.195, .45], [.785, .32], [.485, .73]], Q = [['니은', 'nieun', 'ㄴ'], ['미음', 'mieum', 'ㅁ'], ['기역', 'giyeok', 'ㄱ']];
      const bag = ['ㄴ', 'ㅁ', 'ㄱ', 'ㅅ'];
      for (let i = 0; i < 3; i++) { const q = Q[i]; S.show('tos', '이 이름의 글자를 올려 줘.', 'Pon la letra que se llama así.', [q[0], q[1]]); await S.task({ slots: [S.slot({ at: 'map', rx: H[i][0], ry: H[i][1], w: 56, h: 52, fs: 36, need: q[2] })], pieces: bag.filter((c) => Q.slice(0, i).every((x) => x[2] !== c)).map((c) => L(c)), say: q[0] }); }
      S.hush(); S.put('map', { img: M('ms-21-2') }); S.act('tos', 'joy'); await S.heal(.42); S.act('tos', 'point');
      await S.say('tos', '봐, 길이 나타났어!', '¡Mira, apareció el camino!');
      S.gone('map'); S.act('tos', 'stand'); await S.wait(300); await follow(S);
    },
    async '1-2'(S) {
      S.put('sign', { img: M('jr-m-seed-a'), x: 43, y: 33, w: 150, z: 6 }); S.put('fox', { act: 'fox', x: 79, y: 27, w: 118, z: 9, sh: 1, dry: 1, go: 1, pose: 'sad' }); S.put('bowl', { img: M('ms-21-4'), x: 56, y: 21, w: 82, z: 11, op: 0 });
      await enter(S, 17);
      await S.say('tos', '여우가 기운이 없네.<br>표지판의 이름을 읽어 주자.', 'El zorro está sin fuerzas.<br>Leamos el nombre del cartel.');
      S.show('tos', '이 글자는 어떤 소리일까?', '¿Cómo suena esta palabra?');
      await S.task({ slots: [S.slot({ at: 'sign', rx: .5, ry: .195, w: 126, h: 54, fs: 36, need: '여우', t: '여우', keep: 1 })], pieces: [V('여우', 'yeou'), V('오이', 'oi')], say: '여우' });
      S.put('fox', { dry: 0 }); await S.act('fox', 'oh'); S.put('bowl', { op: 1 }); await S.wait(650); S.act('fox', 'stand');
      await S.say('fox', '내 이름을 읽어 줬구나!', '¡Leíste mi nombre!');
      S.show('fox', '여기 있는 건 뭐야?', '¿Y esto qué es?');
      await S.task({ slots: [S.slot({ at: 'bowl', rx: .5, ry: 1.28, chip: 1, w: 92, h: 46, fs: 30, need: '우유', t: '우유', keep: 1 })], pieces: [V('우유', 'uyu'), V('아이', 'ai')], say: '우유' });
      S.hush(); S.put('bowl', { x: 71, y: 31, w: 60, op: 0, t: .6 }); await S.wait(420); S.gone('bowl'); S.act('fox', 'drink'); await S.wait(2300); await S.act('fox', 'jump'); await S.wait(250);
      S.act('fox', 'note');
      await S.say('fox', '이 수첩 받아.<br>읽은 글자는 써 봐야 네 것이 돼.', 'Toma esta libreta.<br>Lo que lees, al escribirlo, es tuyo.');
      S.hush(); S.act('fox', 'stand'); S.act('tos', 'joy'); await S.heal(.72); S.act('tos', 'stand'); await S.say('fox', '왼쪽 길이야. 따라와!', 'Es por la izquierda. ¡Sígueme!'); await follow(S);
    },
    async '1-3'(S) {
      S.put('br', { img: M('ms-13-1'), x: 55, y: 34, w: 300, z: 5 }); S.put('tree', { img: ART.tree, x: 84, y: 41, w: 120, z: 4, dry: 1 }); S.put('fox', { act: 'fox', x: 76, y: 21, w: 108, z: 12, sh: 1, go: 1, pose: 'sad' });
      await enter(S, 18);
      S.act('fox', 'stand'); await S.say('fox', '다리가 타 버렸어.<br>나무가 살아야 다리를 놓을 수 있어.', 'El puente se quemó.<br>Con un árbol vivo podemos repararlo.');
      S.show('fox', '글자 조각으로 만들어 줘.', 'Fórmala con las piezas.', ['나무', 'namu']);
      let b = S.blocks([{ w: '나', j: ['ㄴ', 'ㅏ'] }, { w: '무', j: ['ㅁ', 'ㅜ'], v: 'd' }], 45); await S.task({ slots: b.slots, pieces: ['ㄴ', 'ㅏ', 'ㅁ', 'ㅜ', 'ㅗ'].map((c) => L(c)), say: '나무' }); b.done(); S.vo('나무'); S.put('tree', { dry: 0 }); await S.wait(1400); b.off();
      S.show('fox', '이제 다리야.', 'Ahora, el puente.', ['다리', 'dari']);
      b = S.blocks([{ w: '다', j: ['ㄷ', 'ㅏ'] }, { w: '리', j: ['ㄹ', 'ㅣ'] }], 45); await S.task({ slots: b.slots, pieces: ['ㄷ', 'ㅏ', 'ㄹ', 'ㅣ', 'ㅂ'].map((c) => L(c)), say: '다리' }); b.done(); S.vo('다리'); await S.wait(1300); b.off();
      S.put('br', { img: M('ms-13-2') }); S.sfx('clack'); S.hush(); S.act('fox', 'jump'); S.act('tos', 'joy'); await S.heal(1.4, 2800); S.act('tos', 'stand');
      await S.say('fox', '됐다! 이제 건너자.', '¡Listo! Ya podemos cruzar.'); await follow(S);
    },
    async '2-1'(S) {
      S.put('el', { act: 'el', x: 64, y: 27, w: 176, z: 8, sh: 1, go: 1, pose: 'sleep' });
      await enter(S, 15);
      await S.say('tos', '코끼리가 길을 막고 있네.', 'Un elefante tapa el camino.');
      S.show('tos', '뭐라고 쓰여 있지?<br>비슷한 두 소리를 잘 들어 봐.', '¿Qué dice ahí?<br>Escucha bien, suenan parecido.');
      let s = S.slot({ at: 'el', rx: .5, ry: .2, w: 104, chip: 1, h: 54, fs: 36, need: '자요', t: '자요', keep: 1 }); await S.task({ slots: [s], pieces: [V('자요', 'jayo'), V('짜요', 'jjayo')], say: '자요' }); s.el.remove();
      await S.say('tos', '아, 자는 거구나.<br>이름을 부르면 일어날까?', 'Ah, está durmiendo.<br>¿Y si lo llamamos por su nombre?');
      S.show('tos', '이름은 어떤 소리일까?', '¿Cómo suena su nombre?');
      s = S.slot({ at: 'el', rx: .5, ry: .2, w: 136, chip: 1, h: 54, fs: 36, need: '코끼리', t: '코끼리', keep: 1 }); await S.task({ slots: [s], pieces: [V('코끼리', 'kokkiri'), V('토끼', 'tokki')], say: '코끼리' }); s.el.remove();
      S.hush(); await S.act('el', 'wake'); await S.wait(200);
      await S.say('el', '잘 잤다! 어디까지 가?', '¡Qué bien dormí! ¿A dónde van?');
      S.hush(); S.act('el', 'joy'); await S.heal(.42); S.act('el', 'stand'); await S.say('el', '내 등에 타. 멀리까지 보여.', 'Suban a mi espalda.<br>Desde aquí se ve lejos.');
      await S.act('tos', 'jump'); await follow(S);
    },
    async '2-2'(S) {
            S.put('g1', { html: S.reeds(1), x: 8, y: 26, w: 176, z: 4 }); S.put('g2', { html: S.reeds(1), x: 50, y: 29, w: 190, z: 3 }); S.put('g3', { html: S.reeds(1), x: 93, y: 26, w: 176, z: 4 });
      S.put('bird', { act: 'bird', x: 78, y: 37, w: 96, z: 9 }); S.put('ap', { img: ART.apple, x: 47, y: 42, w: 66, z: 8, dry: 1 });
      await enter(S, 16);
      await S.say('tos', '풀이 너무 높아서 앞이 안 보여.', 'La hierba es muy alta.<br>No se ve nada.');
      S.show('tos', '저기 앉은 친구는 누구지?', '¿Quién está ahí sentado?');
      let s = S.slot({ at: 'bird', rx: .5, ry: 1.24, chip: 1, w: 66, h: 52, fs: 36, need: '새', t: '새', keep: 1 }); await S.task({ slots: [s], pieces: [V('새', 'sae'), V('소', 'so')], say: '새' });
      await S.say('bird', 'ㅗ와 ㅏ를 붙이면 ㅘ가 돼.<br>그럼 이건 뭘까?', 'ㅗ y ㅏ juntas forman ㅘ.<br>Entonces, ¿qué dice aquí?');
      S.show('bird', 'ㅘ를 잘 보고 골라 봐.', 'Fíjate en ㅘ y elige.');
      s = S.slot({ at: 'ap', rx: .5, ry: 1.36, chip: 1, w: 94, h: 52, fs: 34, need: '사과', t: '사과', keep: 1 }); await S.task({ slots: [s], pieces: [V('사과', 'sagwa'), V('사자', 'saja')], say: '사과' }); S.put('ap', { dry: 0 });
      await S.say('bird', '위에서 보면 길이 보여.<br>내가 알려 줄게.', 'Desde arriba se ve el camino.<br>Yo los guío.');
      S.hush(); S.A.bird.querySelectorAll('.sl').forEach((e) => e.remove()); S.walk('bird', 60, { y: 62, v: 170, keep: 1 }); S.gone('ap'); S.put('g1', { html: S.reeds(0), x: -14, y: 24, t: 1.8 }); S.put('g3', { html: S.reeds(0), x: 114, y: 24, t: 1.8 }); S.put('g2', { html: S.reeds(0), x: 52, y: 6, op: 0, t: 1.8 });
      await S.heal(.72); S.put('bird', { go: 1 }); await follow(S);
    },
    async '2-3'(S) {
      S.put('gate', { img: M('ms-13-3'), x: 55, y: 32, w: 300, z: 5, dry: 1 }); S.put('mag', { act: 'mag', x: 80, y: 21, w: 90, z: 10, dry: 1 });
      await enter(S, 17);
      await S.say('tos', '덩굴이 길을 막았어.<br>저 친구를 불러 보자.', 'Las enredaderas cierran el paso.<br>Llamemos a ese amigo.');
      S.show('tos', '이름을 만들어 줘.', 'Forma su nombre.', ['까치', 'kkachi']);
      let b = S.blocks([{ w: '까', j: ['ㄲ', 'ㅏ'] }, { w: '치', j: ['ㅊ', 'ㅣ'] }], 45, 48); await S.task({ slots: b.slots, pieces: ['ㄲ', 'ㅏ', 'ㅊ', 'ㅣ', 'ㄱ'].map((c) => L(c)), say: '까치' }); b.done(); S.vo('까치'); S.put('mag', { dry: 0 }); await S.wait(1300); b.off();
      await S.say('mag', '나 불렀어?<br>뭐가 필요해?', '¿Me llamaron?<br>¿Qué necesitan?');
      S.show('tos', '덩굴을 자를 것이 필요해.', 'Algo para cortar las ramas.', ['가위', 'gawi']);
      b = S.blocks([{ w: '가', j: ['ㄱ', 'ㅏ'] }, { w: '위', j: ['ㅇ', 'ㅟ'], v: 'x' }], 45, 48); await S.task({ slots: b.slots, pieces: ['ㄱ', 'ㅏ', 'ㅇ', 'ㅟ', 'ㅢ'].map((c) => L(c)), say: '가위' }); b.done(); S.vo('가위'); await S.wait(1300); b.off();
      await S.say('mag', '가위? 그거라면 내 둥지에 있어!', '¿Tijeras? ¡Tengo unas en mi nido!');
      S.hush(); await S.walk('mag', 60, { y: 47, keep: 1 }); await S.walk('mag', 56, { y: 48, v: 26, keep: 1 }); S.sfx('clack'); await S.wait(250); S.sfx('clack'); S.put('gate', { img: M('ms-13-4'), dry: 0 }); S.act('tos', 'joy'); await S.heal(1.4, 2800); S.act('tos', 'stand'); await S.walk('mag', 80, { y: 21 }); S.act('mag', 'joy'); await S.wait(500); S.act('mag', 'stand');
      await S.say('mag', '자, 길이 열렸어.', 'Listo, el paso está abierto.'); S.put('mag', { go: 1 }); await follow(S);
    },
    async '3-1'(S) {
      S.night(1); S.put('w1', { html: '<i></i>', x: 40, y: 58, w: 96, z: 6 }); S.put('bowl', { img: M('ms-21-5'), x: 72, y: 22, w: 112, z: 9 });
      await enter(S, 17);
      await S.say('tos', '해가 졌어. 너무 깜깜해.', 'Se hizo de noche.<br>Está muy oscuro.');
      await S.say('tos', '글자 아래가 비어 있네.<br>그 자리가 받침이야.', 'A estas letras les falta algo abajo.<br>Ese lugar se llama batchim.');
      S.show('tos', '하늘에 떠야 할 것은?', '¿Qué falta en el cielo?', ['달', 'dal']);
      let b = S.blocks([{ w: '달', j: ['=ㄷ', '=ㅏ', 'ㄹ'], v: 'rf' }], 44); await S.task({ slots: b.slots, pieces: ['ㄹ', 'ㅂ', 'ㄴ'].map((c) => L(c)), say: '달' }); b.done(); S.vo('달'); await S.wait(1000); b.off();
      S.put('moon', { img: ART.moon, x: 80, y: 50, w: 74, z: 2, op: 0 }); await S.wait(60); S.put('moon', { op: 1, y: 60, t: 1.6 }); S.night(.62); await S.wait(1400);
      S.show('tos', '배도 고프다. 그릇에는?', 'Y qué hambre. ¿Qué va en el tazón?', ['밥', 'bap']);
      b = S.blocks([{ w: '밥', j: ['=ㅂ', '=ㅏ', 'ㅂ'], v: 'rf' }], 44); await S.task({ slots: b.slots, pieces: ['ㅂ', 'ㅇ', 'ㄴ'].map((c) => L(c)), say: '밥' }); b.done(); S.vo('밥'); S.put('bowl', { img: M('ms-21-6') }); await S.wait(1200); b.off();
      await S.say('tos', '아래에 한 글자가 더 있었네.', 'Había una letra más abajo.');
      S.hush(); S.act('tos', 'eat'); S.put('fox', { act: 'fox', x: 128, y: 27, w: 104, z: 8, sh: 1 }); await S.wait(300); await S.walk('fox', 50); await S.heal(.42);
      await S.say('fox', '다 같이 먹고 좀 쉬자.', 'Comamos juntos y descansemos.'); S.hush(); S.act('fox', 'drink'); await S.wait(1700);
    },
    async '3-2'(S) {
      S.night(.62); S.put('moon', { img: ART.moon, x: 40, y: 58, w: 64, z: 2 }); S.put('hen', { act: 'hen', x: 72, y: 32, w: 112, z: 8, sh: 1, dry: 1, pose: 'sleep' }); S.put('soil', { html: '<svg viewBox="0 0 160 60"><path d="M6 54Q14 22 48 26Q70 6 98 22Q140 18 154 54Z" fill="#B98A5E" stroke="#5B3A24" stroke-width="3.500" stroke-linejoin="round"/><path d="M40 40h12M78 32h14M112 42h10" stroke="#8F6440" stroke-width="4" stroke-linecap="round"/></svg>', x: 44, y: 24, w: 120, z: 9 });
      await enter(S, 15);
      await S.say('tos', '아무리 기다려도 아침이 안 와.', 'Esperamos y esperamos,<br>pero no amanece.');
      S.show('tos', '받침이 두 개야.<br>어떤 소리가 날까?', 'Hay dos letras abajo.<br>¿Cómo sonará?');
      let s = S.slot({ at: 'hen', rx: .5, ry: -.2, chip: 1, w: 74, h: 58, fs: 40, need: '닭', t: '닭', keep: 1 }); await S.task({ slots: [s], pieces: [V('닭', 'dak'), V('달', 'dal')], say: '닭' }); S.put('hen', { dry: 0 }); S.act('hen', 'stand');
      await S.say('hen', '받침이 둘이어도 소리는 하나야.', 'Aunque haya dos letras,<br>solo suena una.');
      s.el.remove(); S.show('hen', '그럼 이것도 읽어 볼래?', '¿Y esta? ¿La lees?');
      s = S.slot({ at: 'soil', rx: .5, ry: -.55, chip: 1, w: 74, h: 58, fs: 40, need: '흙', t: '흙', keep: 1 }); await S.task({ slots: [s], pieces: [V('흙', 'heuk'), V('흘', 'heul')], say: '흙' }); s.el.remove();
      S.hush(); S.act('hen', 'crow'); await S.wait(640); S.sfx('chirp'); await S.wait(900); S.gone('moon'); S.night(0); await S.heal(.72, 3000);
      S.put('spr', { img: B('e74fce9671580ec2e7672c0f389c5007'), x: 44, y: 24.5, w: 96, z: 10, op: 0 }); S.gone('soil'); await S.wait(60); S.put('spr', { op: 1 });
      S.act('hen', 'stand'); await S.say('hen', '아침이다! 흙에서 싹도 났네.', '¡Ya es de día!<br>Y salió un brote.'); S.put('hen', { go: 1 }); await follow(S);
    },
    async '3-3'(S) {
      const W3 = [['꽃', 'kkot', 34, 24], ['꽃이', 'kkochi', 60, 29], ['꽃을', 'kkocheul', 86, 24]];
      W3.forEach((w, i) => S.put('f' + i, { html: S.flower(0, 1), x: w[2], y: w[3], w: 74, z: 8 }));
      await enter(S, 12);
      await S.say('tos', '꽃길이 시들었어.<br>이름을 읽으면 다시 필 거야.', 'El camino de flores se marchitó.<br>Si lees, volverá a florecer.');
      await S.say('tos', '뒤에 ‘이’가 오면<br>받침 소리가 넘어가.', 'Si sigue una vocal, el batchim se une a ella.', ['꽃이', '[꼬치]']);
      S.show('tos', '같은 소리의 꽃에 올려 줘.', 'Pon cada sonido en su flor.');
      const sl = W3.map((w, i) => S.slot({ at: 'f' + i, rx: .5, ry: 1.22, chip: 1, w: 74, h: 48, fs: 32, need: w[0], t: w[0], keep: 1 }));
      await S.task({ slots: sl, pieces: W3.map((w) => V(w[0], w[1])), good: (p) => { const i = W3.findIndex((w) => w[0] === p.key); const e = S.A['f' + i]; const svg = e.querySelector('svg'); if (svg) svg.outerHTML = S.flower(1, 0); } });
      S.hush(); S.act('tos', 'joy'); await S.heal(1.4, 2800); S.act('tos', 'point'); await S.say('tos', '마을까지 꽃길이야!', '¡Flores hasta el pueblo!'); await follow(S);
    },
    async '4-1'(S) {
      S.put('tub', { img: M('ms-13-5'), x: 46, y: 41, w: 150, z: 6 }); S.put('pit', { img: ART.fire, x: 84, y: 45, w: 72, z: 6 }); S.put('gr', { img: ART.grass, x: 62, y: 28, w: 104, z: 7, dry: 1 });
      await enter(S, 15);
      await S.say('tos', '마을이다! 그런데 이름표가 이상해.<br>첫 글자가 섞였나 봐.', '¡El pueblo! Pero los letreros están raros.<br>Se mezclaron las primeras letras.');
      S.show('tos', '첫 글자를 찾아 줘.', 'Busca la primera letra.');
      const X = [['tub', 'ㅁ', 'ㅜㄹ', '물', .5, .56], ['pit', 'ㅂ', 'ㅜㄹ', '불', .5, 1.52], ['gr', 'ㅍ', 'ㅜㄹ', '풀', .5, 1.42]], bs = X.map((x) => { const q = D.createElement('div'); q.className = 'bl'; q.style.cssText = `left:50%;top:${x[5] * 100}%;z-index:21`; q.innerHTML = `<div class="bx" style="width:calc(var(--u)*78);height:calc(var(--u)*82);border-radius:calc(var(--u)*15)"><span class="wh" style="font-size:calc(var(--u)*50)">${x[3]}</span><span class="fx jm" style="left:50%;top:55%;font-size:calc(var(--u)*27)">ㅜ</span><span class="fx jm" style="left:50%;top:82%;font-size:calc(var(--u)*27)">ㄹ</span></div>`; S.A[x[0]].appendChild(q); return S.slot({ host: q.firstChild, rx: .5, ry: .22, w: 46, h: 28, fs: 25, need: x[1] }); }); bs.forEach((s) => s.el.classList.add('jm'));
      let played = 0;
      await S.task({ slots: bs, pieces: ['ㅁ', 'ㅂ', 'ㅍ'].map((c) => L(c)), good: (p, s) => { const i = bs.indexOf(s); s.el.parentNode.classList.add('dn'); S.vo(X[i][3]); if (i === 2) S.put('gr', { dry: 0 }); }, bad: (p, s) => { if (p.key === 'ㅂ' && s.need === 'ㅍ' && !played) { played = 1; S.vo('불'); S.put('gr', { img: ART.fire }); S.act('tos', 'oh'); S.show('tos', '앗, 화단에 불이야! 물, 물!', '¡Ay, fuego en las plantas! ¡Agua!'); setTimeout(() => { S.put('gr', { img: ART.grass }); S.act('tos', 'stand'); S.show('tos', '휴. 다시 골라 줘.', 'Uf. Elige otra vez.'); }, 2300); return true; } return false; } });
      await S.wait(700); S.hush(); await S.heal(.42); await S.say('tos', '첫 글자만 다르네.', 'En español también pasa:<br>gato, pato.'); await S.say('tos', '이제 화단에 물을 줄 수 있겠다.', 'Ahora sí podemos regar las plantas.'); await follow(S);
    },
    async '4-2'(S) {
      S.put('bd', { img: M('ms-21-3'), x: 62, y: 27, w: 250, z: 6 });
      await enter(S, 14);
      await S.say('tos', '배고프다. 뭐가 있나 볼까?', 'Tengo hambre. ¿Qué hay?');
      const line = (y, html) => { const e = D.createElement('div'); e.className = 'sl'; e.style.cssText = `left:47%;top:${y}%;font-size:calc(var(--u)*25);gap:calc(var(--u)*3);cursor:default`; e.innerHTML = html; S.A.bd.appendChild(e); return e; };
      const a = line(41, '<span class="q" style="position:relative;display:inline-block;width:calc(var(--u)*40);height:calc(var(--u)*42)"></span><span>기 구이</span>'), c = line(64, '<span class="q" style="position:relative;display:inline-block;width:calc(var(--u)*40);height:calc(var(--u)*42)"></span><span>수프</span>');
      const sa = S.slot({ host: a.querySelector('.q'), rx: .5, ry: .5, w: 40, h: 42, fs: 26, need: '고', t: '모' }), sc = S.slot({ host: c.querySelector('.q'), rx: .5, ry: .5, w: 40, h: 42, fs: 26, need: '닭', t: '달' });
      S.put('mos', { img: ART.mos, x: 84, y: 62, w: 56, z: 12, hop: 1, t: 2.4 }); await S.wait(300); S.put('mos', { x: 40, y: 66 });
      await S.say('tos', '모기 구이? 달 수프?<br>나는 모기는 안 먹을래.', '¿Mosquito asado? ¿Sopa de luna?<br>Yo no como mosquitos.');
      S.show('tos', '한 글자씩 바꿔서 고쳐 줘.', 'Cambia una sílaba en cada plato.');
      await S.task({ slots: [sa, sc], pieces: [Y('고'), Y('닭'), Y('포')], good: (p) => { if (p.key === '고') { S.vo('고기'); S.put('mos', { x: 130, y: 76 }); } else S.vo('닭'); } });
      S.show('tos', '이제 골라 봐. 뭐 먹을래?', '¡Listo! ¿Qué quieres comer?');
      const i = await S.choose([{ t: '고기 구이', img: ART.meat, cls: 'p' }, { t: '닭 수프', img: M('ms-21-5'), cls: 'p' }]); S.vo(i ? '닭' : '고기');
      S.put('dish', { img: i ? M('ms-21-4') : ART.meat, x: 40, y: 18, w: 96, z: 13, op: 0 }); await S.wait(60); S.put('dish', { op: 1 }); S.hush(); S.act('tos', 'joy'); await S.heal(.72); S.act('tos', 'stand');
      await S.say('tos', '맛있겠다. 잘 먹겠습니다!', '¡Qué rico! ¡Buen provecho!'); S.gone('dish'); S.hush(); if (i) { S.act('tos', 'eat'); await S.wait(1500); } await S.act('tos', 'jump'); await S.wait(250); await follow(S);
    },
    async '4-3'(S) {
      S.put('sg', { img: M('ms-13-6'), x: 50, y: 39.5, w: 320, z: 4 });
      S.put('fox', { act: 'fox', x: 35, y: 27, w: 80, z: 10, sh: 1 }); S.put('el', { act: 'el', x: 55, y: 29, w: 98, z: 7, sh: 1 }); S.put('bird', { act: 'bird', x: 74, y: 27, w: 62, z: 9, sh: 1 }); S.put('mag', { act: 'mag', x: 91, y: 28, w: 62, z: 8, sh: 1 });
      await enter(S, 13);
      await S.say('tos', '우리 마을이야.<br>다들 와 있었네!', 'Es nuestro pueblo.<br>¡Ya están todos aquí!');
      S.show('fox', '우리가 뭐라고 하는지 읽어 줘.', 'Lee lo que te decimos.');
      let s = S.slot({ at: 'fox', rx: .9, ry: -.3, chip: 1, w: 150, h: 48, fs: 27, need: '안녕하세요', t: '안녕하세요', keep: 1 }); await S.task({ slots: [s], pieces: [V('안녕하세요', 'annyeong<br>haseyo'), V('감사합니다', 'gamsa<br>hamnida')], say: '안녕하세요' }); s.el.remove(); S.act('fox', 'jump');
      S.show('el', '나도 할 말이 있어.', 'Yo también quiero decir algo.');
      s = S.slot({ at: 'el', rx: .5, ry: -.22, chip: 1, w: 150, h: 48, fs: 27, need: '감사합니다', t: '감사합니다', keep: 1 }); await S.task({ slots: [s], pieces: [V('감사합니다', 'gamsa<br>hamnida'), V('안녕하세요', 'annyeong<br>haseyo')], say: '감사합니다' }); s.el.remove(); S.act('el', 'joy');
      await S.say('bird', '글자를 하나씩 모아 왔어.<br>마을 이름을 완성해 줘.', 'Cada uno trajo una sílaba.<br>Completa el nombre del pueblo.');
      S.show('bird', '한글이 사는 나라, 한글나라!', '¡El país del hangul!', ['한글나라', 'hangeul nara']);
      const N = ['한', '글', '나', '라'], sl = N.map((c, i) => S.slot({ at: 'sg', rx: .26 + i * .16, ry: .61, w: 46, h: 50, fs: 38, need: c })); await S.task({ slots: sl, pieces: N.map((c) => Y(c)), good: (p) => S.vo(p.key) });
      S.hush(); S.put('hen', { act: 'hen', x: 120, y: 15, w: 100, z: 13, sh: 1 }); await S.walk('hen', 60);
      S.act('mag', 'joy'); S.act('el', 'joy'); S.act('tos', 'jump').then(() => S.act('tos', 'wave')); setTimeout(() => S.act('fox', 'jump').then(() => S.act('fox', 'joy')), 260); S.sfx('bell'); await S.heal(1.4, 3200); S.act('tos', 'stand');
      await S.say('tos', '안녕하세요. 다녀왔습니다!', '¡Hola a todos! ¡Ya volvimos!'); S.put('home', { img: ART.home, x: 50, y: 50.5, w: 24, z: 2, op: 0 });
      await S.say('hen', '네가 읽어 줘서<br>우리 모두 깨어났어.', 'Despertamos todos<br>porque tú leíste.');
    },
  };

  /* ---- 새싹 「산꼭대기 샘」 ---- 시나리오: Docs "새싹 · 꽃잎 에피소드 시나리오" (12/27 15:43 사장님: 1화부터) */
  const K = (t, key) => ({ t, k: 'w', key: key || t });
  const climb = async (S, first, second) => { S.hush(); S.up(first, 60, { x: first === 'deer' ? 53 : 47, fade: 1 }); await S.wait(650); await S.up(second, 56, { x: second === 'deer' ? 53 : 47, fade: 1 }); };
  const NUM = ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
  const LAND = [['멕시코', 'México'], ['콜롬비아', 'Colombia'], ['페루', 'Perú'], ['아르헨티나', 'Argentina'], ['스페인', 'España'], ['칠레', 'Chile'], ['에콰도르', 'Ecuador'], ['베네수엘라', 'Venezuela'], ['과테말라', 'Guatemala'], ['볼리비아', 'Bolivia'], ['코스타리카', 'Costa Rica'], ['우루과이', 'Uruguay'], ['파라과이', 'Paraguay'], ['온두라스', 'Honduras'], ['엘살바도르', 'El Salvador'], ['니카라과', 'Nicaragua'], ['파나마', 'Panamá'], ['쿠바', 'Cuba'], ['푸에르토리코', 'Puerto Rico'], ['미국', 'EE. UU.']];
  const JOB = [['학생이에요', 'estudiante'], ['회사원이에요', 'empleado/a'], ['선생님이에요', 'profesor/a'], ['간호사예요', 'enfermero/a']];
  const SPROUT = {
    async 's1-1'(S) {
      await S.title(S.T('한글란디아 탐험', 'Aventura en Hangulandia'), S.T('산꼭대기 샘', 'El manantial de la cima'));
      await enter(S, 24);
      await S.say('tos', '꼭대기 샘이 막혔대.<br>올라가 보자.', 'Dicen que el manantial de la cima está tapado. ¡Subamos!');
      S.hush(); await S.wait(300); S.act('tos', 'hear');
      await S.say('', '산 위에서 목소리가 들려요.', 'Se oye una voz desde la montaña.', ['누구세요?', 'nuguseyo']);
      await S.say('tos', '방금 들었어? 누가 있나 봐.', '¿Oíste? Hay alguien.');
      S.hush(); S.act('tos', 'stand'); S.put('deer', { act: 'deer', x: 122, y: 17, w: 112, z: 11, sh: 1 }); await S.walk('deer', 70);
      S.act('deer', 'oh'); await S.wait(650); await S.shy('deer', 80, 900);
      await S.say('deer', '저, 저기…', 'Eh… ¿quién es?', ['누구세요?', 'nuguseyo']);
      S.show('tos', '이름을 말해 주면 안 무서울 거야.', 'Si le digo mi nombre, no tendrá miedo.');
      const w = S.line(['저는 토순이', { need: '예요', w: 66 }, '.'], 43, 20);
      await S.task({ slots: w.slots, pieces: [K('예요'), K('이에요')], bad: () => { S.act('deer', 'oh'); setTimeout(() => S.act('deer', 'shy'), 1100); S.show('tos', '‘이’로 끝나니까…', '"토순이" termina en vocal…'); return true; } });
      S.vo('저는 토순이예요'); S.mean(w, '저는 토순이예요'); await S.rest(2800); await w.off(); S.hush(); S.act('deer', 'stand'); await S.wait(250); await S.walk('deer', 72);
      await S.say('deer', '토순이? 난 사슴이야.<br>아까는 무서워서 그랬어.', '¿Tosuni? Yo soy el ciervo.<br>Antes tenía miedo.');
      await S.say('tos', '산 위에서도 “누구세요?” 했는데,<br>너였어?', 'Allá arriba también preguntaron eso. ¿Eras tú?');
      await S.say('deer', '아니. 난 여기 있었는데?', 'No. Yo estaba aquí.');
      await S.act('deer', 'give'); await S.say('deer', '이거, 메아리 나팔이야.<br>난 겁나서 못 불었어.', 'Es el cuerno del eco.<br>A mí me daba miedo tocarlo.');
      S.hush(); S.put('horn', { img: M('ep-s1-horn'), x: 58, y: 24, w: 44, z: 13, op: 0 }); await S.wait(60); S.act('deer', 'stand'); S.put('horn', { op: 1, t: .6 }); await S.wait(120); S.put('horn', { x: 34, y: 25 }); await S.wait(620); S.gone('horn'); S.act('tos', 'hold');
      await S.say('deer', '네가 불어 줘.', 'Tócalo tú.');
      S.hush(); S.act('deer', 'joy'); await S.heal(.42); await S.say('tos', '고마워! 같이 올라가자.', '¡Gracias! Subamos juntos.'); await climb(S, 'tos', 'deer');
    },
    async 's1-2'(S) {
      S.put('st', { img: M('ep-s1-stump-0'), x: 11, y: 26, w: 108, z: 6 }); S.put('log', { img: M('ep-s1-log'), x: 53, y: 30, w: 292, z: 7 });
      S.put('deer', { act: 'deer', x: 82, y: 15, w: 112, z: 11, sh: 1 }); await enter(S, 23);
      await S.say('tos', '나무가 계단을 막았네.', 'Un árbol tapa la escalera.');
      await S.say('deer', '오래 산 나무야.<br>몇 살일까?', 'Vivió mucho tiempo.<br>¿Cuántos años tendrá?');
      S.act('tos', 'count'); S.show('tos', '나이테를 하나씩 눌러서 세 보자.', 'Toca los anillos y cuéntalos.');
      await S.rings(NUM); S.act('tos', 'stand');
      S.show('deer', '그럼 몇 살이야?', 'Entonces, ¿cuántos años tiene?');
      const w = S.line(['이 나무는 ', { need: '열 살', w: 84 }, '이에요.'], 43, 20);
      await S.task({ slots: w.slots, pieces: [K('열 살'), K('십 살')], bad: () => { S.act('deer', 'oh'); setTimeout(() => S.act('deer', 'stand'), 1100); S.show('deer', '하나, 둘, 셋… 열이었잖아.', 'Contamos: hana, dul, set… yeol.'); return true; } });
      S.vo('이 나무는 열 살이에요'); S.mean(w, '이 나무는 열 살이에요'); await S.rest(2800); await w.off();
      await S.say('tos', '열 살이구나. 옆으로 옮겨 주자.', 'Diez años. Vamos a moverlo a un lado.');
      S.hush(); S.put('tos', { z: 12 }); await S.walk('tos', 36); S.act('tos', 'push'); await S.wait(420); S.sfx('clack'); const lg = S.A.log; lg.style.transition = 'left 1.5s ease-in-out,bottom 1.5s ease-in-out,rotate 1.5s ease-in-out,scale 1.5s ease-in-out'; S.act('deer', 'oh'); S.walk('deer', 69); S.put('log', { x: 85, y: 21, z: 4 }); lg.style.rotate = '58deg'; lg.style.scale = '.8'; await S.wait(1650); S.act('tos', 'stand');
      S.put('st', { img: M('ep-s1-stump-1') }); S.act('deer', 'joy'); await S.heal(.72);
      await S.say('deer', '봐, 새순이 났어!', '¡Mira, un brote nuevo!');
      await S.say('tos', '쓰러진 나무는 난간이 됐네.', 'Y el árbol caído ahora es un barandal.'); await climb(S, 'tos', 'deer');
    },
    async 's1-3'(S) {
      S.put('deer', { act: 'deer', x: 74, y: 26, w: 108, z: 11, sh: 1 }); await enter(S, 24, 28);
      await S.say('deer', '그런데… 저기 누가 또 있어.', 'Oye… ahí hay alguien más.');
      S.act('deer', 'you'); await S.say('deer', '너 말이야. 화면 밖에 있는 너!', 'Sí, tú. ¡Quien está fuera de la pantalla!');
      S.act('tos', 'you'); S.show('deer', '넌 어느 나라 사람이야?', '¿De qué país eres?');
      let pg = 0, c = null; while (!c) { const g = LAND.slice(pg * 4, pg * 4 + 4), i = await S.choose(g.map((x) => ({ t: x[0] + '<small>' + x[1] + '</small>' })).concat([{ t: S.T('다른 나라', 'Otro país'), cls: 'mo' }]), 1); if (i < 4) c = g[i]; else pg = (pg + 1) % 5; }
      const a = '저는 ' + c[0] + ' 사람이에요'; let w = S.line([a + '.'], 39, 24); S.vo(a); S.mean(w, a, 'Soy de ' + c[1] + '.'); await S.rest(3000); await w.off(); S.act('deer', 'stand');
      S.show('deer', '우아, 멀리서 왔네.<br>무슨 일을 해?', '¡Vienes de lejos!<br>¿A qué te dedicas?');
      const j = JOB[await S.choose(JOB.map((x) => ({ t: x[0].replace(/이?에요$|예요$/, '') + '<small>' + x[1] + '</small>' })), 1)], b = '저는 ' + j[0];
      w = S.line([b + '.'], 39, 24); S.vo(b); S.mean(w, b, 'Soy ' + j[1] + '.'); await S.rest(3000); await w.off(); S.act('tos', 'stand');
      S.act('deer', 'joy'); await S.say('deer', '이제 셋 다 아는 사이네!', '¡Ahora ya nos conocemos los tres!');
      S.act('deer', 'stand'); await S.say('deer', '나팔 불어 볼래?', '¿Tocamos el cuerno?');
      S.hush(); S.sfx('bell'); await S.act('tos', 'blow'); await S.wait(300);
      await S.say('', '위에서 누가 대답해요.', 'Alguien responde desde arriba.', ['가방은 어디에 있어요?', 'gabangeun eodie isseoyo']);
      S.act('tos', 'stand'); await S.say('tos', '누가 가방을 잃어버렸나 봐.', 'Parece que alguien perdió su bolso.');
      S.hush(); await S.heal(1.4, 3000); S.act('deer', 'joy'); await S.say('deer', '이번엔 내가 앞장설게!', '¡Esta vez voy yo primero!'); await climb(S, 'deer', 'tos');
    },
  };
  const EP = Object.assign({}, SEED, SPROUT); /* 새싹 1화도 학생용 앱에(2026-12-27 16:39 사장님 "시험판에만 있는 거 앱에 다 적용") */
  /* 새싹 2~8화 · 꽃잎은 그 뒤에 만들어 사장님 확인 전 + 녹음 전: 시험 앱에만. 확인되면 add의 prod 줄을 지움 */
  let prod = false; try { prod = (W.HL || W.parent.HL).channel === 'prod'; } catch (e) {}
  W.HLTrek = { open, BK, IDS: Object.keys(EP), has: (id) => !!EP[id], K, climb, enter, follow,
    /* 다른 파일의 이야기 더하기(trek-ss.js · trek-ge.js) */ add(eps, bk, mean) { if (prod) return; addMean(mean || {}); Object.assign(EP, eps); Object.assign(BK, bk); W.HLTrek.IDS = Object.keys(EP); } };
})();
