/* ---------- router ---------- */

/* 2026-12-24 율미: 휴대폰 왼쪽 메뉴 기둥 아래 빈 칸 쓰기 — 기둥 옆 줄만 비켜 두고, 기둥보다 아래에서 시작하는 칸은 화면 폭을 다 써요 */
function railFit(){var w=document.querySelector('.main');if(!w)return;
  var all=w.querySelectorAll('.rl');for(var i=0;i<all.length;i++)all[i].classList.remove('rl');
  var r=document.querySelector('.rail');if(!r||!r.offsetWidth||r.offsetWidth>r.offsetHeight||document.body.classList.contains('fsm'))return;
  var bot=r.getBoundingClientRect().bottom+window.scrollY+10;
  var walk=function(box,dep){[].forEach.call(box.children,function(c){if(c.offsetParent===null&&getComputedStyle(c).position!=='fixed')return;var cs=getComputedStyle(c);if(cs.position==='fixed'||cs.position==='absolute')return;
    var b=c.getBoundingClientRect(),top=b.top+window.scrollY,btm=b.bottom+window.scrollY;if(top>=bot||b.height===0)return;
    /* 2026-12-24 점검: 배경·테두리가 있는 칸(카드)은 통째로 비켜요 — 안쪽만 밀리면 머리 띠가 비거나 QR 크기가 달라져요 */
    var card=(cs.backgroundColor!=='rgba(0, 0, 0, 0)'||cs.backgroundImage!=='none'||parseFloat(cs.borderTopWidth)>0)&&b.height<window.innerHeight*1.2;
    if(!card&&btm-bot>140&&dep<4&&c.children.length>1&&!/^(P|H1|H2|H3|A|BUTTON|IMG|NAV|UL)$/.test(c.tagName))walk(c,dep+1);else c.classList.add('rl');});};
  walk(w,0);}
window.addEventListener('resize',function(){setTimeout(railFit,60);});
/* 2026-12-25 율미: 휴대폰 위 메뉴 줄 — 아래로 내리면 숨기, 올리면 보이기 (맨 위 80px 안에서는 늘 보여요) */
(function(){var last=0,acc=0,tk=0;function on(){tk=0;var y=window.scrollY||0,d=y-last;last=y;
  if(window.innerWidth>760||y<80){acc=0;document.body.classList.remove('railhide');return;}
  if((d>0)!==(acc>0))acc=0;acc+=d;
  if(acc>24)document.body.classList.add('railhide');else if(acc<-12)document.body.classList.remove('railhide');}
  window.addEventListener('scroll',function(){if(!tk){tk=1;requestAnimationFrame(on);}},{passive:true});
  window.addEventListener('hashchange',function(){last=0;acc=0;document.body.classList.remove('railhide');});})();
