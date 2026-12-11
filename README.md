# @tyange-labs/design-system

tyange-labs 프로젝트들이 공유하는 디자인 토큰. 미니멀 뉴트럴 톤, 라이트/다크 겸용,
React·Vue·Solid·Tailwind 유무와 무관하게 순수 CSS 커스텀 프로퍼티로 배포한다.

**토큰 레이어 + 모션·로딩 UX 패턴(0.2).** Base UI(React)/Reka UI(Vue)/Kobalte(Solid) 기반
컴포넌트 패키지는 아직 없다 — 대신 CSS 프리미티브(`css/motion.css`)와 복사용 레시피(`recipes/`)가 있다. 배경과 근거는 `docs/decisions.md` 참고.

## 설치

```bash
bun add "github:tyange-labs/design-system"
```

## 빠른 시작

Tailwind v4 프로젝트:

```css
@import "tailwindcss";
@import "@tyange-labs/design-system/tokens.css";
@import "@tyange-labs/design-system/dark.css";
@import "@tyange-labs/design-system/theme.css";
```

Tailwind 없는 프로젝트(gotolib 등):

```css
@import "@tyange-labs/design-system/tokens.css";
@import "@tyange-labs/design-system/dark-auto.css";
```

스택별 자세한 적용법은 `docs/adoption.md`, **UX 패턴(첫 로딩·뼈대·교차 페이드·플로팅 버튼·접기·미리 받기·IME 안전 버튼)은 `docs/ux-patterns.md`**, 토큰 이름과 용도는 `docs/tokens.md`,
**아이콘은 이모지가 아니라 lucide(`docs/icons.md`)**, 영상 보기 화면은 `docs/video-playback.md`,
설계 근거는 `docs/decisions.md`를 참고한다.

## 미리보기

```bash
bun run preview   # preview/index.html을 로컬 서버로 띄움
```

전체 색상/타이포/간격/라디우스/그림자 토큰과 라이트·다크 토글을 한 화면에서 확인한다.
색을 바꿀 때 이 페이지가 1차 판정 지점이다.

## 검증

```bash
bun run contrast   # 색 대비 + 뼈대 가시성 + 유리 위 글자
bun run test       # recipes/core 단위 테스트 (bun:test)
bun run springs    # 스프링 프리셋 → CSS linear() 값 (tokens.css에 옮김)
```

시맨틱 fg/bg 조합의 WCAG 대비를 라이트·다크 양쪽에서 검사한다. 색을 바꾸면
반드시 통과시키고 나서 `css/tokens.css`·`css/dark.css`·`css/dark-auto.css`에도
같은 값을 반영한다(지금은 `scripts/contrast.ts`가 진실원천, CSS는 수동 동기화).

## 저장소 구조

```
css/       배포되는 CSS (tokens/dark/dark-auto/theme/base/motion/index)
docs/      토큰 계약, 적용 가이드, 설계 결정, UX 패턴 카탈로그(ux-patterns/motion/loading/verifying-motion), 아이콘(icons), 영상 보기(video-playback)
recipes/   복사해서 쓰는 코드: core(프레임워크 무관 TS + 테스트) · vue(motion-v 컴포넌트)
preview/   전 토큰·모션 렌더링 페이지 (오라클)
scripts/   contrast.ts (WCAG 대비 + 뼈대 가시성 + 유리 글자 대비), springs.ts (스프링 → CSS linear())
```
