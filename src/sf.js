/* ---------- Stockfish 연결 (선택 기능) ----------
   엔진 파일을 백그라운드 작업자로 띄우고 UCI 글자 명령으로 대화해요. 처음 쓸 때만 불러와요.
   파일을 직접 연 경우(file://)에는 브라우저가 작업자를 막아서 쓸 수 없어요.
   SF.go(['e2e4','e7e5'], { depth, nodes, movetime(여럿이면 먼저 닿는 쪽), multipv, elo })  →  Promise<{ cp, mate, best, pv, multi }>   (multipv: N 을 주면 multi 에 후보 수 N개)
     cp/mate 는 "둘 차례인 쪽" 기준. best 는 'g1f3' 같은 UCI 표기(둘 수가 없으면 null).
   엔진은 두 가지예요.
     SF      : 가벼운 엔진(stockfish-19-lite-single, 약 2MB). 봇, 엔진 평가, 복기 1단계. 앱과 함께 받아요.
     SF.full : 전체 엔진(stockfish-19-single, 신경망 전체, 약 95MB). 체스닷컴이 쓰는 것과 같은 Stockfish 전체판이에요.
               설정에서 받기를 누르면 받아서 브라우저 저장소(Cache Storage 'od-engine-19')에 넣어 두고, 복기 2단계(깊게)에만 써요.
               작업자에는 저장해 둔 파일을 blob 주소로 넘겨요(스크립트 주소 뒤 #wasm주소). 다 쓰면 kill()로 내려서 메모리를 돌려줘요. */
function sfMake(src, waitMs) {
  var w = null, boot = null, job = null, chain = Promise.resolve(), blob = null;
  function fail(e) { var j = job; job = null; boot = null; if (w) { try { w.terminate(); } catch (x) {} w = null; } if (blob) { URL.revokeObjectURL(blob); blob = null; } if (j) j.rej(e); }
  function start() {
    if (boot) return boot;
    boot = Promise.resolve().then(function () {
      if (!/^https?:$/.test(location.protocol)) throw new Error('file');
      return src();
    }).then(function (u) {
      if (u.blob) blob = u.blob;
      return new Promise(function (res, rej) {
        try { w = new Worker(u.url); } catch (e) { return rej(new Error('load')); }
        var t = setTimeout(function () { fail(new Error('load')); rej(new Error('load')); }, waitMs);
        w.onerror = function () { clearTimeout(t); fail(new Error('load')); rej(new Error('load')); };
        w.onmessage = function (ev) {
          var l = String(ev.data);
          if (l === 'uciok') { clearTimeout(t); res(); }
          else if (job) line(l);
        };
        w.postMessage('uci');
      });
    });
    boot.catch(function () { boot = null; });
    return boot;
  }
  function line(l) {
    var m;
    if (l.indexOf('info ') === 0) {
      if (/ (upper|lower)bound/.test(l)) return;
      var k = (m = / multipv (\d+)/.exec(l)) ? +m[1] : 1;
      if (!(m = / score (cp|mate) (-?\d+)/.exec(l))) return;
      var pv = l.indexOf(' pv ') > 0 ? l.split(' pv ')[1].split(' ') : [];
      job.out.multi[k - 1] = { cp: m[1] === 'cp' ? +m[2] : null, mate: m[1] === 'mate' ? +m[2] : null, move: pv[0] || null }; // 후보 수 k번째
      if (k !== 1) return;
      job.out.cp = m[1] === 'cp' ? +m[2] : null;
      job.out.mate = m[1] === 'mate' ? +m[2] : null;
      job.out.pv = pv;
    } else if (l.indexOf('bestmove') === 0) {
      var j = job, b = l.split(' ')[1]; job = null;
      j.out.best = b && b !== '(none)' ? b : null;
      j.res(j.out);
    }
  }
  function go(moves, o) {
    o = o || {};
    var run = function () {
      return start().then(function () {
        return new Promise(function (res, rej) {
          job = { res: res, rej: rej, out: { cp: null, mate: null, pv: [], best: null, multi: [] } };
          w.postMessage('setoption name UCI_LimitStrength value ' + (o.elo ? 'true' : 'false')); // elo: 봇 레이팅(1320~3190)
          if (o.elo) w.postMessage('setoption name UCI_Elo value ' + o.elo);
          w.postMessage('setoption name MultiPV value ' + (o.multipv || 1));
          w.postMessage('setoption name Skill Level value ' + (o.skill == null ? 20 : o.skill));
          w.postMessage('position startpos' + (moves.length ? ' moves ' + moves.join(' ') : ''));
          var lim = []; // 여러 제한을 함께 주면 먼저 닿는 쪽에서 멈춰요(예: 깊이 18, 최대 4초)
          if (o.depth) lim.push('depth ' + o.depth);
          if (o.nodes) lim.push('nodes ' + o.nodes);
          if (o.movetime || !lim.length) lim.push('movetime ' + (o.movetime || 400));
          w.postMessage('go ' + lim.join(' '));
        });
      });
    };
    var p = chain.then(run, run);
    chain = p.catch(function () {});
    return p;
  }
  function kill() { if (w || boot) fail(new Error('stop')); } // 작업자를 내려요(다음 go 때 다시 띄워요)
  return { go: go, kill: kill, on: function () { return !!w; } };
}
var SF = sfMake(function () { return { url: 'stockfish-19-lite-single.js' }; }, 30000);
SF.FULL = { js: 'stockfish-19-single.js', wasm: 'stockfish-19-single.wasm', size: 99169054, cache: 'od-engine-19' }; // 엔진을 바꾸면 크기와 캐시 이름도 바꿔요
(function () {
  var F = SF.FULL, url = function () { return new URL(F.wasm, location.href).href; };
  var store = function () { return 'caches' in self ? caches.open(F.cache) : Promise.reject(new Error('nocache')); };
  SF.full = sfMake(function () {
    return store().then(function (c) { return c.match(url()); }).then(function (r) {
      if (!r) throw new Error('nofull');
      return r.blob();
    }).then(function (b) {
      var u = URL.createObjectURL(b.type ? b : new Blob([b], { type: 'application/wasm' }));
      return { url: F.js + '#' + encodeURIComponent(u), blob: u };
    });
  }, 45000); // 큰 신경망을 읽고 컴파일하느라 폰에서는 몇 초~십몇 초 걸려요. 못 뜨면(메모리 부족 등) 45초 뒤 가벼운 엔진으로 넘어가요
  // 받아 뒀는지(크기까지 맞는지)
  SF.fullHas = function () {
    return store().then(function (c) { return c.match(url()); }).then(function (r) {
      return !!r && (+r.headers.get('X-Size') === F.size);
    }).catch(function () { return false; });
  };
  // 받기: 진행률(0~1)을 onProg로 알려 줘요. 받는 도중에 저장소로 바로 흘려 넣어요(메모리에 통째로 들고 있지 않게)
  SF.fullGet = function (onProg, signal) {
    var got = 0;
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); // 브라우저가 저장 공간이 모자랄 때 지우지 않게 부탁해요
    return fetch(url(), { cache: 'no-store', signal: signal }).then(function (res) {
      if (!res.ok || !res.body) throw new Error('net');
      var two = res.body.tee(), rd = two[1].getReader();
      var put = store().then(function (c) { return c.put(url(), new Response(two[0], { headers: { 'Content-Type': 'application/wasm', 'X-Size': String(F.size) } })); });
      var pump = function () { return rd.read().then(function (x) { if (x.done) return; got += x.value.length; onProg(Math.min(1, got / F.size)); return pump(); }); };
      return Promise.all([put, pump()]);
    }).then(function () {
      if (got !== F.size) throw new Error('size');
    }).catch(function (e) { return SF.fullDel().then(function () { throw e; }); });
  };
  SF.fullDel = function () { SF.full.kill(); return 'caches' in self ? caches.delete(F.cache).catch(function () {}) : Promise.resolve(); };
})();
