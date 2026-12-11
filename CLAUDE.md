# CLAUDE.md

tyange-labs 프로젝트 6개(gotolib · lovelog · palim · tyange-blog · tyange-cms ·
tyange-dev)가 공유하는 디자인 시스템. 범위는 **토큰 레이어 + 모션·로딩 UX 패턴**이다
(CSS 프리미티브 `css/motion.css` + 복사용 레시피 `recipes/`). 컴포넌트
패키지(Base UI/Reka UI/Kobalte)는 아직 없다 — 시작하기 전에 `docs/decisions.md`의
"다음 단계를 위해 미리 적어두는 것" 섹션을 반드시 읽는다.

## UX 요청이 오면 (에이전트 지침)

"로딩이 끊겨 보인다", "스켈레톤 넣어줘", "정렬 토글이 느리다", "플로팅 버튼", "맨 위로 버튼", "접기/펼치기 애니메이션", "한글 입력 후 버튼이 두 번 눌린다"
같은 요청이 오면 **새로 설계하지 말고 `docs/ux-patterns.md`부터 읽는다.** 표에서 패턴을 찾아 CSS 클래스(`css/motion.css`)와 복사 코드(`recipes/`)를
쓰고, 원칙은 `docs/motion.md`·`docs/loading.md`를 따른다. 이 패턴들은 poketry-web에서 폰·데스크톱으로 확인하며 다듬은 것이라, 이미 겪은 실패
(깜빡임, 잔상, 첫 클릭 헛돎, 비활성인데 동작, 빈 화면처럼 보이는 뼈대)의 해결이 들어 있다.

0. **설계 전에 `docs/ux-principles.md`를 읽는다**(설명 문구 금지·한 정보는 한 곳·상세는 펼침·화면 합치기·반응과 로딩 등 판단 기준). 패턴 선택은 그 다음이다.
1. 앱에 `tokens.css` + 다크 + `motion.css`(+ `base.css`)가 임포트돼 있는지 확인한다(`docs/adoption.md`).
2. 상태·모션 라이브러리가 필요한 패턴이면 `recipes/core`·`recipes/vue`를 앱의 `src/ux/`로 복사한다(`recipes/README.md`).
3. 만든 뒤 `docs/verifying-motion.md`의 방법으로 **프레임 단위로 잰다**(교차 페이드의 두 불투명도 합 ≈ 1). 폰에서만 생기는 것(터치·한글 입력기·키보드)은 확인하지 못했다고 보고한다.
3a. 소비·예산 화면이면 `docs/budget-model.md`(필수 보호 + 재량 한 숫자, 계산식, 불변식)를 먼저 읽는다.
3d. 아이콘이 필요하면 이모지·유니코드 기호(▶ ✕ → 📁)를 쓰지 않고 lucide 를 쓴다(`docs/icons.md`). 이미 이모지가 있는 화면을 고칠 때는 같이 바꾼다.
3c. 영상 보기 화면이면 `docs/video-playback.md`를 먼저 읽는다(드래그 중 이동 금지·기본 컨트롤 끄기·아이폰 Firefox 가 `controls` 를 붙이는 함정).
3b. 화면에 숫자·입력이 있으면 `docs/testing.md`대로 검사한다(불변식·한 글자씩 입력·수정 전 실패 확인). 사람이 눈으로 찾던 불일치는 테스트 한 건으로 남긴다.
4. 새 패턴이나 새 실패 사례가 생기면 **같은 변경에서** `docs/ux-patterns.md`(표)·`docs/motion.md`/`docs/loading.md`(이유)·프리뷰(눈으로 볼 수 있게)에 올린다.

## 스택

- **런타임/패키지 매니저: Bun.**
- 빌드 단계 없음 — `css/`는 배포되는 최종 파일 그대로다. 컴파일러 없이 바로
  git 의존성으로 소비된다.
- 검증: `bun run contrast` (WCAG 대비 + 뼈대 가시성 + 유리 위 글자), `bun run test` (`recipes/core` 단위 테스트),
  `bun run preview` (전 토큰·모션 시각 확인), `bun run springs` (스프링 프리셋 → CSS `linear()` 값 생성).

## 컨벤션

- **모든 노출 이름(CSS 변수·Tailwind 유틸리티)은 `tl-` 접두사를 갖는다.** 예외 없음.
  이유는 `docs/decisions.md` 참고 — daisyUI/Nuxt UI 같은 소비 앱의 기존 이름과
  충돌하지 않기 위함이다.
- **`@theme` 블록은 `css/theme.css`에만 존재한다.** 다른 CSS 파일에 Tailwind
  전용 at-rule을 섞지 않는다 — Tailwind 없는 소비자(gotolib)가 조용히 깨진다.
- **`package.json`의 CSS 서브패스는 항상 평범한 문자열**로 둔다(`{ "import": … }`
  같은 조건부 객체 금지). Tailwind의 CSS 리졸버가 `style` 조건만 인식하기 때문에,
  조건부로 쓰면 Tailwind 소비자에서 import가 깨진다.
- **색을 바꾸면 세 곳을 함께 고친다**: `scripts/contrast.ts`의 `light`/`dark`
  팔레트 → `css/tokens.css` → `css/dark.css`/`css/dark-auto.css`. 지금은 자동
  동기화가 없으니 수동으로 맞춘다. `bun run contrast`가 통과해야 커밋한다.
- **모션 값은 한 곳에서만 고른다.** CSS는 `--tl-spring-*`/`--tl-duration-*`/`--tl-stagger-*`, JS는 `recipes/core/motion.ts`의 `SPRING`·`CROSSFADE`·`stagger`.
  스프링 숫자를 바꾸면 `recipes/core/motion.ts` → `scripts/springs.ts`의 `presets` → `bun run springs` 출력을 `css/tokens.css`의 `--tl-spring-*`에 옮기는 세 곳을 함께 고친다
  (CSS와 JS의 느낌이 어긋나지 않게). 컴포넌트에 `{ type: "spring", stiffness… }`를 직접 쓰지 않는다.
- **불투명도는 교차 페이드 한 곳에서만 움직인다.** 블록별 등장(`.tl-reveal`/`Reveal`)은 위치만. 뼈대 ↔ 내용은 겹쳐서(`popLayout`/`.tl-swap`), 같은 항목의 순서 변경만 나가고 → 들어오기(`wait`).
- **뼈대·유리 색을 바꾸면** `scripts/contrast.ts`의 `skeleton*`/`glass` → `css/tokens.css` → `css/dark.css`/`css/dark-auto.css`를 함께 고친다(색 변경 규칙과 같다). 뼈대는 바탕·표면 위에서 1.15:1 이상 보여야 한다.
- `css/motion.css`에는 `@theme`/Tailwind 전용 at-rule을 두지 않는다(순수 CSS). Tailwind 유틸리티 이름(`ease-tl-*`, `animate-tl-shimmer`)은 `css/theme.css`에만.
- 커밋 메시지: 한국어, Conventional Commits(`feat:`/`fix:`/`docs:`…).
- **코드에 "왜"를 남길 땐 인라인 주석보다 `docs/decisions.md`를 우선한다** —
  다른 tyange-labs 저장소들의 컨벤션과 동일.

## 검증 원칙 (frontend-loop 스킬 계승)

기능을 만들기 전에 무인·객관적 판정기를 먼저 만든다. 이 저장소에서 그 판정기는:

1. `scripts/contrast.ts` — 색 조합이 WCAG 기준을 만족하는지 수치로 판정 (exit 1/0).
2. `preview/index.html` — 사람이 봐야 하는 것(팔레트 느낌, 타입 스케일 리듬)만
   여기서 확인한다. 대비처럼 수치화 가능한 것은 여기 맡기지 않는다.
3. `docs/verifying-motion.md` — 움직임(깜빡임·잔상)은 프레임별 불투명도로 잰다. `recipes/core`의 로직은 `bun run test`.

새 토큰이나 카테고리를 추가하면 두 곳에 모두 반영한다 — 프리뷰에 없는 토큰은
아무도 눈으로 확인하지 않은 토큰이고, contrast에 없는 조합은 보증되지 않은
조합이다.
