# 모션 원칙

값은 CSS 토큰(`css/tokens.css`)과 JS 프리셋(`recipes/core/motion.ts`)에서만 고른다. 컴포넌트에 숫자를 직접 쓰지 않는다.
여기에 없는 새 패턴이 필요해지면 **같은 변경에서 이 문서와 토큰에 올린다.**

## 1. 스프링 프리셋 (CSS ↔ JS가 같은 숫자)

| 이름 | 강성/감쇠 | 용도 | CSS | JS |
|---|---|---|---|---|
| tap | 600 / 30 | 누르는 반응, 작은 버튼. 빠르고 거의 안 튄다 | `--tl-spring-tap` | `SPRING.tap` |
| swap | 500 / 32 | 글자·숫자가 밀려 바뀔 때, 옆에서 미끄러져 들어오고 나갈 때 | `--tl-spring-swap` | `SPRING.swap` |
| list | 420 / 34 | 목록 항목이 나타나고 자리를 옮길 때 | `--tl-spring-list` | `SPRING.list` |
| sheet | 380 / 38 | 시트·펼침 상자 같은 큰 덩어리. 느리고 단단하다 | `--tl-spring-sheet` | `SPRING.sheet` |
| bounce | 600 / 22 | 체크·`+` 같은 작은 요소가 통통 | `--tl-spring-bounce` | `SPRING.bounce` |

CSS에는 스프링이 없어서 `linear()`로 스텝 응답을 근사한다(`bun run springs`가 같은 방정식으로 생성). `-duration` 변수가 정착 시간이다:
`transition: transform var(--tl-spring-tap-duration) var(--tl-spring-tap);`. `linear()`를 모르는 구형 브라우저는 cubic-bezier 근사값을 쓴다.

기타: `--tl-duration-fast/base/slow`(120/200/320ms) + `--tl-ease-out`(일반 전환), `--tl-duration-crossfade`(280ms), `--tl-stagger-step`(70ms)·`--tl-stagger-cap`(5), `--tl-rise-distance`(12px).

## 2. 겹치지 않는다
나가는 움직임이 끝난 뒤 들어오는 움직임이 시작된다 — **같은 항목들의 순서가 바뀔 때**(정렬 토글: 이전 줄이 사라지고 새 줄이 차례로).
반대로 **뼈대 ↔ 내용은 겹쳐서** 교차 페이드한다(안 그러면 둘 다 투명한 순간 = 깜빡임). 둘을 헷갈리지 않는다:

| 상황 | 방식 |
|---|---|
| 같은 줄들이 다른 순서로 | 나가고 → 들어오기(`wait`) + `stagger` |
| 뼈대 → 내용 | 동시에 겹쳐서 교차 페이드(`popLayout`/`.tl-swap`) |

## 3. 등장은 위치만, 불투명도는 한 곳에서
블록·카드의 `stagger` 등장은 아래에서 위로 떠오르기(`translateY`)만 한다(`.tl-reveal`, `Reveal`). 불투명도는 교차 페이드가 맡는다.
`stagger(i, step, cap)`: 첫 항목은 바로, 상한이 있어 목록이 길어도 총 시간이 늘지 않는다.

## 4. 높이 여닫기
- 긴 목록은 열린 높이 전체가 아니라 **화면에 보이는 만큼(`cap`)** 만 움직이고 끝나면 제한을 푼다(3000px을 0.4초에 늘리면 한 프레임에 끝나 툭 튀어나온다).
- `overflow:hidden`은 **움직이는 동안만**. 항상 걸면 알약 테두리·진화 배지가 잘리고 `position:sticky`가 갇힌다.
- 접기 버튼보다 "맨 위로"를 우선한다. 접어야 한다면 먼저 블록 맨 위로 스크롤하고, 스크롤이 끝나기를 기다린 뒤 접는다(문서가 줄면 진행 중인 smooth 스크롤이 끊긴다).
- **닫힐 때 `overflow:hidden`은 곧바로** 걸고(`overflow 0s`), `visibility`만 끝난 뒤에 숨긴다. 끝난 뒤에 거는(지연 전환) 구현은 줄어드는 상자 밖으로 안쪽 글자가 남아 잔상처럼 보인다(측정: 상자 높이 125→1px인데 항목 아래끝은 그대로, 넘침 설정은 `visible`). 열릴 때만 끝난 뒤 `visible`로 푼다.
- `popLayout`은 목록 항목 교체와 뼈대 교차 페이드에만. 접기·펼치기에 쓰면 사라지는 항목이 겹쳐 잔상이 생긴다.

## 5. 접근성·기본기
- 움직임 줄이기(`prefers-reduced-motion`)를 지킨다: CSS는 `motion.css` 맨 아래가 처리하고, 모션 라이브러리는 루트에 `MotionConfig reduced-motion="user"`, 스크롤은 `smoothScrollTo`.
- 처음 그릴 때는 움직이지 않는다(`:initial="false"`) — 사용자의 동작이 일으킨 변화만 움직인다. 단, 첫 등장 연출이 필요한 목록에는 쓰지 않는다(자식 `initial`이 무시된다).
- 누를 수 있는 것은 손가락 커서, 비활성은 `not-allowed`, 키보드 포커스 링 유지(`base.css`).
- 불투명도를 CSS 클래스로 주는 요소를 같은 요소에서 모션의 `opacity`로 움직이지 않는다(인라인 값이 클래스를 덮는다).

## 6. 어디에 무엇이 있나
CSS: `css/motion.css`(클래스), `css/tokens.css`(토큰). 코드: `recipes/core/motion.ts`, `recipes/vue/*`. 확인: `docs/verifying-motion.md`, 프리뷰 "모션 & 로딩".
