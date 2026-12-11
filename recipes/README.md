# recipes — 복사해서 쓰는 UX 패턴 코드

디자인 시스템의 CSS(`css/motion.css`)가 못 하는 것(상태·모션 라이브러리·요청 관리)을 담은 **복사용 코드**다. 패키지로 import하지 않는다 —
앱에 복사해서 쓴다. 어떤 패턴을 언제 쓰는지는 `docs/ux-patterns.md`.

```
core/   프레임워크 무관 TS: motion.ts(스프링·교차 페이드·스크롤), keyedCache.ts(미리 받기), press.ts(IME 안전 누름), stableKey.ts(목록 키), refetchOnVisible.ts(돌아오면 다시 받기) + bun 테스트
vue/    Vue 3 + motion-v: Reveal · Fold · CrossfadeSwap · SwapList · SkeletonRows · FloatingActionButton · ScrollTopButton · StickySave · useBooted
```

## 복사

```bash
# 앱 루트에서. 의존성: motion-v (vue/의 모션 컴포넌트만), 디자인 시스템 CSS(tokens.css + motion.css + base.css)
mkdir -p src/ux
cp -r node_modules/@tyange-labs/design-system/recipes/core node_modules/@tyange-labs/design-system/recipes/vue src/ux/
# 테스트는 앱 러너에 맞게: bun:test → vitest면 첫 줄 import와 mock → vi.fn만 바꾼다
```

컴포넌트의 import(`../core/motion`)가 이 배치(`src/ux/core`, `src/ux/vue`)를 가정한다. 다르게 두면 경로만 바꾼다.

## React / Solid
`core/`는 그대로 쓴다(`press`는 React면 `pressReact`). 모션 컴포넌트는 `vue/`의 같은 이름 파일이 설계도다 — `motion-v`의 `m.div`/`AnimatePresence`는
`motion/react`의 `motion.div`/`AnimatePresence`와 같은 props(`initial`/`animate`/`exit`/`transition`/`layout`, `mode="popLayout"|"wait"`)를 받는다.
CSS만으로 되는 것(뼈대·유리·플로팅 버튼·교차 페이드 `.tl-swap`·접기 `.tl-fold`·누름 `.tl-press`·등장 `.tl-reveal`)은 프레임워크 없이 그대로 쓴다.
