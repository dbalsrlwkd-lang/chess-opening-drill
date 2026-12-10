// 봇끼리 대국 결과로 레이팅을 맞춥니다(브래들리-테리, 무승부는 0.5승).
// 사용: node tools/botfit.js <결과.json ...>   기준점: sf:1320 과 sf:1500 은 그 숫자로 고정(엔진 이름과 실측이 맞는 두 점). 나머지를 추정해요.
// 환경변수 ANCHOR=sf:1320 처럼 주면 그 하나만 고정해요.
const fs = require('fs');
const rows = process.argv.slice(2).flatMap(f => fs.readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l)));
const names = [...new Set(rows.flatMap(r => [r.a, r.b]))];
const anchors = (process.env.ANCHOR || 'sf:1320,sf:1500').split(',');
const fixed = n => anchors.includes(n) ? +n.slice(3) : null;
const R = {}; names.forEach(n => { R[n] = fixed(n) || 1300; });
const cnt = n => Math.max(1, rows.filter(r => r.a === n || r.b === n).length);
for (let it = 0; it < 8000; it++) {
  const gr = {}; names.forEach(n => { gr[n] = 0; });
  for (const r of rows) { const E = 1 / (1 + Math.pow(10, (R[r.b] - R[r.a]) / 400)); gr[r.a] += r.s - E; gr[r.b] -= r.s - E; }
  names.forEach(n => { if (fixed(n) == null) R[n] += gr[n] / cnt(n) * 120; });
}
const tally = {};
for (const r of rows) { const k = r.a + ' vs ' + r.b; tally[k] = tally[k] || [0, 0]; tally[k][0] += r.s; tally[k][1]++; }
for (const k in tally) { const [a, b] = k.split(' vs '), E = 1 / (1 + Math.pow(10, (R[b] - R[a]) / 400)); console.log(k.padEnd(26), (tally[k][0] / tally[k][1] * 100).toFixed(0).padStart(3) + '%', '(맞춘 값 기대 ' + (E * 100).toFixed(0) + '%)', tally[k][1] + '판'); }
console.log('---');
names.sort((a, b) => R[a] - R[b]).forEach(n => console.log(n.padEnd(14), Math.round(R[n]), fixed(n) != null ? '(기준점)' : ''));
