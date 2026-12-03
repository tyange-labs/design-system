# 모션 확인하기

움직임은 눈으로만 보면 놓친다. 특히 깜빡임(둘 다 투명한 순간)은 프레임 단위로 재야 보인다. 새 전환을 만들면 **재서 확인**하고, 폰에서만 생기는 것은 확인하지 못했다고 보고한다.

## 1. 느린 서버로 로딩 단계 보기
로컬 dev에서 API 응답을 800~2500ms 늦추는 미들웨어를 둔다(저장소에 커밋하지 않는 로컬 설정). Vite 예:

```ts
// vite.tailscale.config.ts (git 제외)
const delay = Number(process.env.DELAY_MS ?? 0);
plugins: [{ name: "delay", configureServer: (s) => void s.middlewares.use("/api", (_q, _r, next) => setTimeout(next, delay)) }],
// DELAY_MS=1200 bun run vite …
```

## 2. 프레임별 불투명도 재기 (깜빡임 판정)
같은 화면을 `iframe`으로 불러오면서 매 프레임 뼈대와 내용의 **유효 불투명도(조상 불투명도의 곱)** 를 기록한다. 교차 페이드면 두 값의 합이 늘 1 안팎이고,
둘 다 낮은 프레임이 있으면 깜빡이는 것이다.

```js
const f = document.body.appendChild(Object.assign(document.createElement("iframe"), { style: "width:520px;height:800px;border:0" }));
const eff = (w, e) => { let o = 1; while (e?.nodeType === 1) { o *= parseFloat(w.getComputedStyle(e).opacity); e = e.parentElement; } return Math.round(o * 100) / 100; };
const rows = []; const start = performance.now(); f.src = "/?ids=…&_=" + Date.now();
await new Promise((res) => { const tick = () => {
  const d = f.contentDocument, w = f.contentWindow;
  if (d?.body) {
    const sk = d.querySelector("[role=status]"), card = d.querySelector('[aria-label="내 엔트리"] li > div');
    const r = `skeleton=${sk ? eff(w, sk) : "-"} content=${card ? eff(w, card) : "-"}`;
    if (!rows.length || rows.at(-1).r !== r) rows.push({ t: Math.round(performance.now() - start), r });
  }
  performance.now() - start < 3500 ? requestAnimationFrame(tick) : res(); }; tick(); });
rows.map((x) => x.t + "ms " + x.r).join("\n");   // 합이 늘 ≈1 이어야 한다
```

## 3. 모션 컴포넌트가 정말 도는지
- `AnimatePresence :initial="false"`가 자식의 `initial`을 무시하지 않는지: 첫 등장 연출이 필요한 곳에서 프레임 0의 불투명도/위치를 읽어 0이 아닌지 본다.
- 비활성 버튼에 `pointerdown`·`pointerup`을 보내도 부수효과(스크롤 위치, 상태)가 없는지.
- 한글 조합: `compositionstart` → `input(isComposing)` → `compositionend` + `pointerup`만 보내는 순서(실제 로그와 같은 순서)로 눌렀을 때 한 번에 실행되는지. 실제 한글 입력기는 자동화로 흉내 낼 수 없으므로 이 확인은 "같은 이벤트 순서로 재현"이라고 보고한다.

## 4. 사람이 봐야 하는 것
스프링의 "느낌", 속도(`--tl-stagger-step`, `--tl-rise-distance`), 폰의 체감 속도. 프리뷰(`bun run preview`)의 "모션 & 로딩"에서 다시 재생하며 본다.
