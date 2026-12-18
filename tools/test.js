// 올리기 전에 도는 가벼운 점검(엔진·브라우저 없이 node만으로).  사용: node tools/test.js   (npm test 도 같아요)
// 1) 규칙 엔진: 알려진 국면의 '둘 수 있는 수 개수'(perft)  2) 봇 세기 표  3) 복기 등급 매기기(메이트 놓침, 탁월한 수, 정확도)
// 하나라도 틀리면 끝에 '실패 N건'을 찍고 종료 코드 1로 끝나요(올리기 스크립트가 거기서 멈춰요).
const fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
let fail = 0, ok = 0;
const check = (name, cond, info) => { if (cond) ok++; else { fail++; console.log('실패:', name, info === undefined ? '' : info); } };

// 1) 규칙 엔진
const Chess = new Function(rd('engine.js') + '\nreturn Chess;')();
const PERFT = [[undefined, 3, 8902], ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', 3, 97862],
  ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', 4, 43238], ['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', 3, 9467],
  ['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', 3, 62379]];
for (const [f, d, n] of PERFT) { const r = new Chess(f).perft(d); check('perft ' + (f || '시작 자리') + ' 깊이 ' + d, r === n, r + ' ≠ ' + n); }
{ const g = new Chess(); for (const m of ['e4', 'e5', 'Qh5', 'Nc6', 'Bc4', 'Nf6', 'Qxf7#']) g.move(m); check('메이트 판정', g.in_checkmate()); }

// 2) 봇 세기: 레이팅이 오를수록 생각 범위(T)는 좁아지고 엉뚱한 수(u)는 줄어야 해요
const BOT = new Function('Chess', 'LINES', rd('bot.js') + '\nreturn BOT;')(Chess, []);
let prev = null;
for (let r = 200; r <= 2200; r += 100) {
  const w = BOT.weakAt(r);
  if (prev) check('봇 세기 ' + r, w.T <= prev.T + 1e-9 && w.u <= prev.u + 1e-9, JSON.stringify([prev, w]));
  prev = w;
}

// 3) 복기 등급: gamereview.js를 실제 앱과 같은 코드로 불러서, 엔진 평가값을 직접 넣어 시험해요
const stub = 'const FILES = "abcdefgh"; const PVAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 }; const PREF = {}; let S = null;' +
  'const LINES = []; function posKey(g) { return g.turn(); }';
const R = new Function('Chess', stub + rd('gamereview.js') + '\nreturn { grClassify, grSacOf, grNew };')(Chess);
const game = (sans, side, evs) => { const G = R.grNew({ sans: sans.split(' '), side, opp: '시험', src: 'pgn' }); G.ev = evs.map(v => ({ v, best: null, pv: [], m2: null })); R.grClassify(G); return G; };
const M = n => 10000 - n; // 흰이 n수 만에 메이트(흰 기준 값)
{ // 1수 메이트(Qxf7#)를 두지 않은 Qf3: 메이트를 놓친 것으로 표시
  const G = game('e4 e5 Bc4 Nc6 Qh5 Nf6 Qf3', 'w', [30, 30, 30, 30, 30, 30, M(1), -250]);
  check('메이트 놓침 표시', G.mate[6] && G.mate[6].lost && G.mate[6].n === 1, JSON.stringify(G.mate));
  check('메이트 놓침 + 형세 무너짐 = 큰 실수', G.cls[6] === 'blun', G.cls[6]);
}
{ // 메이트 놓쳤지만 여전히 크게 이기면 '놓침'
  const G = game('e4 e5 Bc4 Nc6 Qh5 Nf6 Qf3', 'w', [30, 30, 30, 30, 30, 30, M(2), 1500]);
  check('메이트 놓침 + 여전히 이김 = 놓침', G.cls[6] === 'miss', G.cls[6]);
}
{ // 2수 메이트가 있었는데 둔 뒤에도 2수 메이트(전체 3수) → 부정확
  const G = game('e4 e5 Bc4 Nc6 Qh5 Nf6 Qf3', 'w', [30, 30, 30, 30, 30, 30, M(2), M(2)]);
  check('더 느린 메이트 = 부정확', G.cls[6] === 'inacc' && G.mate[6] && !G.mate[6].lost, G.cls[6] + ' ' + JSON.stringify(G.mate));
}
{ // 메이트를 가장 빨리 이어 가는 수(2수 → 둔 뒤 1수)는 표시하지 않아요
  const G = game('e4 e5 Bc4 Nc6 Qh5 Nf6 Qf3', 'w', [30, 30, 30, 30, 30, 30, M(2), M(1)]);
  check('가장 빠른 메이트는 표시 없음', !G.mate[6], JSON.stringify(G.mate));
}
{ // 정확도: 손실이 없으면 100, 큰 실수가 하나 있으면 크게 깎여요
  const z = game('e4 e5 Nf3 Nc6 Bc4 Bc5', 'w', [30, 30, 30, 30, 30, 30, 30]);
  check('손실 없으면 정확도 100', z.acc.w === 100 && z.acc.b === 100, JSON.stringify(z.acc));
  const b = game('e4 e5 Nf3 Nc6 Bc4 Bc5', 'w', [30, 30, 30, 30, 30, -300, -300]);
  check('큰 실수 하나면 정확도 70 아래', b.acc.w < 70 && b.cls[4] === 'blun', JSON.stringify(b.acc) + ' ' + b.cls[4]);
}
{ // 탁월한 수 찾기: 모피의 오페라 게임 16.Qb8+ (퀸을 내줌)
  const g = new Chess(); 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7'.split(' ').forEach(m => g.move(m));
  const mv = g.move('Qb8+'); check('희생 찾기: Qb8+는 퀸을 내주는 수', R.grSacOf(g, mv) === 'q');
  const h = new Chess(); 'e4 e5 Nf3 Nc6'.split(' ').forEach(m => h.move(m));
  const m2 = h.move('Bc4'); check('희생 아님: 그냥 전개한 Bc4', R.grSacOf(h, m2) === null);
}
console.log(fail ? '실패 ' + fail + '건 (통과 ' + ok + '건)' : '모두 통과 (' + ok + '건)');
process.exit(fail ? 1 : 0);
