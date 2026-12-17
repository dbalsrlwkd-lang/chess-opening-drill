/* ---------- 엔진 복기(체스닷컴의 게임 리뷰처럼): 끝난 판의 수를 하나하나 엔진이 평가해요 ----------
   build.js가 app.js 안의 표시 자리에 이 파일을 끼워 넣어요(app.js와 같은 함수 안에서 돌아가요).
   S.gr = 복기 상태. 봇 대국이 끝나면 뒤에서 미리 분석을 시작하고(grPrep), 「복기」를 누르면 복기 화면으로 바뀌어요(grShow).
   실전 기보·지난 봇 대국은 grOpen()이 복기만 하는 화면(mode 'gr')을 따로 열어요.
   분석이 끝나면 내 실수·큰 실수 자리를 「내 실수 다시 풀기」 문제(P.mx)로 담아요. 문제는 복습 일정(STEPS)을 따라 다시 나와요. */
const GR_DEPTH = 10, GR_KEY = 'opening-drill-gr';
const GRC = { // 수 평가 등급: 이름, 표시 기호
  book: { t: '책', s: '' }, best: { t: '최선', s: '★' }, good: { t: '좋은 수', s: '✓' }, forced: { t: '유일한 수', s: '□' },
  inacc: { t: '부정확', s: '?!' }, mist: { t: '실수', s: '?' }, blun: { t: '큰 실수', s: '??' }
};
const GR_ORDER = ['best', 'good', 'book', 'inacc', 'mist', 'blun'];
const GR_BOOK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3.5h4.2c.8 0 1.5.6 1.8 1.3.3-.7 1-1.3 1.8-1.3H14v9H9.8c-.8 0-1.5.5-1.8 1.2-.3-.7-1-1.2-1.8-1.2H2z" fill="currentColor"/></svg>';
const GRIC = {
  prev: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>',
  mist: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.5v.6"/><path d="M12 16.9v.1"/>',
  flip: '<path d="M7 4v16M7 20l-3-3M7 20l3-3"/><path d="M17 20V4M17 4l-3 3M17 4l3 3"/>'
};
const grIcon = c => c === 'book' ? GR_BOOK : GRC[c].s;
const oppC = c => c === 'w' ? 'b' : 'w';
// 백 기준 센티폰 → 백이 이길 가능성(0~100). 리체스의 공식이에요. 메이트는 0 또는 100.
const wpOf = v => v > 9000 ? 100 : v < -9000 ? 0 : 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-1000, Math.min(1000, v)))) - 1);
const fmtAcc = a => a == null ? '–' : a.toFixed(1);

// 오프닝 책: 모든 오프닝 수순(중반 계획 제외)에 나오는 자리, 그 자리에서 책이 두는 다음 수
let BOOKPOS = null;
function bookPos() {
  if (BOOKPOS) return BOOKPOS;
  const at = new Map(), next = new Map(), rank = L => (L.group === 'trap' ? 1000 : 0) + (L.variation ? 500 : 0) + L.base.length;
  for (const L of LINES) {
    const g = new Chess();
    for (const m of L.base) {
      const k0 = posKey(g);
      if (!next.has(k0)) next.set(k0, new Map());
      if (!next.get(k0).has(strip(m.san))) next.get(k0).set(strip(m.san), L.title);
      if (!g.move(m.san)) break;
      const k = posKey(g), o = at.get(k);
      if (!o || rank(L) < o.r) at.set(k, { t: L.title, r: rank(L) });
    }
  }
  return (BOOKPOS = { at, next });
}
// 첫 i수를 둔 자리에서 UCI 수들을 이어 둔 SAN 목록
function grSans(G, i, ucis) {
  const g = new Chess(), out = [];
  for (let j = 0; j < i; j++) g.move(G.sans[j]);
  for (const u of ucis) { const r = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' }); if (!r) break; out.push(r.san); }
  return out;
}
function grPv(G, i, ucis) { // 번호 붙인 수순 글자: 5...Na5 6.Bb5+ c6
  return grSans(G, i, ucis).map((s, j) => { const p = i + j; return p % 2 === 0 ? (p / 2 + 1) + '.' + s : (j === 0 ? Math.floor(p / 2) + 1 + '...' : '') + s; }).join(' ');
}
function grNew(o) {
  const g = new Chess(), uci = [], sans = [];
  for (const s of o.sans) { const r = g.move(s); if (!r) break; uci.push(r.from + r.to + (r.promotion || '')); sans.push(r.san); }
  return { on: false, sans, uci, n: uci.length, side: o.side, opp: o.opp, oppShort: o.oppShort || o.opp, src: o.src, key: o.key || null, ev: [], run: false, done: false, err: '', flip: false };
}
// 봇 대국이 끝나면 미리 분석해 둬요(누르면 바로 볼 수 있게)
function grPrep() {
  if (!S || S.gr || S.game.history().length < 6) return;
  const bot = S.bot || { rating: PREF.botR };
  S.gr = grNew({ sans: S.game.history(), side: S.line.side, opp: S.free ? botNameOf(bot) + ' · ' + botTag(bot) : '엔진', oppShort: S.free ? botNameOf(bot) : '엔진', src: S.free ? 'bot' : 'spar', key: S.sp.recKey });
  grRun(S.gr);
}
function grShow() {
  if (!S.gr) { grPrep(); if (!S.gr) return; }
  S.gr.on = true; S.viewPly = 0; S.optsOpen = false; S.sel = null; S.targets = null;
  window.scrollTo(0, 0); render();
  if (!S.gr.done && !S.gr.run) grRun(S.gr);
}
function grOpen(o) { // 실전 기보, 지난 봇 대국: 복기만 하는 화면
  const G = grNew(o); if (G.n < 2) return;
  S = newSession({ mode: 'gr', line: { id: null, title: o.opp, side: o.side, moves: [], base: [] }, gr: G, grBack: o.back, grBackLabel: o.backLabel });
  for (const s of G.sans) S.last = S.game.move(s);
  G.on = true; S.viewPly = 0; view = 'play'; window.scrollTo(0, 0); render();
  grRun(G);
}
function grClose() {
  if (S.mode === 'gr') return S.grBack ? S.grBack() : go('start');
  S.gr.on = false; S.viewPly = null; render();
}
// 분석: 자리마다 엔진 평가(깊이 10). 앞에서 본 판은 저장해 둔 결과를 써요.
function grCacheGet(G) {
  try {
    const o = JSON.parse(localStorage.getItem(GR_KEY) || '{}')[G.sans.join(' ')];
    if (!o || o.d !== GR_DEPTH || o.ev.length !== G.n + 1) return false;
    G.ev = o.ev.map(x => ({ v: x[0], best: x[1] || null, pv: x[2] ? x[2].split(' ') : [] })); G.deep = o.deep || null;
    return true;
  } catch (e) { return false; }
}
function grCachePut(G) {
  try {
    const all = JSON.parse(localStorage.getItem(GR_KEY) || '{}');
    all[G.sans.join(' ')] = { d: GR_DEPTH, t: Date.now(), ev: G.ev.map(e => [e.v, e.best || '', (e.pv || []).join(' ')]), deep: G.deep || null };
    Object.keys(all).sort((a, b) => all[b].t - all[a].t).slice(15).forEach(k => delete all[k]);
    localStorage.setItem(GR_KEY, JSON.stringify(all));
  } catch (e) {}
}
async function grRun(G) {
  if (G.run || G.done) return;
  G.run = true; G.err = '';
  const alive = () => S && S.gr === G;
  try {
    if (!G.ev.length && grCacheGet(G)) {}
    for (let k = G.ev.length; k <= G.n; k++) {
      const o = await SF.go(G.uci.slice(0, k), { depth: GR_DEPTH });
      if (!alive()) { G.run = false; return; }
      G.ev.push({ v: evNum(o, k % 2 === 0 ? 'w' : 'b'), best: o.best, pv: (o.pv || []).slice(0, 5) });
      if (k % 6 === 5) { grClassify(G); grPaint(G); } else grPaintProg(G);
    }
    grClassify(G);
    if (!G.deep) { G.deep = {}; if (!(await grDeep(G, alive))) { G.run = false; return; } }
    grCachePut(G);
    G.done = true;
    if (G.key && P.bg && P.bg[G.key]) { P.bg[G.key].acc = G.acc[G.side]; if (ldAcc(G.key, G.acc[G.side])) G.ldStar = true; save(); } // 사다리 정확도 별
    G.mxN = mxAdd(G);
  } catch (e) { G.err = engErr(e); }
  G.run = false;
  if (alive() && view === 'play') render();
}
// 내 실수·큰 실수 자리만 더 깊게(깊이 12, 후보 3개) 봐서, 문제로 낼 때 정답으로 칠 수를 정해요
async function grDeep(G, alive) {
  for (let i = 0; i < G.n; i++) {
    const c = G.cls[i];
    if ((i % 2 === 0 ? 'w' : 'b') !== G.side || (c !== 'mist' && c !== 'blun')) continue;
    const mw = v => G.side === 'w' ? wpOf(v) : 100 - wpOf(v);
    if (mw(G.ev[i].v) < 12) continue; // 이미 거의 진 자리의 실수는 문제로 내지 않아요
    const o = await SF.go(G.uci.slice(0, i), { depth: 12, multipv: 3 });
    if (!alive()) return false;
    const M = o.multi.filter(x => x && x.move), w = x => mw(evNum(x, G.side));
    if (!M.length || M[0].move === G.uci[i]) continue;
    const top = w(M[0]), ok = M.filter(x => w(x) >= top - 3 && x.move !== G.uci[i]).map(x => x.move);
    G.ev[i].best = M[0].move; G.ev[i].pv = (o.pv || []).slice(0, 5);
    G.deep[i] = { ok };
  }
  return true;
}
// 등급 매기기: 둔 수 때문에 내가 이길 가능성이 얼마나 줄었는지(%p)로 정해요
function grClassify(G) {
  const B = bookPos(), h = new Chess(), cls = [], acc = { w: [], b: [] }, cnt = { w: {}, b: {} };
  let book = true, bookN = 0, opening = '';
  for (let i = 0; i < G.n && G.ev[i + 1]; i++) {
    const mover = i % 2 === 0 ? 'w' : 'b', legal = h.moves().length;
    h.move(G.sans[i]);
    const a = wpOf(G.ev[i].v), z = wpOf(G.ev[i + 1].v), d = Math.max(0, mover === 'w' ? a - z : z - a), bk = book && B.at.get(posKey(h));
    let c;
    if (bk) { c = 'book'; bookN = i + 1; opening = bk.t; }
    else {
      book = false;
      c = legal === 1 ? 'forced' : G.uci[i] === G.ev[i].best || d < 1 ? 'best' : d < 5 ? 'good' : d < 10 ? 'inacc' : d < 20 ? 'mist' : 'blun';
    }
    cls.push(c);
    acc[mover].push(Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * d) - 3.1669)));
    const cc = c === 'forced' ? 'best' : c; cnt[mover][cc] = (cnt[mover][cc] || 0) + 1;
  }
  const mean = a => { if (!a.length) return null; const m = a.reduce((x, y) => x + y, 0) / a.length, hm = a.length / a.reduce((x, y) => x + 1 / Math.max(y, 10), 0); return Math.round((m + hm) / 2 * 10) / 10; };
  Object.assign(G, { cls, cnt, bookN, opening, acc: { w: mean(acc.w), b: mean(acc.b) } });
}
// 한 수에 대한 해설: 본문과, 추천 수·엔진 수순 한 줄
function grSay(G, i) {
  const c = G.cls[i], mine = (i % 2 === 0 ? 'w' : 'b') === G.side, e = G.ev[i], f = G.ev[i + 1];
  const best = e && e.best ? grSans(G, i, [e.best])[0] : '', rf = f && f.best ? grSans(G, i + 1, [f.best])[0] : '';
  const prevBad = i > 0 && /mist|blun/.test(G.cls[i - 1] || '');
  let t;
  if (c === 'book') t = '배운 오프닝 수순에 있는 수예요.' + (i === G.bookN - 1 && G.opening ? ' 여기까지 「' + G.opening + '」 수순이에요.' : '');
  else if (c === 'forced') t = '둘 수 있는 수가 이것 하나뿐이었어요.';
  else if (c === 'best') t = prevBad ? (mine ? '상대의 실수를 놓치지 않은 최선의 수예요!' : '실수를 정확하게 응징한 수예요.') : (mine ? '엔진이 고른 최선의 수예요.' : '최선의 수예요.');
  else if (c === 'good') t = '좋은 수예요. 엔진이 고른 수와 거의 차이가 없어요.';
  else if (c === 'inacc') t = '조금 아쉬운 수예요. 더 나은 수가 있었어요.';
  else t = (c === 'blun' ? '큰 실수예요.' : '실수예요.') + (prevBad ? ' 상대의 실수를 이용할 기회였는데 놓쳤어요.' : '') + (rf ? ' 이 수 뒤에 상대의 좋은 대응은 ' + rf + '예요.' : '');
  if (i === G.bookN && i > 0 && c !== 'book') {
    const g = new Chess(); for (let j = 0; j < i; j++) g.move(G.sans[j]);
    const nx = bookPos().next.get(posKey(g)), alt = nx ? [...nx].slice(0, 2).map(x => x[0] + '(' + x[1] + ')').join(', ') : '';
    t = '여기서 배운 수순을 벗어났어요.' + (mine && alt ? ' 책의 수는 ' + alt + '예요.' : '') + ' ' + t;
  }
  let sub = '';
  if (!/book|forced/.test(c) && !(c === 'best' && G.uci[i] === (e && e.best))) sub = (best ? '추천 <b>' + esc(best) + '</b>' : '') + (e && e.pv && e.pv.length > 1 ? '<span>' + esc(grPv(G, i, e.pv)) + '</span>' : '');
  return { t, sub };
}
const grK = () => S.viewPly == null ? S.gr.n : Math.min(S.gr.n, S.viewPly);
function grProgHtml(G) {
  return '<div class="grprog"><span>엔진이 판을 다시 보는 중 <b id="grProgN">' + G.ev.length + ' / ' + (G.n + 1) + '</b></span><span class="track"><i id="grProgBar" style="width:' + Math.round(G.ev.length / (G.n + 1) * 100) + '%"></i></span></div>';
}
function grTopHtml(k) {
  const G = S.gr, s = G.side === 'w' ? 1 : -1;
  if (G.err) return '<div class="grc"><p class="grsay">' + esc(G.err) + '</p></div>';
  if (k === 0) {
    if (!G.done) return '<div class="grc sum">' + grProgHtml(G) + '<p class="grsay">분석이 끝나기 전에도 ▶로 한 수씩 볼 수 있어요.</p></div>';
    const m = G.cnt[G.side], bad = (m.mist || 0) + (m.blun || 0);
    return '<div class="grc sum"><div class="gracc"><div><b>' + fmtAcc(G.acc[G.side]) + '</b><span>내 정확도</span></div><div><b>' + fmtAcc(G.acc[oppC(G.side)]) + '</b><span>' + esc(G.oppShort) + '</span></div></div>' +
      '<p class="grsay">' + (G.opening ? '「' + esc(G.opening) + '」 ' + Math.ceil(G.bookN / 2) + '수째까지 책대로 뒀어요. ' : '') + (bad ? '내 실수 ' + bad + '곳을 짚어 볼게요. ' : '큰 실수 없이 잘 뒀어요. ') + '▶를 눌러 한 수씩 보세요.</p></div>';
  }
  const i = k - 1, c = G.cls && G.cls[i], mine = (i % 2 === 0 ? 'w' : 'b') === G.side, f = G.ev[k];
  const say = c ? grSay(G, i) : null;
  return '<div class="grc"><div class="grh">' + (c ? '<span class="gbadge g-' + c + '">' + grIcon(c) + '</span>' : '<span class="gbadge wait">…</span>') +
    '<b class="mono">' + esc(numLabel(i, G.sans[i])) + '</b>' + (c ? '<span class="gcl g-' + c + '">' + GRC[c].t + '</span>' : '') +
    '<span class="gwho">' + (mine ? '내 수' : esc(G.oppShort)) + '</span>' + (f ? '<span class="gev">' + evText(f.v * s) + '</span>' : '') + '</div>' +
    '<p class="grsay">' + (say ? esc(say.t) : '엔진이 아직 이 수를 보는 중이에요.') + '</p>' + (say && say.sub ? '<p class="grsub">' + say.sub + '</p>' : '') + (G.run ? grProgHtml(G) : '') + '</div>';
}
// 평가 그래프: 내 쪽이 아래에서 차오르는 면적(내가 이길 가능성). 실수 자리에 점, 지금 보는 자리에 세로줄.
function grGraphHtml() {
  const G = S.gr, W = Math.max(1, G.n), mw = v => G.side === 'w' ? wpOf(v) : 100 - wpOf(v);
  if (G.ev.length < 2) return '<div class="grgraph" id="grGraph"></div>';
  let d = 'M0,100'; G.ev.forEach((e, i) => { d += ' L' + i + ',' + (100 - mw(e.v)).toFixed(1); }); d += ' L' + (G.ev.length - 1) + ',100 Z';
  const dots = (G.cls || []).map((c, i) => /mist|blun|inacc/.test(c) && G.ev[i + 1] ? '<i class="gdot g-' + c + ((i % 2 === 0 ? 'w' : 'b') === G.side ? ' me' : '') + '" style="left:' + ((i + 1) / W * 100).toFixed(2) + '%;top:' + (100 - mw(G.ev[i + 1].v)).toFixed(1) + '%"></i>' : '').join('');
  return '<div class="grgraph ' + G.side + '" id="grGraph" role="img" aria-label="평가 그래프. 누르면 그 수로 가요"><svg viewBox="0 0 ' + W + ' 100" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '"/><line x1="0" y1="50" x2="' + W + '" y2="50"/></svg>' + dots + '<i class="gcur" id="grCur"></i></div>';
}
function grSideHtml() {
  const G = S.gr;
  if (!G.done) return '<p class="grnote">' + (G.err ? esc(G.err) : '분석이 끝나면 정확도와 수마다 평가가 나와요. 내 실수는 「내 실수 다시 풀기」 문제로 담아 둬요.') + '</p>';
  const me = G.side, op = oppC(me), row = c => '<tr><td><span class="gbadge sm g-' + c + '">' + grIcon(c) + '</span>' + GRC[c].t + '</td><td>' + (G.cnt[me][c] || 0) + '</td><td>' + (G.cnt[op][c] || 0) + '</td></tr>';
  let h = '<div class="grsum"><table class="grt"><thead><tr><th></th><th>나</th><th>' + esc(G.oppShort) + '</th></tr></thead><tbody><tr><td>정확도</td><td><b>' + fmtAcc(G.acc[me]) + '</b></td><td><b>' + fmtAcc(G.acc[op]) + '</b></td></tr>' + GR_ORDER.map(row).join('') + '</tbody></table></div>';
  const keys = G.cls.map((c, i) => ({ c, i, mine: (i % 2 === 0 ? 'w' : 'b') === me })).filter(x => x.mine ? /inacc|mist|blun/.test(x.c) : x.c === 'blun');
  const s = me === 'w' ? 1 : -1;
  if (keys.length) h += '<div class="grkeys"><b>주요 장면</b>' + keys.map(x => '<button type="button" class="grk" data-grk="' + (x.i + 1) + '"><span class="gbadge sm g-' + x.c + '">' + grIcon(x.c) + '</span><b class="mono">' + esc(numLabel(x.i, G.sans[x.i])) + '</b><span>' + (x.mine ? '' : esc(G.oppShort) + '의 ') + GRC[x.c].t + ' · ' + evText(G.ev[x.i].v * s) + ' → ' + evText(G.ev[x.i + 1].v * s) + '</span></button>').join('') + '</div>';
  if (G.mxN) h += '<p class="grnote">내 실수 ' + G.mxN + '곳을 「내 실수 다시 풀기」 문제로 담았어요. 내일부터 오늘의 복습에 섞여 나와요.</p>';
  return h;
}
function renderGR() {
  const G = S.gr;
  let st = '';
  G.sans.forEach((san, i) => {
    if (i % 2 === 0) st += '<span class="no">' + (i / 2 + 1) + '.</span>';
    const c = G.cls && G.cls[i], sym = c && /inacc|mist|blun/.test(c) ? GRC[c].s : '';
    st += '<span class="mv' + (((i % 2 === 0) ? 'w' : 'b') === G.side ? ' mine' : '') + (c ? ' gc-' + c : '') + '" data-k="' + i + '">' + esc(san) + (sym ? '<i class="gs">' + sym + '</i>' : '') + '</span>';
  });
  const ib = (id, ic, t, cls) => '<button class="btn ib' + (cls ? ' ' + cls : '') + '" id="' + id + '" type="button"><svg viewBox="0 0 24 24" aria-hidden="true">' + ic + '</svg><span>' + t + '</span></button>';
  const back = S.mode === 'gr' ? (S.grBackLabel || '나가기') : '대국 결과로';
  $app.innerHTML = '<div class="play-wrap grw"><div class="mhead"><button class="mback" id="mback" type="button" aria-label="뒤로">←</button><b>복기 · ' + esc(G.opp) + '</b><span class="stamp">복기</span></div>' +
    '<button class="back" id="back" type="button">← ' + esc(back) + '</button>' +
    '<div class="play"><div class="boardcol"><div class="grtop" id="grTop" aria-live="polite">' + grTopHtml(grK()) + '</div>' + grGraphHtml() +
    diagramHtml('board', G.flip ? oppC(G.side) : G.side, false) + navWrap('<div class="strip" id="strip" aria-label="기보">' + st + '</div>') + '</div>' +
    '<div class="sheetcol">' + grSideHtml() + '<div class="controls bar grbar">' + ib('grPrev', GRIC.prev, '이전') + ib('grNext', GRIC.next, '다음', 'big') + ib('grMist', GRIC.mist, '내 실수') + ib('grFlip', GRIC.flip, '판 뒤집기') + '</div></div></div></div>';
  renderBoardOnly();
  const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
  on('mback', grClose); on('back', grClose);
  on('grPrev', () => viewStep(grK() - 1)); on('grNext', () => viewStep(grK() + 1));
  on('grMist', grNextMist);
  on('grFlip', () => { G.flip = !G.flip; render(); });
  grBindGraph();
  $app.querySelectorAll('[data-grk]').forEach(b => b.onclick = () => grJump(+b.dataset.grk));
}
function grJump(k) { // 멀리 건너뛸 때(움직임 없이 그 자리로)
  S.viewPly = k >= S.gr.n ? null : Math.max(0, k); renderBoardOnly(); navSync();
}
function grNextMist() { // 지금 자리 뒤의 내 부정확·실수·큰 실수로(끝이면 처음부터 다시)
  const G = S.gr; if (!G.cls) return;
  const list = G.cls.map((c, i) => (i % 2 === 0 ? 'w' : 'b') === G.side && /inacc|mist|blun/.test(c) ? i + 1 : 0).filter(Boolean);
  if (!list.length) { const t = document.querySelector('#grTop .grsay'); if (t) t.textContent = '내 수에는 부정확한 수가 없어요. 잘 뒀어요!'; return; }
  const k = grK(), nx = list.find(x => x > k) || list[0];
  if (nx === k + 1) viewStep(nx); else grJump(nx);
}
function grBindGraph() {
  const el = document.getElementById('grGraph'); if (!el) return;
  el.onclick = e => { const r = el.getBoundingClientRect(); grJump(Math.round((e.clientX - r.left) / r.width * Math.max(1, S.gr.n))); };
}
// 지금 보는 수에 맞춰 위 해설, 그래프 세로줄, 기보 표시, 버튼 상태를 맞춰요(navSync가 불러요)
function grSync() {
  const G = S.gr, k = grK();
  const t = document.getElementById('grTop'); if (t) t.innerHTML = grTopHtml(k);
  const c = document.getElementById('grCur'); if (c) c.style.left = (k / Math.max(1, G.n) * 100) + '%';
  const st = document.getElementById('strip');
  if (st) {
    st.querySelectorAll('.mv.view').forEach(e => e.classList.remove('view'));
    const e = k > 0 && st.querySelector('[data-k="' + (k - 1) + '"]');
    if (e) { e.classList.add('view'); st.scrollLeft = e.offsetLeft - st.clientWidth / 2; } else st.scrollLeft = 0;
  }
  const p = document.getElementById('grPrev'), x = document.getElementById('grNext');
  if (p) p.disabled = k <= 0; if (x) x.disabled = k >= G.n;
  $app.querySelectorAll('[data-grk]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.grk === k));
}
// 분석 중: 화면 전체를 다시 그리지 않고 진행 표시·등급만 바꿔요
function grPaintProg(G) {
  if (!S || S.gr !== G || view !== 'play') return;
  const n = document.getElementById('grProgN'), b = document.getElementById('grProgBar'), c = document.getElementById('grCardTxt');
  if (n) n.textContent = G.ev.length + ' / ' + (G.n + 1);
  if (b) b.style.width = Math.round(G.ev.length / (G.n + 1) * 100) + '%';
  if (c) c.innerHTML = grCardTxt();
}
function grPaint(G) {
  if (!S || S.gr !== G || view !== 'play') return;
  grPaintProg(G);
  if (!G.on) return;
  const gr = document.getElementById('grGraph'); if (gr) { gr.outerHTML = grGraphHtml(); grBindGraph(); }
  const st = document.getElementById('strip');
  if (st) st.querySelectorAll('[data-k]').forEach(e => { const i = +e.dataset.k, c = G.cls[i]; if (!c) return; e.className = e.className.replace(/ ?gc-\w+/g, '') + ' gc-' + c; if (/inacc|mist|blun/.test(c) && !e.querySelector('.gs')) e.insertAdjacentHTML('beforeend', '<i class="gs">' + GRC[c].s + '</i>'); });
  grSync();
}
// 대국이 끝난 화면의 복기 카드
function grCardTxt() {
  const G = S.gr;
  if (!G) return '';
  if (G.err) return esc(G.err);
  if (!G.done) return '엔진이 판을 다시 보는 중… ' + G.ev.length + ' / ' + (G.n + 1);
  const m = G.cnt[G.side];
  return '내 정확도 <b>' + fmtAcc(G.acc[G.side]) + '</b> · 부정확 ' + (m.inacc || 0) + ' · 실수 ' + (m.mist || 0) + ' · 큰 실수 ' + (m.blun || 0) + '<br>「복기」를 누르면 한 수씩 평가를 보여 줘요.';
}
function grCardHtml() {
  if (!S.gr) return '';
  return '<div class="rvbox grcard"><b>엔진 복기</b><p class="rvsay" id="grCardTxt">' + grCardTxt() + '</p></div>';
}

/* ---------- 내 실수 다시 풀기: 복기에서 찾은 내 실수 자리를 문제로 ----------
   P.mx[자리 키] = { m: 그 자리까지 수순(SAN, 띄어쓰기), side, bad: 그때 둔 수, best: 엔진 첫 추천(SAN), ok: 정답으로 치는 수(UCI),
                    pv: 엔진 수순(UCI), rf: 내 실수 뒤 상대의 좋은 대응(SAN), a/z: 그때 평가(내 기준, 둔 수 전/후), src, t, due, iv, n } */
function mxAdd(G) {
  if (PREF.mx === false || !G.deep) return 0;
  P.mx = P.mx || {};
  let n = 0;
  const s = G.side === 'w' ? 1 : -1;
  for (const k in G.deep) {
    const i = +k, g = new Chess(); for (let j = 0; j < i; j++) g.move(G.sans[j]);
    const id = posKey(g), old = P.mx[id], D = G.deep[k];
    P.mx[id] = { m: G.sans.slice(0, i).join(' '), side: G.side, bad: G.sans[i], best: grSans(G, i, [G.ev[i].best])[0], ok: D.ok, pv: G.ev[i].pv.slice(0, 5),
      rf: G.ev[i + 1].best ? grSans(G, i + 1, [G.ev[i + 1].best])[0] : '', a: Math.round(G.ev[i].v * s), z: Math.round(G.ev[i + 1].v * s),
      src: G.src, t: Date.now(), due: today() + 1, iv: 0, n: old ? old.n || 0 : 0 };
    if (!old) n++;
  }
  const ids = Object.keys(P.mx);
  if (ids.length > 120) ids.sort((a, b) => (P.mx[b].iv >= 70) - (P.mx[a].iv >= 70) || P.mx[a].t - P.mx[b].t).slice(0, ids.length - 120).forEach(id => delete P.mx[id]);
  save(); homeQueue = null;
  return n;
}
const mxIds = () => Object.keys(P.mx || {});
function mxDue() { if (PREF.mx === false) return []; const t = today(); return mxIds().filter(id => P.mx[id].due <= t); }
function mxSched(id, ok) {
  const C = P.mx[id], t = today(); if (!C) return 0;
  if (!ok) { C.iv = 0; C.due = t; }
  else if (C.due <= t) { C.iv = STEPS.find(x => x > C.iv) || STEPS[STEPS.length - 1]; C.due = t + C.iv; C.n = (C.n || 0) + 1; }
  save(); homeQueue = null;
  return C.due - t;
}
function mxPool() { return mxIds().sort((a, b) => P.mx[a].due - P.mx[b].due || P.mx[a].iv - P.mx[b].iv); }
function mxLoad(it) {
  const C = P.mx && P.mx[it.id];
  if (!C) { // 지워진 문제는 건너뛰어요
    S.queue.splice(S.qi, 1); S.rstats.total = Math.max(0, S.rstats.total - 1);
    if (S.qi >= S.queue.length) { homeQueue = null; return render(); }
    return loadReviewItem();
  }
  const sans = C.m ? C.m.split(' ') : [], line = { id: null, title: KIND.mx, side: C.side, moves: sans.map(s => ({ san: s })).concat([{ san: C.best, note: '' }]), after: '' };
  line.base = line.moves;
  Object.assign(S, newSession({ mode: 'review', kind: S.kind, karg: S.karg, queue: S.queue, qi: S.qi, rstats: S.rstats, line, item: it, mx: C, mxId: it.id }));
  for (const s of sans) S.last = S.game.move(s);
  S.ply = sans.length; S.focus = S.last ? S.last.to : null;
  S.coach = { who: KIND.mx + ' · ' + (C.src === 'pgn' ? '실전 기보' : '봇 대국') + ' · ' + (Math.floor(S.ply / 2) + 1) + '수째, ' + (C.side === 'w' ? '백' : '흑') + ' 차례',
    ask: '그때는 ' + C.bad + '를 둬서 평가가 ' + evText(C.a) + '에서 ' + evText(C.z) + '로 떨어졌어요. 더 좋은 수는?' };
  S.waiting = true; render(); window.scrollTo(0, 0);
}
function mxPvText(C) {
  if (!C.pv || C.pv.length < 2) return '';
  const G = { sans: C.m ? C.m.split(' ') : [] };
  return grPv(G, G.sans.length, C.pv);
}
function mxAttempt(r) {
  const C = S.mx, u = r.from + r.to, clean = S.firstTry && !S.usedHint;
  if (C.ok.some(x => x.slice(0, 4) === u)) {
    S.last = r; movedInfo(r); S.arrow = null; S.waiting = false; S.bad = null; S.hintStep = 0; mvSnd(r); bump();
    const days = mxSched(S.mxId, clean); if (clean) S.rstats.right++;
    const pv = mxPvText(C);
    S.fb = { kind: 'ok', head: (clean ? '정답 · ' : '맞아요 · ') + r.san, msg: (strip(r.san) === strip(C.best) ? '엔진이 고른 최선의 수예요.' : '이것도 좋은 수예요. 엔진의 첫 추천은 ' + C.best + '예요.') + (pv ? ' 엔진이 본 수순: ' + pv : ''),
      tags: ['내 실수'], sched: clean ? '다음 복습 · ' + dayLabel(days) : '다음 복습 · 오늘 한 번 더', next: true };
    return render();
  }
  S.last = { from: r.from, to: r.to }; S.anim = [{ from: r.from, to: r.to }]; S.focus = null; S.bad = [r.to]; mvSnd(r);
  const same = strip(r.san) === strip(C.bad);
  S.fb = { kind: 'bad', head: (same ? '그때 둔 수예요 · ' : '아쉬워요 · ') + r.san,
    msg: same ? (C.rf ? '이 수를 두면 상대가 ' + C.rf + '로 받아서 ' : '이 수를 두면 ') + '평가가 ' + evText(C.a) + '에서 ' + evText(C.z) + '로 떨어져요. 다른 수를 찾아보세요.' : '엔진이 추천하는 수와 달라요. 상대가 노리는 것과 내 기물이 할 일을 다시 살펴보세요.' };
  S.game.undo(); const hs = Math.min(3, S.hintStep + 1); S.fb.hintStep = hs; S.fb.hintText = hintText(hs); S.game.move({ from: r.from, to: r.to, promotion: 'q' });
  if (S.firstTry) mxSched(S.mxId, false);
  S.firstTry = false;
  engCompare(r, C.best, true);
  render();
}
function mxSkip() {
  const C = S.mx; mxSched(S.mxId, false);
  const r = S.game.move(C.best); if (!r) return;
  S.last = r; movedInfo(r); S.waiting = false;
  const pv = mxPvText(C);
  S.fb = { kind: 'alt', head: '정답 · ' + C.best, msg: '엔진이 고른 수예요.' + (pv ? ' 엔진이 본 수순: ' + pv : '') + ' 오늘 한 번 더 나와요.', next: true };
  render();
}
