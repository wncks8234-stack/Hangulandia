/* 앱 안 한글 자판(단어장 찾기 · 문장 만들기 · 채팅)과 캐릭터 목소리(__hlSay). 쓰는 곳: Main · Quiz · Carta */
window.hlKeyboard = function () {
  (function () {
    if (window.__hlSay) return;
    var W = window;
    var tok = 0;
    var VP = {
      so: { r: 0.95, p: 1.06, want: [/ko-kr-x-ism/i, /ko-kr-x-kob/i, /yuna/i, /sora/i, /sunhi/i, /female/i, /여성/, /google/i] },
      to: { r: 1.02, p: 1.28, want: [/ko-kr-x-jfs/i, /ko-kr-x-kob/i, /sora/i, /yuna/i, /jimin/i, /female/i, /여성/] },
      da: { r: 0.9, p: 0.92, want: [/ko-kr-x-kod/i, /ko-kr-x-jmh/i, /minsu/i, /injoon/i, /hyunsu/i, /\bmale/i, /남성/] },
      slow: { r: 0.72, p: 1.04, want: [/ko-kr-x-ism/i, /yuna/i] },
    };
    var MAPI = ['so', 'slow', 'to', 'da', 'so', 'so'];
    function pick(o) {
      var S = W.speechSynthesis;
      var vs = (S.getVoices ? S.getVoices() : []).filter(function (v) {
        return /^ko/i.test(v.lang);
      });
      if (!vs.length) return { v: null, hit: false };
      for (var i = 0; i < o.want.length; i++) {
        for (var k = 0; k < vs.length; k++) {
          var n = vs[k].name + ' ' + (vs[k].voiceURI || '');
          if (o.want[i].test(n) && !(o === VP.da && /female|여성/i.test(n))) return { v: vs[k], hit: true };
        }
      }
      return { v: vs[0], hit: false };
    }
    function chunks(tx) {
      var out = [];
      var re = /[^.,?!~\n]+[.,?!~\n]*/g,
        m;
      while ((m = re.exec(tx))) {
        var s = m[0].trim();
        if (s) out.push(s);
      }
      return out.length ? out : [tx];
    }
    W.__hlSay = function (tx, vi) {
      if (W.hlVo && W.hlVo.typed(tx)) return true;
      try {
        var S = W.speechSynthesis;
        if (!S || !W.SpeechSynthesisUtterance) return false;
        var key = null;
        if (vi == null) {
          key = 'so';
        } else key = typeof vi === 'string' ? vi : MAPI[vi] || 'so';
        var o = VP[key] || VP.so;
        S.cancel();
        try {
          S.resume();
        } catch (x) {}
        var my = ++tok;
        var pk = pick(o);
        var adj = pk.hit ? 0 : key === 'da' ? -0.14 : key === 'to' ? 0.14 : 0;
        var parts = chunks(String(tx));
        var run = function (n) {
          if (my !== tok || n >= parts.length) return;
          var ph = parts[n];
          var end = ph.slice(-1);
          var u = new W.SpeechSynthesisUtterance(ph.replace(/[~]+/g, ''));
          u.lang = 'ko-KR';
          u.volume = 1;
          u.rate = o.r + (end === '!' ? 0.04 : 0);
          u.pitch = Math.max(0.5, Math.min(2, o.p + adj + (end === '?' ? 0.08 : end === '!' ? 0.05 : 0)));
          if (pk.v) u.voice = pk.v;
          u.onend = function () {
            setTimeout(
              function () {
                run(n + 1);
              },
              end === ',' ? 140 : /[.?!~]/.test(end) ? 280 : 60,
            );
          };
          u.onerror = u.onend;
          S.speak(u);
        };
        run(0);
        return true;
      } catch (e) {
        return false;
      }
    };
    try {
      W.speechSynthesis && W.speechSynthesis.getVoices();
    } catch (e) {}
  })();
  (function () {
    if (window.__hlKB) return;
    var W = window,
      D = document;
    var Ls = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',
      Vs = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
    var Ts = [
      '',
      'ㄱ',
      'ㄲ',
      'ㄳ',
      'ㄴ',
      'ㄵ',
      'ㄶ',
      'ㄷ',
      'ㄹ',
      'ㄺ',
      'ㄻ',
      'ㄼ',
      'ㄽ',
      'ㄾ',
      'ㄿ',
      'ㅀ',
      'ㅁ',
      'ㅂ',
      'ㅄ',
      'ㅅ',
      'ㅆ',
      'ㅇ',
      'ㅈ',
      'ㅊ',
      'ㅋ',
      'ㅌ',
      'ㅍ',
      'ㅎ',
    ];
    var VV = { ㅗㅏ: 'ㅘ', ㅗㅐ: 'ㅙ', ㅗㅣ: 'ㅚ', ㅜㅓ: 'ㅝ', ㅜㅔ: 'ㅞ', ㅜㅣ: 'ㅟ', ㅡㅣ: 'ㅢ' };
    var TT = {
      ㄱㅅ: 'ㄳ',
      ㄴㅈ: 'ㄵ',
      ㄴㅎ: 'ㄶ',
      ㄹㄱ: 'ㄺ',
      ㄹㅁ: 'ㄻ',
      ㄹㅂ: 'ㄼ',
      ㄹㅅ: 'ㄽ',
      ㄹㅌ: 'ㄾ',
      ㄹㅍ: 'ㄿ',
      ㄹㅎ: 'ㅀ',
      ㅂㅅ: 'ㅄ',
    };
    var TS = {};
    Object.keys(TT).forEach(function (k) {
      TS[TT[k]] = [k[0], k[1]];
    });
    var SH = { ㅂ: 'ㅃ', ㅈ: 'ㅉ', ㄷ: 'ㄸ', ㄱ: 'ㄲ', ㅅ: 'ㅆ', ㅐ: 'ㅒ', ㅔ: 'ㅖ' };
    function isV(j) {
      return Vs.indexOf(j) >= 0;
    }
    function render(c) {
      if (!c) return '';
      if (c.L != null && c.V != null)
        return String.fromCharCode(0xac00 + (Ls.indexOf(c.L) * 21 + Vs.indexOf(c.V)) * 28 + Ts.indexOf(c.T || ''));
      return c.L || c.V || '';
    }
    var st = { el: null, base: '', tail: '', comp: null, shift: false, mode: 'ko', last: '' };
    function setVal(el, v, cp) {
      var pr = Object.getOwnPropertyDescriptor(W.HTMLInputElement.prototype, 'value');
      pr.set.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      st.last = v;
      var p = cp == null ? v.length : cp;
      try {
        el.setSelectionRange(p, p);
      } catch (e) {}
    }
    function sync() {
      if (!st.el) return;
      if (st.el.value !== st.last) {
        var s = st.el.selectionStart;
        if (s == null) s = st.el.value.length;
        st.base = st.el.value.slice(0, s);
        st.tail = st.el.value.slice(s);
        st.comp = null;
      }
    }
    function commit() {
      if (st.comp) {
        st.base += render(st.comp);
        st.comp = null;
      }
    }
    function out() {
      var mx = parseInt(st.el.getAttribute('maxlength') || '0', 10);
      var h = st.base + render(st.comp);
      var v = h + (st.tail || '');
      if (mx && Array.from(v).length > mx) return false;
      setVal(st.el, v, h.length);
      return true;
    }
    function jamo(j) {
      sync();
      var c = st.comp,
        prev = c ? JSON.stringify(c) : null,
        pb = st.base;
      if (!isV(j)) {
        if (c && c.L && c.V && !c.T && Ts.indexOf(j) > 0) c.T = j;
        else if (c && c.L && c.V && c.T && TT[c.T + j]) c.T = TT[c.T + j];
        else {
          commit();
          st.comp = { L: j };
        }
      } else {
        if (c && c.L && !c.V) c.V = j;
        else if (c && c.V && !c.T && VV[c.V + j]) c.V = VV[c.V + j];
        else if (c && c.L && c.V && c.T) {
          var sp = TS[c.T],
            mv;
          if (sp) {
            c.T = sp[0];
            mv = sp[1];
          } else {
            mv = c.T;
            c.T = '';
          }
          if (Ls.indexOf(mv) < 0) {
            commit();
            st.comp = { V: j };
          } else {
            commit();
            st.comp = { L: mv, V: j };
          }
        } else {
          commit();
          st.comp = { V: j };
        }
      }
      if (!out()) {
        st.base = pb;
        st.comp = prev ? JSON.parse(prev) : null;
      }
      if (st.shift) {
        st.shift = false;
        paint();
      }
    }
    function back() {
      sync();
      var c = st.comp;
      if (c) {
        if (c.T) {
          var sp = TS[c.T];
          c.T = sp ? sp[0] : '';
        } else if (c.V && c.L) {
          var d = null;
          Object.keys(VV).forEach(function (k) {
            if (VV[k] === c.V) d = k[0];
          });
          if (d) c.V = d;
          else delete c.V;
        } else if (c.V) {
          var d2 = null;
          Object.keys(VV).forEach(function (k) {
            if (VV[k] === c.V) d2 = k[0];
          });
          if (d2) c.V = d2;
          else st.comp = null;
        } else st.comp = null;
        if (st.comp && !st.comp.L && !st.comp.V) st.comp = null;
      } else {
        var a = Array.from(st.base);
        a.pop();
        st.base = a.join('');
      }
      out();
    }
    function space() {
      sync();
      commit();
      st.base += ' ';
      out();
    }
    function ins(ch) {
      sync();
      commit();
      var pb = st.base;
      st.base += ch;
      if (!out()) st.base = pb;
    }
    function mvL() {
      sync();
      commit();
      var a = Array.from(st.base);
      if (a.length) {
        st.tail = a.pop() + (st.tail || '');
        st.base = a.join('');
      }
      out();
    }
    function mvR() {
      sync();
      commit();
      var a = Array.from(st.tail || '');
      if (a.length) {
        st.base += a.shift();
        st.tail = a.join('');
      }
      out();
    }
    function say() {
      sync();
      commit();
      out();
      var tx = String((st.el && st.el.value) || '').trim();
      if (tx && W.__hlSay) W.__hlSay(tx);
    }
    function enter() {
      sync();
      commit();
      out();
      var el = st.el;
      try {
        el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
      } catch (e) {}
      setTimeout(function () {
        sync();
      }, 30);
      if (el.getAttribute('data-hlkb') !== 'ko') hide();
    }
    /* ---------- UI ---------- */
    var TH = {
      kb_hanji: [
        '#F3E9D2',
        '#D9C7A3',
        '#FFFFFF',
        '#EAD9B5',
        '#DCC9A2',
        '#FFFDF8',
        '#8A766B',
        '#3F3129',
        '#B0583F',
        'repeating-linear-gradient(17deg,#0000 0 7px,#8a6a4014 7px 8px)',
      ],
      kb_strawberry: ['#FCE8EF', '#F5C6D6', '#FFFFFF', '#FFD3E0', '#F7C3D3', '#FFFAFC', '#C9738E', '#7A3E52', '#C9738E', ''],
      kb_lemon: ['#FFF6D6', '#F3E2A2', '#FFFFFF', '#FFE89A', '#F7D774', '#FFFDF2', '#C9A44E', '#5C4A1E', '#A88A3C', ''],
      kb_ocean: ['#DFF1FB', '#B6DCEF', '#FFFFFF', '#BEE3F5', '#9CC9EA', '#FBFDFF', '#5E8FB0', '#24465C', '#4F7FA0', ''],
      kb_rainbow: ['#FFFBF3', '#E0D3C0', 'RAIN', 'RAIN', '#E9DFD0', '#FFFFFF', '#8A766B', '#3F3129', '#8A766B', ''],
    };
    var RB = ['#FFD3D3', '#FFE3C2', '#FFF3B0', '#D8F0C4', '#C9EEDF', '#CDE6F7', '#D9D3F5', '#EBD3F2', '#F8D3E4', '#FFD3D3'];
    function theme() {
      var k = '';
      try {
        k = (JSON.parse(W.localStorage.getItem('yoolmi-equip') || '{}') || {}).kb || '';
        var ow = JSON.parse(W.localStorage.getItem('yoolmi-owned') || '[]') || [];
        if (k && ow.indexOf(k) < 0) k = '';
      } catch (e) {}
      return TH[k] || TH.kb_hanji;
    }
    var box = null,
      keysEl = {},
      rows = [
        ['ㅂ', 'ㅈ', 'ㄷ', 'ㄱ', 'ㅅ', 'ㅛ', 'ㅕ', 'ㅑ', 'ㅐ', 'ㅔ'],
        ['ㅁ', 'ㄴ', 'ㅇ', 'ㄹ', 'ㅎ', 'ㅗ', 'ㅓ', 'ㅏ', 'ㅣ'],
        ['⇧', 'ㅋ', 'ㅌ', 'ㅊ', 'ㅍ', 'ㅠ', 'ㅜ', 'ㅡ', '⌫'],
      ];
    function es() {
      var l = 'ko';
      try {
        l = W.localStorage.getItem('yoolmi-lang') || 'ko';
      } catch (e) {}
      return l === 'es';
    }
    var boxT = '';
    function build() {
      var t = theme();
      var tk = JSON.stringify(t);
      if (box && boxT === tk) return box;
      if (box) {
        try {
          box.remove();
        } catch (e) {}
        box = null;
        keysEl = {};
      }
      boxT = tk;
      box = D.createElement('div');
      box.id = 'hl-kb';
      box.setAttribute('data-nosfx', '');
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', es() ? 'Teclado coreano' : '한국어 자판');
      box.style.cssText =
        'position:fixed;left:0;right:0;bottom:0;z-index:2147482000;background:' +
        (t[9] ? t[9] + ',' : '') +
        t[0] +
        ';border-top:1.4px solid ' +
        t[1] +
        ";padding:7px 4px calc(9px + env(safe-area-inset-bottom));display:none;flex-direction:column;gap:7px;touch-action:manipulation;-webkit-user-select:none;user-select:none;font-family:'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;transform:translateY(100%);transition:transform .22s ease";
      function key(lbl, kind, fn, flex, col) {
        var b = D.createElement('button');
        b.type = 'button';
        b.textContent = lbl;
        var bg = kind === 'c' ? t[2] : kind === 'v' ? t[3] : kind === 'ok' ? t[5] : t[4];
        if (bg === 'RAIN') bg = RB[(col || 0) % 10];
        b.style.cssText =
          'flex:' +
          (flex || 1) +
          ';min-width:0;height:44px;border-radius:9px;border:1.3px solid ' +
          t[6] +
          ';background:' +
          bg +
          ';color:' +
          (kind === 'ok' ? t[8] : t[7]) +
          ';font:inherit;font-weight:700;font-size:' +
          (kind === 'f' || kind === 'ok' ? '13px' : '20px') +
          ';padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .06s';
        b.addEventListener('pointerdown', function (e) {
          e.preventDefault();
          b.style.transform = 'scale(.92)';
          try {
            if (W.__hlTap) W.__hlTap({ target: b });
          } catch (x) {}
          fn();
        });
        var up = function () {
          b.style.transform = '';
        };
        b.addEventListener('pointerup', up);
        b.addEventListener('pointerleave', up);
        b.addEventListener('mousedown', function (e) {
          e.preventDefault();
        });
        return b;
      }
      var row0 = D.createElement('div');
      row0.style.cssText = 'display:flex;gap:4px;align-items:center';
      var ico = function (b, svg) {
        b.textContent = '';
        b.innerHTML = svg;
        b.style.display = 'flex';
        b.style.alignItems = 'center';
        b.style.justifyContent = 'center';
        b.style.gap = '4px';
        b.style.height = '38px';
        return b;
      };
      var SV = function (d) {
        return (
          '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="' +
          t[7] +
          '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="' +
          d +
          '"></path></svg>'
        );
      };
      var kl = ico(key('', 'f', mvL, 1), SV('M15 5l-7 7 7 7'));
      kl.setAttribute('aria-label', es() ? 'Mover a la izquierda' : '왼쪽으로');
      row0.appendChild(kl);
      var kr = ico(key('', 'f', mvR, 1), SV('M9 5l7 7-7 7'));
      kr.setAttribute('aria-label', es() ? 'Mover a la derecha' : '오른쪽으로');
      row0.appendChild(kr);
      var sep = function () {
        var s = D.createElement('span');
        s.setAttribute('aria-hidden', 'true');
        s.style.cssText = 'flex:none;width:1.4px;height:24px;margin:0 2px;background:' + t[1];
        return s;
      };
      row0.appendChild(sep());
      ['.', ',', '?', '!', '~'].forEach(function (p, pi) {
        var b = key(
          p,
          'v',
          function () {
            ins(p);
          },
          1,
          pi + 3,
        );
        b.style.height = '38px';
        row0.appendChild(b);
      });
      row0.appendChild(sep());
      var ks = ico(
        key('', 'f', say, 1.9),
        '<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="' +
          t[7] +
          '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"></path><path d="M17 9a4 4 0 0 1 0 6"></path></svg><span style="font-size:13px">' +
          (es() ? 'Oír' : '듣기') +
          '</span>',
      );
      ks.setAttribute('aria-label', es() ? 'Escuchar lo escrito' : '쓴 글 듣기');
      row0.appendChild(ks);
      box.appendChild(row0);
      rows.forEach(function (r, ri) {
        var row = D.createElement('div');
        row.style.cssText = 'display:flex;gap:4px;justify-content:center;padding:0 ' + (ri === 1 ? '16px' : '0');
        r.forEach(function (j, ci) {
          var b;
          if (j === '⇧')
            b = key(
              '⇧',
              'f',
              function () {
                st.shift = !st.shift;
                paint();
              },
              1.35,
            );
          else if (j === '⌫') b = key('⌫', 'f', back, 1.35);
          else
            b = key(
              j,
              isV(j) ? 'v' : 'c',
              function () {
                jamo(st.shift && SH[j] ? SH[j] : j);
              },
              1,
              ci + (ri === 2 ? 0 : 0),
            );
          keysEl[j] = b;
          row.appendChild(b);
        });
        box.appendChild(row);
      });
      var row4 = D.createElement('div');
      row4.style.cssText = 'display:flex;gap:4px';
      var abc = key(
        'ABC',
        'f',
        function () {
          native();
        },
        1.4,
      );
      row4.appendChild(abc);
      row4.appendChild(key(es() ? 'espacio' : '띄어쓰기', 'f', space, 5));
      var ok = key(es() ? 'OK' : '확인', 'ok', enter, 1.6);
      keysEl.ok = ok;
      row4.appendChild(ok);
      box.appendChild(row4);
      D.body.appendChild(box);
      return box;
    }
    function paint() {
      if (!box) return;
      Object.keys(SH).forEach(function (j) {
        var b = keysEl[j];
        if (b) b.textContent = st.shift ? SH[j] : j;
      });
      var s = keysEl['⇧'];
      if (s) s.style.outline = st.shift ? '2px solid #8A766B' : 'none';
    }
    var lifted = null;
    function lift(on) {
      var el = st.el;
      if (!el) return;
      var tgt = el.closest('[data-hlkb-lift]') || null;
      if (lifted && (!on || lifted !== tgt)) {
        lifted.style.marginBottom = '';
        lifted = null;
      }
      if (on && tgt && box) {
        var zoom = parseFloat(getComputedStyle(D.documentElement).zoom || '1') || 1;
        var h = box.getBoundingClientRect().height;
        tgt.style.marginBottom = Math.max(0, h / zoom - 8) + 'px';
        lifted = tgt;
      } else if (on && box) {
        setTimeout(function () {
          try {
            var r = el.getBoundingClientRect(),
              b = box.getBoundingClientRect();
            if (r.bottom > b.top - 8) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
          } catch (e) {}
        }, 240);
      }
    }
    function show(el) {
      st.el = el;
      st.base = el.value;
      st.tail = '';
      st.last = el.value;
      st.comp = null;
      st.mode = 'ko';
      build();
      box.style.display = 'flex';
      requestAnimationFrame(function () {
        box.style.transform = 'none';
        setTimeout(function () {
          lift(true);
        }, 30);
      });
      chip(false);
    }
    function hide() {
      if (!box) return;
      commit();
      box.style.transform = 'translateY(100%)';
      lift(false);
      var b = box;
      setTimeout(function () {
        if (b.style.transform !== 'none') b.style.display = 'none';
      }, 230);
    }
    function native() {
      var el = st.el;
      if (!el) return;
      commit();
      st.mode = 'native';
      hide();
      el.setAttribute('inputmode', 'text');
      try {
        el.blur();
        setTimeout(function () {
          el.focus();
          chip(true);
        }, 60);
      } catch (e) {}
    }
    /* small 한글 chip to switch back (and for name fields) */
    var cp = null;
    function chip(on) {
      var slot = D.getElementById('ct-kbchip');
      if (slot && !slot.__hl) {
        slot.__hl = 1;
        slot.addEventListener('pointerdown', function (e) {
          e.preventDefault();
          var t = D.getElementById('ct-in');
          if (!t) return;
          st.el = t;
          t.setAttribute('inputmode', 'none');
          try {
            t.blur();
          } catch (x) {}
          setTimeout(function () {
            try {
              t.focus({ preventScroll: true });
            } catch (x) {
              t.focus();
            }
            show(t);
          }, 40);
        });
        slot.addEventListener('mousedown', function (e) {
          e.preventDefault();
        });
      }
      if (slot) slot.style.display = 'none';
      if (!on) {
        if (cp) cp.style.display = 'none';
        return;
      }
      var el = st.el;
      if (!el) return;
      if (slot && el.id === 'ct-in') {
        if (cp) cp.style.display = 'none';
        slot.style.display = 'flex';
        return;
      }
      if (!cp) {
        cp = D.createElement('button');
        cp.type = 'button';
        cp.textContent = '한글';
        cp.setAttribute('aria-label', es() ? 'Teclado coreano' : '한국어 자판');
        cp.style.cssText =
          "position:fixed;z-index:2147482001;height:30px;padding:0 11px;border-radius:999px;border:1.5px solid #8A766B;background:#FFE6D6;color:#3F3129;font:700 13px 'Yoolmi Hand','Noto Sans KR',sans-serif;cursor:pointer;display:none";
        cp.addEventListener('pointerdown', function (e) {
          e.preventDefault();
          var t = st.el;
          if (!t) return;
          t.setAttribute('inputmode', 'none');
          try {
            t.blur();
          } catch (x) {}
          setTimeout(function () {
            try {
              t.focus({ preventScroll: true });
            } catch (x) {
              t.focus();
            }
            show(t);
          }, 40);
        });
        cp.addEventListener('mousedown', function (e) {
          e.preventDefault();
        });
        D.body.appendChild(cp);
      }
      var r = el.getBoundingClientRect();
      cp.style.display = 'block';
      cp.style.top = r.top + (r.height - 30 * 1) / 2 + 'px';
      cp.style.left = r.right - 64 + 'px';
    }
    D.addEventListener(
      'pointerdown',
      function (e) {
        var el = e.target && e.target.closest ? e.target.closest('input[data-hlkb]') : null;
        if (el && el.getAttribute('data-hlkb') === 'ko' && st.mode !== 'native') el.setAttribute('inputmode', 'none');
      },
      true,
    );
    D.addEventListener('focusin', function (e) {
      var el = e.target;
      if (!el || !el.matches || !el.matches('input[data-hlkb]')) return;
      var kind = el.getAttribute('data-hlkb');
      if (kind === 'ko' && el.getAttribute('inputmode') === 'none') {
        show(el);
      } else {
        st.el = el;
        st.base = el.value;
        st.tail = '';
        st.last = el.value;
        st.comp = null;
        st.mode = 'native';
        setTimeout(function () {
          chip(true);
        }, 120);
      }
    });
    D.addEventListener('focusout', function (e) {
      var el = e.target;
      if (!el || !el.matches || !el.matches('input[data-hlkb]')) return;
      setTimeout(function () {
        var a = D.activeElement;
        if (a === el) return;
        if (box && box.contains(a)) return;
        hide();
        chip(false);
        if (el.getAttribute('data-hlkb') === 'ko') {
          el.setAttribute('inputmode', 'none');
          st.mode = 'ko';
        }
      }, 120);
    });
    D.addEventListener(
      'pointerdown',
      function (e) {
        if (!box || box.style.display === 'none') return;
        var t = e.target;
        if (box.contains(t) || (cp && cp.contains(t)) || (st.el && t === st.el)) return;
        var off = function () {
          var a = D.activeElement;
          if (a && a.blur) a.blur();
          hide();
        };
        // 버튼을 누를 때는 손을 뗀 뒤에 닫음: 누르자마자 닫으면 '보내기'가 아래로 내려가 두 번 눌러야 했음 (2026-12-27)
        if (t.closest && t.closest('button,a,[role="button"]')) {
          var done = false;
          var end = function (ev) {
            if (done) return;
            if (ev && ev.type === 'pointerup') {
              setTimeout(end, 400);
              return;
            }
            done = true;
            ['click', 'pointerup', 'pointercancel'].forEach(function (k) {
              D.removeEventListener(k, end, true);
            });
            off();
          };
          ['click', 'pointerup', 'pointercancel'].forEach(function (k) {
            D.addEventListener(k, end, true);
          });
          return;
        }
        off();
      },
      true,
    );
    W.__hlKB = { show: show, hide: hide };
  })();
};
