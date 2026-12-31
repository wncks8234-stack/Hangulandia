
/* no pinch / double-tap / ctrl-wheel zoom anywhere in the app */
function noZoom(doc){
  try {
    var pv = function(e){ e.preventDefault(); };
    doc.addEventListener('gesturestart', pv, {passive:false});
    doc.addEventListener('gesturechange', pv, {passive:false});
    doc.addEventListener('gestureend', pv, {passive:false});
    doc.addEventListener('touchmove', function(e){ if (e.touches && e.touches.length > 1) e.preventDefault(); }, {passive:false});
    doc.addEventListener('wheel', function(e){ if (e.ctrlKey) e.preventDefault(); }, {passive:false});
    var st = doc.createElement('style'); st.textContent = 'html,body{touch-action:manipulation;-webkit-text-size-adjust:100%;text-size-adjust:100%}';
    (doc.head || doc.documentElement).appendChild(st);
  } catch(e){}
}
noZoom(document);
/* Hangulandia shell: keeps one persistent document so background music never restarts between screens */
(function(){
  var W = window, LS = W.localStorage;
  var isOn = function(){ try { return LS.getItem('yoolmi-bgm') !== '0'; } catch(e){ return true; } };
  var ac = null, buf = null, P = null, loading = null;
  /* volume: three steps each for music and effects; music ducks while a Korean voice is speaking */
  var VOLB = { '1': 0.16, '2': 0.35, '3': 0.6 }, VOLS = { '1': 0.45, '2': 1, '3': 1.5 };
  var v100 = function(k){ var n = parseInt(LS.getItem(k), 10); return (n >= 0 && n <= 100) ? n / 100 : -1; };  /* owner 2026-12-13: settings sliders (0-100) win over the old 3 steps */
  var bgmVol = function(){ try { var n = v100('yoolmi-bgm-v100'); if (n >= 0) return 0.7 * Math.pow(n, 1.3); return VOLB[LS.getItem('yoolmi-bgm-vol') || '2'] || 0.35; } catch(e){ return 0.35; } };
  var sfxVol = function(){ try { var n = v100('yoolmi-sfx-v100'); if (n >= 0) return n <= 0.58 ? 2 * Math.pow(n, 1.3) : 0.985 + (n - 0.58) * 1.226; /* 2026-12-27: 가장 크게 해도 말소리를 넘지 않게 (예전 2배 → 1.5배) */ return VOLS[LS.getItem('yoolmi-sfx-vol') || '2'] || 1; } catch(e){ return 1; } };
  var duckOn = false, sfxG = null;
  function bgmTarget(){ return Math.max(0.0001, bgmVol() * (duckOn ? 0.28 : 1) * ((SC.cur !== 'main' && SC.P) ? 0 : 1)); }
  var SC = { cur: 'main', want: 'main', bufs: {}, pos: {}, P: null, use: [] };
  /* 2026-12-27: 노래마다 크기가 달라서(-15.3 ~ -18.1 LUFS) 홈 노래(-18.1 LUFS)에 맞춤. 새 노래를 넣으면 ffmpeg ebur128로 재서 10^((-18.1 - 잰 값) / 20)을 적기 */
  var SCG = { calm: 0.75, explore: 0.776, cafe: 0.785, cafe2: 0.776, cafe3: 0.785, cafe4: 0.724 };
  function scTarget(){ return Math.max(0.0001, bgmVol() * (SCG[SC.cur] || 0.78) * (duckOn ? 0.28 : 1)); }
  /* 2026-12-27 사장님: 노래가 바뀔 때 뚝 끊김 → 지수 곡선(처음에 확 줄어듦) 대신 둥근 곡선으로 천천히 겹침 */
  function fadeG(g, to, sec){ var t = ac.currentTime, v = Math.max(0.0001, g.value); g.cancelScheduledValues(t); g.setValueAtTime(v, t); for (var i = 1; i <= 14; i++) g.linearRampToValueAtTime(v + (to - v) * (0.5 - 0.5 * Math.cos(Math.PI * i / 14)), t + sec * i / 14); }
  function scRamp(sec){ if (!SC.P || !ac) return; try { fadeG(SC.P.g.gain, scTarget(), sec); } catch(e){} }
  function bgmRamp(sec){ scRamp(sec); if (!P || !ac) return; try { fadeG(P.g.gain, bgmTarget(), sec); } catch(e){} }
  function sfxOut(c){ if (!sfxG) { sfxG = c.createGain(); sfxG.connect(c.destination); } try { sfxG.gain.value = sfxVol(); } catch(e){} return sfxG; }
  /* 말소리가 나는 동안 음악 줄이기. 2026-12-27: 녹음 음성(mp3)일 때는 음악이 그대로였고, 무전기 · 나팔은 줄였다가 0.2초 만에 도로 커지던 것 →
     모든 화면의 소리 칸(audio)을 지켜보고 '지금 정말 나고 있는지'로만 정함. 끊기거나 실패하거나 화면을 나가도 음악이 꼭 돌아옴 */
  var VO = [], duckEnd = 0, ttsT = 0;
  function voiceOn(a){ try { if (a.paused || a.ended || a.muted || a.error || !a.ownerDocument.defaultView) return false; var t = a.currentTime, n = Date.now(); if (t !== a.__hlP) { a.__hlP = t; a.__hlT = n; } return n - a.__hlT < 4000; /* 받다가 멈춘 소리는 4초만 기다림 */ } catch(e){ return false; } }
  function ttsOn(){ var sp = false; try { sp = !!(W.speechSynthesis && W.speechSynthesis.speaking); } catch(e){} try { var fw = document.getElementById('hl-f'); if (fw.contentWindow.speechSynthesis.speaking) sp = true; } catch(e){} if (!sp) { ttsT = 0; return false; } if (!ttsT) ttsT = Date.now(); return Date.now() - ttsT < 30000; /* 크롬에서 '말하는 중'이 안 풀릴 때 */ }
  function duckChk(){ var on = false; if (VO.length) { VO = VO.filter(function(a){ try { return !a.paused && !a.ended && !!a.ownerDocument.defaultView; } catch(e){ return false; } }); on = VO.some(voiceOn); } if (!on) on = ttsOn(); var n = Date.now(); if (on) duckEnd = n + 250; else if (duckOn && n < duckEnd) on = true; /* 이어지는 말 사이에 음악이 들썩이지 않게 */ if (on === duckOn) return; duckOn = on; bgmRamp(on ? 0.2 : 0.7); }
  function voiceIn(a){ if (a.muted) return; a.__hlP = -1; a.__hlT = Date.now(); if (VO.indexOf(a) < 0) VO.push(a); duckChk(); }
  /* 화면을 나가면 그 화면의 말소리도 멈춤 (w가 없으면 모두) */
  function voiceHush(w){ VO.forEach(function(a){ try { var v = a.ownerDocument.defaultView; if (!w || v === w || (v && v.parent === w)) a.pause(); } catch(e){} }); duckChk(); }
  W.__hlDuck = function(){ duckChk(); };
  setInterval(duckChk, 180);
  function ctx(){ if (!ac) { var AC = W.AudioContext || W.webkitAudioContext; if (!AC) return null; ac = new AC(); } return ac; }
  /* 아이폰은 전화 · 시리 뒤에 'interrupted'라는 상태가 됨. 'suspended'만 보면 소리가 안 돌아옴 */
  function wake(c){ try { if (c && c.state !== 'running' && c.state !== 'closed' && !document.hidden) { var q = c.resume(); if (q && q.catch) q.catch(function(){}); } } catch(e){} }
  /* 앞뒤 빈 소리를 자르고, 되풀이되는 자리에서 '틱' 소리가 나지 않게 끝 12ms · 처음 2ms만 부드럽게 (2026-12-27) */
  function loopOf(b){ var d = b.getChannelData(0), a = 0, e = d.length - 1, sr = b.sampleRate; while (a < e && Math.abs(d[a]) < 2e-4) a++; while (e > a && Math.abs(d[e]) < 2e-4) e--;
    var fi = Math.floor(sr * 0.002), fo = Math.floor(sr * 0.012); for (var h = 0; h < b.numberOfChannels; h++) { var x = b.getChannelData(h), i; for (i = 0; i < fi && a + i < e; i++) x[a + i] *= i / fi; for (i = 0; i < fo && e - i > a; i++) x[e - i] *= Math.sin(Math.PI / 2 * i / fo); }
    return { buf: b, ls: a / sr, le: (e + 1) / sr }; }
  function load(){
    if (buf) return Promise.resolve(buf);
    if (loading) return loading;
    var c = ctx(); if (!c) return Promise.reject(new Error('noac'));
    var dec = function(u){ return fetch(u).then(function(r){ if (!r.ok) throw new Error('bgm ' + r.status); return r.arrayBuffer(); }).then(function(ab){ return new Promise(function(res, rej){ try { var pp = c.decodeAudioData(ab, res, rej); if (pp && pp.catch) pp.catch(function(){}); } catch(e){ rej(e); } }); }); };
    loading = dec('_blob/9643e4b47ae01f47f7c319f90a132140').catch(function(){ return dec('_blob/ede1f2e7ee57eb032bc4442f70d0a180'); }).then(function(b){
      buf = loopOf(b); return buf;
    });
    loading.catch(function(){ loading = null; });
    return loading;
  }
  function savedPos(){ try { var v = JSON.parse(LS.getItem('yoolmi-bgm-pos') || 'null'); if (!v) return 0; return v.p + (v.on ? (Date.now() - v.t) / 1000 : 0); } catch(e){ return 0; } }
  function save(on){ if (!P || !buf) return; var L = buf.le - buf.ls; var p = ((ac.currentTime - P.t0) + P.off) % L; try { LS.setItem('yoolmi-bgm-pos', JSON.stringify({ p: p, t: Date.now(), on: !!on })); } catch(e){} }
  var saveT = null;
  /* 12/29: 설치한 앱과 브라우저 탭이 같이 열려 있으면 둘 다 노래하던 것 → 마지막에 쓴 창 하나만 소리를 냄 */
  var MY = String(Math.random()), bc = null; try { bc = new BroadcastChannel('hl-bgm'); bc.onmessage = function(e){ if (e.data !== MY) { if (P || SC.P) stop(); if (ov && vid) vid.muted = true; } }; } catch(e){}
  function mine(){ try { bc && bc.postMessage(MY); } catch(e){} }
  function start(){
    if (!isOn()) return;
    if (ov || (ari && !ari.paused)) return;
    var c = ctx(); if (!c) return;
    wake(c);
    if (P || start._busy) return;
    start._busy = true;
    load().then(function(lp){
      start._busy = false;
      if (P || !isOn() || ov || (ari && !ari.paused)) return; /* 12/29 사장님: 노래를 푸는 몇 초 사이에 이야기 영상이 열리면 영상 음악 위로 홈 노래가 겹쳐 나오던 것 */
      mine();
      var L = lp.le - lp.ls; var off = ((savedPos() % L) + L) % L;
      var g = c.createGain(); g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.exponentialRampToValueAtTime(bgmTarget(), c.currentTime + 1.2); g.connect(c.destination);
      var s = c.createBufferSource(); s.buffer = lp.buf; s.loop = true; s.loopStart = lp.ls; s.loopEnd = lp.le; s.connect(g);
      s.start(0, lp.ls + off);
      P = { src: s, g: g, t0: c.currentTime, off: off };
      clearInterval(saveT); saveT = setInterval(function(){ save(true); }, 1000);
      if (SC.cur !== 'main' && !SC.P) scPlay(SC.cur);
    }).catch(function(){ start._busy = false; });
  }
  function stop(){
    ariStop(); scStop();
    if (!P) return;
    save(false); clearInterval(saveT); saveT = null;
    var s = P.src, g = P.g; P = null;
    try { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), ac.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.5); s.stop(ac.currentTime + 0.55); } catch(e){ try { s.stop(); } catch(e2){} }
  }
  /* ---- scene music: a second loop that replaces the main track inside a game (quiz farm / cafe = calm, word explore = explore) ---- */
  function scLoad(n){ if (SC.bufs[n]) { scKeep(n); return Promise.resolve(SC.bufs[n]); } var c = ctx(); if (!c) return Promise.reject(new Error('noac')); return fetch('media/bgm-' + n + '.m4a').then(function(r){ if (!r.ok) throw new Error('scene ' + r.status); return r.arrayBuffer(); }).then(function(ab){ return new Promise(function(res, rej){ try { var pp = c.decodeAudioData(ab, res, rej); if (pp && pp.catch) pp.catch(function(){}); } catch(e){ rej(e); } }); }).then(function(b){ SC.bufs[n] = loopOf(b); scKeep(n); return SC.bufs[n]; }); }
  /* 풀어 놓은 노래는 한 곡에 40~55MB. 카페 노래를 다 들으면 300MB가 되어 폰이 앱을 꺼 버릴 수 있어서 마지막 두 곡만 둠 (2026-12-27) */
  function scKeep(n){ var i = SC.use.indexOf(n); if (i >= 0) SC.use.splice(i, 1); SC.use.push(n); while (SC.use.length > 2) delete SC.bufs[SC.use.shift()]; }
  function scStop(sec){ if (!SC.P) return; sec = sec || 0.8; var s = SC.P.src, g = SC.P.g; try { SC.pos[SC.P.n] = (ac.currentTime - SC.P.t0) % SC.P.L; /* 다시 오면 듣던 곳부터 */ } catch(e){} SC.P = null; try { fadeG(g.gain, 0.0001, sec); s.stop(ac.currentTime + sec + 0.1); } catch(e){ try { s.stop(); } catch(e2){} } }
  function scPlay(n){ var c = ctx(); if (!c || !isOn()) return; scLoad(n).then(function(lp){ if (SC.cur !== n || (SC.P && SC.P.n === n) || !isOn() || ov) return; scStop(2.4); var g = c.createGain(), at = SC.pos[n] || 0; g.gain.value = 0.0001; g.connect(c.destination); var s = c.createBufferSource(); s.buffer = lp.buf; s.loop = true; s.loopStart = lp.ls; s.loopEnd = lp.le; s.connect(g); s.start(0, lp.ls + at); SC.P = { src: s, g: g, n: n, t0: c.currentTime - at, L: lp.le - lp.ls }; bgmRamp(2.4); /* 12/22 사장님: 새 곡이 준비된 뒤에 지금 곡과 겹치며 바뀜 (빈 틈 없음) */ }).catch(function(){ if (SC.cur === n) { SC.cur = SC.want = 'main'; scStop(1.6); bgmRamp(1.6); } }); }
  /* 2026-12-27 사장님: 미션은 비법책이 아니라 강의 영상을 보면 체크. 그 책에 이어진 강의 조각을 다 봤으면 챕터 진도(yoolmi-book-*)를 채움. 영상이 아직 없는 챕터만 비법책으로 대신 */
  W.__hlPartMark = function(){ try { var C = JSON.parse(LS.getItem('yoolmi-lparts') || 'null'); if (!C || !Array.isArray(C.d)) return 0; var my = JSON.parse(LS.getItem('yoolmi-lpart') || '{}') || {}, n = 0; C.d.forEach(function(L){ if (!L.ready || !L.open) return; var by = {}; (L.parts || []).forEach(function(p){ if (!p.book) return; var ok = L.done || (L.seen || []).indexOf(p.no) >= 0 || (my[L.lesson] || []).indexOf(p.no) >= 0; by[p.book] = (by[p.book] !== false) && ok; }); for (var k in by) if (by[k] && LS.getItem('yoolmi-book-' + k) !== '1') { LS.setItem('yoolmi-book-' + k, '1'); LS.setItem('yoolmi-lpck', ((LS.getItem('yoolmi-lpck') || '') + ',' + k).replace(/^,/, '')); n++; } }); return n; } catch(e){ return 0; } };
  setInterval(function(){ var s = (LS.getItem('yoolmi-lparts') || '').length + '|' + (LS.getItem('yoolmi-lparts') || '').slice(0, 24) + (LS.getItem('yoolmi-lpart') || ''); if (s !== W.__hlPmS) { W.__hlPmS = s; W.__hlPartMark(); } }, 1500);
  W.__hlScene = function(n){ n = (n === 'calm' || n === 'explore' || /^cafe[234]?$/.test(n)) ? n : 'main'; if (n === SC.want) return; SC.want = n; clearTimeout(SC.tm); /* 화면을 빠르게 지나갈 때는 바꾸지 않고, 머문 화면의 노래로 */ SC.tm = setTimeout(function(){ if (n === SC.cur) return; SC.cur = n; if (n === 'main') { scStop(2.4); bgmRamp(2.4); } else scPlay(n); }, 450); };
  function gesture(){ var c = ctx(); wake(c); if (isOn() && !P && !(ari && !ari.paused) && !ov) { if (!buf && document.getElementById('hl-sp')) { if (!gesture._w) { gesture._w = setInterval(function(){ if (buf || !document.getElementById('hl-sp')) { clearInterval(gesture._w); gesture._w = null; if (isOn() && !P && !ov) start(); } }, 250); } try { load(); } catch(e){} return; } start(); } }

  /* ---- intro video (full screen) + Arirang that keeps going after the video ---- */
  var ari = null, ariG = null, ariSrc = null;
  function ariStop(){ if (!ari) return; try { if (ariG && ac) { ariG.gain.cancelScheduledValues(ac.currentTime); ariG.gain.setValueAtTime(ariG.gain.value, ac.currentTime); ariG.gain.linearRampToValueAtTime(0, ac.currentTime + 0.6); } } catch(e){} var a = ari; setTimeout(function(){ try { a.pause(); } catch(e){} }, 650); }
  function ariPlay(at){
    var c = ctx();
    if (!ari) {
      ari = new Audio('media/arirang.m4a'); ari.preload = 'auto'; ari.crossOrigin = 'anonymous';
      try { if (c) { ariSrc = c.createMediaElementSource(ari); ariG = c.createGain(); ariSrc.connect(ariG); ariG.connect(c.destination); } } catch(e){ ariSrc = null; ariG = null; }
      ari.addEventListener('ended', function(){ if (isOn()) start(); });
    }
    wake(c);
    if (ariG && c) { ariG.gain.cancelScheduledValues(c.currentTime); ariG.gain.setValueAtTime(0.9, c.currentTime); } else { ari.volume = 0.9; }
    try { ari.currentTime = at || 0; } catch(e){}
    var pr = ari.play(); if (pr && pr.catch) pr.catch(function(){});
  }
  var ov = null, vid = null;
  var onDone = null;
  function introClose(){ if (!ov) return; try { LS.removeItem('yoolmi-intro-try'); } catch(e){} var sft = ov.getAttribute('data-soft') === '1'; if (sft) { ov.style.transition = 'opacity .7s ease'; } ov.style.opacity = '0'; var o = ov, v0 = vid; ov = null; setTimeout(function(){ try { v0.pause(); if (v0.__u) URL.revokeObjectURL(v0.__u); } catch(e){} o.remove(); }, sft ? 760 : 260); var cb = onDone; onDone = null; if (cb) { try { cb(); } catch(e){} } if (ari && !ari.paused) { ariStop(); } setTimeout(function(){ if (!ov && isOn()) start(); }, 700); }
  var introWait = null;
  /* 2026-12-31 13:09 · 13:34 사장님: 장소마다 처음 갈 때 이야기 애니를 하나씩(홍보 영상의 애니 부분만, 건너뛰기 있음).
     맵 = 앱 인트로 다시, 단어 = 빈 배낭, 마을 = 당근이 주스가 되기까지, 카페 = 주인 없는 주스, 여행 = 첫 비행기.
     영상은 묶음(packs)에 넣지 않음: 갈 때가 되면 미리 받아 두었다가(캐시 hl-film) 다 보면 지움 → 폰에 남는 용량 0. 본 기록 yoolmi-film */
  var FILM = { map: 'intro4', word: 'story-word', vil: 'story-village', cafe: 'story-cafe', trip: 'story-trip' }, FC = 'hl-film', filmBusy = {};
  function filmUrl(nm){ return new URL('media/' + nm + '.mp4', location.href).href; }
  function filmSeen(){ var o = null; try { o = JSON.parse(LS.getItem('yoolmi-film') || 'null'); } catch(e){}
    if (!o || typeof o !== 'object') { /* 이 기능 전에 첫 안내를 마친 학생: 이미 다닌 곳은 다시 막지 않음 */ var g = function(k){ try { return LS.getItem(k); } catch(e){ return null; } }, on = g('yoolmi-app-onb'), old = on === 'done' || (!on && !!g('yoolmi-story')) ? 1 : 0, cd = 0; try { var cj = JSON.parse(g('yoolmi-cafe') || 'null'); cd = cj && ((cj.days || cj.day || 0) > 0) ? 1 : 0; } catch(e){}
      o = { map: old, word: old, vil: old, cafe: cd, trip: g('yoolmi-trip') ? 1 : 0 }; if (filmPaid()) try { LS.setItem('yoolmi-film', JSON.stringify(o)); } catch(e){} }
    return o; }
  function filmMark(k){ var o = filmSeen(); o[k] = 1; try { LS.setItem('yoolmi-film', JSON.stringify(o)); } catch(e){} }
  /* 받아 둔 것이 있으면 그것으로 재생(끊김 없음), 없으면 주소로 바로 재생 */
  function filmUse(v, nm){ if (!W.caches) return; v.__w = 1; var go = function(b){ if (v !== vid || !ov) return; v.__w = 0; if (b) { var u = URL.createObjectURL(b); v.__u = u; v.src = u; } else v.src = filmUrl(nm); if (v.__k) v.__k(); }, done = false, one = function(b){ if (done) return; done = true; go(b); };
    caches.open(FC).then(function(c){ return c.match(filmUrl(nm)); }).then(function(r){ return r ? r.blob() : null; }).then(one, function(){ one(null); }); setTimeout(function(){ one(null); }, 1500); }
  function filmWarm(k){ var nm = FILM[k]; if (!W.caches || !nm || filmBusy[nm]) return; filmBusy[nm] = 1; var u = filmUrl(nm);
    caches.open(FC).then(function(c){ return c.match(u).then(function(h){ if (h) return; return fetch(u, { cache: 'no-store' }).then(function(r){ if (r.status !== 200) throw 0; return r.blob(); }).then(function(b){ return c.put(u, new Response(b, { headers: { 'content-type': 'video/mp4', 'content-length': String(b.size) } })); }); }); }).then(function(){ setTimeout(function(){ filmBusy[nm] = 0; }, 4000); }, function(){ throw 0; }).catch(function(){ setTimeout(function(){ filmBusy[nm] = 0; }, 20000); }); }
  /* 다 본 영상 지우기. 인트로(intro4)는 맵에서 한 번 더 쓰므로 그때까지 둠 */
  function filmTidy(){ if (!W.caches) return; var o = filmSeen(), keep = {}; for (var k in FILM) if (!o[k]) keep[filmUrl(FILM[k])] = 1; caches.open(FC).then(function(c){ return c.keys().then(function(q){ q.forEach(function(r){ if (!keep[r.url]) c.delete(r); }); }); }).catch(function(){}); for (var j in FILM) if (o[j]) filmBusy[FILM[j]] = 0; }
  function filmPaid(){ try { var A = W.__hlAuth; return !(A && A.enabled && LS.getItem('yoolmi-paid') !== '1'); } catch(e){ return false; } }
  function filmCafe(){ try { var fr = document.getElementById('hl-f'); return fr.contentWindow.HLOnb.cafeOpen(); } catch(e){ return false; } }
  /* 주소 → 어느 이야기. 카페는 가게 앞(tab=1, 세로 화면)에서만 */
  function filmOf(u){ u = String(u || ''); return /Mapa\.dc\.html/.test(u) ? 'map' : /Quiz\.dc\.html#words/.test(u) ? 'word' : /Quiz\.dc\.html/.test(u) ? 'vil' : /Cafe\.dc\.html\?(.*&)?tab=1/.test(u) ? 'cafe' : ''; }
  function filmGo(k, after){ if (!k || ov || !filmPaid() || filmSeen()[k] || navigator.onLine === false && !filmBusy[FILM[k]] || (W.__hlIsOffline && W.__hlIsOffline()) || document.getElementById('hl-sp') || document.getElementById('hl-aipick') || (k === 'cafe' && !filmCafe())) return false;
    introPlay(LS.getItem('yoolmi-lang') === 'es' ? 'es' : 'ko', { film: k, soft: true, closable: true, onDone: function(){ filmMark(k); filmTidy(); filmNext(); if (after) after(); } }); return !!ov; }
  /* 다음에 볼 것 미리 받기: 첫 안내 차례(맵 → 단어 → 마을)는 하나씩, 카페 · 여행은 문이 열린 뒤에 */
  function filmNext(){ if (!filmPaid() || document.hidden) return; var o = filmSeen(), st = ''; try { st = LS.getItem('yoolmi-app-onb') || ''; } catch(e){}
    if (!o.map) { filmWarm('map'); if (st !== 'map') return; } if (!o.word) { filmWarm('word'); return; } if (!o.vil) { filmWarm('vil'); return; }
    if (!o.cafe && filmCafe()) filmWarm('cafe'); if (!o.trip) { try { var m = document.getElementById('hl-f').contentWindow; if (/Main/.test(m.location.pathname) && m.__hlTripOpen && m.__hlTripOpen()) filmWarm('trip'); } catch(e){} } }
  setTimeout(function(){ filmTidy(); filmNext(); }, 1500); setInterval(filmNext, 5000);
  /* 2026-12-31 14:07 사장님: 설정 → 이야기 다시 보기. 만난 이야기만 열리고, 다시 볼 때는 저장하지 않고 바로 재생 */
  var FLIST = [['map', 'intro', '시들어 버린 한글란디아', 'Hangulandia se marchitó', '', ''], ['word', 'word', '빈 배낭', 'La mochila vacía', '단어에 가면 만나요', 'Te espera en Palabras'], ['vil', 'village', '당근이 주스가 되기까지', 'De zanahoria a jugo', '마을에 가면 만나요', 'Te espera en el Pueblo'], ['cafe', 'cafe', '주인 없는 주스', 'Un jugo sin dueño', '카페 문이 열리면 만나요', 'Te espera cuando abra el café'], ['trip', 'trip', '첫 비행기', 'El primer vuelo', '첫 여행 때 만나요', 'Te espera en tu primer viaje']];
  function filmListClose(){ var d = document.getElementById('hl-films'); if (!d) return false; d.id = ''; d.style.opacity = '0'; d.style.pointerEvents = 'none'; setTimeout(function(){ d.remove(); }, 260); return true; }
  function filmList(lang){ if (document.getElementById('hl-films')) return; var es = lang === 'es', o = filmSeen(), d = document.createElement('div'); d.id = 'hl-films'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', es ? 'Historias' : '이야기 다시 보기');
    d.style.cssText = 'position:fixed;inset:0;z-index:2147482000;background:#FCF6E8;overflow:auto;-webkit-overflow-scrolling:touch;opacity:0;transition:opacity .25s ease;color:#3F3129;font-family:Yoolmi Hand,Fredoka,Noto Sans KR,system-ui,sans-serif;-webkit-tap-highlight-color:transparent';
    d.innerHTML = '<style>#hl-films .fw{max-width:430px;margin:0 auto;padding:calc(14px + env(safe-area-inset-top)) 18px calc(34px + env(safe-area-inset-bottom));box-sizing:border-box}#hl-films header{display:flex;align-items:center;gap:6px;margin:0 0 16px -8px}#hl-films header button{width:44px;height:44px;border:0;background:transparent;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer}#hl-films h1{margin:0;font-size:22px;font-weight:700}#hl-films .fg{display:grid;align-items:start;grid-template-columns:1fr 1fr;gap:22px 14px}#hl-films .f{display:block;width:100%;padding:0;border:0;background:transparent;font:inherit;color:inherit;text-align:left;cursor:pointer}#hl-films .f:first-child{grid-column:1/-1}#hl-films .f img{display:block;width:100%;aspect-ratio:9/10;object-fit:cover;border-radius:18px}#hl-films .f:first-child img{aspect-ratio:16/11;object-position:50% 45%}#hl-films .f b{display:block;margin-top:8px;font-size:17px;line-height:1.3;word-break:keep-all;text-wrap:balance}#hl-films .f small{display:block;margin-top:2px;font-size:13.5px;line-height:1.35;color:#82705F;word-break:keep-all}#hl-films .f[disabled]{cursor:default;opacity:1}#hl-films .f[disabled] img{filter:grayscale(1);opacity:.32}#hl-films .f[disabled] b{color:#82705F}</style><div class="fw"><header><button type="button" class="x" aria-label="' + (es ? 'Atrás' : '뒤로') + '"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3F3129" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><h1>' + (es ? 'Historias' : '이야기 다시 보기') + '</h1></header><div class="fg">' + FLIST.map(function(f, i){ var on = !i || o[f[0]]; return '<button type="button" class="f" data-k="' + f[0] + '"' + (on ? '' : ' disabled') + '><img src="media/story-' + f[1] + '.webp" alt=""><b>' + (es ? f[3] : f[2]) + '</b>' + (on ? '' : '<small>' + (es ? f[5] : f[4]) + '</small>') + '</button>'; }).join('') + '</div></div>';
    d.addEventListener('click', function(e){ if (e.target.closest('.x')) { filmListClose(); return; } var b = e.target.closest('.f'); if (b && !b.disabled) introPlay(lang, { film: b.getAttribute('data-k'), closable: true }); });
    document.body.appendChild(d); requestAnimationFrame(function(){ d.style.opacity = '1'; }); }
  W.__hlFilm = { go: filmGo, seen: filmSeen, of: filmOf, list: filmList };
  function introPlay(lang, opt){
    opt = opt || {};
    if (ov) return;
    /* never start on top of the loading screen: wait until it has faded out */
    /* owner 2026-12-24 점검: 새 학생은 시작 화면이 걷힌 뒤 이야기 영상 전에 홈이 1~2초 보였음 → 이야기가 올 때까지 크림색으로 덮어 둠 */
    if (opt.soft && !document.getElementById('hl-icov')) { var cv = document.createElement('div'); cv.id = 'hl-icov'; cv.style.cssText = 'position:fixed;inset:0;z-index:9;background:#FCF6E8;pointer-events:none;transition:opacity .4s ease'; document.body.appendChild(cv); setTimeout(function(){ var c = document.getElementById('hl-icov'); if (c) c.remove(); }, 20000); }
    if (document.getElementById('hl-sp')) { if (!introWait) introWait = setInterval(function(){ if (!document.getElementById('hl-sp')) { clearInterval(introWait); introWait = null; setTimeout(function(){ introPlay(lang, opt); }, 150); } }, 200); return; }
    var fk = opt.film || '', nm = FILM[fk] || 'intro4';
    var tries = 0; if (!fk) try { tries = +(LS.getItem('yoolmi-intro-try') || 0); LS.setItem('yoolmi-intro-try', String(tries + 1)); } catch(e){}
    var es = lang === 'es';
    /* one video file (sound effects only) + Arirang played in sync, whatever the music setting:
       this is exactly the old music-off file's soundtrack, so only one video needs to ship */
    var music = false; /* 음악이 영상 안에 들어 있어 아리랑을 따로 틀지 않음 */
    scStop(0.4); mine();
    { if (P) { var s0 = P.src, g0 = P.g; save(false); clearInterval(saveT); saveT = null; P = null; try { g0.gain.cancelScheduledValues(ac.currentTime); g0.gain.setValueAtTime(Math.max(0.0001, g0.gain.value), ac.currentTime); g0.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.4); s0.stop(ac.currentTime + 0.45); } catch(e){} } }
    ov = document.createElement('div'); ov.id = 'hl-story'; /* 2026-12-26: 이 이름이 없어서 영상이 나오는 동안 뒤에서 AI 안내가 같이 시작되던 것 */
    setTimeout(function(){ var c = document.getElementById('hl-icov'); if (c) { c.style.opacity = '0'; setTimeout(function(){ c.remove(); }, 450); } }, 1200);
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', es ? 'Historia de Hangulandia' : '한글란디아 이야기'); if (fk) ov.setAttribute('data-film', fk);
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000;opacity:0;transition:opacity .25s ease;display:flex;align-items:center;justify-content:center';
    vid = document.createElement('video');
    /* 12/26 사장님: 앱 인트로 = 홍보 영상 1편(끝의 광고 카드만 뺌). 음악과 자막은 영상 안에 있음 */
    if (!W.caches) vid.src = 'media/' + nm + '.mp4'; if (!fk) vid.poster = 'media/intro4-poster.jpg'; filmUse(vid, nm);
    vid.playsInline = true; vid.setAttribute('playsinline', ''); vid.setAttribute('webkit-playsinline', ''); vid.autoplay = !(+opt.pre > 0); vid.preload = 'auto';
    vid.style.cssText = 'position:relative;z-index:1;width:100%;height:100%;object-fit:contain;background:transparent';
    /* plain black bars above and below the 9:16 video; the status bar goes black too and comes back when the intro closes */
    (function(o){ var tc = document.querySelector('meta[name=theme-color]'), tc0 = tc ? tc.getAttribute('content') : null; if (tc) tc.setAttribute('content', '#000000'); var iv = setInterval(function(){ if (!o.isConnected) { clearInterval(iv); if (tc && tc0) tc.setAttribute('content', tc0); } }, 300); })(ov);
    var PRE = 0; /* no 'turn the sound on' screen before the video (owner 2026-12-05) */
    if (opt.soft) { ov.setAttribute('data-soft', '1'); ov.style.background = PRE ? '#000' : '#FCF6E8'; ov.style.transition = PRE ? 'opacity 1.8s cubic-bezier(.45,0,.25,1)' : 'opacity .8s ease, background-color 1.6s ease'; vid.removeAttribute('poster'); vid.style.background = 'transparent'; vid.style.opacity = '0'; vid.style.transition = PRE ? 'opacity 1.4s ease' : 'opacity .7s ease'; var shown = false; vid.addEventListener('playing', function(){ if (shown) return; shown = true; vid.style.opacity = '1'; setTimeout(function(){ if (ov) ov.style.background = '#000'; }, 1800); }); }
    var x = document.createElement('button');
    x.type = 'button'; x.setAttribute('aria-label', es ? 'Cerrar' : '닫기');
    x.style.cssText = 'position:absolute;z-index:3;top:calc(14px + env(safe-area-inset-top));right:14px;min-height:40px;padding:0 16px;border-radius:999px;border:1.6px solid rgba(255,255,255,.85);background:rgba(30,20,14,.5);color:#fff;font:700 14px/1 Yoolmi Hand,system-ui,sans-serif;letter-spacing:.02em;display:flex;align-items:center;gap:6px;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation';
    x.innerHTML = (es ? 'Saltar' : '건너뛰기') + ' <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 5l7 7-7 7M13 5l7 7-7 7"/></svg>'; x.setAttribute('aria-label', es ? 'Saltar' : '건너뛰기');
    x.addEventListener('click', function(e){ e.stopPropagation(); introClose(); });
    if (opt.closable === false) x.style.display = 'none';
    var sk = null;
    if (opt.closable === false) {
      sk = document.createElement('button'); sk.type = 'button';
      sk.textContent = es ? 'Saltar' : '건너뛰기';
      sk.style.cssText = 'position:absolute;top:calc(14px + env(safe-area-inset-top));right:14px;min-height:48px;padding:0 20px;border-radius:999px;border:2px solid rgba(255,255,255,.9);background:rgba(30,20,14,.55);color:#fff;font:700 16px/1 Yoolmi Hand,system-ui,sans-serif;letter-spacing:.02em;display:none;align-items:center;gap:6px;opacity:0;transition:opacity .4s ease;cursor:pointer;z-index:3';
      sk.innerHTML = (es ? 'Saltar' : '건너뛰기') + ' <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 5l7 7-7 7M13 5l7 7-7 7"/></svg>';
      sk.addEventListener('click', function(e){ e.stopPropagation(); introClose(); });
      var skOn = function(){ if (sk.style.display !== 'none') return; sk.style.display = 'flex'; requestAnimationFrame(function(){ sk.style.opacity = '1'; }); }; ov.addEventListener('click', skOn); /* 12/29 사장님: 화면을 누르면 위쪽에 건너뛰기 */
    }
    onDone = opt.onDone || null;
    var snd = document.createElement('button'); snd.type = 'button';
    snd.style.cssText = 'position:absolute;z-index:3;left:50%;bottom:calc(28px + env(safe-area-inset-bottom));transform:translateX(-50%);display:none;align-items:center;gap:8px;min-height:44px;padding:0 18px;border-radius:999px;border:1.6px solid rgba(255,255,255,.85);background:rgba(30,20,14,.55);color:#fff;font:700 15px Yoolmi Hand,system-ui,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent';
    snd.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>' + (es ? 'Activar sonido' : '소리 켜기');
    snd.addEventListener('click', function(e){ e.stopPropagation(); vid.muted = false; snd.style.display = 'none'; if (music) { started = true; } if (music) ariPlay(vid.currentTime || 0); else { var q = vid.play(); if (q && q.catch) q.catch(function(){}); } });
    vid.addEventListener('ended', introClose);
    /* 2026-12-26: 전화 · 다른 소리 때문에 폰이 영상을 멈추면 멈춘 그림만 남던 것 → 이어 보기 안내. 늦게 받아질 때 빈 화면이던 것 → 불러오는 중 안내 */
    var tip = document.createElement('div'); tip.setAttribute('role', 'status'); tip.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2;display:none;padding:12px 22px;border-radius:999px;background:#FFFBF3;border:1.6px solid #8A766B;color:#3F3129;font:700 16px/1.3 Yoolmi Hand,system-ui,sans-serif;white-space:nowrap;pointer-events:none';
    var tipOn = function(t){ tip.textContent = t; tip.style.display = t ? 'block' : 'none'; };
    ov.appendChild(tip);
    vid.addEventListener('pause', function(){ setTimeout(function(){ if (!ov || !vid.paused || held || vid.ended || document.hidden || errBox || (W.__hlIsOffline && W.__hlIsOffline())) return; tipOn(es ? 'Toca para seguir viendo' : '눌러서 이어 보기'); }, 350); });
    vid.addEventListener('playing', function(){ if (!held) tipOn(''); });
    setTimeout(function(){ if (ov && !errBox && (vid.currentTime || 0) < 0.2) { tipOn(es ? 'Cargando la historia…' : '이야기를 불러오는 중이에요…'); } }, 2500);
    var started = false, held = false, firstChk = false, t0 = Date.now() + PRE;
    /* start only once a few seconds are buffered, so the first seconds never stutter */
    var buf = function(){ try { if (vid.readyState >= 4) return true; var r = vid.buffered; if (!r.length) return false; var need = Math.min(8, (vid.duration || 8) - 0.1); return r.end(r.length - 1) - (vid.currentTime || 0) >= need; } catch(e){ return true; } };
    var hold = function(){ held = true; try { vid.pause(); vid.currentTime = 0; } catch(e){} var iv = setInterval(function(){ if (!ov) { clearInterval(iv); return; } if (buf() || Date.now() - t0 > 8000) { clearInterval(iv); held = false; var q = vid.play(); if (q && q.catch) q.catch(function(){}); } }, 150); };
    vid.addEventListener('playing', function(){
      if (!firstChk) { firstChk = true; if (!buf()) { hold(); return; } }
      if (held) return;
      if (!music || vid.muted) return;
      if (!started) { started = true; ariPlay(vid.currentTime || 0); return; }
      if (ari && ari.paused) ariPlay(vid.currentTime || 0);
    });
    /* if the video ever has to wait for data, the music waits with it */
    vid.addEventListener('waiting', function(){ if (started && ari && !ari.paused) { try { ari.pause(); } catch(e){} } });
    var hidPlay = false;
    var onVis = function(){ if (!ov) { document.removeEventListener('visibilitychange', onVis); return; }
      if (document.hidden) { hidPlay = !vid.paused || held; try { vid.pause(); } catch(e){} if (ari && !ari.paused) { try { ari.pause(); } catch(e){} } }
      else if (hidPlay) { hidPlay = false; var q = vid.play(); if (q && q.catch) q.catch(function(){ muteStart(); }); } };
    document.addEventListener('visibilitychange', onVis);
    var errBox = null;
    var showErr = function(){ if (!ov || errBox) return; if (W.__hlIsOffline && W.__hlIsOffline()) return; tipOn(''); if (Date.now() < t0) { setTimeout(showErr, t0 - Date.now() + 200); return; } var T = es ? { t: 'No se pudo cargar el video', s: 'Revisa tu conexión e inténtalo otra vez.', r: 'Reintentar', k: 'Saltar' } : { t: '영상을 불러오지 못했어요', s: '인터넷 연결을 확인하고 다시 해 주세요.', r: '다시 보기', k: '건너뛰기' };
      errBox = document.createElement('div'); errBox.setAttribute('role', 'alert');
      errBox.style.cssText = 'position:absolute;left:24px;right:24px;top:50%;transform:translateY(-50%);z-index:3;background:#FFFBF3;border:1.8px solid #8A766B;border-radius:20px;padding:18px 16px 14px;text-align:center;color:#4A3A32;font:700 16px/1.4 Yoolmi Hand,system-ui,sans-serif';
      errBox.innerHTML = '<div>' + T.t + '</div><div style="font-weight:400;font-size:13.5px;margin-top:4px;opacity:.8">' + T.s + '</div><div style="display:flex;gap:8px;margin-top:14px"><button type="button" data-a="r" style="flex:1;min-height:44px;border-radius:999px;border:1.6px solid #8A766B;background:#C3DFD8;font:700 15px Yoolmi Hand,system-ui,sans-serif;color:#4A3A32">' + T.r + '</button><button type="button" data-a="k" style="flex:1;min-height:44px;border-radius:999px;border:1.6px solid #8A766B;background:#fff;font:700 15px Yoolmi Hand,system-ui,sans-serif;color:#4A3A32">' + T.k + '</button></div>';
      errBox.querySelector('[data-a=r]').addEventListener('click', function(e){ e.stopPropagation(); errBox.remove(); errBox = null; t0 = Date.now(); try { vid.load(); } catch(x){} var q = vid.play(); if (q && q.catch) q.catch(function(){ muteStart(); }); });
      errBox.querySelector('[data-a=k]').addEventListener('click', function(e){ e.stopPropagation(); introClose(); });
      ov.appendChild(errBox); };
    vid.addEventListener('error', showErr);
    var watch = setInterval(function(){ if (!ov) { clearInterval(watch); return; } if (document.hidden || errBox) return; if ((vid.currentTime || 0) < 0.2 && Date.now() - t0 > 12000) showErr(); }, 1000);
    vid.addEventListener('playing', function(){ if (errBox) { errBox.remove(); errBox = null; } });
    ov.appendChild(vid); ov.appendChild(x); ov.appendChild(snd); if (sk) ov.appendChild(sk); document.body.appendChild(ov);

    void ov.offsetWidth; requestAnimationFrame(function(){ requestAnimationFrame(function(){ if (ov) ov.style.opacity = '1'; }); });
    var hint = null;
    if (PRE) {
      hint = document.createElement('div'); hint.setAttribute('aria-live', 'polite');
      hint.style.cssText = 'position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);z-index:2;display:flex;flex-direction:column;align-items:center;gap:10px;color:#F6EFE3;text-align:center;opacity:0;transition:opacity 1.2s ease;pointer-events:none;font-family:"Yoolmi Hand",system-ui,sans-serif';
      var h1 = es ? 'Sube el volumen' : '소리를 켜 주세요';
      hint.innerHTML = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#F6EFE3" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="opacity:.85"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg><div style="font-weight:700;font-size:19px;letter-spacing:.02em">' + h1 + '</div>';
      ov.appendChild(hint);
      setTimeout(function(){ if (hint) hint.style.opacity = '1'; }, 1600);
      setTimeout(function(){ if (hint) hint.style.opacity = '0'; }, Math.max(2200, PRE - 1300));
      setTimeout(function(){ if (hint) { hint.remove(); hint = null; } }, PRE + 200);
    }
    var muteStart = function(){ vid.muted = true; snd.style.display = 'flex'; var q = vid.play(); if (q && q.catch) q.catch(function(){}); };
    var unlocked = false; try { unlocked = !!(navigator.userActivation && navigator.userActivation.hasBeenActive); } catch(e){}
    var kick = function(){ if (!ov) return; if (vid.__w) { vid.__k = kick; return; } if (!unlocked && opt.auto) { muteStart(); } else { var pr = vid.play(); if (pr && pr.catch) pr.catch(muteStart); } };
    if (PRE) setTimeout(kick, PRE); else kick();
    ov.addEventListener('click', function(){ if (vid.paused && !held) { var q = vid.play(); if (q && q.catch) q.catch(function(){}); } });
  }
  /* 2026-12-26: 인터넷 끊김 화면이나 '건너뛸까요?' 창이 떠 있는 동안 영상 · 소리도 같이 멈췄다가 그 자리부터 */
  var holdN = 0; var introHold = function(on){ if (!ov || !vid) { holdN = 0; return; } if (on) { if (!vid.paused) { holdN = 1; try { vid.pause(); } catch(e){} } } else if (holdN) { holdN = 0; var q = vid.play(); if (q && q.catch) q.catch(function(){}); } };
  W.__hlIntro = { hold: introHold, open: function(){ return !!ov; }, play: introPlay, close: introClose, playing: function(){ return !!ov || !!(ari && !ari.paused); } };
  W.__hlBgm = { start: start, stop: stop, gesture: gesture, isOn: isOn, playing: function(){ return !!P || !!(ari && !ari.paused); } };
  W.addEventListener('pagehide', function(){ save(!!P); });
  document.addEventListener('visibilitychange', function(){ if (!ac) return; try { if (document.hidden) { save(!!P); voiceHush(); ac.suspend(); if (ari && !ari.paused) { ari.pause(); ari._resume = true; } } else { wake(ac); /* 음악을 껐어도 효과음은 나야 함 */ if (ari && ari._resume) { ari._resume = false; var q = ari.play(); if (q && q.catch) q.catch(function(){}); } } } catch(e){} });
  W.addEventListener('storage', function(e){ if (e && e.key === 'yoolmi-bgm') { if (e.newValue === '0') { stop(); scStop(); } else { start(); if (SC.cur !== 'main') scPlay(SC.cur); } } if (e && (e.key === 'yoolmi-bgm-vol' || e.key === 'yoolmi-bgm-v100')) bgmRamp(0.3); });
  W.__hlVol = function(){ bgmRamp(0.3); };
  document.addEventListener('pointerdown', gesture);
  /* 아이폰 사파리는 pointerdown을 '누름'으로 쳐 주지 않을 때가 있어서 손을 뗄 때도 소리를 깨움 */
  var UNL = ['pointerup', 'touchend', 'click', 'keydown'], unlock = function(){ if (!ac || ac.state !== 'running' || (isOn() && !P)) gesture(); };
  UNL.forEach(function(n){ document.addEventListener(n, unlock, { capture: true, passive: true }); });
  /* tap sound (synthesised "tok" droplet), follows the music switch */
  var sfxOn = function(){ try { return LS.getItem('yoolmi-sfx') !== '0'; } catch(e){ return true; } };
  var tapBuf = null, tapLast = 0;
  function tapMake(c){ var sr = c.sampleRate, d = 0.09, n = Math.floor(sr * (d + 0.03)), b = c.createBuffer(1, n, sr), x = b.getChannelData(0), ph = 0, pk = 0;
    for (var i = 0; i < n; i++) { var t = i / sr; if (t < d) { var f = 1100 + (520 - 1100) * Math.pow(t / d, 0.6); ph += 2 * Math.PI * f / sr; x[i] = Math.sin(ph) * Math.min(1, t / 0.002) * Math.exp(-t / 0.022); } else x[i] = 0; if (Math.abs(x[i]) > pk) pk = Math.abs(x[i]); }
    for (var j = 0; j < n; j++) x[j] = x[j] / pk * 0.34; return b; }
  function tap(ev){
    try {
      if (!sfxOn()) return; var el = ev.target && ev.target.closest ? ev.target.closest('button,a[href],[role=button],[role=tab],[role=radio],[role=switch],summary') : null;
      if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true' || el.closest('[data-nosfx]')) return;
      var now = Date.now(); if (now - tapLast < 45) return; tapLast = now;
      var c = ctx(); if (!c) return; wake(c);
      if (!tapBuf) tapBuf = tapMake(c); var s = c.createBufferSource(); s.buffer = tapBuf; s.connect(sfxOut(c)); s.start();
    } catch(e){}
  }
  W.__hlTap = tap;
  /* answer sounds: correct = "ding-dong-daeng" marimba (G5 C6 E6), wrong = soft "ppuing" drop */
  var fxBuf = {};
  function fxMake(c, k){ var sr = c.sampleRate, d = k === 'ok' ? 0.95 : 0.4, n = Math.floor(sr * d), b = c.createBuffer(1, n, sr), x = b.getChannelData(0), pk = 0, i, t;
    if (k === 'ok') { var NT = [[0, 783.99, .12], [.1, 1046.5, .12], [.2, 1318.5, .25]];
      for (i = 0; i < n; i++) { t = i / sr; var v = 0; for (var q = 0; q < 3; q++) { var u = t - NT[q][0]; if (u < 0) continue; var f = NT[q][1], e = Math.min(1, u / 0.003) * Math.exp(-u / NT[q][2]); v += e * (Math.sin(2 * Math.PI * f * u) + 0.3 * Math.sin(2 * Math.PI * f * 4 * u) + 0.12 * Math.sin(2 * Math.PI * f * 2.76 * u)); } x[i] = v; }
    } else { var ph = 0; for (i = 0; i < n; i++) { t = i / sr; var f2 = 420 - 170 * Math.min(1, t / 0.32); ph += 2 * Math.PI * f2 / sr; x[i] = t < 0.36 ? Math.sin(ph) * Math.min(1, t / 0.01) * Math.min(1, (0.36 - t) / 0.05) * Math.exp(-t / 0.14) * (1 + 0.25 * Math.sin(2 * Math.PI * 14 * t)) : 0; } }
    for (i = 0; i < n; i++) if (Math.abs(x[i]) > pk) pk = Math.abs(x[i]); for (i = 0; i < n; i++) x[i] = x[i] / pk * (k === 'ok' ? 0.31 : 0.27); return b; }
  /* extra sounds: win = finish fanfare, coin = carrot gained, pop = card found, swish = entering a place */
  function fxMake2(c, k){ var sr = c.sampleRate, d = { win: 1.5, coin: 0.36, pop: 0.16, swish: 0.34, paper: 0.7, knock: 0.42, land: 0.5, clack: 0.22, flow: 1.0, ding: 0.6, scan: 1.1 }[k], n = Math.floor(sr * d), b = c.createBuffer(1, n, sr), x = b.getChannelData(0), pk = 0, i, t, ph = 0, lp = 0, pk2 = 0, pp = 0;
    var NT = k === 'win' ? [[0, 523.25, .16], [.12, 659.25, .16], [.24, 783.99, .16], [.38, 1046.5, .5], [.38, 1318.5, .5]] : [[0, 1975.5, .05], [.07, 2637, .14]];
    for (i = 0; i < n; i++) { t = i / sr; var v = 0;
      if (k === 'win' || k === 'coin') { for (var q = 0; q < NT.length; q++) { var u = t - NT[q][0]; if (u < 0) continue; var f = NT[q][1], e = Math.min(1, u / 0.003) * Math.exp(-u / NT[q][2]); v += e * (Math.sin(2 * Math.PI * f * u) + (k === 'win' ? 0.3 * Math.sin(2 * Math.PI * f * 4 * u) + 0.12 * Math.sin(2 * Math.PI * f * 2.76 * u) : 0.2 * Math.sin(2 * Math.PI * f * 2 * u))); } }
      else if (k === 'pop') { var f2 = 480 + 520 * Math.pow(Math.min(1, t / 0.1), 0.7); ph += 2 * Math.PI * f2 / sr; v = Math.sin(ph) * Math.min(1, t / 0.004) * Math.exp(-t / 0.045); }
      else if (k === 'paper') { /* 종이 넘기는 소리. 2026-12-30: 안에 넣은 '타닥' 잡음이 1초에 수백 번이라 지지직거리게 들리던 것 → 빼고, 높은 소리를 더 깎아 부드러운 '사락' + 살짝 닿는 소리만 */ var w0 = Math.random() * 2 - 1; lp += 0.05 * (w0 - lp); pp += 0.16 * ((w0 - lp) - pp); pk2 += 0.16 * (pp - pk2); var e1 = t < 0.5 ? Math.pow(Math.sin(Math.PI * t / 0.5), 2) : 0; var e2 = t > 0.42 ? Math.exp(-(t - 0.42) / 0.05) * (1 - Math.exp(-(t - 0.42) / 0.012)) : 0; ph += 0.03 * (w0 - ph); v = pk2 * e1 * 0.9 + ph * e2 * 1.6; }
      else if (k === 'knock') { /* 돌이 제자리가 아닐 때: 나무를 가볍게 '통' (에피소드) */ var kn = function(u, f){ return u < 0 ? 0 : Math.min(1, u / 0.004) * Math.exp(-u / 0.055) * (Math.sin(2 * Math.PI * f * u) + 0.25 * Math.sin(2 * Math.PI * f * 2.7 * u) * Math.exp(-u / 0.02)); }; v = (kn(t, 330) + 0.7 * kn(t - 0.11, 262)) * Math.min(1, (d - t) / 0.03); }
      else if (k === 'land') { /* machine settles: low hum that drops in pitch + soft thump */ var f3 = 150 - 60 * Math.min(1, t / 0.35); ph += 2 * Math.PI * f3 / sr; var w1 = Math.random() * 2 - 1; lp += 0.02 * (w1 - lp); v = (Math.sin(ph) + 0.35 * Math.sin(2 * ph)) * Math.min(1, t / 0.03) * Math.exp(-t / 0.16) + lp * 6 * Math.exp(-t / 0.05); }
      else if (k === 'clack') { /* two quick plastic clicks: snap into place */ var c1 = t, c2 = t - 0.055, z = 0; [c1, c2].forEach(function(u, j){ if (u >= 0) { z += (Math.random() * 2 - 1) * Math.exp(-u / 0.004) * (j ? 1 : 0.6) + Math.sin(2 * Math.PI * (j ? 1850 : 1400) * u) * Math.exp(-u / 0.018) * (j ? 0.9 : 0.5); } }); v = z; }
      else if (k === 'flow') { /* liquid running through the hose: filtered noise with small bubbles */ var w2 = Math.random() * 2 - 1; lp += 0.06 * (w2 - lp); var env = Math.min(1, t / 0.12) * Math.min(1, (d - t) / 0.25); if (Math.random() < 0.0025) pk2 = 1; pk2 *= 0.995; var bf = 500 + 900 * (1 - pk2); ph += 2 * Math.PI * bf / sr; v = lp * env * 2.2 + Math.sin(ph) * pk2 * 0.35 * env; }
      else if (k === 'ding') { /* socket lights: small bright chime */ v = (Math.sin(2 * Math.PI * 1568 * t) + 0.4 * Math.sin(2 * Math.PI * 2349 * t) + 0.15 * Math.sin(2 * Math.PI * 3136 * t)) * Math.min(1, t / 0.003) * Math.exp(-t / 0.16); }
      else if (k === 'scan') { /* hologram appears: rising shimmer */ var f4 = 600 + 700 * Math.min(1, t / 0.9); ph += 2 * Math.PI * f4 / sr; var trem = 0.6 + 0.4 * Math.sin(2 * Math.PI * 18 * t); v = (Math.sin(ph) + 0.5 * Math.sin(1.5 * ph) + 0.25 * Math.sin(3.01 * ph)) * trem * Math.min(1, t / 0.15) * Math.min(1, (d - t) / 0.3); }
      else { var w = Math.random() * 2 - 1; var a = 0.04 + 0.3 * Math.sin(Math.PI * Math.min(1, t / d)); lp += a * (w - lp); v = lp * Math.pow(Math.sin(Math.PI * Math.min(1, t / d)), 1.5); }
      x[i] = v; if (Math.abs(v) > pk) pk = Math.abs(v); }
    var lv = { win: 0.34, coin: 0.21, pop: 0.34, swish: 0.24, paper: 0.2, knock: 0.28, land: 0.32, clack: 0.36, flow: 0.18, ding: 0.19, scan: 0.13 }[k]; /* 2026-12-27: 말소리 > 효과음 > 음악이 되게 다시 맞춤 */ for (i = 0; i < n; i++) x[i] = x[i] / (pk || 1) * lv; return b; }

  /* cafe sounds (12/21 owner): bell = door bell when a guest comes in, clink = cup set on the table, till = register "cha-ching" when paying,
     pour = short pour while Tosuni makes a drink, combo = rising sparkle, crank = gacha handle turns, drop = capsule rolls out, tada = happy news (hire, expand) */
  function fxMake3(c, k){ var sr = c.sampleRate, d = { bell: 0.9, clink: 0.35, till: 0.75, pour: 0.7, combo: 0.5, crank: 0.6, drop: 0.45, tada: 1.1, chirp: 0.25 }[k], n = Math.floor(sr * d), b = c.createBuffer(1, n, sr), x = b.getChannelData(0), pk = 0, i, t, ph = 0, lp = 0;
    function bellv(u, f, dec){ return u < 0 ? 0 : Math.min(1, u / 0.002) * Math.exp(-u / dec) * (Math.sin(2 * Math.PI * f * u) + 0.5 * Math.sin(2 * Math.PI * f * 2.76 * u) + 0.25 * Math.sin(2 * Math.PI * f * 5.4 * u)); }
    for (i = 0; i < n; i++) { t = i / sr; var v = 0;
      if (k === 'bell') { /* two small shop bells: ting-ting, slightly detuned */ v = bellv(t, 2093, 0.28) + 0.8 * bellv(t - 0.13, 2349, 0.32) + 0.35 * bellv(t - 0.13, 2363, 0.32); }
      else if (k === 'clink') { /* ceramic cup on a wooden table: short knock + small porcelain ring */ var w = Math.random() * 2 - 1; lp += 0.25 * (w - lp); v = lp * Math.exp(-t / 0.012) * 2 + (Math.sin(2 * Math.PI * 3100 * t) + 0.6 * Math.sin(2 * Math.PI * 4650 * t)) * Math.min(1, t / 0.001) * Math.exp(-t / 0.07) * 0.6; }
      else if (k === 'till') { /* drawer click, then bright "ching" and a few coin rattles */ var w3 = Math.random() * 2 - 1, z = 0; z += w3 * Math.exp(-t / 0.006) * 0.8; z += bellv(t - 0.06, 2637, 0.22) + 0.7 * bellv(t - 0.06, 3951, 0.18); [0.24, 0.31, 0.37, 0.45].forEach(function(s0, j){ z += bellv(t - s0, 3300 + j * 410, 0.03) * 0.35; }); v = z; }
      else if (k === 'pour') { /* liquid poured into a cup: pitch rises as it fills */ var w4 = Math.random() * 2 - 1; lp += 0.09 * (w4 - lp); var env = Math.min(1, t / 0.06) * Math.min(1, (d - t) / 0.15); var f = 380 + 520 * (t / d); ph += 2 * Math.PI * f / sr; v = lp * env * 2.4 + Math.sin(ph) * env * 0.18 * (0.6 + 0.4 * Math.sin(2 * Math.PI * 23 * t)); }
      else if (k === 'combo') { /* rising sparkle: four quick notes */ [[0, 1318.5], [0.07, 1568], [0.14, 2093], [0.21, 2637]].forEach(function(q){ v += bellv(t - q[0], q[1], 0.12) * 0.6; }); }
      else if (k === 'crank') { /* gacha handle: ratchet clicks slowing down */ for (var j = 0; j < 7; j++) { var s1 = 0.02 + j * 0.07 + j * j * 0.004, u = t - s1; if (u >= 0) v += ((Math.random() * 2 - 1) * Math.exp(-u / 0.003) + Math.sin(2 * Math.PI * 1300 * u) * Math.exp(-u / 0.012) * 0.6) * 0.8; } }
      else if (k === 'drop') { /* plastic capsule drops and bounces twice */ [[0, 1], [0.17, 0.55], [0.29, 0.3]].forEach(function(q){ var u = t - q[0]; if (u >= 0) v += q[1] * (Math.sin(2 * Math.PI * 620 * u) * Math.exp(-u / 0.03) + (Math.random() * 2 - 1) * Math.exp(-u / 0.004) * 0.5 + Math.sin(2 * Math.PI * 1840 * u) * Math.exp(-u / 0.02) * 0.4); }); }
      else if (k === 'tada') { /* happy news: C-E-G then a soft high chord */ [[0, 523.25, .14], [0.11, 659.25, .14], [0.22, 783.99, .16], [0.36, 1046.5, .55], [0.36, 1318.5, .55], [0.36, 1568, .55]].forEach(function(q){ var u = t - q[0]; if (u >= 0) v += Math.min(1, u / 0.004) * Math.exp(-u / q[2]) * (Math.sin(2 * Math.PI * q[1] * u) + 0.25 * Math.sin(2 * Math.PI * q[1] * 2 * u)); }); }
      else if (k === 'chirp') { /* guest says hello: tiny two-note voice */ var f5 = t < 0.1 ? 880 + 300 * (t / 0.1) : 1320 - 200 * ((t - 0.1) / 0.15); ph += 2 * Math.PI * f5 / sr; v = Math.sin(ph) * Math.min(1, t / 0.01) * (t < 0.1 ? 1 : Math.exp(-(t - 0.1) / 0.06)) * (1 - 0.7 * Math.exp(-Math.pow((t - 0.1) / 0.008, 2))) * Math.min(1, (d - t) / 0.03); }
      x[i] = v; if (Math.abs(v) > pk) pk = Math.abs(v); }
    var lv = { bell: 0.22, clink: 0.28, till: 0.24, pour: 0.18, combo: 0.23, crank: 0.34, drop: 0.32, tada: 0.32, chirp: 0.14 }[k]; for (i = 0; i < n; i++) x[i] = x[i] / (pk || 1) * lv; return b; }
  /* 이름이 다른 옛 부르기. 2026-12-27: 'tap'을 부르면 틀렸을 때 소리가 나던 것 고침. 모르는 이름은 아무 소리도 안 냄 */
  var FXN = /^(ok|no|win|coin|pop|swish|paper|knock|land|clack|flow|ding|scan|bell|clink|till|pour|combo|crank|drop|tada|chirp)$/, fxAt = {}, fxN = 0;
  W.__hlSfx = function(k){ try { if (!sfxOn() || document.hidden) return; if (k === 'tap') { if (Date.now() - tapLast < 400) return; /* 누를 때 이미 났음 */ tapLast = Date.now(); } if (k === 'magic') k = 'combo'; if (k !== 'tap' && !FXN.test(k)) return;
      var now = Date.now(); if (now - (fxAt[k] || 0) < 70 || fxN >= 6) return; fxAt[k] = now; /* 빨리 눌러도 겹겹이 쌓이지 않게 */ var c = ctx(); if (!c) return; wake(c);
      var b = k === 'tap' ? (tapBuf || (tapBuf = tapMake(c))) : fxBuf[k] || (fxBuf[k] = /^(ok|no)$/.test(k) ? fxMake(c, k) : /^(bell|clink|till|pour|combo|crank|drop|tada|chirp)$/.test(k) ? fxMake3(c, k) : fxMake2(c, k));
      var s = c.createBufferSource(); s.buffer = b; s.connect(sfxOut(c)); s.start(c.currentTime + 0.03); fxN++; var dn = false, end = function(){ if (!dn) { dn = true; fxN--; } }; s.onended = end; setTimeout(end, b.duration * 1000 + 400); } catch(e){} };
  /* 텃밭 · 연구소 · 뽑기 · 연필처럼 소리를 스스로 만드는 화면도 여기 것 하나를 같이 씀 → 크기 · 끄기 설정이 바로 먹고, AudioContext가 늘어나지 않음 */
  W.__hlFxOut = function(){ if (!sfxOn() || document.hidden) return null; var c = ctx(); if (!c) return null; wake(c); return { c: c, out: sfxOut(c) }; };
  /* 화면마다: 말소리 지켜보기 + 손 뗄 때 깨우기. 화면 안의 화면(다이어리)도 */
  function audWire(w, inner){ try { if (!w || w.__hlAudW || !w.HTMLMediaElement) return; w.__hlAudW = 1; var d = w.document, mp = w.HTMLMediaElement.prototype, op = mp.play;
      mp.play = function(){ var r = op.apply(this, arguments); try { if (this.tagName === 'AUDIO') voiceIn(this); } catch(e){} return r; };
      w.__hlFxOut = W.__hlFxOut; if (!w.__hlSfx) w.__hlSfx = W.__hlSfx; if (!w.__hlTap) w.__hlTap = W.__hlTap;
      UNL.forEach(function(n){ d.addEventListener(n, unlock, { capture: true, passive: true }); }); if (inner) d.addEventListener('pointerdown', tap, true);
      var nest = function(fr){ try { if (fr.contentWindow.location.href !== 'about:blank' && fr.contentDocument.readyState === 'complete') audWire(fr.contentWindow, true); } catch(e){} };
      d.addEventListener('load', function(e){ if (e.target && e.target.tagName === 'IFRAME') nest(e.target); }, true); [].forEach.call(d.querySelectorAll('iframe'), nest); } catch(e){} }
  document.addEventListener('pointerdown', tap, true);
  /* warm up the decode early so the first screen starts quickly */
  /* but never while the loading screen animates: decoding the music blocks the page for a moment */
  var warm = function(){ var sp = document.getElementById('hl-sp'); /* owner 2026-12-24: 음악은 시작 화면에서 '눌러서 시작'을 기다리는 동안 미리 풀어 둠 — 누를 때 화면이 버벅이거나 소리가 지직거리지 않게 */ if (sp && !sp.classList.contains('rdy')) { setTimeout(warm, 400); return; } if (isOn()) { try { load(); } catch(e){} } };
  try { if (navigator.serviceWorker && !navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', warm, { once: true }); else warm(); } catch(e){ warm(); }


  /* study reminder while the app is open or in the background (needs notification permission) */
  (function(){ function due(){ try { if (LS.getItem('yoolmi-rm-on') !== '1') return; if (!W.Notification || Notification.permission !== 'granted') return; var t = String(LS.getItem('yoolmi-rm-t') || '19').split(':'); var h = +t[0], m = +(t[1] || 0); var d = new Date(); var day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); if (LS.getItem('yoolmi-rm-last') === day) return; var now = d.getHours() * 60 + d.getMinutes(), at = h * 60 + m; if (now < at || now > at + 30) return; LS.setItem('yoolmi-rm-last', day); var es = LS.getItem('yoolmi-lang') === 'es'; var ti = es ? '¡Hora de estudiar coreano!' : '한국어 공부할 시간이에요!', bo = es ? 'Tosuni te espera en Hangulandia.' : '토순이가 한글란디아에서 기다리고 있어요.'; navigator.serviceWorker && navigator.serviceWorker.getRegistration ? navigator.serviceWorker.getRegistration().then(function(r){ if (r && r.showNotification) r.showNotification(ti, { body: bo, icon: 'icon-192.png', badge: 'icon-192.png', tag: 'hl-study' }); else new Notification(ti, { body: bo }); }) : new Notification(ti, { body: bo }); } catch(e){} } setInterval(due, 30000); setTimeout(due, 4000); })();
  /* 12/22 사장님: 인터넷이 없으면 앱을 쓸 수 없게. 처음부터 없으면 들어가지 않고, 쓰다가 끊기면 바로 막고 다시 연결되면 이어서 */
  (function(){
    var off = false, launch = !navigator.onLine, fails = 0, tmr = 0;
    var es = function(){ return LS.getItem('yoolmi-lang') === 'es'; };
    var ping = function(cb){ var done = false, t = setTimeout(function(){ if (!done) { done = true; cb(false); } }, 6000);
      try { fetch('version.json?ping=' + Date.now(), { cache: 'no-store' }).then(function(r){ if (done) return; done = true; clearTimeout(t); cb(!!(r && r.ok)); }, function(){ if (done) return; done = true; clearTimeout(t); cb(false); }); } catch(e){ clearTimeout(t); cb(false); } };
    var frameOff = function(on){ try { var w = F() && F().contentWindow; if (w && w.__hlOffline) w.__hlOffline(on); } catch(e){} };
    var show = function(){ if (document.getElementById('hl-off')) return; off = true; frameOff(true); try { W.__hlIntro && W.__hlIntro.hold(true); } catch(e){}
      var o = document.createElement('div'); o.id = 'hl-off'; o.setAttribute('role', 'alertdialog'); o.setAttribute('aria-modal', 'true');
      o.innerHTML = '<style>#hl-off{position:fixed;inset:0;z-index:2147483646;background:#FBF6EC;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px;box-sizing:border-box;text-align:center;font-family:"Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif;color:#3F3129;animation:hlOffF .25s ease}@keyframes hlOffF{from{opacity:0}}#hl-off img{width:150px;height:auto;margin-bottom:6px;animation:hlOffB 2.4s ease-in-out infinite}@keyframes hlOffB{50%{transform:translateY(-6px) rotate(-3deg)}}#hl-off svg{display:block;margin:0 auto 4px}#hl-off b{font-size:22px;line-height:1.3;word-break:keep-all}#hl-off p{margin:0;font-size:15px;line-height:1.5;color:#8A766B;max-width:300px;word-break:keep-all}#hl-off button{margin-top:14px;width:min(260px,80vw);height:50px;border:0;border-radius:16px;background:#F4D36B;color:#3F3129;font:inherit;font-size:17px;font-weight:700;cursor:pointer}#hl-off small{font-size:13px;color:#A08C7C;min-height:18px}</style>'
        + '<svg width="54" height="40" viewBox="0 0 54 40" aria-hidden="true"><path d="M4 14a33 33 0 0 1 46 0M11 21a23 23 0 0 1 32 0M18 28a13 13 0 0 1 18 0" fill="none" stroke="#C9B8A6" stroke-width="4" stroke-linecap="round"/><circle cx="27" cy="35" r="3.5" fill="#C9B8A6"/><path d="M8 4l38 32" stroke="#E07A5F" stroke-width="4" stroke-linecap="round"/></svg>'
        + '<img src="media/onb-exp-think.webp" alt=""><b></b><p></p><button type="button"></button><small aria-live="polite"></small>';
      o.querySelector('b').textContent = es() ? 'No hay conexión a internet' : '인터넷에 연결되어 있지 않아요';
      o.querySelector('p').textContent = launch ? (es() ? 'Hangulandia necesita internet. Activa el wifi o los datos y vuelve a intentarlo.' : '한글란디아는 인터넷이 있어야 쓸 수 있어요. 와이파이나 데이터를 켜고 다시 시도해 주세요.') : (es() ? 'Lo que hiciste hasta ahora está guardado. Seguirás donde lo dejaste al volver la conexión.' : '지금까지 한 공부는 저장되어 있어요. 다시 연결되면 하던 곳에서 이어서 해요.');
      var bt = o.querySelector('button'), sm = o.querySelector('small'); bt.textContent = es() ? 'Reintentar' : '다시 시도';
      bt.onclick = function(){ sm.textContent = es() ? 'Comprobando…' : '연결을 확인하는 중…'; check(function(ok){ if (!ok) sm.textContent = es() ? 'Todavía sin conexión' : '아직 연결되지 않았어요'; }); };
      document.body.appendChild(o); clearInterval(tmr); tmr = setInterval(function(){ check(); }, 5000); };
    var hide = function(){ var o = document.getElementById('hl-off'); clearInterval(tmr); if (!o) return; off = false; fails = 0; if (launch) { location.reload(); return; } o.style.transition = 'opacity .25s'; o.style.opacity = '0'; setTimeout(function(){ o.remove(); }, 260); frameOff(false); try { W.__hlIntro && W.__hlIntro.hold(false); } catch(e){} try { W.__hlResync && W.__hlResync('back'); } catch(e){} };
    var check = function(cb){ if (!navigator.onLine) { cb && cb(false); return; } ping(function(ok){ if (ok) hide(); cb && cb(ok); }); };
    W.__hlIsOffline = function(){ return off; };
    W.addEventListener('offline', function(){ show(); });
    W.addEventListener('online', function(){ check(); });
    if (launch) show(); else ping(function(ok){ if (!ok) ping(function(ok2){ if (!ok2) { launch = true; show(); } }); });
    /* 와이파이는 켜져 있지만 인터넷이 안 될 때: 화면을 보는 동안 가끔 확인 */
    setInterval(function(){ if (off || document.hidden || !navigator.onLine) return; ping(function(ok){ fails = ok ? 0 : fails + 1; if (fails >= 2) show(); }); }, 45000);
  })();
  /* back gesture / back button: close what is open, then go home, then ask once before leaving */
  var hlArmed = false, hlBye = 0;
  function hlArm(){ if (hlArmed) return; try { history.pushState({ hlTrap: 1 }, '', location.href); hlArmed = true; } catch(e){} }
  document.addEventListener('pointerdown', hlArm, true);
  function hlVis(e){ var r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false; var v = e.ownerDocument.defaultView; if (r.bottom < 0 || r.top > v.innerHeight || r.right < 0 || r.left > v.innerWidth) return false; var x = Math.min(v.innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(v.innerHeight - 1, Math.max(0, r.top + r.height / 2)); var t = e.ownerDocument.elementFromPoint(x, y); return !!t && (t === e || e.contains(t) || t.contains(e)); }
  var HL_BK = /^(닫기|뒤로|홈으로|홈으로 나가기|채팅 목록으로|단계 선택으로|.+ 닫기|Cerrar.*|Atrás|Volver.*|Salir al inicio|일시정지|Pausa|Pausar|그만하기|Salir)$/;
  /* 12/22 사장님: 뒤로 가기 확인 창 (앱 공통 모양, 버튼 그림자 없음) */
  function hlAsk(title, sub, yes, no, onYes, onNo, ai){ hlFont(); var o = document.getElementById('hl-ask'); if (o) o.remove(); o = document.createElement('div'); o.id = 'hl-ask'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.innerHTML = '<style>#hl-ask{position:fixed;inset:0;z-index:2147483600;background:rgba(40,28,22,.5);display:flex;align-items:center;justify-content:center;font-family:"Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif;animation:hlAskF .2s ease}@keyframes hlAskF{from{opacity:0}}#hl-ask .hb{display:block;width:min(320px,calc(100vw - 40px));background:#FFFBF3;border-radius:22px;padding:22px 18px 16px;box-sizing:border-box;text-align:center;color:#3F3129;animation:hlAskP .28s cubic-bezier(.3,1.4,.5,1)}@keyframes hlAskP{from{transform:scale(.88);opacity:0}}#hl-ask b{display:block;font-size:20px;line-height:1.3;word-break:keep-all}#hl-ask p{text-wrap:balance;margin:6px 0 16px;font-size:14px;color:#8A766B;line-height:1.4;word-break:keep-all}#hl-ask .r{display:flex;gap:8px}#hl-ask button{flex:1;height:46px;border:0;border-radius:14px;font:inherit;font-size:16px;font-weight:700;cursor:pointer}#hl-ask .n{background:#F2E6D8;color:#5B3A1E}#hl-ask .ai{display:flex;flex-direction:column;align-items:center;gap:4px;margin:-4px 0 8px}#hl-ask .ai img{width:56px;height:56px;object-fit:contain}#hl-ask .ai span{font-size:11.5px;font-weight:700;color:#C07A2C;letter-spacing:.04em}#hl-ask .y{background:#F4D36B;color:#3F3129}</style><div class="hb"><b></b><p></p><div class="r"><button type="button" class="y"></button><button type="button" class="n"></button></div></div>';
    if (ai) { var hd = document.createElement('div'); hd.className = 'ai'; hd.innerHTML = '<img alt="" src="media/' + String(ai).replace('ai_', 'ai-').replace(/[^a-z-]/g, '') + '.webp"><span>HANGULANDIA ' + (LS.getItem('yoolmi-lang') === 'es' ? 'IA' : 'AI') + '</span>'; var bx = o.querySelector('.hb'); bx.insertBefore(hd, bx.firstChild); } o.querySelector('b').textContent = title; o.querySelector('p').textContent = sub || ''; if (!sub) { o.querySelector('p').style.display = 'none'; o.querySelector('b').style.marginBottom = '16px'; } o.querySelector('.y').textContent = yes; o.querySelector('.n').textContent = no;
    var done = false; var close = function(){ if (done) return; done = true; o.__no = null; o.style.pointerEvents = 'none'; if (!o.animate || (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches)) { o.remove(); return; } var hb = o.querySelector('.hb'); if (o.__fold) { [].forEach.call(hb.children, function(c){ c.animate([{ opacity: 0 }], { duration: 110, fill: 'forwards' }); }); hb.animate([{ transform: 'none' }, { transform: o.__fold, offset: .92 }, { transform: o.__fold, opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'forwards' }).onfinish = function(){ o.remove(); }; o.animate([{ backgroundColor: 'rgba(40,28,22,0)' }], { duration: 260, fill: 'forwards' }); setTimeout(function(){ o.remove(); }, 380); return; } hb && hb.animate([{ transform: 'none' }, { transform: 'scale(.95)' }], { duration: 170, easing: 'ease-in', fill: 'forwards' }); o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, easing: 'ease-in', fill: 'forwards' }).onfinish = function(){ o.remove(); }; setTimeout(function(){ o.remove(); }, 260); };
    /* 2026-12-26 사장님 확정: AI가 묻는 창은 화면의 AI 구슬에서 펼쳐지고 그리로 돌아감 */ setTimeout(function(){ try { if (!o.isConnected || done || W.matchMedia('(prefers-reduced-motion: reduce)').matches) return; var a = F() && F().contentDocument.querySelector('[data-tsn] .tsn-ai'), r = a && a.getBoundingClientRect(); if (!r || r.width < 9 || r.top <= 0) return; var hb = o.querySelector('.hb'); hb.style.animation = 'none'; var b = hb.getBoundingClientRect(); o.__fold = 'translate(' + (r.left + r.width / 2 - b.left - b.width / 2) + 'px,' + (r.top + r.height / 2 - b.top - b.height / 2) + 'px) scale(.14,.2)'; hb.animate([{ transform: o.__fold }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.8,.25,1)' }); [].forEach.call(hb.children, function(c){ c.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: .45 }], { duration: 440 }); }); } catch(e){} }, 0);
    o.__no = function(){ close(); onNo && onNo(); };
    o.querySelector('.n').onclick = o.__no; o.onclick = function(e){ if (e.target === o) o.__no(); };
    o.querySelector('.y').onclick = function(){ close(); onYes && onYes(); };
    document.body.appendChild(o); }
  W.__hlAsk = hlAsk;
  /* 12/26 사장님: 다이어리 배지 퀴즈 = 단어 비. 앱 위에 게임 창이 뜸. 단어 · 금테 · 당근은 Quiz의 rainQuiz */
  W.__hlRain = function(h){ if (document.getElementById('hl-rain')) return; W.RAINHOST = h;
    var o = document.createElement('div'); o.id = 'hl-rain'; o.style.cssText = 'position:fixed;inset:0;z-index:2147482000;box-sizing:border-box;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px);background:#1B2347;opacity:0;transition:opacity .22s';
    var g = document.createElement('iframe'); g.title = h.lang === 'es' ? 'Lluvia de palabras' : '단어 비'; g.src = 'rain/index.html'; g.style.cssText = 'display:block;width:100%;height:100%;border:0'; g.onload = function(){ o.style.opacity = '1'; try { g.contentWindow.focus(); } catch(e){} };
    h.close = function(){ if (h.__x) return; h.__x = 1; o.style.pointerEvents = 'none'; o.style.opacity = '0'; setTimeout(function(){ o.remove(); W.RAINHOST = null; }, 240); if (h.onClose) h.onClose(); };
    o.appendChild(g); document.body.appendChild(o); };
  function hlBack(){
    if (W.RAINHOST && document.getElementById('hl-rain')) { (W.RAINHOST.back || W.RAINHOST.close)(); return true; }
    var f = F(), d, w; try { w = f.contentWindow; d = f.contentDocument; } catch(e){ return false; }
    if (!d || f.style.display === 'none') return false;
    /* 처음 쓰는 사람 안내 중 → 건너뛸지 물어봄 */
    var ob = d.getElementById('hl-onb'); if (ob) { var es0 = LS.getItem('yoolmi-lang') === 'es'; hlAsk(es0 ? '¿Saltar la guía?' : '안내를 건너뛸까요?', d.defaultView && /Main/.test(d.defaultView.location.pathname) ? (es0 ? 'Si dudas, toca a tu IA cuando quieras.' : '궁금할 때 AI를 누르면 할 일을 알려 줘요.') : (es0 ? 'Puedes volver a verla desde los personajes.' : '나중에 토순이를 누르면 다시 들을 수 있어요.'), es0 ? 'Saltar' : '건너뛰기', es0 ? 'Seguir' : '계속 보기', function(){ var sk = ob.querySelector('.sk'); if (sk) sk.click(); else ob.remove(); }); return true; }
    /* 화면이 직접 정한 뒤로 가기 (하는 중이면 '그만둘까요?' 등) */
    try { if (w.__hlBack) { hlBackAnim = Date.now(); var r0 = w.__hlBack(); if (r0) return r0; hlBackAnim = 0; } } catch(e){}
    var tr = d.getElementById('hl-tour'); if (tr) { var sk = [].slice.call(tr.querySelectorAll('button')).filter(function(b){ return /건너뛰기|Saltar|닫기|Cerrar/.test(b.textContent + (b.getAttribute('aria-label') || '')); })[0]; if (sk) sk.click(); else tr.remove(); return true; }
    /* 12/22 사장님: 열린 창이 있으면 먼저 그 창을 닫음 (닫기·×·취소·나중에 순서, 없으면 확인) */
    var MD = [].slice.call(d.querySelectorAll('[role=dialog],[role=alertdialog],[aria-modal="true"],details[open].mp-chat')).filter(function(e){ if (e.id === 'hl-onb') return false; var r = e.getBoundingClientRect(); if (r.width < 40 || r.height < 40) return false; var cs = w.getComputedStyle(e); return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0.05; });
    if (MD.length && !(w.__hlLastMd === MD[MD.length - 1] && Date.now() - (w.__hlLastMdT || 0) < 5000)) { var md = MD[MD.length - 1]; w.__hlLastMd = md; w.__hlLastMdT = Date.now(); var PR = [/^(닫기|×|✕|✖|x|X|Cerrar)$/, /닫기|접기|Cerrar|Plegar/, /^(취소|아니요|아니오|Cancelar|No)$/, /나중에|Más tarde|더 있을래요|Quedarme|계속 (읽기|보기|할래요)|Seguir|돌아가기|Volver/, /^(확인|좋아요|알겠어요|OK|Entendido|Vale)$/, /^(홈으로|Ir al inicio|Salir al inicio)$/];
      var cands = [].slice.call(md.querySelectorAll('button,a,[role=button]')).filter(function(b){ return hlVis(b); });
      for (var pi = 0; pi < PR.length; pi++) { var hit = cands.filter(function(b){ var l = (b.getAttribute('aria-label') || b.textContent || '').replace(/\s+/g, ' ').trim(); return PR[pi].test(l); }).pop(); if (hit) { setTimeout(function(){ hit.click(); }, 30); return true; } }
      if (md.tagName === 'DETAILS') { md.removeAttribute('open'); return true; }
      /* 닫기 버튼이 없는 말풍선 창: 바깥(바탕)을 누른 것처럼 */ var mr = md.getBoundingClientRect(), full = mr.width >= w.innerWidth * 0.9 && mr.height >= w.innerHeight * 0.85, bgEl = full ? md : md.parentElement; if (bgEl) { try { bgEl.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); bgEl.dispatchEvent(new w.PointerEvent('pointerdown', { bubbles: true })); } catch(e){} return true; } }
    var bs = [].slice.call(d.querySelectorAll('button,a,[role=button]')).filter(function(b){ var l = (b.getAttribute('aria-label') || b.textContent || '').trim(); return HL_BK.test(l) && !b.closest('nav') && hlVis(b); });
    if (bs.length) { var bb = bs[bs.length - 1]; setTimeout(function(){ bb.click(); }, 30); return true; }
    var dm = [].slice.call(d.querySelectorAll('[data-hl-back]')).filter(function(e){ var r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4; }).pop();
    if (dm) { setTimeout(function(){ dm.click(); }, 30); return true; }
    var nm = ''; try { nm = w.location.pathname.split('/').pop(); } catch(e){}
    if (nm && nm !== 'Main.dc.html') { hlBackAnim = Date.now(); show('Main.dc.html'); return 'nav'; }
    return false;
  }
  
  /* one screen change: step back onto the base entry first, so both entries always hold the same screen */
  var hlLoadArm = false, hlBackAnim = 0;
  /* Screen pool (owner 2026-12-06: switching tabs must not stutter). The main tabs stay loaded in their own
     frames; switching shows the kept frame at once. A screen that is not loaded yet loads behind the current
     one and swaps in only when ready, so there is never a blank or half-drawn screen. The visible frame always
     carries id "hl-f". */
  var POOL = { 'Main.dc.html': 1, 'Mapa.dc.html': 1, 'Quiz.dc.html': 1, 'Carta.dc.html': 1 }, MAXKEEP = 5;
  var frames = {}, lru = [], want = null;
  function F(){ return document.getElementById('hl-f'); }
  function abs(u){ try { return new URL(u, (F() && F().contentWindow && F().contentWindow.location.href !== 'about:blank') ? F().contentWindow.location.href : location.href); } catch(e){ return null; } }
  function keyOf(U){ var n = U.pathname.split('/').pop(); if (!POOL[n]) return 'misc'; return n + (n === 'Quiz.dc.html' && U.hash === '#words' ? '#words' : ''); }
  function sameDoc(fr, U){ try { var L = fr.contentWindow.location; return L.pathname === U.pathname && L.search === U.search; } catch(e){ return false; } }
  function setHidden(fr, on){ try { var d = fr.contentDocument, w = fr.contentWindow; if (!d) return;
      Object.defineProperty(d, 'hidden', { configurable: true, get: function(){ return on || document.hidden; } }); /* 2026-12-26: 화면을 한 번 옮긴 뒤에는 앱을 가려도(전화 · 다른 앱) 화면이 '보이는 중'으로 알던 것 */
      Object.defineProperty(d, 'visibilityState', { configurable: true, get: function(){ return on || document.hidden ? 'hidden' : 'visible'; } });
      if (on) { voiceHush(w); try { w.dispatchEvent(new w.PageTransitionEvent('pagehide', { persisted: true })); } catch(e){} try { w.speechSynthesis && w.speechSynthesis.cancel(); } catch(e){} try { [].forEach.call(d.querySelectorAll('audio,video'), function(m){ try { m.pause(); } catch(x){} }); } catch(e){} }
      d.dispatchEvent(new w.Event('visibilitychange'));
      if (!on) { try { w.dispatchEvent(new w.PageTransitionEvent('pageshow', { persisted: true })); } catch(e){} try { w.dispatchEvent(new w.Event('focus')); } catch(e){} }
    } catch(e){} }
  function touch(k){ var i = lru.indexOf(k); if (i >= 0) lru.splice(i, 1); lru.push(k);
    while (lru.length > MAXKEEP) { var old = lru.shift(), fr = frames[old]; if (fr && fr !== F()) { delete frames[old]; try { fr.remove(); } catch(e){} } else if (fr) { lru.push(old); break; } } }
  function mkFrame(){ var o = document.getElementById('hl-f') || document.querySelector('iframe[data-hl-frame]'); var fr = document.createElement('iframe');
    ['title', 'allow', 'style'].forEach(function(a){ var v = o && o.getAttribute(a); if (v) fr.setAttribute(a, v); });
    fr.setAttribute('data-hl-frame', '1'); fr.style.display = 'none'; fr.style.zIndex = ''; (o && o.parentNode ? o.parentNode : document.body).insertBefore(fr, o ? o.nextSibling : null);
    fr.addEventListener('load', function(){ onLoad(fr); }); try { W.__hlOnNewFrame && W.__hlOnNewFrame(fr); } catch(e){} return fr; }
  /* 2026-12-26 사장님 확정: 화면 넘어가기. 맵·단어 = 구름이 지나가기, 마을·카페 = 옆으로 밀기(메뉴 순서 방향), 홈 = 누른 곳에서 동그랗게 열리기. 그 밖은 겹치며 바뀜 */
  var TR = null, trRM = function(){ try { return W.matchMedia('(prefers-reduced-motion: reduce)').matches || !document.body.animate; } catch(e){ return true; } };
  var trKind = function(k, fr){ var p = k; try { if (k === 'misc') p = fr.contentWindow.location.pathname.split('/').pop(); } catch(e){} return trRM() ? '' : /^Main/.test(p) ? 'dot' : (/^Mapa/.test(p) || k === 'Quiz.dc.html#words') ? 'slide' /* 2026-12-27 사장님: 구름이 안 어울림 → 맵 · 단어도 메뉴 순서대로 옆으로 */ : /^(Quiz|Cafe)/.test(p) ? 'slide' : ''; };
  var trIdx = function(k){ return k === 'Mapa.dc.html' ? 0 : k === 'Quiz.dc.html#words' ? 1 : /^Main/.test(k) ? 2 : /^Quiz/.test(k) ? 3 : k === 'misc' ? 4 : 2; };
  var trNav = function(fr){ try { return fr.contentDocument.querySelector('nav.hl-nv'); } catch(e){ return null; } };
  var trHome = function(fr){ return /^Main/.test(fr && fr.__key || ''); }; /* 2026-12-26: 홈만 나무 선반이라, 홈에서 나가면 선반이 내려가고 돌아오면 올라옴 */
  var trStop = function(){ var t = TR; TR = null; if (t) t.end(); };
  /* 구름: 아래 메뉴(와 물 주기 버튼)는 가리지 않게 잘라 둠 */
  function trCloud(cur, dir){ var w = W.innerWidth, h = W.innerHeight, nv = trNav(cur), top = h, d = 'M0 0H' + w + 'V'; try { if (nv && !trHome(cur)) top = nv.getBoundingClientRect().top || h; } catch(e){} d += top; if (top < h) try { var b = cur.contentDocument.querySelector('.ws-w'), r = b && b.getBoundingClientRect(); if (r && r.width) { var R0 = r.width / 2 + 1, cx = r.left + r.width / 2, dy = top - (r.top + r.height / 2), dx = Math.sqrt(Math.max(0, R0 * R0 - dy * dy)); if (dy < R0 && dx) d += 'H' + (cx + dx) + 'A' + R0 + ' ' + R0 + ' 0 0 0 ' + (cx - dx) + ' ' + top; } } catch(e){} d += 'H0Z';
    var o = document.createElement('div'), pad = Math.round(w * .29), H = '<rect width="' + w + '" height="' + h + '"/>', n = Math.ceil(h / (w * .3)) + 1, RR = [.2, .25, .18, .265, .21, .236, .19, .25]; for (var q = 0; q < 2; q++) for (var i = 0; i < n; i++) H += '<circle cx="' + (q ? w : 0) + '" cy="' + (i * w * .3 + 8) + '" r="' + w * RR[(i + q * 3) % 8] + '"/>';
    o.setAttribute('aria-hidden', 'true'); o.className = 'hl-cloud'; o.style.cssText = 'position:fixed;inset:0;z-index:20;overflow:hidden;pointer-events:none;clip-path:path("' + d + '")'; o.innerHTML = '<svg viewBox="' + (-pad) + ' 0 ' + (w + pad * 2) + ' ' + h + '" width="' + (w + pad * 2) + '" height="' + h + '" fill="#FFFDF6" style="position:absolute;top:0;left:' + (-pad) + 'px;will-change:transform">' + H + '</svg>'; document.body.appendChild(o);
    var g = o.firstChild, far = w + pad * 2, t0 = Date.now(), IN = 420, OUT = 480; g.animate([{ transform: 'translateX(' + (-far * dir) + 'px)' }, { transform: 'none' }], { duration: IN, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'both' });
    return { el: o, covered: function(f){ setTimeout(f, Math.max(0, IN + 10 - (Date.now() - t0))); }, open: function(){ o.style.clipPath = 'path("M0 0H' + w + 'V' + top + 'H0Z")'; g.animate([{ transform: 'none' }, { transform: 'translateX(' + far * dir + 'px)' }], { duration: OUT, easing: 'cubic-bezier(.6,0,.75,.95)', fill: 'both' }).onfinish = function(){ o.remove(); }; setTimeout(function(){ o.remove(); }, OUT + 200); }, kill: function(){ o.remove(); } }; }
  function swapTo(fr){ var cur = F(); if (fr !== cur) trStop(); var fromK = cur && cur.__key || '', dotX = null; try { var hb = trNav(cur), ha = hb && hb.querySelector('a[href^="Main"]'), hr = ha && ha.getBoundingClientRect(); if (hr && hr.width) dotX = [hr.left + hr.width / 2, hr.top + hr.height / 2]; } catch(e){} if (fr === cur) { afterShow(fr); return; }
    /* owner 2026-12-10: 새 화면이 준비될 때까지 지금 화면을 그대로 두고, 그 위로 새 화면을 페이드인 (빈 화면 깜빡임 없음) */ [].forEach.call(document.querySelectorAll('iframe'), function(x){ if (x !== cur && x !== fr && x.style.display !== 'none' && (x.id === 'hl-f' || x.hasAttribute('data-hl-frame'))) { x.style.display = 'none'; x.style.zIndex = ''; } }); /* owner 2026-12-10: 단어 탐험(퀴즈 화면)은 나갈 때 스스로 마을 화면으로 바뀌어서 겹쳐 보이면 이상함 → 퀴즈에서 나갈 때는 바로 숨김 */   if (cur) { cur.removeAttribute('id'); cur.setAttribute('data-hl-frame', '1'); cur.style.zIndex = ''; try { var cw = cur.contentWindow; voiceHush(cw); cw.speechSynthesis && cw.speechSynthesis.cancel(); [].forEach.call(cur.contentDocument.querySelectorAll('audio,video'), function(m){ try { m.pause(); } catch(x){} }); } catch(e){} }
    fr.id = 'hl-f'; /* owner 2026-12-10: 화면 전환 때 새 화면이 자리 잡은 뒤 부드럽게 나타나기 (맵 위치 튐·단어 탐험 버퍼링·홈 AI 버벅임 가림) */ clearTimeout(fr.__fadeT); fr.style.transition = 'none'; fr.style.opacity = '0'; fr.style.display = 'block'; try { var fw = fr.contentWindow; fw.dispatchEvent(new fw.Event('resize')); } catch(e){} setHidden(fr, false); afterShow(fr); var fk = fr.__key || ''; fr.style.zIndex = '3';
    if (cur) cur.__hlLeave = Date.now() + 3000;
    /* 12/28: 새 화면이 아직 안 보이는(투명한) 동안 이미 맨 위에 있어서, 한 번 더 누르면 안 보이는 메뉴가 눌려 엉뚱한 화면으로 가던 것(수첩 ✕를 두 번 누르면 맵이 아니라 홈으로) → 보일 때까지 투명한 막으로 막음 */
    var gd = document.getElementById('hl-swg') || document.body.appendChild(document.createElement('div')); gd.id = 'hl-swg'; gd.style.cssText = 'position:fixed;inset:0;z-index:4;touch-action:none'; clearTimeout(gd.__t); var ungd = function(ms){ clearTimeout(gd.__t); gd.__t = setTimeout(function(){ gd.remove(); }, ms); }; ungd(2900);
    if (fk === 'misc') { try { W.__hlCafeRot && W.__hlCafeRot(); } catch(e){} } /* 카페는 보이기 전에 먼저 가로로 돌려 둠 */
    var kind = cur ? trKind(fk, fr) : '', dir = trIdx(fk) >= trIdx(fromK) ? 1 : -1, cloud = null, dead = false;
    var hideCur = function(){ if (cur && cur !== F()) { cur.style.display = 'none'; cur.style.zIndex = ''; setHidden(cur, true); } if (F() === fr) fr.style.zIndex = ''; };
    if (kind) { hlBackAnim = 0; var An = []; if (kind === 'cloud') cloud = trCloud(cur, dir); TR = { end: function(){ if (dead) return; dead = true; clearTimeout(fr.__fadeT); if (cloud) cloud.kill(); An.forEach(function(a){ try { a.cancel(); } catch(e){} }); fr.style.opacity = '1'; hideCur(); } }; var me = TR, done = function(){ if (dead) return; dead = true; if (TR === me) TR = null; An.forEach(function(a){ try { a.cancel(); } catch(e){} }); hideCur(); }; }
    var fin = function(){ if (F() === fr) ungd(220); if (dead) return; if (kind) { try {
      if (kind === 'cloud') { cloud.covered(function(){ if (dead) return; fr.style.opacity = '1'; cloud.open(); cloud = { kill: cloud.kill }; done(); }); return; }
      var w9 = W.innerWidth, h9 = W.innerHeight;
      if (kind === 'dot') { try { trNav(fr).animate([{ translate: '0 190%' }, { translate: '0 0' }], { duration: 480, delay: 160, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'backwards' }); fr.contentDocument.querySelector('.gm-top').getAnimations({ subtree: true }).forEach(function(n){ if (/^gmSign/.test(n.animationName || '')) { n.cancel(); n.play(); n.currentTime = -300; } }); /* 팻말이 아이콘 뒤에서 다시 나옴 */ } catch(e){} var x = dotX ? dotX[0] : w9 / 2, y = dotX ? dotX[1] : h9 - 40, r9 = Math.ceil(Math.hypot(Math.max(x, w9 - x), Math.max(y, h9 - y))); fr.style.opacity = '1'; An.push(fr.animate([{ clipPath: 'circle(0px at ' + x + 'px ' + y + 'px)' }, { clipPath: 'circle(' + r9 + 'px at ' + x + 'px ' + y + 'px)' }], { duration: 440, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'both' })); setTimeout(done, 450); return; }
      var E = 'cubic-bezier(.2,.8,.25,1)', D9 = 400, nv = trNav(fr), op = { duration: D9, easing: E, fill: 'both' }; fr.style.opacity = '1'; /* 선반은 새 화면이 들어올 때 같이 내려감 */ if (trHome(cur)) try { An.push(trNav(cur).animate([{ translate: '0 0' }, { translate: '0 190%' }], { duration: 300, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'both' })); } catch(e){}
      if (nv && !trHome(cur) && nv.getBoundingClientRect().height) { /* 메뉴는 그대로 있고 내용만 밀려 들어옴 */ var nt = nv.getBoundingClientRect().top, P = function(a, b){ return 'polygon(' + a + 'px 0,' + b + 'px 0,' + b + 'px ' + nt + 'px,' + w9 + 'px ' + nt + 'px,' + w9 + 'px ' + h9 + 'px,0 ' + h9 + 'px,0 ' + nt + 'px,' + a + 'px ' + nt + 'px)'; }; An.push(fr.animate([{ clipPath: dir > 0 ? P(w9, w9) : P(0, 0) }, { clipPath: P(0, w9) }], op)); [].forEach.call(nv.parentElement.children, function(c){ if (c !== nv && c.offsetHeight && c.animate) An.push(c.animate([{ translate: dir * 100 + 'vw 0' }, { translate: '0 0' }], op)); }); }
      else An.push(fr.animate([{ translate: dir * w9 + 'px 0' }, { translate: '0 0' }], op));
      if (cur) An.push(cur.animate([{ translate: '0 0' }, { translate: -dir * w9 * .26 + 'px 0' }], op)); setTimeout(done, D9 + 10); return; } catch(e){ fr.style.opacity = '1'; done(); return; } }
      fr.style.transition = 'opacity .22s ease'; fr.style.opacity = '1'; if (Date.now() - hlBackAnim < 1500) { hlBackAnim = 0; try { fr.animate([{ transform: 'translateX(-28%)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.3,1)' }); if (cur) cur.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(30%)', opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).onfinish = function(){ try { this.cancel(); } catch(e){} }; } catch(e){} } setTimeout(function(){ if (cur && cur !== F()) { cur.style.display = 'none'; setHidden(cur, true); } if (F() === fr) fr.style.zIndex = ''; }, 240); };
    if (/Mapa/.test(fk)) { /* owner 2026-12-10: 맵은 현재 챕터로 자리 잡은 뒤에만 보여 주기 (시간 대신 맵이 알려 줄 때까지 기다림) */ var t0 = Date.now(); try { fw.__mpReady = false; } catch(e){} var poll = function(){ if (F() !== fr) return; var w2 = null; try { w2 = fr.contentWindow; } catch(e){} var el = Date.now() - t0; if ((w2 && w2.__mpReady && el >= 120) || (w2 && !w2.__mpBusy && !w2.__mpReady && el >= 350) || el >= 2500) { fin(); return; } fr.__fadeT = setTimeout(poll, 40); }; fr.__fadeT = setTimeout(poll, 40); }
    else if (/^Quiz/.test(fk)) { /* 2026-12-27: 단어 · 마을은 그림과 메뉴 칸이 다 그려진 뒤에 밀려 들어옴 (길어도 1.5초) */ var t1 = Date.now(), wd = /#words/.test(fk), qok = function(){ try { var qd = fr.contentDocument, qa = trNav(fr).querySelector('a[aria-current="page"]'), qz = wd ? qd.querySelector('.cmpz') : qd.body; if (!qa || /#words/.test(qa.getAttribute('href')) !== wd || !qz || !qz.offsetHeight) return false; return [].every.call(qz.querySelectorAll('img'), function(m){ return m.complete || m.loading === 'lazy' || !m.offsetHeight; }); } catch(e){ return false; } }, pol2 = function(){ if (F() !== fr) return; if (fr.__shown9 || Date.now() - t1 >= 1340 || qok()) { fr.__shown9 = 1; fin(); return; } fr.__fadeT = setTimeout(pol2, 40); }; fr.__fadeT = setTimeout(pol2, 160); }
    else fr.__fadeT = setTimeout(fin, 160); }
  function afterShow(fr){ try { var ws = 'main'; try { ws = (fr.contentWindow && fr.contentWindow.__hlWantScene) || (/[?&]lab=1/.test(fr.contentWindow.location.search) ? 'calm' : 'main'); /* 연구소도 마을 노래 (2026-12-26 사장님) */ } catch(e2){} W.__hlScene(ws); } catch(e){} /* 12/22: 화면이 원하는 노래(카페 등)를 덮어쓰지 않게 */
    if (hlLoadArm) { hlLoadArm = false; setTimeout(hlArm, 0); }
    try { var d = fr.contentDocument; if (d && d.title) document.title = d.title; } catch(e){}
    try { history.replaceState(history.state, '', './'); } catch(e){}
    try { W.__hlTsnRender && W.__hlTsnRender(); } catch(e){} }
  /* 2026-12-29 사장님: 회원이 아니면(또는 확인 전이면) 홈의 안내 화면 말고는 못 감 */
  function barred(){ try { return !!(W.__hlAuth && W.__hlAuth.enabled) && W.localStorage.getItem('yoolmi-paid') !== '1'; } catch(e){ return false; } }
  function show(u){ if (barred() && !/Main\.dc\.html/.test(String(u || ''))) u = 'Main.dc.html'; var U = abs(u); if (!U) return; W.__hlNavT = Date.now(); var k = keyOf(U); want = k; try { filmGo(filmOf(U.href)); } catch(e){} var cur = F(), fr = frames[k];
    if (fr && !fr.isConnected) { delete frames[k]; fr = null; }
    if (fr && fr.__ready && sameDoc(fr, U) && k !== 'misc') { touch(k); swapTo(fr); return; }
    if (!fr) { fr = (!cur || !cur.__key) ? cur : mkFrame(); frames[k] = fr; fr.__key = k; }
    touch(k); if (!fr.__ready && fr.__href === U.href) return; fr.__ready = false; fr.__shown9 = 0; fr.__href = U.href;
    try { fr.contentWindow.location.replace(U.href); } catch(e){ fr.src = U.href; } }
  /* 12/25 owner: 3D 카페는 가로로만. 폰을 세워 들고 있으면 카페 화면(iframe)을 통째로 90도 돌려서 가로로 보여 줌.
     카페 안에서는 늘 가로 화면으로 보이니 배치·터치 좌표는 그대로. 안드로이드 설치 앱은 진짜 가로 고정도 시도. 레시피 연구소(lab=1)는 세로 화면용이라 그대로 세로 */
  (function(){ var probe = null, locked = false, lastK = '';
    /* 12/25 사장님: 카페에 들어갈 때 '폰을 옆으로 돌려 주세요' 그림 2초 (카페 로딩 화면 위에. 누르거나 폰을 돌리면 바로 닫힘) */
    var hint = function(){ try { var old = document.getElementById('hl-rothint'); if (old) old.remove(); var ko = (LS.getItem('yoolmi-lang') || 'es') === 'ko', d = document.createElement('div'); d.id = 'hl-rothint';
      d.style.cssText = 'position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;background:#FFF7EC;transition:opacity .35s';
      d.innerHTML = '<style>@keyframes hlRh{0%,22%{transform:rotate(0)}62%,100%{transform:rotate(90deg)}}@media(prefers-reduced-motion:reduce){#hl-rothint svg{animation:none!important;transform:rotate(90deg)}}</style><svg viewBox="0 0 110 110" width="132" height="132" style="animation:hlRh 1.5s ease-in-out both"><rect x="33" y="12" width="44" height="86" rx="10" fill="#fff" stroke="#4A3628" stroke-width="3.5"/><rect x="39" y="21" width="32" height="62" rx="4" fill="#FBD9B5"/><circle cx="55" cy="90.5" r="2.8" fill="#4A3628"/></svg><b style="font:700 21px Yoolmi Hand,Fredoka,\'Noto Sans KR\',sans-serif;color:#4A3628;text-align:center">' + (ko ? '폰을 옆으로 돌려 주세요' : 'Gira tu teléfono') + '</b>';
      var end = function(){ if (d.__e) return; d.__e = 1; d.style.opacity = '0'; setTimeout(function(){ d.remove(); }, 360); }; d.addEventListener('click', end); d.__end = end; document.body.appendChild(d); try { if (!trRM()) { d.animate([{ translate: '100% 0' }, { translate: '0 0' }], { duration: 400, easing: 'cubic-bezier(.2,.8,.25,1)' }); } } catch(e){} setTimeout(end, 2000); } catch(e){} };
    var ins = function(){ try { if (!probe) { probe = document.createElement('div'); probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)'; document.body.appendChild(probe); } var cs = getComputedStyle(probe); return [parseFloat(cs.paddingTop) || 0, parseFloat(cs.paddingBottom) || 0]; } catch(e){ return [0, 0]; } };
    var isCafe = function(fr){ try { var l = fr.contentWindow.location; return /Cafe\.dc\.html/.test(l.pathname) && !/lab=1|tab=1/.test(l.search); /* 카페 탭(가게 앞)과 연구소는 세로 화면 */ } catch(e){ return false; } };
    var PROPS = ['position', 'left', 'top', 'right', 'bottom', 'width', 'height', 'transform', 'transformOrigin', 'maxWidth', 'maxHeight'];
    var clear = function(x){ if (!x.__hlRot) return; var o = x.__hlRotO || {}; PROPS.forEach(function(k){ x.style[k] = o[k] || ''; }); x.__hlRot = null; try { x.contentWindow.dispatchEvent(new x.contentWindow.Event('resize')); } catch(e){} };
    /* 12/27 사장님: 카페만 가로, 나머지는 무조건 세로. 폰을 눕히면 작아진 세로 화면이 가운데 나오던 것 → 앱 전체(body)를 되돌려서 폰 기준으로 늘 세로로 보임.
       설치 앱은 진짜 세로 고정도 시도. 자판이 올라와 낮아진 것은 눕힌 것이 아니므로 화면 방향 값으로만 봄. 컴퓨터(마우스)는 그대로.
       잠근 동안 innerWidth · innerHeight는 세로 값으로 알려 줌(구름 · 창 크기 계산이 그대로 맞게) */
    var gw = Object.getOwnPropertyDescriptor(W, 'innerWidth'), gh = Object.getOwnPropertyDescriptor(W, 'innerHeight'), pk = '', PB = null;
    var realW = function(){ return gw && gw.get ? gw.get.call(W) : W.innerWidth; }, realH = function(){ return gh && gh.get ? gh.get.call(W) : W.innerHeight; };
    if (gw && gw.get && gh && gh.get) { try { Object.defineProperty(W, 'innerWidth', { configurable: true, get: function(){ return PB ? PB[0] : realW(); }, set: gw.set }); Object.defineProperty(W, 'innerHeight', { configurable: true, get: function(){ return PB ? PB[1] : realH(); }, set: gh.set }); } catch(e){} }
    var turned = function(){ try { if (!W.matchMedia('(pointer: coarse)').matches || realW() <= realH()) return 0; var so = screen.orientation, a = so && so.type ? (/^landscape/.test(so.type) ? so.angle : -1) : W.orientation; if (a === -1 || a === 0 || a === 180 || a == null) return so && so.type && /^landscape/.test(so.type) && a !== -1 ? 90 : 0; return a === 270 || a === -90 ? 270 : 90; } catch(e){ return 0; } };
    var stand = function(){ try { return W.matchMedia('(display-mode: standalone)').matches || W.matchMedia('(display-mode: fullscreen)').matches; } catch(e){ return false; } };
    var upright = function(cafe){ var a = cafe ? 0 : turned(), w = realW(), h = realH(), b = document.body.style, k = a ? [a, w, h].join() : ''; if (k === pk) return; var was = pk; pk = k;
      if (!a) { PB = null; ['left', 'top', 'right', 'bottom', 'width', 'height', 'transform', 'transformOrigin'].forEach(function(n){ b[n] = ''; }); b.removeProperty('--vw'); b.removeProperty('--vh'); }
      else { if (!was && stand()) { try { screen.orientation.lock('portrait').catch(function(){}); } catch(e){} }
        var cs = null; try { if (!sprobe) { sprobe = document.createElement('div'); sprobe.style.cssText = 'position:fixed;width:0;height:0;visibility:hidden;pointer-events:none;padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)'; document.documentElement.appendChild(sprobe); } cs = getComputedStyle(sprobe); } catch(e){}
        var l = cs ? parseFloat(cs.paddingLeft) || 0 : 0, r = cs ? parseFloat(cs.paddingRight) || 0 : 0, H = w - l - r; PB = [h, H];
        b.left = l + 'px'; b.top = '0'; b.right = 'auto'; b.bottom = 'auto'; b.width = h + 'px'; b.height = H + 'px'; b.transformOrigin = '0 0'; b.transform = a === 90 ? 'translateY(' + h + 'px) rotate(-90deg)' : 'translateX(' + H + 'px) rotate(90deg)'; b.setProperty('--vw', h / 100 + 'px'); b.setProperty('--vh', H / 100 + 'px'); }
      document.documentElement.classList.toggle('hl-up', !!a); if (!busyR) { busyR = 1; try { W.dispatchEvent(new Event('resize')); } catch(e){} busyR = 0; } }, sprobe = null, busyR = 0;
    var apply = function(){ try { var fr = F(); [].forEach.call(document.querySelectorAll('iframe'), function(x){ if (x !== fr && !(x.style.display !== 'none' && x.__hlLeave > Date.now())) clear(x); /* 2026-12-26: 카페에서 나가는 동안 옆으로 돌린 화면이 풀려 까맣게 번쩍이던 것 */ }); if (!fr) { upright(false); return; }
      var cafe = isCafe(fr), vw = realW(), vh = realH(); upright(cafe);
      if (cafe && !locked) { locked = true; try { var so = screen.orientation, st = stand(); if (st && so && so.lock) so.lock('landscape').catch(function(){}); } catch(e){} }
      if (!cafe) lastK = '';
      if (!cafe && locked) { locked = false; try { screen.orientation.unlock(); if (stand()) screen.orientation.lock('portrait').catch(function(){}); } catch(e){} }
      var R = document.documentElement; if (!R.__hlCrotCss) { R.__hlCrotCss = 1; var cs = document.createElement('style'); cs.textContent = '.hl-crot #hl-inst,.hl-crot #hl-sdark{display:none!important}'; document.head.appendChild(cs); }
      R.classList.toggle('hl-crot', !!(cafe && vw < vh));
      if (!cafe || vw >= vh) { var rh = document.getElementById('hl-rothint'); if (rh && rh.__end) rh.__end(); clear(fr); return; }
      var t = ins(), L = vh - t[0] - t[1], k = [vw, vh, t[0], t[1]].join(); if (fr.__hlRot === k) return;
      if (!fr.__hlRot && lastK !== 'cafe') hint();
      lastK = 'cafe';
      if (!fr.__hlRot) { var o = {}; PROPS.forEach(function(p){ o[p] = fr.style[p]; }); fr.__hlRotO = o; }
      fr.__hlRot = k; fr.style.position = 'fixed'; fr.style.left = '0'; fr.style.top = t[0] + 'px'; fr.style.right = 'auto'; fr.style.bottom = 'auto'; fr.style.maxWidth = 'none'; fr.style.maxHeight = 'none';
      fr.style.width = L + 'px'; fr.style.height = vw + 'px'; fr.style.transformOrigin = '0 0'; fr.style.transform = 'translateX(' + vw + 'px) rotate(90deg)';
      try { fr.contentWindow.dispatchEvent(new fr.contentWindow.Event('resize')); } catch(e){} } catch(e){} };
    W.__hlCafeRot = apply; W.addEventListener('resize', apply); try { W.visualViewport && W.visualViewport.addEventListener('resize', apply); } catch(e){} setInterval(apply, 300); W.addEventListener('orientationchange', apply); apply(); })();
  /* after home has settled, quietly load the other tabs behind it, one at a time, so even the first switch is instant */
  /* owner 2026-12-08: 미션을 하면 AI에 금 테두리 · 홈에선 눌러서 햇빛 받기, 맵에선 누르면 홈으로 가서 바로 재생 */
  (function(){ var SCSS = '.tsn-ai.hl-sun{box-shadow:0 0 0 2.5px #F2C14E;animation:hlSunR 1.6s ease-out infinite}@keyframes hlSunR{0%{box-shadow:0 0 0 2.5px #F2C14E,0 0 0 0 rgba(242,193,78,.7)}100%{box-shadow:0 0 0 2.5px #F2C14E,0 0 0 14px rgba(242,193,78,0)}}.hl-sunb{position:absolute;right:-6px;top:-6px;z-index:5;min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;border-radius:999px;background:#fff;color:#8A5A12;border:1.5px solid #F2C14E;font:800 12px/15px Fredoka,sans-serif;pointer-events:none;display:flex;align-items:center;gap:2px}.hl-sunb svg{display:block;width:13px;height:13px;animation:none!important}.hl-sunh .tsn .tsn-dot,.hl-sunh .tsn .tsn-h .gm-ail{display:none!important}@media (prefers-reduced-motion:reduce){.tsn-ai.hl-sun{animation:none}}';
    var rd = function(k){ try { return JSON.parse(LS.getItem(k) || 'null'); } catch(e){ return null; } };
    var pend = function(){ var d = new Date().toDateString(), l = rd('yoolmi-sun-lit'), o = rd('yoolmi-sun-shown'); if (!l || l.d !== d) return 0; return Math.max(0, l.n - (o && o.d === d ? o.n : 0)); };
    var tick = function(){ try { var fr = F(); if (!fr) return; var cw = fr.contentWindow, cd = cw.document, p = cw.location.pathname; if (!cd || !cd.body) return; var isMain = /Main\.dc\.html/.test(p), isMap = /Mapa\.dc\.html/.test(p); if (!isMain && !isMap) return;
      var n = pend(); var ai = cd.querySelector('[data-tsn] .tsn-ai');
      if (!cd.getElementById('hl-sun-css')) { var st = cd.createElement('style'); st.id = 'hl-sun-css'; st.textContent = SCSS; cd.head.appendChild(st); }
      if (!cd.__hlSunClk) { cd.__hlSunClk = 1; cd.addEventListener('click', function(ev){ try { if (!pend()) return; var h = ev.target && ev.target.closest && ev.target.closest('.tsn-h,.tsn-ai'); if (!h) return; ev.preventDefault(); ev.stopPropagation(); if (/Main\.dc\.html/.test(cw.location.pathname)) { if (cw.__sunPlay) cw.__sunPlay(); } else { LS.setItem('yoolmi-sun-play', String(Date.now())); if (W.__hlGo) W.__hlGo('Main.dc.html'); } } catch(e){} }, true); }
      if (ai) { ai.classList.toggle('hl-sun', n > 0); cd.body.classList.toggle('hl-sunh', n > 0); /* 햇빛이 있는 동안 완료 표시와 겹치지 않게 */ var b = ai.querySelector('.hl-sunb'); if (n > 0) { if (!b) { b = cd.createElement('span'); b.className = 'hl-sunb'; ai.style.position = ai.style.position || 'relative'; ai.appendChild(b); } if (b.__n !== n) { b.__n = n; /* 햇빛 그림 + 개수(당근으로 보이지 않게) */ b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4M4.6 4.6l2.8 2.8M16.6 16.6l2.8 2.8M4.6 19.4l2.8-2.8M16.6 7.4l2.8-2.8" stroke="#F2A93B" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="12" r="5" fill="#F6C445"/></svg>' + n; } } else if (b) b.remove(); }
      if (isMain && !document.getElementById('hl-sp') && !document.getElementById('hl-story') && cd.visibilityState !== 'hidden' && (LS.getItem('yoolmi-tour-main') === 'done' || LS.getItem('yoolmi-tour') === 'done') && !LS.getItem('yoolmi-onb-flow') && !(function(){ var ins = document.getElementById('hl-inst'); return ins && ins.offsetParent !== null && !ins.hidden; })()) { var now = Date.now();
        if (n > 0 && cw.__sunPlay && cd.querySelector('.ws-sd') && (!cd.__hlAuto || now - cd.__hlAuto > 6000)) { cd.__hlAuto = now; setTimeout(function(){ try { cw.__sunPlay(); } catch(e){} }, 500); /* owner 2026-12-23: 홈에 오면 햇빛을 더 빨리(1초 → 0.5초) */ }
        else if (n === 0 && cw.__aiHello && (!cd.__hlAuto || now - cd.__hlAuto > 4000) && !cd.__hlHello) { cd.__hlHello = 1; setTimeout(function(){ try { if (!cw.__aiHello()) cd.__hlHello = 0; } catch(e){} }, 1200); } }
      if (isMain && n === 0) { var af0 = LS.getItem('yoolmi-td-after') || ''; var af = +(af0.replace('L', '') || 0); if (af && Date.now() - af > 2500 && Date.now() - af < (af0.charAt(0) === 'L' ? 1800000 : 120000) && cw.__tdOpen) { LS.removeItem('yoolmi-td-after'); try { cw.__tdOpen(); } catch(e){} } } if (isMain && n > 0) { var pl = +(LS.getItem('yoolmi-sun-play') || 0); if (pl && Date.now() - pl < 60000 && cw.__sunPlay && cd.querySelector('.ws-sd')) { LS.removeItem('yoolmi-sun-play'); setTimeout(function(){ try { cw.__sunPlay(); } catch(e){} }, 600); } }
    } catch(e){} };
    setInterval(tick, 500); })();
  /* owner 2026-12-13: 퀴즈 체력 회복 미션(책·단어 탐험·채팅)을 마치면 위에서 배너가 툭 — AI 종류마다 다른 모양 */
  (function(){ try {
    var dk = function(){ var z = window.__hlD(); return z.getUTCFullYear() * 10000 + (z.getUTCMonth() + 1) * 100 + z.getUTCDate(); };
    var J = function(k){ try { return JSON.parse(LS.getItem(k) || 'null'); } catch(e){ return null; } };
    var done = function(){ var d = dk(), o = {}; o.book = LS.getItem('yoolmi-hpq-book') === String(d); o.voc = LS.getItem('yoolmi-hpq-voc') === String(d); var c = J('yoolmi-hpq-chat'); o.chat = !!(c && c.d === d && (c.n || 0) >= 5); return o; };
    
    var prev = done();
    var aiKey = function(){ try { var eq = J('yoolmi-equip') || {}, ow = J('yoolmi-owned') || []; return eq.ai && ow.indexOf(eq.ai) >= 0 ? eq.ai : 'ai_star'; } catch(e){ return 'ai_star'; } };
    var left = function(){ try { var H = J('yoolmi-hp'); if (!H || H.d !== dk()) return null; var o = done(); return Math.max(0, H.b + (o.book ? 1 : 0) + (o.voc ? 1 : 0) + (o.chat ? 1 : 0) + (H.r || 0) + (H.a || 0) - H.u); } catch(e){ return null; } };
    var CSS = '#hl-hpb{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 10px);z-index:2147483647;width:min(360px,calc(100vw - 24px));transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:9px 12px;box-sizing:border-box;font-family:"Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif;cursor:pointer;-webkit-user-select:none;user-select:none;box-shadow:none}#hl-hpb b{display:block;font-weight:700;font-size:15px;line-height:1.3}#hl-hpb span.s{display:block;font-size:12.5px;line-height:1.35;font-weight:700}#hl-hpb .ic{flex:none;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center}#hl-hpb .hp{margin-left:auto;flex:none;display:flex;align-items:center;gap:4px;font:800 13px/1 Fredoka,"Noto Sans KR",sans-serif;padding:4px 9px;border-radius:999px;white-space:nowrap}'
      + '#hl-hpb.ai_star{background:#FFF4EA;border:2px solid #F2A65A;border-radius:16px;color:#5A3A1E}#hl-hpb.ai_star .ic{background:#FFE3B8}#hl-hpb.ai_star .hp{background:#FCE0E7;color:#B04A63}'
      + '#hl-hpb.ai_bubble{background:#F6F1FF;border:2px solid #C9B6FF;border-radius:999px;color:#4E3A7A;width:min(336px,calc(100vw - 48px))}#hl-hpb.ai_bubble .ic{background:#FFD8EC}#hl-hpb.ai_bubble .hp{background:#E7DDFF;color:#5A43A0}'
      + '#hl-hpb.ai_firefly{background:#26234E;border:1.5px solid #6F68B8;border-radius:14px;color:#F3EEDC}#hl-hpb.ai_firefly span.s{color:#C9C3F0}#hl-hpb.ai_firefly .ic{background:#3A3474}#hl-hpb.ai_firefly .hp{background:#3A3474;color:#FFE98A}#hl-hpb .ff{position:absolute;width:4px;height:4px;border-radius:50%;background:#FFE98A;animation:hpbTw 1.4s ease-in-out infinite}@keyframes hpbTw{0%,100%{opacity:.25}50%{opacity:1}}'
      + '#hl-hpb.ai_ink{background:#F7F1E3;border:2px solid #2E2724;border-radius:4px;color:#2E2724}#hl-hpb.ai_ink span.s{color:#5E544C}#hl-hpb.ai_ink .ic{border-radius:6px;background:#C4483A;color:#F7F1E3;width:30px;height:30px;font:800 14px/1 "Noto Sans KR",sans-serif}#hl-hpb.ai_ink .hp{border:1.5px solid #2E2724;border-radius:4px}'
      + '@keyframes hpbA1{0%{transform:translate(-50%,-140%)}7%{transform:translate(-50%,8px)}11%,91%{transform:translate(-50%,0)}100%{transform:translate(-50%,-140%)}}@keyframes hpbA2{0%{transform:translateX(-50%) scale(.3);opacity:0}6%{transform:translateX(-50%) scale(1.08);opacity:1}9%{transform:translateX(-50%) scale(.96)}12%,91%{transform:translateX(-50%) scale(1);opacity:1}97%{transform:translateX(-50%) scale(1.12);opacity:0}100%{opacity:0}}@keyframes hpbA3{0%{transform:translate(-50%,-40px);opacity:0}11%,91%{transform:translate(-50%,0);opacity:1}100%{opacity:0;transform:translate(-50%,-20px)}}@keyframes hpbA4{0%{clip-path:inset(0 0 100% 0)}10%,91%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(0 0 100% 0)}}'
      + '#hl-hpb.ai_star{animation:hpbA1 6.4s cubic-bezier(.3,.9,.4,1) both}#hl-hpb.ai_bubble{animation:hpbA2 6.4s ease both}#hl-hpb.ai_firefly{animation:hpbA3 6.4s ease both}#hl-hpb.ai_ink{animation:hpbA4 6.4s ease both}@media (prefers-reduced-motion:reduce){#hl-hpb{animation:none!important}}';
    var SRC = { book: ['책을 읽어서', 'Por leer un libro', '책을 읽은', 'leer un libro'], voc: ['단어 탐험으로', 'Por explorar palabras', '단어를 탐험한', 'explorar palabras'], chat: ['채팅으로', 'Por chatear', '이야기를 나눈', 'conversar'] };
    var TX = function(ai, k, ko){ var s = SRC[k];
      if (ai === 'ai_bubble') return ko ? ['퐁! 체력 +1', s[0] + ' 채웠어!'] : ['¡Pop! Energía +1', s[1] + ' ✓'];
      if (ai === 'ai_firefly') return ko ? ['체력 하나가 켜졌어요', s[0] + ' 작은 빛을 모았어요'] : ['Energía encendida', s[1]];
      if (ai === 'ai_ink') return ko ? ['체력 하나를 채웠소', s[2] + ' 덕이오'] : ['Recuperó una energía', 'Gracias a ' + s[3]];
      return ko ? ['퀴즈 체력 +1', s[0] + ' 체력이 찼어요!'] : ['¡Energía del quiz +1!', s[1]];
    };
    var IC = { ai_star: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z" fill="#F2A65A"/></svg>', ai_bubble: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="#B05A94" stroke-width="2"/><circle cx="9" cy="9" r="2" fill="#fff"/></svg>', ai_firefly: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3a8 8 0 1 0 6 13A7 7 0 0 1 15 3z" fill="#FFE98A"/></svg>' };
    var HT = '<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2a5 5 0 0 1 10 2c0 4-3 7-10 13z" fill="currentColor"/></svg>';
    var hideT = 0;
    var show = function(k, tx, noPill, go){ try {
      var ko = LS.getItem('yoolmi-lang') !== 'es', ai = aiKey(), t = tx || TX(ai, k, ko), n = noPill ? null : left();
      if (!document.getElementById('hl-hpb-css')) { var st = document.createElement('style'); st.id = 'hl-hpb-css'; st.textContent = CSS; document.head.appendChild(st); }
      var old = document.getElementById('hl-hpb'); if (old) old.remove(); clearTimeout(hideT);
      try { if (W.__hlVpFix) W.__hlVpFix(); } catch(e){} var b = document.createElement('div'); b.id = 'hl-hpb'; b.className = ai; try { var vk = W.__hlVpK ? W.__hlVpK() : 1; if (vk > 1.05) { b.style.zoom = String(vk); b.style.left = (innerWidth / 2 / vk) + 'px'; } } catch(e){} b.setAttribute('role', 'status'); b.setAttribute('aria-live', 'polite');
      b.innerHTML = '<div class="ic">' + (ai === 'ai_ink' ? (ko ? '힘' : 'E') : (IC[ai] || IC.ai_star)) + '</div><div><b></b><span class="s"></span></div>' + (n != null ? '<div class="hp">' + HT + '<i></i></div>' : '') + (ai === 'ai_firefly' ? '<i class="ff" style="left:62%;top:6px"></i><i class="ff" style="left:80%;bottom:6px;animation-delay:.5s"></i><i class="ff" style="left:46%;bottom:5px;animation-delay:.9s"></i>' : '');
      b.querySelector('b').textContent = t[0]; b.querySelector('span.s').textContent = t[1]; if (n != null) b.querySelector('.hp i').textContent = String(n);
      b.addEventListener('click', function(){ b.remove(); if (go) go(); });
      document.body.appendChild(b);
      try { W.__hlSfx && W.__hlSfx('ok'); } catch(e){}
      hideT = setTimeout(function(){ try { b.remove(); } catch(e){} }, 6700);
    } catch(e){} };
    var check = function(){ return; /* 2026-12-26 하트 없앰: 체력 +1 알림 끔 */  };
    /* owner 2026-12-13: AI 알림 — 물 줄 준비 끝 · 오늘 미션 한 칸 남음 · 카페(냉장고 빔, 오늘의 메뉴). 한 번에 하나씩, 겹치지 않게 */
    var Q = [], busyT = 0;
    var run = function(fn){ Q.push(fn); if (!busyT) next(); };
    /* 12/27 천천히 첫 안내: 첫 물 주기 전에는 '하나 남았어요' · '다음은' 알림을 보내지 않음(홈의 AI와 식물이 하나씩 말함) */ var first = function(){ return LS.getItem('yoolmi-qwater-LH-w1') !== '1' && LS.getItem('yoolmi-grad-LH') !== '1' && !((J('yoolmi-level') || {}).level > 0); };
    var push = function(tx){ run(function(){ show(null, tx, true); }); };
    var calm = function(){ try { if (W.__hlQuietTill && Date.now() < W.__hlQuietTill) return false; /* owner 2026-12-23: 햇빛 받는 동안 다른 알림은 기다렸다가 */ var f = document.getElementById('hl-f'), w = f.contentWindow, pth = w.location.pathname + w.location.search; if (document.getElementById('hl-sp') || document.getElementById('hl-story') || document.getElementById('hl-tour')) return false; var cd = w.document; if (cd.getElementById('hl-aip') || cd.getElementById('hl-tour')) return false; var ms = cd.querySelectorAll('[aria-modal="true"]'); for (var i = 0; i < ms.length; i++) { if (ms[i].getClientRects().length) { /* 2026-12-26: 맵의 닫힌 큰 지도(.jrbig, 투명하게만 해 둠)가 열린 창으로 잡혀서 맵에서 AI 알림이 안 뜨던 것 */ var gs = w.getComputedStyle(ms[i]); if (gs.visibility !== 'hidden' && +gs.opacity > 0.05) return false; } } if (/Main|Mapa|Carta/.test(pth)) return true; if (/Quiz/.test(pth) && w.location.hash === '#words' && cd.querySelector('.vw-bagw')) return true; return false; } catch(e){ return false; } }; /* QA 2026-12-16: AI notices wait for a calm screen (not during a game, story, tour or another banner) */var next = function(){ if (!Q.length) { busyT = 0; return; } if (!calm()) { busyT = setTimeout(next, 1500); return; } var fn = Q.shift(); fn(); busyT = setTimeout(next, 7200); };
    var once = function(key, val){ var A = J('yoolmi-ai-alert') || {}; if (A[key] === val) return false; A[key] = val; try { LS.setItem('yoolmi-ai-alert', JSON.stringify(A)); } catch(e){} return true; };
    var KN = { book: ['강의', 'las clases'], quiz: ['퀴즈 텃밭', 'el huerto'], sent: ['레시피 연구', 'el laboratorio'], trek: ['에피소드', 'los episodios'], rain: ['단어 비', 'la lluvia de palabras'], trip: ['토순이 여행', 'el viaje de Tosuni'], biz: ['카페 영업', 'el café'], vocab: ['단어 탐험', 'las palabras'], write: ['글자 쓰기', 'la escritura'] };
    var MSG = {
      water: { ai_star: [['지금 물을 줄 수 있어요!', '물 주기 미션을 다 채웠어요'], ['¡Ya puedes regar!', 'Completaste la misión de riego']], ai_bubble: [['퐁! 물 줄 시간이야!', '물 주기 미션 다 채웠어!'], ['¡Pop! ¡Hora de regar!', '¡Misión de riego completa!']], ai_firefly: [['물 줄 준비가 됐어요', '물 주기 미션이 다 빛나요'], ['Todo listo para regar', 'La misión de riego brilla']], ai_ink: [['물을 줄 때가 되었소', '물 주기 미션을 다 채웠구려'], ['Ya puede regar', 'Completó la misión de riego']] },
      one: { ai_star: [['하나만 더 하면 오늘 끝이에요!', '{k}만 남았어요'], ['¡Solo falta una!', 'Solo te falta: {k}']], ai_bubble: [['퐁! 하나만 더!', '{k}만 하면 오늘 끝이야'], ['¡Pop! ¡Solo una más!', 'Termina {k} y listo']], ai_firefly: [['마지막 빛 하나 남았어요', '{k}만 켜면 오늘 끝이에요'], ['Queda una lucecita', 'Enciende {k} y listo']], ai_ink: [['한 가지만 더 하면 되오', '{k}만 남았소'], ['Solo falta una', 'Solo le falta: {k}']] },
      fridge: { ai_star: [['카페 냉장고가 비었어요', '연구소에서 만들어 채워 볼까요?'], ['La nevera del café está vacía', '¿La llenamos en el laboratorio?']], ai_bubble: [['퐁! 냉장고가 텅 비었어', '연구소에서 채우러 가자!'], ['¡Pop! La nevera está vacía', '¡Vamos a llenarla!']], ai_firefly: [['카페 냉장고가 비어 있어요', '연구소에서 하나씩 채워요'], ['La nevera del café está vacía', 'Llenémosla en el laboratorio']], ai_ink: [['카페 냉장고가 비었소', '연구소에서 채우시오'], ['La nevera está vacía', 'Llénela en el laboratorio']] },
      menu: { ai_star: [['오늘의 메뉴가 바뀌었어요', '{m} · 지폐 2배'], ['Cambió el menú del día', '{m} · billetes x2']], ai_bubble: [['퐁! 오늘의 메뉴!', '{m} 팔면 지폐 2배야'], ['¡Pop! Menú del día', '{m}: billetes x2']], ai_firefly: [['오늘의 메뉴가 반짝여요', '{m} · 지폐 2배'], ['Brilla el menú del día', '{m} · billetes x2']], ai_ink: [['오늘의 차림이 바뀌었소', '{m} · 지폐 두 배'], ['Nuevo menú del día', '{m} · billetes x2']] }
    };
    /* 2026-12-26 율미: 지금 챕터에서 다음에 할 일. 홈(Main)의 미션 계산을 그대로 써서 맵 · 완료 자리 · AI 알림이 같은 말을 함 */
    MSG.next = { ai_star: [['{d} 끝! 잘했어요', '다음은 {k} · 가기 ›'], ['¡Listo! · {d}', 'Sigue: {k} ›']], ai_bubble: [['퐁! {d} 끝!', '다음은 {k} · 가자 ›'], ['¡Pop! ¡Listo! · {d}', 'Sigue: {k} ›']], ai_firefly: [['{d}에 불이 켜졌어요', '다음 빛은 {k} · 가기 ›'], ['{d}: luz encendida', 'La próxima luz: {k} ›']], ai_ink: [['{d}, 잘 마쳤소', '다음은 {k} · 가 보시오 ›'], ['{d}: terminado', 'Sigue: {k} ›']] };
    var NX = { book: ['강의 보기', 'clases', '개', ['parte', 'partes'], '강의'], trek: ['에피소드', 'episodios', '개', ['episodio', 'episodios'], '에피소드'], write: ['글자 쓰기', 'escritura', '자', ['letra', 'letras'], '글자 쓰기'], vocab: ['단어 탐험', 'palabras', '묶음', ['grupo de palabras', 'grupos de palabras'], '단어'], rain: ['단어 비', 'lluvia de palabras', '판', ['juego de lluvia', 'juegos de lluvia'], '단어 비'], quiz: ['퀴즈 텃밭', 'huerto de quiz', '문제', ['pregunta', 'preguntas'], '퀴즈'], sent: ['레시피 연구', 'laboratorio', '번', ['receta', 'recetas'], '연구'], biz: ['카페 열기', 'abrir el café', '번', ['turno de café', 'turnos de café'], '카페'], trip: ['토순이 여행', 'viaje de Tosuni', '번', ['viaje', 'viajes'], '여행'] };
    W.__hlNext = function(){ try { var M = W.__hlMs; if (!M) return null; var ko = LS.getItem('yoolmi-lang') !== 'es', c = M.c(); if (LS.getItem('yoolmi-grad-' + c) === '1' && (J('yoolmi-lap') || {}).on !== c) return null; /* 다시 심은 레벨은 이어서 알려 줌 */ M.auto(c); var A = M.m(c), n = 1; while (n <= A.length && LS.getItem('yoolmi-hw-' + c + '-w' + n) === '1') n++; if (n > A.length) return null;
      var L = []; Object.keys(NX).forEach(function(k){ var m = A[n - 1].filter(function(x){ return x.k === k; })[0]; if (m && !m.ok) { var l = m.t - m.c, x = NX[k]; L.push({ k: k, l: l, t: ko ? x[4].replace(' ', '\u00a0') + '\u00a0' + l + x[2] : l + ' ' + x[3][l === 1 ? 0 : 1] }); } });
      if (!L.length) return null; var k0 = L[0].k, nm = NX[k0][ko ? 0 : 1]; return { c: c, n: n, k: k0, nm: nm, left: L, go: (ko ? { book: '강의 보러 가기 ›', write: '글자 쓰러 가기 ›', vocab: '단어 탐험하러 가기 ›', quiz: '퀴즈 텃밭 가기 ›', sent: '연구소 가기 ›', trek: '에피소드 보러 가기 ›', rain: '단어 비 하러 가기 ›', trip: '여행 보내러 가기 ›', biz: '카페 열러 가기 ›' } : { book: 'Ver la clase ›', write: 'Ir a escribir ›', vocab: 'Ir a Palabras ›', quiz: 'Ir al huerto ›', sent: 'Ir al laboratorio ›', trek: 'Ir al episodio ›', rain: 'Jugar a la lluvia ›', trip: 'Enviar a Tosuni ›', biz: 'Abrir el café ›' })[k0] }; } catch(e){ return null; } };
    W.__hlNextGo = function(k){ try { var R = { book: ['Mapa.dc.html'], quiz: ['Quiz.dc.html', 'quiz'], write: ['Quiz.dc.html', 'write'], vocab: ['Quiz.dc.html#words', W.__hlMs && W.__hlMs.vq && W.__hlMs.vq()], sent: ['Cafe.dc.html?lab=1&from=app'], trek: ['Mapa.dc.html'], rain: ['Quiz.dc.html#words', W.__hlMs && W.__hlMs.rn && W.__hlMs.rn()], trip: ['#trip'], biz: [W.__hlMs && W.__hlMs.cf ? W.__hlMs.cf() : 'Cafe.dc.html'] }[k]; if (!R) return; if (R[1]) LS.setItem('yoolmi-train-go', R[1]); W.__hlGo(R[0]); } catch(e){} };
    var nxP = null, nxT = 0, nxLast = ['', 0]; var nxSet = function(){ var N = W.__hlNext(); nxP = N ? { id: N.c + N.n, ks: N.left.map(function(x){ return x.k; }) } : null; return N; };
    var nxChk = function(){ try { var was = nxP, N = nxSet(); if (first()) return; if (!N || !was || was.id !== N.c + N.n) return; var ko = LS.getItem('yoolmi-lang') !== 'es'; var d = was.ks.filter(function(k){ return !N.left.some(function(x){ return x.k === k; }); }).pop(); if (!d || d === 'book' || N.k === 'book' || !once('nx-' + d, N.c + N.n)) return; nxLast = [N.k, Date.now()]; var tx = say('next', { k: N.nm, d: NX[d][ko ? 0 : 1] }), k1 = N.k; run(function(){ var N2 = W.__hlNext(); if (!N2 || N2.k !== k1) return; show(null, tx, true, function(){ W.__hlNextGo(k1); }); }); } catch(e){} };
    setTimeout(function nxI(){ if (W.__hlMs) nxSet(); else setTimeout(nxI, 2000); }, 2500);
    W.addEventListener('storage', function(e){ if (e.key && /^yoolmi-(book|wr|v3|qc|wm)-/.test(e.key)) { clearTimeout(nxT); nxT = setTimeout(nxChk, 700); } });
    var say = function(type, rep){ var ko = LS.getItem('yoolmi-lang') !== 'es', ai = aiKey(); var m = (MSG[type][ai] || MSG[type].ai_star)[ko ? 0 : 1]; var d1 = rep && rep.d || ''; if (!ko) d1 = d1.charAt(0).toUpperCase() + d1.slice(1); return [m[0].replace('{d}', d1), m[1].replace('{k}', rep && rep.k || '').replace('{m}', rep && rep.m || '')]; };
    /* 1) water ready: mission stamp done + affinity full + not watered yet (per level/chapter, once) */
    var waterChk = function(key){ try { var m = /^yoolmi-(?:hw|tg-aff)-(LH|SS|GE)-w(\d+)$/.exec(key || ''); if (!m) return; var c = m[1], w = +m[2]; if (LS.getItem('yoolmi-hw-' + c + '-w' + w) !== '1' || LS.getItem('yoolmi-qwater-' + c + '-w' + w) === '1' || (W.__hlMs && !W.__hlMs.w(c, w))) return; /* 12/27: 다시 만나기까지 마쳐야 */ if (once('water', c + w)) push(say('water')); } catch(e){} };
    /* 2) today: one item left (Main reports it) */
    /* 2026-12-20: Android Chrome sometimes stays zoomed out after the cafe rotates to landscape and back; frames re-fit themselves but shell banners shrink. Re-apply the viewport meta, and let banners compensate. */W.__hlVpK = function(){ try { var vv = W.visualViewport, sc = vv && vv.scale ? vv.scale : 1, lw = W.innerWidth || 0, dw = Math.min(screen.width || lw, screen.height || lw); var k1 = sc < 0.98 ? 1 / sc : 1, k2 = (W.innerHeight > lw && dw && lw > dw * 1.15) ? lw / dw : 1; return Math.max(k1, k2); } catch(e){ return 1; } };W.__hlVpFix = function(){ try { if (W.__hlVpK() <= 1.05) return; var m = document.querySelector('meta[name=viewport]'); if (!m) return; var c = m.getAttribute('content') || ''; m.setAttribute('content', c.replace(/initial-scale=[0-9.]+/, 'initial-scale=1.0001')); setTimeout(function(){ m.setAttribute('content', c); }, 60); } catch(e){} };(function(){ var t = 0; var go = function(){ clearTimeout(t); t = setTimeout(function(){ W.__hlVpFix(); setTimeout(W.__hlVpFix, 600); }, 250); }; W.addEventListener('resize', go); W.addEventListener('orientationchange', go); document.addEventListener('visibilitychange', function(){ if (!document.hidden) go(); }); try { screen.orientation && screen.orientation.addEventListener('change', go); } catch(e){} })();
        W.__hlAiAlert = function(type, k){ if (type !== 'one' || first()) return; /* 같은 할 일을 '다음은 …' 알림이 막 말했으면 겹쳐 말하지 않음 */ setTimeout(function(){ try { var ko = LS.getItem('yoolmi-lang') !== 'es'; if (!(nxLast[0] === k && Date.now() - nxLast[1] < 6e5) && once('one', String(dk()))) { var tx = say('one', { k: (KN[k] || ['', ''])[ko ? 0 : 1] }); run(function(){ show(null, tx, true, function(){ W.__hlNextGo(k); }); }); } } catch(e){} }, 1600); };
    /* 5) cafe: fridge empty (when it becomes empty) and today's menu (once a day, only when 2x applies) */
    var MN = { ju1: ['당근 주스', 'Jugo de zanahoria'], ju2: ['당근 사과 주스', 'Jugo de manzana'], ck1: ['당근 쿠키', 'Galleta'], ck2: ['당근 초코 쿠키', 'Galleta con chocolate'], ck3: ['당근 마카롱', 'Macarón'], ca1: ['당근 컵케이크', 'Cupcake'], ca2: ['당근 조각 케이크', 'Rebanada de pastel'], ca3: ['당근 2단 케이크', 'Pastel de dos pisos'] };
    var stock = function(){ var R = J('yoolmi-cafe-rec') || {}, mast = Object.keys(R).filter(function(id){ return R[id] && R[id].m && MN[id]; }); var n = 0; mast.forEach(function(id){ n += R[id].s | 0; }); return { mast: mast, n: n }; };
    var lastStock = stock().n;
    var fridgeChk = function(){ try { var st = stock(); var was = lastStock; lastStock = st.n; if (st.mast.length && st.n === 0 && was > 0 && once('fridge', String(dk()))) push(say('fridge')); } catch(e){} };
    var menuChk = function(){ try { var st = stock(); if (!st.mast.length) return; var day = Math.floor(window.__hlD().getTime() / 86400000); var id = st.mast[day % st.mast.length]; if (!MN[id]) return; var ko = LS.getItem('yoolmi-lang') !== 'es'; if (once('menu', String(day))) push(say('menu', { m: MN[id][ko ? 0 : 1] })); } catch(e){} };
    var started = false; var startChk = function(){ if (started) return; var sp = document.getElementById('hl-sp'), fr = document.getElementById('hl-f'); if (sp || document.getElementById('hl-story') || !fr || !fr.getAttribute('src') || LS.getItem('yoolmi-onb-flow') || (LS.getItem('yoolmi-tour-main') !== 'done' && LS.getItem('yoolmi-tour') !== 'done')) { setTimeout(startChk, 1500); return; } started = true; setTimeout(menuChk, 6000); };
    setTimeout(startChk, 3000);
    W.addEventListener('storage', function(e){ if (!e.key || /^yoolmi-hpq-(book|voc|chat)$/.test(e.key)) setTimeout(check, 300); if (e.key && /^yoolmi-(hw|tg-aff)-/.test(e.key)) setTimeout(function(){ waterChk(e.key); }, 400); if (!e.key || e.key === 'yoolmi-cafe-rec') setTimeout(fridgeChk, 300); });
    W.__hlHpBanner = show;
  } catch(e){} })();
  var warmQ = ['Mapa.dc.html', 'Quiz.dc.html', 'Quiz.dc.html#words', 'Carta.dc.html'], warmOn = false;
  function warmNext(){ try {
      if (!warmQ.length) return; var cur = F(); var sp0 = document.getElementById('hl-sp'); if (!cur || !cur.__ready || (sp0 && !sp0.classList.contains('out')) || document.getElementById('hl-story')) { setTimeout(warmNext, 400); return; }
      /* owner 2026-12-13: map is the first place a new student taps, so warm it even during the home tour (after a short pause); the rest still wait */
      if (LS.getItem('yoolmi-tour-main') !== 'done' && LS.getItem('yoolmi-tour') !== 'done' && !(warmQ[0] === 'Mapa.dc.html' && (W.__hlMapWait = (W.__hlMapWait || 0) + 1) > 6)) { setTimeout(warmNext, warmQ[0] === 'Mapa.dc.html' ? 500 : 4000); return; }
      if (LS.getItem('yoolmi-onb-flow')) { setTimeout(warmNext, 4000); return; }
      var u = warmQ.shift(), U = abs(u), k = keyOf(U);
      if (frames[k] || !U) { warmNext(); return; }
      var fr = mkFrame(); frames[k] = fr; fr.__key = k; fr.__href = U.href; fr.__ready = false; lru.unshift(k);
      fr.addEventListener('load', function once(){ fr.removeEventListener('load', once); setTimeout(warmNext, 600); });
      fr.src = U.href;
    } catch(e){} }
  W.__hlWarm = function(){ if (warmOn) return; warmOn = true; var go = function(){ setTimeout(warmNext, 700); }; if (document.readyState === 'complete') go(); else W.addEventListener('load', go); };
  W.__hlDropCache = function(){ var cur = F(); Object.keys(frames).forEach(function(k){ var fr = frames[k]; if (fr !== cur) { try { fr.remove(); } catch(e){} delete frames[k]; } }); lru = cur && cur.__key ? [cur.__key] : []; };
  /* 2026-12-26: 껍데기에서 띄우는 창(앱 종료 등)도 앱 글씨체로. 화면이 다 뜬 뒤 미리 받아 둠 */
  var hlFt = 0; function hlFont(){ if (hlFt || !(navigator.serviceWorker && navigator.serviceWorker.controller)) return; hlFt = 1; /* _blob는 서비스 워커가 줌 */ try { new FontFace('Yoolmi Hand', "url('_blob/fdf719355f79415321576ee0daa9ad2c')", { sizeAdjust: '110%' }).load().then(function(f){ document.fonts.add(f); }).catch(function(){ hlFt = 0; }); } catch(e){} }
  setTimeout(hlFont, 1500); setTimeout(hlFont, 6000);
  W.__hlGo = function(u){ /* 12/22 사장님: 뒤로 가기가 엉뚱한 화면으로 가던 것 → 화면 이동은 기록을 건드리지 않음(location.replace) */ if (u === '#trip') { /* 여행은 화면이 아니라 홈의 비행기 */ show('Main.dc.html'); var n = 0, tk = setInterval(function(){ var b = null; try { var w = F().contentWindow; b = /Main/.test(w.location.pathname) && w.document.querySelector('[data-tour="trip"]'); } catch(e){} if (b) b.click(); if (b || ++n > 25) clearInterval(tk); }, 200); return; } show(u); };
  W.addEventListener('popstate', function(){
    if (!hlArmed) return; hlArmed = false;
    var spB = document.getElementById('hl-sp'); if (spB && !spB.classList.contains('out')) { history.back(); return; }
    if (document.getElementById('hl-off')) { hlArm(); return; } /* 인터넷 끊김 화면에서는 그대로 */
    var ask = document.getElementById('hl-ask'); if (ask) { ask.__no && ask.__no(); hlArm(); return; }
    /* 2026-12-26: 이야기 영상 중 뒤로 가기 → '앱을 종료할까요? 오늘 남은 할 일' 대신 영상을 멈추고 건너뛸지 물음 */
    if (W.__hlIntro && W.__hlIntro.open()) { var esI = LS.getItem('yoolmi-lang') === 'es'; W.__hlIntro.hold(true); hlAsk(esI ? '¿Saltar la historia?' : '이야기를 건너뛸까요?', '', esI ? 'Saltar' : '건너뛰기', esI ? 'Seguir viendo' : '이어 보기', function(){ W.__hlIntro.close(); }, function(){ W.__hlIntro.hold(false); }); hlArm(); return; }
    if (filmListClose()) { hlArm(); return; }
    var hb = hlBack(); if (hb === 'nav') { hlArm(); return; } if (hb) { hlArm(); return; }
    /* 12/22 사장님: 홈에서 뒤로 → '앱을 닫을까요?' 창 */
    var es = LS.getItem('yoolmi-lang') === 'es';
    /* owner 2026-12-24: AI가 '앱을 종료할까요?' + 오늘 남은 할 일. 닫을 때 구글 로그인 화면으로 돌아가지 않게 처음 기록까지 한 번에 나감 */
    var TL = null; try { var mf = F(); TL = mf && mf.contentWindow && mf.contentWindow.__hlTodayLeft; if (!TL) [].some.call(document.querySelectorAll('iframe'), function(x){ try { TL = x.contentWindow.__hlTodayLeft; } catch(e){} return !!TL; }); } catch(e){}
    var UN = { book: ['권', ''], write: ['자', ''], quiz: ['판', ''], vocab: ['묶음', ''], sent: ['번', ''], biz: ['번', ''], trek: ['개', ''], rain: ['판', ''], trip: ['번', ''] };
    var sub = es ? 'Tu progreso ya está guardado.' : '오늘 한 공부는 저장되어 있어요.';
    if (TL && TL.left && TL.left.length) sub = (es ? 'Hoy te falta: ' : '오늘 남은 할 일: ') + TL.left.slice(0, 3).map(function(r){ var x = es ? r.t + ' (' + r.n + ')' : r.t + ' ' + r.n + ((UN[r.k] || ['개'])[0]); return x.length > 24 ? x : x.replace(/ /g, '\u00a0'); /* 한 가지 일은 줄 사이에서 끊기지 않게 */ }).join(', ');
    else if (TL && (TL.ok || (TL.left && !TL.left.length))) sub = es ? '¡Terminaste todo lo de hoy! ¡Buen trabajo!' : '오늘 할 일을 다 했어요. 수고했어요!';
    var obS = LS.getItem('yoolmi-app-onb'); if ((obS && obS !== 'done') || !LS.getItem('yoolmi-story')) sub = es ? 'La próxima vez seguirás desde aquí.' : '다음에 여기서 이어서 할 수 있어요.'; /* 2026-12-26: 첫 안내 중인 학생에게 남은 할 일을 말하던 것 */
    hlAsk(es ? '¿Cerramos la app?' : '앱을 종료할까요?', sub, es ? 'Cerrar' : '종료', es ? 'Seguir' : '더 할래요', function(){ hlBye = Date.now(); try { sessionStorage.setItem('hl-bye', String(hlBye)); } catch(e){} try { var n = history.length - 1; if (n > 0) history.go(-n); else history.back(); } catch(e){} setTimeout(function(){ try { W.close(); } catch(e){} }, 300); }, function(){ hlArm(); }, (TL && TL.ai) || 'ai_star');
  });
  /* frame management */
  var f = F(); f.__key = null;
  W.__hlShow = function(src){
    var fr = F(); fr.src = src; fr.style.display = 'block';
  };
  function wire(fr, d, l){
      audWire(fr.contentWindow);
      /* links that leave the site open at the top level instead of inside the frame */
      d.addEventListener('pointerdown', tap, true);
      d.addEventListener('pointerdown', gesture, true);
      d.addEventListener('pointerdown', hlArm, true);
      /* links between screens go through the pool so back never walks through old screens */
      d.addEventListener('click', function(ev){
        var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null; if (!a || ev.defaultPrevented) return;
        var t = (a.getAttribute('target') || '').toLowerCase(); if (t && t !== '_self') return;
        var u; try { u = new URL(a.getAttribute('href'), fr.contentWindow.location.href); } catch(e){ return; }
        if (u.origin === location.origin && /\.dc\.html$/.test(u.pathname)) { ev.preventDefault(); W.__hlGo(u.href); }
      });
      noZoom(d);
      d.addEventListener('click', function(ev){
        var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null; if (!a) return;
        var t = (a.getAttribute('target') || '').toLowerCase(); if (t && t !== '_self') return;
        var u; try { u = new URL(a.href, fr.contentWindow.location.href); } catch(e){ return; }
        if (u.origin !== location.origin) { ev.preventDefault(); location.href = u.href; }
      }, true);
  }
  function onLoad(fr){
    try {
      var l = fr.contentWindow.location, d = fr.contentDocument;
      var name = l.pathname.split('/').pop();
      if (!/\.dc\.html$/.test(name)) return;
      /* the page sized itself while loading; let it measure again now that it is laid out (fixes a 390px page on 320px phones) */
      if (fr.style.display !== 'none') { try { fr.contentWindow.dispatchEvent(new fr.contentWindow.Event('resize')); } catch(e){} }
      /* the page may have moved itself to another screen: file it under its real key */
      var k = keyOf(new URL(l.href)); if (fr.__key !== k) { if (fr.__key && frames[fr.__key] === fr) delete frames[fr.__key]; var other = frames[k]; if (other && other !== fr) { try { if (other !== F()) other.remove(); } catch(e){} } frames[k] = fr; fr.__key = k; touch(k); }
      fr.__ready = true;
      var w = document.querySelector('.w'); if (w) w.style.display = 'none';
      wire(fr, d, l);
      if (fr === F()) { afterShow(fr); try { W.__hlWarm(); } catch(e){} return; }
      /* a screen that loaded behind: show it if it is still the one asked for, otherwise keep it hidden for later */
      if (want === k) swapTo(fr); else setHidden(fr, true);
    } catch(e){}
  }
  f.addEventListener('load', function(){ onLoad(f); });
})();

/* new version: check when the app comes back to the front; once the new version has taken over, reload while the app is out of sight (or on the next return) */
(function(){ try { var sw = navigator.serviceWorker; if (!sw || !sw.controller) return; var upd = false;
  var leaving = function(){ var t = window.__hlLeaving || 0; try { t = Math.max(t, +(sessionStorage.getItem('hl-leaving') || 0)); } catch(e){} return Date.now() - t < 120000; };
  sw.addEventListener('controllerchange', function(){ upd = true; if (document.visibilityState === 'hidden' && !window.__hlAuthBusy && !leaving()) location.reload(); });
  var chk = function(){ try { sw.getRegistration().then(function(r){ if (r) r.update(); }).catch(function(){}); } catch(e){} };
  document.addEventListener('visibilitychange', function(){ if (document.visibilityState === 'visible') { if (upd && !window.__hlAuthBusy && !leaving()) { location.reload(); return; } chk(); } else if (upd && !leaving()) { location.reload(); } });
  setTimeout(chk, 4000);
} catch(e){} })();

/* Tosuni scroll on Map, Village (farm and cafe screens, not inside games): same size, position and open/closed state as on home. Drawn inside the screen page so it gets the same scaling as home (owner 2026-12-05) */
(function tsnBoot(){ var W = window; try {
  var D = document, LS = W.localStorage; if (!D.getElementById('hl-f') || !D.body) { setTimeout(tsnBoot, 200); return; } var FR = function(){ return D.getElementById('hl-f'); };
  
  
  var J = function(k){ try { return JSON.parse(LS.getItem(k) || 'null'); } catch(e){ return null; } };
  
   /* { cd, w, hb, bb, dot, drag, noClick } */
  
  
  var eligible = function(){ /* owner 2026-12-07: 맵·마을에서도 한글란디아 AI를 두루마리로 */ try {
    var cw = FR().contentWindow;
    return false; /* owner 2026-12-10: 맵에서도 AI 두루마리 없음 (홈에만). 다른 화면은 미션 완료 말풍선(aiPing)만 */
     } catch(e) { return false; } };
  var mainW = function(){ var fs = D.querySelectorAll('iframe'); for (var i = 0; i < fs.length; i++) { try { var w0 = fs[i].contentWindow; if (/Main\.dc\.html/.test(w0.location.pathname)) return w0; } catch(e){} } return null; };
  var aiCss = null, lastPos = null;
  var getCss = function(md){ if (aiCss) return aiCss; var out = [], kf = {}, need = {}; var take = function(r){ if (r.type === 1 && /tsn|aiv/.test(r.selectorText || '')) { out.push(r.cssText); var an = (r.style.animationName || '').split(','); for (var k = 0; k < an.length; k++) { var n = an[k].trim(); if (n && n !== 'none') need[n] = 1; } return true; } return false; };
    for (var i = 0; i < md.styleSheets.length; i++) { var rs; try { rs = md.styleSheets[i].cssRules; } catch(e){ continue; } for (var j = 0; j < rs.length; j++) { var r = rs[j]; if (r.type === 7) kf[r.name] = r.cssText; else if (r.type === 4) { var inner = []; for (var q = 0; q < r.cssRules.length; q++) {  if (take(r.cssRules[q])) { inner.push(out.pop()); } } if (inner.length) out.push('@media ' + r.conditionText + '{' + inner.join('') + '}'); } else take(r); } }
    for (var n in need) if (kf[n]) out.push(kf[n]);
    out.push('#hl-ai{position:fixed;z-index:40;left:0;top:150px}#hl-ai .tsn{position:relative!important;left:2px!important;top:0!important;opacity:1!important;display:flex!important;flex-direction:row!important;align-items:center!important;gap:4px!important}#hl-ai .tsn-al{display:none!important}#hl-ai .tsn .tsn-b{position:relative!important;bottom:auto!important;margin:0!important;max-width:min(232px,calc(100vw - 96px))!important;transform-origin:0 50%!important}');
    aiCss = out.join('\n'); return aiCss; };
  var render = function(){ var mw = mainW(); var md = mw && mw.document; var src = md && md.querySelector('[data-tsn]');
    try { if (src && FR().contentWindow === mw && src.offsetHeight > 0) { var x1 = 0, y1 = 0, e1 = src; while (e1) { x1 += e1.offsetLeft || 0; y1 += e1.offsetTop || 0; e1 = e1.offsetParent; } lastPos = { l: x1, t: y1 }; } } catch(e){}
    try { var fw = FR().contentWindow; if (W.__aiLastW && W.__aiLastW !== fw) { if (mw && fw === mw) { var ng = W.__aiNoG && Date.now() - W.__aiNoG < 3000; W.__aiNoG = 0; if (mw.__aiFold) mw.__aiFold(true, ng); else LS.setItem('yoolmi-tsn-open', '1'); } else { LS.setItem('yoolmi-tsn-open', '0'); if (mw && mw.__aiFold) mw.__aiFold(false); } } W.__aiLastW = fw; } catch(e){} /* owner 2026-12-07: 다른 화면으로 가면 AI는 접혀요 */
    var on = eligible(); var cd; try { cd = FR().contentDocument; } catch(e){ return; } if (!cd || !cd.body) return; var wr = cd.getElementById('hl-ai');
    if (!on || !src) { if (wr) wr.style.display = 'none'; return; }
    if (!cd.getElementById('hl-ai-css')) { var st = cd.createElement('style'); st.id = 'hl-ai-css'; st.textContent = getCss(md); cd.head.appendChild(st); }
    if (!wr) { wr = cd.createElement('div'); wr.id = 'hl-ai'; cd.body.appendChild(wr); (function(){ var dt = 0, ds = null; var gd = function(on, a, b){ var g = cd.getElementById('hl-ai-gd'); if (!g) { g = cd.createElement('div'); g.id = 'hl-ai-gd'; g.innerHTML = '<i></i><i></i>'; cd.body.appendChild(g); var st0 = cd.createElement('style'); st0.textContent = '#hl-ai-gd{position:fixed;inset:0;pointer-events:none;z-index:39}#hl-ai-gd i{position:absolute;left:8px;width:33%;height:3px;border-radius:3px;background:linear-gradient(90deg,rgba(255,196,64,0),rgba(255,196,64,.95) 15%,#FFF6D8 50%,rgba(255,196,64,.95) 85%,rgba(255,196,64,0));box-shadow:0 0 10px 3px rgba(255,190,60,.7),0 0 2px rgba(160,90,20,.5);opacity:0;transform:scaleX(.4);transition:opacity .25s ease,transform .35s cubic-bezier(.3,.8,.3,1)}#hl-ai-gd.on i{opacity:1;transform:none}'; cd.head.appendChild(st0); } if (on) { g.children[0].style.top = (a - 3) + 'px'; g.children[1].style.top = (b + 1) + 'px'; } g.classList.toggle('on', !!on); }; wr.addEventListener('pointerdown', function(ev){ if (!ev.target.closest('.tsn-h')) return; var gg = J('yoolmi-tsn-geo'); if (!gg || !(gg.b > gg.a)) return; var k = 1; try { var R = cd.documentElement.getBoundingClientRect(); k = R.width / (cd.documentElement.clientWidth || R.width) || 1; } catch(e){} ds = { y0: ev.clientY, t0: parseFloat(wr.style.top) || gg.a, g: gg, k: k, go: false }; clearTimeout(dt); dt = setTimeout(function(){ if (!ds) return; ds.go = true; wr._drag = 1; var hh = (wr.querySelector('.tsn-h') || {}).offsetHeight || 70; gd(true, ds.g.a, ds.g.b + hh); try { if (navigator.vibrate) navigator.vibrate(15); } catch(e){} }, 420); }, true); cd.addEventListener('pointermove', function(ev){ if (!ds) return; if (!ds.go) { if (Math.abs(ev.clientY - ds.y0) > 10) { clearTimeout(dt); ds = null; } return; } ev.preventDefault(); var t = Math.max(ds.g.a, Math.min(ds.g.b, ds.t0 + (ev.clientY - ds.y0) / ds.k)); wr.style.top = t + 'px'; ds.t = t; }, { passive: false, capture: true }); var end = function(){ clearTimeout(dt); if (ds && ds.go) { var t = ds.t != null ? ds.t : ds.t0; var y = Math.max(0, Math.min(1, (t - ds.g.a) / (ds.g.b - ds.g.a))); LS.setItem('yoolmi-tsn-y2', y.toFixed(3)); try { var m0 = mainW(); if (m0 && m0.__tsnSet) m0.__tsnSet(y); } catch(e){} wr._noClick = Date.now(); gd(false); } wr._drag = 0; ds = null; }; cd.addEventListener('pointerup', end, true); cd.addEventListener('pointercancel', end, true); })(); cd.addEventListener('pointerdown', function(ev){ try { if (LS.getItem('yoolmi-tsn-open') === '0' || !wr.firstElementChild || !wr.firstElementChild.classList.contains('on')) return; if (ev.target && ev.target.closest && ev.target.closest('#hl-ai')) return; ev.preventDefault(); ev.stopPropagation(); wr._eat = Date.now(); LS.setItem('yoolmi-tsn-open', '0'); render(); } catch(e){} }, true); cd.addEventListener('click', function(ev){ if (wr._eat && Date.now() - wr._eat < 700) { wr._eat = 0; ev.preventDefault(); ev.stopPropagation(); } }, true);
      wr.addEventListener('click', function(ev){ var t = ev.target; if (wr._noClick && Date.now() - wr._noClick < 450) { ev.preventDefault(); ev.stopPropagation(); return; } var go = function(u){ try { (W.__hlGo || function(x){ FR().contentWindow.location.replace(x); })(u); } catch(e){} };
        if (t.closest('.tsn-ms')) { ev.preventDefault(); ev.stopPropagation(); return; }
        if (t.closest('.tsn-h')) { ev.preventDefault(); if (LS.getItem('yoolmi-tsn-open') === '0') { LS.setItem('yoolmi-tsn-open', '1'); wr._openAt = Date.now(); wr._sweep = 1; try { if (W.__hlSfx) W.__hlSfx('tap'); } catch(e){} render(); return; } W.__aiNoG = Date.now(); go('Main.dc.html'); setTimeout(function(){ try { var h0 = mainW().document.querySelector('[data-tsn] .tsn-h'); if (h0) h0.click(); } catch(e){} }, 500); return; }
        var a0 = t.closest('.tsn-b'); if (a0) { ev.preventDefault(); var h = a0.getAttribute('href') || '#'; if (h && h !== '#') go(h); else { go('Main.dc.html'); setTimeout(function(){ try { var b1 = mainW().document.querySelector('[data-tsn] .tsn-b'); if (b1) b1.click(); } catch(e){} }, 500); } } }, true); }
    var open = LS.getItem('yoolmi-tsn-open') !== '0';
    var html = src.outerHTML; if (wr._h !== html) { wr._h = html; wr.innerHTML = html; }
    var c = wr.firstElementChild; if (c) { c.classList.remove('pre'); c.classList.remove('up'); c.classList.toggle('on', open); c.classList.toggle('off', !open); }
    if (wr._sweep && c) { wr._sweep = 0; var sw = c.querySelectorAll('.tsn-sw'); for (var q = 0; q < sw.length; q++) { sw[q].classList.add('tsn-rs'); void sw[q].offsetWidth; sw[q].classList.remove('tsn-rs'); } }
    wr.style.display = ''; var p = lastPos || { l: 2, t: 150 }; var gg = J('yoolmi-tsn-geo'); var y2 = parseFloat(LS.getItem('yoolmi-tsn-y2')); if (gg && gg.b >= gg.a && !isNaN(y2)) p = { l: p.l, t: Math.round(gg.a + (gg.b - gg.a) * Math.max(0, Math.min(1, y2))) }; if (!wr._drag) wr.style.top = p.t + 'px'; wr.style.left = Math.max(0, p.l - 2) + 'px'; };
  setInterval(render, 400); W.__hlTsnRender = function(){ try { var w0 = FR().contentWindow; if (!w0.__hlTsnPh) { w0.__hlTsnPh = 1; w0.addEventListener('pagehide', function(){ try { LS.setItem('yoolmi-tsn-open', '0'); } catch(e){} }); } } catch(e){} setTimeout(render, 30); }; /* owner 2026-12-06: moving to another screen folds the scroll */
} catch(e){} })();

/* owner 2026-12-23: 오늘 미션 칸이 실제로 다 찬 순간, 지금 화면 위에 AI 완료 카드 → [홈에서 햇빛 받기] 누르면 홈에서 바로 햇빛 애니 → 다음 미션 카드. (예전: 진도가 조금만 올라도 2~3초 말풍선) */
(function aiPing(){ var W = window, LS = W.localStorage;
  var KEY = /^(?:hl-vq|yoolmi-(qc-|qr-day|wm-|book-|trek-|wrn?-|v3-|v4|hw-|tg-|sent|cafe-rec))/;
  var J = function(k){ try { return JSON.parse(LS.getItem(k) || 'null'); } catch(e){ return null; } };
  var dk = function(){ return new Date().toDateString(); };
  var mainW = function(){ var fs = document.querySelectorAll('iframe'); for (var i = 0; i < fs.length; i++) { try { var w0 = fs[i].contentWindow; if (/Main\.dc\.html/.test(w0.location.pathname)) return w0; } catch(e){} } return null; };
  var cur = function(){ return document.getElementById('hl-f'); };
  var rec = function(){ var o = J('yoolmi-tddone'); return o && o.d === dk() ? o : null; };
  var queue = null, tmr = 0;
  var onb = function(){ try { if (LS.getItem('yoolmi-onb-flow')) return true; var a = LS.getItem('yoolmi-app-onb'); if (a && a !== 'done') return true; } catch(e){} return false; };
  var chk = function(){ try { var mw = mainW(); if (!mw || !mw.__tdNow) return; var r = mw.__tdNow(); if (!r || !r.rows || !r.rows.length) return;
      var dn = r.rows.filter(function(x){ return x.c >= x.t; }).map(function(x){ return x.k; });
      var o = rec(); if (!o) { LS.setItem('yoolmi-tddone', JSON.stringify({ d: dk(), k: dn })); return; }
      var nw = dn.filter(function(k){ return o.k.indexOf(k) < 0; }); if (!nw.length) return;
      o.k = o.k.concat(nw); LS.setItem('yoolmi-tddone', JSON.stringify(o));
      if (onb()) return;
      var it = r.rows.filter(function(x){ return x.k === nw[nw.length - 1]; })[0];
      var sun = 0; r.rows.forEach(function(x){ if (nw.indexOf(x.k) >= 0) sun += x.sun || 1; });
      queue = { nm: it ? it.nm : '', sun: sun, all: r.rows.every(function(x){ return x.c >= x.t; }), car: r.car || 0, t: Date.now() };
    } catch(e){} };
  W.addEventListener('storage', function(e){ try { if (!e.key || !KEY.test(e.key)) return; clearTimeout(tmr); tmr = setTimeout(chk, 700); } catch(x){} });
  var show = function(q){ var fr = cur(); var cd = fr && fr.contentWindow && fr.contentWindow.document; if (!cd || !cd.body) return false;
    var ko = (LS.getItem('yoolmi-lang') || 'es') === 'ko'; var old = cd.getElementById('hl-aip'); if (old) old.remove();
    var eq = J('yoolmi-equip') || {}, ow = J('yoolmi-owned') || [], sk = eq.ai && ow.indexOf(eq.ai) >= 0 ? eq.ai : 'ai_star';
    var SK = { ai_star: ['#FFF8EC', '#F2A65A', '20px', '#3F3129', '#8A4A00', '#FFE3B8', '50%'], ai_bubble: ['#F6F1FF', '#C9B6FF', '24px', '#3B2D63', '#6B3E8E', '#FFD8EC', '50%'], ai_firefly: ['#26234E', '#6F68B8', '18px', '#F3EEDC', '#E8D86A', '#3A3474', '50%'], ai_ink: ['#F7F1E3', '#2E2724', '6px', '#2E2724', '#5E544C', '#C4483A', '6px'] }[sk] || ['#FFF8EC', '#F2A65A', '20px', '#3F3129', '#8A4A00', '#FFE3B8', '50%'];
    var ICN = { ai_star: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z" fill="#F2A65A"/></svg>', ai_bubble: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="#B05A94" stroke-width="2"/><circle cx="9" cy="9" r="2" fill="#fff"/></svg>', ai_firefly: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3a8 8 0 1 0 6 13A7 7 0 0 1 15 3z" fill="#FFE98A"/></svg>', ai_ink: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="#F7F1E3" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' }[sk];
    /* owner 2026-12-23: AI 4종 말투 · "받았어요"와 버튼이 어긋나지 않게 (햇빛은 홈에서 받음) */
    var V = { ai_star: [['오늘 미션 끝!', '미션 완료!', '홈에서 물이 차올라요'], ['¡Misión de hoy cumplida!', '¡Misión cumplida!', 'Tu agua sube en Inicio']],
      ai_bubble: [['퐁! 오늘 미션 끝!', '퐁! 미션 완료!', '홈에서 물이 차올라!'], ['¡Pop! ¡Misión de hoy cumplida!', '¡Pop! ¡Misión cumplida!', 'Tu agua sube en Inicio']],
      ai_firefly: [['오늘 밤하늘이 가득 찼어요', '미션 완료, 별이 반짝여요', '홈에서 물이 차올라요'], ['El cielo de hoy brilla entero', 'Misión cumplida, brillan las estrellas', 'Tu agua sube en Inicio']],
      ai_ink: [['오늘의 미션을 모두 이루었소', '미션을 이루었소', '홈에서 물이 차오르오'], ['Ha cumplido la misión de hoy', 'Misión cumplida', 'Su agua sube en Inicio']] }[sk] || [['오늘 미션 끝!', '미션 완료!', '홈에서 물이 차올라요'], ['¡Misión de hoy cumplida!', '¡Misión cumplida!', 'Tu agua sube en Inicio']];
    var vl = V[ko ? 0 : 1];
    var t1 = q.all ? vl[0] : (ko ? q.nm + ' · ' + vl[1] : vl[1] + ' · ' + q.nm);
    var t2 = vl[2].replace('{n}', ko ? String(q.sun) : (q.sun === 1 ? '1 sol' : q.sun + ' soles'));
    var bA = ko ? '홈으로 가기' : 'Ir a Inicio', bB = ko ? '계속하기' : 'Seguir aquí';
    var RM = false; try { RM = W.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(e){}
    var ov = cd.createElement('div'); ov.id = 'hl-aip'; ov.setAttribute('role', 'status'); ov.setAttribute('aria-label', t1);
    /* owner 2026-12-23: 완료 카드는 화면 위쪽 — 아래 퀴즈 결과·맵 띠·버튼을 가리지 않고, 화면을 어둡게 하지 않음 */
    ov.setAttribute('style', 'position:fixed;left:0;right:0;top:0;z-index:9990;display:flex;justify-content:center;padding:calc(env(safe-area-inset-top) + 12px) 12px 0;box-sizing:border-box;pointer-events:none;opacity:0;transition:opacity .25s ease');
    ov.innerHTML = '<div style="pointer-events:auto;width:min(360px,100%);box-sizing:border-box;padding:14px 14px 12px;border-radius:' + SK[2] + ';border:2px solid ' + SK[1] + ';background:' + SK[0] + ';color:' + SK[3] + ';font-family:\'Yoolmi Hand\',\'Fredoka\',\'Noto Sans KR\',sans-serif;transform:translateY(-24px);transition:transform .35s cubic-bezier(.2,1.2,.4,1)">'
      + '<div style="display:flex;align-items:center;gap:12px"><span style="flex:none;width:44px;height:44px;border-radius:' + SK[6] + ';background:' + SK[5] + ';display:grid;place-items:center">' + ICN + '</span>'
      + '<span style="min-width:0"><b style="display:block;font-family:\'Yoolmi Hand\',\'Noto Sans KR\',sans-serif;font-size:19px;line-height:1.25;word-break:keep-all">' + t1 + '</b><span style="display:flex;align-items:center;gap:6px;margin-top:3px;font-size:14px;font-weight:700;color:' + SK[4] + '"><i aria-hidden="true" style="display:inline-block;width:14px;height:14px;border-radius:50%;box-sizing:border-box;border:2px solid #E0A21A;background:radial-gradient(circle at 36% 34%,#FFFDF0 0 22%,#FFD866 30%)"></i>' + t2 + '</span>' + (q.all ? '<span style="display:block;margin-top:4px;font-size:14px;line-height:1.35;color:' + SK[3] + ';word-break:keep-all">' + (q.car ? (ko ? '당근 ' + q.car + (sk === 'ai_ink' ? '개를 받으셨소. ' : sk === 'ai_bubble' ? '개를 받았어! ' : '개를 받았어요. ') : '+' + q.car + ' zanahorias. ') : '') + (ko ? (sk === 'ai_ink' ? '오늘은 여기까지면 충분하오.' : (sk === 'ai_bubble' ? '오늘은 여기까지면 충분해!' : '오늘은 여기까지면 충분해요.')) : 'Por hoy, con esto es suficiente.') + '</span>' : '') + '</span></div>'
      + '<div style="display:flex;gap:8px;margin-top:12px"><button type="button" data-a="stay" style="flex:1;min-height:46px;border:1.5px solid ' + SK[1] + ';border-radius:14px;background:transparent;color:' + SK[3] + ';font:700 15px \'Yoolmi Hand\',\'Fredoka\',\'Noto Sans KR\',sans-serif;cursor:pointer">' + bB + '</button><button type="button" data-a="home" style="flex:1.3;display:block;min-height:46px;border:0;border-radius:14px;background:' + SK[3] + ';color:' + SK[0] + ';font:700 16px \'Yoolmi Hand\',\'Fredoka\',\'Noto Sans KR\',sans-serif;cursor:pointer">' + bA + '</button></div></div>';
    var close = function(){ ov.style.opacity = '0'; setTimeout(function(){ ov.remove(); }, RM ? 0 : 260); };
    ov.addEventListener('click', function(ev){ ev.stopPropagation(); var a = ev.target.closest && ev.target.closest('[data-a]'); if (!a) return; if (a && a.getAttribute('data-a') === 'home') { try { var n0 = Date.now(); LS.setItem('yoolmi-sun-play', String(n0)); LS.setItem('yoolmi-td-after', String(n0)); W.__hlQuietTill = n0 + 7000; } catch(e){} close(); try { (W.__hlGo || function(u){ cur().contentWindow.location.replace(u); })('Main.dc.html'); } catch(e){} return; } try { LS.setItem('yoolmi-td-after', 'L' + Date.now()); } catch(e){} close(); }, true);
    cd.body.appendChild(ov); var auto = setTimeout(function(){ try { if (ov.isConnected) { LS.setItem('yoolmi-td-after', 'L' + Date.now()); close(); } } catch(e){} }, 15000); ov.addEventListener('click', function(){ clearTimeout(auto); }, true); requestAnimationFrame(function(){ requestAnimationFrame(function(){ ov.style.opacity = '1'; ov.firstChild.style.transform = 'none'; }); });
    try { if (W.__hlSfx) W.__hlSfx('ok'); } catch(e){} try { if (navigator.vibrate) navigator.vibrate(30); } catch(e){}
        return true; };
  setInterval(function(){ try { if (!queue) return; if (Date.now() - queue.t > 30 * 60000) { queue = null; return; } var fr = cur(); if (!fr) return; var p = ''; try { p = fr.contentWindow.location.pathname + fr.contentWindow.location.search; } catch(e){ return; }
      if (/Main\.dc\.html/.test(p)) { queue = null; return; } /* 홈이면 햇빛 애니가 바로 나와요 */
      if (/Cafe\.dc\.html/.test(p) && !/[?&](tab|lab)=1/.test(p)) return; /* 3D 카페 영업 중에는 기다렸다가 */
      if (document.getElementById('hl-hpb') || document.getElementById('hl-sp') || document.getElementById('hl-tour')) return; var ins = document.getElementById('hl-inst'); if (ins && !ins.hidden && ins.offsetParent !== null) return; /* 설치 안내가 떠 있으면 닫힌 뒤에 */
      var cd = fr.contentWindow.document; if (!cd || cd.readyState !== 'complete') return;
      var q = queue; queue = null; if (/Mapa\.dc\.html/.test(p) && !LS.getItem('yoolmi-wr-jaeum') && !LS.getItem('yoolmi-qwater-LH-w1') && !LS.getItem('yoolmi-grad-LH')) { LS.setItem('yoolmi-td-after', 'L' + Date.now()); return; } /* 12/27 천천히 첫 안내: 첫 비법책 뒤에는 토순이가 글자 쓰기 하나만 권함(Mapa onbNewMap) */ if (!show(q)) queue = q;
    } catch(e){} }, 500);
})();
/* owner 2026-12-21: 처음 한 번 "내 AI 고르기" (4가지 중 하나 무료). 학생 공간(coreanayoolmi.com/me)과 같은 기록: yoolmi-equip.ai · yoolmi-owned · yoolmi-ai-pick */
(function(){
  var LS = window.localStorage;
  var J = function(k, d){ try { var v = JSON.parse(LS.getItem(k) || 'null'); return v == null ? d : v; } catch(e){ return d; } };
  var AIS = [
    { id: 'ai_star', img: 'media/ai-star.webp', ko: '주황 별빛', es: 'Luz naranja', sko: '차근차근 함께 갈게요', ses: 'Vamos paso a paso', c: ['#FFF4EA', '#F2A65A', '#5A3A1E'] },
    { id: 'ai_bubble', img: 'media/ai-bubble.webp', ko: '비눗방울', es: 'Burbuja', sko: '같이 신나게 해 보자!', ses: '¡Vamos a divertirnos!', c: ['#F6F1FF', '#C9B6FF', '#4E3A7A'] },
    { id: 'ai_firefly', img: 'media/ai-firefly.webp', ko: '별자리 반딧불', es: 'Luciérnagas', sko: '조용히 곁에서 비춰 줄게요', ses: 'Te acompaño en silencio', c: ['#26234E', '#6F68B8', '#F3EEDC'] },
    { id: 'ai_ink', img: 'media/ai-ink.webp', ko: '먹물 번짐', es: 'Tinta coreana', sko: '꾸준함을 함께 지키겠소', ses: 'Cuidaremos la constancia', c: ['#F7F1E3', '#2E2724', '#2E2724'] }];
  var busy = function(st){ try { var sp = document.getElementById('hl-sp'); if ((sp && !sp.classList.contains('out')) || (!st && document.getElementById('hl-story')) || document.getElementById('hl-tour') || LS.getItem('yoolmi-onb-flow')) return true; var onbS = LS.getItem('yoolmi-app-onb'); /* 12/22 새 온보딩: 빛의 씨앗 전에 AI부터 고름 */ if (onbS && onbS !== 'done' && onbS !== 'seed') return true; if (!onbS && LS.getItem('yoolmi-tour-main') !== 'done' && LS.getItem('yoolmi-tour') !== 'done') return true; var f = document.getElementById('hl-f'); if (!f || !f.getAttribute('src')) return true; var p = f.contentWindow.location.pathname; return !/Main/.test(p); } catch(e){ return true; } };
  var box = function(){
    var w = document.createElement('div'); w.id = 'hl-aipick'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    var st = document.createElement('style'); st.textContent = '#hl-aipick{position:fixed;inset:0;z-index:60;background:#FBF9F5;overflow:auto;font-family:"Yoolmi Hand","Noto Sans KR",system-ui,sans-serif;color:#3F3129;padding:calc(28px + env(safe-area-inset-top,0px)) 18px calc(24px + env(safe-area-inset-bottom,0px))}#hl-aipick .in{max-width:520px;margin:0 auto}#hl-aipick h1{font:400 26px/1.25 "Yoolmi Hand","Noto Sans KR",sans-serif;margin:0 0 8px;text-wrap:balance}#hl-aipick p{font-size:15px;line-height:1.6;color:#6B5D52;margin:0 0 16px}#hl-aipick .g{display:grid;grid-template-columns:1fr 1fr;gap:12px}#hl-aipick button.c{font:inherit;background:#fff;border:1px solid #E6DCCD;border-radius:16px;padding:14px 8px 12px;display:flex;flex-direction:column;align-items:center;gap:8px;color:inherit;cursor:pointer}#hl-aipick button.c.on{border:2px solid #3F3129;padding:13px 7px 11px}#hl-aipick img{width:80px;height:80px;object-fit:contain}#hl-aipick b{font:700 15px/1.2 "Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif}#hl-aipick .s{text-wrap:balance;font:700 12.5px/1.35 "Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif;border:1px solid;border-radius:10px;padding:5px 8px}#hl-aipick .go{display:block;width:100%;margin-top:20px;font:700 17px/1 "Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif;background:#F4D36B;color:#3F3129;border:0;border-radius:99px;padding:15px;cursor:pointer}#hl-aipick .go[disabled]{opacity:.4;cursor:default}#hl-aipick .me{display:block;width:92px;height:92px;margin:0 auto 14px}#hl-aipick.sky{background:#CDB9B5;overflow:hidden}#hl-aipick.sky::before{content:"";position:fixed;inset:-24px;z-index:-1;background:linear-gradient(rgba(255,249,240,.28),rgba(255,249,240,.28)),url(media/pick-dawn.webp) 22% 100%/cover no-repeat;filter:blur(5px)}#hl-aipick.sky .in{height:100%;display:flex;flex-direction:column;text-align:center}#hl-aipick.sky h1{font-size:30px;font-weight:700;margin:18px 0 22px}#hl-aipick.sky .g{display:flex;justify-content:space-between;gap:2px}#hl-aipick .o{flex:1 1 0;min-width:0;padding:0;border:0;background:none;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:opacity .3s;animation:apF 3.4s ease-in-out infinite}#hl-aipick .o:nth-child(even){margin-top:26px;animation-delay:-1.6s}#hl-aipick .o img{width:76px;height:76px;max-width:100%;transition:transform .35s cubic-bezier(.3,1.5,.5,1)}#hl-aipick .o b{display:block;margin-top:4px;font-size:15px;word-break:keep-all}#hl-aipick .g.pk .o img{opacity:.55}#hl-aipick .g.pk .o.on img{opacity:1}#hl-aipick .o.on img{transform:scale(1.28)}@keyframes apF{0%,100%{transform:none}50%{transform:translateY(-7px)}}#hl-aipick.sky .me.big{width:112px;height:112px;margin:0 auto 10px;animation:apF 3.4s ease-in-out infinite}#hl-aipick.sky p{margin:0 0 4px;font:700 18px/1.45 "Yoolmi Hand","Noto Sans KR",sans-serif;color:#3F3129}#hl-aipick.sky .ch{color:#3F3129}#hl-aipick.sky .say{min-height:30px;margin:18px 0 0;font:700 20px/1.4 "Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif;color:#3F3129;opacity:0}#hl-aipick .say.in{animation:apS .4s ease both}@keyframes apS{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}#hl-aipick .end{margin-top:auto}#hl-aipick.sky .go,#hl-aipick.eve .go{background:#3F3129;color:#fff;border-radius:18px;font-size:18px;min-height:56px}#hl-aipick.sky .go[disabled]{opacity:0}#hl-aipick.sky small{color:#3F3129;font:700 14px/1.4 "Yoolmi Hand","Noto Sans KR",sans-serif}#hl-aipick.eve{background-position:50% 100%;background-size:cover;background-repeat:no-repeat}#hl-aipick.eve .in{min-height:100%;display:flex;flex-direction:column;justify-content:flex-end}#hl-aipick.eve .me{margin:0 auto 6px}#hl-aipick.eve h1{font-size:25px;font-weight:700;text-align:center;margin:0 0 18px}#hl-aipick.eve .me+h1+p{display:none}#hl-aipick.eve small{color:#3F3129;font:700 14px/1.45 "Yoolmi Hand","Noto Sans KR",sans-serif}#hl-aipick .lg{display:flex;flex-direction:column;gap:12px;margin:auto 0 6px}#hl-aipick .lg button{min-height:60px;border:0;border-radius:18px;background:#FFFDF8;color:#3F3129;font:700 21px "Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif;cursor:pointer}#hl-aipick.lang h1 span{display:block;font-size:23px;margin-top:6px}#hl-aipick.tone .me.big{width:132px;height:132px;margin:2vh auto 12px}#hl-aipick.tone p.tz{font-size:21px}#hl-aipick.tone p.tq{font-size:18px;margin-top:8px;text-wrap:balance;word-break:keep-all}#hl-aipick .tq.in{animation:apS .4s ease both}#hl-aipick.tone .cd{background:rgba(255,253,248,.94);border-radius:20px;padding:18px 16px 16px;margin-bottom:12px}#hl-aipick.tone p.ask{font-size:18px;margin:12px 0 0;color:#7A5210}#hl-aipick.tone .go{margin-top:0}#hl-aipick.tone .ch{font:700 16px "Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif;min-height:44px;margin-top:6px}#hl-aipick .m[hidden]{display:none}#hl-aipick.tone.pick{overflow:auto}#hl-aipick.tone.pick .in{height:auto;min-height:100%}#hl-aipick.tone.pick .me.big{width:84px;height:84px;margin:0 auto 6px}#hl-aipick.tone.pick h1,#hl-aipick.tone.pick .tz{display:none}#hl-aipick.tone.pick .cd{padding:12px 14px}#hl-aipick.tone.pick p.tq{min-height:52px;margin:0;display:flex;align-items:center;justify-content:center}#hl-aipick.tone .m{margin:12px 0 16px;gap:8px}#hl-aipick button.t{min-height:52px;padding:8px 16px;border:2px solid transparent;border-radius:16px;background:rgba(255,253,248,.82);color:#3F3129;font:700 17px/1.3 "Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif;cursor:pointer;word-break:keep-all}#hl-aipick button.t.on{background:#FFFDF8;border-color:#3F3129}@media (max-height:700px){#hl-aipick.tone .me.big{width:96px;height:96px;margin:0 auto 6px}#hl-aipick.tone.pick .me.big{display:none}#hl-aipick.tone .m{margin:0 0 10px;gap:6px}#hl-aipick button.t{min-height:46px;padding:5px 12px;font-size:16px}#hl-aipick.tone.pick{padding-top:14px}#hl-aipick.tone.pick p.tq{font-size:16px;min-height:46px}#hl-aipick.sky h1{margin:0 0 12px}#hl-aipick .o img{width:62px;height:62px}#hl-aipick.sky .say{margin-top:4px}#hl-aipick .o:nth-child(even){margin-top:14px}}#hl-aipick .me.big{width:168px;height:168px;margin:9vh auto 22px}#hl-aipick .me+h1,#hl-aipick .me+h1+p,#hl-aipick .hw{text-align:center;word-break:keep-all}#hl-aipick .hw{color:#3F3129}#hl-aipick .hw b{font:inherit}#hl-aipick .m{display:flex;flex-direction:column;gap:10px}#hl-aipick button.c.l{align-items:flex-start;text-align:left;gap:4px;padding:14px 16px}#hl-aipick button.c.l.on{padding:13px 15px}#hl-aipick button.c.l b{font-size:17px}#hl-aipick button.c.l i{font-style:normal;font-size:12.5px;color:#A8621F;margin-left:4px}#hl-aipick button.c.l span{font-size:14.5px;line-height:1.45;color:#6B5D52;word-break:keep-all}#hl-aipick .ch{display:block;margin:14px auto 0;padding:8px;border:0;background:none;font:inherit;font-size:14px;color:#6B5D52;text-decoration:underline;text-underline-offset:4px;cursor:pointer}#hl-aipick small{display:block;line-height:1.5;font-size:13.5px;color:#8A7B70;margin-top:12px;text-align:center}';
    w.appendChild(st);
    var inn = document.createElement('div'); inn.className = 'in';
    w.appendChild(inn); document.body.appendChild(w); return { w: w, inn: inn };
  };
  /* 2026-12-27 율미: 이야기 마지막 장면(새벽 들판) 위에 AI 넷이 떠 있고, 함께 갈 하나를 고름. 배우는 방법은 첫날 끝에 물음(__hlAskHow) */
  var show = function(){
    if (document.getElementById('hl-aipick')) return;
    var ko = LS.getItem('yoolmi-lang') !== 'es', sel = null, B = box(), w = B.w, inn = B.inn;
    w.className = 'sky';
    inn.innerHTML = '<h1>' + (ko ? '누구랑 같이 갈까?' : '¿Quién viene contigo?') + '</h1><div class="g"></div><p class="say" role="status"></p><div class="end"><button class="go" type="button" disabled>' + (ko ? '함께 가기' : 'Vamos juntos') + '</button><small>' + (ko ? '나중에 바꿀 수 있어요' : 'Puedes cambiar después') + '</small></div>';
    var g = inn.querySelector('.g'), go = inn.querySelector('.go'), say = inn.querySelector('.say');
    AIS.forEach(function(a){ var b = document.createElement('button'); b.type = 'button'; b.className = 'o'; b.setAttribute('aria-pressed', 'false'); b.innerHTML = '<img alt="" src="' + a.img + '"><b>' + (ko ? a.ko : a.es) + '</b>'; b.onclick = function(){ sel = a.id; g.classList.add('pk'); [].forEach.call(g.children, function(x){ x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); say.textContent = ko ? a.sko : a.ses; say.classList.remove('in'); void say.offsetWidth; say.classList.add('in'); go.disabled = false; try { if (window.__hlSfx) window.__hlSfx('tap'); } catch(e){} }; g.appendChild(b); });
    go.onclick = function(){ if (!sel) return; var ow = J('yoolmi-owned', []); if (!Array.isArray(ow)) ow = []; /* owner 2026-12-23: 기본 AI 없음 — 처음에 고른 AI 하나만 가져요 */ if (ow.indexOf(sel) < 0) ow.push(sel); var eq = J('yoolmi-equip', {}) || {}; eq.ai = sel; LS.setItem('yoolmi-owned', JSON.stringify(ow)); LS.setItem('yoolmi-equip', JSON.stringify(eq)); LS.setItem('yoolmi-ai-pick', '1'); LS.setItem('yoolmi-ai-from', 'app'); LS.setItem('hl-met', '1'); done(w); };   /* 12/29 11:24: 방금 고른 학생에게는 성격을 또 묻지 않음 */
  };
  /* ---------- 2026-12-27 율미: 배우는 방법 세 가지 + 홈페이지와 이어받기 ----------
     yoolmi-tune.st = 0 천천히 · 1 골고루 · 2 먼저(학생 공간과 같은 값). hl-met · hl-cfg는 이 휴대폰에만 */
  var MT = [['천천히 곱씹기', 'Despacio y a fondo', '왜 그런지 이해하면서 한 걸음씩 가요', 'Entiendo el porqué, paso a paso'], ['골고루', 'Un poco de todo', '배우기와 복습을 번갈아 해요', 'Aprendo y repaso por turnos'], ['먼저 배우고 다지기', 'Primero aprender, luego repasar', '새로운 걸 먼저 만나고, 한 바퀴 더 돌아요', 'Primero lo nuevo y luego otra vuelta']];
  var tune = function(){ var v = J('yoolmi-tune', null); return v && [0, 1, 2].indexOf(+v.st) >= 0 ? v : null; };
  var aiId = function(){ var e = J('yoolmi-equip', {}) || {}; return e.ai || 'ai_star'; };
  var cfg = function(){ var v = tune(); return aiId() + ':' + (v ? +v.st : ''); };
  var keep = function(){ try { LS.setItem('hl-cfg', cfg()); } catch(e){} };
  window.__hlCfgKeep = keep;
  /* 12/29 사장님 "다음 화면 전환이 어색함": 고른 AI가 가운데로 와서 커지고, 그 뒤에서 홈을 새로 불러온 다음 들판이 걷히며 홈이 나타남 */
  var done = function(w){ keep(); var fr = document.getElementById('hl-f'), im = w.querySelector('.o.on img') || w.querySelector('.me.big'), rm = matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = Date.now(), old = null; w.style.pointerEvents = 'none';
    if (im && im.animate && !rm) { var r = im.getBoundingClientRect(), c = im.cloneNode(), k = 150 / r.width; c.className = ''; c.style.cssText = 'position:fixed;margin:0;max-width:none;z-index:2;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;transform:none'; im.style.visibility = 'hidden'; w.appendChild(c); var inn = w.querySelector('.in'); inn.style.transition = 'opacity .45s ease'; inn.style.opacity = '0'; var dx = innerWidth / 2 - r.left - r.width / 2, dy = innerHeight * .44 - r.top - r.height / 2;
      c.animate([{ transform: 'none' }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')' }], { duration: 950, easing: 'cubic-bezier(.45,.05,.2,1)', fill: 'both' }); w.__orb = [c, dx, dy, k]; }
    try { old = fr.contentWindow.document; fr.contentWindow.location.reload(); } catch(e){}
    var out = function(){ if (w.__orb) w.__orb[0].animate([{ transform: 'translate(' + w.__orb[1] + 'px,' + w.__orb[2] + 'px) scale(' + w.__orb[3] + ')', opacity: 1 }, { transform: 'translate(' + w.__orb[1] + 'px,' + (w.__orb[2] - 46) + 'px) scale(' + w.__orb[3] * .72 + ')', opacity: 0 }], { duration: 800, easing: 'ease-in', fill: 'both' }); w.style.transition = 'opacity 1s ease'; w.style.opacity = '0'; setTimeout(function(){ w.remove(); }, 1020); };
    (function look(){ var ok = false; try { var d = document.getElementById('hl-f').contentWindow.document; ok = d !== old && d.readyState === 'complete' && !!d.querySelector('img.plant-sway'); } catch(e){} var n = Date.now() - t0; if ((ok && n > (rm ? 0 : 1250)) || n > 7000) { setTimeout(out, 350); return; } setTimeout(look, 90); })(); };
  var how = function(w, inn, id, cb){
    var ko = LS.getItem('yoolmi-lang') !== 'es', a = AIS.filter(function(x){ return x.id === id; })[0] || AIS[0], st = 1, nl = LS.getItem('hl-nolh') === '1', T = nl ? 60 : 30, KL = nl ? '새싹' : '씨앗'; /* 씨앗 30일. 새싹부터 산 학생은 새싹 60일 */
    var es50 = T + '\u00a0días de ' + (nl ? 'Brote' : 'Semilla') + '?', Y = { ai_star: [[KL + ' ' + T + '일을 어떻게 보내고 싶어요?', '고른 방법에 맞춰 하루에 할 일을 나눠 드릴게요.', '홈페이지에서 강의를 볼 때도 제가 곁에 있을게요.'], ['¿Cómo quieres vivir tus ' + es50, 'Reparto lo de cada día según lo que elijas.', 'También estaré contigo en las clases de la web.']], ai_bubble: [[KL + ' ' + T + '일을 어떻게 보내고 싶어?', '퐁! 네가 고른 대로 하루에 할 일을 나눠 줄게.', '홈페이지에서 강의를 볼 때도 내가 곁에 있을게.'], ['¿Cómo quieres vivir tus ' + es50, '¡Pop! Reparto lo de cada día como elijas.', '¡También estaré contigo en las clases de la web!']], ai_firefly: [[KL + ' ' + T + '일을 어떻게 걸어 볼까요?', '고른 길을 따라 하루에 할 일을 비춰 줄게요.', '홈페이지에서 강의를 볼 때도 조용히 곁에 있을게요.'], ['¿Cómo quieres recorrer tus ' + es50, 'Iluminaré lo de cada día según tu camino.', 'También te alumbraré en las clases de la web.']], ai_ink: [[KL + ' ' + T + '일을 어찌 보내고 싶으시오?', '고른 방법대로 하루에 할 일을 나누어 드리리다.', '홈페이지에서 강의를 볼 때도 곁에 있겠소.'], ['¿Cómo desea vivir sus ' + es50, 'Repartiré lo de cada día según su elección.', 'También le acompañaré en las clases de la web.']] }[a.id][ko ? 0 : 1];
    inn.innerHTML = '<img class="me" alt="" src="' + a.img + '"><h1>' + Y[0] + '</h1><p>' + Y[1] + '</p><div class="m"></div><button class="go" type="button">' + (ko ? '이렇게 할게요' : 'Hagámoslo así') + '</button><small>' + Y[2] + '<br>' + (ko ? '언제든 바꿀 수 있어요.' : id === 'ai_ink' ? 'Puede cambiarlo cuando quiera.' : 'Puedes cambiarlo cuando quieras.') + '</small>';
    var g = inn.querySelector('.m');
    MT.forEach(function(x, i){ var b = document.createElement('button'); b.type = 'button'; b.className = 'c l' + (i === st ? ' on' : ''); b.setAttribute('aria-pressed', i === st); b.innerHTML = '<b>' + (ko ? x[0] : x[1]) + (i === 1 ? ' <i>' + (ko ? '추천' : 'Recomendado') + '</i>' : '') + '</b><span>' + (ko ? x[2] : x[3]) + '</span>'; b.onclick = function(){ st = i; [].forEach.call(g.children, function(y){ y.classList.toggle('on', y === b); y.setAttribute('aria-pressed', y === b); }); try { if (window.__hlSfx) window.__hlSfx('tap'); } catch(e){} }; g.appendChild(b); });
    inn.querySelector('.go').onclick = function(){ var v = J('yoolmi-tune', null) || { x: 0.7, y: 0.6 }; v.st = st; LS.setItem('yoolmi-tune', JSON.stringify(v)); if (cb) { keep(); w.remove(); cb(); } else done(w); };
    w.scrollTop = 0;
  };
  /* 첫날 끝: 내 정원을 배경으로 방법을 물음(Main onbGrown의 eve) */
  window.__hlAskHow = function(cb){ if (tune()) { cb(); return; } var B = box(); B.w.className = 'eve'; try { var f = document.getElementById('hl-f').contentWindow, c = f.getComputedStyle(f.document.querySelector('.gm')); B.w.style.backgroundImage = c.backgroundImage; } catch(e){} how(B.w, B.inn, aiId(), cb); };
  /* 2026-12-29 10:55 사장님: 언어는 맨 처음(index.html askLang)에 물음. 이야기 영상 뒤에는 AI 고르기, 홈페이지에서 고른 학생은 지금 성격을 말해 주고 이대로 갈지 → 씨앗 심기. (브라우저 등으로 언어를 안 물은 폰만 여기서 물음)
     성격은 학생 공간과 같은 값(yoolmi-tune x 차분0~다정1 · y 짧게0~길게1), 이름과 예문도 학생 공간(TZD · TV)과 같음 */
  var TZ = {wl:['말이 많고, 늘 신나게 응원해 줘요','Habla mucho y siempre te anima'],ws:['짧고 다정하게 말해요','Habla poco y con cariño'],cl:['차분하고 자세하게 설명해요','Explica con calma y en detalle'],cs:['할 일만 딱 짚어 줘요','Va directo a lo que toca'],mid:['그때그때 알맞게 말해요','Habla lo justo según el momento']};
  var TL = {"ai_star":{"wl":[["오늘도 와 줘서 고마워요. 이렇게 오는 게 제일 멋져요!","¡Gracias por venir hoy también! Volver cada día es lo mejor."],["어제 배운 거, 벌써 반은 기억날걸요? 한 번만 더 같이 봐요!","Seguro recuerdas la mitad de lo de ayer. ¿Le damos otra vuelta?"]],"ws":[["잘하고 있어요!","¡Vas muy bien!"],["어제 거, 한 번만 더 봐요.","¿Un repasito de ayer?"]],"cl":[["매일 조금씩 하면, 한 번에 많이 하는 것보다 오래 남아요.","Un poco cada día dura más que mucho de una vez."],["배운 지 하루가 지났어요. 지금 다시 보면 훨씬 오래 기억나요.","Ya pasó un día. Si repasas ahora, lo recordarás mucho más."]],"cs":[["꾸준하면 돼요.","Con constancia basta."],["복습부터 해요.","Primero, repaso."]],"mid":[["오늘도 한 걸음씩 가요.","Hoy también, paso a paso."],["어제 배운 걸 먼저 보고 시작해요.","Empecemos con lo de ayer."]]},"ai_bubble":{"wl":[["네가 오면 기분이 둥실둥실 좋아! 오늘도 신나게 놀자!","¡Cuando vienes, floto de alegría! ¡Hoy también a jugar!"],["어제 배운 거 퐁퐁 떠올려 볼까? 생각보다 많이 기억날걸!","¿Hacemos flotar lo de ayer? ¡Recordarás más de lo que crees!"]],"ws":[["너 진짜 잘하고 있어!","¡Lo haces genial!"],["어제 거, 톡 한 번만 더!","¡Un toque más a lo de ayer!"]],"cl":[["매일 조금씩 하면 방울이 안 터지고 오래가.","Con un poquito cada día, la burbuja dura más."],["배운 건 하루 지나면 살살 날아가. 지금 보면 꼭 붙잡을 수 있어.","Lo aprendido se va flotando en un día. Si lo ves ahora, lo atrapas."]],"cs":[["오늘도 톡.","Hoy también, ¡pop!"],["복습 먼저.","Repaso primero."]],"mid":[["한 방울씩 가면 돼.","Gota a gota, está bien."],["어제 거 먼저 보고 놀자.","Primero lo de ayer y luego jugamos."]]},"ai_firefly":{"wl":[["다녀간 날마다 작은 빛이 하나씩 남아요. 오늘도 고마워요.","Cada día que vienes queda una lucecita. Gracias por hoy."],["어제 켠 별이 조금 흐려졌을지도 몰라요. 천천히 다시 밝혀 봐요.","Quizá la estrella de ayer brille menos. Volvamos a encenderla con calma."]],"ws":[["지금도 반짝이고 있어요.","Ya estás brillando."],["어제의 별을 다시 켜요.","Encendamos la estrella de ayer."]],"cl":[["별자리는 하루에 한 별씩 이어져요.","Una constelación se une estrella a estrella."],["기억은 하루가 지나면 옅어져요. 지금 다시 보면 빛이 오래가요.","La memoria se apaga en un día. Si repasas ahora, la luz dura."]],"cs":[["조용히, 꾸준히.","En calma, sin parar."],["다시 봐요.","Repasemos."]],"mid":[["별 하나씩이면 충분해요.","Una estrella a la vez basta."],["어제의 별부터 봐요.","Primero, la estrella de ayer."]]},"ai_ink":{"wl":[["날마다 이리 찾아와 주니 참으로 고맙소.","Le agradezco de corazón que venga cada día."],["어제 익힌 글이 아직 먹 향처럼 남아 있을 것이오. 함께 한 번 더 읽어 봅시다.","Lo de ayer aún perdura como el aroma de la tinta. Leámoslo una vez más."]],"ws":[["참 잘하고 있소.","Lo hace muy bien."],["어제 글을 한 번 더 봅시다.","Veamos otra vez lo de ayer."]],"cl":[["날마다 한 줄이 하루에 열 줄보다 낫소.","Más vale una línea al día que diez de golpe."],["배운 것은 하루가 지나면 흐려지는 법이오. 지금 다시 보면 오래 남소.","Lo aprendido se borra en un día. Si lo repasa ahora, perdura."]],"cs":[["꾸준히 하시오.","Sea constante."],["복습하시오.","Repase."]],"mid":[["한 획씩 가면 되오.","Trazo a trazo es suficiente."],["어제 글부터 보고 시작하시오.","Empiece por lo de ayer."]]}};
  var ZXY = { wl: [.85, .85], ws: [.85, .15], cl: [.15, .85], cs: [.15, .15], mid: [.5, .5] };
  var zone = function(){ var t = J('yoolmi-tune', null) || {}, x = typeof t.x === 'number' ? t.x : .7, y = typeof t.y === 'number' ? t.y : .6; if (Math.abs(x - .5) < .17 && Math.abs(y - .5) < .17) return 'mid'; return (x >= .5 ? 'w' : 'c') + (y >= .5 ? 'l' : 's'); };
  var tone = function(w, inn, id, hi){
    var ko = LS.getItem('yoolmi-lang') !== 'es', L = ko ? 0 : 1, a = AIS.filter(function(x){ return x.id === id; })[0] || AIS[0], z0 = zone(), z = z0;
    var X = { ai_star: [['지금 저는 이렇게 말해요', '이대로 함께 갈까요?'], ['Ahora te hablo así', '¿Seguimos así?']], ai_bubble: [['지금 나는 이렇게 말해!', '이대로 같이 갈래?'], ['¡Ahora te hablo así!', '¿Seguimos así?']], ai_firefly: [['지금 저는 이렇게 말해요', '이대로 걸어 볼까요?'], ['Ahora te hablo así', '¿Caminamos así?']], ai_ink: [['지금 나는 이리 말하오', '이대로 가시겠소?'], ['Ahora le hablo así', '¿Le parece bien así?']] }[a.id][L];
    var fin = function(){ if (z !== z0) { var v = J('yoolmi-tune', null) || {}; v.x = ZXY[z][0]; v.y = ZXY[z][1]; LS.setItem('yoolmi-tune', JSON.stringify(v)); } LS.setItem('hl-met', '1'); done(w); };
    w.className = 'sky meet tone';
    inn.innerHTML = '<h1>' + (hi || X[0]) + '</h1><img class="me big" alt="" src="' + a.img + '"><div class="m" hidden></div><div class="end"><div class="cd"><p class="tz"></p><p class="tq" role="status"></p><p class="ask">' + X[1] + '</p></div><button class="go" type="button">' + (ko ? '이대로 시작하기' : 'Empezar así') + '</button><button class="ch" type="button">' + (ko ? '성격 바꾸기' : 'Cambiar su forma de hablar') + '</button></div>';
    var tz = inn.querySelector('.tz'), tq = inn.querySelector('.tq'), m = inn.querySelector('.m'), draw = function(){ tz.textContent = TZ[z][L]; tq.textContent = (ko ? '“' : '«') + TL[a.id][z][0][L] + (ko ? '”' : '»'); tq.classList.remove('in'); void tq.offsetWidth; tq.classList.add('in'); }; draw();
    inn.querySelector('.go').onclick = fin;
    inn.querySelector('.ch').onclick = function(){ this.remove(); w.classList.add('pick'); inn.querySelector('.ask').remove(); inn.querySelector('.go').textContent = ko ? '이 성격으로 시작하기' : 'Empezar con esta'; m.hidden = false; m.setAttribute('role', 'radiogroup');
      ['wl', 'ws', 'mid', 'cl', 'cs'].forEach(function(k){ var b = document.createElement('button'); b.type = 'button'; b.className = 't' + (k === z ? ' on' : ''); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', k === z); b.textContent = TZ[k][L]; b.onclick = function(){ z = k; [].forEach.call(m.children, function(y){ y.classList.toggle('on', y === b); y.setAttribute('aria-checked', y === b); }); draw(); try { if (window.__hlSfx) window.__hlSfx('tap'); } catch(e){} }; m.appendChild(b); }); };
    w.scrollTop = 0;
  };
  var askLang = function(next){
    if (document.getElementById('hl-aipick')) return;
    var ko = LS.getItem('yoolmi-lang') !== 'es', B = box(), w = B.w, inn = B.inn; w.className = 'sky lang';
    inn.innerHTML = '<h1>어떤 언어로 볼까요?<span lang="es">¿En qué idioma la usamos?</span></h1><div class="lg"><button type="button" data-l="ko" lang="ko">한국어</button><button type="button" data-l="es" lang="es">Español</button></div><small>' + (ko ? '설정에서 언제든 바꿀 수 있어요' : 'Puedes cambiarlo cuando quieras en ajustes') + '</small>';
    [].forEach.call(inn.querySelectorAll('[data-l]'), function(b){ b.onclick = function(){ try { if (window.__hlSfx) window.__hlSfx('tap'); } catch(e){} LS.setItem('yoolmi-lang', b.getAttribute('data-l')); LS.setItem('yoolmi-lang-set', '1'); LS.setItem('hl-lang-ask', '1'); w.remove(); next(); }; });
  };
  var needLang = function(){ return LS.getItem('hl-lang-ask') !== '1' && LS.getItem('yoolmi-app-onb') === 'seed' && !used(); };
  var first = function(fn){ if (needLang()) askLang(fn); else fn(); };
  /* 홈페이지에서 먼저 고른 학생이 앱을 처음 열 때: 고르는 화면 대신 같은 AI가 맞이함 */
  var meet = function(){
    if (document.getElementById('hl-aipick')) return;
    var ko = LS.getItem('yoolmi-lang') !== 'es', id = aiId(), a = AIS.filter(function(x){ return x.id === id; })[0] || AIS[0], X;
    X = { ai_star: [['홈페이지에서 만났죠?', '앱에서도 제가 같이할게요.'], ['Ya nos conocemos de la web, ¿verdad?', 'En la app también te acompaño.']], ai_bubble: [['퐁! 홈페이지에서 만났지?', '앱에서도 같이 놀자!'], ['¡Pop! ¡Nos vimos en la web!', '¡En la app también jugamos juntos!']], ai_firefly: [['홈페이지에서 만났지요', '여기서도 조용히 비춰 줄게요.'], ['Ya nos vimos en la web', 'Aquí también te alumbro en calma.']], ai_ink: [['홈페이지에서 뵈었구려', '앱에서도 함께하겠소.'], ['Ya nos vimos en la web', 'En la app también le acompaño.']] }[a.id][ko ? 0 : 1];
    var B = box(); tone(B.w, B.inn, id, LS.getItem('yoolmi-ai-from') === 'app' ? '' : X[0]);
  };
  /* 홈페이지에서 바꾸고 돌아왔을 때 한 번 알려 줌 */
  var news = function(){ try {
      var o = LS.getItem('hl-cfg'), n = cfg(); if (o === n) return; if (!o) { keep(); return; }
      if (busy() || document.getElementById('hl-aipick') || document.getElementById('hl-hpb') || document.hidden) return;
      var p = o.split(':'), q = n.split(':'); keep(); if (!q[1]) return;
      var ko = LS.getItem('yoolmi-lang') !== 'es', a = AIS.filter(function(x){ return x.id === q[0]; })[0] || AIS[0], m = MT[+q[1]];
      var Z = { ai_star: [['로 바꿨네요', '여기도 똑같이 맞춰 뒀어요', '홈페이지에서 저를 골랐네요', '앱에서도 제가 함께할게요'], ['En la web elegiste', 'Aquí ya está igual', 'Me elegiste en la web', 'En la app también te acompaño']], ai_bubble: [['로 바꿨네!', '여기도 똑같이 맞춰 뒀어', '퐁! 홈페이지에서 날 골랐네!', '앱에서도 같이 놀자!'], ['¡Pop! En la web elegiste', 'Aquí ya está igual', '¡Pop! ¡Me elegiste en la web!', '¡En la app también jugamos juntos!']], ai_firefly: [['로 바꿨군요', '여기도 같은 빛으로 맞춰 뒀어요', '홈페이지에서 저를 골라 줬군요', '여기서도 조용히 비춰 줄게요'], ['En la web elegiste', 'Aquí ya brilla igual', 'Me elegiste en la web', 'Aquí también te alumbro en calma']], ai_ink: [['로 바꾸셨구려', '여기도 똑같이 맞추어 두었소', '홈페이지에서 나를 고르셨구려', '앱에서도 함께하겠소'], ['En la web eligió', 'Aquí ya está igual', 'Me eligió en la web', 'En la app también le acompaño']] }[a.id][ko ? 0 : 1];
      var ch = p[1] !== q[1], t = ch ? (ko ? "홈페이지에서 '" + m[0] + "'" + Z[0] : Z[0] + ' «' + m[1] + '»') : Z[2], u = ch ? Z[1] : Z[3];
      var d = document.createElement('div'); d.id = 'hl-hpb'; d.setAttribute('role', 'status'); d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:58;display:flex;justify-content:center;padding:calc(env(safe-area-inset-top,0px) + 12px) 12px 0;box-sizing:border-box;pointer-events:none;opacity:0;transition:opacity .3s';
      d.innerHTML = '<div style="pointer-events:auto;cursor:pointer;display:flex;align-items:center;gap:12px;width:min(360px,100%);box-sizing:border-box;padding:12px 16px 12px 12px;border-radius:18px;border:1.5px solid ' + a.c[1] + ';background:' + a.c[0] + ';color:' + a.c[2] + '"><img alt="" src="' + a.img + '" style="width:44px;height:44px;object-fit:contain"><span style="min-width:0;font:700 16.5px/1.3 \'Yoolmi Hand\',Fredoka,\'Noto Sans KR\',sans-serif;word-break:keep-all">' + t + '<small style="display:block;font-size:14px;opacity:.85;margin-top:2px">' + u + '</small></span></div>';
      document.body.appendChild(d); var x = function(){ d.style.opacity = '0'; setTimeout(function(){ d.remove(); }, 320); }; d.firstChild.onclick = x; requestAnimationFrame(function(){ requestAnimationFrame(function(){ d.style.opacity = '1'; }); }); setTimeout(x, 6500);
    } catch(e){} };
  /* 앱을 이미 쓰던 학생에게는 맞이하는 화면을 보이지 않음 */
  var used = function(){ var s = LS.getItem('yoolmi-app-onb'); if (s && s !== 'seed') return true; for (var i = 0; i < LS.length; i++) if (/^yoolmi-(book|hw|qwater|grad)-/.test(LS.key(i) || '')) return true; return false; };
  window.__hlMeetWait = function(){ return LS.getItem('yoolmi-ai-pick') === '1' && LS.getItem('hl-met') !== '1' && !used(); };
  var chk = function(){ if (LS.getItem('yoolmi-ai-pick') === '1') { if (used()) LS.setItem('hl-met', '1'); if (LS.getItem('hl-met') !== '1') { if (busy()) { setTimeout(chk, 1500); return; } first(meet); } news(); return; } if (busy()) { setTimeout(chk, 2000); return; } first(show); };
  /* 이야기가 끝나는 순간 홈이 비치지 않게 화면(Main)이 바로 부름 */
  window.__hlMeetNow = function(){ if (LS.getItem('yoolmi-app-onb') !== 'seed' || busy(1)) return; /* 1: 걷히는 중인 이야기 영상 밑에 미리 깔기 */ if (LS.getItem('yoolmi-ai-pick') !== '1') first(show); else if (window.__hlMeetWait()) first(meet); };
  setTimeout(chk, LS.getItem('yoolmi-app-onb') === 'seed' ? 600 : 3000);
  setInterval(function(){ if (LS.getItem('yoolmi-ai-pick') === '1') news(); }, 5000);
})();
