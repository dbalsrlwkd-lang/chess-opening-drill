(function () {
// 첫 수(백이 맨 처음 움직이는 기물)로 오프닝을 묶어요
const FIRSTS = [
  { k: 'e4', t: '1.e4', n: '킹 앞 폰', d: '가장 흔한 첫 수. 열린 자리와 빠른 공격' },
  { k: 'd4', t: '1.d4', n: '퀸 앞 폰', d: '단단한 중앙. 천천히 쌓는 자리' },
  { k: 'c4', t: '1.c4', n: 'c 폰 · 잉글리시', d: '옆에서 중앙을 압박' },
  { k: 'Nf3', t: '1.Nf3', n: '킹 쪽 나이트', d: '기물 먼저, 폰은 나중에' },
  { k: 'etc', t: '그 밖의 첫 수', n: '1.f4 · 1.b3', d: '잘 안 두는 수로 상대를 낯설게' }
];
function firstKey(L) { const m = L.moves[0].san; return ['e4', 'd4', 'c4', 'Nf3'].includes(m) ? m : 'etc'; }
function sectionOf(L) { return L.group === 'trap' ? 2 : L.side === 'w' ? 0 : 1; }
const SECTIONS = [{ n: '백으로 두기', d: '내가 이 수로 시작할 때' }, { n: '흑으로 상대하기', d: '상대가 이 수로 시작할 때' }, { n: '함정', d: '당하지 않기, 걸어보기' }];
LINES.forEach((L, i) => { L._i = i; });
// 덧붙이는 내용(extra.js): 중반 계획 cont, 수순 이탈 dev, 수 순서 바뀜 trans
LINES.forEach(L => { const E = (typeof EXTRA !== 'undefined' && EXTRA[L.id]) || {}; L.base = L.moves; L.cont = (E.cont || []).map(m => Object.assign({ mid: true }, m)); L.dev = E.dev || []; L.trans = E.trans || []; });
LINES.sort((a, b) => (FIRSTS.findIndex(f => f.k === firstKey(a)) - FIRSTS.findIndex(f => f.k === firstKey(b))) || (sectionOf(a) - sectionOf(b)) || (a._i - b._i));
const $app = document.getElementById('app');
const strip = s => s.replace(/[+#!?]/g, '');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const byId = id => LINES.find(l => l.id === id);
const PIECE_PATHS = {
  p: '<circle cx="22.5" cy="12.5" r="4.6"/><rect x="17" y="18" width="11" height="3.2" rx="1.6"/><path d="M16 37 C16 30.5 19 26.5 20.3 21.2 h4.4 C26 26.5 29 30.5 29 37 z"/><rect x="12" y="36.5" width="21" height="4.5" rx="2"/>',
  r: '<path d="M12.5 15 V8.5 h4.5 v3.2 h3 V8.5 h5 v3.2 h3 V8.5 h4.5 V15 z"/><rect x="12.5" y="14.5" width="20" height="3.6" rx="1"/><path d="M15.5 18 L16.3 32.5 h12.4 L29.5 18 z"/><rect x="13" y="32.3" width="19" height="4" rx="1"/><rect x="11" y="36.3" width="23" height="4.7" rx="2"/>',
  n: '<path d="M14.5 37 C14.5 31 17.5 27.6 20.6 24.8 C18 24.6 15.4 25.6 13 27.2 C10.8 28.6 8.7 27.2 9.3 24.6 C10.3 21 13.6 17.6 16.6 15.3 L16.8 10 L19.8 13 C22 12.2 24.2 12.1 26 12.6 C32.5 14.6 35.8 22.5 34.6 37 z"/><rect x="11" y="36.3" width="23" height="4.7" rx="2"/><circle class="dt" cx="18.6" cy="17.6" r="1.2"/><path class="dl" d="M27.2 15.2 C30.4 20 31.6 27 31 33.5"/>',
  b: '<circle cx="22.5" cy="9.6" r="2.7"/><path d="M17.2 32.5 C14.8 27 15.8 21.6 22.5 13.2 C29.2 21.6 30.2 27 27.8 32.5 z"/><rect x="15" y="32" width="15" height="4.4" rx="1.6"/><rect x="11" y="36.3" width="23" height="4.7" rx="2"/><path class="dl" d="M25.4 19.4 L20.6 25"/>',
  q: '<path d="M12.6 32.6 L9.4 16 L16 26 L17.3 12.6 L21.2 25 L22.5 10.6 L23.8 25 L27.7 12.6 L29 26 L35.6 16 L32.4 32.6 z"/><circle cx="9.2" cy="14" r="2.3"/><circle cx="17.2" cy="10.8" r="2.3"/><circle cx="22.5" cy="8.6" r="2.3"/><circle cx="27.8" cy="10.8" r="2.3"/><circle cx="35.8" cy="14" r="2.3"/><rect x="12.4" y="32.3" width="20.2" height="4.2" rx="1.4"/><rect x="11" y="36.3" width="23" height="4.7" rx="2"/>',
  k: '<path class="cr" d="M22.5 5.5 V15.5 M18.8 9.2 H26.2"/><path d="M12.8 32.6 C10.2 26.4 11 20.6 16 19.4 C19.4 18.6 21.6 20.8 22.5 23 C23.4 20.8 25.6 18.6 29 19.4 C34 20.6 34.8 26.4 32.2 32.6 z"/><path d="M20 15.8 h5 l-2.5 4.6 z"/><rect x="12.4" y="32.3" width="20.2" height="4.2" rx="1.4"/><rect x="11" y="36.3" width="23" height="4.7" rx="2"/>'
};
const PIECE_SETS = [
  { k: 'classic', n: '클래식', p: {
  p: '<circle cx="22.5" cy="11.8" r="5.4"/><path d="M17.6 17.6 h9.8 c.2 1.5 -.7 2.6 -2 3.2 c2.9 3.2 5.6 6.9 6.2 12.6 h-18.2 c.6 -5.7 3.3 -9.4 6.2 -12.6 c-1.3 -.6 -2.2 -1.7 -2 -3.2 z"/><path d="M12.6 33.4 h19.8 c1.6 0 2.6 1.3 2.6 2.9 v3.2 h-25 v-3.2 c0 -1.6 1 -2.9 2.6 -2.9 z"/><path class="dl" d="M12 36.2 h21"/>',
  r: '<path d="M11.5 8.5 h5 v3.4 h3.5 V8.5 h5 v3.4 h3.5 V8.5 h5 v8.8 l-3.2 3 h-15.6 l-3.2 -3 z"/><path d="M15 20.3 h15 l1.6 13.1 h-18.2 z"/><path class="dl" d="M12.6 16.2 h19.8 M14.4 30 h16.2"/><path d="M12.6 33.4 h19.8 c1.6 0 2.6 1.3 2.6 2.9 v3.2 h-25 v-3.2 c0 -1.6 1 -2.9 2.6 -2.9 z"/><path class="dl" d="M12 36.2 h21"/>',
  b: '<circle cx="22.5" cy="6.6" r="2.4"/><path d="M22.5 9.2 c5.4 4.8 8.2 9.2 8.2 13.4 c0 3.5 -2.2 6.1 -5 7.4 h-6.4 c-2.8 -1.3 -5 -3.9 -5 -7.4 c0 -4.2 2.8 -8.6 8.2 -13.4 z"/><path d="M16.2 30 h12.6 l2 3.4 h-16.6 z"/><path class="dl" d="M25 15.6 l-4.2 5.8 M17.4 26.4 c3.2 1.2 7 1.2 10.2 0"/><path d="M12.6 33.4 h19.8 c1.6 0 2.6 1.3 2.6 2.9 v3.2 h-25 v-3.2 c0 -1.6 1 -2.9 2.6 -2.9 z"/><path class="dl" d="M12 36.2 h21"/>',
  q: '<path d="M8.4 15.6 L13 29.6 h19 L36.6 15.6 L31.2 23.4 L29.6 12.2 L26.1 22.6 L22.5 10.4 L18.9 22.6 L15.4 12.2 L13.8 23.4 z"/><circle cx="8.2" cy="13.6" r="2.2"/><circle cx="15.3" cy="10.2" r="2.2"/><circle cx="22.5" cy="8.3" r="2.2"/><circle cx="29.7" cy="10.2" r="2.2"/><circle cx="36.8" cy="13.6" r="2.2"/><path d="M13 29.6 h19 l1.4 3.8 h-21.8 z"/><path class="dl" d="M12.4 26.6 c6.4 -1.8 13.8 -1.8 20.2 0"/><path d="M12.6 33.4 h19.8 c1.6 0 2.6 1.3 2.6 2.9 v3.2 h-25 v-3.2 c0 -1.6 1 -2.9 2.6 -2.9 z"/><path class="dl" d="M12 36.2 h21"/>',
  k: '<path class="cr" d="M22.5 3.6 v8.6 M18.8 6.8 h7.4"/><path d="M22.5 11.8 c2.7 0 4.6 1.9 4.6 4.1 c0 1.6 -1 3.3 -2.2 4.3 h-4.8 c-1.2 -1 -2.2 -2.7 -2.2 -4.3 c0 -2.2 1.9 -4.1 4.6 -4.1 z"/><path d="M22.5 20.6 c4.6 -4.2 11.8 -2.6 11.8 3.2 c0 2.8 -1.5 4.4 -2.9 6 h-17.8 c-1.4 -1.6 -2.9 -3.2 -2.9 -6 c0 -5.8 7.2 -7.4 11.8 -3.2 z"/><path d="M13.6 29.8 h17.8 l1.4 3.6 h-20.6 z"/><path class="dl" d="M22.5 21 v8.4 M14.6 27 c5 -1.4 10.8 -1.4 15.8 0"/><path d="M12.6 33.4 h19.8 c1.6 0 2.6 1.3 2.6 2.9 v3.2 h-25 v-3.2 c0 -1.6 1 -2.9 2.6 -2.9 z"/><path class="dl" d="M12 36.2 h21"/>',
  n: '<path d="M33.6 33.4 c.8 -7.8 -.4 -14 -3.6 -18.4 c-2.2 -3 -5.2 -4.8 -8.6 -5.4 l-1.7 -4.6 l-2.7 3.8 l-2.5 -1.6 l.3 3.8 c-2.8 2.4 -5.6 6.2 -7.6 10.4 c-.9 2 -.5 3.8 .7 4.8 c1.4 1.1 3.2 .9 4.4 -.2 c1.2 -1 2.6 -1.8 4.2 -2.1 l2.4 -.3 c-2.9 3 -5 6 -5.5 9.8 z"/><circle class="dt" cx="15.6" cy="15.6" r="1.25"/><path class="dl" d="M27.2 13.2 c3 4.4 4.2 10.4 4 17.4 M9.4 24.6 l1.3 -1.1 M18.9 23.6 c1.2 -1.6 1.9 -3.3 2 -5.2"/><path d="M12.6 33.4 h19.8 c1.6 0 2.6 1.3 2.6 2.9 v3.2 h-25 v-3.2 c0 -1.6 1 -2.9 2.6 -2.9 z"/><path class="dl" d="M12 36.2 h21"/>'
} },
  { k: 'emo', n: '표정', p: {
  p: '<circle cx="22.5" cy="11.8" r="5.4"/><path d="M17.6 17.6 h9.8 c.2 1.5 -.7 2.6 -2 3.2 c2.9 3.2 5.6 6.9 6.2 12.6 h-18.2 c.6 -5.7 3.3 -9.4 6.2 -12.6 c-1.3 -.6 -2.2 -1.7 -2 -3.2 z"/><path d="M12.6 33.4 h19.8 c1.6 0 2.6 1.3 2.6 2.9 v3.2 h-25 v-3.2 c0 -1.6 1 -2.9 2.6 -2.9 z"/><path class="dl" d="M12 36.2 h21"/><circle class="pp" cx="20.5" cy="11.2" r=".95"/><circle class="pp" cx="24.5" cy="11.2" r=".95"/><path class="sm" d="M20.8 13.2 c1.02 1.3 2.38 1.3 3.4 0"/><circle class="bl" cx="18.6" cy="13" r="1.1"/><circle class="bl" cx="26.4" cy="13" r="1.1"/>',
  r: '<path d="M11.5 8.5 h5 v3.4 h3.5 V8.5 h5 v3.4 h3.5 V8.5 h5 v8.8 l-3.2 3 h-15.6 l-3.2 -3 z"/><path d="M15 20.3 h15 l1.6 13.1 h-18.2 z"/><path class="dl" d="M14.4 30 h16.2"/><path d="M12.6 33.4 h19.8 c1.6 0 2.6 1.3 2.6 2.9 v3.2 h-25 v-3.2 c0 -1.6 1 -2.9 2.6 -2.9 z"/><path class="dl" d="M12 36.2 h21"/><circle class="pp" cx="19.6" cy="24.4" r=".95"/><circle class="pp" cx="25.4" cy="24.4" r=".95"/><path class="sm" d="M20.3 27 c1.32 1.3 3.08 1.3 4.4 0"/>',
  b: '<circle cx="22.5" cy="6.6" r="2.4"/><path d="M22.5 9.2 c5.4 4.8 8.2 9.2 8.2 13.4 c0 3.5 -2.2 6.1 -5 7.4 h-6.4 c-2.8 -1.3 -5 -3.9 -5 -7.4 c0 -4.2 2.8 -8.6 8.2 -13.4 z"/><path d="M16.2 30 h12.6 l2 3.4 h-16.6 z"/><path class="dl" d="M17.4 26.4 c3.2 1.2 7 1.2 10.2 0"/><path d="M12.6 33.4 h19.8 c1.6 0 2.6 1.3 2.6 2.9 v3.2 h-25 v-3.2 c0 -1.6 1 -2.9 2.6 -2.9 z"/><path class="dl" d="M12 36.2 h21"/><circle class="pp" cx="20" cy="19.6" r=".95"/><circle class="pp" cx="25" cy="19.6" r=".95"/><path class="sm" d="M20.6 22.2 c1.14 1.3 2.66 1.3 3.8 0"/>',
  q: '<path d="M8.4 15.6 L13 29.6 h19 L36.6 15.6 L31.2 23.4 L29.6 12.2 L26.1 22.6 L22.5 10.4 L18.9 22.6 L15.4 12.2 L13.8 23.4 z"/><circle cx="8.2" cy="13.6" r="2.2"/><circle cx="15.3" cy="10.2" r="2.2"/><circle cx="22.5" cy="8.3" r="2.2"/><circle cx="29.7" cy="10.2" r="2.2"/><circle cx="36.8" cy="13.6" r="2.2"/><path d="M13 29.6 h19 l1.4 3.8 h-21.8 z"/><path d="M12.6 33.4 h19.8 c1.6 0 2.6 1.3 2.6 2.9 v3.2 h-25 v-3.2 c0 -1.6 1 -2.9 2.6 -2.9 z"/><path class="dl" d="M12 36.2 h21"/><circle class="pp" cx="19.4" cy="25" r=".95"/><circle class="pp" cx="25.6" cy="25" r=".95"/><path class="sm" d="M20.5 27 c1.2 1.3 2.8 1.3 4 0"/>',
  k: '<path class="cr" d="M22.5 3.6 v8.6 M18.8 6.8 h7.4"/><path d="M22.5 11.8 c2.7 0 4.6 1.9 4.6 4.1 c0 1.6 -1 3.3 -2.2 4.3 h-4.8 c-1.2 -1 -2.2 -2.7 -2.2 -4.3 c0 -2.2 1.9 -4.1 4.6 -4.1 z"/><path d="M22.5 20.6 c4.6 -4.2 11.8 -2.6 11.8 3.2 c0 2.8 -1.5 4.4 -2.9 6 h-17.8 c-1.4 -1.6 -2.9 -3.2 -2.9 -6 c0 -5.8 7.2 -7.4 11.8 -3.2 z"/><path d="M13.6 29.8 h17.8 l1.4 3.6 h-20.6 z"/><path class="dl" d="M14.6 27 c5 -1.4 10.8 -1.4 15.8 0"/><path d="M12.6 33.4 h19.8 c1.6 0 2.6 1.3 2.6 2.9 v3.2 h-25 v-3.2 c0 -1.6 1 -2.9 2.6 -2.9 z"/><path class="dl" d="M12 36.2 h21"/><circle class="pp" cx="18.6" cy="23.6" r=".95"/><circle class="pp" cx="26.4" cy="23.6" r=".95"/><path class="sm" d="M20.1 26 c1.44 1.3 3.36 1.3 4.8 0"/>',
  n: '<path d="M33.6 33.4 c.8 -7.8 -.4 -14 -3.6 -18.4 c-2.2 -3 -5.2 -4.8 -8.6 -5.4 l-1.7 -4.6 l-2.7 3.8 l-2.5 -1.6 l.3 3.8 c-2.8 2.4 -5.6 6.2 -7.6 10.4 c-.9 2 -.5 3.8 .7 4.8 c1.4 1.1 3.2 .9 4.4 -.2 c1.2 -1 2.6 -1.8 4.2 -2.1 l2.4 -.3 c-2.9 3 -5 6 -5.5 9.8 z"/><circle class="dt" cx="15.6" cy="15.6" r="1.25"/><path class="dl" d="M27.2 13.2 c3 4.4 4.2 10.4 4 17.4 M9.4 24.6 l1.3 -1.1 M18.9 23.6 c1.2 -1.6 1.9 -3.3 2 -5.2"/><path d="M12.6 33.4 h19.8 c1.6 0 2.6 1.3 2.6 2.9 v3.2 h-25 v-3.2 c0 -1.6 1 -2.9 2.6 -2.9 z"/><path class="dl" d="M12 36.2 h21"/><path class="sm" d="M10.8 27 c1.4 .9 2.9 .7 4.2 -.2"/><circle class="bl" cx="18.6" cy="19.4" r="1.2"/>'
} },
  { k: 'simple', n: '심플', p: PIECE_PATHS },
  { k: 'pixel', n: '픽셀', p: {
  p: '<rect class="px" x="18" y="6" width="9" height="3"/><rect class="px" x="15" y="9" width="3" height="3"/><rect x="18" y="9" width="9" height="3"/><rect class="px" x="27" y="9" width="3" height="3"/><rect class="px" x="12" y="12" width="3" height="3"/><rect x="15" y="12" width="15" height="3"/><rect class="px" x="30" y="12" width="3" height="3"/><rect class="px" x="12" y="15" width="3" height="3"/><rect x="15" y="15" width="12" height="3"/><rect class="sd" x="27" y="15" width="3" height="3"/><rect class="px" x="30" y="15" width="3" height="3"/><rect class="px" x="15" y="18" width="3" height="3"/><rect x="18" y="18" width="3" height="3"/><rect class="sd" x="21" y="18" width="6" height="3"/><rect class="px" x="27" y="18" width="3" height="3"/><rect class="px" x="12" y="21" width="21" height="3"/><rect class="px" x="15" y="24" width="3" height="3"/><rect x="18" y="24" width="6" height="3"/><rect class="sd" x="24" y="24" width="3" height="3"/><rect class="px" x="27" y="24" width="3" height="3"/><rect class="px" x="15" y="27" width="3" height="3"/><rect x="18" y="27" width="6" height="3"/><rect class="sd" x="24" y="27" width="3" height="3"/><rect class="px" x="27" y="27" width="3" height="3"/><rect class="px" x="12" y="30" width="3" height="3"/><rect x="15" y="30" width="12" height="3"/><rect class="sd" x="27" y="30" width="3" height="3"/><rect class="px" x="30" y="30" width="3" height="3"/><rect class="px" x="9" y="33" width="3" height="3"/><rect x="12" y="33" width="18" height="3"/><rect class="sd" x="30" y="33" width="3" height="3"/><rect class="px" x="33" y="33" width="3" height="3"/><rect class="px" x="6" y="36" width="33" height="3"/><rect class="px" x="6" y="39" width="3" height="3"/><rect x="9" y="39" width="21" height="3"/><rect class="sd" x="30" y="39" width="6" height="3"/><rect class="px" x="36" y="39" width="3" height="3"/><rect class="px" x="6" y="42" width="33" height="3"/>',
  r: '<rect class="px" x="6" y="3" width="9" height="3"/><rect class="px" x="18" y="3" width="9" height="3"/><rect class="px" x="30" y="3" width="9" height="3"/><rect class="px" x="6" y="6" width="3" height="3"/><rect x="9" y="6" width="3" height="3"/><rect class="px" x="12" y="6" width="3" height="3"/><rect class="px" x="18" y="6" width="3" height="3"/><rect x="21" y="6" width="3" height="3"/><rect class="px" x="24" y="6" width="3" height="3"/><rect class="px" x="30" y="6" width="3" height="3"/><rect class="sd" x="33" y="6" width="3" height="3"/><rect class="px" x="36" y="6" width="3" height="3"/><rect class="px" x="6" y="9" width="3" height="3"/><rect x="9" y="9" width="3" height="3"/><rect class="px" x="12" y="9" width="9" height="3"/><rect x="21" y="9" width="3" height="3"/><rect class="px" x="24" y="9" width="9" height="3"/><rect class="sd" x="33" y="9" width="3" height="3"/><rect class="px" x="36" y="9" width="3" height="3"/><rect class="px" x="6" y="12" width="3" height="3"/><rect x="9" y="12" width="21" height="3"/><rect class="sd" x="30" y="12" width="6" height="3"/><rect class="px" x="36" y="12" width="3" height="3"/><rect class="px" x="6" y="15" width="33" height="3"/><rect class="px" x="12" y="18" width="3" height="3"/><rect x="15" y="18" width="12" height="3"/><rect class="sd" x="27" y="18" width="3" height="3"/><rect class="px" x="30" y="18" width="3" height="3"/><rect class="px" x="12" y="21" width="3" height="3"/><rect x="15" y="21" width="3" height="3"/><rect class="pe" x="18" y="21" width="3" height="3"/><rect x="21" y="21" width="3" height="3"/><rect class="pe" x="24" y="21" width="3" height="3"/><rect class="sd" x="27" y="21" width="3" height="3"/><rect class="px" x="30" y="21" width="3" height="3"/><rect class="px" x="12" y="24" width="3" height="3"/><rect x="15" y="24" width="12" height="3"/><rect class="sd" x="27" y="24" width="3" height="3"/><rect class="px" x="30" y="24" width="3" height="3"/><rect class="px" x="12" y="27" width="3" height="3"/><rect x="15" y="27" width="12" height="3"/><rect class="sd" x="27" y="27" width="3" height="3"/><rect class="px" x="30" y="27" width="3" height="3"/><rect class="px" x="12" y="30" width="3" height="3"/><rect x="15" y="30" width="12" height="3"/><rect class="sd" x="27" y="30" width="3" height="3"/><rect class="px" x="30" y="30" width="3" height="3"/><rect class="px" x="9" y="33" width="27" height="3"/><rect class="px" x="6" y="36" width="33" height="3"/><rect class="px" x="6" y="39" width="3" height="3"/><rect x="9" y="39" width="21" height="3"/><rect class="sd" x="30" y="39" width="6" height="3"/><rect class="px" x="36" y="39" width="3" height="3"/><rect class="px" x="6" y="42" width="33" height="3"/>',
  b: '<rect class="px" x="21" y="0" width="3" height="3"/><rect class="px" x="18" y="3" width="3" height="3"/><rect class="pg" x="21" y="3" width="3" height="3"/><rect class="px" x="24" y="3" width="3" height="3"/><rect class="px" x="21" y="6" width="3" height="3"/><rect class="px" x="18" y="9" width="3" height="3"/><rect x="21" y="9" width="3" height="3"/><rect class="px" x="24" y="9" width="3" height="3"/><rect class="px" x="15" y="12" width="3" height="3"/><rect x="18" y="12" width="6" height="3"/><rect class="pe" x="24" y="12" width="3" height="3"/><rect class="px" x="27" y="12" width="3" height="3"/><rect class="px" x="12" y="15" width="3" height="3"/><rect x="15" y="15" width="6" height="3"/><rect class="pe" x="21" y="15" width="3" height="3"/><rect x="24" y="15" width="3" height="3"/><rect class="sd" x="27" y="15" width="3" height="3"/><rect class="px" x="30" y="15" width="3" height="3"/><rect class="px" x="12" y="18" width="3" height="3"/><rect x="15" y="18" width="3" height="3"/><rect class="pe" x="18" y="18" width="3" height="3"/><rect x="21" y="18" width="6" height="3"/><rect class="sd" x="27" y="18" width="3" height="3"/><rect class="px" x="30" y="18" width="3" height="3"/><rect class="px" x="12" y="21" width="3" height="3"/><rect x="15" y="21" width="12" height="3"/><rect class="sd" x="27" y="21" width="3" height="3"/><rect class="px" x="30" y="21" width="3" height="3"/><rect class="px" x="15" y="24" width="3" height="3"/><rect x="18" y="24" width="6" height="3"/><rect class="sd" x="24" y="24" width="3" height="3"/><rect class="px" x="27" y="24" width="3" height="3"/><rect class="px" x="12" y="27" width="21" height="3"/><rect class="px" x="15" y="30" width="3" height="3"/><rect x="18" y="30" width="6" height="3"/><rect class="sd" x="24" y="30" width="3" height="3"/><rect class="px" x="27" y="30" width="3" height="3"/><rect class="px" x="12" y="33" width="3" height="3"/><rect x="15" y="33" width="12" height="3"/><rect class="sd" x="27" y="33" width="3" height="3"/><rect class="px" x="30" y="33" width="3" height="3"/><rect class="px" x="6" y="36" width="33" height="3"/><rect class="px" x="6" y="39" width="3" height="3"/><rect x="9" y="39" width="21" height="3"/><rect class="sd" x="30" y="39" width="6" height="3"/><rect class="px" x="36" y="39" width="3" height="3"/><rect class="px" x="6" y="42" width="33" height="3"/>',
  q: '<rect class="pg" x="6" y="3" width="3" height="3"/><rect class="pg" x="15" y="3" width="3" height="3"/><rect class="pg" x="21" y="3" width="3" height="3"/><rect class="pg" x="27" y="3" width="3" height="3"/><rect class="pg" x="36" y="3" width="3" height="3"/><rect class="px" x="6" y="6" width="3" height="3"/><rect class="px" x="15" y="6" width="3" height="3"/><rect class="px" x="21" y="6" width="3" height="3"/><rect class="px" x="27" y="6" width="3" height="3"/><rect class="px" x="36" y="6" width="3" height="3"/><rect class="px" x="6" y="9" width="3" height="3"/><rect x="9" y="9" width="3" height="3"/><rect class="px" x="12" y="9" width="6" height="3"/><rect x="18" y="9" width="3" height="3"/><rect class="px" x="21" y="9" width="3" height="3"/><rect x="24" y="9" width="3" height="3"/><rect class="px" x="27" y="9" width="6" height="3"/><rect x="33" y="9" width="3" height="3"/><rect class="px" x="36" y="9" width="3" height="3"/><rect class="px" x="6" y="12" width="3" height="3"/><rect x="9" y="12" width="27" height="3"/><rect class="px" x="36" y="12" width="3" height="3"/><rect class="px" x="9" y="15" width="3" height="3"/><rect x="12" y="15" width="18" height="3"/><rect class="sd" x="30" y="15" width="3" height="3"/><rect class="px" x="33" y="15" width="3" height="3"/><rect class="px" x="9" y="18" width="27" height="3"/><rect class="px" x="12" y="21" width="3" height="3"/><rect x="15" y="21" width="12" height="3"/><rect class="sd" x="27" y="21" width="3" height="3"/><rect class="px" x="30" y="21" width="3" height="3"/><rect class="px" x="12" y="24" width="3" height="3"/><rect x="15" y="24" width="3" height="3"/><rect class="pg" x="18" y="24" width="3" height="3"/><rect x="21" y="24" width="3" height="3"/><rect class="pg" x="24" y="24" width="3" height="3"/><rect class="sd" x="27" y="24" width="3" height="3"/><rect class="px" x="30" y="24" width="3" height="3"/><rect class="px" x="12" y="27" width="3" height="3"/><rect x="15" y="27" width="12" height="3"/><rect class="sd" x="27" y="27" width="3" height="3"/><rect class="px" x="30" y="27" width="3" height="3"/><rect class="px" x="9" y="30" width="3" height="3"/><rect x="12" y="30" width="18" height="3"/><rect class="sd" x="30" y="30" width="3" height="3"/><rect class="px" x="33" y="30" width="3" height="3"/><rect class="px" x="9" y="33" width="27" height="3"/><rect class="px" x="6" y="36" width="33" height="3"/><rect class="px" x="6" y="39" width="3" height="3"/><rect x="9" y="39" width="21" height="3"/><rect class="sd" x="30" y="39" width="6" height="3"/><rect class="px" x="36" y="39" width="3" height="3"/><rect class="px" x="6" y="42" width="33" height="3"/>',
  k: '<rect class="px" x="21" y="0" width="3" height="3"/><rect class="px" x="18" y="3" width="3" height="3"/><rect class="pg" x="21" y="3" width="3" height="3"/><rect class="px" x="24" y="3" width="3" height="3"/><rect class="px" x="15" y="6" width="3" height="3"/><rect class="pg" x="18" y="6" width="9" height="3"/><rect class="px" x="27" y="6" width="3" height="3"/><rect class="px" x="18" y="9" width="3" height="3"/><rect class="pg" x="21" y="9" width="3" height="3"/><rect class="px" x="24" y="9" width="3" height="3"/><rect class="px" x="12" y="12" width="21" height="3"/><rect class="px" x="9" y="15" width="3" height="3"/><rect x="12" y="15" width="18" height="3"/><rect class="sd" x="30" y="15" width="3" height="3"/><rect class="px" x="33" y="15" width="3" height="3"/><rect class="px" x="9" y="18" width="3" height="3"/><rect x="12" y="18" width="3" height="3"/><rect class="pe" x="15" y="18" width="3" height="3"/><rect x="18" y="18" width="9" height="3"/><rect class="pe" x="27" y="18" width="3" height="3"/><rect class="sd" x="30" y="18" width="3" height="3"/><rect class="px" x="33" y="18" width="3" height="3"/><rect class="px" x="9" y="21" width="3" height="3"/><rect x="12" y="21" width="18" height="3"/><rect class="sd" x="30" y="21" width="3" height="3"/><rect class="px" x="33" y="21" width="3" height="3"/><rect class="px" x="12" y="24" width="3" height="3"/><rect x="15" y="24" width="12" height="3"/><rect class="sd" x="27" y="24" width="3" height="3"/><rect class="px" x="30" y="24" width="3" height="3"/><rect class="px" x="9" y="27" width="27" height="3"/><rect class="px" x="12" y="30" width="3" height="3"/><rect x="15" y="30" width="12" height="3"/><rect class="sd" x="27" y="30" width="3" height="3"/><rect class="px" x="30" y="30" width="3" height="3"/><rect class="px" x="9" y="33" width="3" height="3"/><rect x="12" y="33" width="18" height="3"/><rect class="sd" x="30" y="33" width="3" height="3"/><rect class="px" x="33" y="33" width="3" height="3"/><rect class="px" x="6" y="36" width="33" height="3"/><rect class="px" x="6" y="39" width="3" height="3"/><rect x="9" y="39" width="21" height="3"/><rect class="sd" x="30" y="39" width="6" height="3"/><rect class="px" x="36" y="39" width="3" height="3"/><rect class="px" x="6" y="42" width="33" height="3"/>',
  n: '<rect class="px" x="21" y="3" width="6" height="3"/><rect class="px" x="18" y="6" width="3" height="3"/><rect x="21" y="6" width="6" height="3"/><rect class="px" x="27" y="6" width="6" height="3"/><rect class="px" x="15" y="9" width="3" height="3"/><rect x="18" y="9" width="15" height="3"/><rect class="px" x="33" y="9" width="3" height="3"/><rect class="px" x="12" y="12" width="3" height="3"/><rect x="15" y="12" width="3" height="3"/><rect class="pe" x="18" y="12" width="3" height="3"/><rect x="21" y="12" width="12" height="3"/><rect class="sd" x="33" y="12" width="3" height="3"/><rect class="px" x="36" y="12" width="3" height="3"/><rect class="px" x="9" y="15" width="3" height="3"/><rect x="12" y="15" width="18" height="3"/><rect class="sd" x="30" y="15" width="6" height="3"/><rect class="px" x="36" y="15" width="3" height="3"/><rect class="px" x="6" y="18" width="3" height="3"/><rect x="9" y="18" width="21" height="3"/><rect class="sd" x="30" y="18" width="6" height="3"/><rect class="px" x="36" y="18" width="3" height="3"/><rect class="px" x="3" y="21" width="3" height="3"/><rect x="6" y="21" width="12" height="3"/><rect class="px" x="18" y="21" width="6" height="3"/><rect x="24" y="21" width="6" height="3"/><rect class="sd" x="30" y="21" width="6" height="3"/><rect class="px" x="36" y="21" width="3" height="3"/><rect class="px" x="3" y="24" width="3" height="3"/><rect class="pe" x="6" y="24" width="3" height="3"/><rect x="9" y="24" width="6" height="3"/><rect class="px" x="15" y="24" width="3" height="3"/><rect class="px" x="24" y="24" width="3" height="3"/><rect x="27" y="24" width="3" height="3"/><rect class="sd" x="30" y="24" width="6" height="3"/><rect class="px" x="36" y="24" width="3" height="3"/><rect class="px" x="6" y="27" width="9" height="3"/><rect class="px" x="21" y="27" width="3" height="3"/><rect x="24" y="27" width="6" height="3"/><rect class="sd" x="30" y="27" width="6" height="3"/><rect class="px" x="36" y="27" width="3" height="3"/><rect class="px" x="18" y="30" width="3" height="3"/><rect x="21" y="30" width="9" height="3"/><rect class="sd" x="30" y="30" width="6" height="3"/><rect class="px" x="36" y="30" width="3" height="3"/><rect class="px" x="15" y="33" width="3" height="3"/><rect x="18" y="33" width="12" height="3"/><rect class="sd" x="30" y="33" width="6" height="3"/><rect class="px" x="36" y="33" width="3" height="3"/><rect class="px" x="6" y="36" width="33" height="3"/><rect class="px" x="6" y="39" width="3" height="3"/><rect x="9" y="39" width="21" height="3"/><rect class="sd" x="30" y="39" width="6" height="3"/><rect class="px" x="36" y="39" width="3" height="3"/><rect class="px" x="6" y="42" width="33" height="3"/>'
} },
  // 아래 셋은 클래식 모양에 재질만 바꿔 입혀요(모양은 밑에서 클래식 것을 넣어요). 색·무늬는 styles.css와 index.template.html의 그라데이션·무늬(pdefs)
  { k: 'marble', n: '대리석', p: null },
  { k: 'metal', n: '금속', p: null },
  { k: 'contrast', n: '고대비', p: null, flat: true } // 고대비는 입체 효과 없이 늘 평평하게(굵은 외곽선)
];
PIECE_SETS.forEach(x => { if (!x.p) x.p = PIECE_SETS[0].p; });
// 입체 기물은 필터 없이 그림으로만 표현해요: 바닥 그림자 → 몸통(그라데이션) → 안쪽 밝은 테두리·어두운 테두리 → 윤곽선
function pieceSvg(color, type, set, flat) {
  const ps = PIECE_SETS.find(x => x.k === (set || PREF.pieces)) || PIECE_SETS[0], d = ps.p[type];
  if (flat || !PREF.p3d || ps.flat) return '<svg class="pc set-' + ps.k + ' ' + color + '" viewBox="0 0 45 45" aria-hidden="true"><g>' + d + '</g></svg>';
  return '<svg class="pc d3 set-' + ps.k + ' ' + color + '" viewBox="0 0 45 45" aria-hidden="true"><g class="sh" transform="translate(.6 2.1)">' + d + '</g><g class="bd">' + d + '</g>' +
    '<g class="rim" clip-path="url(#cp-' + ps.k + '-' + type + ')"><g class="hl" transform="translate(1.15 1.15)">' + d + '</g><g class="lo" transform="translate(-1.2 -1.2)">' + d + '</g></g><g class="ol">' + d + '</g></svg>';
}
function initPieceDefs() {
  const defs = document.getElementById('pdefs'); if (!defs) return;
  let h = '';
  for (const ps of PIECE_SETS) for (const t in ps.p) h += '<clipPath id="cp-' + ps.k + '-' + t + '">' + ps.p[t] + '</clipPath>';
  defs.insertAdjacentHTML('beforeend', h);
}
// 수 이름 뒤 조사: 마지막 글자를 읽었을 때 받침이 있으면 '을', 없으면 '를' (e4를, Nf3을, O-O를)
function eul(san) { const c = strip(san).slice(-1); return san + ('1Ll3Mm6Nn78'.includes(c) ? '을' : '를'); }
const delay = ms => new Promise(r => setTimeout(r, ms));

if (typeof Chess === 'undefined') {
  $app.innerHTML = '<p>체스 규칙 엔진을 불러오지 못했어요. 파일이 손상됐을 수 있어요.</p>';
  return;
}

/* ---------- progress store ---------- */
const LS_KEY = 'opening-drill-v1';
const blankP = () => ({ lv: {}, miss: {}, learned: {}, done: {}, due: {}, iv: {}, days: {}, dv: {}, bg: {}, mx: {} });
let P = blankP();
try { const raw = localStorage.getItem(LS_KEY); if (raw) P = Object.assign(P, JSON.parse(raw)); } catch (e) {}
let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 600);
}
function saveNow() { // 모아 두었다가 저장해요. 앱을 벗어날 때는 기다리지 않고 바로 저장해요(판이 끝나자마자 앱을 닫아도 기록이 남게)
  if (!saveTimer) return;
  clearTimeout(saveTimer); saveTimer = null;
  try { localStorage.setItem(LS_KEY, JSON.stringify(P)); } catch (e) {}
}
addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
function mergeIn(o) {
  if (!o) return;
  for (const k of ['lv', 'miss', 'done', 'due', 'iv', 'days', 'dv']) {
    P[k] = P[k] || {};
    const src = o[k] || {};
    for (const id in src) {
      if (typeof src[id] === 'object') {
        P[k][id] = P[k][id] || {};
        for (const p in src[id]) P[k][id][p] = Math.max(P[k][id][p] || 0, src[id][p] || 0);
      } else P[k][id] = Math.max(P[k][id] || 0, src[id] || 0);
    }
  }
  for (const id in (o.learned || {})) if (o.learned[id]) P.learned[id] = true;
  P.bg = P.bg || {}; for (const k in (o.bg || {})) if (!P.bg[k]) P.bg[k] = o.bg[k]; // 봇 대국 기록은 판마다 하나라 합치기만 해요
  if (o.ad && (!P.ad || (o.ad.n || 0) > (P.ad.n || 0))) P.ad = o.ad; // 실력 맞춤 봇: 판을 더 많이 둔 쪽
  for (const r in (o.ld || {})) { P.ld = P.ld || {}; const a = P.ld[r], b = o.ld[r]; P.ld[r] = a ? { s: a.s.map((x, i) => x || b.s[i]), p: Math.max(a.p, b.p), w: Math.max(a.w, b.w) } : b; } // 봇 사다리: 별은 하나라도 받았으면
  if (o.nq && (!P.nq || (o.nq.n || 0) > (P.nq.n || 0))) P.nq = Object.assign({}, o.nq, { best: Math.max(o.nq.best || 0, (P.nq && P.nq.best) || 0) }); // 이름 맞히기
  P.mx = P.mx || {}; for (const k in (o.mx || {})) if (!P.mx[k] || (o.mx[k].t || 0) > (P.mx[k].t || 0)) P.mx[k] = o.mx[k]; // 내 실수 문제: 더 최근 것
}
// 기록 백업: 기록은 이 브라우저(localStorage)에만 있어요. 내보낸 때를 따로 적어 두고, 일주일이 지나면 시작 화면에서 알려 줘요.
const BK_KEY = 'opening-drill-backup';
const bkDump = () => JSON.stringify({ app: 'opening-drill', v: 1, at: new Date().toISOString(), P, PREF });
function bkInfo() { try { return JSON.parse(localStorage.getItem(BK_KEY)) || {}; } catch (e) { return {}; } }
function bkMark(k) { const o = bkInfo(); o[k] = Date.now(); try { localStorage.setItem(BK_KEY, JSON.stringify(o)); } catch (e) {} }
function bkDue() { // 기록이 어느 정도 쌓였고, 마지막 백업(또는 「다음에」)에서 7일이 지났으면
  const n = Object.keys(P.learned || {}).length + Object.keys(P.bg || {}).length;
  if (n < 3) return false;
  const o = bkInfo(), t = Math.max(o.done || 0, o.later || 0);
  return Date.now() - t > 7 * 864e5;
}
function bkFile() { // 파일로 내보내기. 파일 이름을 돌려줘요(안 되면 예외)
  const d = new Date(), name = 'opening-drill-기록-' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '.json';
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bkDump()], { type: 'application/json' })); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  bkMark('done'); return name;
}
let PREF = { infl: true, snd: true, board: 'green', pieces: 'classic', p3d: true, auto: false, weak: true, posq: true, dev: true, mid: true, vib: true, mx: true, pre: true, botTC: '0',
  botMode: 'free', botP: 'atk', botLine: '*', botLineSide: 'mine', botSide: 'r' };
// 설정 '중반 계획 이어 두기': 켜면 오프닝 수순 뒤에 cont 를 붙여요
function applyMid() { for (const L of LINES) L.moves = PREF.mid && L.cont.length ? L.base.concat(L.cont) : L.base; }
const BOARDS = [
  { k: 'green', n: '초록', l: '#ecebd5', d: '#7b9a5d' },
  { k: 'wood', n: '나무', l: '#ecd9b6', d: '#b28862' },
  { k: 'blue', n: '파랑', l: '#e4e9ef', d: '#7d95b3' }
];
function applyBoard() {
  const b = BOARDS.find(x => x.k === PREF.board) || BOARDS[0], st = document.documentElement.style;
  st.setProperty('--sq-l', b.l); st.setProperty('--sq-d', b.d);
  document.documentElement.classList.toggle('p3d', !!PREF.p3d);
}
let AC = null, NOISE = null, BUS = null;
function audio() {
  AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state !== 'running') AC.resume();
  if (!BUS) { // 모든 소리를 압축기에 모아요: 큰 소리는 눌러 찢어지지 않게, 작은 소리는 폰 스피커에서도 들리게
    const c = AC.createDynamicsCompressor(), g = AC.createGain();
    c.threshold.value = -16; c.knee.value = 12; c.ratio.value = 4; c.attack.value = .002; c.release.value = .15; g.gain.value = 1.1;
    const clip = AC.createWaveShaper(), cv = new Float32Array(1025); // 마지막에 부드럽게 눌러서 소리가 '지직' 찢어지지 않게 해요
    for (let i = 0; i < cv.length; i++) { const x = i / 512 - 1; cv[i] = Math.tanh(1.6 * x) / Math.tanh(1.6); }
    clip.curve = cv; c.connect(g); g.connect(clip); clip.connect(AC.destination); BUS = c;
  }
  return AC;
}
// 폰 브라우저는 손가락을 뗄 때(터치 끝·클릭)에만 소리를 허락해요. 그래서 첫 터치 때 소리 장치를 미리 켜 둬요.
['pointerup', 'touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, () => { if (PREF.snd) { try { audio(); } catch (e) {} } }, { capture: true, passive: true }));
// 진동(안드로이드만): 수의 종류마다 다른 떨림
const VIB = { move: 12, cap: [22], castle: [10, 50, 14], check: [20, 45, 30], mate: [40, 60, 90], promo: [10, 30, 10, 30, 20] };
function snd(kind, opp) {
  if (PREF.vib && VIB[kind] && navigator.vibrate) { try { navigator.vibrate(opp ? (Array.isArray(VIB[kind]) ? VIB[kind].map(x => Math.round(x * .6)) : 8) : VIB[kind]); } catch (e) {} }
  if (!PREF.snd) return;
  try {
    const A = audio(), t = A.currentTime + .005;
    // 음 하나(종소리·알림용): f 에서 시작해 (f2가 있으면) f2 로 미끄러져요
    const T = (f, at, dur, type, vol, f2) => {
      const o = A.createOscillator(), g = A.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t + at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + at + dur);
      g.gain.setValueAtTime(.0001, t + at); g.gain.linearRampToValueAtTime(vol, t + at + .008); g.gain.exponentialRampToValueAtTime(.0001, t + at + dur);
      o.connect(g); g.connect(BUS); o.start(t + at); o.stop(t + at + dur + .03);
    };
    // 공명: 잡음을 좁은 대역으로 걸러 나무가 '통' 하고 울리는 음을 만들어요(같은 잡음을 매번 다른 곳부터 써서 소리가 조금씩 달라요)
    const R = (at, f, q, dur, vol) => {
      if (!NOISE) { NOISE = A.createBuffer(1, Math.floor(A.sampleRate * .5), A.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const n = A.createBufferSource(), bp = A.createBiquadFilter(), g = A.createGain();
      n.buffer = NOISE; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
      g.gain.setValueAtTime(.0001, t + at); g.gain.linearRampToValueAtTime(vol, t + at + .0015); g.gain.exponentialRampToValueAtTime(.0001, t + at + dur);
      n.connect(bp); bp.connect(g); g.connect(BUS); n.start(t + at, Math.random() * .4); n.stop(t + at + dur + .02);
    };
    // 판이 울리는 낮은 '쿵': 높이가 살짝 내려가며 사라져요
    const B = (at, f, dur, vol) => {
      const o = A.createOscillator(), g = A.createGain();
      o.frequency.setValueAtTime(f, t + at); o.frequency.exponentialRampToValueAtTime(f * .72, t + at + dur);
      g.gain.setValueAtTime(.0001, t + at); g.gain.linearRampToValueAtTime(vol, t + at + .003); g.gain.exponentialRampToValueAtTime(.0001, t + at + dur);
      o.connect(g); g.connect(BUS); o.start(t + at); o.stop(t + at + dur + .03);
    };
    // 나무 기물이 나무 판에 닿는 소리 = 닿는 순간 '딱' + 기물 몸통의 울림 세 개 + 판의 '쿵'. 둘 때마다 높이·세기가 조금씩 달라요.
    const knock = (at, p, vol) => {
      const k = p * (1 + (Math.random() - .5) * .07), v = vol * (.9 + Math.random() * .2);
      R(at, 3600 * k, 1.4, .011, v * 2.2);
      R(at, 1000 * k, 8, .075, v * 9);
      R(at, 2250 * k, 11, .045, v * 6);
      R(at, 4100 * k, 13, .026, v * 3.5);
      B(at, 205 * k, .1, v * .5); B(at, 410 * k, .05, v * .22);
    };
    const pitch = opp ? .9 : 1; // 상대 수는 조금 낮게
    if (kind === 'move') { knock(0, pitch, .78); knock(.034, pitch * 1.3, .09); }
    else if (kind === 'cap') { knock(0, pitch * 1.45, .3); R(.006, 5200, 2, .03, .16); knock(.05, pitch * .86, .66); } // 기물끼리 '딱' 부딪히고 묵직하게 놓여요
    else if (kind === 'castle') { knock(0, pitch * .95, .62); knock(.12, pitch * 1.08, .56); } // 킹, 그리고 룩
    else if (kind === 'check' || kind === 'mate') {
      knock(0, pitch, .78);
      T(1319, .05, .5, 'sine', .07); T(1976, .05, .32, 'sine', .035); T(3520, .05, .12, 'sine', .012); // 가벼운 '띵'
      if (kind === 'mate') { T(988, .2, .7, 'sine', .07); T(1480, .2, .5, 'sine', .03); }
    }
    else if (kind === 'promo') { knock(0, pitch, .78); [1568, 2093, 2637, 3136].forEach((f, i) => T(f, .06 + i * .055, .22, 'sine', .055)); }
    else if (kind === 'start') { T(784, 0, .2, 'triangle', .12); T(1047, .12, .35, 'triangle', .12); }
    else if (kind === 'win') { [523, 659, 784, 1047].forEach((f, i) => { T(f, i * .11, .3 + i * .08, 'triangle', .15); T(f * 2, i * .11, .2, 'sine', .03); }); T(1568, .44, .6, 'sine', .05); }
    else if (kind === 'lose') { T(392, 0, .3, 'triangle', .15); T(311, .2, .3, 'triangle', .15); T(262, .4, .7, 'triangle', .16); }
    else if (kind === 'draw') { T(659, 0, .25, 'triangle', .13); T(523, .18, .5, 'triangle', .13); T(784, .18, .5, 'sine', .04); }
    else if (kind === 'ok') { T(784, 0, .13, 'sine', .12); T(1175, .1, .24, 'sine', .12); }
    else if (kind === 'bad') { T(330, 0, .15, 'triangle', .26, 230); T(247, .13, .24, 'triangle', .26, 175); }
    else if (kind === 'alt') { T(659, 0, .22, 'sine', .11); }
    else if (kind === 'done') { T(523, 0, .14, 'triangle', .24); T(659, .12, .14, 'triangle', .24); T(784, .24, .14, 'triangle', .24); T(1047, .36, .42, 'triangle', .26); }
  } catch (e) {}
}
// 둔 수에 맞는 소리(메이트·체크·캐슬링·승진·잡기·보통). 판(S.game)에 수를 둔 직후에 불러요.
function mvSnd(r) {
  const g = S && S.game, opp = !!(S && S.line && r.color !== S.line.side);
  snd(g && g.in_checkmate() ? 'mate' : g && g.in_check() ? 'check' : /[kq]/.test(r.flags) ? 'castle' : r.promotion ? 'promo' : r.captured ? 'cap' : 'move', opp);
}
try { const pr = localStorage.getItem('opening-drill-pref'); if (pr) PREF = Object.assign(PREF, JSON.parse(pr)); } catch (e) {}
applyBoard();
applyMid();
initPieceDefs();
function savePref() { try { localStorage.setItem('opening-drill-pref', JSON.stringify(PREF)); } catch (e) {} }
const lvOf = (id, ply) => (P.lv[id] && P.lv[id][ply]) || 0;
function setLv(id, ply, v) { P.lv[id] = P.lv[id] || {}; P.lv[id][ply] = Math.max(0, Math.min(3, v)); save(); }
function addMiss(id, ply) { P.miss[id] = P.miss[id] || {}; P.miss[id][ply] = (P.miss[id][ply] || 0) + 1; save(); }
const userPlies = L => L.moves.map((m, i) => i).filter(i => (i % 2 === 0 ? 'w' : 'b') === L.side);
function mastery(L) {
  const ps = userPlies(L);
  const sum = ps.reduce((a, p) => a + lvOf(L.id, p), 0);
  return { pct: Math.round(sum / (ps.length * 3) * 100), avg: sum / ps.length };
}
/* ---------- 간격 반복: 수마다 다음 복습 날짜(due)와 간격(iv, 일)을 기억해요 ---------- */
const STEPS = [1, 3, 7, 16, 35, 70];
function today() { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
function ivOf(id, ply) { const v = P.iv[id] && P.iv[id][ply]; return v === undefined ? 0 : v; }
// 예전 기록(날짜 없음)이나 새로 배운 수에 첫 일정을 붙여요: 익힌 정도에 맞춰 간격을 주고 오늘부터 복습
function initSched() {
  let ch = false;
  for (const L of LINES) {
    if (!P.learned[L.id]) continue;
    for (const p of userPlies(L)) {
      if (P.iv[L.id] && P.iv[L.id][p] !== undefined) continue;
      P.iv[L.id] = P.iv[L.id] || {}; P.due[L.id] = P.due[L.id] || {};
      P.iv[L.id][p] = [0, 0, 1, 3][lvOf(L.id, p)];
      if (P.due[L.id][p] === undefined) P.due[L.id][p] = today();
      ch = true;
    }
  }
  if (ch) save();
}
function dueOf(id, ply) { const v = P.due[id] && P.due[id][ply]; return v === undefined ? today() : v; }
// ok: 한 번에 맞힘 → 복습 날이 된 수만 간격을 한 단계 늘려요. 틀리면 오늘 다시.
function sched(id, ply, ok) {
  const t = today(), was = dueOf(id, ply);
  P.due[id] = P.due[id] || {}; P.iv[id] = P.iv[id] || {};
  if (!ok) { P.iv[id][ply] = 0; P.due[id][ply] = t; }
  else if (was <= t) {
    const cur = ivOf(id, ply), nx = STEPS.find(x => x > cur) || STEPS[STEPS.length - 1];
    P.iv[id][ply] = nx; P.due[id][ply] = t + nx;
  } else { P.iv[id][ply] = ivOf(id, ply); P.due[id][ply] = was; }
  save();
  return P.due[id][ply] - t;
}
// 날짜별 활동 기록(연속 일수, 주간 통계)
function bump() { const t = today(); P.days = P.days || {}; P.days[t] = (P.days[t] || 0) + 1; for (const d in P.days) if (+d < t - 120) delete P.days[d]; save(); }
function streak() { const t = today(), D = P.days || {}; let d = D[t] ? t : t - 1, n = 0; while (D[d]) { n++; d--; } return n; }
function lastDays(k) { const t = today(), D = P.days || {}, out = []; for (let i = k - 1; i >= 0; i--) out.push({ day: t - i, n: D[t - i] || 0 }); return out; }
function isReady(L) { return !!P.learned[L.id] && userPlies(L).every(p => lvOf(L.id, p) >= 2); }
function dayLabel(n) { return n <= 0 ? '오늘' : n === 1 ? '내일' : n + '일 뒤'; }
function learnedItems() {
  const t = today(), out = [];
  for (const L of LINES) {
    if (!P.learned[L.id]) continue;
    for (const p of userPlies(L)) out.push({ id: L.id, ply: p, wait: dueOf(L.id, p) - t });
  }
  return out;
}
function dueCount() { return learnedItems().filter(x => x.wait <= 0).length + mxDue().length; }
function moveLabel(L, ply) {
  const n = Math.floor(ply / 2) + 1;
  return (ply % 2 === 0 ? n + '.' : n + '...') + L.moves[ply].san;
}

/* ---------- review queue ---------- */
const SESSION = 12;
function buildQueue(early) {
  const all = learnedItems();
  let pool = all.filter(x => x.wait <= 0);
  const totalDue = pool.length;
  if (early && !pool.length) pool = all.slice().sort((a, b) => a.wait - b.wait).slice(0, 8);
  // 가장 오래 밀린 수, 약한 수부터
  pool.forEach(x => { x.key = x.wait * 10 + lvOf(x.id, x.ply) + Math.random(); });
  pool.sort((a, b) => a.key - b.key);
  pool = pool.slice(0, SESSION);
  pool.sort(() => Math.random() - .5);
  // avoid the same line twice in a row
  for (let i = 1; i < pool.length; i++) {
    if (pool[i].id === pool[i - 1].id) {
      const j = pool.findIndex((x, k) => k > i && x.id !== pool[i - 1].id);
      if (j > 0) [pool[i], pool[j]] = [pool[j], pool[i]];
    }
  }
  const q = pool.map(it => {
    const m = byId(it.id).moves[it.ply];
    const type = m.why && lvOf(it.id, it.ply) >= 2 && Math.random() < .45 ? 'why' : 'move';
    return { id: it.id, ply: it.ply, type };
  });
  shuffle(mxDue()).slice(0, 4).forEach(id => q.splice(Math.floor(Math.random() * (q.length + 1)), 0, { id, type: 'mx' })); // 내 실수 문제도 섞어요
  q.totalDue = totalDue; q.early = !!early && !totalDue;
  return q;
}

/* ---------- board ---------- */
const FILES = 'abcdefgh';
function sqName(fi, ri) { return FILES[fi] + (ri + 1); }
function sqXY(sq, orient) {
  const f = FILES.indexOf(sq[0]), r = +sq[1] - 1;
  return orient === 'w' ? { x: f, y: 7 - r } : { x: 7 - f, y: r };
}
const PNAME = { p: '폰', n: '나이트', b: '비숍', r: '룩', q: '퀸', k: '킹' };
const PVAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
function influence(game, sq) {
  const pc = game.get(sq); if (!pc) return null;
  const f = FILES.indexOf(sq[0]), r = +sq[1] - 1;
  const I = { from: sq, piece: pc, ctrl: [], atk: [], def: [], pins: [] };
  const at = (ff, rr) => (ff < 0 || ff > 7 || rr < 0 || rr > 7) ? undefined : FILES[ff] + (rr + 1);
  const touch = s => { const t = game.get(s); if (!t) { I.ctrl.push(s); return null; } if (t.color !== pc.color) I.atk.push(s); else if (t.type !== 'k') I.def.push(s); return t; };
  const jumps = { n: [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], k: [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]] };
  const slides = { b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], r: [[1, 0], [-1, 0], [0, 1], [0, -1]] };
  slides.q = slides.b.concat(slides.r);
  if (pc.type === 'p') {
    const d = pc.color === 'w' ? 1 : -1;
    for (const df of [-1, 1]) { const s = at(f + df, r + d); if (s) touch(s); }
  } else if (jumps[pc.type]) {
    for (const [df, dr] of jumps[pc.type]) { const s = at(f + df, r + dr); if (s) touch(s); }
  } else {
    for (const [df, dr] of slides[pc.type]) {
      let k = 1, s;
      while ((s = at(f + df * k, r + dr * k))) {
        const t = touch(s);
        if (t) {
          if (t.color !== pc.color && t.type !== 'k') { // look behind the first enemy piece for a pin
            let k2 = k + 1, s2;
            while ((s2 = at(f + df * k2, r + dr * k2))) {
              const t2 = game.get(s2);
              if (t2) { if (t2.color !== pc.color && 'kqr'.includes(t2.type) && PVAL[t2.type] > PVAL[t.type]) I.pins.push({ via: s, target: s2 }); break; }
              k2++;
            }
          }
          break;
        }
        k++;
      }
    }
  }
  return I;
}
function inflHtml(I, game) {
  if (!I) return '';
  const nm = s => s + ' ' + PNAME[game.get(s).type];
  const rows = [];
  const kingHit = I.atk.find(s => game.get(s).type === 'k');
  if (I.atk.length) rows.push('<div class="r"><span class="lg atk">공격</span><span>' + I.atk.map(nm).join(', ') + (kingHit ? ' · <b>체크!</b>' : '') + '</span></div>');
  if (I.def.length) rows.push('<div class="r"><span class="lg def">지킴</span><span>' + I.def.map(nm).join(', ') + '</span></div>');
  for (const pn of I.pins) rows.push('<div class="r"><span class="lg pin">핀</span><span>' + nm(pn.via) + ' 뒤에 ' + nm(pn.target) + '. 앞 기물이 움직이면 뒤가 잡혀요</span></div>');
  if (I.ctrl.length) rows.push('<div class="r"><span class="lg ctrl">노리는 칸</span><span class="mono">' + I.ctrl.join(' ') + '</span></div>');
  if (!rows.length) return '';
  const c = I.piece.color === 'w' ? '백' : '흑';
  return '<div class="infl"><span class="who2">' + I.from + ' ' + c + ' ' + PNAME[I.piece.type] + (I.piece.type === 'n' ? '가' : '이') + ' 하는 일</span>' + rows.join('') + '</div>';
}
function drawBoard(el, game, o) {
  o = o || {};
  const orient = o.orient || 'w';
  let html = '<div class="board">';
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const fi = orient === 'w' ? x : 7 - x, ri = orient === 'w' ? 7 - y : y;
    const sq = sqName(fi, ri), p = game.get(sq);
    const cls = ['sq', (fi + ri) % 2 === 0 ? 'd' : 'l'];
    if (o.last && (o.last.from === sq || o.last.to === sq)) cls.push('last');
    if (o.sel === sq) cls.push('sel');
    if (o.hint && o.hint.includes(sq)) cls.push('hint');
    if (o.near && o.near.includes(sq)) cls.push('near');
    if (o.bad && o.bad.includes(sq)) cls.push('bad');
    if (o.land && o.land.includes(sq)) cls.push('land');
    if (o.mated === sq) cls.push('matedk');
    if (o.pre && o.pre.includes(sq)) cls.push('pre');
    if (o.preSel === sq) cls.push('presel');
    let inner = '';
    if (o.check === sq) inner += '<span class="chkfx' + (o.mated === sq ? ' mate' : '') + (o.fresh ? ' fresh' : '') + '"></span>';
    if (!o.mini) {
      if (x === 0) inner += '<span class="co r">' + (ri + 1) + '</span>';
      if (y === 7) inner += '<span class="co f">' + FILES[fi] + '</span>';
    }
    if (p) inner += pieceSvg(p.color, p.type, null, o.flat);
    if (o.badge && o.badge.sq === sq) inner += '<span class="badge ' + o.badge.kind + '">' + (o.badge.kind.slice(0, 2) === 'g-' ? grIcon(o.badge.kind.slice(2)) : { ok: '✓', bad: '✕', alt: '!?' }[o.badge.kind]) + '</span>';
    if (o.targets && o.targets.includes(sq)) inner += p ? '<span class="ring"></span>' : '<span class="dot"></span>';
    if (o.preTargets && o.preTargets.includes(sq)) inner += '<span class="pdot"></span>';
    html += '<div class="' + cls.join(' ') + '" data-sq="' + sq + '">' + inner + '</div>';
  }
  html += '</div>';
  const line = (from, to, color, mk, w, dash, cls) => {
    const a = sqXY(from, orient), b = sqXY(to, orient);
    const x1 = a.x + .5, y1 = a.y + .5, x2 = b.x + .5, y2 = b.y + .5;
    const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    const sx = x1 + ux * .22, sy = y1 + uy * .22, ex = x2 - ux * .34, ey = y2 - uy * .34;
    return '<line class="' + (cls || '') + '" x1="' + sx + '" y1="' + sy + '" x2="' + ex + '" y2="' + ey + '" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray=".14 .12"' : '') + ' marker-end="url(#' + mk + ')"/>';
  };
  if (o.arrow || o.infl) {
    const mk = (id, c) => '<marker id="' + id + '" markerWidth="3" markerHeight="3" refX="1.4" refY="1.5" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L3,1.5 L0,3 z" fill="' + c + '"/></marker>';
    let svg = '<svg class="arrows' + (o.fresh ? ' fresh' : '') + '" viewBox="0 0 8 8" aria-hidden="true"><defs>' + mk('ah', 'var(--arrow)') + mk('ah-a', 'var(--atk)') + mk('ah-d', 'var(--def)') + '</defs>';
    if (o.infl) {
      const I = o.infl;
      for (const c of I.ctrl) { const p = sqXY(c, orient); svg += '<circle class="inf" cx="' + (p.x + .5) + '" cy="' + (p.y + .5) + '" r=".1" fill="var(--ctrl)"/>'; }
      for (const t of I.def) svg += line(I.from, t, 'var(--def)', 'ah-d', '.09', false, 'inf');
      for (const t of I.atk) svg += line(I.from, t, 'var(--atk)', 'ah-a', '.11', false, 'inf');
      for (const pn of I.pins) svg += line(pn.via, pn.target, 'var(--atk)', 'ah-a', '.07', true, 'inf');
    }
    if (o.arrow) svg += line(o.arrow.from, o.arrow.to, 'var(--arrow)', 'ah', '.18');
    html += svg + '</svg>';
  }
  el.innerHTML = html;
}

/* ---------- views ---------- */
let view = 'home', S = null, homeQueue = null, curFirst = 'e4';
function go(v, arg) {
  view = v;
  if (v === 'home' || v === 'start') homeQueue = buildQueue();
  if (v === 'intro') S = { line: byId(arg) };
  if (v === 'first') curFirst = arg;
  render();
  window.scrollTo(0, 0);
}
function render() {
  document.querySelector('.wrap').dataset.view = view;
  document.getElementById('nav-start').setAttribute('aria-current', ['start', 'bots', 'ladder'].includes(view));
  document.getElementById('nav-home').setAttribute('aria-current', !['start', 'bots', 'ladder', 'rec', 'pgn', 'set'].includes(view));
  document.getElementById('nav-set').setAttribute('aria-current', view === 'set');
  document.getElementById('nav-pgn').setAttribute('aria-current', view === 'pgn');
  document.getElementById('nav-rec').setAttribute('aria-current', view === 'rec');
  if (view === 'start') renderStart();
  else if (view === 'home') renderHome();
  else if (view === 'first') renderFirst();
  else if (view === 'pgn') renderPgn();
  else if (view === 'intro') renderIntro();
  else if (view === 'rec') renderRec();
  else if (view === 'set') renderSet();
  else if (view === 'bots') renderBots();
  else if (view === 'ladder') renderLadder();
  else if (view === 'nameq') renderNameQ();
  else if (view === 'play') { renderPlay(); decoratePlay(); }
  playChrome();
}
document.getElementById('brand').onclick = () => go('start');
document.getElementById('nav-start').onclick = () => go('start');
document.getElementById('nav-home').onclick = () => go('home');
document.getElementById('nav-rec').onclick = () => go('rec');
document.getElementById('nav-pgn').onclick = () => go('pgn');
document.getElementById('nav-set').onclick = () => go('set');

function diagramHtml(id, orient, mini) {
  return '<div class="diagram' + (mini ? ' mini' : '') + '"><div class="board-wrap" id="' + id + '"></div></div>';
}
const posCache = {};
function finalPos(L) {
  if (!posCache[L.id]) { const g = new Chess(); L.base.forEach(m => g.move(m.san)); posCache[L.id] = g; }
  return posCache[L.id];
}
function lineLabel(L) { const F = FIRSTS.find(f => f.k === firstKey(L)); return F.t + ' · ' + SECTIONS[sectionOf(L)].n; }
function statusHtml(L) {
  if (!P.learned[L.id]) return '<span class="chip">배우기 전</span>';
  const t = today(), waits = userPlies(L).map(p => dueOf(L.id, p) - t), due = waits.filter(w => w <= 0).length;
  const chip = due ? '<span class="chip due">오늘 ' + due + '수</span>' : '<span class="chip ok">✓ ' + dayLabel(Math.min.apply(null, waits)) + '</span>';
  const pct = mastery(L).pct;
  return chip + (isReady(L) ? '<span class="chip rdy">실전 준비</span>' : '') + '<span class="pbar" role="img" aria-label="숙련도 ' + pct + '%"><i style="width:' + pct + '%"></i></span>';
}
function renderHome() {
  if (!homeQueue) homeQueue = buildQueue();
  const q = homeQueue;
  let h = '<div class="home">';
  if (q.length) {
    h += '<section class="homework"><div><span class="label">오늘의 복습</span><h2>' + q.length + '문제</h2><p>약 ' + Math.max(2, Math.ceil(q.length * .4)) + '분 · ' + (q.totalDue > q.length ? '오늘 복습할 ' + q.totalDue + '수 중 급한 것부터' : '복습할 날이 된 수만 섞어서 내요') + '</p></div>' +
      '<button class="btn primary" id="startReview" type="button">복습 시작</button></section>';
  } else if (learnedItems().length) {
    const up = learnedItems(), nx = Math.min.apply(null, up.map(x => x.wait)), cnt = up.filter(x => x.wait === nx).length;
    h += '<section class="homework"><div><span class="label">오늘의 복습</span><h2>오늘은 끝났어요</h2><p>다음 복습은 ' + dayLabel(nx) + ', ' + cnt + '수예요.</p></div>' +
      '<button class="btn" id="startEarly" type="button">미리 복습</button></section>';
  } else {
    h += '<section class="homework"><div><span class="label">시작하기</span><h2>오프닝을 하나 배워 보세요</h2><p>배운 수는 잊을 때쯤 여기에서 다시 물어봐요.</p></div>' +
      '<button class="btn primary" id="startFirst" type="button">이탈리안 게임 배우기</button></section>';
  }
  const nLearn = LINES.filter(l => P.learned[l.id]).length, wk = lastDays(7).reduce((a, x) => a + x.n, 0);
  h += '<div class="stats"><div><b>' + streak() + '</b><span>연속 일수</span></div><div><b>' + wk + '</b><span>7일간 문제</span></div><div><b>' + nLearn + '<small>/' + LINES.length + '</small></b><span>배운 오프닝</span></div><div><b>' + LINES.filter(isReady).length + '</b><span>실전 준비</span></div></div>';
  const fw = forkPool('w').length, fb = forkPool('b').length, drills = [];
  const drow = (k, ic, t, d) => '<li><button class="drow" type="button" data-drill="' + k + '"><span class="dic">' + DICON[ic] + '</span><span class="dtx"><b>' + t + '</b><small>' + d + '</small></span><span class="chev" aria-hidden="true">›</span></button></li>';
  const wl = weakList(), dp = devPool().length;
  if (PREF.weak && wl.length) drills.push(drow('weak', 'weak', '약점 집중 복습', '자주 틀린 수 ' + Math.min(10, wl.length) + '개만 모아서'));
  if (PREF.posq && posqPool().length >= 4) drills.push(drow('posq', 'posq', '포지션 퀴즈', '중간 장면을 바로 띄워요 · 6문제'));
  if (PREF.dev && dp) drills.push(drow('dev', 'dev', '수순 이탈 대응', '상대가 책에 없는 수를 두면 · ' + Math.min(8, dp) + '문제'));
  const mxn = mxIds().length;
  if (PREF.mx !== false && mxn) drills.unshift(drow('mx', 'mx', '내 실수 다시 풀기', '복기에서 찾은 내 실수 자리 · ' + Math.min(8, mxn) + '문제' + (mxDue().length ? ' · 오늘 ' + mxDue().length + '개' : '')));
  drills.push(drow('nameq', 'nameq', '오프닝 이름 맞히기', '판을 보고 어떤 오프닝인지 골라요 · 10문제' + (P.nq && P.nq.best ? ' · 최고 ' + P.nq.best + '점' : '')));
  if (fw >= 2) drills.push(drow('fork-w', 'fork', '갈림길 연습 · 백으로', '배운 ' + fw + '개를 섞어 상대가 길을 골라요'));
  if (fb >= 2) drills.push(drow('fork-b', 'fork', '갈림길 연습 · 흑으로', '배운 ' + fb + '개를 섞어 상대가 길을 골라요'));
  if (drills.length) h += '<section class="chapter"><div class="chead"><h2>골라서 연습</h2><span class="muted">원하는 연습을 골라요</span></div><ul class="drills">' + drills.join('') + '</ul></section>';
  const est = myEst();
  h += '<section class="homework fork"><div><span class="label ink">봇과 두기</span><h2>레이팅별 봇과 한 판</h2><p>' + (est ? '내 추정 레이팅 <b>' + est.r + '</b> · 최근 ' + est.n + '판 기준' : '400부터 2200까지. 성향이 뚜렷한 봇과 오프닝을 정해 두는 봇도 있어요.') + '</p></div><div class="frow">' +
    (botLoad() ? '<button class="btn primary" id="botRes" type="button">두던 판 이어서 · ' + Math.ceil(botLoad().moves.length / 2) + '수째</button>' : '') + '<button class="btn' + (botLoad() ? '' : ' primary') + '" id="toBots" type="button">봇 고르기</button></div></section>';
  h += '<section class="chapter"><div class="chead"><h2>첫 수로 고르기</h2><span class="muted">백이 맨 처음 움직이는 기물</span></div><ul class="toc firsts">';
  const t = today();
  for (const F of FIRSTS) {
    const lines = LINES.filter(l => firstKey(l) === F.k), learned = lines.filter(l => P.learned[l.id]);
    let due = 0;
    for (const L of learned) due += userPlies(L).filter(p => dueOf(L.id, p) <= t).length;
    h += '<li><button class="card ftile" type="button" data-first="' + F.k + '"><span class="thumb" data-fthumb="' + F.k + '"></span><span class="cbody"><span class="t">' + F.t + ' <small>' + F.n + '</small></span>' +
      '<span class="n">' + F.d + '</span><span class="crow"><span class="chip">오프닝 ' + lines.length + '개</span>' + (learned.length ? '<span class="chip ok">배운 것 ' + learned.length + '</span>' : '') + (due ? '<span class="chip due">오늘 ' + due + '수</span>' : '') + '</span></span></button></li>';
  }
  h += '</ul></section>';
  $app.innerHTML = h + '</div>';
  $app.querySelectorAll('[data-fthumb]').forEach(el => { const g = new Chess(); if (el.dataset.fthumb !== 'etc') g.move(el.dataset.fthumb); drawBoard(el, g, { orient: 'w', mini: true, flat: true }); });
  $app.querySelectorAll('[data-first]').forEach(b => b.onclick = () => go('first', b.dataset.first));
  $app.querySelectorAll('[data-drill]').forEach(b => b.onclick = () => { const k = b.dataset.drill; if (k === 'fork-w') startFork('w'); else if (k === 'fork-b') startFork('b'); else if (k === 'nameq') startNameQ(); else startDrill(k); });
  const tb = document.getElementById('toBots'); if (tb) tb.onclick = () => go('bots');
  const botRes = document.getElementById('botRes'); if (botRes) botRes.onclick = resumeBot;
  const sr = document.getElementById('startReview'); if (sr) sr.onclick = () => startReview();
  const se = document.getElementById('startEarly'); if (se) se.onclick = () => startReview(true);
  const sf = document.getElementById('startFirst'); if (sf) sf.onclick = () => go('intro', 'italian-w');
}
function renderFirst() {
  const F = FIRSTS.find(f => f.k === curFirst) || FIRSTS[0];
  let h = '<button class="back" id="back" type="button">← 첫 수 고르기</button><div class="home"><div class="fhead"><h1>' + F.t + '</h1><p class="muted">' + F.n + ' · ' + F.d + '</p></div>';
  SECTIONS.forEach((sec, si) => {
    const lines = LINES.filter(l => firstKey(l) === F.k && sectionOf(l) === si);
    if (!lines.length) return;
    h += '<section class="chapter"><div class="chead"><h2>' + sec.n + '</h2><span class="muted">' + sec.d + ' · ' + lines.length + '개</span></div><ul class="toc">';
    for (const L of lines) {
      const small = L.role ? ' · ' + L.role : L.variation ? ' · 변화' : '';
      h += '<li><button class="card" type="button" data-line="' + L.id + '"><span class="thumb" data-thumb="' + L.id + '"></span><span class="cbody"><span class="t">' + esc(L.title) + '</span>' +
        '<span class="n"><i class="side ' + L.side + '"></i>' + (L.side === 'w' ? '백' : '흑') + small + ' · ' + esc(L.sub) + '</span><span class="crow">' + statusHtml(L) + '</span></span></button></li>';
    }
    h += '</ul>';
    if (si < 2) { const side = si === 0 ? 'w' : 'b', n = forkPool(side, F.k).length; if (n >= 2) h += '<button class="btn forkbtn" data-fork="' + side + '" type="button">갈림길 연습 · 배운 ' + n + '개 섞기</button>'; }
    h += '</section>';
  });
  h += '<p class="legend"><span><span class="chip due">오늘 3수</span>오늘 복습할 수</span><span><span class="chip ok">✓ 3일 뒤</span>다음 복습까지</span><span><span class="chip rdy">실전 준비</span>모든 수를 두 번 이상 맞힘</span><span><span class="pbar"><i style="width:60%"></i></span>숙련도</span></p>';
  $app.innerHTML = h + '</div>';
  $app.querySelectorAll('[data-fork]').forEach(b => b.onclick = () => startFork(b.dataset.fork, F.k));
  $app.querySelectorAll('[data-thumb]').forEach(el => { const L = byId(el.dataset.thumb); drawBoard(el, finalPos(L), { orient: L.side, mini: true, flat: true }); });
  $app.querySelectorAll('[data-line]').forEach(b => b.onclick = () => go('intro', b.dataset.line));
  document.getElementById('back').onclick = () => go('home');
}

function analysisHtml(L) {
  if (!L.pros) return '';
  const trap = L.group === 'trap';
  return '<section class="analysis"><div class="pcgrid"><div><h3>' + (trap ? '알아두면 좋은 점' : '장점') + '</h3><ul class="plist pro">' + L.pros.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></div>' +
    '<div><h3>' + (trap ? '주의할 점' : '단점') + '</h3><ul class="plist con">' + L.cons.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></div></div>' +
    '<div><h3>' + (trap ? '그다음 흐름' : '오프닝 이후 전개') + '</h3><p class="after">' + esc(L.after) + '</p><p class="legend">읽는 법 · h3 = 폰을 h3 칸으로 · Nd2 = 나이트를 d2로 · ...Be6 = 흑이 비숍을 e6로 (N 나이트, B 비숍, R 룩, Q 퀸, K 킹)</p></div></section>';
}
// 소개 화면 아래쪽: 중반 계획, 수순 이탈, 수 순서 바뀜
function seqLabel(start, sans) { let t = ''; sans.forEach((x, i) => { const ply = start + i; t += (ply % 2 === 0 ? (ply / 2 + 1) + '.' : i === 0 ? (Math.floor(ply / 2) + 1) + '...' : '') + x + ' '; }); return t.trim(); }
let TKEYS = null;
// posKey(자리 열쇠)는 아래 한 곳에만 있어요(예전에 같은 이름이 두 번 있었고, 뒤의 것만 쓰이고 있었어요)
function transOf(L) { // 다른 오프닝과 수 순서만 달리 같은 자리에 닿는 곳을 찾아요
  if (!TKEYS) { TKEYS = {}; for (const X of LINES) { const g = new Chess(); let hs = ''; X.base.forEach((m, i) => { g.move(m.san); hs += strip(m.san) + ' '; if (i >= 3) { const k = posKey(g); (TKEYS[k] = TKEYS[k] || []).push({ id: X.id, h: hs }); } }); } }
  const out = {}, g = new Chess(); let hs = '';
  L.base.forEach((m, i) => { g.move(m.san); hs += strip(m.san) + ' '; if (i < 3) return; for (const x of TKEYS[posKey(g)] || []) if (x.id !== L.id && x.h !== hs && out[x.id] === undefined) out[x.id] = i; });
  return Object.keys(out).map(id => ({ L: byId(id), ply: out[id] }));
}
function extraHtml(L) {
  let h = '';
  if (PREF.mid && L.cont.length) h += '<div><h3>오프닝 뒤 중반 계획</h3><p class="after mono">' + esc(seqLabel(L.base.length, L.cont.map(m => m.san))) + '</p><p class="note-sm">배우기와 연습에서 수순에 이어서 둬요. 설정에서 끌 수 있어요.</p></div>';
  if (PREF.dev && L.dev.length) h += '<div><h3>상대가 책에 없는 수를 두면</h3><ul class="devlist">' + L.dev.map(D => '<li><span class="mono"><b>' + esc(numLabel(D.at, D.san)) + '</b> → ' + esc(numLabel(D.at + 1, D.reply)) + '</span><span>' + esc(D.note) + '</span></li>').join('') + '</ul>' +
    '<button class="btn" id="devDrill" type="button">이탈 대응 연습 · ' + L.dev.length + '문제</button></div>';
  const tr = L.trans.map(esc).concat(transOf(L).map(x => '「' + esc(x.L.title) + '」와 ' + esc(moveLabel(L, x.ply)) + ' 뒤 같은 자리가 돼요. 수 순서만 달라요.'));
  if (tr.length) h += '<div><h3>수 순서가 달라도</h3><ul class="plist">' + tr.map(t => '<li>' + t + '</li>').join('') + '</ul></div>';
  return h ? '<section class="analysis">' + h + '</section>' : '';
}
function renderIntro() {
  const L = S.line, learned = !!P.learned[L.id];
  $app.innerHTML = '<button class="back" id="back" type="button">← ' + FIRSTS.find(f => f.k === firstKey(L)).t + ' 오프닝</button>' +
    '<div class="intro"><div class="ihead"><span class="label">' + lineLabel(L) + (L.role ? ' · ' + L.role : '') + '</span>' +
    '<h1>' + esc(L.title) + '</h1><p class="lead-p">' + esc(L.summary) + '</p>' +
    '<div class="actions"><button class="btn ' + (learned ? '' : 'primary') + '" id="learn" type="button">배우기</button>' +
    '<button class="btn ' + (learned ? 'primary' : '') + '" id="practice" type="button">연습</button>' + (learned ? '<button class="btn" id="vary" type="button">변수 연습</button>' : '') + '</div>' +
    '<p class="note-sm">' + (learned ? '연습은 익힌 수를 자동으로 넘기고 약한 수부터 물어봐요.' : '배우기는 화살표를 따라 두고, 연습은 직접 찾아서 둬요.') + '</p></div>' +
    '<figure class="diagram-fig">' + diagramHtml('mini', L.side, true) + '<figcaption><b>목표 자리</b>' + L.base.length + '수 뒤 · ' + (L.side === 'w' ? '백' : '흑') + '으로 둬요<br><span class="mono">' + esc(L.sub) + '</span></figcaption></figure>' +
    '<div class="ibody"><h3 class="sheet-h">핵심 아이디어</h3><ul class="ideas">' + L.ideas.map(t => '<li><span>' + esc(t) + '</span></li>').join('') + '</ul>' + analysisHtml(L) + extraHtml(L) + '</div></div>';
  drawBoard(document.getElementById('mini'), finalPos(L), { orient: L.side, mini: true });
  document.getElementById('back').onclick = () => go('first', firstKey(L));
  document.getElementById('learn').onclick = () => startLine(L.id, 'learn');
  document.getElementById('practice').onclick = () => startLine(L.id, 'practice');
  const dd = document.getElementById('devDrill'); if (dd) dd.onclick = () => startDrill('dev', L.id);
  const vb = document.getElementById('vary'); if (vb) vb.onclick = () => startVary(L.id);
}

function renderRec() {
  const wkd = lastDays(7), wmax = Math.max(1, ...wkd.map(x => x.n)), DOW = ['일', '월', '화', '수', '목', '금', '토'];
  let h = '<div class="rec"><section><div class="section-h"><h2>최근 7일</h2><span class="muted">연속 ' + streak() + '일 · 합계 ' + wkd.reduce((a, x) => a + x.n, 0) + '문제</span></div><div class="week">' +
    wkd.map(x => '<div class="wd"><span class="wn">' + (x.n || '') + '</span><span class="wb"><i style="height:' + Math.round(x.n / wmax * 100) + '%"></i></span><span class="wl">' + DOW[new Date(x.day * 86400000).getUTCDay()] + '</span></div>').join('') + '</div></section>';
  { const gs = botGames(), est = myEst();
    if (gs.length) {
      const w = gs.filter(x => x.res === 1).length, d = gs.filter(x => x.res === .5).length, l = gs.length - w - d, by = {};
      gs.forEach(x => { const k = x.a ? 'auto' : x.r; by[k] = by[k] || [0, 0, 0]; by[k][x.res === 1 ? 0 : x.res === 0 ? 2 : 1]++; });
      h += '<section><div class="section-h"><h2>봇 대국</h2><span class="muted">' + gs.length + '판 · ' + w + '승 ' + d + '무 ' + l + '패' + (est ? ' · 추정 레이팅 ' + est.r : '') + '</span></div><table class="rtable"><thead><tr><th>봇 레이팅</th><th style="text-align:right">승</th><th style="text-align:right">무</th><th style="text-align:right">패</th></tr></thead><tbody>' +
        Object.keys(by).sort((a, b) => (a === 'auto' ? 1e5 : +a || 9999) - (b === 'auto' ? 1e5 : +b || 9999)).map(r => '<tr><td>' + (r === 'auto' ? '실력 맞춤 (지금 ' + adR() + ')' : BOT.label(+r)) + '</td><td class="num">' + by[r][0] + '</td><td class="num">' + by[r][1] + '</td><td class="num">' + by[r][2] + '</td></tr>').join('') + '</tbody></table></section>';
    } }
  h += '<section><div class="section-h"><span class="label">성적표</span><h2>오프닝별 숙련도</h2></div><table class="rtable"><thead><tr><th>오프닝</th><th>숙련도</th><th style="text-align:right">%</th></tr></thead><tbody>';
  for (const L of LINES) {
    const m = mastery(L);
    if (!P.learned[L.id]) continue;
    h += '<tr><td>' + esc(L.title) + (isReady(L) ? ' <span class="chip rdy">실전 준비</span>' : '') + '</td><td><div class="meter"><i style="width:' + m.pct + '%"></i></div></td><td class="num">' + m.pct + '</td></tr>';
  }
  h += '</tbody></table>' + (LINES.some(l => P.learned[l.id]) ? '' : '<p class="muted" style="margin:8px 0 0">아직 배운 오프닝이 없어요.</p>') + '<p class="muted" style="margin:8px 0 0;font-size:13px">배운 오프닝만 보여요. 전체 ' + LINES.length + '개 중 ' + LINES.filter(l => P.learned[l.id]).length + '개.</p></section>';
  const up = learnedItems();
  if (up.length) {
    const rows = [['오늘', x => x.wait <= 0], ['내일', x => x.wait === 1], ['2~7일 뒤', x => x.wait >= 2 && x.wait <= 7], ['그 뒤', x => x.wait > 7]];
    h += '<section><div class="section-h"><span class="label">복습 일정</span><h2>언제 다시 물어보나</h2></div><table class="rtable"><thead><tr><th>시기</th><th style="text-align:right">수</th></tr></thead><tbody>' +
      rows.map(r => '<tr><td>' + r[0] + '</td><td class="num">' + up.filter(r[1]).length + '</td></tr>').join('') + '</tbody></table>' +
      '<p class="muted" style="margin:8px 0 0;font-size:13px">한 번에 맞히면 1일 → 3일 → 7일 → 16일 → 35일 → 70일로 간격이 늘고, 틀리면 그날 다시 나와요.</p></section>';
  }
  h += '<section><div class="section-h"><span class="label">오답 노트</span><h2>자주 틀리는 수</h2></div>';
  const list = [];
  for (const id in P.miss) for (const p in P.miss[id]) { const L = byId(id); if (L && L.moves[p]) list.push({ L, p: +p, n: P.miss[id][p] }); }
  list.sort((a, b) => b.n - a.n);
  if (list.length) h += '<table class="rtable"><thead><tr><th>오프닝</th><th>수</th><th style="text-align:right">횟수</th></tr></thead><tbody>' +
    list.slice(0, 5).map(x => '<tr><td>' + esc(x.L.title) + '</td><td class="mono">' + esc(moveLabel(x.L, x.p)) + '</td><td class="num">' + x.n + '</td></tr>').join('') + '</tbody></table>';
  else h += '<p class="muted">아직 틀린 수가 없어요. 연습이나 복습을 하면 여기에 쌓여요.</p>';
  h += '</section></div>';
  $app.innerHTML = h;
}

// 설정의 「전체 엔진」 줄: 받아 뒀는지에 따라 받기 / 지우기, 받는 중이면 진행 막대
let FULL_DL = null; // 받는 중: { p: 0~1, ac: AbortController }
function fullRowHtml() {
  const mb = Math.round(SF.FULL.size / 1048576), web = /^https?:$/.test(location.protocol);
  const head = '<span>체스닷컴과 같은 전체 엔진<small>' + (FULL_OK ? '받아 뒀어요(약 ' + mb + 'MB). 「깊게」 복기를 이 엔진으로 해요. 가벼운 엔진보다 판을 더 정확하게 보지만, 같은 깊이에 시간이 2배쯤 걸려요.' :
    'Stockfish 19 전체판(무료, GPL 라이선스)이에요. 가벼운 엔진보다 큰 신경망으로 판을 더 정확하게 봐요. 약 ' + mb + 'MB라 와이파이에서 받으세요. 한 번 받으면 폰에 저장돼서 인터넷 없이도 써요.') +
    (FULL_BAD ? ' 이 기기에서는 전체 엔진을 띄우지 못해서 가벼운 엔진으로 봤어요(메모리가 모자랄 수 있어요).' : '') + '</small></span>';
  if (!web) return head + '<p class="muted" style="margin:0">인터넷 주소로 연 앱에서만 받을 수 있어요.</p>';
  if (FULL_DL) return head + '<div class="fulldl"><span class="track"><i id="fullBar" style="width:' + Math.round(FULL_DL.p * 100) + '%"></i></span><b id="fullPct">' + Math.round(FULL_DL.p * 100) + '%</b><button class="btn" id="fullStop" type="button">그만 받기</button></div>';
  return head + '<div class="confirm">' + (FULL_OK ? '<button class="btn" id="fullDel" type="button">지우기</button>' : '<button class="btn primary" id="fullGet" type="button">받기 (약 ' + mb + 'MB)</button>') + '<span class="muted" id="fullMsg"></span></div>';
}
function bindFullRow() {
  const $ = id => document.getElementById(id), redo = () => { const r = $('setFull'); if (r) { r.innerHTML = fullRowHtml(); bindFullRow(); } };
  if ($('fullGet')) $('fullGet').onclick = () => {
    FULL_DL = { p: 0, ac: 'AbortController' in window ? new AbortController() : null }; redo();
    SF.fullGet(p => { FULL_DL.p = p; const b = $('fullBar'), t = $('fullPct'); if (b) b.style.width = Math.round(p * 100) + '%'; if (t) t.textContent = Math.round(p * 100) + '%'; }, FULL_DL.ac && FULL_DL.ac.signal)
      .then(() => { FULL_DL = null; FULL_OK = true; FULL_BAD = false; redo(); const m = $('fullMsg'); if (m) m.textContent = '받았어요.'; })
      .catch(e => { const stop = e && e.name === 'AbortError'; FULL_DL = null; FULL_OK = false; redo(); const m = $('fullMsg'); if (m) m.textContent = stop ? '받기를 멈췄어요.' : '받지 못했어요. 인터넷 연결과 폰 저장 공간을 확인하고 다시 눌러 주세요.'; });
  };
  if ($('fullStop')) $('fullStop').onclick = () => { if (FULL_DL && FULL_DL.ac) FULL_DL.ac.abort(); };
  if ($('fullDel')) $('fullDel').onclick = () => {
    const b = $('fullDel');
    if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = '한 번 더 누르면 지워요'; return; }
    SF.fullDel().then(() => { FULL_OK = false; redo(); });
  };
}

function renderSet() {
  const tg = (id, on, t) => '<button class="tgl" id="' + id + '" type="button" aria-pressed="' + !!on + '">' + t + '</button>';
  let h = '<div class="rec"><section><div class="section-h"><h2>연습 구성</h2><span class="muted">첫 화면과 연습에 넣을 것</span></div><div class="setbox">' +
    '<div class="setrow"><span>약점 집중 복습<small>자주 틀린 수만 모아 풀어요</small></span>' + tg('setWeak', PREF.weak, '') + '</div>' +
    '<div class="setrow"><span>포지션 퀴즈<small>중간 장면에서 다음 수 맞히기. 연습·갈림길 중에는 나오지 않아요</small></span>' + tg('setPosq', PREF.posq, '') + '</div>' +
    '<div class="setrow"><span>수순 이탈 대응<small>상대가 책에 없는 수를 두는 문제. 연습 중에도 가끔 나와요</small></span>' + tg('setDev', PREF.dev, '') + '</div>' +
    '<div class="setrow"><span>중반 계획 이어 두기<small>수순이 끝난 뒤 2~3수를 더 둬요</small></span>' + tg('setMid', PREF.mid, '') + '</div>' +
    '<div class="setrow"><span>내 실수 다시 풀기<small>엔진 복기에서 찾은 내 실수·큰 실수 자리를 문제로 담아 복습에 섞어요</small></span>' + tg('setMx', PREF.mx, '') + '</div></div></section>' +
    '<section><div class="section-h"><h2>엔진 복기</h2></div><div class="setbox"><div class="setrow col"><span>분석 깊이<small>먼저 깊이 12로 몇 초 만에 보여 주고, 이어서 이 깊이로 한 수씩 다시 봐요. 깊을수록 정확하지만 오래 걸리고 배터리를 더 써요</small></span>' +
    '<div class="seg sm" id="setGrD">' + GR_DEEPS.map(x => '<button type="button" data-grd="' + x[0] + '" aria-selected="' + (grDeepD() === x[0]) + '">' + x[1] + '<small>' + x[FULL_OK ? 3 : 2] + '</small></button>').join('') + '</div></div>' +
    '<div class="setrow col" id="setFull">' + fullRowHtml() + '</div></div></section>' +
    '<section><div class="section-h"><h2>진행</h2></div><div class="setbox">' +
    '<div class="setrow"><span>상대 수 자동 진행<small>배우기에서 상대 수 설명을 건너뛰어요</small></span>' + tg('setAuto', PREF.auto, '') + '</div>' +
    '<div class="setrow"><span>효과음<small>기물 소리, 잡기·체크·캐슬링 소리, 대국 결과 소리</small></span>' + tg('setSnd', PREF.snd, '') + '</div>' +
    '<div class="setrow"><span>진동<small>수를 둘 때 폰이 짧게 떨려요(안드로이드만)</small></span>' + tg('setVib', PREF.vib, '') + '</div>' +
    '<div class="setrow"><span>미리 두기<small>봇이 생각하는 동안 다음 수를 정해 두면 봇이 두자마자 바로 둬요. 판을 누르면 취소</small></span>' + tg('setPre', PREF.pre !== false, '') + '</div>' +
    '<div class="setrow"><span>공격·수비 표시<small>둔 기물이 노리는 칸을 보여 줘요</small></span>' + tg('setInfl', PREF.infl, '') + '</div></div></section>' +
    '<section><div class="section-h"><h2>보드와 기물</h2></div><div class="setbox"><div class="setrow"><span>보드 색</span><div class="swatches">' +
    BOARDS.map(b => '<button type="button" class="sw" data-board="' + b.k + '" aria-pressed="' + (PREF.board === b.k) + '"><i style="background:linear-gradient(135deg,' + b.l + ' 50%,' + b.d + ' 50%)"></i>' + b.n + '</button>').join('') +
    '</div></div><div class="setrow"><span>기물 모양</span><div class="swatches">' +
    PIECE_SETS.map(x => '<button type="button" class="sw" data-pieces="' + x.k + '" aria-pressed="' + (PREF.pieces === x.k) + '"><span class="pv two">' + pieceSvg('w', 'n', x.k) + pieceSvg('b', 'n', x.k) + '</span>' + x.n + '</button>').join('') +
    '</div></div><div class="setrow"><span>입체감<small>기물에 빛과 그림자를 넣어요</small></span>' + tg('set3d', PREF.p3d, '') + '</div>' +
    '<div class="setprev"><div class="board-wrap" id="setPrev"></div></div></div>';
  h += '</section><section><div class="section-h"><h2>앱 정보</h2><span class="muted" id="setVer">' + verLabel(APP_VER) + '</span></div><div class="setbox vbox">' + verHtml(true) + '<div class="confirm"><button class="btn" id="setVChk" type="button">새 버전 확인</button><span class="muted" id="setVMsg"></span></div></div>';
  h += '</section><section><div class="section-h"><span class="label">관리</span><h2>기록</h2></div><p class="muted" style="margin:0 0 10px">' + '기록은 이 폰의 브라우저에만 저장돼요. 브라우저 데이터를 지우거나 폰을 바꾸면 사라지니, 가끔 내보내서 보관하세요.' + (bkInfo().done ? ' 마지막 백업: ' + (d => d <= 0 ? '오늘' : d === 1 ? '어제' : d + '일 전')(Math.floor((Date.now() - bkInfo().done) / 864e5)) + '.' : '') + '</p>' +
    '<div class="confirm"><button class="btn" id="exp" type="button">기록 내보내기</button><button class="btn" id="expCopy" type="button">텍스트로 복사</button><button class="btn" id="imp" type="button">기록 가져오기</button><input type="file" id="impFile" accept=".json,application/json,text/plain" hidden></div>' +
    '<div id="impBox" hidden><textarea id="impText" class="ta" rows="4" placeholder="내보낸 기록 텍스트를 여기에 붙여 넣거나, 아래에서 파일을 고르세요"></textarea><div class="confirm"><button class="btn primary" id="impGo" type="button">붙여 넣은 기록 합치기</button><button class="btn" id="impPick" type="button">파일 고르기</button></div></div>' +
    '<p class="muted" id="ioMsg" style="margin:8px 0 14px;font-size:13px">기기를 바꾸거나 앱을 지우기 전에 내보내 두세요. 가져오면 지금 기록과 합쳐져요(더 높은 숙련도가 남아요).</p>' +
    '<div class="confirm" id="resetBox"><button class="btn" id="reset" type="button">기록 모두 지우기</button></div></section></div>';
  $app.innerHTML = h;
  { const g = new Chess(); ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5'].forEach(m => g.move(m)); const pv = document.getElementById('setPrev'); drawBoard(pv, g, { orient: 'w', mini: true }); }
  const flip = (id, k, after) => { document.getElementById(id).onclick = () => { PREF[k] = !PREF[k]; savePref(); if (after) after(); renderSet(); }; };
  flip('setWeak', 'weak'); flip('setPosq', 'posq'); flip('setDev', 'dev'); flip('setMx', 'mx', () => { homeQueue = null; });
  $app.querySelectorAll('[data-grd]').forEach(b => b.onclick = () => { PREF.grD = +b.dataset.grd; savePref(); renderSet(); });
  bindFullRow();
  document.getElementById('setVChk').onclick = () => { const m = document.getElementById('setVMsg'); m.textContent = '확인하는 중…'; verCheck(v => { if (!v) m.textContent = '인터넷 주소로 연 앱에서만 확인할 수 있어요.'; else if (v.n > APP_VER.n) { m.innerHTML = '새 버전 ' + numGa(v.n) + ' 있어요. <button class="btn sm" id="setVGet" type="button">받기</button>'; document.getElementById('setVGet').onclick = verUpdate; } else m.textContent = '최신 버전이에요.'; }); };
  flip('setMid', 'mid', () => { applyMid(); initSched(); homeQueue = null; });
  $app.querySelectorAll('[data-board]').forEach(b => b.onclick = () => { PREF.board = b.dataset.board; savePref(); applyBoard(); renderSet(); });
  $app.querySelectorAll('[data-pieces]').forEach(b => b.onclick = () => { PREF.pieces = b.dataset.pieces; savePref(); renderSet(); });
  document.getElementById('set3d').onclick = () => { PREF.p3d = !PREF.p3d; savePref(); applyBoard(); renderSet(); };
  document.getElementById('setAuto').onclick = () => { PREF.auto = !PREF.auto; savePref(); renderSet(); };
  document.getElementById('setSnd').onclick = () => { PREF.snd = !PREF.snd; savePref(); if (PREF.snd) snd('move'); renderSet(); };
  document.getElementById('setVib').onclick = () => { PREF.vib = !PREF.vib; savePref(); if (PREF.vib) snd('cap'); renderSet(); };
  document.getElementById('setInfl').onclick = () => { PREF.infl = !PREF.infl; savePref(); renderSet(); };
  document.getElementById('setPre').onclick = () => { PREF.pre = PREF.pre === false; savePref(); renderSet(); };
  const ioMsg = t => { document.getElementById('ioMsg').textContent = t; };
  document.getElementById('exp').onclick = () => {
    try { const name = bkFile(); ioMsg('"' + name + '" 파일로 내보냈어요. 다운로드 폴더를 확인하세요.'); }
    catch (e) { ioMsg('파일로 내보내지 못했어요. "텍스트로 복사"를 써 보세요.'); }
  };
  document.getElementById('expCopy').onclick = () => {
    const t = bkDump();
    const done = () => { bkMark('done'); ioMsg('기록을 복사했어요. 메모장이나 메신저에 붙여 넣어 보관하세요.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, () => { showText(t); });
    else showText(t);
  };
  function showText(t) { const b = document.getElementById('impBox'); b.hidden = false; const ta = document.getElementById('impText'); ta.value = t; ta.select(); ioMsg('자동 복사가 안 돼서 아래 상자에 넣어 뒀어요. 전체를 길게 눌러 복사하세요.'); }
  function importText(t) {
    let o; try { o = JSON.parse(t); } catch (e) { return ioMsg('기록 형식이 아니에요. 내보낸 텍스트 전체를 넣었는지 확인하세요.'); }
    if (!o || o.app !== 'opening-drill' || !o.P) return ioMsg('이 앱에서 내보낸 기록이 아니에요.');
    mergeIn(o.P); initSched(); save(); homeQueue = null; renderSet();
    document.getElementById('ioMsg').textContent = '기록을 합쳤어요. 배운 오프닝 ' + LINES.filter(l => P.learned[l.id]).length + '개.';
  }
  document.getElementById('imp').onclick = () => { const b = document.getElementById('impBox'); b.hidden = !b.hidden; };
  document.getElementById('impPick').onclick = () => document.getElementById('impFile').click();
  document.getElementById('impFile').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => importText(String(r.result)); r.readAsText(f); };
  document.getElementById('impGo').onclick = () => importText(document.getElementById('impText').value.trim());
  document.getElementById('reset').onclick = () => {
    document.getElementById('resetBox').innerHTML = '<span>모든 숙련도와 오답 기록을 지울까요? 되돌릴 수 없어요.</span><button class="btn" id="resetYes" type="button" style="border-color:var(--bad);color:var(--bad)">지우기</button><button class="btn text" id="resetNo" type="button">취소</button>';
    document.getElementById('resetYes').onclick = () => { P = blankP(); save(); homeQueue = null; renderSet(); };
    document.getElementById('resetNo').onclick = renderSet;
  };
}

/* ---------- 실전 기보: 내가 둔 판이 배운 수순에서 어디서 벗어났는지 ---------- */
let PG = { text: '', res: null, msg: '', games: [] };
function parsePgn(text) {
  const games = []; let cur = null, body = '';
  const odd = t => (t.Variant && !/^standard$/i.test(t.Variant)) || (t.SetUp === '1' && t.FEN && !/^rnbqkbnr\/pppppppp\/8\/8\/8\/8\/PPPPPPPP\/RNBQKBNR w/.test(t.FEN)); // 체스960 등 다른 시작 자리
  const flush = () => { if (cur && body.trim() && !odd(cur.tags)) { cur.moves = pgnMoves(body); if (cur.moves.length) games.push(cur); } cur = null; body = ''; };
  for (const raw of String(text).replace(/\r/g, '').split('\n')) {
    const line = raw.trim(), t = /^\[(\w+)\s+"(.*)"\]$/.exec(line);
    if (t) { if (body.trim()) flush(); cur = cur || { tags: {} }; cur.tags[t[1]] = t[2]; }
    else if (line) { cur = cur || { tags: {} }; body += ' ' + line; }
  }
  flush();
  return games;
}
function pgnMoves(body) {
  let b = body.replace(/\{[^}]*\}/g, ' ').replace(/;[^\n]*/g, ' ');
  while (/\([^()]*\)/.test(b)) b = b.replace(/\([^()]*\)/g, ' ');
  return b.replace(/\$\d+/g, ' ').split(/\s+/).map(x => x.replace(/^\d+\.+/, '').replace(/[!?]+$/, '')).filter(x => x && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(x) && !/^\d+\.*$/.test(x));
}
function numLabel(ply, san) { const n = Math.floor(ply / 2) + 1; return (ply % 2 === 0 ? n + '.' : n + '...') + san; }
function analyzeGame(gm, me) {
  const g = new Chess(), sans = [], shown = [];
  for (const tok of gm.moves) { const r = g.move(tok); if (!r) break; sans.push(strip(r.san)); shown.push(r.san); if (sans.length >= 60) break; }
  const lower = x => String(x || '').trim().toLowerCase();
  const match = side => {
    let cands = LINES.filter(l => l.side === side), ply = 0, done = null;
    for (; ply < sans.length; ply++) {
      const ended = cands.filter(l => l.moves.length === ply);
      const nx = cands.filter(l => l.moves[ply] && strip(l.moves[ply].san) === sans[ply]);
      if (!nx.length) { if (ended.length) done = ended; break; }
      cands = nx;
    }
    if (!done && ply === sans.length) { const ended = cands.filter(l => l.moves.length === ply); if (ended.length) done = ended; }
    const pick = arr => arr.slice().sort((a, b) => (P.learned[b.id] ? 1 : 0) - (P.learned[a.id] ? 1 : 0))[0];
    const line = pick(done || cands);
    let kind, dev = null;
    if (ply < 2) kind = 'none';
    else if (done) kind = 'full';
    else if (ply >= sans.length) kind = 'short';
    else {
      kind = (ply % 2 === 0 ? 'w' : 'b') === side ? 'me' : 'opp';
      const book = [...new Set(cands.filter(l => l.moves[ply]).map(l => l.moves[ply].san))];
      dev = { ply, played: shown[ply], book };
    }
    return { side, ply, line, kind, dev };
  };
  let side = null;
  if (me) { if (lower(gm.tags.White) === lower(me)) side = 'w'; else if (lower(gm.tags.Black) === lower(me)) side = 'b'; }
  let r;
  if (side) r = match(side); else { const a = match('w'), b = match('b'); r = b.ply > a.ply ? b : a; r.guess = true; }
  r.tags = gm.tags; r.n = sans.length;
  return r;
}
function runPgn(text) {
  const games = parsePgn(text);
  if (!games.length) { PG.res = null; PG.msg = '기보를 찾지 못했어요. PGN 형식인지 확인하세요.'; return; }
  PG.games = games.slice(0, 200);
  PG.res = PG.games.map(gm => analyzeGame(gm, PREF.me)); PG.msg = '';
}
function pgnReview(i) { // 실전 기보 한 판을 엔진 복기 화면으로
  const gm = PG.games[i], x = PG.res[i]; if (!gm || !x) return;
  const g = new Chess(), sans = [];
  for (const tok of gm.moves) { const r = g.move(tok); if (!r) break; sans.push(r.san); if (sans.length >= 240) break; }
  const on = x.side === 'w' ? gm.tags.Black : gm.tags.White, name = on && on !== '?' ? on : '상대';
  grOpen({ sans, side: x.side, opp: name, oppShort: name, src: 'pgn', back: () => go('pgn'), backLabel: '실전 기보' });
}
// 사이트에서 최근 기보 불러오기(아이디만, 로그인 없음).
//  Lichess: /api/games/user/{아이디} 를 PGN으로. 체스960 같은 변형 판은 빼고(perfType) 최근 30판.
//  체스닷컴: /pub/player/{아이디}/games/archives 로 월별 목록을 받고, 최근 달부터 거꾸로 표준 체스(rules: chess)만 30판이 찰 때까지(최대 4달).
//  체스닷컴은 가끔 일시적으로 CORS 오류를 내서(포럼 제보) 한 번 더 시도해요. 학교·회사 인터넷이 체스 사이트를 막으면 연결 자체가 안 돼요(2026-12-18 사용자 PC에서 확인).
async function fetchGames(site) {
  const u = (site === 'li' ? PREF.liUser : PREF.ccUser || '').trim();
  if (!u) { PG.msg = '아이디를 먼저 적어 주세요.'; return renderPgn(); }
  PG.msg = '불러오는 중…'; renderPgn();
  const get = async (url, opt) => {
    let last = null;
    for (let t = 0; t < 2; t++) {
      try {
        const r = await fetch(url, opt);
        if (r.status === 404) throw Object.assign(new Error('nouser'), { code: 404 });
        if (r.status === 429) throw Object.assign(new Error('busy'), { code: 429 });
        if (!r.ok) throw Object.assign(new Error('http ' + r.status), { code: r.status });
        return r;
      } catch (e) { last = e; if (e.code) throw e; await new Promise(res => setTimeout(res, 900)); }
    }
    throw last;
  };
  try {
    let pgn = '';
    if (site === 'li') {
      const r = await get('https://lichess.org/api/games/user/' + encodeURIComponent(u) + '?max=30&perfType=ultraBullet,bullet,blitz,rapid,classical,correspondence&clocks=false&evals=false&opening=false', { headers: { Accept: 'application/x-chess-pgn' } });
      pgn = await r.text();
    } else {
      const a = await get('https://api.chess.com/pub/player/' + encodeURIComponent(u.toLowerCase()) + '/games/archives');
      const arch = ((await a.json()).archives || []).slice(-4).reverse(), got = [];
      for (const url of arch) {
        const m = await get(url), gs = ((await m.json()).games || []).filter(x => (x.rules || 'chess') === 'chess' && x.pgn);
        got.push(...gs.reverse()); // 최근 판부터
        if (got.length >= 30) break;
      }
      pgn = got.slice(0, 30).map(x => x.pgn).join('\n\n');
    }
    if (!PREF.me) { PREF.me = u; savePref(); }
    PG.text = pgn; runPgn(pgn);
    if (!PG.res) PG.msg = '불러온 기보가 없어요. 최근에 둔 표준 체스 판이 있는지 확인하세요.';
  } catch (e) {
    PG.msg = e.code === 404 ? '「' + u + '」 아이디를 찾지 못했어요. 표시 이름이 아니라 로그인 아이디(영문)를 적어 주세요.'
      : e.code === 429 ? '사이트가 잠깐 요청을 막았어요. 1분쯤 뒤에 다시 눌러 주세요.'
      : e.code ? '사이트가 오류를 돌려줬어요(' + e.code + '). 잠시 뒤에 다시 해 보세요.'
      : '사이트에 연결하지 못했어요. 학교·회사 와이파이는 체스 사이트를 막아 두는 경우가 있어요. 휴대폰 데이터나 집 와이파이에서 해 보세요. 안 되면 사이트에서 PGN을 내려받아 붙여 넣어도 돼요.';
  }
  renderPgn();
}
function renderPgn() {
  let h = '<div class="rec"><section><div class="section-h"><h2>내 실전 기보</h2><span class="muted">배운 수순에서 어디서 벗어났는지</span></div><div class="pgnform">' +
    '<div class="pgnrow"><label for="pgMe">기보 속 내 이름(아이디). 비워 두면 더 길게 맞는 쪽으로 추측해요</label><input class="inp" id="pgMe" value="' + esc(PREF.me || '') + '" autocomplete="off" autocapitalize="off" spellcheck="false"></div>' +
    '<textarea class="ta" id="pgText" rows="5" placeholder="PGN을 여기에 붙여 넣으세요. 여러 판을 한꺼번에 넣어도 돼요." spellcheck="false">' + esc(PG.text) + '</textarea>' +
    '<div class="confirm"><button class="btn primary" id="pgGo" type="button">분석하기</button><button class="btn" id="pgPick" type="button">PGN 파일 고르기</button><input type="file" id="pgFile" accept=".pgn,text/plain" hidden></div>' +
    '<div class="pgnrow"><label>사이트에서 최근 30판 불러오기(인터넷 필요)</label><input class="inp" id="pgLi" placeholder="Lichess 아이디" value="' + esc(PREF.liUser || '') + '" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn" id="pgLiGo" type="button">Lichess</button></div>' +
    '<div class="pgnrow"><input class="inp" id="pgCc" placeholder="체스닷컴 아이디" value="' + esc(PREF.ccUser || '') + '" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn" id="pgCcGo" type="button">체스닷컴</button></div>' +
    (PG.msg ? '<p class="muted" id="pgMsg" style="margin:0">' + esc(PG.msg) + '</p>' : '') + '</div></section>';
  if (PG.res) {
    const R = PG.res, cnt = k => R.filter(x => x.kind === k).length;
    h += '<section><div class="section-h"><h2>결과</h2><span class="muted">' + R.length + '판</span></div><div class="gsum stats"><div><b>' + (cnt('full') + cnt('short')) + '</b><span>끝까지 정석</span></div><div><b>' + cnt('me') + '</b><span>내가 벗어남</span></div><div><b>' + cnt('opp') + '</b><span>상대가 벗어남</span></div><div><b>' + cnt('none') + '</b><span>해당 없음</span></div></div></section>';
    const agg = {};
    for (const x of R) if (x.kind === 'me') { const k = x.line.id + '|' + x.dev.ply; (agg[k] = agg[k] || { x, n: 0 }).n++; }
    const top = Object.values(agg).sort((a, b) => b.n - a.n).slice(0, 5);
    if (top.length) h += '<section><div class="section-h"><h2>내가 자주 벗어나는 곳</h2></div><table class="rtable"><thead><tr><th>오프닝</th><th>배운 수</th><th style="text-align:right">횟수</th></tr></thead><tbody>' +
      top.map(a => '<tr><td>' + esc(a.x.line.title) + '</td><td class="mono">' + esc(numLabel(a.x.dev.ply, a.x.dev.book.join(' / '))) + '</td><td class="num">' + a.n + '</td></tr>').join('') + '</tbody></table></section>';
    h += '<section><div class="section-h"><h2>판별 보기</h2></div><ul class="glist">';
    R.forEach((x, i) => {
      const T = x.tags, head = esc((T.White || '백') + ' – ' + (T.Black || '흑')) + (T.Result ? ' · ' + esc(T.Result) : '') + (T.Date || T.UTCDate ? ' · ' + esc(T.Date || T.UTCDate) : '') + ' · 나: ' + (x.side === 'w' ? '백' : '흑') + (x.guess ? '(추측)' : '');
      let body;
      if (x.kind === 'none') body = '<div class="gd muted">배운 오프닝과 겹치지 않아요.</div>';
      else {
        const mv = Math.ceil(x.ply / 2);
        body = '<div class="gt">' + esc(x.line.title) + ' <span class="muted" style="font-weight:500">· ' + mv + '수까지 일치</span></div>';
        if (x.kind === 'full') body += '<div class="gd">배운 수순을 끝까지 그대로 뒀어요.</div>';
        else if (x.kind === 'short') body += '<div class="gd muted">수순이 끝나기 전에 판이 끝났어요.</div>';
        else if (x.kind === 'me') body += '<div class="gd">내가 벗어남 · <b>' + esc(numLabel(x.dev.ply, x.dev.played)) + '</b> → 배운 수는 <b>' + esc(x.dev.book.join(' / ')) + '</b></div>';
        else body += '<div class="gd">상대가 벗어남 · <b>' + esc(numLabel(x.dev.ply, x.dev.played)) + '</b> (배운 수순은 <b>' + esc(x.dev.book.join(' / ')) + '</b>)</div>';
        body += '<button class="btn" type="button" data-goline="' + x.line.id + '">' + (P.learned[x.line.id] ? '이 오프닝 연습' : '이 오프닝 배우기') + '</button>';
      }
      h += '<li class="gcard ' + x.kind + '"><div class="gh">' + (i + 1) + '. ' + head + '</div>' + body + '<div class="scan"><button class="btn" type="button" data-grp="' + i + '">엔진 복기 · 한 수씩 평가</button></div></li>';
    });
    h += '</ul></section>';
  }
  $app.innerHTML = h + '</div>';
  const keep = () => { PG.text = document.getElementById('pgText').value; PREF.me = document.getElementById('pgMe').value.trim(); PREF.liUser = document.getElementById('pgLi').value.trim(); PREF.ccUser = document.getElementById('pgCc').value.trim(); savePref(); };
  document.getElementById('pgGo').onclick = () => { keep(); runPgn(PG.text); renderPgn(); };
  document.getElementById('pgPick').onclick = () => document.getElementById('pgFile').click();
  document.getElementById('pgFile').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { keep(); PG.text = String(r.result); runPgn(PG.text); renderPgn(); }; r.readAsText(f); };
  document.getElementById('pgLiGo').onclick = () => { keep(); fetchGames('li'); };
  document.getElementById('pgCcGo').onclick = () => { keep(); fetchGames('cc'); };
  $app.querySelectorAll('[data-goline]').forEach(b => b.onclick = () => go('intro', b.dataset.goline));
  $app.querySelectorAll('[data-grp]').forEach(b => b.onclick = () => pgnReview(+b.dataset.grp));
}

function tagsHtml(t) { return t && t.length ? '<div class="tags">' + t.map(x => '<span class="tag">' + esc(x) + '</span>').join('') + '</div>' : ''; }
function scoresheetHtml() {
  const L = S.line, hist = S.game.history();
  let n = hist.length, wrong = null;
  if (S.fb && (S.fb.kind === 'bad' || S.fb.kind === 'alt') && !S.fb.next) { wrong = hist[n - 1]; n--; }
  const total = S.mode === 'learn' ? L.moves.length : Math.min(L.moves.length, n + 1);
  let h = '';
  for (let i = 0; i < total; i++) {
    if (i === L.base.length && L.moves.length > L.base.length) h += '<span class="no sepm">중반</span>';
    if (i % 2 === 0) h += '<span class="no">' + (i / 2 + 1) + '.</span>';
    const mine = ((i % 2 === 0) ? 'w' : 'b') === L.side;
    if (i < n) h += '<span class="mv' + (mine ? ' mine' : '') + '" data-k="' + i + '">' + esc(hist[i]) + (S.marks && S.marks[i] ? '<i class="ann g">' + S.marks[i] + '</i>' : '') + '</span>';
    else if (i === n && !S.finished && (S.waiting || wrong)) h += '<span class="mv cur">' + (wrong ? '<s>' + esc(wrong) + '</s>' : '?') + '</span>';
    else if (S.mode === 'learn') h += '<span class="mv ghost">' + esc(L.moves[i].san) + '</span>';
  }
  return navWrap('<div class="strip" id="strip" aria-label="기보">' + h + '</div>');
}

/* ---------- 두는 화면(폰): 아래 조작 줄은 아이콘 + 짧은 이름, 스위치는 「옵션」 시트에 ---------- */
const OPT_BTN = '<button class="btn text" id="optBtn" type="button" aria-expanded="false">옵션</button>';
const PIC = { // 조작 아이콘(직접 그린 선 그림)
  hint: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
  backOne: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  restart: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
  skip: '<path d="M5 5l9 7-9 7z"/><path d="M18 5v14"/>',
  resign: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
  back2: '<path d="M6 6l12 12M18 6 6 18"/>',
  toBots: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V5"/><circle cx="12" cy="4" r="1"/><circle cx="9.5" cy="13" r="1"/><circle cx="14.5" cy="13" r="1"/>',
  swap: '<path d="M7 4v16M7 20l-3-3M7 20l3-3"/><path d="M17 20V4M17 4l-3 3M17 4l3 3"/>',
  toHome: '<path d="M4 11 12 4.5 20 11"/><path d="M6.5 9.5V19.5h11V9.5"/>',
  optBtn: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'
};
PIC.spHint = PIC.hint; PIC.spUndo = PIC.backOne; PIC.again = PIC.restart;
PIC.toLadder = '<path d="M8 3v18M16 3v18M8 7.5h8M8 12h8M8 16.5h8"/>'; PIC.ldNext = '<path d="M12 20V5M6 11l6-6 6 6"/>';
PIC.grGo = '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.4 15.4 20 20"/><path d="M7.4 12.2l2-2.4 2 1.5 2.2-3"/>';
/* ---------- 지난 수 보기: 판의 수순은 그대로 두고, 지난 자리만 보여 줘요(무르기가 아님) ----------
   기보 줄 양쪽 ◀ ▶, 기보의 수를 누르면 그 자리로, 「지금」이나 판을 누르면 지금 자리로. 새 수가 두어지면 저절로 지금 자리로. */
const NAVIC = { prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>', next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>' };
function navWrap(strip) {
  return '<div class="mvnav"><button class="navb" id="navPrev" type="button" aria-label="이전 수 보기">' + NAVIC.prev + '</button>' + strip +
    '<button class="navb" id="navNext" type="button" aria-label="다음 수 보기">' + NAVIC.next + '</button><button class="navlive" id="navLive" type="button" hidden>지금</button></div>';
}
function viewGame(k) { const g = new Chess(), h = S.game.history(); for (let i = 0; i < k; i++) g.move(h[i]); return g; }
function viewStep(to) { // to: 보여 줄 자리까지 둔 수의 개수(0 = 처음 자리, 끝까지면 지금 자리)
  if (!S || !S.game) return;
  if (S.gr && S.gr.on && (S.gr.sum || S.gr.alt)) { // 복기의 요약·최선 수순에서 기보를 누르면 그 수로
    const back = S.gr.alt ? S.gr.alt.i + 1 : null; S.gr.sum = false; S.gr.alt = null;
    if (back != null) S.viewPly = back >= S.gr.n ? null : back;
    const c = S.viewPly == null ? S.game.history().length : S.viewPly;
    if (to === c || to !== c + 1) { S.viewPly = to >= S.game.history().length ? null : Math.max(0, to); renderBoardOnly(); navSync(); return; }
  }
  const hv = S.game.history({ verbose: true }), n = hv.length, cur = S.viewPly == null ? n : S.viewPly;
  to = Math.max(0, Math.min(n, to));
  if (to === cur) return;
  S.viewPly = to === n ? null : to; S.sel = null; S.targets = null;
  if (to === cur + 1) { // 한 수 앞으로: 그 수를 움직임과 소리로 다시 보여 줘요
    const m = hv[cur], a = [{ from: m.from, to: m.to }];
    if (/[kq]/.test(m.flags)) { const rk = m.color === 'w' ? '1' : '8', rf = m.flags.includes('k') ? ['h', 'f'] : ['a', 'd']; a.push({ from: rf[0] + rk, to: rf[1] + rk }); }
    S.anim = a; S.fx = { cap: m.captured ? { sq: m.flags.includes('e') ? m.to[0] + m.from[1] : m.to, color: m.color === 'w' ? 'b' : 'w', type: m.captured } : null, promo: m.promotion ? m.to : null };
    const g = viewGame(to); snd(g.in_checkmate() ? 'mate' : g.in_check() ? 'check' : /[kq]/.test(m.flags) ? 'castle' : m.promotion ? 'promo' : m.captured ? 'cap' : 'move', m.color !== S.line.side);
  }
  renderBoardOnly(); navSync();
}
function navSync() { // 기보 줄 표시와 화살표 상태를 맞춰요
  const n = S.game.history().length, k = S.viewPly == null ? n : S.viewPly, st = document.getElementById('strip');
  if (st) {
    st.querySelectorAll('.mv.view').forEach(e => e.classList.remove('view'));
    const e = S.viewPly != null && st.querySelector('[data-k="' + (k - 1) + '"]');
    if (e) { e.classList.add('view'); st.scrollLeft = e.offsetLeft - st.clientWidth / 2; }
    else if (S.viewPly != null && k === 0) st.scrollLeft = 0;
  }
  const p = document.getElementById('navPrev'), x = document.getElementById('navNext'), lv = document.getElementById('navLive');
  if (p) p.disabled = k <= 0;
  if (x) x.disabled = S.viewPly == null;
  if (lv) lv.hidden = S.viewPly == null || !!(S.gr && S.gr.on);
  if (S.gr && S.gr.on) grSync();
}
document.addEventListener('keydown', e => { // PC: ← → 로 지난 수 보기
  if (view !== 'play' || !S || !S.game || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || '')) return;
  const n = S.game.history().length, k = S.viewPly == null ? n : S.viewPly;
  if (e.key === 'ArrowLeft') { e.preventDefault(); viewStep(k - 1); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); viewStep(k + 1); }
});
function decoratePlay() {
  const w = document.querySelector('.play-wrap'); if (!w) return;
  { const n = () => S.game.history().length, k = () => S.viewPly == null ? n() : S.viewPly, on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
    on('navPrev', () => viewStep(k() - 1)); on('navNext', () => viewStep(k() + 1)); on('navLive', () => viewStep(n()));
    const st = document.getElementById('strip'); if (st) st.onclick = ev => { const m = ev.target.closest('[data-k]'); if (m) viewStep(+m.dataset.k + 1); };
    navSync(); }
  w.querySelectorAll('.controls.bar .btn').forEach(b => {
    if (b.classList.contains('primary') || !PIC[b.id] || b.classList.contains('ib')) return;
    b.classList.add('ib'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + PIC[b.id] + '</svg><span>' + b.textContent + '</span>';
  });
  let sc = w.querySelector('.optscrim'); if (!sc) { sc = document.createElement('div'); sc.className = 'optscrim'; w.appendChild(sc); }
  const set = v => { S.optsOpen = v; w.classList.toggle('opts', v); const b = document.getElementById('optBtn'); if (b) b.setAttribute('aria-expanded', v); };
  set(!!S.optsOpen);
  const ob = document.getElementById('optBtn'); if (ob) ob.onclick = () => set(!S.optsOpen);
  sc.onclick = () => set(false);
}
// 폰 상태 표시줄 색: 두는 화면에서는 배경(짙은 초록)과 맞춰요
const THEME0 = [...document.querySelectorAll('meta[name="theme-color"]')].map(m => m.content);
function playChrome() {
  const ms = document.querySelectorAll('meta[name="theme-color"]'), on = view === 'play' && innerWidth <= 600;
  const c = on ? getComputedStyle(document.querySelector('.wrap')).backgroundColor : null;
  ms.forEach((m, i) => { m.content = on && c ? c : THEME0[i]; });
}
function renderPlay() {
  if (S.gr && S.gr.on) return renderGR();
  if (S.mode === 'spar') return renderSpar();
  const L = S.line, ups = userPlies(L);
  const doneUser = S.mode === 'review' ? S.qi : ups.filter(p => p < S.ply).length;
  const total = S.mode === 'review' ? S.queue.length : ups.length;
  const modeName = S.mode === 'review' && S.kind ? { weak: '약점', posq: '퀴즈', dev: '이탈', mx: '실수' }[S.kind] : { learn: '배우기', practice: '연습', review: '복습', fork: '갈림길' }[S.mode];
  const reviewDone = S.mode === 'review' && S.qi >= S.queue.length;
  let p = '<div class="phead"><span class="label">' + (S.mode === 'review' ? (S.kind ? KIND[S.kind] : '오늘의 복습') : S.mode === 'fork' ? '배운 오프닝 ' + S.pool.length + '개를 섞어서' : lineLabel(L)) + '</span>' +
    '<div class="row"><h1>' + playTitle() + '</h1><span class="stamp">' + modeName + '</span></div>' +
    '<div class="prog"><span>' + (S.mode === 'review' ? '문제 ' : '내 수 ') + doneUser + ' / ' + total + '</span><span class="track"><i style="width:' + Math.round(doneUser / total * 100) + '%"></i></span></div></div>';
  if (S.toast) p += '<div class="toast">' + esc(S.toast) + '</div>';
  let bar = '';

  if (S.finished) {
    const acc = S.stats.asked ? Math.round(S.stats.clean / S.stats.asked * 100) : null;
    p += '<div class="done"><span class="label">끝</span><h2>' + (S.mode === 'learn' ? '다 배웠어요' : S.mode === 'fork' ? '도착 · ' + esc(L.title) : '연습 완료') + '</h2><p class="outro">' + esc(L.outro) + '</p>' +
      (acc !== null ? '<div class="stat"><div><b>' + acc + '%</b><span>한 번에 맞힌 비율</span></div><div><b>' + S.stats.asked + '</b><span>물어본 수</span></div></div>' : '') +
      (L.after ? '<div><h3 class="sheet-h">' + (L.group === 'trap' ? '그다음 흐름' : '오프닝 이후 전개') + '</h3><p class="after">' + esc(L.after) + '</p><p class="legend">읽는 법 · h3 = 폰을 h3 칸으로 · Nd2 = 나이트를 d2로 · ...Be6 = 흑이 비숍을 e6로 (N 나이트, B 비숍, R 룩, Q 퀸, K 킹)</p></div>' : '') +
      (S.game.moves().length ? '<button class="btn" id="spar" type="button">이 자리에서 엔진과 이어 두기</button>' : '') + '</div>';
    bar = (S.mode === 'learn' ? '<button class="btn primary" id="toPractice" type="button">이제 직접 두기</button><button class="btn" id="again" type="button">한 번 더</button>'
      : '<button class="btn primary" id="again" type="button">' + (S.mode === 'fork' ? '다른 길로 한 번 더' : '다시 연습') + '</button>') + '<button class="btn text" id="toHome" type="button">첫 화면</button>';
  } else if (reviewDone) {
    const kn = S.kind;
    p += '<div class="done"><span class="label">끝</span><h2>' + (kn ? KIND[kn] + ' 끝' : '복습 끝') + '</h2><div class="stat"><div><b>' + S.rstats.right + '/' + S.rstats.total + '</b><span>한 번에 맞힌 문제</span></div></div>' +
      '<p class="muted" style="margin:0">' + (kn === 'weak' ? '한 번에 맞힌 수는 틀린 횟수가 하나씩 줄어요. 0이 되면 목록에서 빠져요.' : kn === 'dev' ? '책에 없는 수는 외우기보다 「왜 나쁜지」를 기억해 두면 실전에서 응용돼요.' : kn === 'posq' ? '틀린 수는 오늘의 복습에 다시 나와요.' : kn === 'mx' ? '맞힌 자리는 간격을 늘려 며칠 뒤에, 틀린 자리는 오늘 다시 나와요.' :
        '틀린 수는 오늘 다시 나오고, 맞힌 수는 간격을 늘려 며칠 뒤에 나와요.' + (dueCount() ? ' 오늘 복습할 수가 ' + dueCount() + '개 남았어요.' : '')) + '</p></div>';
    bar = kn ? '<button class="btn primary" id="againK" type="button">한 번 더</button><button class="btn text" id="toHome" type="button">' + (S.karg ? '소개로' : '첫 화면') + '</button>'
      : (dueCount() ? '<button class="btn primary" id="more" type="button">이어서 복습</button><button class="btn text" id="toHome" type="button">첫 화면</button>' : '<button class="btn primary" id="toHome" type="button">첫 화면으로</button>');
  } else {
    const tgl = '<div class="tgls"><button class="tgl" id="tglInfl" type="button" aria-pressed="' + PREF.infl + '">공격·수비 표시</button><button class="tgl" id="tglSnd" type="button" aria-pressed="' + PREF.snd + '">효과음</button><button class="tgl" id="tglEng" type="button" aria-pressed="' + !!PREF.eng + '">엔진 평가</button>' +
      (S.mode === 'learn' ? '<button class="tgl" id="tglAuto" type="button" aria-pressed="' + !!PREF.auto + '">상대 수 자동 진행</button>' : '') + '</div>';
    if (S.quiz) {
      const Q = S.quiz, nums = ['㉠', '㉡', '㉢', '㉣'];
      if (S.fb && S.fb.kind === 'ok') p += '<div class="annot ok"><span class="mark">' + (S.marks[S.ply - 1] || '!') + '</span><span class="who">' + esc(S.fb.head) + '</span><div class="say">' + esc(S.fb.msg) + '</div></div>';
      p += '<div class="annot quiz"><span class="mark">문</span><span class="who">' + (Q.plan ? '오프닝 이후 · 다음 계획' : '이유 고르기') + '</span><div class="ask">' + esc(Q.q) + '</div>' +
        Q.order.map((i, k) => {
          let c = 'opt';
          if (Q.picked !== null && i === Q.a) c += ' right';
          if (Q.picked === i && i !== Q.a) c += ' wrongp';
          return '<button class="' + c + '" type="button" data-opt="' + i + '"' + (Q.picked !== null ? ' disabled' : '') + '><b>' + nums[k] + '</b><span>' + esc(Q.opts[i]) + '</span></button>';
        }).join('') +
        (Q.picked !== null ? '<div class="' + (Q.picked === Q.a ? 'toast' : 'muted') + '">' + (Q.picked === Q.a ? '맞아요.' : '정답은 "' + esc(Q.opts[Q.a]) + '"예요.') + '</div>' + (Q.sched ? '<div class="sched">' + esc(Q.sched) + '</div>' : '') : '') + '</div>';
      if (Q.picked !== null) bar = '<button class="btn primary" id="' + (Q.review ? 'next' : 'quizOk') + '" type="button">' + (Q.review ? '다음 문제' : '계속') + '</button>';
    } else if (S.fb) {
      const F = S.fb, mark = F.kind === 'ok' ? (S.marks[S.ply - 1] || '!') : F.kind === 'bad' ? '?' : '!?';
      p += '<div class="annot ' + F.kind + '" role="alert"><span class="mark">' + mark + '</span><div class="head">' + esc(F.head) + '</div><div class="say">' + esc(F.msg) + '</div>' + tagsHtml(F.tags) + (F.infl || '') + (F.route ? '<div class="sched">' + esc(F.route) + '</div>' : '') + (F.sched ? '<div class="sched">' + esc(F.sched) + '</div>' : '') + (F.eng ? '<div class="sched engline" id="engFb">' + esc(F.eng) + '</div>' : '') +
        (F.hintText ? '<div class="hintline"><b>힌트 ' + F.hintStep + '/3</b><span>' + esc(F.hintText) + ' 다시 두면 판에 표시해 줄게요.</span></div>' : '') + '</div>';
      if (F.next) bar = '<button class="btn primary" id="next" type="button">다음 문제</button>';
      else if (F.kind !== 'ok') bar = '<button class="btn primary" id="retry" type="button">다시 두기</button>';
      else if (!F.auto) bar = '<button class="btn' + (S.dev ? ' primary' : '') + '" id="cont" type="button">' + (S.dev ? '원래 수순으로' : '계속') + '</button>';
      else bar = '<span class="muted" style="font-size:13px">상대가 두는 중…</span>';
    } else if (S.coach) {
      const C = S.coach;
      p += '<div class="annot"><span class="mark" style="color:var(--pen)">' + (C.ask ? '?' : '…') + '</span><span class="who">' + esc(C.who || '') + '</span>' +
        (C.ask ? '<div class="ask">' + esc(C.ask) + '</div>' : C.wait ? '<div class="ask">상대는 왜 이렇게 뒀을까요?</div>' : '') +
        (C.say ? '<div class="say">' + esc(C.say) + '</div>' : '') + tagsHtml(C.tags) + (C.infl || '') + '</div>';
    } else if (S.busy) {
      p += '<div class="annot"><span class="mark">…</span><span class="who">상대 차례</span><div class="say muted">상대가 두는 중…</div></div>';
    }
    p += tgl;
    if (S.pause && !S.fb && !S.quiz) bar = '<button class="btn primary" id="oppOk" type="button">계속</button>';
    if (S.waiting && !S.fb && !S.quiz) {
      const hp = S.hintStep;
      if (hp) p += '<div class="hintline"><b>힌트 ' + hp + '/3</b><span>' + esc(hintText(hp)) + '</span></div>';
      bar = (S.mode !== 'learn' ? '<button class="btn" id="hint" type="button"' + (hp >= 3 ? ' disabled' : '') + '>힌트</button>' : '') +
        (S.mode !== 'review' ? '<button class="btn text" id="backOne" type="button"' + (S.ply < 2 && !S.dev ? ' disabled' : '') + '>한 수 무르기</button><button class="btn text" id="restart" type="button">처음부터</button>'
          : '<button class="btn text" id="skip" type="button">정답 보고 넘기기</button>');
    } else if (!bar && S.busy) bar = '<span class="muted" style="font-size:13px">상대가 두는 중…</span>';
  }
  if (!S.finished && !reviewDone) bar += OPT_BTN;
  if (bar) p += '<div class="controls bar">' + bar + '</div>';

  const turnTxt = S.game.turn() === 'w' ? '백' : '흑';
  const mhead = '<div class="mhead"><button class="mback" id="mback" type="button" aria-label="뒤로">←</button><b>' + playTitle() + '</b><span class="stamp">' + modeName + '</span>' +
    '<span class="cnt">' + doneUser + '/' + total + '</span><span class="track"><i style="width:' + Math.round(doneUser / total * 100) + '%"></i></span></div>';
  $app.innerHTML = '<div class="play-wrap">' + mhead + '<button class="back" id="back" type="button">← ' + (S.mode === 'review' ? '첫 화면' : S.mode === 'fork' ? '나가기' : esc(L.title) + ' 소개') + '</button>' +
    '<div class="play"><div class="boardcol"><div class="turn"><span><b>' + (S.game.turn() === 'w' ? '○' : '●') + ' ' + turnTxt + ' 차례</b>' + (S.waiting && isUserTurn() ? ' · 내 차례' : '') + '</span><span>' + (L.side === 'w' ? '나: 백' : '나: 흑') + '</span></div>' +
    (reviewDone ? '' : evbarHtml()) + diagramHtml('board', L.side, false) + (reviewDone ? '' : scoresheetHtml()) + '</div><div class="sheetcol" aria-live="polite">' + p + '</div></div></div>';
  const stripEl = document.getElementById('strip');
  if (stripEl) { const c = stripEl.querySelector('.cur, .ghost') || stripEl.lastElementChild; if (c) stripEl.scrollLeft = c.offsetLeft - stripEl.clientWidth / 2; }
  renderBoardOnly();
  bindBoard();
  engTick();
  const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
  on('spar', startSpar);
  on('tglEng', () => { PREF.eng = !PREF.eng; savePref(); render(); });
  on('back', () => { clearTimeout(S.autoAdvance); S.mode === 'review' ? (S.karg ? go('intro', S.karg) : go('home')) : S.mode === 'fork' ? (S.forkFirst ? go('first', S.forkFirst) : go('home')) : go('intro', L.id); });
  on('mback', () => document.getElementById('back').click());
  on('retry', retry);
  on('tglInfl', () => { PREF.infl = !PREF.infl; savePref(); render(); });
  on('oppOk', contOpp);
  on('tglAuto', () => { PREF.auto = !PREF.auto; savePref(); if (PREF.auto && S.pause) contOpp(); else render(); });
  on('tglSnd', () => { PREF.snd = !PREF.snd; savePref(); if (PREF.snd) snd('ok'); render(); });
  on('hint', hint);
  on('backOne', backOne);
  on('restart', restart);
  on('again', () => S.mode === 'fork' ? startFork(S.forkSide, S.forkFirst) : startLine(L.id, S.mode));
  on('toPractice', () => startLine(L.id, 'practice'));
  on('toHome', () => S.mode === 'review' && S.karg ? go('intro', S.karg) : go('home'));
  on('againK', () => startDrill(S.kind, S.karg));
  on('more', () => { homeQueue = null; startReview(); });
  on('cont', () => { if (S.busy) return; clearTimeout(S.autoAdvance); if (S.dev) return devBack(); S.fb.auto = true; render(); step(); });
  on('quizOk', () => { S.quiz = null; S.fb = null; step(); });
  on('next', () => { S.qi++; if (S.qi >= S.queue.length) { homeQueue = null; render(); } else loadReviewItem(); });
  on('skip', () => {
    if (S.mx) return mxSkip();
    const it = S.item, m = cur();
    if (S.dev) { P.dv = P.dv || {}; P.dv[L.id] = P.dv[L.id] || {}; P.dv[L.id][S.devK] = 0; save(); }
    else { addMiss(it.id, it.ply); setLv(it.id, it.ply, 1); sched(it.id, it.ply, false); }
    const r = S.game.move(m.san); S.last = r; movedInfo(r); S.waiting = false;
    S.fb = { kind: 'alt', head: '정답 · ' + m.san, msg: m.note, tags: m.tags, next: true, infl: inflHtml(influence(S.game, S.focus), S.game) };
    render();
  });
  $app.querySelectorAll('[data-opt]').forEach(b => b.onclick = () => pickQuiz(+b.dataset.opt));
}

/* ---------- 체스 엔진(Stockfish): 평가 막대, 내 수와 배운 수 비교, 오프닝 뒤 이어 두기 ---------- */
const uciOf = g => g.history({ verbose: true }).map(m => m.from + m.to + (m.promotion || ''));
// 엔진 점수(둘 차례 기준) → 백 기준 센티폰. 메이트는 ±10000 근처로 바꿔요.
const evNum = (o, turn) => { const v = o.mate !== null ? (o.mate > 0 ? 1 : -1) * (10000 - Math.abs(o.mate)) : (o.cp || 0); return turn === 'w' ? v : -v; };
const evText = v => Math.abs(v) > 9000 ? (v > 0 ? '이기는 메이트' : '지는 메이트') + (10000 - Math.abs(v) ? ' ' + (10000 - Math.abs(v)) + '수' : '') : (v >= 0 ? '+' : '−') + (Math.abs(v) / 100).toFixed(1); // 항상 '내 기준' 값을 넣어요
const evWord = mv => { const a = Math.abs(mv); return a < 30 ? '비슷해요' : '내가 ' + (a < 100 ? '조금 ' : a < 300 ? '' : '크게 ') + (mv > 0 ? '유리해요' : '불리해요'); };
const engErr = e => e && e.message === 'file' ? '엔진은 설치한 앱(인터넷 주소로 연 앱)에서만 돼요. 파일을 직접 열면 쓸 수 없어요.' : '엔진을 불러오지 못했어요. 처음 한 번은 인터넷이 필요해요.';
const EV = {};
function evalPos(moves, turn) {
  const k = moves.join(' ');
  if (!EV[k]) { EV[k] = SF.go(moves, { movetime: 400 }).then(o => ({ v: evNum(o, turn), best: o.best })); EV[k].catch(() => { delete EV[k]; }); }
  return EV[k];
}
function evbarHtml() {
  return PREF.eng ? '<div class="evbar" id="evbar"><span class="evtrack"><i></i></span><b>…</b><span class="evw">엔진이 보는 중</span></div>' : '';
}
function engTick() { // 지금 판의 엔진 평가를 막대에 그려요
  const el = document.getElementById('evbar'); if (!el || !S || !S.game) return;
  if (S.free && S.sp && !S.sp.over) S.sp.assist = true;
  const me = S, moves = uciOf(S.game), k = moves.join(' '), side = S.line.side;
  const paint = (num, word, pct) => { el.querySelector('b').textContent = num; el.querySelector('.evw').textContent = word; if (pct !== null) el.querySelector('i').style.width = pct + '%'; };
  if (!S.game.moves().length) return paint('', S.game.in_checkmate() ? '체크메이트' : '둘 수가 없어요', S.game.in_checkmate() ? (S.game.turn() === 'w' ? 0 : 100) : 50);
  evalPos(moves, S.game.turn()).then(r => {
    if (S !== me || !el.isConnected || uciOf(S.game).join(' ') !== k) return;
    const mv = side === 'w' ? r.v : -r.v;
    paint(evText(mv), evWord(mv), Math.round(100 / (1 + Math.exp(-r.v / 220))));
  }, e => { if (el.isConnected) paint('', engErr(e), null); });
}
function engCompare(r, bookSan, force) { // 틀린 수(또는 다른 좋은 수)를 둔 직후: 배운 수(force: 내 실수 문제면 추천 수)와 엔진 평가를 비교해요
  if (!PREF.eng && !force) return;
  const lb = force ? '추천 수' : '배운 수';
  const fb = S.fb, me = S, s = S.line.side === 'w' ? 1 : -1, mine = uciOf(S.game), turn = S.game.turn();
  S.game.undo();
  const bk = S.game.moves({ verbose: true }).find(x => strip(x.san) === strip(bookSan));
  S.game.move({ from: r.from, to: r.to, promotion: 'q' });
  if (!bk) return;
  fb.eng = '엔진이 ' + lb + '와 비교하는 중…';
  Promise.all([evalPos(mine, turn), evalPos(mine.slice(0, -1).concat(bk.from + bk.to + (bk.promotion || '')), turn)]).then(a => {
    const ma = a[0].v * s, mb = a[1].v * s, d = mb - ma;
    fb.eng = '엔진 평가 · 내 수 ' + evText(ma) + ' / ' + lb + ' ' + evText(mb) + ' → ' +
      (d >= 150 ? '실제로도 많이 손해예요.' : d >= 50 ? '조금 손해예요.' : d > -50 ? '엔진이 보기엔 비슷한 수예요.' : '엔진은 이 수를 더 좋게 봐요.');
  }, e => { fb.eng = engErr(e); }).then(() => {
    const el = document.getElementById('engFb');
    if (S === me && S.fb === fb && el) el.textContent = fb.eng;
  });
}
// 봇 세기는 레이팅(BOT.RATINGS, 0 = 최강). 예전 다섯 단계(입문~최강)를 쓰던 설정은 가까운 레이팅으로 옮겨요.
if (PREF.botR === undefined) { PREF.botR = [400, 600, 1000, 1600, 0][PREF.sfLv == null ? 2 : PREF.sfLv]; if (PREF.botR === undefined) PREF.botR = 800; savePref(); }
const BOT_ICON = { // 봇 얼굴(직접 그린 단순 도형)
  free: '<svg viewBox="0 0 40 40"><rect x="9" y="12" width="22" height="18" rx="5"/><circle cx="16" cy="21" r="2.4" class="e"/><circle cx="24" cy="21" r="2.4" class="e"/><path d="M20 12V7" /><circle cx="20" cy="6" r="2"/></svg>',
  atk: '<svg viewBox="0 0 40 40"><path d="M22 5 L11 22 h8 l-3 13 13-19 h-8 z"/></svg>',
  solid: '<svg viewBox="0 0 40 40"><path d="M20 5 L32 10 v9 c0 8 -5 13 -12 16 c-7 -3 -12 -8 -12 -16 v-9 z"/><path d="M15 20 l4 4 7-8" class="k"/></svg>',
  trick: '<svg viewBox="0 0 40 40"><path d="M8 15 c4 -4 9 -4 12 -1 c3 -3 8 -3 12 1 c-1 7 -6 10 -12 6 c-6 4 -11 1 -12 -6 z"/><circle cx="14" cy="16" r="2" class="e"/><circle cx="26" cy="16" r="2" class="e"/><path d="M14 27 c4 3 8 3 12 0" class="k"/></svg>',
  line: '<svg viewBox="0 0 40 40"><path d="M8 9 h10 c2 0 2 1 2 3 v21 c0 -2 -1 -3 -3 -3 h-9 z M32 9 h-10 c-2 0 -2 1 -2 3 v21 c0 -2 1 -3 3 -3 h9 z"/></svg>',
  max: '<svg viewBox="0 0 40 40"><path d="M7 29 L9 13 l7 7 4 -10 4 10 7 -7 2 16 z"/><rect x="7" y="30" width="26" height="4" rx="1"/></svg>',
  auto: '<svg viewBox="0 0 40 40"><path d="M9 25 a11 11 0 0 1 22 0" class="k"/><path d="M20 25 L27 15" class="k"/><circle cx="20" cy="25" r="3"/><path d="M8 31 h24" class="k"/></svg>',
  ladder: '<svg viewBox="0 0 40 40"><path d="M13 6v29M27 6v29" class="k"/><path d="M13 12h14M13 19h14M13 26h14" class="k"/></svg>'
};
const BOT_SAY = {
  atk: { start: '공격이 최선의 수비죠. 덤벼 봐요!', win: '역시 공격이 답이었어요.', lose: '다음엔 더 세게 몰아칠게요.' },
  solid: { start: '천천히, 단단하게 가 볼까요.', win: '실수 하나면 충분했어요.', lose: '제 벽을 뚫다니, 대단해요.' },
  trick: { start: '어디 한번 함정을 피해 보세요.', win: '걸려들었네요!', lose: '다음엔 더 교묘하게 숨길게요.' },
  line: { start: '정한 오프닝 수순대로 둘게요. 가끔은 책에 없는 수로 벗어날 거예요.', win: '오프닝 뒤가 더 중요했죠?', lose: '수순을 잘 알고 계시네요.' },
  free: { start: '좋은 대국 해요.', win: '좋은 판이었어요.', lose: '축하해요, 제가 졌어요.' },
  ladder: { start: '봇 사다리예요. 저를 이기면 다음 단계가 열려요.', win: '이번 단계는 제가 지켰어요. 다시 도전해요!', lose: '통과예요! 다음 단계에서 만나요.' },
  auto: { start: '실력에 맞춰 둘게요. 이기면 저도 세지고, 지면 조금 물러져요.', win: '이번엔 제가 이겼어요. 다음 판은 조금 살살 둘게요.', lose: '잘 뒀어요! 다음 판은 조금 더 세게 둘게요.' }
};
const botKind = b => b.ladder ? 'ladder' : b.auto ? 'auto' : b.rating === BOT.MAX && !b.persona && !b.line ? 'max' : b.persona || (b.line ? 'line' : 'free');
const botNameOf = b => { const k = botKind(b); return k === 'ladder' ? '사다리 ' + (BOT.RATINGS.concat([BOT.MAX]).indexOf(b.rating) + 1) + '단계' : k === 'auto' ? '맞춤 봇' : k === 'max' ? '최강 엔진' : b.persona ? BOT.PERSONAS[b.persona].n : b.line ? '오프닝 봇' : '자유 봇'; };
const botTag = b => b.rating === BOT.MAX ? '최강' : String(b.rating);
const botFace = (b, cls) => '<span class="bface ' + botKind(b) + (cls ? ' ' + cls : '') + '" aria-hidden="true">' + BOT_ICON[botKind(b)] + '</span>';
function botGames() { const B = P.bg || {}; return Object.keys(B).sort((a, b) => a - b).map(k => Object.assign({ at: +k }, B[k])); }
function myEst() { return BOT.estimate(botGames()); }
/* ---------- 실력 맞춤 봇: 판이 끝날 때마다 봇 레이팅이 오르내려서, 늘 반쯤 이기는 상대와 둬요 ----------
   P.ad = { r: 지금 봇 레이팅, n: 센 판 수, h: [[시각, 그 판 뒤 레이팅], ...최근 40판] }. 처음에는 내 추정 레이팅(없으면 800)에서 시작해요.
   이기면 +k, 지면 −k, 비기면 그대로. k는 처음 세 판 120, 여덟 판까지 80, 스무 판까지 50, 그 뒤 35. 도움(추천 수·무르기·엔진 평가)을 쓴 판은 절반만.
   여섯 수(반수)도 안 된 판은 세지 않아요. 레이팅은 200~2200, 10 단위. 단계 사이 세기는 BOT.weakAt이 이어 붙여요. */
const AD_MIN = 200, AD_MAX = 2200;
function adR() {
  if (P.ad && P.ad.r) return P.ad.r;
  const e = myEst(); return e ? Math.round(Math.max(AD_MIN, Math.min(AD_MAX, e.r)) / 10) * 10 : 800;
}
function adStep(res, assist, plies) {
  if (plies < 6) return null;
  const n = (P.ad && P.ad.n) || 0, r0 = adR();
  let k = n < 3 ? 120 : n < 8 ? 80 : n < 20 ? 50 : 35;
  if (assist) k = Math.round(k / 2);
  const r1 = Math.round(Math.max(AD_MIN, Math.min(AD_MAX, r0 + k * (res - .5) * 2)) / 10) * 10;
  P.ad = { r: r1, n: n + 1, h: ((P.ad && P.ad.h) || []).concat([[Date.now(), r1]]).slice(-40) };
  return { from: r0, to: r1 };
}
function adGraph() { // 맞춤 봇 레이팅 흐름(최근 40판)
  const h = (P.ad && P.ad.h) || []; if (h.length < 2) return '';
  const v = h.map(x => x[1]), lo = Math.min(...v) - 40, hi = Math.max(...v) + 40, W = 300, H = 64, X = i => (i / (v.length - 1) * (W - 8) + 4).toFixed(1), Y = r => (H - 6 - (r - lo) / (hi - lo) * (H - 12)).toFixed(1);
  return '<svg class="adgraph" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="맞춤 봇 레이팅 흐름: ' + v[0] + '에서 ' + v[v.length - 1] + '"><polyline points="' + v.map((r, i) => X(i) + ',' + Y(r)).join(' ') + '"/><circle cx="' + X(v.length - 1) + '" cy="' + Y(v[v.length - 1]) + '" r="4"/></svg>';
}
const sparInit = () => ({ over: '', err: '', resigned: '' });
/* ---------- 대국 시계: 봇 대국의 시간 제한(PREF.botTC) ----------
   양쪽 첫 수는 시간을 재지 않고(리체스와 같아요), 그 뒤로 둘 차례인 쪽 시계가 줄어요. 수를 두면 추가 시간(inc)이 붙어요.
   앱을 벗어나면(화면이 숨겨지면) 시계가 멈춰요. 혼자 연습하는 앱이라서예요. 시간이 다 되면 지고, 상대가 체크메이트할 기물이 없으면 비겨요. */
const TCS = [['0', '없음'], ['3+2', '3분+2초'], ['5+0', '5분'], ['10+0', '10분'], ['15+10', '15분+10초']];
const tcName = tc => (TCS.find(x => x[0] === tc) || ['', ''])[1];
function clkNew(tc) { if (!tc || tc === '0') return null; const [m, i] = tc.split('+').map(Number); return { tc, base: m * 60000, inc: (i || 0) * 1000, w: m * 60000, b: m * 60000, t0: 0 }; }
function clkLeft(sd) { const c = S.clk; return c[sd] - (c.t0 && !S.sp.over && S.game.turn() === sd ? Date.now() - c.t0 : 0); }
const clkLow = () => Math.min(20000, S.clk.base * .1);
const clkFmt = ms => { ms = Math.max(0, ms); if (ms < 20000) return (Math.floor(ms / 100) / 10).toFixed(1); const t = Math.ceil(ms / 1000); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
function clkMoved(color) { // 수를 둔 직후: 둔 쪽 시간을 빼고 추가 시간을 더한 뒤, 상대 시계를 켜요
  const c = S.clk; if (!c) return;
  const n = S.game.history().length, now = Date.now();
  if (n > 2 && c.t0) c[color] = Math.max(0, c[color] - (now - c.t0)) + c.inc;
  c.t0 = n >= 2 ? now : 0; c.paused = false;
}
function clkSettle() { const c = S.clk; if (c && c.t0) { const t = S.game.turn(); c[t] = clkLeft(t); c.t0 = Date.now(); } }
function canMate(color) { // 체크메이트를 만들 수 있는 기물이 남았나(킹만, 킹+가벼운 기물 하나면 못 해요)
  let minor = 0;
  for (const f of FILES) for (let r = 1; r <= 8; r++) { const p = S.game.get(f + r); if (!p || p.color !== color || p.type === 'k') continue; if ('nb'.includes(p.type)) minor++; else return true; }
  return minor >= 2;
}
function clkFlagged() { // 둘 차례인 쪽 시간이 다 됐으면 판을 끝내요
  const c = S.clk; if (!c || S.sp.over || !c.t0) return false;
  const t = S.game.turn(); if (clkLeft(t) > 0) return false;
  const other = t === 'w' ? 'b' : 'w', meOut = t === S.line.side, mate = canMate(other);
  c[t] = 0; c.t0 = 0;
  S.sp.toRes = mate ? (meOut ? 0 : 1) : .5;
  S.sp.toMsg = meOut ? (mate ? '시간이 다 됐어요. 이번에는 봇이 이겼어요.' : '시간이 다 됐지만 봇에게 체크메이트할 기물이 없어서 비겼어요.')
    : (mate ? '봇의 시간이 다 됐어요. 내가 이겼어요!' : '봇의 시간이 다 됐지만 나에게 체크메이트할 기물이 없어서 비겼어요.');
  S.busy = false; S.sel = null; S.targets = null;
  sparStep();
  return true;
}
function clkHtml(sd) {
  if (!S.clk) return '';
  const ms = clkLeft(sd);
  return '<span class="clk' + (S.clk.t0 && !S.sp.over && S.game.turn() === sd ? ' on' : '') + (ms < clkLow() ? ' low' : '') + '" id="clk' + sd + '">' + clkFmt(ms) + '</span>';
}
setInterval(() => {
  if (!S || !S.clk || S.mode !== 'spar' || S.sp.over || view !== 'play' || document.hidden || (S.gr && S.gr.on)) return;
  if (clkFlagged()) return;
  for (const sd of ['w', 'b']) {
    const e = document.getElementById('clk' + sd); if (!e) continue;
    const ms = clkLeft(sd); e.textContent = clkFmt(ms);
    e.classList.toggle('on', !!S.clk.t0 && S.game.turn() === sd); e.classList.toggle('low', ms < clkLow());
  }
  const me = S.line.side;
  if (!S.clk.warned && S.clk.t0 && S.game.turn() === me && clkLeft(me) < clkLow()) { S.clk.warned = true; snd('alt'); if (PREF.vib && navigator.vibrate) try { navigator.vibrate([60, 60, 60]); } catch (e) {} }
}, 100);
document.addEventListener('visibilitychange', () => {
  if (!S || !S.clk || S.mode !== 'spar' || S.sp.over) return;
  const c = S.clk, t = S.game.turn();
  if (document.hidden) { if (c.t0) { c[t] = clkLeft(t); c.t0 = 0; c.paused = true; } botSave(); }
  else if (c.paused) { c.paused = false; c.t0 = Date.now(); }
});
function startSpar() { // 오프닝이 끝난 자리에서 엔진을 상대로 계속 둬요. 기록(숙련도·복습)에는 영향이 없어요.
  clearTimeout(S.autoAdvance);
  Object.assign(S, { mode: 'spar', free: false, finished: false, fb: null, quiz: null, coach: null, arrow: null, bad: null, sel: null, targets: null, hintStep: 0,
    pause: false, busy: false, waiting: false, toast: '', bookLen: S.game.history().length, sp: sparInit() });
  window.scrollTo(0, 0);
  sparStep();
}
/* ---------- 미리 두기(프리무브): 봇이 생각하는 동안 다음 수를 정해 두면, 봇이 두자마자 바로 둬요 ----------
   갈 칸은 기물이 움직이는 모양으로만 정해요. 사이에 기물이 있거나 내 기물이 있는 칸도 고를 수 있어요(내 기물이 잡힌 뒤 되잡는 수를 미리 둘 수 있게).
   봇이 둔 뒤 실제로 둘 수 없는 수가 되면 조용히 취소해요. 설정에서 끌 수 있어요(PREF.pre). */
const canPre = () => !!S && S.mode === 'spar' && !S.vary && PREF.pre !== false && !S.sp.over && S.busy && !isUserTurn() && !(S.gr && S.gr.on);
function preTargets(sq) {
  const p = S.game.get(sq); if (!p) return [];
  const f = FILES.indexOf(sq[0]), r = +sq[1], out = [], add = (ff, rr) => { if (ff >= 0 && ff < 8 && rr >= 1 && rr <= 8) out.push(FILES[ff] + rr); };
  if (p.type === 'p') { const d = p.color === 'w' ? 1 : -1; add(f, r + d); if (r === (p.color === 'w' ? 2 : 7)) add(f, r + 2 * d); add(f - 1, r + d); add(f + 1, r + d); }
  else if (p.type === 'n') [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]].forEach(v => add(f + v[0], r + v[1]));
  else if (p.type === 'k') { for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) if (df || dr) add(f + df, r + dr); const h = p.color === 'w' ? 1 : 8; if (sq === 'e' + h) { add(6, h); add(2, h); } }
  else { const D = { b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], r: [[1, 0], [-1, 0], [0, 1], [0, -1]] }; D.q = D.b.concat(D.r); D[p.type].forEach(v => { for (let k = 1; k < 8; k++) add(f + v[0] * k, r + v[1] * k); }); }
  return out;
}
function preClear() { S.pre = null; S.preSel = null; S.preTargets = null; }
function preTap(sq) { // 봇 차례에 판을 누르면: 내 기물 → 갈 칸. 정해 둔 수가 있으면 판을 눌러 취소해요
  const p = S.game.get(sq), mine = p && p.color === S.line.side;
  if (S.preSel && S.preTargets && S.preTargets.includes(sq)) { S.pre = { from: S.preSel, to: sq }; S.preSel = null; S.preTargets = null; }
  else if (S.pre) { preClear(); if (mine) { S.preSel = sq; S.preTargets = preTargets(sq); } }
  else if (mine && sq !== S.preSel) { S.preSel = sq; S.preTargets = preTargets(sq); }
  else { S.preSel = null; S.preTargets = null; }
  renderBoardOnly();
}
function preFire() { // 봇이 둔 뒤 내 차례가 되면 정해 둔 수를 바로 둬요(봇 수가 움직이는 걸 잠깐 보여 준 뒤)
  const p = S.pre, me = S, n = S.game.history().length;
  if (!p) { // 기물만 골라 둔 채 봇이 뒀으면, 그 기물을 보통 선택으로 이어 줘요
    const ps = S.preSel; preClear();
    if (ps && S.game.get(ps) && S.game.get(ps).color === S.line.side) { S.sel = ps; S.targets = S.game.moves({ square: ps, verbose: true }).map(m => m.to); renderBoardOnly(); }
    return;
  }
  preClear();
  setTimeout(() => {
    if (S !== me || !S.waiting || S.busy || S.sp.over || S.game.history().length !== n) return;
    if (!S.game.moves({ verbose: true }).some(m => m.from === p.from && m.to === p.to)) { renderBoardOnly(); return; }
    sparMove(p.from, p.to);
  }, 160);
}
// 두던 봇 대국은 수를 둘 때마다 저장해 두고, 홈 화면에서 이어서 둘 수 있어요. 판이 끝나면 지워요.
const BOT_KEY = 'opening-drill-bot';
function botSave() {
  if (!S || !S.free) return;
  try {
    if (S.sp.over || !S.game.history().length) localStorage.removeItem(BOT_KEY);
    else localStorage.setItem(BOT_KEY, JSON.stringify({ side: S.line.side, moves: S.game.history(), at: Date.now(), bot: S.bot, assist: !!S.sp.assist, clk: S.clk ? { tc: S.clk.tc, base: S.clk.base, inc: S.clk.inc, w: clkLeft('w'), b: clkLeft('b'), warned: !!S.clk.warned } : null }));
  } catch (e) {}
}
function botLoad() {
  try {
    const o = JSON.parse(localStorage.getItem(BOT_KEY) || 'null');
    if (!o || (o.side !== 'w' && o.side !== 'b') || !Array.isArray(o.moves) || !o.moves.length) return null;
    const g = new Chess(); for (const m of o.moves) if (!g.move(m)) return null;
    return o;
  } catch (e) { return null; }
}
function resumeBot() {
  const o = botLoad(); if (!o) return render();
  const bot = o.bot && o.bot.rating !== undefined ? o.bot : { rating: PREF.botR };
  S = newSession({ mode: 'spar', free: true, bot, line: { id: null, title: botNameOf(bot), side: o.side, after: '', moves: [] }, bookLen: 0, sp: sparInit() });
  S.sp.assist = !!o.assist;
  for (const m of o.moves) S.last = S.game.move(m);
  S.focus = S.last ? S.last.to : null;
  if (o.clk && o.clk.base) S.clk = Object.assign({}, o.clk, { t0: S.game.history().length >= 2 ? Date.now() : 0 }); // 쉬던 동안의 시간은 빼지 않아요
  view = 'play'; window.scrollTo(0, 0);
  sparStep();
}
function startBot(side, bot) { // 처음 자리에서 봇과 한 판. side: 'w' | 'b' | 'r'(아무 색), bot: { rating, persona?, line?, pick? }
  bot = Object.assign({}, bot || { rating: PREF.botR });
  if (bot.pick === '*') { const pool = LINES.filter(l => P.learned[l.id]); const L = (pool.length ? pool : LINES)[Math.floor(Math.random() * (pool.length || LINES.length))]; bot.line = L.id; }
  if (bot.line && bot.sideMode) side = bot.sideMode === 'opp' ? (byId(bot.line).side === 'w' ? 'b' : 'w') : byId(bot.line).side;
  if (side !== 'w' && side !== 'b') side = Math.random() < .5 ? 'w' : 'b';
  try { localStorage.removeItem(BOT_KEY); } catch (e) {}
  S = newSession({ mode: 'spar', free: true, bot, line: { id: null, title: botNameOf(bot), side, after: '', moves: [] }, bookLen: 0, sp: sparInit(), clk: clkNew(PREF.botTC) });
  S.sp.say = (BOT_SAY[botKind(bot)] || BOT_SAY.free).start + (bot.line ? ' (' + byId(bot.line).title + ')' : '');
  view = 'play'; window.scrollTo(0, 0); snd('start');
  sparStep();
}
function posKey(g) { let k = g.turn(); for (const f of FILES) for (let r = 1; r <= 8; r++) { const p = g.get(f + r); k += p ? (p.color === 'w' ? p.type.toUpperCase() : p.type) : '-'; } return k; }
function sparOver() {
  const g = S.game;
  if (!g.moves().length) return g.in_checkmate() ? (isUserTurn() ? '체크메이트. 이번에는 봇이 이겼어요.' : '체크메이트! 내가 이겼어요.') : '둘 수가 없어서 비겼어요(스테일메이트).';
  const hv = g.history({ verbose: true });
  let quiet = 0; for (let i = hv.length - 1; i >= 0 && !hv[i].captured && hv[i].piece !== 'p'; i--) quiet++;
  if (quiet >= 100) return '50수 동안 기물을 잡지도 폰을 밀지도 않아서 비겼어요.';
  const rest = []; for (const f of FILES) for (let r = 1; r <= 8; r++) { const p = g.get(f + r); if (p && p.type !== 'k') rest.push(p.type); }
  if (!rest.length || (rest.length === 1 && 'bn'.includes(rest[0]))) return '남은 기물로는 체크메이트를 만들 수 없어서 비겼어요.';
  const cur = posKey(g), h = new Chess(); let same = posKey(h) === cur ? 1 : 0;
  for (const m of hv) { h.move(m.san); if (posKey(h) === cur) same++; }
  return same >= 3 ? '같은 자리가 세 번 나와서 비겼어요.' : '';
}
async function sparStep() {
  const me = S; S.sp.err = ''; S.sp.over = S.sp.resigned || S.sp.toMsg || sparOver(); botSave();
  if (S.sp.over) { S.waiting = false; S.busy = false; preClear(); if (!S.sp.ended) { S.sp.ended = true; botRecord(); grPrep(); } return render(); }
  if (isUserTurn()) { S.waiting = true; S.busy = false; render(); preFire(); return; }
  S.waiting = false; S.busy = true; render();
  const gone = () => S !== me || S.mode !== 'spar' || S.sp.over;
  try {
    const t0 = Date.now(), c = await BOT.choose(SF.go, S.game, S.bot || { rating: PREF.botR });
    if (gone()) return;
    if (!c) throw new Error('move');
    await delay(Math.max(0, (c.src === 'book' ? 380 : 520) + Math.random() * 380 - (Date.now() - t0))); // 사람처럼 잠깐 생각해요
    if (gone()) return;
    if (clkFlagged()) return;
    const mv = S.game.move(c.mv.san);
    if (!mv) throw new Error('move');
    clkMoved(mv.color);
    S.last = mv; movedInfo(mv); S.arrow = null; mvSnd(mv);
  } catch (e) { if (S !== me) return; S.busy = false; S.sp.err = engErr(e); return render(); }
  sparStep();
}
// 판이 끝나면 결과를 기록해요(자유 대국만). 추천 수·무르기·엔진 평가를 쓴 판은 레이팅 계산에서 빼요.
function botRecord() {
  const g = S.game, res = S.sp.resigned ? 0 : S.sp.toMsg ? S.sp.toRes : g.in_checkmate() ? (isUserTurn() ? 0 : 1) : .5;
  S.sp.res = res;
  snd(res === 1 ? 'win' : res === 0 ? 'lose' : 'draw'); S.fxEnd = res === 1 ? 'win' : res === 0 ? 'lose' : 'draw';
  if (!S.free || !S.bot || S.sp.rec || g.history().length < 2) return;
  const before = myEst(), key = Date.now();
  P.bg = P.bg || {}; P.bg[key] = { r: S.bot.rating, p: S.bot.persona || '', l: S.bot.line || '', side: S.line.side, res, n: g.history().length, assist: !!S.sp.assist, tc: S.clk ? S.clk.tc : '', m: g.history().join(' ') };
  if (S.bot.auto) { P.bg[key].a = 1; S.sp.adj = adStep(res, !!S.sp.assist, g.history().length); }
  if (S.bot.ladder) { P.bg[key].ld = 1; S.sp.ld = ldRecord(); }
  Object.keys(P.bg).sort((a, b) => b - a).slice(60).forEach(k => { delete P.bg[k].m; delete P.bg[k].acc; }); // 기보(복기용)는 최근 60판만 남겨요
  S.sp.rec = true; S.sp.recKey = key; save();
  S.sp.est = { before, after: myEst() };
}
function sparMove(from, to) {
  if (clkFlagged()) return;
  const before = uciOf(S.game), turn = S.game.turn();
  const r = S.game.move({ from, to, promotion: 'q' }); S.sel = null; S.targets = null;
  if (!r) { renderBoardOnly(); return; }
  clkMoved(r.color);
  if (S.vary && S.vary.state === 'ask') { S.last = r; movedInfo(r); S.arrow = null; mvSnd(r); return varyJudge(r, before, turn); }
  S.last = r; movedInfo(r); S.arrow = null; S.waiting = false; mvSnd(r);
  sparStep();
}
function sparUndo() {
  if (S.busy) return;
  if (S.free && !S.sp.over) S.sp.assist = true;
  S.sp.resigned = ''; S.sp.toMsg = ''; S.gr = null; preClear();
  clkSettle();
  do { if (S.game.history().length <= S.bookLen) break; S.game.undo(); } while (!isUserTurn());
  if (S.clk) S.clk.t0 = S.game.history().length >= 2 ? Date.now() : 0;
  const h = S.game.history({ verbose: true }); S.last = h.length ? h[h.length - 1] : null;
  S.focus = S.last ? S.last.to : null; S.arrow = null; S.sel = null; S.targets = null;
  sparStep();
}
function sparHint() {
  if (!S.waiting) return;
  if (S.free) S.sp.assist = true;
  const me = S, k = uciOf(S.game).join(' ');
  evalPos(uciOf(S.game), S.game.turn()).then(r => {
    if (S !== me || !r.best || uciOf(S.game).join(' ') !== k) return;
    S.arrow = { from: r.best.slice(0, 2), to: r.best.slice(2, 4) }; renderBoardOnly();
  }, e => { if (S === me) { S.sp.err = engErr(e); render(); } });
}
/* ---------- 변수 연습: 배운 수순을 따라가다 상대가 책과 다른 수를 두면, 내가 받은 수를 엔진이 평가해요 ---------- */
function startVary(id) {
  const L = byId(id), opp = [];
  L.moves.forEach((m, i) => { if (((i % 2 === 0) ? 'w' : 'b') !== L.side && i >= 3) opp.push(i); });
  if (!opp.length) return;
  S = newSession({ mode: 'spar', free: false, line: L, bookLen: 0, sp: sparInit(), vary: { state: 'book', ply: opp[Math.floor(Math.random() * opp.length)], dev: null, say: '', verdict: '' } });
  view = 'play'; window.scrollTo(0, 0);
  varyRun();
}
async function varyRun() {
  const me = S, L = S.line, V = S.vary, alive = () => S === me && S.vary === V;
  S.busy = true; S.waiting = false; render();
  try {
    for (let i = 0; i < V.ply; i++) { // 배운 수순을 빠르게 따라가요
      await delay(i ? 300 : 450); if (!alive()) return;
      const mv = S.game.move(L.moves[i].san); S.last = mv; movedInfo(mv); mvSnd(mv); render();
    }
    V.state = 'pick'; render();
    const legal = S.game.moves({ verbose: true }), bk = legal.find(x => strip(x.san) === strip(L.moves[V.ply].san)), bkUci = bk ? bk.from + bk.to + (bk.promotion || '') : '';
    const got = await Promise.all([SF.go(uciOf(S.game), { depth: 10, multipv: 5 }), delay(500)]); if (!alive()) return;
    const val = x => x.mate !== null ? (x.mate > 0 ? 1 : -1) * (10000 - Math.abs(x.mate)) : (x.cp || 0);
    const all = got[0].multi.filter(x => x && x.move).map(x => ({ move: x.move, v: val(x) })), top = Math.max.apply(null, all.map(x => x.v));
    let c = all.filter(x => x.move !== bkUci && top - x.v <= 150); // 책의 수가 아니면서 너무 나쁘지 않은 수
    if (!c.length) c = all.filter(x => x.move !== bkUci).slice(0, 1);
    if (!c.length) throw new Error('nodev');
    const pick = c[Math.floor(Math.random() * c.length)];
    const mv = S.game.move({ from: pick.move.slice(0, 2), to: pick.move.slice(2, 4), promotion: pick.move[4] || 'q' });
    if (!mv) throw new Error('move');
    S.last = mv; movedInfo(mv); mvSnd(mv);
    V.dev = { san: mv.san, book: L.moves[V.ply].san, loss: top - pick.v };
    S.bookLen = S.game.history().length; V.state = 'ask'; S.busy = false; S.waiting = true; render();
  } catch (e) {
    if (!alive()) return;
    S.busy = false; S.sp.err = e && e.message === 'nodev' ? '이 자리에서는 다른 수를 찾지 못했어요. 다시 눌러 주세요.' : engErr(e); V.state = 'fail'; render();
  }
}
async function varyJudge(r, before, turn) { // 내가 받은 수를 엔진 추천과 비교해요
  const me = S, V = S.vary, s = S.line.side === 'w' ? 1 : -1;
  V.state = 'judging'; S.waiting = false; S.busy = true; render();
  try {
    const pre = await evalPos(before, turn), post = await evalPos(uciOf(S.game), S.game.turn());
    if (S !== me || S.vary !== V) return;
    const mine = r.from + r.to + (r.promotion || ''), same = pre.best === mine, loss = same ? 0 : Math.max(0, (pre.v - post.v) * s);
    let bestSan = '';
    if (!same && pre.best) { S.game.undo(); const bm = S.game.move({ from: pre.best.slice(0, 2), to: pre.best.slice(2, 4), promotion: pre.best[4] || 'q' }); if (bm) { bestSan = bm.san; S.game.undo(); } S.game.move({ from: r.from, to: r.to, promotion: 'q' }); }
    V.verdict = loss <= 30 ? '아주 좋아요. 엔진이 고른 수와 같거나 그만큼 좋은 수예요.' : loss <= 90 ? '괜찮은 수예요. 엔진 추천과 큰 차이가 없어요.' : loss <= 200 ? '조금 손해 보는 수예요.' : '손해가 큰 수예요. 다시 둬 보세요.';
    V.say = '내 수 ' + r.san + ' · 평가 ' + evText(post.v * s) + (bestSan ? ' / 엔진 추천 ' + bestSan + ' · 평가 ' + evText(pre.v * s) : '') + ' (내 기준, +면 내가 유리)';
    V.state = 'judged'; S.busy = false; render();
  } catch (e) { if (S !== me) return; S.busy = false; S.sp.err = engErr(e); V.state = 'judged'; V.verdict = ''; V.say = ''; render(); }
}
function varyAsk() {
  const V = S.vary; if (!V || V.state === 'play') return '';
  if (V.state === 'book') return '배운 수순을 따라가는 중…';
  if (V.state === 'pick') return '상대가 다른 수를 고르는 중…';
  if (V.state === 'ask') return '상대가 책과 다르게 ' + numLabel(V.ply, V.dev.san) + '를 뒀어요. 배운 수는 ' + V.dev.book + '였어요. 어떻게 받을까요?';
  if (V.state === 'judging') return '엔진이 내 수를 보는 중…';
  if (V.state === 'judged') return V.verdict || '평가를 불러오지 못했어요.';
  return '';
}
function varyBar() {
  const st = S.vary.state;
  if (st === 'judged') return '<button class="btn primary" id="vrCont" type="button">이어서 두기</button><button class="btn" id="vrRetry" type="button">다시 두기</button><button class="btn text" id="vrNew" type="button">다른 변수</button>';
  if (st === 'fail') return '<button class="btn primary" id="vrNew" type="button">다시 시도</button><button class="btn text" id="back2" type="button">그만하기</button>';
  return '<button class="btn text" id="back2" type="button">그만하기</button>';
}
// 대국 화면: 판 위아래에 두 사람 자리(이름, 잡은 기물, 기물 차이)
function seatHtml(me) {
  const hv = S.game.history({ verbose: true }), side = me ? S.line.side : (S.line.side === 'w' ? 'b' : 'w'), V = { p: 1, n: 3, b: 3, r: 5, q: 9 };
  const took = hv.filter(m => m.color === side && m.captured).map(m => m.captured).sort((a, b) => V[a] - V[b]);
  const mat = c => hv.filter(m => m.color === c && m.captured).reduce((a, m) => a + V[m.captured], 0) + hv.filter(m => m.color === c && m.promotion).reduce((a, m) => a + V[m.promotion] - 1, 0);
  const diff = mat(side) - mat(side === 'w' ? 'b' : 'w'), bot = S.bot || { rating: PREF.botR }, turn = S.game.turn() === side && !S.sp.over;
  const caps = took.map(t => '<span class="cp">' + pieceSvg(side === 'w' ? 'b' : 'w', t, null, true) + '</span>').join('');
  if (!me) { // 상대(봇): 얼굴 옆 말풍선, 그 아래 이름·레이팅·잡은 기물
    const bub = botBubble();
    return '<div class="oppzone' + (turn ? ' onmove' : '') + '">' + botFace(bot, 'big') + '<div class="ob">' + (bub ? '<div class="bubble">' + bub + '</div>' : '') +
      '<div class="oline"><b>' + esc(botNameOf(bot)) + '</b><span class="rt">' + botTag(bot) + '</span><span class="caps">' + caps + (diff > 0 ? '<em>+' + diff + '</em>' : '') + '</span>' + clkHtml(side) + '</div></div></div>';
  }
  return '<div class="seat' + (me ? ' me' : '') + (turn ? ' onmove' : '') + '">' + (me ? '<span class="bface me" aria-hidden="true">' + pieceSvg(side, 'p', null, true) + '</span>' : botFace(bot)) +
    '<b>' + (me ? '나' : esc(botNameOf(bot))) + '</b><span class="rt">' + (me ? (myEst() ? '추정 ' + myEst().r : '') : botTag(bot)) + '</span>' +
    '<span class="caps">' + caps + (diff > 0 ? '<em>+' + diff + '</em>' : '') + '</span>' + (turn && !me && S.busy ? '<span class="think"><i></i><i></i><i></i></span>' : '') + clkHtml(side) + '</div>';
}
// 판이 끝난 뒤 「새 판」: 같은 봇과 둘 색(백·흑·아무 색)과 시간 제한을 골라요
function newSheetHtml(bot) {
  const sb = (sd, t) => '<button type="button" class="nsbtn" data-nside="' + sd + '" aria-pressed="' + (PREF.botSide === sd) + '">' + (sd === 'r' ? '<span class="nspc r">' + pieceSvg('w', 'k', null, true) + pieceSvg('b', 'k', null, true) + '</span>' : '<span class="nspc">' + pieceSvg(sd, 'k', null, true) + '</span>') + '<b>' + t + '</b></button>';
  return '<div class="nscrim" id="nsScrim"></div><div class="nsheet" role="dialog" aria-label="같은 봇과 새 판"><div class="nsh"><b>같은 봇과 새 판</b><span>' + esc(botNameOf(bot)) + ' · ' + (bot.auto ? '다음 판 ' + adR() : botTag(bot)) + '</span></div>' +
    '<div class="nsl">시간 제한</div><div class="seg sm tcs">' + TCS.map(m => '<button type="button" data-ntc="' + m[0] + '" aria-selected="' + (PREF.botTC === m[0]) + '">' + m[1] + '</button>').join('') + '</div>' +
    '<div class="nsl">내 색을 누르면 바로 시작해요</div><div class="nsrow">' + sb('w', '백') + sb('b', '흑') + sb('r', '아무 색') + '</div></div>';
}
function botBubble() { // 말풍선: 오류, 생각 중, 시작 인사, 끝난 뒤 한마디
  const bot = S.bot || {}, say = BOT_SAY[botKind(bot)] || BOT_SAY.free;
  if (S.sp.err) return esc(S.sp.err);
  if (S.sp.over) return S.sp.res === undefined ? esc(S.sp.over) : esc(S.sp.res === 1 ? say.lose : S.sp.res === 0 ? say.win : '비겼네요. 좋은 승부였어요.');
  if (S.busy) return '<span class="think" aria-label="생각하는 중"><i></i><i></i><i></i></span>';
  if (S.sp.say && S.game.history().length < 2) return esc(S.sp.say);
  return '';
}
function botTalk() { // 봇 한마디와 판이 끝난 뒤 결과·레이팅
  const bot = S.bot || {}, say = BOT_SAY[botKind(bot)] || BOT_SAY.free;
  let h = '';
  if (S.sp.over && S.sp.res !== undefined) {
    h += ldTalk();
    if (S.sp.adj) { const a = S.sp.adj; h += '<div class="sched">맞춤 봇 레이팅 ' + a.from + ' → <b>' + a.to + '</b> · ' + (a.to > a.from ? '다음 판은 조금 더 세져요' : a.to < a.from ? '다음 판은 조금 물러져요' : '다음 판도 같은 세기예요') + (S.sp.assist && a.to !== a.from ? '(도움을 써서 절반만 움직였어요)' : '') + '</div>'; }
    else if (S.bot && S.bot.auto && S.sp.rec) h += '<div class="sched">너무 짧은 판이라 맞춤 봇 레이팅은 그대로예요.</div>';
    if (S.sp.rec && S.sp.assist) h += '<div class="sched">추천 수·무르기·엔진 평가를 써서 이 판은 내 레이팅 추정에서 빠져요.</div>';
    else if (S.sp.est && S.sp.est.after) h += '<div class="sched">내 추정 레이팅 ' + (S.sp.est.before ? S.sp.est.before.r + ' → ' : '') + '<b>' + S.sp.est.after.r + '</b> (' + S.sp.est.after.n + '판 기준)</div>';
    else if (S.sp.rec) h += '<div class="sched">세 판 이상 두면 내 레이팅을 추정해 드려요.</div>';
  }
  return h;
}
function renderSpar() {
  const L = S.line, over = S.sp.over, free = !!S.free, bot = S.bot || { rating: PREF.botR }, name = free ? esc(botNameOf(bot)) + ' · ' + botTag(bot) : esc(L.title), V = S.vary, vOn = !!V && V.state !== 'play';
  let strip_ = '';
  S.game.history().forEach((san, i) => {
    if (i % 2 === 0) strip_ += '<span class="no">' + (i / 2 + 1) + '.</span>';
    strip_ += '<span class="mv' + (((i % 2 === 0) ? 'w' : 'b') === L.side ? ' mine' : '') + (i < S.bookLen ? ' ghost' : '') + '" data-k="' + i + '">' + esc(san) + '</span>';
  });
  let p = '<div class="phead"><span class="label">' + (free ? '자유 대국 · ' + (L.side === 'w' ? '나는 백' : '나는 흑') : esc(L.title) + (V ? ' · 상대가 다른 수를 두면' : ' · 오프닝 이후')) + '</span><div class="row"><h1>' + (free ? '봇과 두기' : V ? '변수 연습' : '엔진과 이어 두기') + '</h1><span class="stamp">실전</span></div></div>' +
    (free && !over && !S.sp.err ? '' : '<div class="annot' + (over ? ' ok' : '') + '"><span class="mark" style="color:var(--pen)">' + (over ? '끝' : S.busy ? '…' : '?') + '</span><span class="who">' + esc(botNameOf(bot)) + ' · ' + botTag(bot) + '</span>' +
    '<div class="ask">' + esc(S.sp.err || over || varyAsk() || (S.busy ? '봇이 생각하는 중…' : free ? '내 차례예요.' : '내 차례예요. 오프닝에서 세운 계획대로 둬 보세요.')) + '</div>' +
    (free ? botTalk() : '') +
    (vOn && V.say ? '<div class="say">' + esc(V.say) + '</div>' : '') + (vOn && V.state === 'ask' && V.dev.loss >= 100 ? '<div class="say">엔진이 보기에 상대의 이 수는 실수예요. 어떻게 이용할지 찾아보세요.</div>' : '') +
    (L.after && !over && !vOn ? '<div class="say">' + esc(L.after) + '</div>' : '') + (free ? '' : '<div class="sched">여기서 두는 수는 복습 기록에 들어가지 않아요.</div>') + '</div>') +
    (over ? grCardHtml() : '') + (free ? '' : '<label class="lvpick">봇 세기 <select id="lvSel">' + BOT.RATINGS.concat([BOT.MAX]).map(r => '<option value="' + r + '"' + (r === PREF.botR ? ' selected' : '') + '>' + BOT.label(r) + '</option>').join('') + '</select></label>') +
    '<div class="tgls"><button class="tgl" id="tglInfl" type="button" aria-pressed="' + PREF.infl + '">공격·수비 표시</button><button class="tgl" id="tglEng" type="button" aria-pressed="' + !!PREF.eng + '">엔진 평가</button><button class="tgl" id="tglSnd" type="button" aria-pressed="' + PREF.snd + '">효과음</button></div>' +
    '<div class="controls bar">' +
    (over ? (free ? (S.gr ? '<button class="btn primary" id="grGo" type="button">복기</button><button class="btn" id="again" type="button">새 판</button>' : '<button class="btn primary" id="again" type="button">새 판</button>') + (bot.ladder ? (S.sp.ld && S.sp.ld.win && S.sp.ld.i < ldSteps().length - 1 ? '<button class="btn text" id="ldNext" type="button">다음 단계</button>' : '<button class="btn text" id="toLadder" type="button">사다리</button>') : '<button class="btn text" id="toBots" type="button">다른 봇</button>')
                  : '<button class="btn primary" id="again" type="button">오프닝 다시 연습</button>' + (S.gr ? '<button class="btn" id="grGo" type="button">복기</button>' : '') + '<button class="btn text" id="spUndo" type="button">한 수 무르기</button><button class="btn text" id="back2" type="button">그만하기</button>')
          : vOn ? varyBar() : '<button class="btn" id="spHint" type="button"' + (S.waiting ? '' : ' disabled') + '>추천 수</button>' +
            '<button class="btn text" id="spUndo" type="button"' + (S.busy || S.game.history().length <= S.bookLen ? ' disabled' : '') + '>한 수 무르기</button>' +
            (free ? '<button class="btn text" id="resign" type="button"' + (S.busy ? ' disabled' : '') + '>기권</button>' : '<button class="btn text" id="back2" type="button">그만하기</button>')) + OPT_BTN + '</div>';
  $app.innerHTML = '<div class="play-wrap' + (free ? ' botgame' : '') + '"><div class="mhead"><button class="mback" id="mback" type="button" aria-label="뒤로">←</button><b>' + name + '</b><span class="stamp">실전</span></div>' +
    '<button class="back" id="back" type="button">← ' + (free ? '봇 고르기' : esc(L.title) + ' 소개') + '</button>' +
    '<div class="play"><div class="boardcol"><div class="turn"><span><b>' + (S.game.turn() === 'w' ? '○ 백' : '● 흑') + ' 차례</b>' + (S.waiting ? ' · 내 차례' : '') + '</span><span>' + (L.side === 'w' ? '나: 백' : '나: 흑') + '</span></div>' +
    evbarHtml() + (free ? seatHtml(false) : '') + diagramHtml('board', L.side, false) + (free ? seatHtml(true) : '') + navWrap('<div class="strip" id="strip" aria-label="기보">' + strip_ + '</div>') + '</div><div class="sheetcol" aria-live="polite">' + p + '</div></div>' + (free && over && S.newOpen ? newSheetHtml(bot) : '') + '</div>';
  const st = document.getElementById('strip'); st.scrollLeft = st.scrollWidth;
  renderBoardOnly(); bindBoard(); engTick();
  const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
  const leave = () => free ? go('bots') : go('intro', L.id);
  on('back', leave); on('mback', leave); on('back2', leave);
  on('again', () => { if (!free) return startLine(L.id, 'practice'); S.newOpen = true; S.optsOpen = false; render(); });
  on('nsScrim', () => { S.newOpen = false; render(); });
  $app.querySelectorAll('[data-ntc]').forEach(b => b.onclick = () => { PREF.botTC = b.dataset.ntc; savePref(); render(); });
  $app.querySelectorAll('[data-nside]').forEach(b => b.onclick = () => { // 같은 봇과 새 판: 고른 색으로(아무 색이면 무작위)
    const sd = b.dataset.nside; PREF.botSide = sd; savePref();
    startBot(sd, Object.assign({}, bot, { sideMode: null, line: bot.pick ? null : bot.line }, bot.auto ? { rating: adR() } : {}));
  });
  on('swap', () => startBot(L.side === 'w' ? 'b' : 'w', Object.assign({}, bot, { sideMode: null, pick: null })));
  on('toBots', () => go('bots')); on('toLadder', () => go('ladder')); on('ldNext', () => startLadder(S.sp.ld.i + 1));
  on('resign', () => { if (S.busy) return; S.sp.resigned = '기권했어요. 다음 판에 다시 도전해요.'; sparStep(); });
  on('spHint', sparHint); on('spUndo', sparUndo);
  on('vrCont', () => { S.vary.state = 'play'; sparStep(); });
  on('vrRetry', () => { S.game.undo(); const h = S.game.history({ verbose: true }); S.last = h[h.length - 1]; S.focus = S.last.to; S.vary.state = 'ask'; S.vary.say = ''; S.sp.err = ''; S.waiting = true; render(); });
  on('vrNew', () => startVary(L.id));
  on('grGo', grShow);
  on('tglInfl', () => { PREF.infl = !PREF.infl; savePref(); render(); });
  on('tglEng', () => { PREF.eng = !PREF.eng; savePref(); render(); });
  on('tglSnd', () => { PREF.snd = !PREF.snd; savePref(); if (PREF.snd) snd('ok'); render(); });
  const ls = document.getElementById('lvSel'); if (ls) ls.onchange = () => { PREF.botR = +ls.value; S.bot = { rating: PREF.botR }; savePref(); render(); };
}

/* ---------- 시작 화면 ----------
   판이 주인공이에요: 열면 배운 오프닝(없으면 이탈리안 게임)의 첫 수순이 한 번 저절로 두어져요.
   그 아래에 오늘 할 일, 바로가기, 새 버전 소식, 버전 번호. */
let heroLine = null, heroRun = 0, SWREG = null, verRemote = null, verShowAll = false;
const VER_KEY = 'opening-drill-seen-ver';
// 숫자 뒤 조사: 끝자리 읽는 소리로 정해요(9 구→가, 8 팔→로)
const numGa = n => n + ('2459'.includes(String(n).slice(-1)) ? '가' : '이'), numRo = n => n + ('036'.includes(String(n).slice(-1)) ? '으로' : '로');
function verLabel(v) { const d = v.date.split('-'); return '버전 ' + v.n + (v.dev ? ' (올리기 전)' : '') + ', ' + (+d[0]) + '년 ' + (+d[1]) + '월 ' + (+d[2]) + '일'; }
function verNews() { // 지난번에 본 버전보다 올라갔으면 바뀐 것을 한 번 알려 줘요
  let seen = null; try { seen = +localStorage.getItem(VER_KEY) || null; } catch (e) {}
  if (APP_VER.dev) return null;
  if (!seen) { try { localStorage.setItem(VER_KEY, APP_VER.n); } catch (e) {} return null; }
  return seen < APP_VER.n ? APP_VER.history.filter(x => x.n > seen) : null;
}
function verCheck(cb) { // 사이트에 더 새 버전이 올라와 있는지 물어봐요(인터넷이 될 때만)
  if (!/^https?:$/.test(location.protocol) || !navigator.onLine) return cb(null);
  fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(v => { verRemote = v; cb(v); }, () => cb(null));
}
function verUpdate() { // 새 버전 받기: 오프라인 저장을 새로 고친 뒤 다시 열어요
  const go2 = () => location.reload();
  if (SWREG && SWREG.update) SWREG.update().then(go2, go2); else go2();
}
function verHtml(all) {
  const list = all ? APP_VER.history : APP_VER.history.slice(0, 3);
  return '<ol class="vlist">' + list.map(v => '<li><b>' + verLabel(v) + '</b><ul>' + v.notes.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></li>').join('') + '</ol>';
}
function renderStart() {
  const hr = new Date().getHours(), hello = hr < 5 ? '늦은 밤이에요' : hr < 11 ? '좋은 아침이에요' : hr < 17 ? '좋은 오후예요' : '좋은 저녁이에요';
  const learned = LINES.filter(l => P.learned[l.id]);
  if (!heroLine) heroLine = learned.length ? learned[Math.floor(Math.random() * learned.length)] : byId('italian-w');
  if (!homeQueue) homeQueue = buildQueue();
  const L = heroLine, q = homeQueue, est = myEst(), bl = botLoad(), news = verNews(), st = streak();
  let h = '<div class="start"><section class="hero"><div class="htext"><p class="hello">' + hello + '</p><h1>오프닝<br>연습장</h1>' +
    '<p class="hcap">' + esc(L.title) + '</p><p class="hmoves" id="heroMoves" aria-label="' + esc(L.sub) + '"></p></div><div class="hboard"><div class="board-wrap" id="heroBoard"></div></div></section>';
  // 오늘 할 일: 한 문장과 놋쇠빛 버튼 하나
  if (q.length) h += '<section class="today"><p>오늘 복습할 수가 <b>' + q.length + '문제</b> 있어요. 5분이면 끝나요.</p><button class="btn brass" id="sReview" type="button">복습 시작</button></section>';
  else if (learned.length) { const up = learnedItems(), nx = Math.min.apply(null, up.map(x => x.wait)); h += '<section class="today"><p>오늘 복습은 끝났어요. 다음 복습은 ' + dayLabel(nx) + '이에요.</p><button class="btn brass" id="sOpen" type="button">새 오프닝 배우기</button></section>'; }
  else h += '<section class="today"><p>첫 오프닝을 배워 보세요. 이탈리안 게임이 가장 쉬워요.</p><button class="btn brass" id="sFirst" type="button">이탈리안 게임 배우기</button></section>';
  if (st >= 2) h += '<p class="streak">' + st + '일 연속으로 연습했어요.</p>';
  if (bkDue()) h += '<section class="today bk"><p>' + (bkInfo().done ? '기록을 백업한 지 일주일이 넘었어요.' : '기록을 아직 백업하지 않았어요.') + ' 기록은 이 폰의 브라우저에만 있어서, 브라우저 데이터를 지우거나 폰을 바꾸면 사라져요.</p>' +
    '<div class="confirm"><button class="btn brass" id="bkNow" type="button">지금 백업</button><button class="btn" id="bkLater" type="button">다음에</button></div><p class="muted" id="bkMsg"></p></section>';
  if (news) h += '<section class="vnews"><h2>버전 ' + numRo(APP_VER.n) + ' 바뀌었어요</h2><ul>' + news.flatMap(v => v.notes).map(t => '<li>' + esc(t) + '</li>').join('') + '</ul><button class="btn" id="vOk" type="button">확인</button></section>';
  const row = (id, ic, t, d) => '<li><button class="drow" type="button" id="' + id + '"><span class="dic">' + ic + '</span><span class="dtx"><b>' + t + '</b><small>' + d + '</small></span><span class="chev" aria-hidden="true">›</span></button></li>';
  const IC_BOARD = '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M12 4v16M4 12h16"/></svg>';
  h += '<ul class="drills">' +
    (bl ? row('sResume', botFace(bl.bot && bl.bot.rating !== undefined ? bl.bot : { rating: PREF.botR }, 'sm'), '두던 판 이어서', esc(botNameOf(bl.bot && bl.bot.rating !== undefined ? bl.bot : { rating: PREF.botR })) + ' 상대로 ' + Math.ceil(bl.moves.length / 2) + '수째예요') : '') +
    row('sOpen2', IC_BOARD, '오프닝', learned.length ? LINES.length + '개 중 ' + learned.length + '개를 배웠어요' : LINES.length + '개 오프닝을 첫 수별로 모아 뒀어요') +
    row('sBots', botFace({ rating: 800 }, 'sm'), '봇과 두기', est ? '내 추정 레이팅은 ' + est.r + '이에요' : '400부터 2200까지, 성향이 다른 봇도 있어요') +
    row('sLadder', botFace({ rating: 400, ladder: true }, 'sm'), '봇 사다리', (ldOf(ldSteps()[ldNow()]).s[0] ? '모든 단계를 통과했어요' : (ldNow() + 1) + '단계 도전 중') + ' · 별 ' + ldStarCount() + '개') + '</ul>';
  h += '<footer class="sfoot"><button type="button" id="vShow" class="vbtn">' + verLabel(APP_VER) + '</button><span id="vState" class="vstate"></span>' + (verShowAll ? verHtml(false) : '') + '</footer></div>';
  $app.innerHTML = h;
  const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
  on('sReview', () => startReview()); on('sOpen', () => go('home')); on('sOpen2', () => go('home')); on('sBots', () => go('bots')); on('sLadder', () => go('ladder')); on('sResume', resumeBot);
  on('sFirst', () => go('intro', 'italian-w'));
  on('bkNow', () => { const m = document.getElementById('bkMsg'); try { const name = bkFile(); m.textContent = '"' + name + '" 파일로 내보냈어요. 다운로드 폴더에 있어요. 다음 알림은 일주일 뒤예요.'; document.getElementById('bkNow').hidden = true; document.getElementById('bkLater').hidden = true; } catch (e) { m.textContent = '내보내지 못했어요. 설정 → 기록 → 「텍스트로 복사」를 써 보세요.'; } });
  on('bkLater', () => { bkMark('later'); renderStart(); });
  on('vOk', () => { try { localStorage.setItem(VER_KEY, APP_VER.n); } catch (e) {} renderStart(); });
  on('vShow', () => { verShowAll = !verShowAll; renderStart(); });
  const vs = document.getElementById('vState');
  const paint = v => { if (!vs.isConnected) return; if (v && v.n > APP_VER.n) { vs.innerHTML = '<button class="btn sm" id="vGet" type="button">새 버전 ' + v.n + ' 받기</button>'; on('vGet', verUpdate); } else if (v) vs.textContent = '최신 버전이에요'; };
  if (verRemote) paint(verRemote); else verCheck(paint);
  heroPlay(L);
}
// 시작 화면의 판: 수순을 한 수씩 두어요(한 번만). 움직임 줄이기 설정이면 바로 끝 자리를 보여 줘요.
function heroPlay(L) {
  const el = document.getElementById('heroBoard'), mv = document.getElementById('heroMoves'); if (!el) return;
  const run = ++heroRun, g = new Chess(), sans = L.base.slice(0, 10).map(m => m.san), orient = L.side;
  const label = n => { let t = ''; for (let i = 0; i < n; i++) t += (i % 2 === 0 ? (i / 2 + 1) + '.' : '') + sans[i] + ' '; return t.trim(); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || heroRun > 1) { // 두 번째부터는 다시 두지 않아요
    sans.forEach(x => g.move(x)); const h = g.history({ verbose: true }); drawBoard(el, g, { orient, mini: true, last: h[h.length - 1] }); mv.textContent = label(sans.length); return;
  }
  drawBoard(el, g, { orient, mini: true }); mv.textContent = '';
  let i = 0;
  const tick = () => {
    if (run !== heroRun || !el.isConnected || i >= sans.length) return;
    const r = g.move(sans[i++]); drawBoard(el, g, { orient, mini: true, last: r });
    const pe = el.querySelector('[data-sq="' + r.to + '"] .pc'), size = el.clientWidth / 8;
    if (pe) { const A = sqXY(r.from, orient), B = sqXY(r.to, orient); pe.classList.add('moving'); pe.style.transition = 'none'; pe.style.transform = 'translate(' + (A.x - B.x) * size + 'px,' + (A.y - B.y) * size + 'px)'; pe.getBoundingClientRect(); pe.style.transition = 'transform .32s cubic-bezier(.25,.8,.3,1)'; pe.style.transform = 'translate(0,0)'; setTimeout(() => { pe.classList.remove('moving'); pe.classList.add('settle'); }, 320); }
    mv.textContent = label(i);
    setTimeout(tick, i === 1 ? 650 : 560);
  };
  setTimeout(tick, 500);
}

/* ---------- 봇 고르기: 자유 대국(레이팅만) / 성향 봇 / 오프닝 지정 ---------- */
function renderBots() {
  const est = myEst(), gs = botGames(), rec = {};
  gs.forEach(x => { if (x.a) return; const k = x.r; rec[k] = rec[k] || [0, 0, 0]; rec[k][x.res === 1 ? 0 : x.res === 0 ? 2 : 1]++; });
  const rs = BOT.RATINGS.concat([BOT.MAX]), near = est ? BOT.RATINGS.reduce((a, r) => Math.abs(r - est.r) < Math.abs(a - est.r) ? r : a, BOT.RATINGS[0]) : null;
  const mode = PREF.botMode, learned = LINES.filter(l => P.learned[l.id]);
  let h = '<button class="back" id="back" type="button">← 홈</button><div class="bots"><div class="fhead"><h1>봇과 두기</h1><p class="muted">' +
    (est ? '내 추정 레이팅 <b>' + est.r + '</b> · 도움 없이 끝낸 최근 ' + est.n + '판 기준' : '도움 없이 세 판 이상 끝내면 내 레이팅을 추정해 드려요.') + '</p></div>';
  { const ln = ldNow(), lr = ldSteps()[ln]; h += '<button type="button" class="ldbanner" id="toLadder2">' + botFace({ rating: lr, ladder: true }) + '<span><b>봇 사다리</b><small>' + (ldOf(lr).s[0] ? '모든 단계를 통과했어요' : (ln + 1) + '단계(' + BOT.label(lr) + ') 도전 중') + ' · 별 ' + ldStarCount() + ' / ' + ldSteps().length * 3 + '</small></span><span class="chev" aria-hidden="true">›</span></button>'; }
  h += '<div class="seg" role="tablist">' + [['auto', '실력 맞춤'], ['free', '자유 대국'], ['persona', '성향 봇'], ['line', '오프닝 지정']].map(m => '<button type="button" role="tab" data-bmode="' + m[0] + '" aria-selected="' + (mode === m[0]) + '">' + m[1] + '</button>').join('') + '</div>';
  if (mode === 'auto') {
    const ag = gs.filter(x => x.a), aw = ag.filter(x => x.res === 1).length, ad = ag.filter(x => x.res === .5).length, r = adR();
    h += '<div class="adcard">' + botFace({ auto: true }, 'big') + '<div><span class="muted">지금 맞춤 봇 레이팅</span><b class="adr">' + r + '</b><small>' + (ag.length ? ag.length + '판 · ' + aw + '승 ' + ad + '무 ' + (ag.length - aw - ad) + '패' : (P.ad ? '' : (myEst() ? '내 추정 레이팅에서 시작해요' : '800에서 시작해요'))) + '</small></div></div>' + adGraph() +
      '<p class="bdesc">판이 끝날 때마다 봇 레이팅이 바뀌어요. 이기면 올라가고 지면 내려가서, 늘 반쯤 이기는 상대와 둘 수 있어요. 처음 몇 판은 크게, 갈수록 조금씩 움직여요. 오프닝은 자유 대국처럼 판마다 달라져요.</p>' +
      (P.ad ? '<button class="btn text adreset" id="adReset" type="button">처음부터 다시 맞추기</button>' : '');
  }
  else if (mode === 'free') h += '<p class="bdesc">레이팅만 정하고 둬요. 오프닝은 판마다 달라지고, 낮은 레이팅일수록 일찍 책에서 벗어나 사람처럼 실수해요.</p>';
  else if (mode === 'persona') h += '<div class="pgrid">' + Object.keys(BOT.PERSONAS).map(k => { const Pp = BOT.PERSONAS[k]; return '<button type="button" class="pcard" data-bp="' + k + '" aria-pressed="' + (PREF.botP === k) + '">' + botFace({ persona: k }) + '<b>' + Pp.n + '</b><span>' + Pp.d + '</span></button>'; }).join('') + '</div>';
  else {
    const opt = l => '<option value="' + l.id + '"' + (PREF.botLine === l.id ? ' selected' : '') + '>' + esc(l.title) + ' (' + (l.side === 'w' ? '백' : '흑') + ')</option>';
    h += '<p class="bdesc">봇이 정한 오프닝 수순대로 두다가, 가끔 책에 없는 수로 벗어나요. 수순이 끝나면 그 레이팅의 실력으로 끝까지 둬요.</p><label class="lpick">오프닝 <select id="bLine">' +
      (learned.length ? '<option value="*"' + (PREF.botLine === '*' ? ' selected' : '') + '>배운 오프닝 중 무작위</option><optgroup label="배운 오프닝">' + learned.map(opt).join('') + '</optgroup><optgroup label="그 밖의 오프닝">' + LINES.filter(l => !P.learned[l.id]).map(opt).join('') + '</optgroup>'
        : LINES.map(opt).join('')) + '</select></label>' +
      '<div class="seg sm">' + [['mine', '내 쪽을 둬요'], ['opp', '상대 쪽을 둬요']].map(m => '<button type="button" data-bls="' + m[0] + '" aria-selected="' + (PREF.botLineSide === m[0]) + '">' + m[1] + '</button>').join('') + '</div>' +
      '<p class="note-sm">예: 시실리안 디펜스에서 「내 쪽」은 내가 흑으로 시실리안을, 「상대 쪽」은 내가 백으로 시실리안을 상대해요.</p>';
  }
  if (mode !== 'auto') h += '<h3 class="sheet-h">레이팅</h3><div class="rgrid">' + rs.map(r => { const c = rec[r]; return '<button type="button" data-br="' + r + '" aria-pressed="' + (PREF.botR === r) + '"><b>' + BOT.label(r) + '</b>' + (r === near ? '<i>추천</i>' : '') + (c ? '<small>' + c[0] + '승 ' + c[1] + '무 ' + c[2] + '패</small>' : '') + '</button>'; }).join('') + '</div>' +
    '<p class="note-sm">단계마다 봇끼리 수천 판을 둬서 간격을 맞췄어요. 200 차이면 높은 쪽이 네 판 중 세 판쯤 이겨요. 기준은 Stockfish 레이팅 제한 1320·1500이고, 체스닷컴·리체스 레이팅과는 대략 비슷한 정도로 보세요.' + (PREF.botR === BOT.MAX ? ' 최강은 제한을 두지 않은 엔진이에요.' : '') + '</p>';
  h += '<h3 class="sheet-h">시간 제한</h3><div class="seg sm tcs">' + TCS.map(m => '<button type="button" data-btc="' + m[0] + '" aria-selected="' + (PREF.botTC === m[0]) + '">' + m[1] + '</button>').join('') + '</div>';
  if (mode !== 'line') h += '<h3 class="sheet-h">내 색</h3><div class="seg sm">' + [['w', '백'], ['b', '흑'], ['r', '아무 색']].map(m => '<button type="button" data-bs="' + m[0] + '" aria-selected="' + (PREF.botSide === m[0]) + '">' + m[1] + '</button>').join('') + '</div>';
  h += '<button class="btn primary bstart" id="bGo" type="button">' + (mode === 'auto' ? '맞춤 봇과 두기 · ' + adR() : '대국 시작') + '</button>';
  if (gs.length) {
    h += '<h3 class="sheet-h">최근 대국</h3><ul class="glist">' + gs.slice(-8).reverse().map(x => {
      const b = { rating: x.r, persona: x.p || null, line: x.l || null, auto: !!x.a }, d = new Date(x.at);
      const inner = botFace(b, 'sm') + '<span><b>' + esc(botNameOf(b)) + ' · ' + botTag(b) + '</b><small>' + (d.getMonth() + 1) + '/' + d.getDate() + ' · ' + (x.side === 'w' ? '백' : '흑') + ' · ' + Math.ceil(x.n / 2) + '수' + (x.tc ? ' · ' + tcName(x.tc) : '') + (x.l ? ' · ' + esc((byId(x.l) || {}).title || '') : '') + (x.assist ? ' · 도움 사용' : '') + (x.acc != null ? ' · 정확도 ' + x.acc.toFixed(1) : '') + '</small></span><em class="' + (x.res === 1 ? 'w' : x.res === 0 ? 'l' : 'd') + '">' + (x.res === 1 ? '승' : x.res === 0 ? '패' : '무') + '</em>';
      return x.m && x.n >= 6 ? '<li><button type="button" class="gli" data-gk="' + x.at + '" aria-label="이 판 복기하기">' + inner + '<span class="chev" aria-hidden="true">›</span></button></li>' : '<li>' + inner + '</li>';
    }).join('') + '</ul><p class="note-sm">기보가 남은 판은 눌러서 엔진 복기를 볼 수 있어요.</p>';
  }
  $app.innerHTML = h + '</div>';
  const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
  const set = (k, v) => { PREF[k] = v; savePref(); renderBots(); };
  on('back', () => go('start'));
  $app.querySelectorAll('[data-bmode]').forEach(b => b.onclick = () => set('botMode', b.dataset.bmode));
  $app.querySelectorAll('[data-bp]').forEach(b => b.onclick = () => set('botP', b.dataset.bp));
  $app.querySelectorAll('[data-br]').forEach(b => b.onclick = () => set('botR', +b.dataset.br));
  $app.querySelectorAll('[data-bs]').forEach(b => b.onclick = () => set('botSide', b.dataset.bs));
  $app.querySelectorAll('[data-bls]').forEach(b => b.onclick = () => set('botLineSide', b.dataset.bls));
  $app.querySelectorAll('[data-btc]').forEach(b => b.onclick = () => set('botTC', b.dataset.btc));
  $app.querySelectorAll('[data-gk]').forEach(b => b.onclick = () => {
    const x = P.bg[b.dataset.gk]; if (!x || !x.m) return;
    const bt = { rating: x.r, persona: x.p || null, line: x.l || null, auto: !!x.a };
    grOpen({ sans: x.m.split(' '), side: x.side, opp: botNameOf(bt) + ' · ' + botTag(bt), oppShort: botNameOf(bt), src: 'bot', key: b.dataset.gk, back: () => go('bots'), backLabel: '봇 고르기' });
  });
  const sel = document.getElementById('bLine'); if (sel) sel.onchange = () => set('botLine', sel.value);
  on('toLadder2', () => go('ladder'));
  on('adReset', e => { // 두 번 눌러야 지워져요
    const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = '한 번 더 누르면 처음부터 다시 맞춰요'; return; }
    P.ad = null; save(); renderBots();
  });
  on('bGo', () => {
    if (mode === 'auto') return startBot(PREF.botSide, { rating: adR(), auto: true });
    const bot = { rating: PREF.botR };
    if (mode === 'persona') bot.persona = PREF.botP;
    if (mode === 'line') { const id = PREF.botLine === '*' && !learned.length ? LINES[0].id : PREF.botLine; if (id === '*') bot.pick = '*'; else bot.line = byId(id) ? id : LINES[0].id; bot.sideMode = PREF.botLineSide; }
    startBot(PREF.botSide, bot);
  });
}

/* ---------- play session ---------- */
function newSession(base) {
  return Object.assign({ game: new Chess(), ply: 0, sel: null, targets: null, hintStep: 0, firstTry: true, usedHint: false,
    waiting: false, busy: false, pause: false, fb: null, coach: null, last: null, arrow: null, bad: null, quiz: null, finished: false,
    stats: { asked: 0, clean: 0 }, toast: '', marks: {} }, base);
}
function startLine(id, mode) {
  const L = byId(id);
  S = newSession({ line: L, mode });
  view = 'play';
  if (mode === 'practice') {
    const ups = userPlies(L);
    const firstWeak = ups.find(p => lvOf(L.id, p) < 2);
    S.autoUntil = firstWeak === undefined ? 0 : firstWeak; // all mastered → ask everything
    const skipped = ups.filter(p => p < S.autoUntil).length;
    if (skipped) S.toast = '익힌 수 ' + skipped + '개는 자동으로 뒀어요. 약한 수부터 물어볼게요.';
  }
  render(); window.scrollTo(0, 0);
  step();
}
/* ---------- 갈림길 연습: 배운 오프닝들을 한 나무로 묶어, 상대가 고르는 길에 맞춰 둬요 ---------- */
function forkPool(side, first) { return LINES.filter(l => P.learned[l.id] && l.side === side && (!first || firstKey(l) === first)); }
function forkOptions() { // 지금 자리에서 후보 오프닝들이 두는 수 → 그 수를 두는 오프닝들
  const o = {};
  for (const l of S.cands) { const m = l.moves[S.ply]; if (m) (o[strip(m.san)] = o[strip(m.san)] || []).push(l); }
  return o;
}
function forkNarrow(san) { const o = forkOptions()[strip(san)]; if (!o) return false; S.cands = o; S.line = o[0]; return true; }
function forkSync() { // 기보에 맞는 후보를 다시 계산해요(한 수 뒤로 갈 때)
  const h = S.game.history().map(strip);
  S.cands = S.pool.filter(l => h.every((x, i) => l.moves[i] && strip(l.moves[i].san) === x));
  if (!S.cands.length) S.cands = S.pool.slice();
  S.line = S.cands[0];
}
function startFork(side, first) {
  const pool = forkPool(side, first);
  if (pool.length < 2) return;
  S = newSession({ mode: 'fork', pool, cands: pool.slice(), line: pool[0], forkSide: side, forkFirst: first || null, forked: 0 });
  view = 'play'; render(); window.scrollTo(0, 0); step();
}
function playTitle() {
  if (S.mode === 'review') return S.kind ? KIND[S.kind] : '복습';
  if (S.mode === 'fork' && S.cands.length > 1 && !S.finished) return '갈림길 연습';
  return esc(S.line.title);
}
/* ---------- 골라서 연습: 약점 집중 · 포지션 퀴즈 · 수순 이탈 대응 (복습과 같은 문제 화면을 써요) ---------- */
const KIND = { weak: '약점 집중 복습', posq: '포지션 퀴즈', dev: '수순 이탈 대응', mx: '내 실수 다시 풀기' };
const DICON = {
  weak: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>',
  posq: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M12 4v16M4 12h16"/><rect x="12" y="4" width="8" height="8" fill="currentColor" stroke="none" opacity=".28"/><rect x="4" y="12" width="8" height="8" fill="currentColor" stroke="none" opacity=".28"/></svg>',
  dev: '<svg viewBox="0 0 24 24"><path d="M4 12h7M11 12c4 0 4-6 9-6M11 12c4 0 4 6 9 6"/><path d="M17 3.5l3 2.5-3 2.5M17 15.5l3 2.5-3 2.5"/></svg>',
  mx: '<svg viewBox="0 0 24 24"><path d="M5 20V4.5"/><path d="M5 5h10.5l-2 3.8 2 3.7H5"/><path d="M15 17.5l2 2 3.5-4"/></svg>',
  nameq: '<svg viewBox="0 0 24 24"><path d="M4 12.5V5a1 1 0 0 1 1-1h7.5L20 11.5 12.5 19z"/><circle cx="8.5" cy="8.5" r="1.4"/></svg>',
  fork: '<svg viewBox="0 0 24 24"><path d="M12 21v-7M12 14c0-5-6-4-6-10M12 14c0-5 6-4 6-10"/><path d="M3.5 6.5L6 4l2.5 2.5M15.5 6.5L18 4l2.5 2.5"/></svg>'
};
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function weakList() {
  const list = [];
  for (const id in P.miss) { const L = byId(id); if (!L || !P.learned[id]) continue; for (const p in P.miss[id]) if (L.moves[p] && P.miss[id][p] > 0 && ((+p % 2 === 0 ? 'w' : 'b') === L.side)) list.push({ id, ply: +p, n: P.miss[id][p] }); }
  return list.sort((a, b) => b.n - a.n);
}
function decMiss(id, ply) { if (P.miss[id] && P.miss[id][ply]) { P.miss[id][ply]--; if (P.miss[id][ply] <= 0) delete P.miss[id][ply]; save(); } }
function posqPool() { const out = []; for (const L of LINES) if (P.learned[L.id]) for (const p of userPlies(L)) if (p >= 2) out.push({ id: L.id, ply: p }); return out; }
function devPool(id) { const out = []; for (const L of LINES) { if (id ? L.id !== id : !P.learned[L.id]) continue; L.dev.forEach((D, k) => out.push({ id: L.id, k, n: (P.dv && P.dv[L.id] && P.dv[L.id][k]) || 0 })); } return out; }
function startDrill(kind, arg) {
  let q;
  if (kind === 'weak') q = weakList().slice(0, 10).map(x => ({ id: x.id, ply: x.ply, type: 'move' }));
  else if (kind === 'posq') q = shuffle(posqPool()).slice(0, 6).map(x => ({ id: x.id, ply: x.ply, type: 'move' }));
  else if (kind === 'mx') q = mxPool().slice(0, 8).map(id => ({ id, type: 'mx' }));
  else if (kind === 'dev') { const pool = shuffle(devPool(arg)); pool.sort((a, b) => a.n - b.n); q = pool.slice(0, arg ? 20 : 8).map(x => ({ id: x.id, k: x.k, type: 'dev' })); }
  if (!q || !q.length) return;
  shuffle(q);
  S = newSession({ mode: 'review', kind, karg: arg || null, queue: q, qi: 0, rstats: { right: 0, total: q.length } });
  view = 'play'; loadReviewItem();
}
// 지금 물어보는 수: 수순 이탈 중이면 그 대응 수, 아니면 오프닝의 다음 수
function cur() { if (S.dev) { const D = S.dev; return { san: D.reply, note: D.rnote, wrong: D.wrong, tags: ['이탈 대응'] }; } return S.line.moves[S.ply]; }
function onDevCorrect(r, viaOk) {
  const L = S.line, D = S.dev, clean = S.firstTry && !S.usedHint;
  S.last = r; movedInfo(r); S.arrow = null; S.waiting = false; S.bad = null; S.hintStep = 0; mvSnd(r); bump();
  P.dv = P.dv || {}; P.dv[L.id] = P.dv[L.id] || {}; P.dv[L.id][S.devK] = clean ? (P.dv[L.id][S.devK] || 0) + 1 : 0; save();
  S.fb = { kind: 'ok', head: (viaOk ? '이것도 좋아요 · ' : clean ? '정답 · ' : '맞아요 · ') + r.san, msg: (viaOk ? '대표 수는 ' + D.reply + '예요. ' : '') + D.rnote, tags: ['이탈 대응'], infl: inflHtml(influence(S.game, S.focus), S.game) };
  if (S.mode === 'review') { if (clean) S.rstats.right++; S.fb.next = true; }
  else { S.fb.route = '실전이라면 여기서부터 내 판단으로 둬요. 연습은 원래 수순으로 돌아가 이어 가요.'; S.stats.asked++; if (clean) S.stats.clean++; }
  render();
}
function devBack() { // 연습 중 끼어든 이탈 문제를 물리고 원래 수순으로
  while (S.game.history().length > S.ply) S.game.undo();
  S.dev = null; S.devDone = true; S.fb = null; S.bad = null; S.coach = null; S.waiting = false;
  const h = S.game.history({ verbose: true }); S.last = h.length ? h[h.length - 1] : null; S.focus = S.last ? S.last.to : null;
  S.toast = '원래 수순으로 돌아왔어요. 이번에는 상대가 책대로 둬요.';
  step();
}
function startReview(early) {
  const q = early ? buildQueue(true) : (homeQueue && homeQueue.length ? homeQueue : buildQueue());
  if (!q.length) return;
  S = newSession({ mode: 'review', queue: q, qi: 0, rstats: { right: 0, total: q.length } });
  view = 'play';
  loadReviewItem();
}
function loadReviewItem() {
  const it = S.queue[S.qi];
  if (it.type === 'mx') return mxLoad(it);
  const L = byId(it.id);
  Object.assign(S, newSession({ mode: 'review', kind: S.kind, karg: S.karg, queue: S.queue, qi: S.qi, rstats: S.rstats, line: L, item: it }));
  if (it.type === 'dev') {
    const D = L.dev[it.k];
    for (let i = 0; i < D.at; i++) S.game.move(L.moves[i].san);
    S.ply = D.at; S.last = S.game.move(D.san); movedInfo(S.last); S.dev = D; S.devK = it.k;
    S.coach = { who: L.title + ' · 책에 없는 수 ' + numLabel(D.at, D.san), ask: '상대가 수순을 벗어났어요. 어떻게 둘까요?', say: D.note, infl: inflHtml(influence(S.game, S.focus), S.game) };
    S.waiting = true; render(); window.scrollTo(0, 0); return;
  }
  for (let i = 0; i < it.ply; i++) S.last = S.game.move(L.moves[i].san);
  S.ply = it.ply;
  S.focus = S.last ? S.last.to : null;
  if (it.type === 'why') {
    const m = L.moves[it.ply];
    S.last = S.game.move(m.san); movedInfo(S.last);
    S.quiz = makeQuiz(m.why, true);
    S.coach = { who: L.title + ' · ' + moveLabel(L, it.ply), ask: m.why.q };
  } else {
    const prev = it.ply > 0 ? L.moves[it.ply - 1] : null;
    S.coach = { who: L.title + ' · ' + (Math.floor(it.ply / 2) + 1) + '수째, ' + (L.side === 'w' ? '백' : '흑') + ' 차례', ask: '이 자리, 다음 수는?', say: prev ? '직전 수 ' + moveLabel(L, it.ply - 1) + ': ' + prev.note : '', infl: prev ? inflHtml(influence(S.game, S.focus), S.game) : '' };
    S.waiting = true;
  }
  render(); window.scrollTo(0, 0);
}
function makeQuiz(why, review) {
  const order = why.opts.map((t, i) => i).sort(() => Math.random() - .5);
  return { q: why.q, order, opts: why.opts, a: why.a, picked: null, review };
}
const isUserTurn = () => S.game.turn() === S.line.side;

async function step() {
  const me = S;
  while (S.ply < S.line.moves.length && S.mode !== 'review') {
    if (S.mode === 'fork' && !isUserTurn()) { // 상대가 갈 길을 고른다
      const o = forkOptions(), keys = Object.keys(o), k = keys[Math.floor(Math.random() * keys.length)];
      S.forked = keys.length > 1 ? keys.length : 0; S.cands = o[k]; S.line = o[k][0];
    }
    const L = S.line, m = L.moves[S.ply];
    if (m.mid && S.ply === L.base.length && !S.midSaid) { S.midSaid = true; S.toast = '여기까지가 오프닝 수순이에요. 이제 중반 계획을 이어서 둬요.'; }
    if (!isUserTurn()) {
      // 연습 중 가끔 상대가 책에 없는 수를 둬요(설정 '수순 이탈 대응')
      const dv = S.mode === 'practice' && PREF.dev && P.learned[L.id] && !S.devDone && S.ply >= (S.autoUntil || 0) ? L.dev.map((D, k) => ({ D, k })).filter(x => x.D.at === S.ply) : [];
      const inj = dv.length && Math.random() < .45 ? dv[Math.floor(Math.random() * dv.length)] : null;
      S.waiting = false; S.busy = true; render();
      await delay(S.ply < (S.autoUntil || 0) ? 220 : 520);
      if (S !== me) return;
      if (inj) {
        S.last = S.game.move(inj.D.san); movedInfo(S.last); S.fb = null; mvSnd(S.last); S.busy = false;
        S.dev = inj.D; S.devK = inj.k; S.hintStep = 0; S.firstTry = true; S.usedHint = false; S.sel = null; S.targets = null; S.bad = null; S.arrow = null;
        S.coach = { who: '책에 없는 수 · ' + numLabel(S.ply, inj.D.san), ask: '상대가 수순을 벗어났어요. 어떻게 둘까요?', say: inj.D.note, infl: inflHtml(influence(S.game, S.focus), S.game) };
        S.waiting = true; render(); return;
      }
      S.last = S.game.move(m.san); movedInfo(S.last); S.fb = null; mvSnd(S.last);
      S.coach = { who: (m.mid ? '중반 · 상대 수 · ' : '상대 수 · ') + moveLabel(L, S.ply) + (S.mode === 'fork' && S.forked ? ' · ' + S.forked + '갈래 중 하나' : ''), say: m.note, infl: inflHtml(influence(S.game, S.focus), S.game) };
      S.ply++; S.busy = false;
      // 배우기: 상대가 왜 그렇게 뒀는지 읽을 시간을 줘요. '상대 수 자동 진행'을 켜면 바로 넘어가요.
      if (S.mode === 'learn' && !PREF.auto && m.note) { S.coach.wait = true; S.pause = true; render(); return; }
      continue;
    }
    if (S.mode === 'practice' && S.ply < (S.autoUntil || 0)) {
      S.busy = true; render();
      await delay(220);
      if (S !== me) return;
      S.last = S.game.move(m.san); movedInfo(S.last); S.ply++; S.busy = false;
      continue;
    }
    // wait for the user
    S.fb = null;
    S.hintStep = 0; S.firstTry = true; S.usedHint = false; S.sel = null; S.targets = null; S.bad = null;
    S.arrow = S.mode === 'learn' ? sanToFromTo(m.san) : null;
    const prevNote = S.coach && S.coach.say, prevInfl = (S.coach && S.coach.infl) || '';
    S.coach = S.mode === 'learn'
      ? { who: (m.mid ? '중반 계획 · ' : '배우기 · ') + moveLabel(L, S.ply), ask: '화살표대로 ' + eul(m.san) + ' 둬요', say: m.note, tags: m.tags, infl: prevInfl }
      : { who: prevNote ? S.coach.who : '시작', infl: prevNote ? S.coach.infl : '', say: prevNote || (L.side === 'w' ? '백이 먼저 둬요.' : ''), ask: (S.ply === 0 ? '첫 수는?' : '다음 수는?') + (S.mode === 'fork' && Object.keys(forkOptions()).length > 1 ? ' 배운 수가 ' + Object.keys(forkOptions()).length + '가지 있어요' : '') };
    S.waiting = true;
    render();
    return;
  }
  if (S.mode !== 'review' && S.ply >= S.line.moves.length) finishLine();
}
function contOpp() { if (!S || !S.pause) return; S.pause = false; step(); }
function movedInfo(r) {
  const anim = [{ from: r.from, to: r.to }]; let focus = r.to;
  if (/[kq]/.test(r.flags)) {
    const rank = r.color === 'w' ? '1' : '8', rf = r.flags.includes('k') ? ['h', 'f'] : ['a', 'd'];
    anim.push({ from: rf[0] + rank, to: rf[1] + rank }); focus = rf[1] + rank;
  }
  S.anim = anim; S.focus = focus; S.viewPly = null;
  // 효과: 잡힌 기물이 사라지는 자리(앙파상이면 옆 칸), 승진 칸
  S.fx = { cap: r.captured ? { sq: r.flags.includes('e') ? r.to[0] + r.from[1] : r.to, color: r.color === 'w' ? 'b' : 'w', type: r.captured } : null, promo: r.promotion ? r.to : null };
}
function sanToFromTo(san) {
  const mv = S.game.moves({ verbose: true }).find(x => strip(x.san) === strip(san));
  return mv ? { from: mv.from, to: mv.to } : null;
}
function finishLine() {
  const L = S.line;
  if (L.plan && !S.planDone && S.mode !== 'review') { // 끝나기 전에 '오프닝 이후' 계획을 하나 물어요
    S.planDone = true; S.waiting = false; S.fb = null; S.coach = null; S.arrow = null;
    S.quiz = makeQuiz(L.plan, false); S.quiz.plan = true; render(); return;
  }
  S.finished = true; S.waiting = false;
  if (S.mode === 'learn') {
    P.learned[L.id] = true;
    for (const p of userPlies(L)) if (lvOf(L.id, p) < 1) setLv(L.id, p, 1);
  }
  P.done[L.id] = (P.done[L.id] || 0) + 1; initSched(); save(); homeQueue = null; setTimeout(() => snd('done'), 250);
  render();
}

function onSquare(sq) {
  if (canPre()) return preTap(sq);
  if (!S || !S.waiting || S.busy || S.fb || S.quiz) return;
  const p = S.game.get(sq);
  if (S.sel && S.targets && S.targets.includes(sq)) { attempt(S.sel, sq); return; }
  if (p && p.color === S.game.turn()) {
    S.sel = sq; S.targets = S.game.moves({ square: sq, verbose: true }).map(m => m.to);
  } else { S.sel = null; S.targets = null; }
  renderBoardOnly();
}
function attempt(from, to) {
  if (S.mode === 'spar') return sparMove(from, to);
  const L = S.line, m = cur();
  const r = S.game.move({ from, to, promotion: 'q' });
  S.sel = null; S.targets = null;
  if (!r) { renderBoardOnly(); return; }
  if (S.mx) return mxAttempt(r);
  const san = strip(r.san), key = strip(m.san);
  if (S.dev) { if (san === key || (S.dev.ok || []).some(k => strip(k) === san)) return onDevCorrect(r, san !== key); }
  else {
    if (S.mode === 'fork' && forkOptions()[san]) { forkNarrow(san); return onCorrect(r); } // 배운 다른 오프닝의 수도 정답
    if (san === key) return onCorrect(r);
  }
  // not the line move: show it, explain, then take back
  S.last = { from: r.from, to: r.to }; S.anim = [{ from: r.from, to: r.to }]; S.focus = null;
  const altMsg = m.alt && Object.keys(m.alt).find(k => strip(k) === san);
  const wrongMsg = m.wrong && Object.keys(m.wrong).find(k => strip(k) === san);
  if (altMsg) {
    S.fb = { kind: 'alt', head: '좋은 수예요 · ' + r.san, msg: m.alt[altMsg] }; mvSnd(r);
  } else {
    S.fb = { kind: 'bad', head: (S.dev ? '더 좋은 대응이 있어요 · ' : '이 라인의 수가 아니에요 · ') + r.san, msg: wrongMsg ? m.wrong[wrongMsg] : S.dev ? '둘 수는 있지만, 상대의 실수를 가장 잘 이용하는 수는 아니에요.' : (m.wrongDefault || '실전에서는 둘 수 있는 수지만, 이 오프닝의 계획과는 달라요.') };
    S.bad = [r.to]; mvSnd(r);
    if (S.mode !== 'learn') {
      S.game.undo(); // compute hint on the position before the wrong move
      const hs = Math.min(3, S.hintStep + 1);
      S.fb.hintStep = hs; S.fb.hintText = hintText(hs);
      S.game.move({ from: r.from, to: r.to, promotion: 'q' });
    } else S.fb.msg += ' 화살표를 따라 둬 보세요.';
    if (S.firstTry && S.mode !== 'learn' && !S.dev) { addMiss(L.id, S.ply); if (lvOf(L.id, S.ply) > 1) setLv(L.id, S.ply, 1); sched(L.id, S.ply, false); }
    S.firstTry = false;
  }
  engCompare(r, m.san);
  render();
}
function retry() {
  if (S.fb && S.fb.hintStep) { S.hintStep = S.fb.hintStep; S.usedHint = true; }
  S.game.undo(); S.fb = null; S.bad = null;
  const h = S.game.history({ verbose: true }); S.last = h.length ? h[h.length - 1] : null;
  S.focus = S.last ? S.last.to : null;
  render();
}
function onCorrect(r) {
  const L = S.line, m = L.moves[S.ply], ply = S.ply;
  S.last = r; movedInfo(r); S.arrow = null; S.waiting = false; S.bad = null; S.hintStep = 0; mvSnd(r);
  const before = lvOf(L.id, ply);
  if (S.mode !== 'learn') {
    S.stats.asked++;
    if (S.firstTry && !S.usedHint) { S.stats.clean++; setLv(L.id, ply, before + 1); S.marks[ply] = (m.tags || []).includes('함정') ? '!!' : '!'; }
  }
  S.fb = { kind: 'ok', head: S.firstTry && !S.usedHint ? '정답 · ' + r.san : '맞아요 · ' + r.san, msg: m.note, tags: m.tags, infl: inflHtml(influence(S.game, S.focus), S.game) };
  if (S.mode !== 'learn') {
    const cleanTry = S.firstTry && !S.usedHint, days = sched(L.id, ply, cleanTry);
    if (P.learned[L.id]) S.fb.sched = cleanTry ? '다음 복습 · ' + dayLabel(days) : '다음 복습 · 오늘 한 번 더';
  }
  if (S.mode === 'fork') S.fb.route = S.cands.length === 1 ? '이 길은 ' + L.title : '아직 ' + S.cands.length + '가지 오프닝이 가능해요: ' + S.cands.slice(0, 3).map(l => l.title).join(', ') + (S.cands.length > 3 ? ' 외' : '');
  bump();
  if (S.mode === 'review') {
    if (S.firstTry && !S.usedHint) { S.rstats.right++; if (S.kind === 'weak') decMiss(L.id, ply); }
    S.fb.next = true; render(); return;
  }
  if (S.mode === 'practice' && m.why && before >= 1 && Math.random() < .4) {
    S.quiz = makeQuiz(m.why, false);
  }
  S.ply++;
  render();
  if (!S.quiz) { S.autoAdvance = setTimeout(() => { if (S && S.fb && S.fb.kind === 'ok' && !S.quiz && !S.busy) { S.fb.auto = true; step(); } }, S.mode === 'learn' ? 2800 : 2300); }
}
function pickQuiz(i) {
  const Q = S.quiz; if (Q.picked !== null) return;
  Q.picked = i;
  const right = i === Q.a; snd(right ? 'ok' : 'bad'); bump();
  if (Q.review) {
    const it = S.item;
    if (right) S.rstats.right++; else { addMiss(it.id, it.ply); setLv(it.id, it.ply, lvOf(it.id, it.ply) - 1); }
    Q.sched = '다음 복습 · ' + (right ? dayLabel(sched(it.id, it.ply, true)) : (sched(it.id, it.ply, false), '오늘 한 번 더'));
  }
  render();
}
function hint() {
  if (!S.waiting || S.fb || S.quiz) return;
  const m = cur(), ft = sanToFromTo(m.san);
  if (!ft) return;
  S.hintStep = Math.min(3, S.hintStep + 1); S.usedHint = true;
  render();
}
function backOne() {
  if (S.busy || S.mode === 'review') return;
  clearTimeout(S.autoAdvance);
  if (S.dev) return devBack();
  S.fb = null; S.quiz = null; S.finished = false; S.autoUntil = 0;
  // go back to the previous user move
  let n = 0;
  do { if (!S.game.undo()) break; S.ply--; n++; } while (S.ply > 0 && !isUserTurn());
  if (!isUserTurn() && S.ply === 0) {} // at start with opponent to move
  const h = S.game.history({ verbose: true }); S.last = h.length ? h[h.length - 1] : null;
  S.focus = S.last ? S.last.to : null;
  S.coach = null;
  if (S.mode === 'fork') forkSync();
  step();
  render();
}
function restart() { clearTimeout(S.autoAdvance); if (S.mode === 'fork') return startFork(S.forkSide, S.forkFirst); startLine(S.line.id, S.mode === 'learn' ? 'learn' : 'practice'); }

function hintText(step) {
  const m = cur(), ft = sanToFromTo(m.san);
  if (step === 1) {
    if (m.hint) return m.hint;
    const pc = ft && S.game.get(ft.from);
    return pc ? ft.from + ' ' + PNAME[pc.type] + (pc.type === 'n' ? '를' : '을') + ' 움직여 보세요.' : '표시된 기물을 움직여 보세요.';
  }
  if (step === 2) return '도착 칸은 표시된 곳 근처예요.';
  return '정답은 ' + m.san + '예요. 화살표대로 둬 보세요.';
}
function hintParts() {
  if (!S.hintStep || !S.waiting) return {};
  const m = cur(), ft = sanToFromTo(m.san);
  if (!ft) return {};
  const o = {};
  if (S.hintStep >= 1) o.hint = [ft.from];
  if (S.hintStep >= 2) {
    const f = FILES.indexOf(ft.to[0]), r = +ft.to[1];
    o.near = [];
    for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) { const ff = f + df, rr = r + dr; if (ff >= 0 && ff < 8 && rr >= 1 && rr <= 8) o.near.push(FILES[ff] + rr); }
  }
  if (S.hintStep >= 3) o.arrow = ft;
  return o;
}
let DROP = false; // 끌어다 놓은 수는 제자리에서 날아오는 움직임을 생략해요
function kingOf(g, c) { for (const f of FILES) for (let r = 1; r <= 8; r++) { const p = g.get(f + r); if (p && p.type === 'k' && p.color === c) return f + r; } return null; }
function renderBoardOnly() {
  const el = document.getElementById('board'); if (!el) return;
  const gr = !!(S.gr && S.gr.on), n = S.game.history().length; // gr: 엔진 복기 화면(늘 지난 자리를 보는 셈이에요)
  const viewing = gr || (S.viewPly != null && S.viewPly < n); if (!viewing) S.viewPly = null;
  const vk = gr ? (S.viewPly == null ? n : S.viewPly) : S.viewPly;
  const T = gr && S.gr.tr, A = gr && !T && S.gr.alt; // 복기의 「다시 둬 보기」: 그 판을 그려요. A: 최선 수순 보기
  const G = T ? T.g : A ? grAltGame() : viewing ? viewGame(vk) : S.game, vh = viewing ? G.history({ verbose: true }) : null;
  const hp = viewing ? {} : hintParts(), orient = gr && S.gr.flip ? (S.line.side === 'w' ? 'b' : 'w') : S.line.side, anim = S.anim, fx = S.fx, end = viewing ? null : S.fxEnd, dropped = DROP; S.anim = null; S.fx = null; if (!viewing) S.fxEnd = null;
  let grm = {};
  if (T) grm = { last: T.last, sel: T.sel, targets: T.targets, hint: T.hint, badge: T.badge, arrow: T.arrow };
  else if (A) { // 최선 수순: 첫 수에 ★, 다음에 올 수는 화살표
    const pv = S.gr.ev[A.i].pv, nx = pv[A.n], h = vh[A.i];
    grm = { badge: A.n === 1 && h ? { sq: h.to, kind: 'g-best' } : null, arrow: nx ? { from: nx.slice(0, 2), to: nx.slice(2, 4) } : null };
  }
  else if (gr && vk > 0 && !S.gr.sum && S.gr.cls && S.gr.cls[vk - 1]) { // 요약에서는 마지막 판만 깨끗하게 // 복기: 둔 수에 등급 표시, 최선이 아니었으면 엔진 추천 수 화살표
    const c = S.gr.cls[vk - 1], e = S.gr.ev[vk - 1], m = vh[vk - 1];
    grm = { badge: { sq: m.to, kind: 'g-' + c } };
    if (!/best|book|forced|brill|great/.test(c) && e && e.best) grm.arrow = { from: e.best.slice(0, 2), to: e.best.slice(2, 4) };
  }
  const showInfl = !viewing && PREF.infl && S.focus && !S.sel && !(S.fb && S.fb.kind === 'bad');
  const chk = G.in_check() ? kingOf(G, G.turn()) : null, mated = chk && G.in_checkmate() ? chk : null;
  drawBoard(el, G, viewing ? Object.assign({ orient, last: vh[vh.length - 1] || null, check: chk, mated, fresh: !!anim, land: anim && !dropped ? [anim[0].to] : null }, grm) : { orient, last: S.last, sel: S.sel, targets: S.targets, hint: hp.hint, near: hp.near, bad: S.bad, arrow: hp.arrow || S.arrow,
    pre: S.pre ? [S.pre.from, S.pre.to] : null, preSel: S.preSel, preTargets: S.preTargets,
    infl: showInfl ? influence(S.game, S.focus) : null, fresh: !!anim, land: anim && !dropped ? [anim[0].to] : null, check: chk, mated,
    badge: S.fb && S.last && S.last.to && !S.quiz && (S.fb.kind === 'ok' || ((S.fb.kind === 'bad' || S.fb.kind === 'alt') && !S.fb.next)) ? { sq: S.last.to, kind: S.fb.kind } : null });
  el.classList.toggle('viewing', viewing && !gr);
  const size = el.clientWidth / 8, at = sq => { const p = sqXY(sq, orient); return { x: p.x * size, y: p.y * size }; };
  let land = 0;
  if (anim) {
    anim.forEach((a, i) => {
      const pe = el.querySelector('[data-sq="' + a.to + '"] .pc'); if (!pe) return;
      if (i === 0 && dropped) { pe.classList.add('settle'); return; }
      const A = sqXY(a.from, orient), B = sqXY(a.to, orient), dist = Math.hypot(A.x - B.x, A.y - B.y), dur = Math.min(340, 150 + 62 * Math.sqrt(dist));
      land = Math.max(land, dur);
      pe.classList.add('moving');
      pe.style.transition = 'none';
      pe.style.transform = 'translate(' + (A.x - B.x) * size + 'px,' + (A.y - B.y) * size + 'px)';
      pe.getBoundingClientRect();
      pe.style.transition = 'transform ' + dur + 'ms cubic-bezier(.25,.8,.3,1)';
      pe.style.transform = 'translate(0,0)';
      setTimeout(() => { pe.classList.remove('moving'); pe.classList.add('settle'); }, dur);
    });
  }
  const layer = (sq, html, cls) => { const d = document.createElement('div'), p = at(sq); d.className = 'fx ' + (cls || ''); d.style.cssText = 'left:' + p.x + 'px;top:' + p.y + 'px;width:' + size + 'px;height:' + size + 'px'; d.innerHTML = html; el.appendChild(d); setTimeout(() => d.remove(), 1600); return d; };
  const shards = (n, color, spread, delay) => { let h = ''; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + Math.random() * .6, r = spread * (.6 + Math.random() * .6); h += '<i style="--x:' + Math.round(Math.cos(a) * r) + '%;--y:' + Math.round(Math.sin(a) * r) + '%;--r:' + Math.round(Math.random() * 360) + 'deg;--d:' + delay + 'ms;--c:' + color + '"></i>'; } return h; };
  if (fx && fx.cap) { // 잡힌 기물: 움직이는 기물이 닿을 때 튕겨 나가며 사라지고, 조각이 흩어져요
    const d = (land || 120) * .8, dir = Math.random() < .5 ? -1 : 1;
    layer(fx.cap.sq, '<div class="capg" style="--d:' + d + 'ms;--cx:' + dir * 22 + '%;--cr:' + dir * 28 + 'deg">' + pieceSvg(fx.cap.color, fx.cap.type) + '</div>' + shards(7, fx.cap.color === 'w' ? '#f4efe4' : '#3b3f46', 85, d), 'cap');
  }
  if (fx && fx.promo) layer(fx.promo, shards(10, '#f2c94c', 95, land) + '<b class="ring" style="--d:' + land + 'ms"></b>', 'promo');
  if (end === 'win') setTimeout(() => confetti(el), (land || 0) + 250);
  if (end === 'lose' && el.parentNode) { el.classList.add('dim'); setTimeout(() => el.classList.remove('dim'), 1400); }
}
// 이겼을 때 판 위로 색종이
function confetti(el) {
  if (!el.isConnected || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'), C = ['#f2c94c', '#eb5757', '#2f80ed', '#27ae60', '#bb6bd9', '#f2994a'];
  box.className = 'confetti';
  let h = ''; for (let i = 0; i < 42; i++) h += '<i style="left:' + (Math.random() * 100) + '%;--d:' + Math.round(Math.random() * 400) + 'ms;--x:' + Math.round((Math.random() - .5) * 140) + 'px;--r:' + Math.round(Math.random() * 720 - 360) + 'deg;--t:' + (1.4 + Math.random() * 1.1).toFixed(2) + 's;background:' + C[i % C.length] + '"></i>';
  box.innerHTML = h; el.appendChild(box); setTimeout(() => box.remove(), 3200);
}
/* tap or drag to move */
function bindBoard() {
  const wrap = document.getElementById('board'); if (!wrap) return;
  let drag = null;
  const sqAt = (x, y) => { const el = document.elementFromPoint(x, y); const s = el && el.closest('#board [data-sq]'); return s ? s.dataset.sq : null; };
  const endDrag = () => { if (!drag) return; drag.ghost.remove(); const src = wrap.querySelector('[data-sq="' + drag.from + '"] .pc'); if (src) src.classList.remove('lifted'); drag = null; };
  const place = e => { const g = drag.size * 1.25, lift = e.pointerType === 'touch' ? drag.size * .55 : 0; drag.ghost.style.transform = 'translate(' + (e.clientX - g / 2) + 'px,' + (e.clientY - g / 2 - lift) + 'px)'; };
  wrap.onpointerdown = e => {
    const sq = sqAt(e.clientX, e.clientY); if (!sq) return;
    endDrag();
    const T = S && S.gr && S.gr.on ? S.gr.tr : null; // 복기의 「다시 둬 보기」 중이면 그 판에 둬요
    if (S && S.gr && S.gr.on && !(T && T.state === 'you')) return; // 복기 화면에서는 판을 눌러도 아무 일 없어요
    let from = null, pre = false;
    if (T) {
      const p = T.g.get(sq); if (p && p.color === T.side && p.color === T.g.turn() && !(T.sel && T.targets && T.targets.includes(sq))) from = sq;
      grTryTap(sq);
      if (!from || T.sel !== from) return;
    } else {
      if (S && S.viewPly != null) { viewStep(S.game.history().length); return; } // 지난 수를 보던 중이면 지금 자리로
      if (S && S.pause) { contOpp(); return; }
      pre = canPre();
      if (pre) { const p = S.game.get(sq); if (p && p.color === S.line.side && !(S.preSel && S.preTargets && S.preTargets.includes(sq))) from = sq; } // 미리 두기도 끌어서 정할 수 있어요
      else if (S && S.waiting && !S.fb && !S.quiz && !(S.sel && S.targets && S.targets.includes(sq))) {
        const p = S.game.get(sq); if (p && p.color === S.game.turn()) from = sq;
      }
      onSquare(sq);
      if (!from || (pre ? S.preSel : S.sel) !== from) return;
    }
    const src = wrap.querySelector('[data-sq="' + from + '"] .pc'); if (!src) return;
    const size = wrap.clientWidth / 8, ghost = src.cloneNode(true);
    ghost.classList.add('dragging'); ghost.style.width = ghost.style.height = size * 1.25 + 'px'; ghost.style.display = 'none';
    document.body.appendChild(ghost);
    drag = { from, ghost, size, x0: e.clientX, y0: e.clientY, moved: false, pre, tr: !!T };
    try { wrap.setPointerCapture(e.pointerId); } catch (err) {}
  };
  wrap.onpointermove = e => {
    if (!drag) return;
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
      drag.moved = true; drag.ghost.style.display = 'block';
      const src = wrap.querySelector('[data-sq="' + drag.from + '"] .pc'); if (src) src.classList.add('lifted');
    }
    place(e);
  };
  wrap.onpointerup = e => {
    if (!drag) return;
    const from = drag.from, moved = drag.moved, wasPre = drag.pre, wasTr = drag.tr; endDrag();
    if (!moved) return;
    const sq = sqAt(e.clientX, e.clientY);
    if (wasTr) { const T = S.gr && S.gr.tr; if (T && sq && sq !== from && T.sel === from && T.targets && T.targets.includes(sq)) { DROP = true; grTryMove(from, sq); DROP = false; } return; }
    if (wasPre && sq && sq !== from) { // 끌어서 정한 미리 두기. 끄는 사이 봇이 이미 뒀으면 보통 수로 둬요
      if (canPre()) { if (S.preSel === from && S.preTargets && S.preTargets.includes(sq)) { S.pre = { from, to: sq }; S.preSel = null; S.preTargets = null; renderBoardOnly(); } }
      else if (S.waiting && S.game.moves({ verbose: true }).some(m => m.from === from && m.to === sq)) { preClear(); DROP = true; attempt(from, sq); DROP = false; }
      return;
    }
    if (sq && sq !== from && S.sel === from && S.targets && S.targets.includes(sq)) { DROP = true; attempt(from, sq); DROP = false; }
  };
  wrap.onpointercancel = endDrag;
}

/*__REVIEW__*/
// 시험용: 주소 끝에 ?debug 를 붙였을 때만 상태를 들여다볼 수 있게 해요
if (/[?&]debug\b/.test(location.search)) window.OD = { S: () => S, P: () => P, NQ: () => NQ, grOpen: o => grOpen(o), full: () => FULL_OK };
SF.fullHas().then(v => { FULL_OK = v; if (view === 'set') renderSet(); }); // 전체 엔진을 받아 뒀는지
initSched();
go('start');
// 웹에 올렸을 때만: 오프라인 캐시(서비스 워커) 등록, 저장 기록을 브라우저가 지우지 않게 요청
if (/^https?:$/.test(location.protocol)) {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(reg => { SWREG = reg; }).catch(() => {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
})();
