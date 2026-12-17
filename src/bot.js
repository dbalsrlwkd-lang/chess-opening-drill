/* ---------- 봇: 레이팅별 수 고르기 ----------
   앱과 보정 도구(tools/botcal.js)가 함께 써요. 의존: Chess(규칙 엔진), LINES(오프닝 데이터), go(엔진 검색 함수).
   go(uci수 배열, { depth | nodes, multipv, elo }) → Promise<{ best, multi: [{ move, cp, mate }] }>  (점수는 둘 차례 기준)

   세기 (모든 단계가 같은 방식이라 단계 사이 간격이 고르게 유지돼요)
   - 깊이 6으로 후보 8개를 본 뒤, 최선보다 나쁜 정도(센티폰)에 따라 확률을 줘요. 온도 T가 클수록 실수가 잦아요.
     그리고 가끔(u) 아무 수나 둬요. 깊이가 고정이라 폰과 PC의 세기가 같아요.
   - T와 u는 tools/botcal.js 로 봇끼리 수천 판을 둬서 맞췄어요(WEAK 표). 기준점은 Stockfish 레이팅 제한 1320과 1500.
     Stockfish 제한 기능은 1500까지는 이름과 맞았지만 그 위로는 이름보다 훨씬 약해서(2100이 실측 약 1750) 쓰지 않아요.
   - 최강: 제한 없는 엔진(30만 노드). 레이팅 숫자는 붙이지 않아요.

   오프닝
   - 자유 대국: 앱에 든 49개 오프닝(수순 이탈 수 포함)을 한 나무로 묶어, 그 자리에서 나온 수들 중 하나를 고르게 해요.
     레이팅이 낮을수록 책에서 일찍 벗어나고, 함정 수와 '책에 없는 수'를 더 자주 둬요.
   - 성향 봇: 정해진 오프닝 묶음만 쓰고, 책이 끝난 뒤에도 비슷한 값의 후보 중 성향에 맞는 수를 골라요. */
var BOT = (function () {
  var RATINGS = [400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000, 2200];
  var MAX = 0; // '최강'
  // 레이팅별 약화 정도: 봇끼리 둔 약 4,400판으로 맞춘 곡선에서 구했어요(tools/botcurve.js, CLAUDE.md 「봇 세기 보정」)
  var WEAK = { 400: { T: 563, u: .2917 }, 600: { T: 427, u: .2034 }, 800: { T: 320, u: .1386 }, 1000: { T: 236, u: .092 }, 1200: { T: 172, u: .0593 },
    1400: { T: 124, u: .0368 }, 1600: { T: 88, u: .0217 }, 1800: { T: 62, u: .0119 }, 2000: { T: 44, u: .0058 }, 2200: { T: 31, u: .0022 } };
  var VAL = { p: 100, n: 300, b: 310, r: 500, q: 900, k: 0 };
  var FL = 'abcdefgh';
  var strip_ = function (s) { return s.replace(/[+#!?]/g, ''); };

  function sfLevel(elo) { var e = (elo - 1320) / (3190 - 1320); return Math.max(0, Math.min(19, ((37.2473 * e - 40.8525) * e + 22.2943) * e - 0.311438)); }
  function sc(x) { return x.mate != null ? (x.mate > 0 ? 1 : -1) * (10000 - Math.abs(x.mate)) : (x.cp || 0); }
  // 단계 사이의 레이팅(실력 맞춤 봇)은 이웃한 두 단계를 이어 써요: T는 로그 값으로, u는 그대로 나눠요.
  // 400보다 낮으면 400–600 사이의 기울기를 그대로 이어서 더 약하게(가장 낮은 200까지), 2200보다 높으면 2200으로 둬요.
  function weakAt(r) {
    if (WEAK[r]) return WEAK[r];
    var x = Math.max(200, Math.min(RATINGS[RATINGS.length - 1], r)), lo = RATINGS[0], hi = RATINGS[1];
    for (var i = 0; i < RATINGS.length - 1; i++) if (x >= RATINGS[i] && x <= RATINGS[i + 1]) { lo = RATINGS[i]; hi = RATINGS[i + 1]; break; }
    var t = (x - lo) / (hi - lo), a = WEAK[lo], b = WEAK[hi];
    return { T: Math.exp(Math.log(a.T) + (Math.log(b.T) - Math.log(a.T)) * t), u: Math.min(.6, a.u + (b.u - a.u) * t) };
  }
  function label(r) { return r === MAX ? '최강' : String(r); }

  /* ---- 성향 ----
     lines: 이 봇이 쓰는 오프닝. 'id' 는 그 오프닝의 원래 색(L.side)으로, 'id:w'·'id:b' 는 적은 색으로 둬요
     (함정 수순은 함정을 놓는 쪽이 원래 색과 다를 때가 있어요. 예: 스콜라 메이트는 흑이 막는 수순이지만 꾀돌이는 백으로 걸어요). */
  var PERSONAS = {
    atk: { n: '돌격대장', d: '갬빗과 킹 공격을 좋아해요. 기물을 던져서라도 판을 흔들어요.',
      lines: ['kg-w', 'danish-w', 'evans-w', 'vienna-w', 'scotch-w', 'italian-w-main', 'bird-w', 'sicilian-b', 'najdorf-b', 'kid-b', 'dutch-b', 'benko-b', 'benoni-b', 'grunfeld-b', 'alekhine-b', 'english-b', 'sveshnikov-b', 'acceldragon-b', 'tromp-w'],
      style: { check: 1.1, capture: .5, nearK: .9, storm: .7, retreat: -.7, trade: -.4 }, win: 40 },
    solid: { n: '철벽', d: '단단한 오프닝을 고르고, 서두르지 않아요. 교환과 킹 안전을 먼저 챙겨요.',
      lines: ['london-w', 'colle-w', 'qg-w', 'catalan-w', 'italian-w', 'italian-w-2n', 'ruy-w', 'reti-w', 'english-w', 'kia-w', 'caro-b', 'french-b', 'slav-b', 'qgd-b', 'petrov-b', 'philidor-b', 'nimzo-b', 'qid-b', 'ruy-b', 'italian-b', 'schev-b', 'taimanov-b', 'french-exch-b', 'french-tarr-b', 'caro-adv-b', 'london-b', 'catalan-b'],
      style: { castle: 1.6, trade: .8, develop: .6, kingPawn: -1, earlyQ: -1.2, retreat: .2 }, win: 35 },
    trick: { n: '꾀돌이', d: '함정 수순을 즐겨 두고, 기물을 노리는 수를 자주 둬요.',
      lines: ['trap-scholar:w', 'trap-legal:w', 'trap-friedliver:w', 'trap-shilling:b', 'trap-elephant:b', 'trap-englund:b', 'italian-w', 'evans-w', 'danish-w', 'italian-b', 'qgd-b'],
      style: { threat: 1.2, check: .6, capture: .3 }, win: 45, trapW: 4, devW: 1.5 }
  };

  /* ---- 오프닝 책: 지금까지의 수(기호 정리) → 다음 수 후보 ---- */
  var BOOK = null;
  function buildBook() {
    BOOK = {};
    var add = function (sans, id, kind) {
      var h = [];
      for (var i = 0; i < sans.length; i++) {
        var k = h.join(' '), s = strip_(sans[i]), node = BOOK[k] || (BOOK[k] = {});
        var e = node[s] || (node[s] = { san: sans[i], main: {}, dev: {} });
        e[kind][id] = 1; h.push(s);
      }
    };
    LINES.forEach(function (L) {
      var base = (L.base || L.moves).map(function (m) { return m.san; });
      add(base, L.id, 'main');
      (L.dev || []).forEach(function (D) { add(base.slice(0, D.at).concat([D.san]), L.id, 'dev'); });
    });
  }
  var isTrap = function (id) { var L = LINES.find(function (x) { return x.id === id; }); return !!L && L.group === 'trap'; };
  function bookMaxPly(r) { return r === MAX ? 24 : r <= 600 ? 6 : r <= 1000 ? 10 : r <= 1400 ? 14 : r <= 1800 ? 18 : 22; }
  function devW(r) { return r === MAX ? 0 : r <= 600 ? 1 : r <= 1000 ? .5 : r <= 1400 ? .2 : .05; }
  function trapW(r) { return r === MAX ? 0 : r <= 600 ? 1.5 : r <= 1000 ? .8 : r <= 1400 ? .3 : .1; }
  // o: { rating, persona, line }  → { san, ids } 또는 null
  function bookMove(hist, o, rnd) {
    if (!BOOK) buildBook();
    var r = o.rating, ply = hist.length;
    if (!o.line && ply >= bookMaxPly(r)) return null;
    var node = BOOK[hist.map(strip_).join(' ')]; if (!node) return null;
    var P = o.persona && PERSONAS[o.persona], me = ply % 2 === 0 ? 'w' : 'b', allow = null;
    if (o.line) allow = [o.line];
    else if (P) allow = P.lines.map(function (x) { var a = x.split(':'), L = LINES.find(function (l) { return l.id === a[0]; }); return L && (a[1] || L.side) === me ? a[0] : null; }).filter(Boolean);
    var tw = P && P.trapW ? P.trapW : trapW(r), dw = o.line ? (r <= 1000 ? .35 : .2) : P && P.devW ? P.devW * devW(r) : devW(r);
    var opts = [], sum = 0;
    for (var s in node) {
      var e = node[s], w = 0, nm = 0;
      for (var id in e.main) if (!allow || allow.indexOf(id) >= 0) { if (isTrap(id)) w += tw; else nm++; }
      w += allow ? nm : Math.sqrt(nm); // 자유 대국은 많이 나오는 수로 쏠리지 않게 제곱근으로 눌러요
      for (var id2 in e.dev) if (!allow || allow.indexOf(id2) >= 0) w += dw;
      if (w > 0) { opts.push({ san: e.san, w: w }); sum += w; }
    }
    if (!opts.length) return null;
    var x = rnd() * sum;
    for (var i = 0; i < opts.length; i++) { x -= opts[i].w; if (x <= 0) return opts[i]; }
    return opts[opts.length - 1];
  }

  /* ---- 성향 점수: 수 하나가 성향에 얼마나 맞는지 ---- */
  function attacksFrom(g, sq) { // sq에 있는 기물이 노리는 칸들
    var p = g.get(sq); if (!p) return [];
    var f = FL.indexOf(sq[0]), r = +sq[1] - 1, out = [];
    var at = function (ff, rr) { return ff < 0 || ff > 7 || rr < 0 || rr > 7 ? null : FL[ff] + (rr + 1); };
    var J = { n: [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], k: [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]] };
    var D = { b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], r: [[1, 0], [-1, 0], [0, 1], [0, -1]] }; D.q = D.b.concat(D.r);
    if (p.type === 'p') { var d = p.color === 'w' ? 1 : -1; [-1, 1].forEach(function (df) { var s = at(f + df, r + d); if (s) out.push(s); }); }
    else if (J[p.type]) J[p.type].forEach(function (v) { var s = at(f + v[0], r + v[1]); if (s) out.push(s); });
    else D[p.type].forEach(function (v) { var k = 1, s; while ((s = at(f + v[0] * k, r + v[1] * k))) { out.push(s); if (g.get(s)) break; k++; } });
    return out;
  }
  function kingSq(g, c) { for (var i = 0; i < 8; i++) for (var j = 1; j <= 8; j++) { var p = g.get(FL[i] + j); if (p && p.type === 'k' && p.color === c) return FL[i] + j; } return null; }
  function styleOf(g, mv, w) {
    var me = mv.color, op = me === 'w' ? 'b' : 'w', ek = kingSq(g, op), ply = g.history().length, s = 0;
    var dist = function (a, b) { return Math.max(Math.abs(FL.indexOf(a[0]) - FL.indexOf(b[0])), Math.abs(+a[1] - +b[1])); };
    var fwd = (+mv.to[1] - +mv.from[1]) * (me === 'w' ? 1 : -1);
    if (w.capture && mv.captured) s += w.capture;
    if (w.trade && mv.captured) s += w.trade * (Math.abs(VAL[mv.captured] - VAL[mv.piece]) <= 20 ? 1 : 0);
    if (w.nearK && ek && dist(mv.to, ek) <= 2) s += w.nearK;
    if (w.storm && mv.piece === 'p' && ek && Math.abs(FL.indexOf(mv.to[0]) - FL.indexOf(ek[0])) <= 1 && fwd > 0) s += w.storm;
    if (w.retreat && mv.piece !== 'p' && mv.piece !== 'k' && fwd < 0) s += w.retreat;
    if (w.castle && /[kq]/.test(mv.flags)) s += w.castle;
    if (w.develop && 'nb'.indexOf(mv.piece) >= 0 && mv.from[1] === (me === 'w' ? '1' : '8')) s += w.develop;
    if (w.earlyQ && mv.piece === 'q' && ply < 16) s += w.earlyQ;
    if (w.kingPawn && mv.piece === 'p') { var mk = kingSq(g, me); if (mk && Math.abs(FL.indexOf(mv.from[0]) - FL.indexOf(mk[0])) <= 1 && ply > 6) s += w.kingPawn; }
    if (w.check || w.threat) {
      g.move(mv.san);
      if (w.check && g.in_check()) s += w.check;
      if (w.threat) { var hit = 0; attacksFrom(g, mv.to).forEach(function (q) { var t = g.get(q); if (t && t.color === op && (t.type === 'k' || VAL[t.type] > VAL[mv.piece])) hit++; }); s += w.threat * Math.min(2, hit); }
      g.undo();
    }
    return s;
  }

  /* ---- 엔진으로 수 고르기 ---- */
  // 1200 이하: 깊이 6 후보 8개 → 손해에 따른 확률 + 가끔 아무 수
  async function weakMove(go, uci, g, prm, style, rnd) {
    var legal = g.moves({ verbose: true });
    if (rnd() < prm.u) return legal[Math.floor(rnd() * legal.length)];
    var o = await go(uci, { depth: 6, multipv: 8 });
    var c = o.multi.filter(function (x) { return x && x.move; });
    if (!c.length) return null;
    var best = Math.max.apply(null, c.map(sc)), lg = [], mx = -1e9;
    c.forEach(function (x) {
      var mv = legal.find(function (m) { return m.from + m.to + (m.promotion || '') === x.move; }); if (!mv) return;
      var v = -Math.min(1000, best - sc(x)) / prm.T + (style ? styleOf(g, mv, style) * .9 : 0);
      lg.push({ mv: mv, v: v }); if (v > mx) mx = v;
    });
    var sum = 0; lg.forEach(function (x) { x.p = Math.exp(x.v - mx); sum += x.p; });
    var y = rnd() * sum; for (var i = 0; i < lg.length; i++) { y -= lg[i].p; if (y <= 0) return lg[i].mv; }
    return lg[lg.length - 1].mv;
  }
  // (쓰지 않음) 엔진 레이팅 제한 — 보정 도구에서 기준점(sf:1320, sf:1500)으로만 써요.
  async function eloMove(go, uci, g, elo, P, rnd) {
    var o = await go(uci, { elo: elo, depth: 2 + Math.floor(sfLevel(elo)), multipv: 4 });
    var legal = g.moves({ verbose: true }), find = function (u) { return legal.find(function (m) { return m.from + m.to + (m.promotion || '') === u; }); };
    var pick = o.best && find(o.best); if (!pick) return null;
    if (!P || rnd() < .5) return pick;
    var ps = o.multi.find(function (x) { return x && x.move === o.best; }), base = ps ? sc(ps) : null;
    if (base == null) return pick;
    var bestS = styleOf(g, pick, P.style), out = pick;
    o.multi.forEach(function (x) { if (!x || !x.move || sc(x) < base - P.win) return; var mv = find(x.move); if (!mv) return; var s = styleOf(g, mv, P.style); if (s > bestS + .3) { bestS = s; out = mv; } });
    return out;
  }
  async function fullMove(go, uci, g) { var o = await go(uci, { nodes: 300000 }); var legal = g.moves({ verbose: true }); return legal.find(function (m) { return m.from + m.to + (m.promotion || '') === o.best; }) || null; }

  // 봇의 다음 수. o: { rating, persona, line }  → { mv(verbose), src: 'book'|'engine' }
  async function choose(go, g, o, rnd) {
    rnd = rnd || Math.random;
    var hist = g.history(), uci = g.history({ verbose: true }).map(function (m) { return m.from + m.to + (m.promotion || ''); });
    var b = bookMove(hist, o, rnd);
    if (b) { var mv = g.moves({ verbose: true }).find(function (m) { return strip_(m.san) === strip_(b.san); }); if (mv) return { mv: mv, src: 'book' }; }
    var P = o.persona && PERSONAS[o.persona], r = o.rating, m;
    if (o.sf) m = await eloMove(go, uci, g, o.sf, null, rnd); // 보정 도구 전용
    else if (r === MAX) m = await fullMove(go, uci, g);
    else m = await weakMove(go, uci, g, o.weak || weakAt(r), P ? P.style : null, rnd);
    return m ? { mv: m, src: 'engine' } : null;
  }

  /* ---- 내 레이팅 추정: 도움 없이 끝낸 최근 판들로 최대가능도 추정(사전 분포: 1000 ± 400) ---- */
  function estimate(games) {
    var gs = games.filter(function (x) { return !x.assist && x.r !== MAX; }).slice(-40);
    if (gs.length < 3) return null;
    var bestR = 1000, bestL = -1e18;
    for (var R = 100; R <= 2800; R += 5) {
      var L = -Math.pow((R - 1000) / 400, 2) / 2;
      gs.forEach(function (x) { var E = 1 / (1 + Math.pow(10, (x.r - R) / 400)); L += x.res * Math.log(E) + (1 - x.res) * Math.log(1 - E); });
      if (L > bestL) { bestL = L; bestR = R; }
    }
    return { r: Math.round(bestR / 10) * 10, n: gs.length };
  }

  return { RATINGS: RATINGS, MAX: MAX, WEAK: WEAK, weakAt: weakAt, PERSONAS: PERSONAS, choose: choose, weakMove: weakMove, eloMove: eloMove, sfLevel: sfLevel, label: label, estimate: estimate, styleOf: styleOf, bookMove: bookMove };
})();
