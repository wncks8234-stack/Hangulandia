/* 앱 한국어 목소리 한 곳 (12/27): 모든 화면이 같은 녹음표를 씀.
   표는 src/data/quiz/voice-words.json · voice-sentences.json (빌드가 data-voice.js로 만듦). 녹음을 새로 바꾸면 V를 올림.
   hlVo.f(글) → 'vs-0001' · 'ss-0002' · ''      hlVo.ids(글) → 이어서 재생할 녹음들 (없으면 빈 목록)
   hlVo.say(글, 다음) → 녹음이 있으면 재생하고 true      hlVo.play(번호, 다음) → 번호로 바로 재생
   hlVo.typed(글) → 학생이 직접 쓴 글: 통째로 → 낱말씩 → 글자씩 이어서      hlVo.stop() → 멈춤 */
(function () {
  if (window.hlVo) return;
  var W = window.HL_VOICE.words, S = window.HL_VOICE.sentences, PEND = window.HL_VOICE.pending, V = '10';
  var A = null, C = null, un = false, run = 0;
  var norm = function (t) { return String(t == null ? '' : t).replace(/\u2060/g, '').replace(/\s+/g, ' ').trim(); };
  /* 띄어쓰기와 문장 부호만 다른 글은 같은 녹음. 묻는 말(?)은 억양이 달라서 따로 */
  var key = function (k) { return k.replace(/[\s.,!~…·:;'"“”‘’「」()\[\]]/g, '').replace(/\?+$/, '?'); };
  var has = Object.prototype.hasOwnProperty, MO = '일월 이월 삼월 사월 오월 유월 칠월 팔월 구월 시월 십일월 십이월'.split(' ');
  var CO = {}; '기역 쌍기역 0 니은 0 0 디귿 쌍디귿 리을 0 0 0 0 0 0 0 미음 비읍 쌍비읍 0 시옷 쌍시옷 이응 지읒 쌍지읒 치읓 키읔 티읕 피읖 히읗'.split(' ').forEach(function (n, i) { if (n !== '0') CO[String.fromCharCode(0x3131 + i)] = n; });
  function f(t) {
    var k = norm(t); if (!k) return '';
    if (/^[ㅏ-ㅣ]$/.test(k)) k = String.fromCharCode(0xC544 + (k.charCodeAt(0) - 0x314F) * 28);
    k = k.replace(/^(\d+)월$/, function (m, n) { return MO[n - 1] || m; });
    if (has.call(W, k)) return 'vs-' + W[k]; if (has.call(S, k)) return 'ss-' + S[k]; if (CO[k]) return f(CO[k]);
    if (!C) { C = {}; Object.keys(S).forEach(function (x) { var y = key(x); if (y && !C[y]) C[y] = 'ss-' + S[x]; }); Object.keys(W).forEach(function (x) { var y = key(x); if (y) C[y] = 'vs-' + W[x]; }); }
    var q = key(k); return q && has.call(C, q) ? C[q] : '';
  }
  /* 소리 칸은 앱 전체에 하나(껍데기 화면에 둠): 겹쳐 나오지 않고, 아이폰은 한 번 깨워 두면 다음 화면에서도 재생이 막히지 않음 */
  function el() { if (!A) { var P = window; try { if (window.top.document) P = window.top; } catch (e) {} A = P.__hlVoA || (P.__hlVoA = new P.Audio()); A.preload = 'auto'; } return A; }
  /* 껍데기(shell.js)가 이 화면의 play를 지켜보며 음악을 줄이므로, 이 화면의 play로 틈 */
  function go0(a) { return window.HTMLMediaElement.prototype.play.call(a); }
  function hush() { var a = el(); a.__own = window; a.onended = a.onerror = null; try { a.pause(); } catch (e) {} try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} return a; }
  function stop() { run++; var o = A && A.__own; try { if (o && (o === window || o.parent === window)) hush(); } catch (e) {} }
  function play(id, end) { /* 못 받으면 한 번 더 받아 봄 */
    var r = ++run, a = hush(), n = 0; un = a.__woke = true; a.muted = false;
    var fin = function (ok) { if (r !== run) return; a.onended = a.onerror = null; if (end) end(ok, a.duration); };
    var go = function () {
      if (r !== run) return; var m = n, bad = function () { if (r !== run || m !== n) return; n++; if (n > 1) fin(false); else setTimeout(go, 250); };
      a.onended = function () { fin(true); }; a.onerror = bad; a.src = 'media/' + id + '.mp3?v=' + V + (n ? '&r=1' : '');
      var p = go0(a); if (p && p.catch) p.catch(function (e) { if (e && e.name === 'AbortError') return; if (e && e.name === 'NotAllowedError') { un = a.__woke = false; fin(false); return; } bad(); });
    };
    go(); return true;
  }
  function seq(L, end) { var i = 0; (function nx(ok) { if (i >= L.length || ok === false) { if (end) end(ok !== false); return; } play(L[i++], nx); })(true); return true; }
  function away() { try { return document.hidden || window.parent.document.hidden; } catch (e) { return document.hidden; } }
  /* 통째로 녹음된 글이 없으면 나열한 글(읽다 → 읽고 · 읽어서)과 여러 문장은 조각을 차례로. 조각이 하나라도 없으면 빈 목록 */
  function cut(k, re) { var L = [], P = k.split(re), n = 0; for (var i = 0; i < P.length; i++) { var w = norm(P[i]); if (!w) continue; n++; var d = f(w); if (d) L.push(d); else { var q = re === STRONG ? cut(w, WEAK) : []; if (!q.length) return []; L = L.concat(q); } } return n > 1 ? L : []; }
  var STRONG = /\s*[·→↔=\/\n]\s*/, WEAK = /\s*,\s*|([^.?!]+[.?!]+)\s+/;
  function ids(t) { var k = norm(t), id = f(k); if (id) return [id]; k = norm(k.replace(/\([^()]*×[^()]*\)|\(○\)/g, '')); if (!k) return []; id = f(k); if (id) return [id]; var L = cut(k, STRONG); return L.length ? L : cut(k, WEAK); }
  /* 낱말씩: 안 가요 = 안 + 가요. syl이면 녹음이 없는 낱말은 글자씩 */
  function words(t, syl) { var L = ids(t), bad = false; if (L.length) return L; norm(t).split(/[\s.,!?~…·]+/).forEach(function (w) { if (!w) return; var d = f(w); if (d) { L.push(d); return; } Array.from(w).forEach(function (c) { var e = syl ? f(c) : ''; if (e) L.push(e); else if (syl ? /[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(c) : 1) bad = true; }); }); return bad ? [] : L; }
  function go(L, end) { if (!L.length) { stop(); return false; } if (away()) return true; return L.length > 1 ? seq(L, end) : play(L[0], end); }
  function say(t, end) { return go(ids(t), end); }
  function typed(t, end) { return go(words(t, true), end); }
  var QUIET = 'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACA' + new Array(267).join('gICA') + 'gA=='; /* 0.1초 무음 */
  function wake() { var a0 = el(); if (un || a0.__woke) return; un = a0.__woke = true; try { var a = hush(); a.muted = true; /* 12/31 사장님: 첫 누름에 '쌍기역'이 들리던 것 → 진짜 녹음 대신 소리 없는 파일로 깨움 */ a.src = QUIET; var r = run, p = go0(a), off = function () { if (r === run) { a.pause(); a.muted = false; } }; if (p && p.then) p.then(off).catch(function () { if (r === run) { a.muted = false; un = a.__woke = false; } }); else off(); } catch (e) { un = false; } }
  ['touchend', 'click', 'keydown'].forEach(function (ev) { document.addEventListener(ev, wake, { capture: true, passive: true }); });
  /* 화면을 떠나거나 앱을 가리면 바로 멈춤 */
  window.addEventListener('pagehide', stop); document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
  /* 사장님 규칙: 한국어는 늘 녹음. 녹음이 다 들어온 빌드에서는 폰의 기계 음성을 아예 쓰지 않음 */
  if (!PEND) try { window.speechSynthesis.speak = function () {}; } catch (e) {}
  window.hlVo = { f: f, ids: ids, words: words, say: say, typed: typed, list: go, play: play, stop: stop, quiet: QUIET /* 소리 깨울 때 쓰는 무음 */, pend: PEND, v: V };
})();
