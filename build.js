// src/ 의 조각들을 하나의 HTML로 합칩니다.  사용: node build.js
// 결과: opening-drill.html (단일 파일 앱) 과 deploy/index.html (배포용, 같은 내용)
// Stockfish 엔진 파일 2개는 node_modules/stockfish 에서 deploy/ 로 복사합니다(먼저 npm install).
const fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
// 버전: version.json 이 하나뿐인 기준이에요. 'node build.js --release'(올리기 스크립트가 불러요)는 번호를 하나 올리고
// next(이번에 바뀐 것)를 기록으로 옮겨요. 그냥 'node build.js'는 번호를 바꾸지 않고 '올리기 전'으로 표시해요.
const vf = path.join(__dirname, 'version.json'), V = JSON.parse(fs.readFileSync(vf, 'utf8'));
const release = process.argv.includes('--release'), d0 = new Date();
const ymd = d0.getFullYear() + '-' + String(d0.getMonth() + 1).padStart(2, '0') + '-' + String(d0.getDate()).padStart(2, '0');
if (release) {
  V.n += 1; V.date = ymd;
  V.history.unshift({ n: V.n, date: ymd, notes: V.next.length ? V.next : ['작은 수정'] }); V.next = [];
  fs.writeFileSync(vf, JSON.stringify(V, null, 2) + '\n');
}
const dev = !release && V.next.length > 0;
const VER = dev ? { n: V.n + 1, date: ymd, dev: true, history: [{ n: V.n + 1, date: ymd, notes: V.next }].concat(V.history).slice(0, 12) } : { n: V.n, date: V.date, dev: false, history: V.history.slice(0, 12) };
const out = rd('index.template.html')
  .replace('/*__STYLES__*/', () => rd('styles.css'))
  .replace('/*__ENGINE__*/', () => rd('engine.js'))
  .replace('/*__SF__*/', () => rd('sf.js'))
  .replace('/*__OPENINGS__*/', () => rd('openings.js'))
  .replace('/*__PLAN__*/', () => rd('plan.js'))
  .replace('/*__EXTRA__*/', () => rd('extra.js'))
  .replace('/*__BOT__*/', () => rd('bot.js'))
  .replace('/*__VERSION__*/', () => 'const APP_VER = ' + JSON.stringify(VER) + ';')
  .replace('/*__APP__*/', () => rd('app.js').replace('/*__REVIEW__*/', () => rd('gamereview.js') + '\n' + rd('challenge.js'))); // 엔진 복기는 app.js 함수 안 표시 자리에 끼워 넣어요
fs.writeFileSync(path.join(__dirname, 'opening-drill.html'), out);
fs.writeFileSync(path.join(__dirname, 'deploy', 'index.html'), out);
// 사이트에서 새 버전을 확인할 작은 파일, 그리고 오프라인 저장 이름(버전을 따라가요. 손으로 올릴 필요 없음)
fs.writeFileSync(path.join(__dirname, 'deploy', 'version.json'), JSON.stringify({ n: VER.n, date: VER.date, dev: VER.dev }) + '\n');
const swp = path.join(__dirname, 'deploy', 'sw.js');
fs.writeFileSync(swp, fs.readFileSync(swp, 'utf8').replace(/const CACHE = '[^']*';/, "const CACHE = 'opening-drill-v" + VER.n + (VER.dev ? '-dev' : '') + "';"));
console.log('built', Buffer.byteLength(out), 'bytes → opening-drill.html, deploy/index.html', '· 버전 ' + VER.n + (VER.dev ? ' (올리기 전)' : ''));

const SF = ['stockfish-19-lite-single.js', 'stockfish-19-lite-single.wasm'];
const bin = path.join(__dirname, 'node_modules', 'stockfish', 'bin');
if (SF.every(f => fs.existsSync(path.join(bin, f)))) {
  for (const f of SF) { // 내용이 같으면 다시 복사하지 않아요(서버가 읽는 도중에 파일이 비는 일을 막아요)
    const to = path.join(__dirname, 'deploy', f);
    if (!fs.existsSync(to) || fs.statSync(to).size !== fs.statSync(path.join(bin, f)).size) fs.copyFileSync(path.join(bin, f), to);
  }
  console.log('engine → deploy/' + SF.join(', deploy/'));
  // 전체 엔진(설정에서 받는 약 95MB 신경망 판)도 있으면 같이 올려요. GitHub 한 파일 한도(100MB) 안이에요.
  const FULL = ['stockfish-19-single.js', 'stockfish-19-single.wasm'];
  if (FULL.every(f => fs.existsSync(path.join(bin, f)))) for (const f of FULL) {
    const to = path.join(__dirname, 'deploy', f);
    if (!fs.existsSync(to) || fs.statSync(to).size !== fs.statSync(path.join(bin, f)).size) fs.copyFileSync(path.join(bin, f), to);
  }
} else if (!SF.every(f => fs.existsSync(path.join(__dirname, 'deploy', f)))) {
  console.log('주의: Stockfish 파일이 없어요. "npm install" 을 먼저 실행하세요. (엔진 기능만 꺼지고 나머지는 동작해요)');
}
