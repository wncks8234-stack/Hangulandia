function hlRR(s, LEX, NOUN) { /* 2026-12-22 국립국어원 로마자 표기법(발음 규칙 포함) */
  const ON = ['g','kk','n','d','tt','r','m','b','pp','s','ss','','j','jj','ch','k','t','p','h'];
  const VO = ['a','ae','ya','yae','eo','e','yeo','ye','o','wa','wae','oe','yo','u','wo','we','wi','yu','eu','ui','i'];
  const REP = ['','k','k','k','n','n','n','t','l','k','m','l','l','l','p','l','m','p','p','t','t','ng','t','t','k','t','p','t'];
  const LIA = {1:['','g'],2:['','kk'],3:['k','s'],4:['','n'],5:['n','j'],6:['','n'],7:['','d'],8:['','r'],9:['l','g'],10:['l','m'],11:['l','b'],12:['l','s'],13:['l','t'],14:['l','p'],15:['','r'],16:['','m'],17:['','b'],18:['p','s'],19:['','s'],20:['','ss'],22:['','j'],23:['','ch'],24:['','k'],25:['','t'],26:['','p'],27:['','']};
  const ASP = { g: 'k', d: 't', b: 'p', j: 'ch' };
  const JM = {'ㄱ':'g','ㄲ':'kk','ㄴ':'n','ㄷ':'d','ㄸ':'tt','ㄹ':'r','ㅁ':'m','ㅂ':'b','ㅃ':'pp','ㅅ':'s','ㅆ':'ss','ㅇ':'ng','ㅈ':'j','ㅉ':'jj','ㅊ':'ch','ㅋ':'k','ㅌ':'t','ㅍ':'p','ㅎ':'h','ㅏ':'a','ㅐ':'ae','ㅑ':'ya','ㅒ':'yae','ㅓ':'eo','ㅔ':'e','ㅕ':'yeo','ㅖ':'ye','ㅗ':'o','ㅘ':'wa','ㅙ':'wae','ㅚ':'oe','ㅛ':'yo','ㅜ':'u','ㅝ':'wo','ㅞ':'we','ㅟ':'wi','ㅠ':'yu','ㅡ':'eu','ㅢ':'ui','ㅣ':'i'};
  const ADV = { '특히': 1, '급히': 1, '똑똑히': 1, '깨끗이': 1 };
  const PE = ['해요','했어요','합니다','해서','하고','하게','한','할','해','했다','히'];
  const dec = (ch) => { const c = ch.charCodeAt(0) - 0xAC00; return (c >= 0 && c <= 11171) ? [Math.floor(c / 588), Math.floor((c % 588) / 28), c % 28] : null; };
  const word = (w) => {
    if (LEX && LEX[w]) return LEX[w];
    const pred = /다$/.test(w) || !!ADV[w] || PE.some((e) => w.length > e.length && w.endsWith(e));
    const S = Array.from(w).map(dec); const n = S.length;
    let lastH = -1; for (let k = 0; k < n; k++) if (S[k][0] === 18) lastH = k;
    const on = S.map((x) => ON[x[0]]), vo = S.map((x) => VO[x[1]]), fin = S.map((x) => REP[x[2]]);
    for (let i = 0; i < n - 1; i++) {
      const c = S[i][2]; if (!c) continue; const O = on[i + 1];
      if (O === '') { if (c === 21) continue; let [st, mv] = LIA[c]; if ((c === 7 || c === 25 || c === 13) && S[i + 1][1] === 20) mv = c === 7 ? 'j' : 'ch'; fin[i] = st; on[i + 1] = mv; continue; }
      if (O === 'h') { { /* 히 · 혀 앞에서는 합쳐짐: 잡혀 japyeo, 닫혀 dachyeo (국어의 로마자 표기법) */ const hv = S[i + 1][1], hc = S[i + 1][2]; if ((hv === 20 && [0, 4, 8, 16, 17, 20].indexOf(hc) >= 0) || (hv === 6 && (hc === 0 || hc === 20))) { const hm = { 1: ['', 'k'], 5: ['n', 'ch'], 7: ['', 'ch'], 9: ['l', 'k'], 11: ['l', 'p'], 17: ['', 'p'], 22: ['', 'ch'] }[c]; if (hm) { fin[i] = hm[0]; on[i + 1] = hm[1]; continue; } } }
        const keepH = !(pred && i + 1 === lastH) || (NOUN && NOUN[Array.from(w).slice(0, i + 1).join('')]);
        if (c === 1 || c === 2 || c === 9) { fin[i] = 'k'; on[i + 1] = keepH ? 'h' : ''; continue; }
        if (c === 7) { fin[i] = 't'; on[i + 1] = keepH ? 'h' : ''; continue; }
        if (c === 17 || c === 11) { fin[i] = 'p'; on[i + 1] = keepH ? 'h' : ''; continue; }
        if (c === 22 || c === 23) { fin[i] = ''; on[i + 1] = 'ch'; continue; }
        if (c === 19 || c === 25) { fin[i] = ''; on[i + 1] = 't'; continue; }
        if (c === 27) { fin[i] = ''; continue; }
        if (c === 6 || c === 15) { on[i + 1] = ''; continue; }
        continue;
      }
      if ((c === 27 || c === 6 || c === 15) && ASP[O]) { fin[i] = c === 27 ? '' : (c === 6 ? 'n' : 'l'); on[i + 1] = ASP[O]; continue; }
      if (c === 27 && O === 'n') { fin[i] = 'n'; continue; }
      if (c === 27 && O === 's') { fin[i] = ''; continue; }
      const F = fin[i];
      if (O === 'r') { if (F === 'l') on[i + 1] = 'l'; else if (F === 'n') { fin[i] = 'l'; on[i + 1] = 'l'; } else if (F === 'm' || F === 'ng') on[i + 1] = 'n'; else if (F === 'k') { fin[i] = 'ng'; on[i + 1] = 'n'; } else if (F === 'p') { fin[i] = 'm'; on[i + 1] = 'n'; } else if (F === 't') { fin[i] = 'n'; on[i + 1] = 'n'; } continue; }
      if (O === 'n' || O === 'm') { if (F === 'k') fin[i] = 'ng'; else if (F === 't') fin[i] = 'n'; else if (F === 'p') fin[i] = 'm'; else if (F === 'l' && O === 'n') on[i + 1] = 'l'; continue; }
    }
    for (let i = 0; i < n - 1; i++) if (fin[i] && on[i + 1].length === 2 && on[i + 1][0] === on[i + 1][1] && on[i + 1][0] === fin[i]) fin[i] = '';
    let o = ''; for (let i = 0; i < n; i++) o += on[i] + vo[i] + fin[i]; return o;
  };
  let out = '', buf = '';
  for (const ch of String(s == null ? '' : s)) { if (dec(ch)) { buf += ch; continue; } if (buf) { out += word(buf); buf = ''; } out += JM[ch] || ch; }
  if (buf) out += word(buf);
  return out;
}
if (typeof module !== 'undefined') module.exports = hlRR;
