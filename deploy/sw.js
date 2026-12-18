// 오프닝 연습장 서비스 워커: 한 번 접속하면 인터넷 없이도 열려요.
// 아래 CACHE 이름은 build.js 가 version.json 의 번호로 자동으로 바꿔요.
const CACHE = 'opening-drill-v15';
const ASSETS = ['./', './index.html', './stockfish-19-lite-single.js', './stockfish-19-lite-single.wasm','./manifest.webmanifest', './version.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // 지난 버전 저장분은 지워요. 받아 둔 전체 엔진('od-engine-…')은 버전과 상관없이 남겨요.
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && !k.startsWith('od-engine')).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  // 내 파일만 다뤄요. 다른 사이트 요청(기보 불러오기 등)은 그대로 통과시켜요.
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // 전체 엔진 신경망(약 95MB)은 앱이 직접 받아서 따로 저장해요. 여기서 또 저장하면 버전마다 두 벌이 생겨요.
  if (/stockfish-19-single\.wasm$/.test(new URL(req.url).pathname)) return;
  // 인터넷이 되면 최신본을 받고(브라우저 캐시를 건너뛰고 서버에 바뀌었는지 물어봐요), 안 되면 저장해 둔 것을 써요.
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
