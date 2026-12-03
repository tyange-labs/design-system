# UX 패턴 카탈로그

**진입점.** "이런 걸 만들고 싶다"에서 시작해 어떤 CSS 클래스·복사 코드·원칙 문서를 쓸지 찾는다. 전부 poketry-web
(`tyange-labs/poketry-web`)에서 실제 폰·데스크톱으로 확인하며 다듬은 것이다 — 구현 전체가 필요하면 그 저장소가 참조 구현이다.

준비(한 번): 앱에 `tokens.css` + `dark.css` + `motion.css` (+ 선택 `base.css`)를 임포트한다(`docs/adoption.md`).
코드가 필요한 패턴은 `recipes/`를 앱의 `src/ux/`로 복사한다(`recipes/README.md`).

| 하고 싶은 것 | CSS (프레임워크 무관) | 복사 코드 (`recipes/`) | 자세히 |
|---|---|---|---|
| 첫 화면이 뚝뚝 끊기지 않게 | `.tl-swap` + `.tl-skeleton` + `.tl-reveal` | `useBooted` · `CrossfadeSwap` · `Reveal` | [loading.md](loading.md) §1 |
| 일부만 기다릴 때(결과 영역) | `.tl-skeleton` | `SkeletonRows` · `CrossfadeSwap` | loading.md §2 |
| 서버가 정하는 순서 바꾸기(정렬 토글) 즉시 반응 | — | `core/keyedCache` · `SwapList` | loading.md §3 · 아래 "순서가 바뀌는 목록" |
| 접기/펼치기 | `.tl-fold` | `Fold`(긴 목록) | motion.md §4 |
| 긴 화면에서 맨 위로 | `.tl-fab--icon .tl-glass` | `ScrollTopButton` | 아래 "맨 위로 버튼" |
| 바 없이 떠 있는 버튼(liquid glass 느낌) | `.tl-fab-dock` `.tl-fab` `.tl-glass` `.tl-press` | `FloatingActionButton` | 아래 "플로팅 버튼" |
| 누르는 느낌 | `.tl-press` | `while-tap` + `SPRING.tap` | motion.md §1 |
| 한글 입력 중에도 한 번에 눌리는 버튼 | — | `core/press` | 아래 "입력칸 옆 버튼" |
| 비활성 버튼 | `base.css`의 커서 규칙 | `core/press`(비활성 건너뜀) | 아래 "비활성 버튼" |
| 카드·블록이 차례로 떠오르며 등장 | `.tl-reveal` + `style="--tl-i: n"` | `Reveal` | motion.md §3 |
| 빠른 스프링 느낌의 전환(CSS만) | `--tl-spring-*` | `core/motion`의 `SPRING` | motion.md §1 |
| 움직임 줄이기 설정 존중 | `motion.css` 맨 아래 | `prefersReducedMotion` · `smoothScrollTo` | motion.md §5 |

## 패턴별 요점

### 첫 로딩 — 전체 뼈대 하나 → 교차 페이드 한 번
- 도감·첫 분석 같은 **첫 화면에 필요한 것이 모두 올 때까지** 화면 전체를 뼈대 하나로 덮고(`useBooted`), 준비되면 교차 페이드 한 번으로 바꾼다.
  일부(엔트리)만 먼저 나타나고 나머지가 뒤따르면 단계마다 화면이 바뀌어 끊겨 보인다.
- 뼈대는 실제 UI의 겉모양(카드 + 테두리)을 그대로 두고 안쪽만 `.tl-skeleton`으로 채운다. 너무 옅으면 "빈 화면"으로 느껴진다(대비는 `bun run contrast`가 검사).
- 첫 페인트 전에도 앱과 같은 바탕색이어야 한다: `index.html`에 `<style>html{background:#fafafa}@media(prefers-color-scheme:dark){html{background:#0a0a0a}}</style>`(앱의 `--tl-bg`와 같은 값).

### 교차 페이드 vs 순서대로(wait)
뼈대가 사라진 뒤에 내용이 나타나게(`mode="wait"`) 하면 그 사이 둘 다 안 보이는 순간이 생겨 **깜빡인다**. 항상 겹쳐서 같은 시간(`--tl-duration-crossfade`) 반대로 움직이게 한다.
불투명도는 이 교차 페이드 한 곳에서만 움직이고, 안의 블록은 `.tl-reveal`/`Reveal`로 **위치만** 떠오른다.

### 순서가 바뀌는 목록 (정렬 토글)
- 이전 줄이 먼저 사라지고(wait, 0.12초) 새 줄이 위에서부터 `stagger`로 차례로 나타난다 — 겹치면 잔상이 생겨 UI가 깨진다(`SwapList`).
- 서버가 순서를 정하면 기다림이 생긴다. 결과가 오자마자 **반대 정렬을 미리 받아 둔다**(`keyedCache.prefetch`) → 토글이 약 0.2초에 끝난다. 미리 받아 둔 게 없으면 줄이 곧바로 사라지고 `SkeletonRows`가 깜빡인다(눌렀다는 반응이 즉시 보이도록).
- 정렬 규칙은 서버에만 둔다(화면은 표시만) — 순서를 클라이언트가 다시 계산하지 않는다.

### 접기/펼치기
- 긴 목록은 처음 N개만 보이고 "더 보기"로 펼친다. 펼친 뒤에는 **다시 접는 버튼을 두지 않고** "맨 위로" 버튼을 둔다(긴 화면 아래에서 접기는 스크롤을 잃는다). 닫아야 하면 "블록 맨 위로 스크롤 → 스크롤이 끝나기를 기다림 → 접기" 순서를 지킨다.
- 처음부터 펼쳐 두는 화면(보완 상세)은 "더 보기"와 안쪽의 맨 위로 버튼을 모두 없애고 화면 전체에 맨 위로 버튼을 **하나만** 둔다.
- 높이는 "보이는 만큼"만 움직인다(`Fold`의 `cap`). CSS판 `.tl-fold`는 `overflow:hidden`을 움직이는 동안만 걸고 끝나면 푼다(테두리·sticky 보호).

### 맨 위로 버튼
- 맨 위 근처(기본 160px)가 보이는 동안은 숨긴다(돌아갈 곳이 바로 거기). 자리는 늘 차지해서 나타나고 사라져도 아래 내용이 밀리지 않는다.
- `window.scrollTo({behavior})`를 직접 쓰지 않고 `smoothScrollTo`(움직임 줄이기면 즉시 이동).

### 플로팅 버튼 (바 없이 떠 있는 유리 알약)
- 하단 전체 너비 바 대신 가운데에 떠 있는 알약. `.tl-fab-dock`(자리) + `.tl-fab .tl-glass .tl-press`(버튼). 아이콘 + 짧은 라벨("포켓몬 찾기").
- 눈에 덜 띄는 톤(강한 액센트 배경 금지) — 화면의 주인공은 내용이다. 하단 여백은 버튼 높이만큼만(약 `6rem + safe-area`) 줘서 푸터 아래가 휑하지 않게 한다.
- 굴절(liquid glass)은 CSS로 낼 수 없다. 흐림·채도·윗가장자리 빛으로 근사한다. 글자 대비는 바탕·표면 위에서만 보증한다.

### 입력칸 옆 버튼 (한글 조합 중 첫 클릭)
증상: 한글로 검색하고 "추가"를 누르면 첫 클릭이 헛돈다. 원인(콘솔 로그로 확인): 조합 중에 버튼을 누르면 브라우저가 그 첫 누름을 **조합 확정**에 써 버려
`pointerdown`·`mousedown`·`click`이 오지 않고 `pointerup`만 온다. `mousedown`을 막거나 입력을 즉시 반영해도 못 막는다. 그래서 버튼은 `core/press`로 **`pointerup`에서 처리**한다.
입력칸은 `v-model`(조합 중에는 반영을 미룬다) 대신 `:value` + `@input`으로 조합 중에도 즉시 반영한다(목록이 누르는 순간 바뀌지 않게).

### 비활성 버튼
- 비활성(`disabled`)은 `click`만 막히고 `pointerup`은 그대로 온다 → `press`는 비활성이면 건너뛴다. 앱 쪽 동작도 "이미 있거나 가득 차면 즉시 반환"으로 이중으로 막는다(스크롤 같은 부수효과까지).
- 커서: 활성은 손가락, 비활성은 `not-allowed`(`base.css`). 비활성을 안 정하면 글자 위에서 텍스트(I빔) 커서가 된다.

### 그 밖에 poketry-web에 있는 참조 구현(복사용으로 뽑지는 않았다)
- 아래에서 올라오는 바텀 시트(드래그로 닫기, 데스크톱에서는 가운데 시트): `src/pages/HomePage.vue`
- 알약 → 엔트리 칸으로 날아가는 연출(도착점을 매 프레임 다시 읽어 스크롤을 따라감): `src/flight.ts`, `FlightLayer.vue`
- 숫자·글자 위아래 롤링 교체(`AnimatePresence mode="popLayout"` + `y:±18`, `SPRING.swap`): `src/components/AnimatedNumber.vue`, `HomePage.vue`의 복사 버튼
- 데스크톱 = 모바일 한 열의 확장: 최대 폭 32rem 가운데 정렬, 시트·플로팅 버튼도 같은 폭 기준(별도 2열 레이아웃을 만들지 않는다)

## 새 화면을 만들 때 체크리스트
1. 첫 화면에 필요한 것을 모두 `booted`로 묶었는가 (일부만 먼저 보이지 않는가)
2. 뼈대가 실제 UI와 같은 배치·높이이고, 바탕 위에서 보이는가
3. 뼈대 ↔ 내용이 겹쳐서 교차 페이드하는가 (둘 다 투명한 프레임이 없는가 — `docs/verifying-motion.md`로 잰다)
4. 블록별 등장이 위치만 움직이는가
5. 서버를 기다리는 토글에 미리 받기 + 뼈대가 있는가
6. 비활성·키보드·움직임 줄이기가 지켜지는가
7. 폰에서만 생기는 문제(터치·한글 입력기·키보드)는 데스크톱 확인으로 대신하지 않았는가 — 확인하지 못했으면 그렇게 보고한다
