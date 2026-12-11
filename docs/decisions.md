# 설계 결정

## 왜 `--tl-` 접두사, 그리고 Tailwind 브리지도 `tl-` 네임스페이스인가

원시/시맨틱 CSS 변수(`--tl-bg`, `--tl-accent` …)뿐 아니라, `css/theme.css`가 Tailwind에
노출하는 유틸리티 이름(`--color-tl-*`, `--font-tl-*`, `--radius-tl-*` …)도 전부 `tl-`
접두사를 쓴다. 처음엔 `--color-accent`, `--color-success`처럼 접두사 없는 이름으로
`@theme inline`을 짰는데, daisyUI 5(tyange-blog가 사용 중)가 **자신의 테마 슬롯으로
이미 그 이름들을 쓴다** — `--color-primary`, `--color-accent`, `--color-neutral`,
`--color-success`, `--color-warning`, `--color-error`, `--color-base-100/200/300`,
`--color-base-content`. 이 상태에서 `theme.css`를 daisyUI 적용 앱에 얹으면 값이
서로 덮어써진다. Nuxt UI(tyange-cms)는 `--ui-*`를 쓰므로 직접 충돌은 없지만, 앞으로
어떤 라이브러리를 더 얹을지 모르니 원칙을 하나로 통일했다 — **DS가 노출하는 모든
이름은 예외 없이 네임스페이스를 가진다.**

결과 유틸리티는 `bg-tl-accent`, `text-tl-fg-muted`, `rounded-tl-md`처럼 약간 길어지지만,
어떤 UI 라이브러리를 앱에 얹어도 절대 충돌하지 않는다는 보장과 바꾼 것이다.

## 왜 DS 안에서 Tailwind 유틸리티 클래스를 쓰지 않는가

1. gotolib(SolidJS)에는 Tailwind가 아예 없다 — 유틸리티 클래스를 써봐야 스타일이
   적용되지 않는다.
2. Tailwind v4는 기본적으로 `node_modules`를 스캔하지 않는다(공식 문서: gitignore
   대상·node_modules·바이너리·CSS 파일·락파일 제외). git 의존성으로 설치된 DS 안의
   유틸리티 클래스는 소비자가 `@source "../node_modules/@tyange-labs/design-system"`을
   직접 추가하지 않는 한 생성되지 않는다. 6개 앱 전부에 그 설정을 요구하는 대신,
   애초에 순수 CSS로 배포해 이 문제를 없앤다.

## 왜 `@theme` 블록을 `theme.css` 한 파일에만 격리하는가

`@theme`는 Tailwind가 처리하는 at-rule이다. Tailwind가 없는 파이프라인(PostCSS 없이
그냥 CSS로 로드하는 경우)에서는 파싱 에러 없이 **조용히 무시**된다 — 즉 gotolib에서
`theme.css`를 실수로 임포트해도 에러는 안 나지만 아무 효과도 없다. 에러 없이 조용히
안 먹는 것은 에러가 나는 것보다 나쁘다(왜 안 먹는지 디버깅하기 어렵다). 그래서
`@theme`가 들어간 파일은 `theme.css` 하나로 격리하고, "Tailwind 없는 앱은 이 파일을
임포트하지 않는다"를 문서(`docs/adoption.md`)에 명시한다. `tokens.css`/`dark.css`/
`dark-auto.css`/`base.css`는 순수 CSS만 담아 어떤 파이프라인에서도 안전하게 동작한다.

## 왜 `package.json`의 CSS 서브패스가 전부 평범한 문자열인가

```json
"./tokens.css": "./css/tokens.css"
```

`{ "import": "./css/tokens.css" }`처럼 조건부 객체로 쓰지 않는다. Tailwind가 CSS
`@import`를 resolve할 때 쓰는 리졸버는 `style` 조건만 인식하고 `import`/`default`
조건은 보지 않는다. `exports` 필드가 존재하는 순간 목록에 없는 서브패스는 강제
차단되므로, 조건부 객체로 썼다가 `style` 조건을 빠뜨리면 **모든 Tailwind 소비자에서
CSS import가 깨진다.** 평범한 문자열이면 조건과 무관하게 항상 resolve된다.

## 왜 폰트 파일을 DS가 갖지 않는가

tyange-dev·tyange-blog가 이미 각자 Pretendard subset을 self-host하고 있다. 폰트
파일을 상대 경로 `url()`로 CSS에 박아 배포하면 Vite/Next/Nuxt마다 rebase 방식이
달라 깨지기 쉽다. 대신 `--tl-font-sans` 변수(Pretendard Variable → 시스템 폴백)만
제공하고, 실제 폰트 로딩(self-host 또는 CDN)은 각 앱의 기존 방식을 그대로 쓰게
`docs/adoption.md`에서 안내한다.

## 왜 모션·로딩 UX를 "컴포넌트 패키지"가 아니라 CSS 프리미티브 + 복사용 레시피로 두는가

poketry-web에서 다듬은 패턴(뼈대, 교차 페이드, 차례로 떠오름, 플로팅 유리 버튼, 접기, 미리 받기, IME 안전 누름)을 디자인 시스템으로 옮길 때 선택지가 셋이었다.

1. **컴포넌트 패키지**(Vue/React/Solid 각각): 빌드·`dist/` 커밋·peerDependencies를 먼저 풀어야 하고(아래 "다음 단계" 목록), 소비 앱 6개의 스택이 다르다. 이 패턴들은 아직 한 앱에서만 검증됐다 — 추상화가 이르다.
2. **CSS 프리미티브**(`css/motion.css`): 상태가 필요 없는 것(뼈대·유리·플로팅 버튼·교차 페이드·접기·누름·등장)은 CSS만으로 된다. 빌드 없음, Tailwind 불필요, 어떤 프레임워크에서도 동작. → **채택.**
3. **복사용 레시피**(`recipes/`): 상태·모션 라이브러리·요청 관리가 필요한 것(`useBooted`, `keyedCache`, `press`, `SwapList`)은 코드를 복사해 앱이 소유한다. 패키지 의존이 없어 앱마다 모션 라이브러리 버전을 따로 쓸 수 있다. → **채택.**

그래서 DS는 **값(토큰) + 클래스(CSS) + 복사 코드(레시피) + 이유(문서)** 로 구성한다. 컴포넌트 패키지는 두 번째 앱에서 같은 패턴이 검증되면 그때 `recipes/`에서 승격한다.

## 왜 스프링을 CSS `linear()`로 근사하는가
CSS에는 스프링이 없지만, 스프링의 스텝 응답을 `linear()` 점 목록으로 샘플링하면 모션 라이브러리 없이도 같은 움직임을 낼 수 있다. `scripts/springs.ts`가 JS 프리셋(`SPRING`)과 같은 강성·감쇠 숫자로
점을 생성하므로 CSS와 JS의 느낌이 어긋나지 않는다. `linear()`(Chrome 113+·Safari 17.2+·Firefox 112+)를 모르는 브라우저를 위해 `@supports` 밖에 cubic-bezier 근사값을 둔다.
손으로 곡선을 고르지 않는 이유: 같은 이름("tap")이 CSS와 JS에서 다른 느낌이 되는 것을 막기 위해서다.

## 왜 뼈대 ↔ 내용은 겹쳐서 교차 페이드하는가 (그리고 블록 등장은 위치만)
처음엔 "뼈대가 먼저 사라지고(`wait`, 0.15초) 내용이 위에서부터 불투명도·위치로 차례로 나타나게" 했다. 사용자 녹화를 프레임으로 풀어 보니 그 사이 뼈대도 내용도 안 보이는
구간이 있어 깜빡였다(카드 불투명도 0인 프레임). 그래서 (1) 뼈대와 내용을 겹쳐 같은 시간 반대로 움직이고(합 ≈ 1을 프레임 단위로 확인), (2) 블록별 등장은 위치만 움직이게 했다.
CSS판 `.tl-swap`은 둘 다 한 칸에 겹쳐 렌더링해(grid stacking) 같은 결과를 낸다. 뼈대가 내용보다 크면 그만큼 빈 공간이 남으므로 뼈대는 내용보다 낮게 잡는다.

## 왜 뼈대 색에 대비 하한(1.15:1)을 두는가
옅은 뼈대(바탕과 거의 같은 색)는 로딩 첫 단계가 "빈 화면"으로 보이게 해서 단계마다 화면이 바뀌는 느낌(끊김)을 키웠다. 글자 대비(WCAG)가 아니라 "보여야 한다"는 요구라서 별도 하한을
두고 `scripts/contrast.ts`가 라이트·다크 양쪽의 바탕·표면 위에서 검사한다(실제 사례 값 1.24는 통과, 1.05는 실패).

## 왜 버튼을 `click`이 아니라 `pointerup`으로 처리하는 레시피를 두는가
한글 입력 중에 입력칸 밖의 버튼을 누르면 브라우저가 첫 누름을 조합 확정에 써서 `pointerup`만 도착한다(콘솔 로그로 확인, `docs/ux-patterns.md`). `mousedown` 막기·입력 즉시 반영으로는 못 막는다.
비활성 버튼은 `pointerup`도 받으므로 핸들러가 직접 건너뛰어야 한다. 이 둘을 한 곳(`recipes/core/press.ts`)에 두어 앱마다 다시 겪지 않게 한다.

## 왜 아이콘에 이모지가 아니라 lucide 를 쓰는가
- 이모지·유니코드 기호는 기기·앱·브라우저마다 그림과 크기가 달라(아이폰·안드로이드·Firefox) 줄마다 높이가 어긋나고, 글자색·굵기를 맞출 수 없다. 일부 기호(▶ ⏸ ✕)는 환경에 따라 이모지 그림으로 바뀌어 나온다.
- 비교(2026-12-11, npm 주간 다운로드): lucide-react 1.5억 ≫ react-icons 1,231만 > Phosphor 866만 > Radix 807만 > Heroicons 645만 > Tabler 583만. 이미 tyange-money·poketry-web 이 `@lucide/vue` 를 쓴다. 모양이 한 세트로 일관된다.
- Vue 는 `lucide-vue-next` 가 deprecated 라 `@lucide/vue`. 이름은 버전마다 바뀌므로(`Music` → 1.89 에 없음) 쓰기 전에 타입 검사로 확인한다. 자세히는 `docs/icons.md`.

## 다음 단계(컴포넌트 패키지)를 위해 미리 적어두는 것

이번 1차는 토큰 레이어만 다루지만, 나중에 Base UI(React) / Reka UI(Vue) /
Kobalte(Solid) 기반 컴포넌트를 이 저장소에 추가할 때 반드시 다시 검토해야 할
사항들이다(설계 조사에서 확인됨, 아직 미착수):

- **git 의존성은 서브디렉토리를 지정할 수 없다** (Bun 포함) — 저장소 자체가 곧
  배포되는 패키지여야 한다. 지금의 "저장소 루트 = 패키지" 구조를 유지할 것.
- **`bun install`은 git 의존성의 `prepare` 스크립트를 신뢰성 있게 빌드해주지
  않는다**(devDependencies가 먼저 설치되지 않는 버그가 열려 있음). 컴포넌트에
  빌드가 필요해지면 **`dist/`를 커밋**하고 CI에 `git diff --exit-code -- dist/`
  같은 신선도 게이트를 두는 방식을 검토할 것 — 설치 시점 빌드에 의존하지 말 것.
- **Solid 컴포넌트는 컴파일된 DOM 산출물이 아니라 JSX를 보존한 채 `solid` export
  조건으로 배포**해야 한다(Kobalte가 이 방식). 그래야 소비자의 `vite-plugin-solid`가
  자기 환경에 맞게 컴파일한다.
- **React 컴포넌트가 `"use client"`를 쓴다면 번들러가 지시어를 지워버리지 않는지
  확인**할 것(Next 16 `output: "export"`를 쓰는 tyange-dev가 소비자이므로).
- **peerDependencies는 전부 optional로 선언**해 React 전용 소비자가 Vue/Solid를
  같이 설치하지 않게 할 것.
