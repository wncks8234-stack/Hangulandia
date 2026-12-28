/* 여러 화면이 함께 쓰는 기능.
   화면 코드는 "class Component extends HLScreen(DCLogic)"으로 이 기능을 물려받고, 다르게 써야 하는 화면만 같은 이름으로 덮어쓴다.
   쓰는 곳: Main · Mapa · Quiz · Carta · Nivel. 카페(Cafe)는 발음(hlRoman)만 쓴다. */
(function () {
  'use strict';

  /* 앱 껍데기(index.html) 창. 성장 일기처럼 화면 안에 뜬 화면에서도 찾는다. 없으면 null */
  function shell() {
    let w = window;
    try {
      while (w.parent && w.parent !== w) {
        w = w.parent;
        if (w.__hlBgm) return w;
      }
    } catch (e) {}
    return null;
  }

  /* 국립국어원 로마자 표기. LEX = 단어장에 적힌 표기, NOUN = 이름씨 표시 */
  function hlRoman(s, LEX, NOUN) {
    /* 2026-12-22 국립국어원 로마자 표기법(발음 규칙 포함) */ const ON = [
      'g',
      'kk',
      'n',
      'd',
      'tt',
      'r',
      'm',
      'b',
      'pp',
      's',
      'ss',
      '',
      'j',
      'jj',
      'ch',
      'k',
      't',
      'p',
      'h',
    ];
    const VO = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
    const REP = [
      '',
      'k',
      'k',
      'k',
      'n',
      'n',
      'n',
      't',
      'l',
      'k',
      'm',
      'l',
      'l',
      'l',
      'p',
      'l',
      'm',
      'p',
      'p',
      't',
      't',
      'ng',
      't',
      't',
      'k',
      't',
      'p',
      't',
    ];
    const LIA = {
      1: ['', 'g'],
      2: ['', 'kk'],
      3: ['k', 's'],
      4: ['', 'n'],
      5: ['n', 'j'],
      6: ['', 'n'],
      7: ['', 'd'],
      8: ['', 'r'],
      9: ['l', 'g'],
      10: ['l', 'm'],
      11: ['l', 'b'],
      12: ['l', 's'],
      13: ['l', 't'],
      14: ['l', 'p'],
      15: ['', 'r'],
      16: ['', 'm'],
      17: ['', 'b'],
      18: ['p', 's'],
      19: ['', 's'],
      20: ['', 'ss'],
      22: ['', 'j'],
      23: ['', 'ch'],
      24: ['', 'k'],
      25: ['', 't'],
      26: ['', 'p'],
      27: ['', ''],
    };
    const ASP = { g: 'k', d: 't', b: 'p', j: 'ch' };
    const JM = {
      ㄱ: 'g',
      ㄲ: 'kk',
      ㄴ: 'n',
      ㄷ: 'd',
      ㄸ: 'tt',
      ㄹ: 'r',
      ㅁ: 'm',
      ㅂ: 'b',
      ㅃ: 'pp',
      ㅅ: 's',
      ㅆ: 'ss',
      ㅇ: 'ng',
      ㅈ: 'j',
      ㅉ: 'jj',
      ㅊ: 'ch',
      ㅋ: 'k',
      ㅌ: 't',
      ㅍ: 'p',
      ㅎ: 'h',
      ㅏ: 'a',
      ㅐ: 'ae',
      ㅑ: 'ya',
      ㅒ: 'yae',
      ㅓ: 'eo',
      ㅔ: 'e',
      ㅕ: 'yeo',
      ㅖ: 'ye',
      ㅗ: 'o',
      ㅘ: 'wa',
      ㅙ: 'wae',
      ㅚ: 'oe',
      ㅛ: 'yo',
      ㅜ: 'u',
      ㅝ: 'wo',
      ㅞ: 'we',
      ㅟ: 'wi',
      ㅠ: 'yu',
      ㅡ: 'eu',
      ㅢ: 'ui',
      ㅣ: 'i',
    };
    const ADV = { 특히: 1, 급히: 1, 똑똑히: 1, 깨끗이: 1 };
    const PE = ['해요', '했어요', '합니다', '해서', '하고', '하게', '한', '할', '해', '했다', '히'];
    const dec = (ch) => {
      const c = ch.charCodeAt(0) - 0xac00;
      return c >= 0 && c <= 11171 ? [Math.floor(c / 588), Math.floor((c % 588) / 28), c % 28] : null;
    };
    const word = (w) => {
      if (LEX && LEX[w]) return LEX[w];
      const pred = /다$/.test(w) || !!ADV[w] || PE.some((e) => w.length > e.length && w.endsWith(e));
      const S = Array.from(w).map(dec);
      const n = S.length;
      let lastH = -1;
      for (let k = 0; k < n; k++) if (S[k][0] === 18) lastH = k;
      const on = S.map((x) => ON[x[0]]),
        vo = S.map((x) => VO[x[1]]),
        fin = S.map((x) => REP[x[2]]);
      for (let i = 0; i < n - 1; i++) {
        const c = S[i][2];
        if (!c) continue;
        const O = on[i + 1];
        if (O === '') {
          if (c === 21) continue;
          let [st, mv] = LIA[c];
          if ((c === 7 || c === 25 || c === 13) && S[i + 1][1] === 20) mv = c === 7 ? 'j' : 'ch';
          fin[i] = st;
          on[i + 1] = mv;
          continue;
        }
        if (O === 'h') {
          {
            /* 히 · 혀 앞에서는 합쳐짐: 잡혀 japyeo, 닫혀 dachyeo (국어의 로마자 표기법) */ const hv = S[i + 1][1],
              hc = S[i + 1][2];
            if ((hv === 20 && [0, 4, 8, 16, 17, 20].indexOf(hc) >= 0) || (hv === 6 && (hc === 0 || hc === 20))) {
              const hm = { 1: ['', 'k'], 5: ['n', 'ch'], 7: ['', 'ch'], 9: ['l', 'k'], 11: ['l', 'p'], 17: ['', 'p'], 22: ['', 'ch'] }[c];
              if (hm) {
                fin[i] = hm[0];
                on[i + 1] = hm[1];
                continue;
              }
            }
          }
          const keepH =
            !(pred && i + 1 === lastH) ||
            (NOUN &&
              NOUN[
                Array.from(w)
                  .slice(0, i + 1)
                  .join('')
              ]);
          if (c === 1 || c === 2 || c === 9) {
            fin[i] = 'k';
            on[i + 1] = keepH ? 'h' : '';
            continue;
          }
          if (c === 7) {
            fin[i] = 't';
            on[i + 1] = keepH ? 'h' : '';
            continue;
          }
          if (c === 17 || c === 11) {
            fin[i] = 'p';
            on[i + 1] = keepH ? 'h' : '';
            continue;
          }
          if (c === 22 || c === 23) {
            fin[i] = '';
            on[i + 1] = 'ch';
            continue;
          }
          if (c === 19 || c === 25) {
            fin[i] = '';
            on[i + 1] = 't';
            continue;
          }
          if (c === 27) {
            fin[i] = '';
            continue;
          }
          if (c === 6 || c === 15) {
            on[i + 1] = '';
            continue;
          }
          continue;
        }
        if ((c === 27 || c === 6 || c === 15) && ASP[O]) {
          fin[i] = c === 27 ? '' : c === 6 ? 'n' : 'l';
          on[i + 1] = ASP[O];
          continue;
        }
        if (c === 27 && O === 'n') {
          fin[i] = 'n';
          continue;
        }
        if (c === 27 && O === 's') {
          fin[i] = '';
          continue;
        }
        const F = fin[i];
        if (O === 'r') {
          if (F === 'l') on[i + 1] = 'l';
          else if (F === 'n') {
            fin[i] = 'l';
            on[i + 1] = 'l';
          } else if (F === 'm' || F === 'ng') on[i + 1] = 'n';
          else if (F === 'k') {
            fin[i] = 'ng';
            on[i + 1] = 'n';
          } else if (F === 'p') {
            fin[i] = 'm';
            on[i + 1] = 'n';
          } else if (F === 't') {
            fin[i] = 'n';
            on[i + 1] = 'n';
          }
          continue;
        }
        if (O === 'n' || O === 'm') {
          if (F === 'k') fin[i] = 'ng';
          else if (F === 't') fin[i] = 'n';
          else if (F === 'p') fin[i] = 'm';
          else if (F === 'l' && O === 'n') on[i + 1] = 'l';
          continue;
        }
      }
      for (let i = 0; i < n - 1; i++)
        if (fin[i] && on[i + 1].length === 2 && on[i + 1][0] === on[i + 1][1] && on[i + 1][0] === fin[i]) fin[i] = '';
      let o = '';
      for (let i = 0; i < n; i++) o += on[i] + vo[i] + fin[i];
      return o;
    };
    let out = '',
      buf = '';
    for (const ch of String(s == null ? '' : s)) {
      if (dec(ch)) {
        buf += ch;
        continue;
      }
      if (buf) {
        out += word(buf);
        buf = '';
      }
      out += JM[ch] || ch;
    }
    if (buf) out += word(buf);
    return out;
  }
  window.hlRR = hlRoman;

  window.HLScreen = (Base) =>
    class extends Base {
      /* ---- 언어 · 나라 · 레벨 ---- */
      getLang() {
        const s = this.state || {};
        if (s.lang) return s.lang;
        try {
          const v = window.localStorage.getItem('yoolmi-lang');
          if (v === 'ko' || v === 'es') return v;
        } catch (e) {}
        return this.props.lang ?? 'es';
      }
      setLang(l) {
        try {
          window.localStorage.setItem('yoolmi-lang', l);
        } catch (e) {}
        this.setState({ lang: l });
      }
      countryInfo() {
        return {
          AR: ['Argentina', '아르헨티나', 'America/Argentina/Buenos_Aires'],
          BO: ['Bolivia', '볼리비아', 'America/La_Paz'],
          CL: ['Chile', '칠레', 'America/Santiago'],
          CO: ['Colombia', '콜롬비아', 'America/Bogota'],
          CR: ['Costa Rica', '코스타리카', 'America/Costa_Rica'],
          CU: ['Cuba', '쿠바', 'America/Havana'],
          EC: ['Ecuador', '에콰도르', 'America/Guayaquil'],
          SV: ['El Salvador', '엘살바도르', 'America/El_Salvador'],
          ES: ['España', '스페인', 'Europe/Madrid'],
          US: ['Estados Unidos', '미국', 'America/New_York'],
          GT: ['Guatemala', '과테말라', 'America/Guatemala'],
          HN: ['Honduras', '온두라스', 'America/Tegucigalpa'],
          MX: ['México', '멕시코', 'America/Mexico_City'],
          NI: ['Nicaragua', '니카라과', 'America/Managua'],
          PA: ['Panamá', '파나마', 'America/Panama'],
          PY: ['Paraguay', '파라과이', 'America/Asuncion'],
          PE: ['Perú', '페루', 'America/Lima'],
          PR: ['Puerto Rico', '푸에르토리코', 'America/Puerto_Rico'],
          DO: ['República Dominicana', '도미니카 공화국', 'America/Santo_Domingo'],
          UY: ['Uruguay', '우루과이', 'America/Montevideo'],
          VE: ['Venezuela', '베네수엘라', 'America/Caracas'],
          KR: ['Corea del Sur', '대한민국', 'Asia/Seoul'],
          OT: ['Otro país', '기타', ''],
        };
      }
      myCls() {
        let lv = null;
        try {
          lv = JSON.parse(window.localStorage.getItem('yoolmi-level') || 'null');
        } catch (e) {}
        const n = lv && lv.level >= 0 && lv.level <= 2 ? lv.level : Number(this.props.level ?? '1') - 1;
        return ['LH', 'SS', 'GE'][n] || 'LH';
      }

      /* ---- 저장 값 정리 · 화면 꾸밈 ---- */
      resetOnce() {
        const W = window;
        if (W.__ymReset) return;
        W.__ymReset = true;
        try {
          const ls = W.localStorage;
          if (!((Number(ls.getItem('yoolmi-data-v')) || 0) >= 6)) {
            const ks = [];
            for (let i = 0; i < ls.length; i++) {
              const k = ls.key(i);
              if (k && k.indexOf('yoolmi-') === 0) ks.push(k);
            }
            ks.forEach((k) => ls.removeItem(k));
            ls.setItem('yoolmi-data-v', '6');
          }
          /* QA 2026-12-22: paid comes from the server now, so the old one-time beta resets no longer touch it */ ls.setItem(
            'yoolmi-beta1',
            '1',
          );
          ls.setItem('yoolmi-free1', '1');
        } catch (e) {}
      }
      fontApply() {
        try {
          const ls = window.localStorage;
          const e = JSON.parse(ls.getItem('yoolmi-equip') || '{}') || {};
          if (e.font) {
            delete e.font;
            ls.setItem('yoolmi-equip', JSON.stringify(e));
          }
          const o = JSON.parse(ls.getItem('yoolmi-owned') || '[]') || [];
          const o2 = o.filter((x) => String(x).indexOf('font_') !== 0);
          if (o2.length !== o.length) ls.setItem('yoolmi-owned', JSON.stringify(o2));
        } catch (x) {}
        try {
          const el = document.getElementById('ym-font');
          if (el) el.remove();
        } catch (x) {}
      }
      thApply() {
        let id = '';
        const T = {
          home_mint: {
            bg: 'url(/_blob/a95a8ce27fe524ccfa2245d1d6de63e7) center/cover no-repeat,#CDE8E0',
            nav: '#F3FAF6',
            act: '#CDEBDD',
            home: '#9BD3A8',
            circ: '#E3F4EC',
          },
        };
        const t = T[id] || T.home_mint;
        try {
          const r = document.documentElement.style;
          r.setProperty('--th-bg', t.bg);
          r.setProperty('--th-nav', t.nav);
          r.setProperty('--th-act', t.act);
          r.setProperty('--th-home', t.home);
          r.setProperty('--th-circ', t.circ);
        } catch (x) {}
        return t;
      }

      /* ---- 첫걸음 안내(tour.js) ---- */
      tourRun(ST, opt) {
        window.HLTour.run(ST, opt || {}, this);
      }
      tourStage() {
        try {
          return window.localStorage.getItem('yoolmi-tour') || '';
        } catch (e) {
          return 'done';
        }
      }
      tourDone(k) {
        try {
          return window.localStorage.getItem('yoolmi-tour-' + k) === 'done';
        } catch (e) {
          return true;
        }
      }
      tourMark(k) {
        try {
          window.localStorage.setItem('yoolmi-tour-' + k, 'done');
        } catch (e) {}
      }
      tourBusy() {
        try {
          const D = document,
            W = window;
          const iw = W.innerWidth || 0,
            ih = W.innerHeight || 0;
          const els = D.body ? D.body.querySelectorAll('div,section,aside') : [];
          for (let i = 0; i < els.length; i++) {
            const e = els[i];
            if (e.id === 'hl-tour' || e.closest('#hl-tour')) continue;
            const cs = W.getComputedStyle(e);
            if (cs.position !== 'absolute' && cs.position !== 'fixed') continue;
            const z = parseInt(cs.zIndex, 10);
            if (!(z >= 60)) continue;
            if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) continue;
            const r = e.getBoundingClientRect();
            if (r.width >= iw * 0.8 && r.height >= ih * 0.6) return true;
          }
          const dl = D.querySelectorAll('[role="dialog"]');
          for (let j = 0; j < dl.length; j++) {
            if (dl[j].id !== 'hl-tour' && dl[j].getBoundingClientRect().height > 0) return true;
          }
          try {
            const pd = W.parent && W.parent !== W ? W.parent.document : null;
            if (pd) {
              const it = pd.querySelector('[role="dialog"]');
              if (it && it.getBoundingClientRect().height > 0) return true;
            }
          } catch (e) {}
        } catch (e) {}
        return false;
      }

      /* ---- 한국어 소리 · 발음 ---- */
      auSay(t) {
        return window.hlVo.say(t);
      }
      hlRR(s, LEX, NOUN) {
        return hlRoman(s, LEX, NOUN);
      }

      /* ---- 스토어판 확인 ---- */
      hlStore() {
        try {
          return !!((window.parent && window.parent.HL && window.parent.HL.store) || window.localStorage.getItem('yoolmi-store'));
        } catch (e) {
          return false;
        }
      }
      /* ---- 배경음악 · 효과음 · 이야기 영상: 모두 앱 껍데기(shell.js)가 틀고, 화면은 부탁만 한다 ---- */
      bgmIsOn() {
        try {
          return window.localStorage.getItem('yoolmi-bgm') !== '0';
        } catch (e) {
          return true;
        }
      }
      bgmStart() {
        const s = shell();
        if (s) s.__hlBgm.start();
      }
      bgmStop() {
        const s = shell();
        if (s) s.__hlBgm.stop();
      }
      bgmInit() {
        this._bgmGesture = () => {
          const s = shell();
          if (s) s.__hlBgm.gesture();
        };
        document.addEventListener('pointerdown', this._bgmGesture);
        if (this.bgmIsOn()) this.bgmStart();
      }
      bgmDestroy() {
        document.removeEventListener('pointerdown', this._bgmGesture);
      }
      /* 한글 자판(keyboard.js)을 켬. 자판이 없는 화면에서는 아무 일도 안 함 */
      hlKbInstall() {
        if (window.hlKeyboard) window.hlKeyboard();
      }
      introGo(lang, opt) {
        const s = shell();
        if (s && s.__hlIntro) s.__hlIntro.play(lang, opt);
      }
      /* 껍데기 바로 안의 화면은 껍데기가 누르는 소리를 낸다. 한 겹 더 안쪽(성장 일기)만 여기서 부탁 */
      hlLocalFx() {
        if (this._fx !== undefined) return this._fx;
        const s = shell();
        if (!s || s === window.parent) return (this._fx = null);
        this._fx = (k) => s.__hlSfx && s.__hlSfx(k);
        document.addEventListener(
          'pointerdown',
          (ev) => {
            const el =
              ev.target &&
              ev.target.closest &&
              ev.target.closest('button,a[href],[role=button],[role=tab],[role=radio],[role=switch],summary');
            if (el && !el.disabled && el.getAttribute('aria-disabled') !== 'true' && !el.closest('[data-nosfx]')) this._fx('tap');
          },
          true,
        );
        return this._fx;
      }
    };
})();
