// 오프닝마다 덧붙이는 내용
//  cont  : 수순이 끝난 뒤 이어 두는 중반 계획(설정 '중반 계획 이어 두기')
//  dev   : 상대가 책에 없는 수를 둘 때의 대응. at = 상대가 벗어나는 수의 순번(0부터), san = 벗어난 수,
//          reply = 대표 정답, ok = 함께 정답으로 치는 수, wrong = 특정 오답 설명
//  trans : 수 순서가 달라도 같은 자리가 되는 경우 안내
const EXTRA = {
  'italian-w': {
    cont: [
      { san: 'Re1', note: '룩을 e열에 두어 e4를 받치고, 나중에 d4를 밀 준비를 해요.' },
      { san: 'a6', note: '비숍이 a7로 물러날 자리를 만들어요.' },
      { san: 'Bb3', note: '…Na5로 쫓기기 전에 비숍을 미리 안전한 칸으로 옮겨요.' },
      { san: 'Ba7', note: '흑도 비숍을 안전한 곳으로 물려요.' },
      { san: 'h3', note: '…Bg4 핀과 …Ng4를 막아요. 이제 Nbd2–f1–g3로 나이트를 킹 쪽으로 돌릴 차례예요.' }
    ],
    dev: [
      { at: 5, san: 'h6', note: 'Ng5가 무서워서 두는 수예요. 하지만 기물을 꺼내지 않고 한 수를 쉬었어요.', reply: 'd4', ok: ['c3', 'O-O', 'Nc3'], rnote: '상대가 쉬는 사이 중앙을 열어요. …exd4면 Nxd4로 백 기물이 훨씬 빨리 나와요.' },
      { at: 3, san: 'f6', note: '다미아노 디펜스. e5를 지키지만 킹 앞 대각선이 열리고 나이트 자리도 없어져요.', reply: 'Nxe5', ok: ['d4', 'Bc4'], rnote: '나이트를 던져요! …fxe5면 Qh5+로 킹이 무너져요(…Ke7 Qxe5+, …g6 Qxe5+로 룩까지).' },
      { at: 9, san: 'Ng4', note: '나이트와 비숍으로 f2를 노리는 단골 공격이에요.', reply: 'O-O', ok: ['d4'], rnote: '캐슬링 한 수로 f2가 룩의 보호를 받아요. 다음에 h3로 나이트를 쫓으면 흑은 시간만 버렸어요.' }
    ],
    trans: ['2.Bc4 Nc6 3.Nf3(비숍 오프닝 순서)로 와도 같은 자리예요.', '흑이 3...Nf6로 받아도 4.d3 Bc5 5.c3이면 이 자리로 합쳐져요.']
  },
  'italian-w-2n': {
    cont: [
      { san: 'h3', note: '…Bg4 핀을 먼저 막아요.' },
      { san: 'a6', note: '비숍이 a7로 물러날 자리예요.' },
      { san: 'Re1', note: 'e4를 받치고 Nbd2–f1–g3 길을 열어요.' },
      { san: 'Ba7', note: '비숍을 미리 물려요.' },
      { san: 'Bb3', note: '백도 비숍을 안전한 칸으로. 이제 Nbd2–f1–g3, 그다음 d4예요.' }
    ],
    dev: [
      { at: 7, san: 'd5', note: '중앙을 바로 치는 수. 좋아 보이지만 e5 폰이 약해져요.', reply: 'exd5', rnote: '잡아요. …Nxd5 뒤 O-O와 Re1로 e5 폰을 겨누면 흑이 지키기 바빠요.' },
      { at: 7, san: 'Be7', note: '소극적이지만 나쁜 수는 아니에요. 응징할 수는 없어요.', reply: 'O-O', ok: ['c3', 'Nc3'], rnote: '무시하고 계획대로 둬요. 캐슬링, c3, Re1, Nbd2 순서는 그대로예요.' }
    ],
    trans: ['끝 자리가 「이탈리안 게임」과 완전히 같아요. 흑이 …Bc5와 …Nf6를 어느 순서로 두든 한 자리로 모여요.']
  },
  'scotch-w': {
    cont: [
      { san: 'Bb6', note: 'Nxc6 뒤 Bxc5를 미리 피해요.' },
      { san: 'Nc2', note: '나이트를 물려 e3 비숍을 받쳐요. 나중에 Ne3로 다시 나올 수 있어요.' },
      { san: 'd6', note: 'c8 비숍 길을 열어요.' },
      { san: 'Bxb6', note: '흑의 좋은 비숍을 없애고 b열에 겹폰을 만들어요.' },
      { san: 'axb6', note: 'a열이 열리지만 폰 모양은 나빠졌어요.' },
      { san: 'f4', note: '킹 쪽 폰으로 공간을 넓혀요. Nd2–f3가 뒤따라요.' }
    ],
    dev: [
      { at: 5, san: 'Nxd4', note: '나이트를 먼저 바꾸는 수. 백 퀸이 중앙에 편하게 나오게 해 줘요.', reply: 'Nxd4', rnote: '…exd4 Qxd4가 되면 퀸을 쫓을 c6 나이트가 없어요. 퀸이 중앙에서 판 전체를 봐요.' },
      { at: 7, san: 'Qh4', note: '슈타이니츠 변화. e4 폰을 노리지만 퀸이 너무 일찍 나왔어요.', reply: 'Nc3', ok: ['Nb5'], rnote: 'e4를 지키며 전개해요. 그다음 Nb5(c7 위협)와 Be2–O-O로 퀸을 쫓으며 템포를 벌어요.' },
      { at: 3, san: 'Bc5', note: 'e5 폰을 지키지 않았어요.', reply: 'Nxe5', rnote: '그냥 폰을 먹어요. …Bxf2+ Kxf2 Qh4+에는 g3, …Qxe4에는 Qe2로 버티면 기물이 남아요.' }
    ],
    trans: ['3...exd4 뒤 4.Bc4를 두면 스카치 갬빗이 되어 이탈리안·투 나이츠 자리와 섞여요.']
  },
  'ruy-w': {
    cont: [
      { san: 'h3', note: '…Bg4 핀을 막아 d4를 밀 준비를 끝내요.' },
      { san: 'Na5', note: '비숍을 쫓고 c 폰 길을 열어요(치고린).' },
      { san: 'Bc2', note: '비숍을 지켜요. c2에서 e4를 받치고 나중에 킹 쪽을 겨눠요.' },
      { san: 'c5', note: '퀸 쪽 공간을 넓혀요.' },
      { san: 'd4', note: '드디어 중앙을 차지해요. Nbd2–f1–g3가 다음 계획이에요.' }
    ],
    dev: [
      { at: 5, san: 'Nd4', note: '버드 디펜스. 같은 기물을 두 번 움직여 교환을 청해요.', reply: 'Nxd4', ok: ['Bc4', 'Ba4'], rnote: '교환하면 흑 폰이 d4에 서요. O-O와 c3로 그 폰을 흔들고 d3–f4로 넓혀요.' },
      { at: 5, san: 'd6', note: '슈타이니츠 디펜스. 단단하지만 나이트가 핀에 걸렸어요.', reply: 'd4', ok: ['O-O', 'c3'], rnote: '핀을 이용해 바로 중앙을 쳐요. 흑은 …Bd7로 핀을 풀어야 해요.' },
      { at: 9, san: 'Nxe4', note: '오픈 루이 로페즈. 폰을 잡고 중앙을 열어요.', reply: 'd4', ok: ['Re1'], rnote: 'Re1보다 d4가 정수예요. 중앙을 열어 e열의 나이트와 킹을 노려요. …b5 Bb3 d5 dxe5가 이어져요.' }
    ]
  },
  'italian-w-main': {
    cont: [
      { san: 'O-O', note: '흑도 킹을 숨겨요.' },
      { san: 'Re1', note: '열린 e열을 먼저 차지해요.' },
      { san: 'Be6', note: 'd5 나이트를 받쳐요.' },
      { san: 'Ne4', note: '나이트를 c5로 보낼 준비. 고립된 d4 폰은 약점이지만 e5와 c5 거점을 줘요.' }
    ],
    dev: [
      { at: 9, san: 'Bb6', note: '폰을 안 잡고 물러났어요. 중앙을 통째로 내줘요.', reply: 'dxe5', rnote: '폰을 잡으며 나이트를 쫓아요. …Nxe4면 Qd5로 f7 메이트와 나이트를 함께 노리고, …Ng4면 Bxf7+!' },
      { at: 11, san: 'Bb6', note: '체크를 넣지 않고 물러났어요. 백 중앙 폰이 그대로 굴러가요.', reply: 'd5', ok: ['e5'], rnote: 'd5로 나이트를 쫓고 e5로 또 쫓아요. 흑 기물이 전부 뒤로 밀려요.' }
    ]
  },
  'evans-w': {
    cont: [
      { san: 'Nc3', note: '「노멀 포지션」. 폰 하나 대신 중앙과 전개를 얻었어요.' },
      { san: 'Na5', note: '위험한 c4 비숍을 쫓아요.' },
      { san: 'Bg5', note: '퀸을 건드려 흑 전개를 방해해요.' },
      { san: 'f6', note: '막지만 킹 앞 대각선이 약해져요.' },
      { san: 'Bf4', note: '비숍을 지키며 e5 전진을 받쳐요. …Nxc4에는 Qa4+로 되찾아요.' }
    ],
    dev: [
      { at: 7, san: 'Bb6', note: '갬빗 거절. 폰은 안 잃지만 흑이 얻는 것도 없어요.', reply: 'a4', ok: ['b5', 'O-O', 'Bb2'], rnote: 'a5로 비숍을 가두겠다고 위협해요. 흑이 …a6로 숨구멍을 만드는 사이 공간을 얻어요.' },
      { at: 9, san: 'Bc5', note: '비숍이 c5로 돌아왔어요. d4에 또 맞아요.', reply: 'd4', ok: ['O-O'], rnote: '템포를 벌며 중앙을 세워요. …exd4 cxd4(또는 O-O)면 큰 중앙이 완성돼요.' },
      { at: 13, san: 'dxc3', note: '폰을 하나 더 먹는 욕심. 전개가 한참 늦어요.', reply: 'Qb3', rnote: '폰을 또 먹게 두고 f7을 겨눠요. …Qf6에는 Bg5나 e5로 퀸을 쫓으며 공격을 이어 가요.' }
    ]
  },
  'fourknights-w': {
    cont: [
      { san: 'Re1', note: 'e4를 받쳐 d4를 준비해요.' },
      { san: 'Nd8', note: '나이트를 e6으로 돌려 g5 비숍에게 물어봐요.' },
      { san: 'd4', note: '겹폰 덕에 중앙을 단단히 받칠 수 있어요.' },
      { san: 'Ne6', note: '비숍을 공격해요.' },
      { san: 'Bc1', note: '비숍을 내주지 않고 집으로 물려요. 비숍 쌍과 중앙이 백의 자산이에요.' }
    ],
    dev: [
      { at: 7, san: 'Nd4', note: '루빈스타인 변화. 비숍을 공격하며 교환을 청해요.', reply: 'Ba4', ok: ['Nxd4', 'Bc4', 'O-O'], rnote: '비숍을 지키고 e5 압박을 유지해요. 바로 Nxe5는 …Qe7로 복잡해져요.' },
      { at: 7, san: 'a6', note: '루이 로페즈처럼 비숍에게 묻지만 여기서는 사정이 달라요.', reply: 'Bxc6', ok: ['Ba4'], rnote: '교환 뒤 Nxe5를 둬요. 흑이 …Nxe4 Nxe4 Qd4로 폰은 되찾지만 O-O와 Re1로 백이 전개를 앞서요.' },
      { at: 13, san: 'h6', note: '핀에게 물어봐요.', reply: 'Bxf6', rnote: '핀이 걸린 나이트를 바로 잡아요. …Qxf6면 Nd5!로 퀸과 b4 비숍을 함께 노려 기물을 얻고, …gxf6면 흑 킹 앞 폰이 갈라져요.' }
    ],
    trans: ['2.Nc3 Nf6 3.Nf3 Nc6(비엔나 순서)나 페트로프 3.Nc3 Nc6로 와도 같은 자리예요.']
  },
  'kg-w': {
    cont: [
      { san: 'g3', note: 'f4 폰 사슬을 흔들어 f열을 열려고 해요.' },
      { san: 'g4', note: '나이트를 쫓아요.' },
      { san: 'Nh4', note: '나이트가 f5를 노려요.' },
      { san: 'f3', note: '폰이 박혀 f열이 막혔어요.' },
      { san: 'Nd2', note: '박힌 f3 폰을 노리며 전개를 마쳐요. 흑 킹 쪽 폰이 너무 나와 있어 빈틈이 많아요.' }
    ],
    dev: [
      { at: 3, san: 'Bc5', note: '갬빗 거절. f4 때문에 열린 g1–a7 대각선을 차지해요.', reply: 'Nf3', wrong: { fxe5: 'fxe5??는 …Qh4+로 무너져요. g3면 …Qxe4+로 룩이 떨어져요.' }, rnote: '먼저 h4 칸을 막아요. 그다음 c3–d4나 Nc3–Na4로 그 비숍을 괴롭혀요.' },
      { at: 5, san: 'Nf6', note: 'e4를 공격하지만 e5에 쫓겨요.', reply: 'e5', ok: ['Nc3'], rnote: '나이트를 쫓아요. …Nh5로 f4를 지키면 가장자리에 묶이고, d4와 Be2로 그 나이트를 노려요.' },
      { at: 7, san: 'g4', note: '나이트를 바로 쫓는 수예요.', reply: 'O-O', ok: ['Ne5'], rnote: '무지오 갬빗: 나이트를 내주고 f열을 열어 공격해요. 더 안전하게 두려면 Ne5예요.' }
    ]
  },
  'italian-b': {
    cont: [
      { san: 'Re1', note: '백의 표준 계획. e4를 받쳐요.' },
      { san: 'a6', note: '비숍이 a7로 물러날 자리를 만들어요.' },
      { san: 'Bb3', note: '백도 비숍을 물려요.' },
      { san: 'Ba7', note: 'd4에 쫓기기 전에 미리 물러나요.' },
      { san: 'h3', note: '…Bg4를 막아요.' },
      { san: 'h6', note: 'Bg5 핀과 Ng5를 막아요. 이제 …Re8, …Be6로 편하게 전개해요.' }
    ],
    dev: [
      { at: 6, san: 'Ng5', note: 'f7을 노리지만 비숍이 c5에 있어서 퀸이 g5를 보고 있어요.', reply: 'Qxg5', rnote: '그냥 잡으면 돼요. d4로 퀸과 비숍을 함께 노려도 …Qxg2로 흑이 이겨요.' },
      { at: 8, san: 'd4', note: 'c3–d4 본선. 중앙을 바로 열어요.', reply: 'exd4', rnote: '잡고, cxd4에는 …Bb4+로 체크하며 비숍을 살려요. 그다음 …d5로 백 중앙을 깨요.' },
      { at: 8, san: 'Ng5', note: 'f7에 두 기물을 모아요.', reply: 'O-O', rnote: '캐슬링 한 수로 f7이 지켜져요. 다음에 …h6로 쫓으면 백은 시간만 썼어요.' }
    ],
    trans: ['백이 4.d3 뒤 5.c3로 순서를 바꿔도 같은 자리예요.']
  },
  'sicilian-b': {
    cont: [
      { san: 'Nb3', note: '…d5나 …Ng4 전술을 피해 나이트를 물려요.' },
      { san: 'Be6', note: '비숍을 꺼내 c4와 d5를 봐요.' },
      { san: 'f4', note: 'f5로 비숍을 쫓겠다는 위협이에요.' },
      { san: 'Qc8', note: 'f5를 막고(…Bxf5 대비) …Rd8과 …Ng4도 노려요.' }
    ],
    dev: [
      { at: 2, san: 'Bc4', note: '동호인이 자주 두는 수. f7을 겨누지만 시실리안에는 잘 안 맞아요.', reply: 'e6', ok: ['Nc6', 'd6'], rnote: '…e6로 비숍 대각선을 막고 …d5를 준비해요. 비숍은 헛걸음이 돼요.' },
      { at: 2, san: 'd4', note: '스미스–모라 갬빗. 폰을 주고 전개를 얻으려 해요.', reply: 'cxd4', rnote: '잡아요. c3에는 …dxc3로 받고 …Nc6, …d6, …e6, …a6로 단단히 두면 폰 하나가 남아요.' },
      { at: 2, san: 'Nc3', note: '닫힌 시실리안. d4를 두지 않고 천천히 가요.', reply: 'Nc6', ok: ['d6', 'g6', 'e6'], rnote: '…Nc6, …g6, …Bg7로 d4 칸을 장악해요. 드래곤 비숍이 그대로 살아요.' }
    ],
    trans: ['백이 2.Nc3 뒤 3.Nf3·4.d4로 열면 같은 열린 시실리안이 돼요.']
  },
  'french-b': {
    cont: [
      { san: 'Na4', note: '퀸을 쫓아 d4 압박을 덜려고 해요.' },
      { san: 'Qa5+', note: '체크로 템포를 벌며 물러나요.' },
      { san: 'Bd2', note: '체크를 막아요.' },
      { san: 'Bb4', note: '검은 칸 비숍을 교환해 d4를 더 약하게 만들어요.' },
      { san: 'Bc3', note: '교환을 피하지 않고 맞서요.' },
      { san: 'b5', note: '가장자리 나이트를 쫓아요. a3 Bxc3+ Nxc3 b4로 퀸 쪽 주도권을 잡아요.' }
    ],
    dev: [
      { at: 4, san: 'exd5', note: '익스체인지 변화. 긴장을 바로 풀어요.', reply: 'exd5', rnote: '대칭이 돼요. c8 비숍 길이 열려 프렌치의 고민이 사라져요. …Bd6, …Nf6(…Ne7), …O-O.' },
      { at: 4, san: 'Nc3', note: '가장 많이 두는 본선. e4를 지켜요.', reply: 'Nf6', ok: ['Bb4', 'dxe4'], rnote: 'e4를 다시 공격해요. e5에는 …Nfd7 뒤 …c5로 사슬 밑을 쳐요.' },
      { at: 10, san: 'Bd3', note: '함정이 숨은 수. d4를 포기한 것처럼 보여요.', reply: 'cxd4', ok: ['Bd7'], rnote: '교환하고, cxd4에는 …Bd7! 바로 …Nxd4는 Nxd4 Qxd4 Bb5+로 퀸을 잃어요. …Bd7 뒤에는 진짜로 d4를 노려요.' }
    ],
    trans: ['1.d4 e6 2.e4로 와도 프렌치예요.']
  },
  'caro-b': {
    cont: [
      { san: 'Bd3', note: '흑의 좋은 비숍과 교환을 청해요.' },
      { san: 'Bxd3', note: '피할 수 없으니 바꿔요.' },
      { san: 'Qxd3', note: '퀸이 나와요.' },
      { san: 'e6', note: 'f8 비숍 길을 열어요. 약점 없는 단단한 모양이에요.' },
      { san: 'Bd2', note: '롱 캐슬링을 준비해요.' },
      { san: 'Ngf6', note: '마지막 기물을 꺼내요. …Be7, …O-O 뒤 …c5로 중앙을 쳐요.' }
    ],
    dev: [
      { at: 4, san: 'e5', note: '어드밴스 변화. 공간을 차지해요.', reply: 'Bf5', ok: ['c5'], rnote: '프렌치와 달리 비숍을 폰 사슬 밖으로 먼저 꺼내요. 그다음 …e6, …c5예요.' },
      { at: 4, san: 'exd5', note: '익스체인지 변화. 구조가 일찍 정해져요.', reply: 'cxd5', rnote: '…cxd5. 그다음 …Nc6, …Nf6, …Bg4나 …Bf5. c4(파노프)에는 …Nf6, …e6로 받아요.' }
    ],
    trans: ['1.d4 c6 2.e4, 또는 3.Nd2 dxe4 4.Nxe4로 와도 같은 자리예요.']
  },
  'scandi-b': {
    cont: [
      { san: 'Qe2', note: '롱 캐슬링과 d5를 준비해요.' },
      { san: 'Bb4', note: 'c3 나이트를 핀으로 묶어 d5 전진을 막아요.' },
      { san: 'O-O-O', note: '백 킹이 퀸 쪽으로 가요.' },
      { san: 'Nbd7', note: '전개를 마쳐요. a3 Bxc3 Bxc3 Qc7로 단단한 자리가 돼요.' }
    ],
    dev: [
      { at: 2, san: 'e5', note: '폰을 안 잡고 밀었어요.', reply: 'Bf5', ok: ['c5', 'd4'], rnote: '비숍이 먼저 나간 좋은 프렌치가 돼요. …e6, …c5로 d4를 쳐요.' },
      { at: 2, san: 'Nc3', note: '폰을 지키며 전개해요.', reply: 'd4', ok: ['dxe4'], rnote: '폰을 밀어 나이트를 쫓고 공간을 얻어요. Nce2에는 …e5.' },
      { at: 4, san: 'Nf3', note: '퀸을 바로 쫓지 않았어요.', reply: 'Bg4', ok: ['Nf6', 'Nc6'], rnote: '퀸이 쫓기지 않으니 …Bg4로 핀을 걸고 …Nc6, …O-O-O까지 노려요.' }
    ]
  },
  'qgd-b': {
    cont: [
      { san: 'Bxe7', note: '교환할 수밖에 없어요.' },
      { san: 'Qxe7', note: '퀸으로 되잡아 전개까지 해요.' },
      { san: 'O-O', note: '백이 킹을 숨겨요.' },
      { san: 'Nxc3', note: '기물을 하나 더 바꿔 자리를 넓혀요.' },
      { san: 'Rxc3', note: '룩으로 되잡아요.' },
      { san: 'e5', note: '카파블랑카의 풀어 주기. c8 비숍이 드디어 살아요.' }
    ],
    dev: [
      { at: 6, san: 'cxd5', note: '익스체인지 변화. 구조를 먼저 정해요.', reply: 'exd5', rnote: '…exd5로 c8 비숍 길이 열려요. …c6, …Be7, …O-O, …Bf5 순서예요.' },
      { at: 4, san: 'c5', note: '긴장을 풀고 공간을 잡았어요. 중앙 압박이 사라져요.', reply: 'b6', ok: ['Nf6', 'e5'], rnote: '폰 사슬 머리를 바로 쳐요. b4에는 …a5로 또 쳐서 사슬을 무너뜨려요.' }
    ],
    trans: ['1.Nf3 d5 2.d4 Nf6 3.c4 e6 4.Nc3, 또는 1.c4 e6 2.Nc3 d5 3.d4로 와도 같은 자리예요.']
  },
  'kid-b': {
    cont: [
      { san: 'Ne1', note: '나이트를 d3으로 돌리고 f3로 e4를 받칠 준비예요.' },
      { san: 'Nd7', note: 'f 폰 길을 비워요.' },
      { san: 'Be3', note: 'c5 돌파를 받쳐요.' },
      { san: 'f5', note: '킹 쪽 공격의 시작이에요.' },
      { san: 'f3', note: 'e4를 받쳐요.' },
      { san: 'f4', note: '비숍을 쫓고 폰 사슬을 완성해요. 그다음 …g5–g4로 킹을 공격해요.' }
    ],
    dev: [
      { at: 12, san: 'dxe5', note: '익스체인지 변화. 퀸을 바꾸려고 해요.', reply: 'dxe5', rnote: '퀸이 바뀌어도 d4 칸이 흑 나이트의 거점이라 흑이 편해요. Qxd8 Rxd8 Bg5에는 …Re8.' },
      { at: 12, san: 'd5', note: '페트로시안 변화. 일찍 중앙을 닫아요.', reply: 'a5', ok: ['Nbd7', 'Na6'], rnote: '…a5로 b4를 늦추고 …Na6–c5로 나이트를 좋은 칸에 둬요.' },
      { at: 8, san: 'f4', note: '포 폰 어택. 폰 네 개로 중앙을 덮어요.', reply: 'O-O', ok: ['c5'], rnote: '캐슬링 뒤 …c5로 큰 중앙을 바로 쳐요. 폰이 많을수록 지킬 것도 많아요.' }
    ],
    trans: ['백이 1.Nf3나 1.c4로 시작해도 …Nf6, …g6, …Bg7, …d6, …O-O는 그대로 둘 수 있어요. d4와 e4가 나오면 이 자리가 돼요.']
  },
  'trap-scholar': {
    dev: [
      { at: 4, san: 'Nf3', note: '비숍 대신 나이트를 꺼냈어요. 메이트 위협은 없어요.', reply: 'Nf6', ok: ['g6', 'd6'], rnote: '퀸을 쫓으며 전개해요. e5는 c6 나이트가 지키고 있어요.' }
    ]
  },
  'trap-legal': {
    dev: [
      { at: 9, san: 'dxe5', note: '상대가 퀸을 안 먹고 나이트를 잡았어요. 함정을 알고 있는 거예요.', reply: 'Qxg4', rnote: '퀸으로 비숍을 잡아요. 폰 하나 이득에 전개도 앞서요.' }
    ]
  },
  'trap-friedliver': {
    dev: [
      { at: 10, san: 'd3', note: '체크 대신 비숍을 지켰어요.', reply: 'h6', ok: ['Nxc4'], rnote: '…h6로 나이트를 쫓고(Nf3) …e4!로 또 쫓아요. 폰 하나 값으로 흑이 주도권을 잡아요.' }
    ]
  },
  'trap-elephant': {
    dev: [
      { at: 10, san: 'e3', note: '상대가 함정에 걸리지 않았어요.', reply: 'c6', ok: ['Be7', 'Bb4'], rnote: '그냥 …c6, …Be7, …O-O로 평범한 퀸즈 갬빗 거절이 돼요. 손해 본 것은 없어요.' }
    ]
  },
  'qg-w': {
    cont: [
      { san: 'dxc4', note: '비숍이 움직인 뒤에 잡아 템포를 벌어요.' },
      { san: 'Bxc4', note: '폰을 되찾아요.' },
      { san: 'Nd5', note: '기물 교환으로 좁은 자리를 풀려고 해요.' },
      { san: 'Bxe7', note: '교환해요.' },
      { san: 'Qxe7', note: '퀸으로 되잡아요.' },
      { san: 'O-O', note: '킹을 숨겨요. …Nxc3 Rxc3 e5에는 중앙을 열어 전개 우위를 살려요.' }
    ],
    dev: [
      { at: 3, san: 'Nf6', note: 'd5를 기물로 지켰어요. 폰으로 받치지 않은 게 문제예요.', reply: 'cxd5', ok: ['Nc3', 'Nf3'], rnote: '잡으면 …Nxd5 뒤 Nf3와 e4로 나이트를 쫓으며 중앙을 다 차지해요. …Qxd5면 Nc3로 템포를 벌어요.' },
      { at: 3, san: 'dxc4', note: '퀸즈 갬빗 수락. 폰을 잡고 중앙을 내줘요.', reply: 'e3', ok: ['Nf3', 'e4'], rnote: '서두르지 않아도 폰은 돌아와요. …b5로 지키려 하면 a4!로 사슬을 무너뜨려요.' },
      { at: 7, san: 'Nbd7', note: '코끼리 함정의 미끼예요. d5가 핀 때문에 떨어질 것처럼 보여요.', reply: 'e3', ok: ['Nf3', 'cxd5'], rnote: '평범하게 둬요. cxd5 exd5 뒤 Nxd5??는 …Nxd5! Bxd8 Bb4+로 기물을 잃어요.' }
    ],
    trans: ['1.Nf3 d5 2.d4 Nf6 3.c4 e6 4.Nc3, 또는 1.c4 e6 2.Nc3 d5 3.d4로 와도 같은 자리예요.']
  },
  'london-w': {
    cont: [
      { san: 'b6', note: 'c8 비숍을 b7로 꺼내려고 해요.' },
      { san: 'Ne5', note: '런던의 핵심 거점. 나이트가 중앙에 자리 잡아요.' },
      { san: 'Bb7', note: '비숍이 긴 대각선에 서요.' },
      { san: 'f4', note: '나이트를 받치고 킹 쪽 공격을 준비해요. Qf3–h3나 Rf3–h3가 뒤따라요.' }
    ],
    dev: [
      { at: 3, san: 'c5', note: '바로 중앙을 쳐요. …Qb6로 b2를 노릴 생각이에요.', reply: 'e3', ok: ['c3'], rnote: 'd4를 받쳐요. …cxd4면 exd4로 비숍 길이 그대로 열려 있어요.' },
      { at: 9, san: 'Qb6', note: '비숍이 떠난 b2 폰을 노려요. 런던을 상대하는 가장 흔한 수예요.', reply: 'Qb3', ok: ['Qc2'], rnote: 'b2를 지켜요. …Qxb3 axb3면 a열이 열려 백이 편하고, …c4면 Qc2로 물러나 e4를 준비해요.' }
    ],
    trans: ['2.Nf3 Nf6 3.Bf4 순서로도 같은 자리예요. 다만 2.Bf4가 …c5–…Qb6에 더 유연해요.']
  },
  'vienna-w': {
    cont: [
      { san: 'Nc6', note: 'd4를 압박해요.' },
      { san: 'Nxe4', note: '중앙의 나이트를 없애요.' },
      { san: 'dxe4', note: '되잡아요.' },
      { san: 'Bxe4', note: '비숍이 h7을 겨눠요.' },
      { san: 'Nxd4', note: '폰을 되찾아요.' },
      { san: 'Ng5', note: 'Bxh7+를 위협해요. …Bf5로 막아도 c3로 나이트를 쫓으며 주도권을 지켜요.' }
    ],
    dev: [
      { at: 5, san: 'exf4', note: '킹스 갬빗처럼 잡았지만 여기서는 실수예요.', reply: 'e5', rnote: '나이트가 갈 곳이 없어 g8로 돌아가야 해요. …Qe7에는 Qe2로 핀을 풀어요.' },
      { at: 3, san: 'Nc6', note: 'e5를 지키며 전개해요.', reply: 'Bc4', ok: ['f4', 'g3', 'Nf3'], rnote: '비숍을 꺼내 f7을 봐요. 그다음 d3와 f4로 킹 쪽을 넓혀요.' },
      { at: 7, san: 'd4', note: '나이트를 쫓으려 하지만 자기 나이트가 먼저 걸려 있어요.', reply: 'exf6', rnote: '나이트를 먼저 잡아요. …dxc3에는 bxc3(또는 fxg7)로 기물이 남아요.' }
    ],
    trans: ['3.f4 대신 3.Nf3 Nc6를 두면 포 나이츠 게임이 돼요.']
  },
  'danish-w': {
    cont: [
      { san: 'Qb3', note: '비숍과 함께 f7을 겨누고 b7도 건드려요.' },
      { san: 'Nbd7', note: '나이트를 d7로 꺼내 …Nc5로 퀸을 쫓을 준비를 해요.' },
      { san: 'Rad1', note: '마지막 기물까지 나왔어요. Nd5나 e5로 열린 줄을 살려요.' }
    ],
    dev: [
      { at: 5, san: 'd5', note: '갬빗 거절. 가장 단단한 대응이에요.', reply: 'exd5', rnote: '…Qxd5 cxd4로 고립 폰 자리가 돼요. Nc3로 퀸을 쫓으며 전개해요.' },
      { at: 7, san: 'd6', note: '폰을 더 먹지 않고 전개했어요.', reply: 'Nxc3', rnote: '폰 하나만 주고 전개를 앞서요. Nf3, Qb3, O-O로 f7을 압박해요.' },
      { at: 9, san: 'd5', note: '슐레히터 변화. 폰을 돌려주고 전개하려 해요.', reply: 'Bxd5', ok: ['exd5'], rnote: '비숍으로 잡아요. …Nf6 Bxf7+ Kxf7 Qxd8 Bb4+ Qd2로 퀸을 서로 바꾸는 유명한 수순이 있어요.' }
    ]
  },
  'alapin-w': {
    cont: [
      { san: 'Nb5', note: '퀸을 쫓으며 c7을 봐요.' },
      { san: 'Qd8', note: '퀸이 집으로 돌아가요.' },
      { san: 'Bf4', note: 'Nc7+를 위협해요.' },
      { san: 'Nd5', note: 'c7을 막으며 비숍을 공격해요.' },
      { san: 'Bg3', note: '비숍을 지켜요. 고립 폰이지만 기물이 활발하고 e5 거점이 있어요.' }
    ],
    dev: [
      { at: 3, san: 'Nf6', note: 'e4를 공격하는 또 다른 본선이에요.', reply: 'e5', rnote: '나이트를 쫓고(…Nd5) d4로 중앙을 세워요. Nf3, Bc4가 뒤따라요.' },
      { at: 3, san: 'e6', note: '…d5를 준비해요.', reply: 'd4', rnote: '원하던 대로 중앙을 세워요. …d5 e5면 프렌치 어드밴스 모양이 돼요.' },
      { at: 7, san: 'e5', note: '중앙을 치지만 폰이 그냥 떨어져요.', reply: 'dxe5', rnote: '폰을 얻어요. …Qxd1+ Kxd1로 킹이 d1에 서도 퀸이 없어 위험하지 않아요.' }
    ]
  },
  'petrov-b': {
    cont: [
      { san: 'Nc3', note: '중앙의 나이트에게 물어봐요.' },
      { san: 'Nxc3', note: '교환해요.' },
      { san: 'bxc3', note: '되잡아요.' },
      { san: 'dxc4', note: '긴장을 풀고 비숍을 끌어내요.' },
      { san: 'Bxc4', note: '폰을 되찾아요.' },
      { san: 'Bg4', note: '핀을 걸어 d4를 간접 압박해요. …Nd7로 전개를 마쳐요.' }
    ],
    dev: [
      { at: 4, san: 'Nc3', note: 'e5를 잡지 않고 전개했어요.', reply: 'Nc6', ok: ['Bb4'], rnote: '포 나이츠 게임이 돼요. 대칭으로 편하게 둘 수 있어요.' },
      { at: 4, san: 'Bc4', note: 'e4를 지키지 않았어요.', reply: 'Nxe4', rnote: '폰을 잡아요. Nc3 Nxc3 dxc3 갬빗에는 …f6로 e5를 지키고 버텨요.' },
      { at: 8, san: 'Qe2', note: '나이트를 e열 핀으로 묶었어요.', reply: 'Qe7', rnote: '퀸으로 받쳐요. d3 뒤 …Nf6로 물러나면 퀸이 바뀌는 조용한 자리가 돼요.' }
    ],
    trans: ['백이 3.Nc3를 두고 흑이 …Nc6로 받으면 포 나이츠 게임이 돼요.']
  },
  'philidor-b': {
    cont: [
      { san: 'a4', note: '…b5 확장을 막아요.' },
      { san: 'Qc7', note: 'e5를 받치고 룩을 이어요.' },
      { san: 'h3', note: '…Ng4를 막아요.' },
      { san: 'b6', note: '…Bb7로 비숍을 꺼낼 준비. 좁지만 약점이 없는 한함 모양이에요.' }
    ],
    dev: [
      { at: 6, san: 'dxe5', note: '중앙을 먼저 풀었어요.', reply: 'Nxe4', rnote: '…Nxe4. Qd5에는 …Nc5로 f7과 나이트를 함께 지켜요.' },
      { at: 10, san: 'Bxf7+', note: '비숍 희생. 무서워 보이지만 성립하지 않아요.', reply: 'Kxf7', rnote: '받아요. Ng5+에는 …Kg8, Ne6에는 …Qe8, Nxc7에는 …Qg6로 역습해 기물이 남아요.' },
      { at: 10, san: 'Ng5', note: 'f7에 두 기물을 모아요.', reply: 'O-O', rnote: '캐슬링으로 f7을 지켜요. 다음에 …h6로 쫓으면 백은 시간만 썼어요.' }
    ],
    trans: ['1.e4 d6 2.d4 Nf6 3.Nc3 e5 4.Nf3 Nbd7(피르츠 순서)로 오면 초반의 까다로운 변화를 피할 수 있어요.']
  },
  'pirc-b': {
    cont: [
      { san: 'dxe5', note: '중앙 긴장을 풀어요.' },
      { san: 'dxe5', note: '되잡아요. d열이 열려요.' },
      { san: 'Be3', note: '전개를 마쳐요.' },
      { san: 'Qe7', note: '퀸을 d열에서 피하고 …Nc5·…Rd8을 준비해요.' }
    ],
    dev: [
      { at: 6, san: 'f4', note: '오스트리안 어택. 폰 세 개로 밀고 들어와요.', reply: 'Bg7', rnote: '…Bg7, …O-O 뒤 …c5로 큰 중앙을 바로 쳐요.' },
      { at: 6, san: 'Be3', note: 'Qd2–Bh6로 드래곤 비숍을 바꾸려는 계획이에요.', reply: 'c6', ok: ['Bg7'], rnote: '…Bg7을 늦추면 Bh6가 헛돌아요. …c6, …b5로 퀸 쪽에서 먼저 움직여요.' },
      { at: 4, san: 'Bd3', note: 'e4를 비숍으로 지켰어요.', reply: 'e5', ok: ['g6'], rnote: '바로 중앙을 쳐요. c3에는 …d5도 가능해요.' }
    ],
    trans: ['백이 c4를 두면 킹스 인디언 디펜스로 넘어가요.']
  },
  'alekhine-b': {
    cont: [
      { san: 'h3', note: '비숍에게 물어봐요.' },
      { san: 'Bh5', note: '핀을 유지해요.' },
      { san: 'Be3', note: 'd4를 받쳐요.' },
      { san: 'd5', note: '중앙을 고정해요.' },
      { san: 'c5', note: '나이트를 쫓아요.' },
      { san: 'Bxf3', note: '먼저 f3에 겹폰을 만들고 나이트를 c8로 물려요. 백 킹 앞이 헐거워져요.' }
    ],
    dev: [
      { at: 2, san: 'Nc3', note: '폰을 밀지 않고 지켰어요.', reply: 'd5', ok: ['e5'], rnote: '…d5로 중앙을 쳐요. e5에는 …Nfd7이나 …d4로 맞서요.' },
      { at: 6, san: 'c4', note: '나이트를 또 쫓아요. 폰이 많이 나올수록 표적도 많아져요.', reply: 'Nb6', rnote: '…Nb6. f4(포 폰 어택)에는 …dxe5, …Nc6, …Bf5로 중앙을 치고, exd6에는 폰으로 되잡아요.' }
    ]
  },
  'colle-w': {
    cont: [
      { san: 'Qc7', note: 'e5 칸을 통제해 e5 전진을 막으려 해요.' },
      { san: 'Qe2', note: 'e5 전진을 받쳐요. 그 뒤에는 Bxh7+ 희생이 숨어 있어요.' },
      { san: 'Bd6', note: 'e5를 한 번 더 지켜요.' },
      { san: 'Re1', note: '기물을 모두 e열과 킹 쪽으로 모아요. exd5나 e5 타이밍을 골라요.' }
    ],
    dev: [
      { at: 5, san: 'Bf5', note: '비숍을 사슬 밖으로 꺼내 콜레의 Bd3를 막아요.', reply: 'c4', ok: ['Bd3'], rnote: '비숍이 나가면 b7이 비어요. c4와 Qb3로 그쪽을 눌러요.' },
      { at: 9, san: 'c4', note: '비숍을 쫓지만 중앙 긴장을 풀어 줬어요.', reply: 'Bc2', rnote: '비숍을 물리고 e4를 그대로 밀어요. b3로 c4 사슬도 흔들 수 있어요.' }
    ],
    trans: ['2.e3 뒤 3.Nf3 순서도 같아요.']
  },
  'catalan-w': {
    cont: [
      { san: 'Bd2', note: 'Ba5로 c7을 묶으려는 수. 흑의 …c5를 막는 것이 전체 계획이에요.' },
      { san: 'Be4', note: '퀸을 쫓아요.' },
      { san: 'Qc1', note: '퀸을 지키며 물러나요. 다음에 Bg5나 Ba5로 c 폰을 눌러요.' }
    ],
    dev: [
      { at: 5, san: 'Bb4+', note: '체크로 전개 순서를 흔들어요.', reply: 'Bd2', ok: ['Nd2'], rnote: '막아요. …Bxd2+ Qxd2 뒤 Bg2, Nf3로 평소대로 두고, …Be7로 물러나면 그대로 카탈란이에요.' },
      { at: 7, san: 'dxc4', note: '오픈 카탈란. 폰을 먼저 잡아요.', reply: 'Nf3', ok: ['Qa4+'], rnote: '서두르지 않아요. O-O 뒤 Qc2, Qa4, Ne5로 폰을 되찾고 g2 비숍이 긴 대각선을 지배해요.' },
      { at: 13, san: 'b5', note: 'a6 없이 폰을 지켰어요. 사슬이 약해요.', reply: 'a4', rnote: '사슬을 흔들어요. …c6 axb5 cxb5면 Ng5!로 h7 메이트와 a8 룩을 한꺼번에 노려요.' }
    ],
    trans: ['1.Nf3 d5 2.c4 e6 3.g3 Nf6 4.Bg2 Be7 5.O-O O-O 6.d4(레티 순서)로도 이 자리가 돼요.']
  },
  'slav-b': {
    cont: [
      { san: 'Qe2', note: 'e4 전진을 준비해요.' },
      { san: 'Nbd7', note: '전개하며 e5를 지켜봐요.' },
      { san: 'e4', note: '중앙을 차지하며 비숍을 쫓아요.' },
      { san: 'Bg6', note: '비숍을 지키고 e4를 계속 압박해요. …Bxc3로 e4를 약하게 만들 수 있어요.' }
    ],
    dev: [
      { at: 4, san: 'cxd5', note: '익스체인지 슬라브. 대칭이 돼요.', reply: 'cxd5', rnote: '되잡고 …Nc6, …Nf6, …Bf5로 편하게 전개해요.' },
      { at: 6, san: 'e3', note: '조용한 수. c1 비숍을 스스로 가뒀어요.', reply: 'Bf5', ok: ['e6', 'Bg4'], rnote: '비숍을 사슬 밖으로 꺼내요. 그다음 …e6. Nh4에는 …Bg6나 …Be4.' },
      { at: 8, san: 'e3', note: 'a4를 두지 않았어요.', reply: 'b5', rnote: 'a4가 없으면 …b5로 폰을 지켜요. a4에는 …b4로 나이트를 쫓아요.' }
    ]
  },
  'nimzo-b': {
    cont: [
      { san: 'dxc4', note: '비숍을 한 번 더 움직이게 해요.' },
      { san: 'Bxc4', note: '폰을 되찾아요.' },
      { san: 'Qc7', note: '…e5 전진을 준비해요.' },
      { san: 'Bd3', note: 'e4를 준비하며 비숍을 물려요.' },
      { san: 'e5', note: '중앙을 치고 c8 비숍 길을 열어요. 백의 비숍 쌍이 살기 전에 중앙을 고정해요.' }
    ],
    dev: [
      { at: 6, san: 'Qc2', note: '겹폰을 피하려고 퀸으로 나이트를 받쳤어요.', reply: 'O-O', ok: ['d5', 'c5'], rnote: '…O-O, a3 Bxc3+ Qxc3 뒤 …b6와 …Bb7(또는 …d5)로 전개를 앞서요.' },
      { at: 6, san: 'a3', note: '제미슈 변화. 비숍에게 바로 물어봐요.', reply: 'Bxc3+', rnote: '바로 잡아요. bxc3 뒤 …c5, …Nc6, …b6, …Ba6로 c4 겹폰을 노려요.' }
    ],
    trans: ['백이 3.Nf3로 핀을 피하면 퀸즈 인디언 디펜스(3...b6)로 가요.']
  },
  'dutch-b': {
    cont: [
      { san: 'Nbd2', note: '나이트를 f3–e5 쪽으로 보낼 준비예요.' },
      { san: 'b6', note: '나쁜 비숍을 b7로 꺼내요.' },
      { san: 'Ne5', note: 'e5 거점을 차지해요.' },
      { san: 'Bb7', note: '비숍이 d5를 받쳐요. …Nbd7로 e5 나이트에게 물어봐요.' }
    ],
    dev: [
      { at: 2, san: 'e4', note: '스톤턴 갬빗. 폰을 주고 빠른 공격을 노려요.', reply: 'fxe4', rnote: '잡아요. Nc3 Nf6 Bg5에는 …Nc6나 …c6로, 폰을 무리하게 지키지 않고 전개해요.' },
      { at: 2, san: 'Bg5', note: '…Nf6를 불편하게 만드는 수예요.', reply: 'g6', ok: ['Nf6'], rnote: '…g6, …Bg7로 돌아서 전개해요. …h6 Bh4 g5로 쫓는 것은 e3 뒤 Qh5+ 함정이 있어 조심해야 해요.' }
    ],
    trans: ['1.d4 e6 2.c4 f5 순서로 두면 스톤턴 갬빗(2.e4)을 피할 수 있어요. 다만 2.e4면 프렌치가 돼요.']
  },
  'qga-b': {
    cont: [
      { san: 'Rd1', note: 'd열에 룩을 세워 퀸을 겨눠요.' },
      { san: 'Nbd7', note: '전개하며 c5와 e5를 받쳐요.' },
      { san: 'Nc3', note: 'e4를 준비해요.' },
      { san: 'Qc7', note: '퀸을 d열에서 피해요. …Bd6와 …O-O로 전개를 마쳐요.' }
    ],
    dev: [
      { at: 4, san: 'e4', note: '중앙을 통째로 차지했어요.', reply: 'e5', ok: ['Nf6', 'Nc6', 'c5'], rnote: '바로 중앙을 쳐요. dxe5는 …Qxd1+ Kxd1로 흑이 편하고, Nf3에는 …exd4예요.' },
      { at: 4, san: 'e3', note: '비숍으로 바로 폰을 되찾으려 해요.', reply: 'e5', ok: ['Nf6'], wrong: { b5: '폰을 지키려는 …b5는 a4! c6 axb5 cxb5 Qf3로 a8 룩이 잡혀요.' }, rnote: '폰은 돌려주고 중앙을 쳐요. Bxc4 exd4 exd4로 백에게 고립 폰이 생겨요.' }
    ]
  },
  'grunfeld-b': {
    cont: [
      { san: 'O-O', note: '백이 킹을 숨겨요.' },
      { san: 'Bg4', note: 'e2 나이트를 핀으로 묶어 d4를 압박해요.' },
      { san: 'f3', note: '핀을 풀어요. 킹 앞이 조금 약해져요.' },
      { san: 'Na5', note: '비숍을 쫓아요. Bd3 cxd4 cxd4 Be6로 c4 칸을 노려요.' }
    ],
    dev: [
      { at: 6, san: 'Bg5', note: 'f6 나이트를 없애 d5를 떨어뜨리려 해요.', reply: 'Ne4', rnote: '…Ne4! 비숍을 공격하며 교환을 노려요. Bh4에는 …Nxc3 bxc3 dxc4예요.' },
      { at: 12, san: 'Nf3', note: '모던 익스체인지. 나이트를 f3에 둬요.', reply: 'c5', ok: ['O-O'], rnote: '똑같이 …c5. Rb1에는 …O-O, Be3에는 …Qa5로 c3를 눌러요.' }
    ]
  },
  'english-w': {
    cont: [
      { san: 'a3', note: 'b4 전진을 준비해요.' },
      { san: 'Be6', note: '전개하며 c4와 d5를 봐요.' },
      { san: 'b4', note: '퀸 쪽 공간을 넓혀요. b5로 c6 나이트를 쫓아 e5를 약하게 만들어요.' }
    ],
    dev: [
      { at: 5, san: 'Bb4', note: '나이트를 건드리지만 핀은 아니에요.', reply: 'Bg2', ok: ['Nd5'], rnote: '무시하고 전개해요. …Bxc3에는 bxc3(또는 dxc3)로 비숍 쌍을 얻어요.' },
      { at: 5, san: 'c6', note: '…d5로 큰 중앙을 세우려 해요.', reply: 'd4', ok: ['Nf3', 'Bg2'], rnote: '흑이 중앙을 세우기 전에 먼저 쳐요.' },
      { at: 9, san: 'Nxc3', note: '나이트를 교환했어요.', reply: 'bxc3', rnote: '중앙 쪽으로 잡아요. d4를 받치고 b열이 열려요. Rb1, Nf3, O-O, d4 순서예요.' }
    ],
    trans: ['흑백이 뒤집힌 시실리안 드래곤이에요. 백이 한 수 빠른 드래곤을 두는 셈이에요.']
  },
  'english-b': {
    cont: [
      { san: 'b4', note: '퀸 쪽에서 폰을 밀고 와요.' },
      { san: 'h6', note: '…g5를 준비하고 Ng5를 막아요.' },
      { san: 'b5', note: '나이트를 쫓아요.' },
      { san: 'Ne7', note: '나이트를 킹 쪽으로 돌려요. …g5, …f4로 킹 쪽 공격을 시작해요.' }
    ],
    dev: [
      { at: 10, san: 'e4', note: '보트비닉 시스템. 단단하지만 d4 칸에 구멍이 생겨요.', reply: 'Nge7', ok: ['f5', 'Nf6', 'Be6'], rnote: '…Nge7, …O-O, …Nd4로 구멍을 차지하고 …f5를 준비해요.' },
      { at: 4, san: 'Nf3', note: '포 나이츠 잉글리시로 가는 수예요.', reply: 'Nf6', ok: ['f5', 'g6'], rnote: '…Nf6. 그다음 …Bb4나 …d5로 중앙에서 맞서요.' }
    ],
    trans: ['닫힌 시실리안의 흑백을 뒤집은 자리예요.']
  },
  'reti-w': {
    cont: [
      { san: 'b6', note: '비숍을 b7로 꺼내려 해요.' },
      { san: 'Nc3', note: 'd5를 압박해요.' },
      { san: 'Bb7', note: 'd5를 받쳐요.' },
      { san: 'cxd5', note: '중앙 구조를 정해요.' },
      { san: 'exd5', note: '폰으로 되잡아요.' },
      { san: 'd4', note: '흑 중앙 폰을 고정해 표적으로 만들어요. 두 비숍이 그 폰들을 겨눠요.' }
    ],
    dev: [
      { at: 3, san: 'd4', note: '폰을 밀어 공간을 잡았어요.', reply: 'e3', ok: ['b4', 'g3'], rnote: '전진한 폰을 바로 흔들어요. …Nc6 exd4 Nxd4 Nxd4 Qxd4 Nc3로 전개를 앞서요.' },
      { at: 3, san: 'dxc4', note: '폰을 잡았어요.', reply: 'e3', ok: ['Na3', 'Qa4+'], rnote: 'e3와 Bxc4로 바로 되찾아요. Na3나 Qa4+도 같은 생각이에요.' }
    ],
    trans: ['여기서 d4를 두면 카탈란, 안 두면 레티예요. 같은 수들을 순서만 바꿔 오가요.', '1.Nf3 d5 2.d4를 두면 퀸즈 갬빗이나 콜레 쪽으로 가요.']
  },
  'kia-w': {
    cont: [
      { san: 'b5', note: '흑은 퀸 쪽에서 폰을 밀어요.' },
      { san: 'e5', note: '중앙을 닫고 나이트를 쫓아요. 이제 킹 쪽은 백의 무대예요.' },
      { san: 'Nd7', note: '나이트가 물러나요.' },
      { san: 'Nf1', note: '나이트를 h2–g4나 e3로 돌려요.' },
      { san: 'a5', note: '흑의 퀸 쪽 전진이 이어져요.' },
      { san: 'h4', note: '킹 쪽 공격의 시작. Bf4, N1h2–g4, h5–h6가 뒤따라요.' }
    ],
    dev: [
      { at: 13, san: 'dxe4', note: '중앙 긴장을 풀었어요.', reply: 'dxe4', rnote: '되잡아요. 긴장이 풀리면 Qe2, e5, Nc4로 e5 쐐기와 d6 칸을 노려요.' },
      { at: 5, san: 'Bf5', note: '비숍을 먼저 꺼내는 체계예요.', reply: 'O-O', ok: ['d3', 'c4'], rnote: 'O-O, d3, Nbd2, Qe1 뒤 e4로 비숍을 쫓으며 밀어요.' }
    ],
    trans: ['프렌치 디펜스(1.e4 e6 2.d3 d5 3.Nd2)에서도 같은 자리가 나와요.']
  },
  'bird-w': {
    cont: [
      { san: 'b6', note: '비숍을 b7로 꺼내려 해요.' },
      { san: 'Nc3', note: 'e4 전진을 받쳐요.' },
      { san: 'Bb7', note: '긴 대각선을 차지해요.' },
      { san: 'e4', note: '중앙을 열어요. f5와 Bh6, Ng5로 킹 쪽 공격을 이어 가요.' }
    ],
    dev: [
      { at: 1, san: 'e5', note: '프롬 갬빗. 폰을 주고 백 킹 앞 대각선을 노려요.', reply: 'fxe5', ok: ['e4'], rnote: '잡아요. …d6 exd6 Bxd6 뒤에는 Nf3가 필수예요(…Qh4+ 메이트 위협을 막아요). e4로 킹스 갬빗으로 바꿔도 돼요.' },
      { at: 3, san: 'Bg4', note: 'e5 칸을 지키는 나이트를 없애려 해요.', reply: 'e3', ok: ['Ne5'], rnote: 'e3, Be2 뒤 h3로 비숍에게 물어요. …Bxf3 Bxf3면 비숍 쌍을 얻어요.' }
    ],
    trans: ['더치 디펜스(클래시컬)의 흑백을 뒤집은 자리예요.']
  },
  'larsen-w': {
    cont: [
      { san: 'fxe5', note: '중앙 폰을 잡아요. 이제 d6 비숍이 폰에게 공격받아요.' },
      { san: 'Bxe5', note: '흑은 비숍으로 바로 되잡아요. …Bxf3를 먼저 두면 exd6로 비숍을 그냥 잃어요.' },
      { san: 'Bxe5', note: '비숍끼리 바꿔요.' },
      { san: 'Bxf3', note: '흑은 핀이 걸린 나이트를 먼저 없애요.' },
      { san: 'Qxf3', note: '퀸으로 되잡아요.' },
      { san: 'Qxe5', note: '흑 퀸이 폰을 되찾으며 중앙에 서요.' },
      { san: 'Nc3', note: 'd5를 압박하며 전개해요. O-O–O나 O-O 뒤 f열과 d5를 노려요.' }
    ],
    dev: [
      { at: 1, san: 'd5', note: '퀸 앞 폰으로 받았어요.', reply: 'Bb2', ok: ['Nf3', 'e3'], rnote: '똑같이 Bb2. e5 칸을 장악하고 Nf3, e3, c4로 가요.' },
      { at: 5, san: 'Nf6', note: 'd5 대신 나이트를 꺼냈어요.', reply: 'Bb5', ok: ['c4', 'Nf3'], rnote: 'e5를 지키는 나이트를 압박해요. …Bd6에는 Na3–c4나 Ne2예요.' }
    ]
  },
  'ruy-b': {
    cont: [
      { san: 'd4', note: '백이 중앙을 차지해요.' },
      { san: 'Qc7', note: 'e5를 받쳐요.' },
      { san: 'Nbd2', note: '나이트를 f1–g3로 돌릴 준비예요.' },
      { san: 'cxd4', note: 'c열을 열어요.' },
      { san: 'cxd4', note: '되잡아요.' },
      { san: 'Nc6', note: '나이트가 중앙으로 돌아와 d4를 압박해요. …Bd7, …Rac8로 c열을 차지해요.' }
    ],
    dev: [
      { at: 6, san: 'Bxc6', note: '익스체인지 변화. 비숍을 주고 폰 구조를 망가뜨려요.', reply: 'dxc6', wrong: { bxc6: '…bxc6는 퀸과 비숍 길이 열리지 않아요. 여기서는 중앙에서 먼 쪽인 …dxc6가 정수예요.' }, rnote: '퀸과 비숍 길이 열려요. Nxe5에는 …Qd4!로 나이트와 e4를 함께 노려 폰을 되찾아요.' },
      { at: 8, san: 'd3', note: '조용한 수. 캐슬링을 미뤘어요.', reply: 'd6', ok: ['b5', 'Bc5'], rnote: 'e5를 지키고 평소대로 …Be7, …O-O로 가요.' },
      { at: 16, san: 'd4', note: 'h3를 생략하고 바로 밀었어요.', reply: 'Bg4', rnote: '핀을 걸어 d4를 압박해요. 백이 h3를 두는 이유가 바로 이 수예요.' }
    ]
  },
  'najdorf-b': {
    cont: [
      { san: 'Qd2', note: '룩을 잇고 d열을 준비해요.' },
      { san: 'Nbd7', note: '나이트를 b6이나 c5로 보낼 수 있어요.' },
      { san: 'a4', note: '…b5를 막아요.' },
      { san: 'Rc8', note: '반쯤 열린 c열을 차지해요. …Qc7, …Nb6로 c4와 d5를 노려요.' }
    ],
    dev: [
      { at: 10, san: 'Bg5', note: '가장 날카로운 본선. f6 나이트를 겨눠요.', reply: 'e6', wrong: { e5: '여기서 …e5는 Bxf6 뒤 d5 칸이 영영 구멍이 돼요.' }, rnote: 'Bg5에는 …e6. 그다음 …Be7, …Nbd7, …Qc7 순서예요.' },
      { at: 10, san: 'Be3', note: '잉글리시 어택. f3–Qd2–g4로 밀고 와요.', reply: 'e5', ok: ['e6', 'Ng4'], rnote: '…e5로 나이트를 쫓고 …Be6, …Be7. 백의 g4에는 …h5나 빠른 …b5로 맞서요.' },
      { at: 10, san: 'Bc4', note: '소진 변화. f7과 e6을 겨눠요.', reply: 'e6', rnote: '…e6로 비숍 대각선을 막아요. 그다음 …b5로 비숍을 쫓고 …Bb7로 e4를 노려요.' }
    ],
    trans: ['백이 2.Nc3 뒤 3.Nf3·4.d4로 열면 같은 열린 시실리안이 돼요.']
  },
  'schev-b': {
    cont: [
      { san: 'a4', note: '…b5를 막아요.' },
      { san: 'Nc6', note: '전개하며 d4를 압박해요.' },
      { san: 'Kh1', note: '킹을 대각선에서 피해요.' },
      { san: 'Re8', note: '…Bf8로 킹을 지킬 자리를 만들어요. e5 돌파에 미리 대비해요.' }
    ],
    dev: [
      { at: 10, san: 'g4', note: '케레스 어택. g5로 나이트를 쫓으려 해요.', reply: 'h6', ok: ['Nc6', 'a6'], rnote: '…h6로 g5를 늦춰요. 그다음 …Nc6, …a6로 전개해요.' },
      { at: 4, san: 'c3', note: '열린 시실리안을 피했어요.', reply: 'd5', ok: ['Nf6'], rnote: '바로 중앙을 쳐요. exd5에는 …exd5나 …Qxd5, e5면 프렌치 어드밴스 모양이 돼요.' },
      { at: 8, san: 'e5', note: '나이트를 쫓지만 폰이 지켜지지 않았어요.', reply: 'Qa5+', rnote: '체크와 동시에 e5 폰을 노려요. 다음 수에 …Qxe5예요.' }
    ],
    trans: ['나이도르프 순서(…d6, …a6 뒤 …e6)로도 같은 자리가 돼요.']
  },
  'benko-b': {
    cont: [
      { san: 'Nf3', note: '백이 전개를 마쳐요.' },
      { san: 'Nbd7', note: '나이트를 b6이나 c5로 보낼 수 있어요.' },
      { san: 'Re1', note: 'e5 돌파를 준비해요.' },
      { san: 'Qa5', note: '퀸이 a열에 서요. …Rfb8로 a·b열을 모두 눌러요.' }
    ],
    dev: [
      { at: 6, san: 'Nf3', note: '갬빗 거절. 폰을 잡지 않았어요.', reply: 'g6', ok: ['Bb7', 'bxc4'], rnote: '…g6, …Bg7, …d6로 평소대로 둬요. cxb5 a6로 갬빗은 여전히 살아 있어요.' },
      { at: 8, san: 'b6', note: '폰을 돌려주고 a·b열이 열리는 것을 막아요.', reply: 'd6', ok: ['Qxb6', 'e6'], rnote: '…d6, …Qxb6, …g6, …Bg7. 압박은 줄지만 폰 수는 같아요.' },
      { at: 8, san: 'e3', note: 'b5 폰을 지키며 전개해요.', reply: 'g6', ok: ['axb5'], rnote: '…g6, …Bg7, …O-O 뒤 …axb5와 …Bb7로 d5를 노려요.' }
    ]
  },
  'benoni-b': {
    cont: [
      { san: 'Nd2', note: '나이트를 c4로 보내 d6을 노려요.' },
      { san: 'Na6', note: '나이트를 c7로 돌려 …b5를 받쳐요.' },
      { san: 'f3', note: 'e4를 받쳐요.' },
      { san: 'Nc7', note: '…b5를 준비해요.' },
      { san: 'a4', note: '…b5를 막아요.' },
      { san: 'b6', note: '…Ba6로 c4 나이트와 비숍을 바꿀 준비. …Rb8, …a6, …b5도 뒤따라요.' }
    ],
    dev: [
      { at: 12, san: 'f4', note: '가장 위험한 계열. e5 돌파를 노려요.', reply: 'Bg7', rnote: '…Bg7. 이어서 Bb5+가 오면 반드시 …Nfd7! 다른 수로 막으면 e5로 무너져요.' },
      { at: 6, san: 'dxe6', note: '중앙 폰을 스스로 바꿔 줬어요.', reply: 'fxe6', rnote: '…fxe6로 중앙 폰이 늘어요. …d5로 큰 중앙을 세워요.' },
      { at: 14, san: 'h3', note: '…Bg4 핀을 막는 현대 본선이에요.', reply: 'O-O', rnote: '…O-O. 그다음 …Re8, …a6, …Nbd7로 전개하고 …b5를 준비해요.' }
    ],
    trans: ['1.d4 Nf6 2.c4 e6 3.Nf3 c5 4.d5 순서로 가면 백의 f4 계열을 피할 수 있어요.']
  },
  'qid-b': {
    cont: [
      { san: 'f5', note: 'e4 칸을 꽉 잡아요.' },
      { san: 'b3', note: '비숍을 b2로 꺼내려 해요.' },
      { san: 'Bf6', note: '긴 대각선에서 퀸을 겨눠요.' },
      { san: 'Bb2', note: '대각선에서 맞서요.' },
      { san: 'd6', note: '…Nd7과 …e5(또는 …Qe7)를 준비해요.' }
    ],
    dev: [
      { at: 6, san: 'a3', note: '페트로시안 변화. …Bb4를 미리 막아요.', reply: 'Bb7', ok: ['Ba6', 'd5'], rnote: '…Bb7. Nc3에는 …d5로 중앙을 잡아요.' },
      { at: 6, san: 'Nc3', note: '님조 인디언과 섞인 자리가 돼요.', reply: 'Bb4', ok: ['Bb7'], rnote: '…Bb4로 핀을 걸고 …Bb7, …Ne4로 e4 칸을 지배해요.' }
    ],
    trans: ['백이 3.Nc3를 두면 님조 인디언 디펜스(3...Bb4)로 가요.']
  },
  'sveshnikov-b': {
    cont: [
      { san: 'a4', note: 'b5 폰을 흔들어 퀸 쪽 줄을 열어요.' },
      { san: 'bxa4', note: '폰을 잡아요. 백 룩이 되잡느라 한 수를 써요.' },
      { san: 'Rxa4', note: '룩이 a 파일로 나와요.' },
      { san: 'a5', note: 'a 폰을 a5에 세워 b4 칸을 지켜요. 백 나이트가 b4로 오지 못해요.' },
      { san: 'Bc4', note: '비숍이 d5 나이트를 받쳐요.' },
      { san: 'Rb8', note: '룩을 b 파일에 놓아 b2 폰을 노려요. 다음은 ...Kh8과 ...f5예요.' }
    ],
    dev: [
      { at: 10, san: 'Nf3', note: '나이트가 조용히 물러나요. 날카로운 싸움을 피하려는 수예요.', reply: 'Bb4', ok: ['Bc5'], rnote: '...Bb4로 c3 나이트를 묶어 e4 폰을 노려요. 그다음 캐슬링과 ...d5로 중앙을 열어요.' },
      { at: 10, san: 'Nf5', note: '나이트가 앞으로 나와 g7과 d6을 노리지만 받쳐 주는 기물이 없어요.', reply: 'd5', rnote: '...d5로 중앙을 쳐요. exd5 Bxf5 dxc6 bxc6로 기물을 하나씩 바꾸면 흑의 비숍과 중앙 폰이 활발해요.' },
      { at: 12, san: 'Nd5', note: '백 나이트가 Bg5 없이 바로 d5로 들어와요.', reply: 'Nxd5', rnote: '...Nxd5로 바꿔요. exd5 뒤 c6 나이트는 ...Nb8–d7이나 ...Ne7로 다시 자리를 잡아요.' },
      { at: 16, san: 'Bxf6', note: '백이 9.Nd5 대신 먼저 나이트를 잡아요.', reply: 'gxf6', wrong: { Qxf6: '퀸으로 잡으면 Nd5로 퀸이 쫓긴 뒤 Bxb5! 같은 희생이 통해 흑 킹이 위험해져요.' }, rnote: '...gxf6로 되잡아요. 폰은 망가져 보여도 비숍 둘과 ...f5 반격이 생겨요.' }
    ],
    trans: ['1.e4 c5 2.Nc3 Nc6 3.Nf3 Nf6 4.d4 cxd4 5.Nxd4 e5로 순서를 바꿔 와도 같은 자리예요.']
  },
  'taimanov-b': {
    cont: [
      { san: 'Nxc6', note: '백이 나이트를 바꿔요.' },
      { san: 'bxc6', note: '중앙 쪽으로 되잡아 d5 칸을 지켜요.' },
      { san: 'Nb6', note: '나이트가 b6로 들어와 a8 룩과 c8 비숍을 노려요.' },
      { san: 'Rb8', note: '룩이 피해요.' },
      { san: 'Nxc8', note: '백이 비숍을 잡아요.' },
      { san: 'Qxc8', note: '퀸으로 되잡아요. 백이 비숍 둘을 가졌지만 흑은 중앙 폰과 b 파일 룩으로 맞서요.' }
    ],
    dev: [
      { at: 10, san: 'Be3', note: '백이 비숍을 먼저 꺼내요. Qd2와 O-O-O로 공격하려는 모양이에요.', reply: 'a6', ok: ['Nf6'], rnote: '...a6로 b5 칸을 먼저 막아요. Qd2·O-O-O로 오면 ...Nf6, ...Bb4로 e4를 노려요.' },
      { at: 10, san: 'Ndb5', note: '나이트가 b5로 뛰어 퀸을 쫓아요.', reply: 'Qb8', wrong: { Qd8: '퀸이 d8로 돌아가면 Bf4로 c7·d6 칸을 노리는 수가 생겨 흑이 크게 불리해요. b8로 피해요.' }, rnote: '퀸이 b8로 피해 e5 칸을 계속 지켜요. 그다음 ...a6로 나이트를 쫓아요.' },
      { at: 14, san: 'Kh1', note: '백이 킹을 구석으로 옮겨 f4를 준비해요.', reply: 'Nxd4', ok: ['Be7'], rnote: '...Nxd4 Qxd4 뒤 ...Bc5로 퀸을 쫓으며 비숍을 활발하게 꺼내요.' },
      { at: 16, san: 'Nxc6', note: '백이 핀을 풀기 전에 나이트를 먼저 바꿔요.', reply: 'bxc6', ok: ['dxc6'], rnote: '...bxc6로 되잡아 d5 칸을 지켜요. ...dxc6도 좋은 수예요.' }
    ],
    trans: ['1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 e6 5.Nc3 Qc7로 와도 같은 자리예요.']
  },
  'acceldragon-b': {
    cont: [
      { san: 'h4', note: '백이 h 폰을 밀어 킹 쪽 공격을 시작해요.' },
      { san: 'a5', note: 'a 폰을 밀어 b3 비숍을 쫓을 준비를 해요.' },
      { san: 'h5', note: '백이 h 파일을 열려고 해요.' },
      { san: 'e5', note: '...e5로 d4 비숍을 쫓아 백 공격 기물을 물러나게 해요.' },
      { san: 'Be3', note: '비숍이 물러나요.' },
      { san: 'a4', note: 'b3 비숍을 쫓아요. 퀸 쪽에서 먼저 공격하는 쪽이 유리해요.' }
    ],
    dev: [
      { at: 6, san: 'Qxd4', note: '백이 퀸으로 되잡아요. 그런데 c6 나이트가 d4를 보고 있어요!', reply: 'Nxd4', rnote: '나이트로 퀸을 공짜로 잡아요. 상대가 지키는 기물을 잘못 셌어요.' },
      { at: 8, san: 'c4', note: '마로치 바인드예요. c4·e4 폰으로 d5를 막아 흑의 ...d5를 원천 봉쇄해요.', reply: 'Bg7', ok: ['Nf6', 'd6'], rnote: '...Bg7, ...Nf6, ...d6, ...O-O로 차분히 전개해요. ...Nxd4와 ...Be6, ...a5로 버티다가 ...b5나 ...f5로 깨뜨려요.' },
      { at: 12, san: 'f3', note: '백이 Bc4 대신 바로 f3를 둬요. Qd2와 O-O-O로 공격하려는 모양이에요.', reply: 'O-O', rnote: '캐슬링. 백이 Qd2로 오면 ...d5 한 수로 중앙을 열 수 있어요. ...d6를 두지 않은 덕분이에요.' }
    ],
    trans: ['1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Nc6로 순서를 바꿔 와도 같은 자리예요.']
  },
  'french-exch-b': {
    cont: [
      { san: 'h3', note: 'g4 비숍에게 물어봐요.' },
      { san: 'Bh5', note: '비숍이 물러나 핀을 유지해요.' },
      { san: 'Rfe1', note: '룩을 열린 e 파일에 놓아요.' },
      { san: 'Rfe8', note: '흑도 룩을 e 파일에 놓아요. e 파일을 두고 팽팽하게 맞서요.' }
    ],
    dev: [
      { at: 6, san: 'c4', note: '백이 c4로 d5를 쳐요. 폰이 바뀌면 고립 폰이 생길 수 있는 자리예요.', reply: 'Nf6', ok: ['Bb4+'], rnote: '...Nf6, ...Bb4+, ...O-O로 빠르게 기물을 꺼내요. 나중에 ...dxc4로 바꾸면 백의 d4 폰이 고립돼요.' },
      { at: 10, san: 'Qe2+', note: '백이 퀸으로 체크해요.', reply: 'Qe7', ok: ['Be7', 'Be6'], rnote: '...Qe7로 막아요. 퀸을 바꿔도 대칭 자리라 흑이 불리하지 않아요.' },
      { at: 12, san: 'Re1', note: '백이 Bg5 대신 룩부터 e 파일에 놓아요.', reply: 'Bg4', ok: ['Nc6', 'h6'], rnote: '...Bg4로 비숍을 꺼내 f3 나이트를 핀해요. e 파일의 룩끼리는 바꿔도 괜찮아요.' }
    ],
    trans: ['1.e4 e6 2.Nf3 d5 3.exd5 exd5 4.d4 Nf6로 와도 같은 자리예요.']
  },
  'french-tarr-b': {
    cont: [
      { san: 'h3', note: '...Bg4를 막아요.' },
      { san: 'Bf5', note: '비숍을 f5에 두어 d3와 c2 칸을 겨눠요.' },
      { san: 'Bd3', note: '백이 비숍을 맞세워요.' },
      { san: 'Qd7', note: '퀸이 f5 비숍을 받쳐요. 비숍을 바꾸면 퀸으로 되잡을 수 있어요.' }
    ],
    dev: [
      { at: 6, san: 'Ngf3', note: '백이 4.exd5 대신 나이트부터 꺼내요.', reply: 'Nc6', ok: ['cxd4', 'Nf6'], rnote: '...Nc6로 d4를 계속 압박해요. exd5 exd5로 오면 본선과 같은 모양이 돼요.' },
      { at: 8, san: 'Bb5+', note: '백이 비숍으로 체크해요.', reply: 'Bd7', ok: ['Nc6'], rnote: '...Bd7로 막아 비숍을 바꿔요. 흑은 기물을 편하게 꺼내요.' },
      { at: 10, san: 'Be2', note: '백이 비숍을 b5 대신 e2에 차분하게 놓아요.', reply: 'Be7', ok: ['Nf6', 'Bd6'], rnote: '...Be7, ...Nf6로 차분히 꺼내요. 백이 dxc5면 비숍으로 되잡아요.' },
      { at: 12, san: 'O-O', note: '백이 c5 폰을 잡지 않고 캐슬링부터 해요.', reply: 'cxd4', ok: ['Ne7'], rnote: '...cxd4로 바꿔요. Re1+면 ...Ne7로 막고 캐슬링하면 돼요.' }
    ],
    trans: ['1.e4 e6 2.d4 d5 3.Nd2 c5 4.Ngf3 Nc6 5.exd5 exd5 6.Bb5로 순서를 바꿔 와도 같은 자리예요.']
  },
  'caro-adv-b': {
    cont: [
      { san: 'Qd2', note: '백이 퀸을 꺼내 룩을 이어요.' },
      { san: 'O-O', note: '캐슬링으로 킹을 숨겨요.' },
      { san: 'b3', note: '백이 c4 나이트를 받쳐요.' },
      { san: 'b5', note: '폰으로 c4 나이트를 쫓아 퀸 쪽에서 공간을 넓혀요.' }
    ],
    dev: [
      { at: 6, san: 'Nc3', note: '백이 나이트를 c3로 꺼내요. g4로 비숍을 쫓으려는 준비예요.', reply: 'e6', rnote: '...e6로 받아요. 백이 g4로 비숍을 쫓으면 ...Bg6, 그다음 ...c5로 뿌리를 쳐요.' },
      { at: 6, san: 'h4', note: 'h 폰을 밀어 h5로 비숍을 쫓으려 해요.', reply: 'h5', ok: ['h6'], rnote: '...h5로 h 폰을 막아요. 이제 백이 g4로 비숍을 쫓기도 어려워져요.' },
      { at: 6, san: 'g4', note: '폰으로 바로 비숍을 쫓아요.', reply: 'Be4', ok: ['Bg6', 'Bd7'], rnote: '...Be4로 피해요. f3로 쫓으면 ...Bg6로 물러나고, 백 킹 쪽 폰만 헐거워져요.' },
      { at: 14, san: 'c3', note: '백이 c4 대신 c3로 d4를 받쳐요.', reply: 'Nc6', ok: ['Qb6'], rnote: '...Nc6로 d4를 한 번 더 노려요. 그다음 ...Be7과 캐슬링이에요.' }
    ],
    trans: ['5...Nd7 6.O-O Ne7 7.Be3 c5 순서로 와도 7수째에 같은 자리예요.']
  },
  'london-b': {
    cont: [
      { san: 'O-O', note: '백이 캐슬링해요.' },
      { san: 'Bb7', note: '비숍을 긴 대각선에 두어 e4 칸을 지켜요.' },
      { san: 'Ne5', note: '백 나이트가 e5에 자리 잡아요.' },
      { san: 'Ne7', note: '나이트를 e7로 돌려 ...Ng6나 ...Nf5로 옮길 준비를 해요. e5 나이트와 맞바꿀 수 있어요.' }
    ],
    dev: [
      { at: 6, san: 'Nf3', note: '백이 c3 대신 나이트를 먼저 꺼내요.', reply: 'Nc6', ok: ['e6'], rnote: '...Nc6로 d4를 더 압박해요. 백이 c3를 늦추면 ...Qb6로 b2를 노리기 좋아요.' },
      { at: 6, san: 'dxc5', note: '백이 c5 폰을 잡아요.', reply: 'e6', ok: ['Nc6'], rnote: '...e6로 비숍 길을 열어 ...Bxc5로 되찾아요. 백이 b4로 폰을 지키려 하면 ...a5로 흔들어요.' },
      { at: 8, san: 'Nf3', note: '백이 Nd2 대신 나이트를 f3로 꺼내요. b2를 지키는 기물이 없어요.', reply: 'Qb6', ok: ['e6'], rnote: '...Qb6로 비숍이 비운 b2를 노려요. Qb3로 막으면 ...c4로 퀸을 쫓아요.' },
      { at: 12, san: 'Bxd6', note: '백이 비숍을 바꿔요.', reply: 'Qxd6', wrong: { cxd4: '먼저 되잡아요. ...cxd4면 d6의 백 비숍이 살아남아 기물 하나를 잃어요.' }, rnote: '퀸으로 되잡아요. 런던의 좋은 비숍이 사라져 흑이 편해요.' }
    ],
    trans: ['1.d4 Nf6 2.Bf4 d5 3.e3 c5로 순서를 바꿔 와도 같은 자리예요.']
  },
  'catalan-b': {
    cont: [
      { san: 'Qc1', note: '백 퀸이 c1로 피해 c 파일을 지켜요.' },
      { san: 'Nbd7', note: '나이트를 꺼내요. ...c5를 준비해요.' },
      { san: 'Ba5', note: '백 비숍이 c7 폰을 노려요.' },
      { san: 'Ra7', note: '룩으로 c7을 지켜요. 이 룩은 나중에 d7이나 c7로 옮겨 쓸 수 있어요.' }
    ],
    dev: [
      { at: 12, san: 'Ne5', note: '나이트가 e5로 뛰어 c6 칸과 긴 대각선을 노려요.', reply: 'Nc6', ok: ['c5'], rnote: '...Nc6로 바로 맞서요. Bxc6 bxc6 Nxc6면 ...Qe8로 나이트를 잡으러 가요.' },
      { at: 12, san: 'Qa4', note: '백 퀸이 a4로 나와 c4 폰을 되찾으려 해요.', reply: 'a6', rnote: '...a6, ...b5로 퀸을 쫓아요. Qxc4 b5 Qc2 Bb7로 본선과 비슷해져요.' },
      { at: 14, san: 'a4', note: '백이 퀸으로 되잡기 전에 a4로 ...b5를 막아요.', reply: 'Bd7', ok: ['Nc6'], rnote: '...Bd7로 ...Bc6를 준비해 g2 비숍과 맞서요. 백이 Qxc4로 되찾으면 ...Bc6예요.' },
      { at: 18, san: 'Bf4', note: '백 비숍이 f4로 나와 c7을 노려요.', reply: 'Bd6', ok: ['Nd5', 'Nc6'], rnote: '...Bd6로 f4 비숍과 맞세워요. 바꾸면 c7 폰을 노리는 기물이 사라져요.' }
    ],
    trans: ['1.d4 d5 2.c4 e6 3.Nf3 Nf6 4.g3 Be7 5.Bg2 O-O 6.O-O dxc4로 와도 같은 자리예요.']
  },
  'tromp-w': {
    cont: [
      { san: 'Be7', note: '흑이 비숍을 꺼내 캐슬링을 준비해요.' },
      { san: 'Qe2', note: '퀸을 e2에 두어 e4를 받칠 준비를 해요.' },
      { san: 'O-O', note: '흑도 캐슬링해요.' },
      { san: 'Rfe1', note: '룩을 e 파일로 보내요. 다음은 e4로 중앙을 열어요.' }
    ],
    dev: [
      { at: 3, san: 'e6', note: '흑이 나이트를 옮기지 않고 ...e6로 받아요.', reply: 'e4', ok: ['Nd2', 'Nf3'], rnote: '중앙에 e4를 놓아요. ...h6면 Bxf6로 바꾸고 Nc3·Nf3로 빠르게 전개해요.' },
      { at: 3, san: 'c5', note: '흑이 바로 d4를 쳐요.', reply: 'd5', ok: ['Bxf6'], rnote: 'd5로 공간을 잡아요. ...Ne4로 비숍을 쫓으면 h4로 받치거나 Bf4로 물려요.' },
      { at: 5, san: 'c5', note: '흑이 ...d5 대신 ...c5로 d4를 쳐요.', reply: 'f3', ok: ['d5'], rnote: 'f3로 나이트를 쫓아요. ...Qa5+면 c3로 막고, ...Nf6면 d5나 dxc5로 중앙을 잡아요.' },
      { at: 9, san: 'Qb6', note: '흑 퀸이 비숍이 비운 b2를 노려요.', reply: 'Bxe4', ok: ['Ne2'], rnote: 'Bxe4 dxe4로 나이트를 먼저 없애요. 그다음 Nc3로 약해진 e4 폰을 노리면 백이 편해요.' }
    ],
    trans: ['1.d4 Nf6 2.Bg5 d5 3.e3 Ne4 4.Bf4로 와도 비슷한 런던 모양이 돼요.']
  }
};
/*EXTRA_END*/
