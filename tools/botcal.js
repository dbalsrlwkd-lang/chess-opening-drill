// 봇 세기 보정: 봇끼리 대국을 시켜 각 봇의 레이팅을 잽니다(앱 밖, 개발용).
// 사용: node tools/botcal.js <작업이름> <판 수> "<선수A>" "<선수B>" ...
//   선수: sf:1400 (엔진 레이팅 제한) / w:T,u (직접 약화, 예 w:140,0.04) / app:800 (앱의 그 레이팅 봇 그대로)
//   선수 목록의 이웃끼리, 그리고 한 칸 건너 이웃끼리 짝지어 각 짝마다 <판 수>판(색 번갈아)을 둡니다.
// 결과는 tools/botcal-<작업이름>.json 에 판마다 한 줄씩 쌓입니다. 정리는 tools/botfit.js.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const rd = f => fs.readFileSync(path.join(root, 'src', f), 'utf8');
const ctx = {};
new Function('ctx', rd('engine.js') + ';' + rd('openings.js') + ';' + rd('extra.js') + `
  LINES.forEach(L => { const E = EXTRA[L.id] || {}; L.base = L.moves; L.dev = E.dev || []; });
  ctx.Chess = Chess; ctx.LINES = LINES;`)(ctx);
global.Chess = ctx.Chess; global.LINES = ctx.LINES;
const BOT = new Function(rd('bot.js') + ';return BOT;')();

const SFPATH = process.env.SF || path.join(root, 'node_modules/stockfish/bin/stockfish-19-lite-single.js');
function makeSF() {
  const e = require(SFPATH)();
  let job = null, ready = null;
  e.listener = l => {
    if (l === 'uciok' && ready) { const r = ready; ready = null; r(); return; }
    if (!job) return;
    let m;
    if (l.startsWith('info ')) {
      if (/ (upper|lower)bound/.test(l)) return;
      const k = (m = / multipv (\d+)/.exec(l)) ? +m[1] : 1;
      if (!(m = / score (cp|mate) (-?\d+)/.exec(l))) return;
      const pv = l.indexOf(' pv ') > 0 ? l.split(' pv ')[1].split(' ') : [];
      job.out.multi[k - 1] = { cp: m[1] === 'cp' ? +m[2] : null, mate: m[1] === 'mate' ? +m[2] : null, move: pv[0] || null };
      if (k === 1) { job.out.cp = job.out.multi[0].cp; job.out.mate = job.out.multi[0].mate; }
    } else if (l.startsWith('bestmove')) { const j = job; job = null; const b = l.split(' ')[1]; j.out.best = b && b !== '(none)' ? b : null; j.res(j.out); }
  };
  const boot = new Promise(r => { ready = r; setTimeout(() => e.processCommand('uci'), 50); });
  let chain = Promise.resolve();
  return function go(moves, o) {
    o = o || {};
    const run = () => boot.then(() => new Promise(res => {
      job = { res, out: { multi: [], best: null, cp: null, mate: null } };
      e.processCommand('setoption name UCI_LimitStrength value ' + (o.elo ? 'true' : 'false'));
      if (o.elo) e.processCommand('setoption name UCI_Elo value ' + o.elo);
      e.processCommand('setoption name MultiPV value ' + (o.multipv || 1));
      e.processCommand('position startpos' + (moves.length ? ' moves ' + moves.join(' ') : ''));
      e.processCommand('go ' + (o.depth ? 'depth ' + o.depth : o.nodes ? 'nodes ' + o.nodes : 'movetime ' + (o.movetime || 300)));
    }));
    const p = chain.then(run, run); chain = p.catch(() => {}); return p;
  };
}
const go = makeSF();
const uciOf = g => g.history({ verbose: true }).map(m => m.from + m.to + (m.promotion || ''));
function player(spec) {
  const [k, v] = spec.split(':');
  if (k === 'sf') return { name: spec, o: { rating: +v, sf: +v } };
  if (k === 'app') return { name: spec, o: { rating: +v } };
  const [T, u] = v.split(',').map(Number);
  return { name: spec, o: { rating: 1000, weak: { T, u } } };
}
function posKey(g) { let k = g.turn(); for (const f of 'abcdefgh') for (let r = 1; r <= 8; r++) { const p = g.get(f + r); k += p ? (p.color === 'w' ? p.type.toUpperCase() : p.type) : '-'; } return k; }
async function play(W, B) {
  const g = new Chess(), seen = {};
  let quiet = 0;
  for (;;) {
    if (!g.moves().length) return g.in_checkmate() ? (g.turn() === 'w' ? 0 : 1) : .5;
    const k = posKey(g); seen[k] = (seen[k] || 0) + 1; if (seen[k] >= 3) return .5;
    if (quiet >= 100) return .5;
    const rest = []; for (const f of 'abcdefgh') for (let r = 1; r <= 8; r++) { const p = g.get(f + r); if (p && p.type !== 'k') rest.push(p.type); }
    if (!rest.length || (rest.length === 1 && 'bn'.includes(rest[0]))) return .5;
    if (g.history().length >= 220) { // 너무 길면 엔진 판정
      const o = await go(uciOf(g), { depth: 12 }); const v = o.mate != null ? (o.mate > 0 ? 9999 : -9999) : o.cp; const w = g.turn() === 'w' ? v : -v;
      return w > 200 ? 1 : w < -200 ? 0 : .5;
    }
    const P = g.turn() === 'w' ? W : B;
    const c = await BOT.choose(go, g, P.o);
    if (!c) throw new Error('no move');
    const r = g.move(c.mv.san);
    quiet = r.captured || r.piece === 'p' ? 0 : quiet + 1;
  }
}
(async () => {
  const [job, nStr, ...specs] = process.argv.slice(2), n = +nStr;
  const out = path.join(__dirname, 'botcal-' + job + '.json');
  const ps = specs.map(player), pairs = [];
  for (let i = 0; i < ps.length; i++) for (const d of [1, 2]) if (ps[i + d]) pairs.push([ps[i], ps[i + d]]);
  if (process.env.ONLY_ADJ) pairs.splice(0, pairs.length, ...ps.slice(1).map((p, i) => [ps[i], p]));
  for (const [A, B] of pairs) {
    let s = 0;
    for (let i = 0; i < n; i++) {
      const aw = i % 2 === 0, res = await play(aw ? A : B, aw ? B : A), a = aw ? res : 1 - res;
      s += a; fs.appendFileSync(out, JSON.stringify({ a: A.name, b: B.name, s: a }) + '\n');
    }
    console.log(A.name, 'vs', B.name, (s / n * 100).toFixed(0) + '%', '(' + n + '판)');
  }
  process.exit(0);
})();
