// 내부 검수(얕은 기물 계산): cont 의 내 수와 dev 의 정답·함께 정답이 기물을 잃지 않는지 점검
// 사용법: node tools/review-extra.js [깊이=2]
const fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const eng = rd('engine.js').replace("perft: function (d) {", "_legal: legal, _make: make, _unmake: unmake, _board: function(){return board}, _turn: function(){return turn}, _inCheck: inCheck,\n      perft: function (d) {");
const Chess = new Function(eng + ';return Chess;')();
const LINES = new Function(rd('openings.js') + ';return LINES;')();
const EXTRA = new Function(rd('extra.js') + ';return EXTRA;')();
const VAL = { p: 1, n: 3, b: 3.1, r: 5, q: 9, k: 0 };
function mat(g) { let s = 0; const b = g._board(); for (let i = 0; i < 64; i++) { const t = b[i]; if (t) s += (t.color === 'w' ? 1 : -1) * VAL[t.type]; } return s; }
function qs(g, a, b, side, d) { let stand = side * mat(g); if (d <= 0) return stand; if (stand >= b) return b; if (stand > a) a = stand;
  const ms = g._legal().filter(m => m.captured || m.promotion).sort((x, y) => VAL[y.captured || 'p'] - VAL[x.captured || 'p']);
  for (const m of ms) { g._make(m); const v = -qs(g, -b, -a, -side, d - 1); g._unmake(); if (v >= b) return b; if (v > a) a = v; } return a; }
function ab(g, d, a, b, side) { const ms = g._legal(); if (!ms.length) return g._inCheck(g._turn()) ? -1000 - d : 0; if (d === 0) return qs(g, a, b, side, 6);
  ms.sort((x, y) => (y.captured ? VAL[y.captured] : 0) - (x.captured ? VAL[x.captured] : 0));
  for (const m of ms) { g._make(m); const v = -ab(g, d - 1, -b, -a, -side); g._unmake(); if (v >= b) return b; if (v > a) a = v; } return a; }
const D = +process.argv[2] || 2;
function evalAfter(g, san) { const side = g.turn() === 'w' ? 1 : -1; const r = g.move(san); if (!r) return null; const v = -ab(g, D, -9999, 9999, -side); g.undo(); return v; }
const out = [];
for (const id in EXTRA) {
  const L = LINES.find(l => l.id === id), E = EXTRA[id];
  const g = new Chess(); L.moves.forEach(m => g.move(m.san));
  (E.cont || []).forEach((m, i) => {
    if (g.turn() === L.side) { const side = g.turn() === 'w' ? 1 : -1, v = evalAfter(g, m.san), best = ab(g, D + 1, -9999, 9999, side); if (best - v >= 1.4) out.push(['CONT', id, i, m.san, 'this=' + v.toFixed(1), 'best=' + best.toFixed(1)]); }
    g.move(m.san);
  });
  (E.dev || []).forEach((dv, k) => {
    const h = new Chess(); for (let i = 0; i < dv.at; i++) h.move(L.moves[i].san); h.move(dv.san);
    const side = h.turn() === 'w' ? 1 : -1, best = ab(h, D + 1, -9999, 9999, side);
    for (const s of [dv.reply].concat(dv.ok || [])) { const v = evalAfter(h, s); if (best - v >= 1.4) out.push(['DEV', id, k, dv.san + ' → ' + s, 'this=' + v.toFixed(1), 'best=' + best.toFixed(1)]); }
    for (const s in (dv.wrong || {})) { const v = evalAfter(h, s), main = evalAfter(h, dv.reply); if (/잃|무너|잡혀/.test(dv.wrong[s]) && main - v < 0.9) out.push(['WRONG-NO-LOSS', id, k, s, 'main=' + main.toFixed(1), 'this=' + v.toFixed(1)]); }
  });
}
for (const o of out) console.log(o.join(' | '));
console.log('flags', out.length);
