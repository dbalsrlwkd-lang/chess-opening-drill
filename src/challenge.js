/* ---------- 봇 사다리 · 오프닝 이름 맞히기 ----------
   build.js가 gamereview.js 바로 뒤에, app.js 안의 같은 표시 자리(__REVIEW__)에 끼워 넣어요. 그래서 app.js의 S, P, render 등을 그대로 써요.
   이 파일 맨 위에서는 함수와 상수만 정의하고, app.js의 상수를 읽는 코드를 바로 실행하지 말 것. */

/* 봇 사다리: 400부터 한 단계씩 이겨서 올라가요. 맨 위는 최강 엔진.
   P.ld[레이팅] = { s: [이김, 도움 없이 이김, 정확도 80 이상으로 이김], p: 둔 판, w: 이긴 판 }. 바로 아래 단계를 한 번 이기면 열려요.
   세 번째 별은 판이 끝난 뒤 엔진 복기 분석이 끝나야 매겨져요(gamereview.js grRun → ldAcc). */
const ldSteps = () => BOT.RATINGS.concat([BOT.MAX]);
const ldOf = r => (P.ld && P.ld[r]) || { s: [false, false, false], p: 0, w: 0 };
const ldOpen = i => i === 0 || ldOf(ldSteps()[i - 1]).s[0];
const ldStarCount = () => ldSteps().reduce((a, r) => a + ldOf(r).s.filter(Boolean).length, 0);
const starHtml = s => '<span class="stars" aria-label="별 ' + s.filter(Boolean).length + '개">' + s.map(x => '<i class="' + (x ? 'on' : '') + '">★</i>').join('') + '</span>';
function ldNow() { const st = ldSteps(); let i = 0; while (i < st.length - 1 && ldOf(st[i]).s[0]) i++; return i; } // 아직 못 이긴 첫 단계
function ldMark(r, k) { P.ld = P.ld || {}; const o = P.ld[r] = ldOf(r); if (o.s[k]) return false; o.s = o.s.slice(); o.s[k] = true; return true; }
function ldRecord() { // botRecord에서 불러요: 사다리 판 결과를 반영
  const r = S.bot.rating, st = ldSteps(), i = st.indexOf(r);
  P.ld = P.ld || {}; const o = P.ld[r] = ldOf(r); o.p = (o.p || 0) + 1;
  const out = { r, i, win: S.sp.res === 1, opened: false };
  if (out.win) { o.w = (o.w || 0) + 1; out.opened = ldMark(r, 0) && i < st.length - 1; if (!S.sp.assist) ldMark(r, 1); }
  return out;
}
function ldAcc(key, acc) { // 복기 분석이 끝나면: 사다리에서 이긴 판의 정확도가 80 이상이면 세 번째 별
  const x = P.bg && P.bg[key];
  if (!x || !x.ld || x.res !== 1 || acc == null || acc < 80) return false;
  return ldMark(x.r, 2);
}
function ldTalk() { // 판이 끝난 화면의 사다리 한 줄
  const l = S.sp.ld; if (!l) return '';
  const st = ldSteps(), s = ldOf(l.r).s;
  let t = '봇 사다리 ' + (l.i + 1) + '단계 ' + starHtml(s) + ' · ';
  if (!l.win) t += '다시 도전해 보세요.';
  else t += l.opened ? '통과! ' + (l.i + 2) + '단계(' + BOT.label(st[l.i + 1]) + ')가 열렸어요.' : '이겼어요.';
  if (l.win && !s[2]) t += S.gr && !S.gr.done && !S.gr.err ? ' 정확도 별은 복기 분석이 끝나면 매겨져요.' : ' 정확도 80 이상으로 이기면 별이 하나 더 생겨요.';
  if (S.gr && S.gr.ldStar) t += ' 정확도 별도 받았어요!';
  return '<div class="sched">' + t + '</div>';
}
function startLadder(i) { const st = ldSteps(); if (!ldOpen(i)) return; startBot(PREF.botSide, { rating: st[i], ladder: true }); }
function renderLadder() {
  const st = ldSteps(), now = ldNow(), total = st.length * 3;
  let h = '<button class="back" id="back" type="button">← 봇과 두기</button><div class="bots ladder"><div class="fhead"><h1>봇 사다리</h1><p class="muted">400부터 한 단계씩 이겨서 올라가요 · 별 <b>' + ldStarCount() + '</b> / ' + total + '</p></div>' +
    '<p class="bdesc">단계마다 별이 세 개예요. 이기기, 도움 없이 이기기, 정확도 80 이상으로 이기기(판이 끝난 뒤 복기 분석으로 매겨요). 한 번 이기면 다음 단계가 열려요.</p>';
  h += '<h3 class="sheet-h">시간 제한</h3><div class="seg sm tcs">' + TCS.map(m => '<button type="button" data-btc="' + m[0] + '" aria-selected="' + (PREF.botTC === m[0]) + '">' + m[1] + '</button>').join('') + '</div>' +
    '<h3 class="sheet-h">내 색</h3><div class="seg sm">' + [['w', '백'], ['b', '흑'], ['r', '아무 색']].map(m => '<button type="button" data-bs="' + m[0] + '" aria-selected="' + (PREF.botSide === m[0]) + '">' + m[1] + '</button>').join('') + '</div>';
  h += '<ol class="ldlist">' + st.map((r, i) => i).reverse().map(i => {
    const r = st[i], o = ldOf(r), open = ldOpen(i), cur = i === now && !o.s[0];
    return '<li><button type="button" class="ldstep' + (cur ? ' cur' : '') + (open ? '' : ' lock') + '" data-ld="' + i + '"' + (open ? '' : ' disabled aria-disabled="true"') + '>' +
      '<span class="ldno">' + (i + 1) + '단계</span>' + botFace({ rating: r }, 'sm') + '<b>' + BOT.label(r) + '</b>' +
      (open ? starHtml(o.s) + '<small>' + (o.p ? o.p + '판 ' + o.w + '승' : cur ? '도전!' : '') + '</small>' : '<small class="lk">잠김</small>') + '</button></li>';
  }).join('') + '</ol>';
  $app.innerHTML = h + '</div>';
  const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
  const set = (k, v) => { PREF[k] = v; savePref(); renderLadder(); };
  on('back', () => go('bots'));
  $app.querySelectorAll('[data-btc]').forEach(b => b.onclick = () => set('botTC', b.dataset.btc));
  $app.querySelectorAll('[data-bs]').forEach(b => b.onclick = () => set('botSide', b.dataset.bs));
  $app.querySelectorAll('[data-ld]').forEach(b => b.onclick = () => startLadder(+b.dataset.ld));
  const c = $app.querySelector('.ldstep.cur'); if (c) c.scrollIntoView({ block: 'center' });
}

/* 오프닝 이름 맞히기: 판을 보고 어떤 오프닝인지 네 개 중에 골라요. 10문제.
   오프닝마다 다른 오프닝에는 나오지 않는 첫 자리(그 오프닝만의 자리)를 문제로 내요. 보기는 첫 수가 같은 오프닝에서 먼저 골라요.
   함정 수순과, 같은 오프닝을 반대편에서 본 것(예: 런던 상대하기)은 문제로 내지 않아요. P.nq = { best, n, ok } */
const NQ_NAME = {
  'italian-w': '이탈리안 게임', 'italian-w-2n': '투 나이츠 디펜스', 'scotch-w': '스카치 게임', 'ruy-w': '루이 로페즈', 'italian-w-main': '지우오코 피아노',
  'evans-w': '에번스 갬빗', 'fourknights-w': '포 나이츠 게임', 'kg-w': '킹스 갬빗', 'sicilian-b': '시실리안: 드래곤', 'french-b': '프렌치: 어드밴스 변화', 'caro-b': '카로칸: 클래시컬 변화',
  'scandi-b': '스칸디나비안 디펜스', 'qgd-b': '퀸즈 갬빗 거절', 'kid-b': '킹스 인디언 디펜스', 'london-w': '런던 시스템', 'vienna-w': '비엔나 게임', 'danish-w': '대니시 갬빗',
  'alapin-w': '시실리안: 알라핀 변화', 'petrov-b': '페트로프 디펜스', 'philidor-b': '필리도어 디펜스', 'pirc-b': '피르츠 디펜스', 'alekhine-b': '알레힌 디펜스',
  'colle-w': '콜레 시스템', 'catalan-w': '카탈란 오프닝', 'slav-b': '슬라브 디펜스', 'nimzo-b': '님조 인디언 디펜스', 'dutch-b': '더치 디펜스', 'qga-b': '퀸즈 갬빗 수락',
  'grunfeld-b': '그륀펠트 디펜스', 'english-w': '잉글리시 오프닝', 'reti-w': '레티 오프닝', 'kia-w': '킹스 인디언 어택', 'bird-w': '버드 오프닝', 'larsen-w': '라르센 오프닝',
  'najdorf-b': '시실리안: 나이도르프', 'schev-b': '시실리안: 스헤베닝언', 'benko-b': '벤코 갬빗', 'benoni-b': '모던 베노니', 'qid-b': '퀸즈 인디언 디펜스',
  'sveshnikov-b': '시실리안: 스베시니코프', 'taimanov-b': '시실리안: 타이마노프', 'acceldragon-b': '시실리안: 가속 드래곤', 'french-exch-b': '프렌치: 교환 변화',
  'french-tarr-b': '프렌치: 타라시 변화', 'caro-adv-b': '카로칸: 어드밴스 변화', 'tromp-w': '트롬포프스키 어택'
};
// 그 오프닝만의 첫 자리가 너무 일러 이름의 특징이 아직 안 보이면, 특징이 되는 수까지 더 보여 줘요(몇 수째까지).
const NQ_SHOW = { 'colle-w': 7, 'kia-w': 9, 'pirc-b': 6, 'danish-w': 5, 'fourknights-w': 6, 'qid-b': 6, 'nimzo-b': 6, 'sveshnikov-b': 10, 'schev-b': 10, 'taimanov-b': 10, 'caro-b': 8 };
let NQ = null, NQP = null;
function nqPool() { // 오프닝마다 그 오프닝에만 나오는 첫 자리(몇 수째인지)
  if (NQP) return NQP;
  const ls = LINES.filter(l => NQ_NAME[l.id]), seen = new Map(), keys = {};
  for (const L of ls) {
    const g = new Chess(); keys[L.id] = [];
    for (const m of L.base) { if (!g.move(m.san)) break; const k = posKey(g); keys[L.id].push(k); if (!seen.has(k)) seen.set(k, new Set()); seen.get(k).add(L.id); }
  }
  NQP = [];
  for (const L of ls) { const i = keys[L.id].findIndex(k => seen.get(k).size === 1); if (i >= 0) NQP.push({ id: L.id, ply: Math.min(keys[L.id].length, Math.max(i + 1, NQ_SHOW[L.id] || 0)) }); }
  return NQP;
}
function startNameQ() {
  const pool = shuffle(nqPool().slice()).slice(0, 10);
  NQ = { qs: pool.map(x => {
    const L = byId(x.id), fk = firstKey(L), others = nqPool().filter(y => y.id !== x.id && NQ_NAME[y.id] !== NQ_NAME[x.id]);
    const near = shuffle(others.filter(y => firstKey(byId(y.id)) === fk)), far = shuffle(others.filter(y => firstKey(byId(y.id)) !== fk));
    return { id: x.id, ply: x.ply, opts: shuffle([x.id].concat(near.concat(far).slice(0, 3).map(y => y.id))), ans: null, moves: false };
  }), i: 0, ok: 0 };
  go('nameq');
}
function renderNameQ() {
  if (!NQ) return startNameQ();
  const head = '<button class="back" id="back" type="button">← 오프닝</button>';
  if (NQ.i >= NQ.qs.length) { // 끝
    const st = P.nq = P.nq || { best: 0, n: 0, ok: 0 };
    if (!NQ.saved) { NQ.saved = true; NQ.newBest = NQ.ok > (st.best || 0); st.best = Math.max(st.best || 0, NQ.ok); st.n += NQ.qs.length; st.ok += NQ.ok; save(); snd('done'); }
    $app.innerHTML = head + '<div class="nameq done"><h1>오프닝 이름 맞히기</h1><p class="nqscore"><b>' + NQ.ok + '</b> / ' + NQ.qs.length + '</p><p class="muted">' + (NQ.newBest ? '최고 기록이에요!' : '최고 기록 ' + st.best + '점') + ' · 지금까지 ' + st.n + '문제 중 ' + st.ok + '문제를 맞혔어요.</p>' +
      '<ul class="nqlist">' + NQ.qs.map(q => '<li class="' + (q.ans === q.id ? 'ok' : 'bad') + '"><span>' + (q.ans === q.id ? '✓' : '✕') + '</span><button type="button" class="linkish" data-intro="' + q.id + '">' + esc(NQ_NAME[q.id]) + '</button></li>').join('') + '</ul>' +
      '<div class="nqbtns"><button class="btn primary" id="nqAgain" type="button">다시 하기</button><button class="btn" id="nqHome" type="button">오프닝으로</button></div></div>';
    const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
    on('back', () => go('home')); on('nqHome', () => go('home')); on('nqAgain', startNameQ);
    $app.querySelectorAll('[data-intro]').forEach(b => b.onclick = () => go('intro', b.dataset.intro));
    return;
  }
  const q = NQ.qs[NQ.i], L = byId(q.id), g = new Chess(); let last = null;
  const sans = L.base.slice(0, q.ply).map(m => m.san); for (const s of sans) last = g.move(s);
  const answered = q.ans != null, right = q.ans === q.id;
  let h = head + '<div class="nameq"><div class="nqhead"><b>오프닝 이름 맞히기</b><span>' + (NQ.i + 1) + ' / ' + NQ.qs.length + ' · 맞힌 문제 ' + NQ.ok + '</span></div>' +
    '<div class="nqboard">' + diagramHtml('nqb', L.side, false) + '</div>' +
    '<p class="nqq">이 자리는 어떤 오프닝일까요?<small>' + (L.side === 'w' ? '백' : '흑') + '을 아래에 두고 봤어요</small></p>' +
    (q.moves || answered ? '<p class="nqmv mono">' + sans.map((s, i) => i % 2 === 0 ? (i / 2 + 1) + '.' + s : s).join(' ') + '</p>' : '<button class="btn text nqshow" id="nqMoves" type="button">수순 보기</button>') +
    '<div class="nqopts">' + q.opts.map(id => '<button type="button" class="nqo' + (answered ? (id === q.id ? ' ok' : id === q.ans ? ' bad' : ' dim') : '') + '" data-nq="' + id + '"' + (answered ? ' disabled' : '') + '>' + esc(NQ_NAME[id]) + '</button>').join('') + '</div>';
  if (answered) h += '<div class="nqfb ' + (right ? 'ok' : 'bad') + '"><b>' + (right ? '정답!' : '아쉬워요. 정답은 ' + esc(NQ_NAME[q.id]) + '예요.') + '</b><p>' + esc((L.summary || '').split(/(?<=요\.)\s/)[0]) + '</p>' +
    '<div class="nqbtns"><button class="btn primary" id="nqNext" type="button">' + (NQ.i + 1 < NQ.qs.length ? '다음 문제' : '결과 보기') + '</button><button class="btn text" type="button" data-intro="' + q.id + '">이 오프닝 보기</button></div></div>';
  $app.innerHTML = h + '</div>';
  drawBoard(document.getElementById('nqb'), g, { orient: L.side, last });
  const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
  on('back', () => go('home'));
  on('nqMoves', () => { q.moves = true; renderNameQ(); });
  on('nqNext', () => { NQ.i++; renderNameQ(); window.scrollTo(0, 0); });
  $app.querySelectorAll('[data-nq]').forEach(b => b.onclick = () => { if (q.ans != null) return; q.ans = b.dataset.nq; if (q.ans === q.id) NQ.ok++; snd(q.ans === q.id ? 'ok' : 'bad'); renderNameQ(); });
  $app.querySelectorAll('[data-intro]').forEach(b => b.onclick = () => go('intro', b.dataset.intro));
}
