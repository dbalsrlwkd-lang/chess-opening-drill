// 모든 보정 대국을 모아 '온도 T → 레이팅' 곡선을 맞추고, 목표 레이팅별 T를 거꾸로 구합니다.
// 사용: node tools/botcurve.js   (tools/botcal-*.json 을 읽어요. 선수 이름의 app:XXXX 는 그 판을 둘 때의 WEAK 표로 T를 바꿔 읽어요)
const fs = require('fs'), path = require('path');
const V1 = { 400: [540, .27], 600: [430, .2], 800: [347, .155], 1000: [225, .086], 1200: [170, .058], 1400: [121, .036], 1600: [84, .02], 1800: [62, .012], 2000: [45, .0062], 2200: [31, .0022] };
const V2 = Object.assign({}, V1, { 1000: [238, .093], 1200: [177, .062], 1600: [93, .024], 2200: [28, .0015] });
const V3 = { 400: [563, .2917], 600: [427, .2034], 800: [320, .1386], 1000: [236, .092], 1200: [172, .0593], 1400: [124, .0368], 1600: [88, .0217], 1800: [62, .0119], 2000: [44, .0058], 2200: [31, .0022] };
const files = { 'botcal-g1.json': null, 'botcal-g2.json': null, 'botcal-v1a.json': V1, 'botcal-v1b.json': V1, 'botcal-v2a.json': V2, 'botcal-v2b.json': V2, 'botcal-v3a.json': V3, 'botcal-v3b.json': V3 };
const nm = (n, tab) => { if (n.startsWith('sf:')) return n; if (n.startsWith('w:')) return 'T' + Math.round(+n.slice(2).split(',')[0]); return 'T' + tab[+n.slice(4)][0]; };
const rows = [];
for (const f in files) { const p = path.join(__dirname, f); if (!fs.existsSync(p)) continue; for (const l of fs.readFileSync(p, 'utf8').trim().split('\n')) { const r = JSON.parse(l); rows.push({ a: nm(r.a, files[f]), b: nm(r.b, files[f]), s: r.s }); } }
const names = [...new Set(rows.flatMap(r => [r.a, r.b]))], fixed = n => n === 'sf:1320' ? 1320 : n === 'sf:1500' ? 1500 : null;
const R = {}; names.forEach(n => { R[n] = fixed(n) || 1300; });
const cnt = {}; names.forEach(n => { cnt[n] = rows.filter(r => r.a === n || r.b === n).length; });
for (let it = 0; it < 10000; it++) {
  const gr = {}; names.forEach(n => { gr[n] = 0; });
  for (const r of rows) { const E = 1 / (1 + Math.pow(10, (R[r.b] - R[r.a]) / 400)); gr[r.a] += r.s - E; gr[r.b] -= r.s - E; }
  names.forEach(n => { if (fixed(n) == null) R[n] += gr[n] / cnt[n] * 120; });
}
const pts = names.filter(n => n[0] === 'T').map(n => ({ T: +n.slice(1), R: R[n], w: cnt[n] })).sort((a, b) => a.T - b.T);
console.log('총 ' + rows.length + '판');
pts.forEach(p => console.log('T=' + String(p.T).padStart(3), 'R=' + Math.round(p.R), '(' + p.w + '판)'));
// 가중 최소제곱 3차식 R(x), x = ln T
const X = pts.map(p => Math.log(p.T)), Y = pts.map(p => p.R), W = pts.map(p => p.w), deg = 3, A = [], b = [];
for (let i = 0; i <= deg; i++) { A.push([]); b.push(0); for (let j = 0; j <= deg; j++) A[i].push(0); }
X.forEach((x, k) => { for (let i = 0; i <= deg; i++) { b[i] += W[k] * Y[k] * Math.pow(x, i); for (let j = 0; j <= deg; j++) A[i][j] += W[k] * Math.pow(x, i + j); } });
for (let i = 0; i <= deg; i++) { let m = i; for (let k = i + 1; k <= deg; k++) if (Math.abs(A[k][i]) > Math.abs(A[m][i])) m = k; [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]]; for (let k = 0; k <= deg; k++) if (k !== i) { const f = A[k][i] / A[i][i]; for (let j = i; j <= deg; j++) A[k][j] -= f * A[i][j]; b[k] -= f * b[i]; } }
const c = b.map((v, i) => v / A[i][i]), f = x => c.reduce((a, ci, i) => a + ci * Math.pow(x, i), 0);
console.log('---\n곡선 잔차:'); pts.forEach((p, k) => console.log('T=' + String(p.T).padStart(3), '실측 ' + Math.round(p.R), '곡선 ' + Math.round(f(X[k])), '차 ' + Math.round(p.R - f(X[k]))));
console.log('---\n목표 레이팅별 T (u는 T에 맞춰 같은 식으로):');
const out = {};
for (const tgt of [400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000, 2200]) {
  let lo = Math.log(15), hi = Math.log(700); // f는 lnT에 대해 감소
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) > tgt) lo = m; else hi = m; }
  const T = Math.exp((lo + hi) / 2), s = Math.pow(Math.max(0, T - 20) / 480, 1 / 1.6), u = .25 * s * s;
  out[tgt] = { T: Math.round(T), u: +u.toFixed(4) }; console.log(tgt, JSON.stringify(out[tgt]));
}
fs.writeFileSync(path.join(__dirname, 'botcurve-result.json'), JSON.stringify({ games: rows.length, points: pts, coef: c, weak: out }, null, 1));
