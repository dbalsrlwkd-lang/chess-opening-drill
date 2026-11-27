// 사용법: node tools/validate-extra.js   (src/ 를 직접 읽어 cont·dev·trans 를 검사)
const fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const Chess = new Function(rd('engine.js') + ';return Chess;')();
const LINES = new Function(rd('openings.js') + ';return LINES;')();
const EXTRA = new Function(rd('extra.js') + ';return EXTRA;')();
const strip = s => s.replace(/[+#!?]/g, '');
let bad = 0, nc = 0, nd = 0;
const err = (...a) => { bad++; console.log('BAD', ...a); };
for (const id in EXTRA) {
  const L = LINES.find(l => l.id === id); if (!L) { err('no line', id); continue; }
  const E = EXTRA[id];
  const g = new Chess(); L.moves.forEach(m => g.move(m.san));
  (E.cont || []).forEach((m, i) => { nc++; if (!m.note) err(id, 'cont note', i); const r = g.move(m.san); if (!r) { err(id, 'cont illegal', i, m.san, 'legal:', g.moves().join(' ')); throw 0; } if (r.san !== m.san) err(id, 'cont san', m.san, '→', r.san); });
  (E.dev || []).forEach((D, k) => {
    nd++;
    const h = new Chess(); for (let i = 0; i < D.at; i++) h.move(L.moves[i].san);
    const oppTurn = (D.at % 2 === 0 ? 'w' : 'b') !== L.side; if (!oppTurn) err(id, 'dev at is not opponent ply', k, D.at);
    if (strip(L.moves[D.at].san) === strip(D.san)) err(id, 'dev equals book', k);
    const r = h.move(D.san); if (!r) return err(id, 'dev illegal', k, D.san, 'legal:', h.moves().join(' '));
    if (r.san !== D.san) err(id, 'dev san', D.san, '→', r.san);
    const legal = h.moves();
    for (const s of [D.reply].concat(D.ok || [], Object.keys(D.wrong || {}))) if (!legal.includes(s)) err(id, 'reply/ok/wrong not legal or SAN differs', k, s, '| legal:', legal.join(' '));
    if (!D.note || !D.rnote) err(id, 'dev text', k);
  });
}
console.log(Object.keys(EXTRA).length, 'openings,', nc, 'cont moves,', nd, 'deviations, problems:', bad);
