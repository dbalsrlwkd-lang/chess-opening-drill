/* ---------- 엔진 복기(체스닷컴의 게임 리뷰처럼): 끝난 판의 수를 하나하나 엔진이 평가해요 ----------
   build.js가 app.js 안의 표시 자리에 이 파일을 끼워 넣어요(app.js와 같은 함수 안에서 돌아가요).
   S.gr = 복기 상태. 봇 대국이 끝나면 뒤에서 미리 분석을 시작하고(grPrep), 「복기」를 누르면 복기 화면으로 바뀌어요(grShow).
   실전 기보·지난 봇 대국은 grOpen()이 복기만 하는 화면(mode 'gr')을 따로 열어요.
   분석이 끝나면 내 실수·큰 실수 자리를 「내 실수 다시 풀기」 문제(P.mx)로 담아요. 문제는 복습 일정(STEPS)을 따라 다시 나와요. */
const GR_DEPTH = 12, GR_KEY = 'opening-drill-gr';
// 2단계 분석: 먼저 깊이 12로 빨리 보여 주고, 이어서 뒤에서 설정의 깊이(기본 18, 체스닷컴 게임 리뷰 기본과 비슷)로 한 자리씩 다시 봐서 고쳐 그려요.
// 한 자리가 너무 오래 걸리면 시간 상한에서 멈춰요(그 자리는 그때까지 본 깊이).
const GR_DEEPS = [[12, '빠르게', '깊이 12 · 몇 초', '깊이 12 · 몇 초'], [18, '깊게', '깊이 18 · 판 하나에 1~3분', '깊이 18 · 판 하나에 2~5분'], [22, '아주 깊게', '깊이 22 · 판 하나에 5분 넘게', '깊이 22 · 판 하나에 10분 넘게']]; // [깊이, 이름, 가벼운 엔진일 때, 전체 엔진일 때]
// 2단계는 전체 엔진을 받아 뒀으면 그걸 써요(신경망이 커서 같은 깊이에 약 2배 걸려요 → 시간 상한도 늘려요). 한 번 실패하면 이번 실행 동안은 가벼운 엔진으로.
let FULL_OK = null, FULL_BAD = false, FULL_OWNER = null; // FULL_OWNER: 지금 전체 엔진을 쓰는 복기(다른 복기가 이어받았으면 앞의 것은 엔진을 내리지 않아요)
const grDeepD = () => PREF.grD || 18, grFull = () => FULL_OK === true && !FULL_BAD;
const grCap = (d, full) => full ? (d >= 22 ? 20000 : 7000) : (d >= 22 ? 12000 : 4000);
const grNeedDeep = G => grDeepD() > GR_DEPTH && ((G.deepAt || 0) < grDeepD() || (grFull() && !G.deepF));
const GRC = { // 수 평가 등급(체스닷컴 게임 리뷰와 같은 단계): 이름, 표시 기호, 설명(복기 화면의 「평가 단계」)
  brill: { t: '탁월한 수', s: '!!', d: '최선(또는 거의 최선)이면서 기물을 내주는 수. 둔 뒤에도 판이 나쁘지 않고, 이 수가 아니면 이기기 어려울 때만 줘요.' },
  great: { t: '훌륭한 수', s: '!', d: '거의 하나뿐인 좋은 수. 다른 수를 두면 형세가 한 단계(이기는 판 → 비슷한 판, 비슷한 판 → 지는 판) 나빠져요.' },
  best: { t: '최선', s: '★', d: '엔진이 고른 바로 그 수.' },
  exc: { t: '우수', s: '', d: '최선은 아니지만 이길 가능성을 2%p 넘게 잃지 않은 수.' },
  good: { t: '좋은 수', s: '✓', d: '이길 가능성을 2~5%p 잃은 수. 판은 그대로지만 더 정확한 수가 있었어요.' },
  book: { t: '책', s: '', d: '배운 오프닝 수순에 있는 수.' },
  forced: { t: '외길', s: '□', d: '둘 수 있는 수가 하나뿐이었어요.' },
  inacc: { t: '부정확', s: '?!', d: '이길 가능성을 5~10%p 잃은 수. 3수 안의 메이트가 있었는데 더 오래 걸리는 메이트로 간 수도 여기에 넣어요.' },
  mist: { t: '실수', s: '?', d: '이길 가능성을 10~20%p 잃은 수.' },
  miss: { t: '놓침', s: '✕', d: '상대의 실수로 형세가 한 단계 좋아졌는데(지는 판 → 비슷한 판, 비슷한 판 → 이기는 판) 그 기회를 살리지 못하고 원래대로 돌아간 수, 그리고 5수 안의 메이트가 있었는데 메이트를 없앤 수.' },
  blun: { t: '큰 실수', s: '??', d: '이길 가능성을 20%p 넘게 잃은 수.' }
};
const GR_ORDER = ['brill', 'great', 'best', 'exc', 'good', 'book', 'inacc', 'mist', 'miss', 'blun'];
const GR_BAD = new Set(['inacc', 'mist', 'miss', 'blun']), GR_SERIOUS = new Set(['mist', 'miss', 'blun']), GR_GLOW = new Set(['brill', 'great']);
const GR_BOOK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3.5h4.2c.8 0 1.5.6 1.8 1.3.3-.7 1-1.3 1.8-1.3H14v9H9.8c-.8 0-1.5.5-1.8 1.2-.3-.7-1-1.2-1.8-1.2H2z" fill="currentColor"/></svg>';
const GR_THUMB = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 7h2.6v7.2H1.5zM5.3 14.2V7.3l3-4.6c.5-.8 1.9-.4 1.8.6l-.4 3.1h3.5c.9 0 1.6.9 1.3 1.8l-1.2 4.7c-.2.8-.9 1.3-1.7 1.3z" fill="currentColor"/></svg>';
const GRIC = {
  prev: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>',
  mist: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.5v.6"/><path d="M12 16.9v.1"/>',
  flip: '<path d="M7 4v16M7 20l-3-3M7 20l3-3"/><path d="M17 20V4M17 4l-3 3M17 4l3 3"/>',
  hint: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  show: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  stop: '<path d="M6 6l12 12M18 6L6 18"/>',
  retry: '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/>'
};
const grIcon = c => c === 'book' ? GR_BOOK : c === 'exc' ? GR_THUMB : GRC[c].s;
const oppC = c => c === 'w' ? 'b' : 'w';
// 백 기준 센티폰 → 백이 이길 가능성(0~100). 리체스의 공식이에요. 메이트는 0 또는 100.
const wpOf = v => v > 9000 ? 100 : v < -9000 ? 0 : 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-1000, Math.min(1000, v)))) - 1);
const fmtAcc = a => a == null ? '–' : a.toFixed(1);
// 크게 앞서거나 뒤진 판: lichess 곡선은 ±10점(1000센티폰) 근처에서 거의 평평해져서, 이미 이긴(진) 판에서는 룩을 흘려도 손실이 0에 가까워요.
// 그래서 완만한 곡선(400 봇끼리 끝까지 둔 판의 실제 점수에 맞춘 곡선, ±30점까지)으로도 한 번 더 재서, 두 손실 중 큰 쪽을 써요.
// 비슷한 판에서는 lichess 곡선이, 기운 판에서는 완만한 곡선이 더 엄격해요. 메이트는 완만한 곡선에서 ±30점으로 쳐요.
const wpFlat = v => 50 + 50 * (2 / (1 + Math.exp(-0.0013 * Math.max(-3000, Math.min(3000, v)))) - 1);
// 기물을 내준 수 찾기(탁월한 수 판정용)
// 기물 값 PVAL과 이름 PNAME은 app.js의 것을 써요(킹은 100이라 잡는 순서에서 맨 뒤예요)
function seeOn(g, sq) { // 둘 차례인 쪽이 sq의 기물을 잡기 시작해서 얻는 가장 큰 이득(안 잡는 것도 고를 수 있어요)
  const t = g.get(sq); if (!t) return 0;
  let m = null;
  for (const x of g.moves({ verbose: true })) if (x.to === sq && (!m || PVAL[x.piece] < PVAL[m.piece])) m = x;
  if (!m) return 0;
  g.move({ from: m.from, to: m.to, promotion: 'q' });
  const v = PVAL[t.type] + (m.promotion ? 8 : 0) - seeOn(g, sq);
  g.undo();
  return Math.max(0, v);
}
function grSacOf(g, mv) { // g: mv를 둔 뒤의 자리. 방금 움직인 기물(나이트·비숍·룩·퀸)을 상대가 잡아서(맞교환까지 따져) 얻는 값 − 이 수로 잡은 값이 2 이상이면 그 기물 종류
  if (!'nbrq'.includes(mv.piece)) return null;
  const got = mv.captured ? PVAL[mv.captured] : 0;
  if (seeOn(g, mv.to) - got < 2) return null;
  // 원래 자리에서도 이미 잡히게 돼 있던 기물이면(어차피 잃는 기물) 내준 수로 치지 않아요. 상대 차례로 바꾼 같은 판에서 따져요.
  g.undo();
  const was = g.in_check() ? 0 : seeOn(new Chess(fenOf(g, oppC(mv.color))), mv.from);
  g.move({ from: mv.from, to: mv.to, promotion: mv.promotion || 'q' });
  return was >= 2 ? null : mv.piece;
}
function fenOf(g, turn) { // 기물 자리와 차례만 담은 FEN(캐슬링·앙파상 없음)
  let f = '';
  for (let r = 8; r >= 1; r--) {
    let e = 0;
    for (const c of FILES) { const p = g.get(c + r); if (!p) { e++; continue; } if (e) { f += e; e = 0; } f += p.color === 'w' ? p.type.toUpperCase() : p.type; }
    if (e) f += e; if (r > 1) f += '/';
  }
  return f + ' ' + turn + ' - - 0 1';
}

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
  S.gr.on = true; S.gr.sum = true; S.gr.alt = null; S.viewPly = null; S.optsOpen = false; S.sel = null; S.targets = null;
  window.scrollTo(0, 0); render();
  if (!S.gr.run && (!S.gr.done || grNeedDeep(S.gr))) grRun(S.gr);
}
function grOpen(o) { // 실전 기보, 지난 봇 대국: 복기만 하는 화면
  const G = grNew(o); if (G.n < 2) return;
  S = newSession({ mode: 'gr', line: { id: null, title: o.opp, side: o.side, moves: [], base: [] }, gr: G, grBack: o.back, grBackLabel: o.backLabel });
  for (const s of G.sans) S.last = S.game.move(s);
  G.on = true; G.sum = true; S.viewPly = null; view = 'play'; window.scrollTo(0, 0); render();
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
    if (!o || o.v !== 3 || o.ev.length !== G.n + 1) return false;
    G.ev = o.ev.map(x => ({ v: x[0], best: x[1] || null, pv: x[2] ? x[2].split(' ') : [], m2: x[3] ? { mv: x[3], v: x[4] } : null, d: x[5] || GR_DEPTH, f: x[6] || 0 })); G.deep = o.deep || null; G.deepAt = o.dd || 0; G.deepF = !!o.df;
    return true;
  } catch (e) { return false; }
}
function grCachePut(G) {
  try {
    const all = JSON.parse(localStorage.getItem(GR_KEY) || '{}');
    all[G.sans.join(' ')] = { v: 3, t: Date.now(), ev: G.ev.map(e => [e.v, e.best || '', (e.pv || []).join(' '), e.m2 ? e.m2.mv : '', e.m2 ? e.m2.v : 0, e.d || GR_DEPTH, e.f || 0]), deep: G.deep || null, dd: G.deepAt || 0, df: G.deepF ? 1 : 0 };
    Object.keys(all).sort((a, b) => all[b].t - all[a].t).slice(15).forEach(k => delete all[k]);
    localStorage.setItem(GR_KEY, JSON.stringify(all));
  } catch (e) {}
}
async function grRun(G) {
  if (G.run) return;
  G.run = true; G.err = '';
  const alive = () => S && S.gr === G, D = grDeepD();
  try {
    if (!G.ev.length) grCacheGet(G);
    if (!G.done) { // 1단계: 깊이 12로 빨리
      for (let k = G.ev.length; k <= G.n; k++) {
        const o = await SF.go(G.uci.slice(0, k), { depth: GR_DEPTH, multipv: 2 });
        if (!alive()) { G.run = false; return; }
        G.ev.push(grEv(o, k, GR_DEPTH));
        if (k % 6 === 5) { grClassify(G); grPaint(G); } else grPaintProg(G);
      }
      grClassify(G);
      if (!G.deep) { G.deep = {}; if (!(await grDeep(G, alive, GR_DEPTH + 2))) { G.run = false; return; } }
      grCachePut(G);
      G.done = true; grFinish(G);
      if (alive() && view === 'play') render();
    }
    if (grNeedDeep(G)) { // 2단계: 설정한 깊이로 한 자리씩 다시(전체 엔진을 받아 뒀으면 그걸로)
      let full = grFull(), E = full ? SF.full : SF;
      G.deepF = full; if (full) FULL_OWNER = G;
      const down = () => { if (FULL_OWNER === G) { SF.full.kill(); FULL_OWNER = null; } };
      try {
        for (let k = 0; k <= G.n; k++) {
          if ((G.ev[k].d || GR_DEPTH) >= D && (!full || G.ev[k].f)) continue;
          if (k < (G.bookN || 0)) continue; // 책 수순 안의 자리는 평가가 「책」으로 정해져 있어서 깊이 볼 필요가 없어요(첫 이탈 직전 자리부터)
          while (G.tr && alive()) await new Promise(r => setTimeout(r, 500)); // 「다시 둬 보기」 중에는 엔진을 그쪽에 양보해요
          G.deepK = k; grPaintProg(G);
          let o;
          const mineK = (k % 2 === 0 ? 'w' : 'b') === G.side; // 상대 차례 자리는 후보 1개만 깊이 봐요(두 번째 후보는 1단계 결과를 그대로)
          try { o = await E.go(G.uci.slice(0, k), { depth: D, multipv: mineK ? 2 : 1, movetime: grCap(D, full) }); }
          catch (e) { if (!full) throw e; if (!alive()) break; FULL_BAD = true; down(); full = G.deepF = false; E = SF; k--; continue; } // 전체 엔진이 안 뜨면(메모리 부족 등) 가벼운 엔진으로 이어서
          if (!alive()) break; // 다음에 열면 이어서 봐요
          const old = G.ev[k]; G.ev[k] = grEv(o, k, D); if (full) G.ev[k].f = 1;
          if (!mineK) grKeepM2(G.ev[k], old, k);
          if (k % 4 === 3 || k === G.n) { grClassify(G); grPaint(G); }
          if (k % 12 === 11) grCachePut(G);
        }
        if (!alive()) { G.deepK = null; grCachePut(G); G.run = false; return; }
        G.deepK = null; grClassify(G);
        G.deep = {}; if (!(await grDeep(G, alive, D, E, full))) { G.run = false; return; }
      } finally { down(); } // 전체 엔진은 메모리를 많이 써서 다 쓰면 내려요
      G.deepAt = D; grCachePut(G); grFinish(G);
    }
  } catch (e) { G.err = engErr(e); }
  G.deepK = null; G.run = false;
  if (alive() && view === 'play') render();
}
function grKeepM2(n, o, k) { // 깊이 본 결과에 두 번째 후보가 없으면 앞 단계의 후보를 빌려요(최선과 겹치면 앞 단계의 최선을 두 번째로)
  if (n.m2 || !o) return;
  const c = o.m2 && o.m2.mv !== n.best ? o.m2 : o.best && o.best !== n.best ? { mv: o.best, v: o.v } : null;
  if (!c) return;
  const w = k % 2 === 0; // 백 차례면 두 번째 후보가 최선보다 높을 수 없어요(흑 차례는 반대)
  n.m2 = { mv: c.mv, v: w ? Math.min(c.v, n.v) : Math.max(c.v, n.v) };
}
function grEv(o, k, d) { // 엔진 결과 → 자리 평가. m2: 두 번째로 좋은 수(훌륭한 수·탁월한 수 판정용), d: 본 깊이
  const t = k % 2 === 0 ? 'w' : 'b', m2 = o.multi && o.multi[1] && o.multi[1].move ? o.multi[1] : null;
  return { v: evNum(o, t), best: o.best, pv: (o.pv || []).slice(0, 5), m2: m2 ? { mv: m2.move, v: evNum(m2, t) } : null, d };
}
function grFinish(G) { // 결과를 기록에 반영: 봇 대국 정확도, 사다리 정확도 별, 내 실수 문제, 배운 수순에서 벗어난 수
  if (G.key && P.bg && P.bg[G.key]) { P.bg[G.key].acc = G.acc[G.side]; if (ldAcc(G.key, G.acc[G.side])) G.ldStar = true; save(); }
  G.mxN = (G.mxN || 0) + mxAdd(G);
  G.slip = grBookSlip(G) || G.slip || null;
}
// 판마다 붙이는 짧은 이름(같은 판을 다시 열어도 한 번만 반영하려고)
const grSig = G => { let h = 5381; const t = G.side + G.sans.join(' '); for (let i = 0; i < t.length; i++) h = (h * 33 + t.charCodeAt(i)) >>> 0; return h.toString(36) + '.' + G.n; };
// 배운 오프닝에서 내가 먼저 책을 벗어났고 엔진도 그 수를 「부정확」 이하로 보면, 그 자리의 배운 수를 틀린 것처럼 오늘 복습에 다시 넣어요.
// 엔진이 괜찮다고 본 이탈(우수·좋은 수 등)은 그냥 둬요. 판마다 한 번만(P.slip에 기록, 오래된 것부터 지워 150개까지).
function grBookSlip(G) {
  const i = G.bookN || 0;
  if (!G.cls || i < 2 || i >= G.n || (i % 2 === 0 ? 'w' : 'b') !== G.side || !GR_BAD.has(G.cls[i])) return null;
  P.slip = P.slip || {};
  const sig = grSig(G);
  if (P.slip[sig]) return P.slip[sig].t || null;
  const g = new Chess(); for (let j = 0; j < i; j++) g.move(G.sans[j]);
  const key = posKey(g), played = strip(G.sans[i]), hits = [];
  for (const L of LINES) {
    if (!P.learned[L.id] || L.side !== G.side) continue;
    const h = new Chess();
    for (let p = 0; p < L.base.length; p++) {
      if (posKey(h) === key) { if ((p % 2 === 0 ? 'w' : 'b') === L.side && strip(L.base[p].san) !== played) hits.push({ L, p }); break; }
      if (!h.move(L.base[p].san)) break;
    }
  }
  if (!hits.length) return null;
  for (const x of hits) { addMiss(x.L.id, x.p); if (lvOf(x.L.id, x.p) > 1) setLv(x.L.id, x.p, 1); sched(x.L.id, x.p, false); }
  const x = hits[0], t = '배운 「' + x.L.title + '」 수순에서 벗어났어요. 배운 수 ' + numLabel(x.p, x.L.base[x.p].san) + ', 실전 수 ' + numLabel(i, G.sans[i]) + '(' + GRC[G.cls[i]].t + '). 배운 수를 오늘의 복습에 다시 넣었어요.';
  P.slip[sig] = { d: today(), t };
  const ks = Object.keys(P.slip); if (ks.length > 150) ks.sort((a, b) => P.slip[a].d - P.slip[b].d).slice(0, ks.length - 150).forEach(k => delete P.slip[k]);
  save();
  return t;
}
// 내 실수·놓침·큰 실수 자리만 후보 3개로 다시 봐서(깊이 dep), 문제로 낼 때 정답으로 칠 수를 정해요
async function grDeep(G, alive, dep, E, full) {
  for (let i = 0; i < G.n; i++) {
    const c = G.cls[i];
    if ((i % 2 === 0 ? 'w' : 'b') !== G.side || !GR_SERIOUS.has(c)) continue;
    const mw = v => G.side === 'w' ? wpOf(v) : 100 - wpOf(v);
    if (mw(G.ev[i].v) < 12) continue; // 이미 거의 진 자리의 실수는 문제로 내지 않아요
    const o = await (E || SF).go(G.uci.slice(0, i), { depth: dep, multipv: 3, movetime: grCap(dep, full) });
    if (!alive()) return false;
    const M = o.multi.filter(x => x && x.move), w = x => mw(evNum(x, G.side));
    if (!M.length || M[0].move === G.uci[i]) continue;
    const top = w(M[0]), ok = M.filter(x => w(x) >= top - 3 && x.move !== G.uci[i]).map(x => x.move);
    G.ev[i].best = M[0].move; G.ev[i].pv = (o.pv || []).slice(0, 5);
    G.deep[i] = { ok };
  }
  return true;
}
// 등급 매기기(체스닷컴 방식): 둔 수 때문에 내 기대 점수(이길 가능성, 0~100)가 얼마나 줄었는지(%p)로 정해요.
// 최선 = 엔진의 첫 수, 우수 ≤2, 좋은 수 ≤5, 부정확 ≤10, 실수 ≤20, 큰 실수 >20. 손실은 lichess 곡선과 완만한 곡선(wpFlat) 중 큰 쪽이에요.
// 특별한 등급: 탁월한 수(기물을 내주는 최선급의 수), 훌륭한 수(다른 수면 형세가 한 단계 나빠지는 수), 놓침(상대가 준, 형세를 바꿀 기회를 돌려준 수)
// 국면 나누기(lichess 방식을 단순하게): 중반 = 큰 기물(퀸·룩·비숍·나이트)이 모두 10개 이하가 되거나, 어느 한쪽 첫 줄(백 1단·흑 8단)에 기물이 4개보다 적어진 자리.
// 늦어도 15수째부터는 중반으로 봐요(책 수순이 더 길면 책 끝까지는 오프닝). 끝내기 = 큰 기물이 6개 이하가 된 자리.
function grPhases(G, bookN, m) {
  const g = new Chess(), big = { q: 1, r: 1, b: 1, n: 1 };
  let mid = null, end = null;
  for (let i = 0; i <= m; i++) {
    if (i > 0) g.move(G.sans[i - 1]);
    let mm = 0, r1 = 0, r8 = 0;
    for (const f of FILES) for (let r = 1; r <= 8; r++) { const p = g.get(f + r); if (!p) continue; if (big[p.type]) mm++; if (r === 1 && p.color === 'w') r1++; if (r === 8 && p.color === 'b') r8++; }
    if (mid == null && (mm <= 10 || r1 < 4 || r8 < 4)) mid = i;
    if (end == null && mm <= 6) { end = i; break; }
  }
  const cap = Math.max(bookN, 30);
  mid = Math.min(mid == null ? m : mid, cap, m); end = end == null ? m : Math.max(end, mid);
  return { mid, end };
}
function grClassify(G) {
  const B = bookPos(), h = new Chess(), cls = [], acc = { w: [], b: [] }, accP = [], cnt = { w: {}, b: {} }, sac = {};
  const mw = (v, c) => c === 'w' ? wpOf(v) : 100 - wpOf(v), mf = (v, c) => c === 'w' ? wpFlat(v) : 100 - wpFlat(v); // c 쪽 기대 점수
  const band = x => x >= 70 ? 2 : x > 30 ? 1 : 0; // 형세: 이기는 판(70 이상, 대략 +2.3 이상) · 비슷한 판 · 지는 판(30 이하)
  const mateOf = (v, c) => { const x = c === 'w' ? v : -v; return x > 9000 ? 10000 - x : null; }; // c 쪽이 몇 수 만에 메이트할 수 있는지(없으면 null, 0 = 이미 메이트)
  const mate = {};
  let book = true, bookN = 0, opening = '', last = null;
  for (let i = 0; i < G.n && G.ev[i + 1]; i++) {
    const c = i % 2 === 0 ? 'w' : 'b', legal = h.moves().length, e = G.ev[i];
    const mv = h.move(G.sans[i]);
    const a = mw(e.v, c), z = mw(G.ev[i + 1].v, c), d = Math.max(0, a - z, mf(e.v, c) - mf(G.ev[i + 1].v, c)), bk = book && B.at.get(posKey(h));
    let k;
    if (bk) { k = 'book'; bookN = i + 1; opening = bk.t; }
    else {
      book = false;
      const alt = e.m2 ? mw(e.m2.v, c) : null; // 두 번째로 좋은 수를 뒀다면
      const top = G.uci[i] === e.best || (e.m2 && G.uci[i] === e.m2.mv && a - alt <= .5);
      if (legal === 1) k = 'forced';
      else {
        k = top ? 'best' : d <= 2 ? 'exc' : d <= 5 ? 'good' : d <= 10 ? 'inacc' : d <= 20 ? 'mist' : 'blun';
        if (k === 'best' || k === 'exc') {
          const t = z >= 45 && (alt == null ? a < 90 : alt < 90) ? grSacOf(h, mv) : null; // 둔 뒤 나쁘지 않고, 이 수가 아니면 확실히 이기는 판이 아닐 때만
          if (t) { k = 'brill'; sac[i] = t; }
          // 훌륭한 수: 다른 수(두 번째로 좋은 수)를 두면 형세가 한 단계 나빠지는, 거의 하나뿐인 수. 단순히 되잡는 수는 빼요.
          else if (k === 'best' && alt != null && a - alt >= 10 && band(alt) < band(a) && !(last && last.captured && last.to === mv.to)) k = 'great';
        }
        if (GR_BAD.has(k) && i > 0) { // 놓침: 상대의 직전 수로 내 형세가 한 단계 좋아졌는데, 이 수로 원래 형세(또는 그 아래)로 돌아갔을 때
          const p0 = band(mw(G.ev[i - 1].v, c));
          if (band(a) > p0 && (band(z) === p0 || band(z) < p0 && k !== 'blun')) k = 'miss'; // 원래보다도 나빠진 큰 실수는 큰 실수로 둬요
        }
        // 메이트: 이기는 메이트는 이길 가능성(100%)으로는 차이가 안 나서 따로 봐요. 연습이 되도록 엄격하게.
        //   5수 안의 메이트가 있었는데 이 수 뒤로 메이트가 없어지면 → 놓침(여전히 이기는 판일 때. 형세까지 무너지면 원래 등급)
        //   3수 안의 메이트가 있었는데 더 오래 걸리는 메이트로 갔으면 → 부정확(메이트는 그대로지만 더 빠른 길이 있었어요)
        const mb = mateOf(e.v, c), ma = mateOf(G.ev[i + 1].v, c);
        if (mb != null && mb > 0 && mb <= 5 && !top) {
          if (ma == null) { if (band(z) === 2) k = 'miss'; mate[i] = { n: mb, lost: true }; }
          else if (mb <= 3 && ma > mb - 1) { if (!GR_BAD.has(k)) k = 'inacc'; mate[i] = { n: mb, lost: false, m: ma + 1 }; }
        }
      }
    }
    cls.push(k); last = mv;
    const ac = d <= 0 ? 100 : Math.max(0, Math.min(100, 103.1668100711649 * Math.exp(-0.04354415386753951 * d) - 2.166924740191411));
    acc[c].push(ac); accP[i] = ac;
    const cc = k === 'forced' ? 'best' : k; cnt[c][cc] = (cnt[c][cc] || 0) + 1;
  }
  // 정확도는 lichess와 같은 방식이에요. 판이 크게 흔들린 수(그 수 앞뒤 기대 점수의 표준편차, 두 곡선 중 큰 쪽)일수록 무게를 더 줘서 평균을 내고(0.5~12),
  // 조화평균(큰 실수 하나에 크게 깎임)과 반씩 섞어요. 수마다의 손실은 위와 같이 두 곡선 중 큰 쪽이에요.
  const m = cls.length, ws = Math.max(2, Math.min(8, Math.floor(m / 10)));
  const sd = a => { const u = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - u) * (y - u), 0) / a.length); };
  const W = [], F = []; for (let i = 0; i <= m; i++) { W.push(wpOf(G.ev[i].v)); F.push(wpFlat(G.ev[i].v)); }
  const score = (c, lo = 0, hi = m) => { // lo~hi: 국면별 정확도를 낼 때 그 범위의 수만
    let sw = 0, sa = 0, n = 0, inv = 0;
    for (let i = lo; i < hi; i++) {
      if ((i % 2 === 0 ? 'w' : 'b') !== c) continue;
      const s0 = Math.max(0, i - ws + 2), w = Math.max(.5, Math.min(12, sd(W.slice(s0, s0 + ws)), sd(F.slice(s0, s0 + ws))));
      sw += w; sa += accP[i] * w; n++; inv += 1 / Math.max(1, accP[i]);
    }
    if (!n) return null;
    return Math.round((sa / sw + n / inv) / 2 * 10) / 10;
  };
  const ph = grPhases(G, bookN, m), cuts = [0, ph.mid, ph.end, m];
  ph.acc = { w: [0, 1, 2].map(j => score('w', cuts[j], cuts[j + 1])), b: [0, 1, 2].map(j => score('b', cuts[j], cuts[j + 1])) };
  Object.assign(G, { cls, cnt, bookN, opening, sac, mate, ph, acc: { w: score('w'), b: score('b') } });
}
// 한 수에 대한 해설: 본문과, 추천 수·엔진 수순 한 줄
function grSay(G, i) {
  const c = G.cls[i], mine = (i % 2 === 0 ? 'w' : 'b') === G.side, e = G.ev[i], f = G.ev[i + 1];
  const best = e && e.best ? grSans(G, i, [e.best])[0] : '', rf = f && f.best ? grSans(G, i + 1, [f.best])[0] : '';
  const prevBad = i > 0 && GR_SERIOUS.has(G.cls[i - 1] || '');
  let t;
  if (c === 'book') t = '배운 오프닝 수순에 있는 수예요.' + (i === G.bookN - 1 && G.opening ? ' 여기까지 「' + G.opening + '」 수순이에요.' : '');
  else if (c === 'forced') t = '둘 수 있는 수가 이것 하나뿐이었어요.';
  else if (c === 'brill') t = '탁월한 수예요! ' + ({ n: '나이트를', b: '비숍을', r: '룩을', q: '퀸을' }[G.sac && G.sac[i]] || '기물을') + ' 내주는데, 엔진도 이 수가 가장 좋다고 봐요.' + (rf ? ' 상대의 가장 좋은 대응은 ' + rf + '예요.' : '');
  else if (c === 'great') t = prevBad ? (mine ? '훌륭한 수예요! 상대의 실수를 정확하게 응징했어요. 다른 수로는 이 기회를 살리기 어려웠어요.' : '실수를 정확하게 응징한 훌륭한 수예요.') : '훌륭한 수예요! 이 자리에서 거의 하나뿐인 좋은 수였어요. 다른 수를 두면 형세가 한 단계 나빠져요.';
  else if (c === 'best') t = prevBad ? (mine ? '상대의 실수를 놓치지 않은 최선의 수예요.' : '실수를 정확하게 응징한 수예요.') : (mine ? '엔진이 고른 최선의 수예요.' : '최선의 수예요.');
  else if (c === 'exc') t = '우수한 수예요. 최선은 아니지만 차이가 거의 없어요.';
  else if (c === 'good') t = '괜찮은 수예요. 판이 나빠지지는 않았지만 더 정확한 수가 있었어요.';
  else if (c === 'inacc') t = '조금 아쉬운 수예요. 더 나은 수가 있었어요.';
  else if (c === 'miss') t = '놓친 수예요. 바로 앞에서 상대가 실수해서 형세가 좋아졌는데, 이 수로 원래대로 돌아갔어요.' + (best ? ' 여기서는 ' + best + '로 기회를 살릴 수 있었어요.' : '');
  else t = (c === 'blun' ? '큰 실수예요.' : '실수예요.') + (prevBad ? ' 상대의 실수를 이용할 기회였는데 놓쳤어요.' : '') + (rf ? ' 이 수 뒤에 상대의 좋은 대응은 ' + rf + '예요.' : '');
  const mt = G.mate && G.mate[i];
  if (mt) t = mt.lost ? '메이트를 놓쳤어요. 여기서 ' + mt.n + '수 만에 메이트할 수 있었는데, 이 수로 메이트가 없어졌어요. ' + (c === 'miss' ? '판은 아직 이기고 있지만 ' : '판도 나빠졌어요. ') + '「메이트 찾아 두기」로 메이트를 찾아보세요.'
    : '메이트로 가는 길은 그대로지만, 더 빠른 ' + mt.n + '수 메이트가 있었어요(이 수로는 ' + mt.m + '수). 「메이트 찾아 두기」로 가장 빠른 메이트를 찾아보세요.';
  if (i === G.bookN && i > 0 && c !== 'book') {
    const g = new Chess(); for (let j = 0; j < i; j++) g.move(G.sans[j]);
    const nx = bookPos().next.get(posKey(g)), alt = nx ? [...nx].slice(0, 2).map(x => x[0] + '(' + x[1] + ')').join(', ') : '';
    t = '여기서 배운 수순을 벗어났어요.' + (mine && alt ? ' 책의 수는 ' + alt + '예요.' : '') + ' ' + t;
  }
  let sub = '';
  if (!/book|forced|brill|great/.test(c) && !(c === 'best' && G.uci[i] === (e && e.best))) sub = (best ? '추천 <b>' + esc(best) + '</b>' : '') + (e && e.pv && e.pv.length > 1 ? '<span>' + esc(grPv(G, i, e.pv)) + '</span>' : '');
  return { t, sub };
}
const grK = () => S.viewPly == null ? S.gr.n : Math.min(S.gr.n, S.viewPly);
function grProgVal(G) { // 진행 글자와 비율: 1단계(빠르게) 또는 2단계(깊게)
  if (G.deepK != null) return { t: '더 깊이 보는 중(깊이 ' + grDeepD() + (G.deepF ? ' · 전체 엔진' : '') + ')', n: G.deepK, p: G.deepK / (G.n + 1) };
  return { t: '엔진이 판을 다시 보는 중', n: G.ev.length, p: G.ev.length / (G.n + 1) };
}
function grProgHtml(G) {
  const v = grProgVal(G);
  return '<div class="grprog"><span><span id="grProgT">' + v.t + '</span> <b id="grProgN">' + v.n + ' / ' + (G.n + 1) + '</b></span><span class="track"><i id="grProgBar" style="width:' + Math.round(v.p * 100) + '%"></i></span></div>';
}
function grTopHtml(k) {
  const G = S.gr, s = G.side === 'w' ? 1 : -1;
  if (G.tr) return grTryHtml(G);
  if (G.err) return '<div class="grc"><p class="grsay">' + esc(G.err) + '</p></div>';
  if (G.sum) return grSumHtml(G);
  if (G.alt) return grAltHtml(G);
  if (k === 0) return '<div class="grc"><p class="grsay">처음 자리예요. 「다음」을 누르면 첫 수부터 한 수씩 볼 수 있어요.</p><div class="grbtns"><button class="btn" type="button" data-gsum="show">요약 보기</button></div></div>';
  const i = k - 1, c = G.cls && G.cls[i], mine = (i % 2 === 0 ? 'w' : 'b') === G.side, f = G.ev[k];
  const say = c ? grSay(G, i) : null;
  return '<div class="grc"><div class="grh">' + (c ? '<span class="gbadge g-' + c + '">' + grIcon(c) + '</span>' : '<span class="gbadge wait">…</span>') +
    '<b class="mono">' + esc(numLabel(i, G.sans[i])) + '</b>' + (c ? '<span class="gcl g-' + c + '">' + GRC[c].t + '</span>' : '') +
    '<span class="gwho">' + (mine ? '내 수' : esc(G.oppShort)) + '</span>' + (f ? '<span class="gev">' + evText(f.v * s) + '</span>' : '') +
    '<button class="grsumb" type="button" data-gsum="show">요약</button></div>' +
    '<p class="grsay">' + (say ? esc(say.t) : '엔진이 아직 이 수를 보는 중이에요.') + '</p>' + (say && say.sub ? '<p class="grsub">' + say.sub + '</p>' : '') +
    grMoveBtns(G, k) + (!G.done && !G.err ? grProgHtml(G) : '') + '</div>';
}
// 수 해설 아래 버튼: 최선 수순 보기, 다시 두기(메이트면 메이트 찾기)
function grMoveBtns(G, k) {
  const i = k - 1, c = G.cls && G.cls[i], e = G.ev[i];
  const alt = c && !/best|book|forced|brill|great/.test(c) && e && e.best && e.pv && e.pv.length, tr = grCanTry(G, i);
  if (!alt && !tr) return '';
  return '<div class="grbtns">' + (alt ? '<button class="btn" type="button" data-galt="' + k + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + GRIC.show + '</svg>최선 수 보기</button>' : '') +
    (tr ? '<button class="btn grtry" type="button" data-gtry="' + k + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + GRIC.retry + '</svg>' + (G.mate && G.mate[i] ? '메이트 찾기' : '다시 두기') + '</button>' : '') + '</div>';
}
// 요약: 정확도, 코치 한마디(어디까지 책대로, 흐름이 가장 크게 바뀐 내 수), 국면별 정확도, 리뷰 시작
const grPhC = a => a >= 90 ? 'best' : a >= 80 ? 'exc' : a >= 70 ? 'good' : a >= 55 ? 'inacc' : a >= 40 ? 'mist' : 'blun';
function grSumHtml(G) {
  // 「리뷰 시작」·「다음 실수」는 아래 막대에 있어요(요약 칸이 판 아래 한 화면에 들어오도록 버튼을 따로 두지 않아요)
  if (!G.done) return '<div class="grc sum">' + grProgHtml(G) + '<p class="grsay">분석이 끝나면 정확도와 수마다 평가가 나와요. 지금도 아래 「리뷰 시작」으로 한 수씩 볼 수 있어요.</p></div>';
  const me = G.side, m = G.cnt[me], bad = (m.mist || 0) + (m.miss || 0) + (m.blun || 0), mw = v => me === 'w' ? wpOf(v) : 100 - wpOf(v);
  let worst = -1, wd = 0;
  G.cls.forEach((c, i) => { if ((i % 2 === 0 ? 'w' : 'b') !== me || !GR_BAD.has(c) || !G.ev[i + 1]) return; const d = mw(G.ev[i].v) - mw(G.ev[i + 1].v); if (d > wd) { wd = d; worst = i; } });
  let t = G.opening ? '「' + G.opening + '」 ' + Math.ceil(G.bookN / 2) + '수째까지 책대로 뒀어요. ' : '';
  t += m.brill ? '탁월한 수가 ' + m.brill + '번 나왔어요! ' : m.great ? '훌륭한 수가 ' + m.great + '번 나왔어요. ' : '';
  t += worst >= 0 && GR_SERIOUS.has(G.cls[worst]) ? '흐름이 가장 크게 바뀐 내 수는 ' + numLabel(worst, G.sans[worst]) + '(' + GRC[G.cls[worst]].t + ')예요. 실수·놓침·큰 실수 ' + bad + '곳을 함께 짚어 볼게요.'
    : bad ? '실수·놓침·큰 실수 ' + bad + '곳을 함께 짚어 볼게요.' : worst >= 0 ? '큰 실수 없이 잘 뒀어요. 조금 아쉬운 수만 몇 개 있어요.' : '큰 실수 없이 잘 뒀어요.';
  const PH = ['오프닝', '중반', '끝내기'], pa = (G.ph && G.ph.acc && G.ph.acc[me]) || [], cuts = G.ph ? [0, G.ph.mid, G.ph.end, G.cls.length] : [];
  const allBook = j => { for (let i = cuts[j]; i < cuts[j + 1]; i++) if ((i % 2 === 0 ? 'w' : 'b') === me && G.cls[i] !== 'book') return false; return true; };
  const phase = PH.map((n, j) => { const a = pa[j]; if (a == null) return '<div class="none"><span>' + n + '</span><b>–</b></div>'; const c = allBook(j) ? 'book' : grPhC(a); return '<div><span>' + n + '</span><b><i class="gbadge sm g-' + c + '">' + grIcon(c) + '</i>' + fmtAcc(a) + '</b></div>'; }).join('');
  return '<div class="grc sum"><div class="gracc"><div><b>' + fmtAcc(G.acc[me]) + '</b><span>내 정확도</span></div><div><b>' + fmtAcc(G.acc[oppC(me)]) + '</b><span>' + esc(G.oppShort) + '</span></div></div>' +
    (G.deepK != null ? grProgHtml(G) : '') + '<p class="grsay">' + esc(t) + '</p>' + (G.ph ? '<div class="grph" aria-label="국면별 내 정확도">' + phase + '</div>' : '') +
    '</div>';
}
// 최선 수순 보기: 내가 둔 수 대신 엔진의 수순을 판에 한 수씩(G.alt = { i: 몇 번째 수, n: 몇 수까지 보여 줄지 })
function grAltGame() {
  const G = S.gr, A = G.alt, g = new Chess(), pv = G.ev[A.i].pv;
  for (let j = 0; j < A.i; j++) g.move(G.sans[j]);
  for (let j = 0; j < A.n && j < pv.length; j++) { const u = pv[j]; if (!g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' })) break; }
  return g;
}
function grAltHtml(G) {
  const A = G.alt, e = G.ev[A.i], s = G.side === 'w' ? 1 : -1, sans = grSans(G, A.i, e.pv);
  const line = sans.map((x, j) => { const p = A.i + j, num = p % 2 === 0 ? (p / 2 + 1) + '.' : j === 0 ? Math.floor(p / 2) + 1 + '...' : ''; return '<button type="button" class="' + (j < A.n ? 'on' : '') + (j === A.n - 1 ? ' cur' : '') + '" data-galtn="' + (j + 1) + '">' + num + esc(x) + '</button>'; }).join('');
  return '<div class="grc alt"><div class="grh"><span class="gbadge g-best">' + grIcon('best') + '</span><b>최선 수순</b><span class="gwho">' + esc(numLabel(A.i, G.sans[A.i])) + ' 대신</span><span class="gev">' + evText(e.v * s) + '</span></div>' +
    '<div class="grline mono">' + line + '</div><p class="grsay">엔진이 고른 수순이에요. 「다음」으로 한 수씩 이어 보고, 수를 눌러 그 자리로 갈 수 있어요.</p>' +
    '<div class="grbtns"><button class="btn" type="button" data-galtx="1"><svg viewBox="0 0 24 24" aria-hidden="true">' + GRIC.prev + '</svg>내 수로 돌아가기</button></div></div>';
}
function grAltStart(k) { const G = S.gr, e = G.ev[k - 1]; if (!e || !e.pv || !e.pv.length) return; G.alt = { i: k - 1, n: 0 }; S.viewPly = k - 1; grAltGo(1); }
function grAltStop() { const G = S.gr; if (!G.alt) return; const k = G.alt.i + 1; G.alt = null; S.viewPly = k >= G.n ? null : k; renderBoardOnly(); navSync(); }
function grAltGo(n) { // n수까지 보여 줘요(한 수 앞이면 움직임과 소리)
  const G = S.gr, A = G.alt, pv = G.ev[A.i].pv; n = Math.max(1, Math.min(pv.length, n));
  if (n === A.n + 1) { const g = grAltGame(), u = pv[A.n], r = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' }); if (r) { S.anim = [{ from: r.from, to: r.to }]; snd(g.in_checkmate() ? 'mate' : g.in_check() ? 'check' : r.captured ? 'cap' : 'move', r.color !== G.side); } }
  A.n = n; renderBoardOnly(); navSync();
}
function grSumShow() { const G = S.gr; G.sum = true; G.alt = null; S.viewPly = null; renderBoardOnly(); navSync(); }
function grStartReview() { const G = S.gr; G.sum = false; G.alt = null; S.viewPly = 0; viewStep(1); }
// 평가 그래프: 내 쪽이 아래에서 차오르는 면적(내가 이길 가능성). 실수 자리에 점, 지금 보는 자리에 세로줄.
function grGraphHtml() {
  const G = S.gr, W = Math.max(1, G.n), mw = v => G.side === 'w' ? wpOf(v) : 100 - wpOf(v);
  if (G.ev.length < 2) return '<div class="grgraph" id="grGraph"></div>';
  let d = 'M0,100'; G.ev.forEach((e, i) => { d += ' L' + i + ',' + (100 - mw(e.v)).toFixed(1); }); d += ' L' + (G.ev.length - 1) + ',100 Z';
  const dots = (G.cls || []).map((c, i) => (GR_BAD.has(c) || GR_GLOW.has(c)) && G.ev[i + 1] ? '<i class="gdot g-' + c + ((i % 2 === 0 ? 'w' : 'b') === G.side ? ' me' : '') + '" style="left:' + ((i + 1) / W * 100).toFixed(2) + '%;top:' + (100 - mw(G.ev[i + 1].v)).toFixed(1) + '%"></i>' : '').join('');
  return '<div class="grgraph ' + G.side + '" id="grGraph" role="img" aria-label="평가 그래프. 누르면 그 수로 가요"><svg viewBox="0 0 ' + W + ' 100" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '"/><line x1="0" y1="50" x2="' + W + '" y2="50"/></svg>' + dots + '<i class="gcur" id="grCur"></i></div>';
}
function grSideHtml() {
  const G = S.gr;
  if (!G.done) return '<p class="grnote">' + (G.err ? esc(G.err) : '분석이 끝나면 정확도와 수마다 평가가 나와요. 내 실수는 「내 실수 다시 풀기」 문제로 담아 둬요.') + '</p>';
  const me = G.side, op = oppC(me), row = c => '<tr><td><span class="gbadge sm g-' + c + '">' + grIcon(c) + '</span>' + GRC[c].t + '</td><td>' + (G.cnt[me][c] || 0) + '</td><td>' + (G.cnt[op][c] || 0) + '</td></tr>';
  const lg = GR_ORDER.concat('forced').map(c => '<li><span class="gbadge sm g-' + c + '">' + grIcon(c) + '</span><span><b>' + GRC[c].t + '</b> ' + GRC[c].d + '</span></li>').join('');
  let h = '<div class="grsum"><table class="grt"><thead><tr><th></th><th>나</th><th>' + esc(G.oppShort) + '</th></tr></thead><tbody><tr><td>정확도</td><td><b>' + fmtAcc(G.acc[me]) + '</b></td><td><b>' + fmtAcc(G.acc[op]) + '</b></td></tr>' + GR_ORDER.filter(c => !GR_GLOW.has(c) && c !== 'miss' || G.cnt[me][c] || G.cnt[op][c]).map(row).join('') + '</tbody></table>' +
    '<details class="grlegend"><summary>평가 단계 보기</summary><p>%p는 수를 둔 쪽의 「이길 가능성」(비기면 절반)이 그 수 때문에 줄어든 양이에요. 이미 크게 이기거나 지고 있는 판에서 기물을 흘리는 수도 놓치지 않게, 두 가지 기준으로 재서 더 엄격한 쪽을 써요. 형세는 이길 가능성 70% 이상(대략 +2.3 이상)이면 이기는 판, 30% 이하면 지는 판이에요.</p><ul>' + lg + '</ul></details></div>';
  const keys = G.cls.map((c, i) => ({ c, i, mine: (i % 2 === 0 ? 'w' : 'b') === me })).filter(x => x.mine ? GR_BAD.has(x.c) || GR_GLOW.has(x.c) : x.c === 'blun' || x.c === 'brill');
  const s = me === 'w' ? 1 : -1;
  if (keys.length) h += '<div class="grkeys"><b>주요 장면</b>' + keys.map(x => '<button type="button" class="grk" data-grk="' + (x.i + 1) + '"><span class="gbadge sm g-' + x.c + '">' + grIcon(x.c) + '</span><b class="mono">' + esc(numLabel(x.i, G.sans[x.i])) + '</b><span>' + (x.mine ? '' : esc(G.oppShort) + '의 ') + GRC[x.c].t + ' · ' + evText(G.ev[x.i].v * s) + ' → ' + evText(G.ev[x.i + 1].v * s) + '</span></button>').join('') + '</div>';
  if (G.slip) h += '<p class="grnote">' + esc(G.slip) + '</p>';
  if (G.mxN) h += '<p class="grnote">내 실수 ' + G.mxN + '곳을 「내 실수 다시 풀기」 문제로 담았어요. 내일부터 오늘의 복습에 섞여 나와요.</p>';
  return h;
}
function renderGR() {
  const G = S.gr;
  let st = '';
  G.sans.forEach((san, i) => {
    if (i % 2 === 0) st += '<span class="no">' + (i / 2 + 1) + '.</span>';
    const c = G.cls && G.cls[i], sym = c && (GR_BAD.has(c) || GR_GLOW.has(c)) ? GRC[c].s : '';
    st += '<span class="mv' + (((i % 2 === 0) ? 'w' : 'b') === G.side ? ' mine' : '') + (c ? ' gc-' + c : '') + '" data-k="' + i + '">' + esc(san) + (sym ? '<i class="gs">' + sym + '</i>' : '') + '</span>';
  });
  const ib = (id, ic, t, cls) => '<button class="btn ib' + (cls ? ' ' + cls : '') + '" id="' + id + '" type="button"><svg viewBox="0 0 24 24" aria-hidden="true">' + ic + '</svg><span>' + t + '</span></button>';
  const back = S.mode === 'gr' ? (S.grBackLabel || '나가기') : '대국 결과로';
  $app.innerHTML = '<div class="play-wrap grw"><div class="mhead"><button class="mback" id="mback" type="button" aria-label="뒤로">←</button><b>복기 · ' + esc(G.opp) + '</b><span class="stamp">복기</span></div>' +
    '<button class="back" id="back" type="button">← ' + esc(back) + '</button>' +
    '<div class="play"><div class="boardcol">' + grGraphHtml() +
    diagramHtml('board', G.flip ? oppC(G.side) : G.side, false) + navWrap('<div class="strip" id="strip" aria-label="기보">' + st + '</div>') +
    '<div class="grtop" id="grTop" aria-live="polite">' + grTopHtml(grK()) + '</div></div>' +
    '<div class="sheetcol">' + grSideHtml() + '<div class="controls bar grbar">' + (G.tr ? ib('gtHint', GRIC.hint, '힌트') + ib('gtShow', GRIC.show, '정답 보기') + ib('gtStop', GRIC.stop, '그만하기', 'big') + ib('grFlip', GRIC.flip, '판 뒤집기')
      : ib('grPrev', GRIC.prev, '이전') + ib('grNext', GRIC.next, '다음', 'big') + ib('grMist', GRIC.mist, '다음 실수') + ib('grFlip', GRIC.flip, '판 뒤집기')) + '</div></div></div></div>';
  renderBoardOnly(); bindBoard(); // 판 입력은 「다시 둬 보기」 때만 받아요
  const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
  on('mback', grClose); on('back', grClose);
  on('grPrev', () => G.alt ? (G.alt.n > 1 ? grAltGo(G.alt.n - 1) : grAltStop()) : viewStep(grK() - 1));
  on('grNext', () => G.alt ? grAltGo(G.alt.n + 1) : G.sum ? grStartReview() : viewStep(grK() + 1));
  on('grMist', grNextMist);
  on('grFlip', () => { G.flip = !G.flip; render(); });
  grBindGraph();
  $app.querySelectorAll('[data-grk]').forEach(b => b.onclick = () => { if (!G.tr) grJump(+b.dataset.grk); });
  const top = document.getElementById('grTop');
  if (top) top.onclick = e => { // 아래 해설 칸의 버튼들
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.gtry) { G.alt = null; grTryStart(+b.dataset.gtry); }
    else if (b.dataset.gsum === 'start') grStartReview();
    else if (b.dataset.gsum === 'mist') { G.sum = false; G.alt = null; S.viewPly = 0; grNextMist(); }
    else if (b.dataset.gsum === 'show') grSumShow();
    else if (b.dataset.galt) grAltStart(+b.dataset.galt);
    else if (b.dataset.galtn) grAltGo(+b.dataset.galtn);
    else if (b.dataset.galtx) grAltStop();
  };
  on('gtHint', grTryHint); on('gtShow', grTryShow); on('gtStop', grTryStop);
  grSync();
}
function grJump(k) { // 멀리 건너뛸 때(움직임 없이 그 자리로)
  S.gr.sum = false; S.gr.alt = null;
  S.viewPly = k >= S.gr.n ? null : Math.max(0, k); renderBoardOnly(); navSync();
}
function grNextMist() { // 지금 자리 뒤의 내 부정확·실수·놓침·큰 실수로(끝이면 처음부터 다시)
  const G = S.gr; if (!G.cls) return;
  if (G.sum) { G.sum = false; S.viewPly = 0; } G.alt = null;
  const list = G.cls.map((c, i) => (i % 2 === 0 ? 'w' : 'b') === G.side && GR_BAD.has(c) ? i + 1 : 0).filter(Boolean);
  if (!list.length) { grSync(); const t = document.querySelector('#grTop .grsay'); if (t) t.textContent = '내 수에는 부정확한 수가 없어요. 잘 뒀어요!'; return; }
  const k = grK(), nx = list.find(x => x > k) || list[0];
  if (nx === k + 1) viewStep(nx); else grJump(nx);
}
function grBindGraph() {
  const el = document.getElementById('grGraph'); if (!el) return;
  el.onclick = e => { if (S.gr.tr) return; const r = el.getBoundingClientRect(); grJump(Math.max(1, Math.round((e.clientX - r.left) / r.width * Math.max(1, S.gr.n)))); };
}
// 지금 보는 수에 맞춰 위 해설, 그래프 세로줄, 기보 표시, 버튼 상태를 맞춰요(navSync가 불러요)
function grSync() {
  const G = S.gr, k = grK();
  const t = document.getElementById('grTop'); if (t) t.innerHTML = grTopHtml(k);
  const c = document.getElementById('grCur'); if (c) { c.style.left = (k / Math.max(1, G.n) * 100) + '%'; c.hidden = !!G.sum; }
  const st = document.getElementById('strip');
  if (st) {
    st.querySelectorAll('.mv.view').forEach(e => e.classList.remove('view'));
    const e = k > 0 && !G.sum && st.querySelector('[data-k="' + (k - 1) + '"]');
    if (e) { e.classList.add('view'); st.scrollLeft = e.offsetLeft - st.clientWidth / 2; } else st.scrollLeft = 0;
  }
  const p = document.getElementById('grPrev'), x = document.getElementById('grNext');
  // 요약에서는 「다음」이 「리뷰 시작」, 최선 수순을 볼 때는 그 수순 안에서 앞뒤로
  if (p) p.disabled = G.sum || (!G.alt && k <= 0);
  if (x) { x.disabled = G.alt ? G.alt.n >= G.ev[G.alt.i].pv.length : !G.sum && k >= G.n; const sp = x.querySelector('span'); if (sp) sp.textContent = G.sum ? '리뷰 시작' : '다음'; }
  $app.querySelectorAll('[data-grk]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.grk === k));
}
// 분석 중: 화면 전체를 다시 그리지 않고 진행 표시·등급만 바꿔요
function grPaintProg(G) {
  if (!S || S.gr !== G || view !== 'play') return;
  const n = document.getElementById('grProgN'), b = document.getElementById('grProgBar'), c = document.getElementById('grCardTxt'), t = document.getElementById('grProgT'), v = grProgVal(G);
  if (!n && G.deepK != null && G.on && G.sum) { const top = document.getElementById('grTop'); if (top) top.innerHTML = grTopHtml(grK()); } // 2단계가 막 시작했을 때 진행 줄을 넣어요
  if (n) n.textContent = v.n + ' / ' + (G.n + 1);
  if (t) t.textContent = v.t;
  if (b) b.style.width = Math.round(v.p * 100) + '%';
  if (c) c.innerHTML = grCardTxt();
}
function grPaint(G) {
  if (!S || S.gr !== G || view !== 'play') return;
  grPaintProg(G);
  if (!G.on) return;
  const gr = document.getElementById('grGraph'); if (gr) { gr.outerHTML = grGraphHtml(); grBindGraph(); }
  const st = document.getElementById('strip');
  if (st) st.querySelectorAll('[data-k]').forEach(e => { const i = +e.dataset.k, c = G.cls[i]; if (!c) return; e.className = e.className.replace(/ ?gc-\w+/g, '') + ' gc-' + c; const o = e.querySelector('.gs'); if (o) o.remove(); if (GR_BAD.has(c) || GR_GLOW.has(c)) e.insertAdjacentHTML('beforeend', '<i class="gs">' + GRC[c].s + '</i>'); });
  grSync();
}
/* ---------- 다시 둬 보기(체스닷컴의 Retry): 실수한 자리에서 내가 다시 두고, 엔진이 받아 줘요 ----------
   G.tr = { at: 몇 번째 수 자리(0부터), g: 그 자리의 판(여기서 이어 둬요), line: 그 뒤로 둔 수(UCI), side: 내 색,
            state: 'you'(내 차례) | 'think'(엔진이 보는 중), pre: 지금 자리 평가 { v(흰 기준), best }, mate: 처음에 메이트가 있었으면 그 수,
            msg: { k: 'ask'|'ok'|'bad'|'wait'|'done', t }, tries, sel, targets, last, badge, arrow, hint }
   내 수 판정: 이기는 메이트가 있으면 가장 빠른 메이트(같은 수 이하)만 정답. 아니면 복기와 같은 기준으로 손실 2%p 이하(최선·우수)면 정답.
   정답이면 엔진이 가장 좋은 수로 받아 주고, 메이트가 날 때까지(메이트 연습) 또는 내가 그만할 때까지 이어서 둬요.
   틀리면 그 수를 보여 주고 잠깐 뒤 되돌려요. 엔진은 가벼운 엔진 깊이 14(빠르게 받아 주려고), 그동안 깊게 보기는 쉬어요. */
const GT_DEPTH = 14;
function grCanTry(G, i) { // 내 수 중 더 좋은 수가 있던 자리(부정확·실수·놓침·큰 실수, 메이트를 놓친 자리)
  return !!G.done && (i % 2 === 0 ? 'w' : 'b') === G.side && !!G.cls && (GR_BAD.has(G.cls[i]) || !!(G.mate && G.mate[i])) && !!G.ev[i] && !!G.ev[i].best;
}
async function grTryEval(G, T, line) { // 다시 둬 보기 판의 자리 평가(흰 기준)
  const o = await SF.go(G.uci.slice(0, T.at).concat(line), { depth: GT_DEPTH });
  return { v: evNum(o, (T.at + line.length) % 2 === 0 ? 'w' : 'b'), best: o.best };
}
function grTryStart(k) {
  const G = S.gr, i = k - 1; if (!grCanTry(G, i)) return;
  const g = new Chess(); for (let j = 0; j < i; j++) g.move(G.sans[j]);
  const h = g.history({ verbose: true }), s = G.side === 'w' ? 1 : -1, x = G.ev[i].v * s, mate = x > 9000 ? 10000 - x : null;
  G.tr = { at: i, g, line: [], side: G.side, state: 'you', pre: { v: G.ev[i].v, best: G.ev[i].best }, mate, tries: 0, good: 0, last: h[h.length - 1] || null,
    msg: { k: 'ask', t: (mate ? '여기서 ' + mate + '수 만에 메이트할 수 있어요. 찾아서 둬 보세요! 상대는 엔진이 가장 끈질기게 받아요.' : '실제로는 ' + G.sans[i] + '를 뒀어요. 더 좋은 수를 찾아서 둬 보세요. 맞히면 엔진이 받아 주고, 이어서 더 둘 수 있어요.') } };
  S.viewPly = i; render();
}
function grTryStop() { const G = S.gr; if (!G || !G.tr) return; const k = G.tr.at + 1; G.tr = null; S.viewPly = k; render(); }
function grTryPaint() {
  const t = document.getElementById('grTop'); if (t) t.innerHTML = grTopHtml(grK());
  renderBoardOnly();
}
function grTryHtml(G) {
  const T = G.tr, n = T.at + T.line.length, turn = n % 2 === 0 ? '흰' : '검은';
  const ic = { ok: 'g-best', bad: 'g-mist', done: 'g-great', wait: 'wait', ask: 'g-try' }[T.msg.k] || 'g-try';
  return '<div class="grc try"><div class="grh"><span class="gbadge ' + ic + '">' + ({ ok: '✓', bad: '✕', done: '!', wait: '…' }[T.msg.k] || '↺') + '</span><b>' + (T.mate ? '메이트 찾아 두기' : '다시 둬 보기') + '</b>' +
    '<span class="gwho">' + (Math.floor(n / 2) + 1) + '수째 · ' + turn + ' 차례</span>' + (T.good ? '<span class="gev">맞힌 수 ' + T.good + '</span>' : '') + '</div><p class="grsay">' + esc(T.msg.t) + '</p></div>';
}
function grTryTap(sq) {
  const T = S.gr && S.gr.tr; if (!T || T.state !== 'you') return;
  if (T.sel && T.targets && T.targets.includes(sq)) return grTryMove(T.sel, sq);
  const p = T.g.get(sq);
  if (p && p.color === T.g.turn() && p.color === T.side) { T.sel = sq; T.targets = T.g.moves({ square: sq, verbose: true }).map(m => m.to); }
  else { T.sel = null; T.targets = null; }
  renderBoardOnly();
}
async function grTryMove(from, to) {
  const G = S.gr, T = G && G.tr; if (!T || T.state !== 'you') return;
  const r = T.g.move({ from, to, promotion: 'q' }); T.sel = null; T.targets = null;
  if (!r) { renderBoardOnly(); return; }
  const u = r.from + r.to + (r.promotion || ''), prevLast = T.last, s = T.side === 'w' ? 1 : -1, me = S, alive = () => S === me && G.tr === T;
  T.last = r; T.badge = null; T.arrow = null; T.hint = null; S.anim = [{ from: r.from, to: r.to }]; mvSnd(r);
  T.state = 'think'; T.msg = { k: 'wait', t: r.san + ' · 엔진이 보는 중…' }; grTryPaint();
  try {
    const mated = T.g.in_checkmate();
    const post = mated ? { v: 10000 * s } : T.g.moves().length ? await grTryEval(G, T, T.line.concat(u)) : { v: 0 };
    if (!alive()) return;
    const vb = T.pre.v * s, va = post.v * s, mb = vb > 9000 ? 10000 - vb : null, ma = va > 9000 ? 10000 - va : null;
    const lossOf = (x, y) => Math.max(0, wpOf(x) - wpOf(y), wpFlat(x) - wpFlat(y)); // 복기와 같은 기준(내 기준 값으로)
    let ok, why = '';
    if (mb != null) { ok = ma != null && ma <= mb - 1; if (!ok) why = ma != null ? '메이트는 이어지지만 더 빠른 길이 있어요(이 수로는 ' + (ma + 1) + '수).' : '이 수로는 메이트가 없어져요.'; }
    else { ok = u === T.pre.best || lossOf(vb, va) <= 2; if (!ok) why = '평가가 ' + evText(vb) + '에서 ' + evText(va) + '로 내려가요.'; }
    if (!ok) {
      T.tries++; T.badge = { sq: r.to, kind: 'bad' }; T.msg = { k: 'bad', t: '아쉬워요 · ' + r.san + '. ' + why + ' 다른 수를 찾아보세요.' + (T.tries >= 2 ? ' 막히면 「힌트」를 눌러 보세요.' : '') }; grTryPaint();
      await new Promise(res => setTimeout(res, 1100)); if (!alive()) return;
      T.g.undo(); T.last = prevLast; T.badge = null; T.state = 'you'; grTryPaint(); return;
    }
    T.line.push(u); T.good++; T.tries = 0; T.badge = { sq: r.to, kind: 'ok' };
    const head = mated ? '메이트! ' : u === T.pre.best ? '정답이에요! 엔진이 고른 최선의 수예요. ' : '좋아요! 최선만큼 좋은 수예요. ';
    if (mated || !T.g.moves().length) { T.state = 'done'; T.msg = { k: 'done', t: head + (mated ? (T.mate ? T.mate + '수 메이트를 찾았어요. ' : '') + '「그만하기」로 복기로 돌아가요.' : '더 둘 수 있는 수가 없어요(비김).') }; grTryPaint(); return; }
    T.msg = { k: 'wait', t: head + '상대가 생각하는 중…' }; grTryPaint();
    const o = await SF.go(G.uci.slice(0, T.at).concat(T.line), { depth: GT_DEPTH }); if (!alive()) return;
    const rr = o.best ? T.g.move({ from: o.best.slice(0, 2), to: o.best.slice(2, 4), promotion: o.best[4] || 'q' }) : null;
    if (!rr) { T.state = 'done'; T.msg = { k: 'done', t: head }; grTryPaint(); return; }
    T.line.push(o.best); T.last = rr; T.badge = null; S.anim = [{ from: rr.from, to: rr.to }]; mvSnd(rr);
    if (!T.g.moves().length) { T.state = 'done'; T.msg = { k: 'done', t: head + '상대가 ' + rr.san + '로 받아 판이 끝났어요.' }; grTryPaint(); return; }
    T.pre = await grTryEval(G, T, T.line); if (!alive()) return;
    T.state = 'you'; T.msg = { k: 'ok', t: head + '상대는 ' + rr.san + '로 받았어요. ' + (T.mate ? '메이트까지 이어서 둬 보세요.' : '이어서 더 둬 보거나 「그만하기」를 누르세요.') };
    grTryPaint();
  } catch (e) { if (alive()) { T.state = 'you'; T.msg = { k: 'bad', t: engErr(e) }; grTryPaint(); } }
}
function grTryHint() { // 1번: 움직일 기물 칸을 밝혀요. 한 번 더: 정답 보기와 같아요
  const T = S.gr && S.gr.tr; if (!T || T.state !== 'you' || !T.pre.best) return;
  if (T.hint) return grTryShow();
  T.hint = [T.pre.best.slice(0, 2)]; T.msg = { k: 'ask', t: '밝게 표시한 기물을 움직여 보세요.' }; grTryPaint();
}
function grTryShow() {
  const T = S.gr && S.gr.tr; if (!T || T.state !== 'you' || !T.pre.best) return;
  const b = T.pre.best, g = new Chess(); for (const x of T.g.history()) g.move(x);
  const r = g.move({ from: b.slice(0, 2), to: b.slice(2, 4), promotion: b[4] || 'q' });
  T.hint = [b.slice(0, 2)]; T.arrow = { from: b.slice(0, 2), to: b.slice(2, 4) }; T.msg = { k: 'ask', t: '정답은 ' + (r ? r.san : b) + '예요. 화살표대로 둬 보세요.' }; grTryPaint();
}
// 대국이 끝난 화면의 복기 카드
function grCardTxt() {
  const G = S.gr;
  if (!G) return '';
  if (G.err) return esc(G.err);
  if (!G.done) return '엔진이 판을 다시 보는 중… ' + G.ev.length + ' / ' + (G.n + 1);
  if (G.deepK != null) return '더 깊이 보는 중(깊이 ' + grDeepD() + (G.deepF ? ' · 전체 엔진' : '') + ')… ' + G.deepK + ' / ' + (G.n + 1) + '<br>지금도 「복기」로 볼 수 있어요. 다 보면 평가가 조금 바뀔 수 있어요.';
  const m = G.cnt[G.side];
  return '내 정확도 <b>' + fmtAcc(G.acc[G.side]) + '</b>' + (m.brill ? ' · 탁월 ' + m.brill : '') + (m.great ? ' · 훌륭 ' + m.great : '') + ' · 부정확 ' + (m.inacc || 0) + ' · 실수 ' + (m.mist || 0) + (m.miss ? ' · 놓침 ' + m.miss : '') + ' · 큰 실수 ' + (m.blun || 0) + '<br>「복기」를 누르면 한 수씩 평가를 보여 줘요.';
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
