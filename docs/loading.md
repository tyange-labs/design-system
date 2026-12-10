# 로딩 상태 관리

화면이 "끊겨 보이는" 문제는 대부분 **로딩이 여러 단계로 쪼개져 보이는 것**이다. 원칙은 단계를 줄이고, 못 줄이는 단계는 움직임으로 이어 주는 것이다.

## 1. 첫 로딩: 전체 뼈대 하나 → 교차 페이드 한 번

```
흰 화면 → 헤더만 → 카드가 반투명으로 → 표 뼈대 → 표        ← 4번 바뀐다(녹화로 확인한 "깜빡임")
전체 뼈대 ───────────────────────────→ (교차 페이드 1번) → 완성   ← 1번 바뀐다
```

- `useBooted(isReady)`: 첫 화면에 필요한 것(도감, 엔트리가 있으면 첫 분석 결과, 또는 에러)이 다 오면 참이 되고 **그대로 유지**(래치)된다.
- 참이 되기 전에는 화면 전체를 `PageSkeleton`(실제와 같은 배치) 하나로 덮는다. 참이 되면 `CrossfadeSwap`(또는 CSS `.tl-swap`)으로 한 번에 바꾼다.
- 부팅 이후에는 전체 뼈대로 돌아가지 않는다. 그때 일부만 기다리면(§2) 그 자리에만 뼈대를 둔다. **저장 뒤 다시 받기도 마찬가지다** — `loading` ref를 그대로 `CrossfadeSwap`에 넘기면 다시 받을 때마다 뼈대(실제보다 낮음)로 바뀌어 화면이 접혔다 펴진다. 래치(`useBooted`)를 쓰고 저장 중에는 버튼만 "저장 중…"으로 바꾼다.
- 스크립트가 뜨기 전에도 앱과 같은 바탕색(`index.html` 인라인 `html` 배경)이어야 흰 화면이 번쩍이지 않는다.
- 실패(에러)도 "준비됨"으로 친다. 안 그러면 뼈대가 영원히 남는다.

## 2. 일부만 기다리는 로딩: 그 자리에만 뼈대

엔트리가 비었다가 처음 채워질 때처럼 결과 영역만 기다리면, 그 영역에만 `SkeletonRows`(줄 모양)를 두고 `CrossfadeSwap`으로 바꾼다.
- 뼈대 높이는 실제 줄 높이와 같게(`rowHeight`), 총 높이는 실제 내용보다 낮게 둔다.
- 스피너보다 뼈대: 자리가 튀지 않고, 뭐가 올지 미리 알려 준다. 스피너는 모양이 없는 짧은 동작(버튼 안 로딩 등)에만.
- 결과가 요청한 것과 다르면(`defenseSort !== analysisSort`) "로딩 중"이다. 버튼 표시는 바로 바뀌고 줄은 새 결과가 도착해야 움직인다.

## 3. 토글·페이지 이동 같은 반복 동작: 미리 받아 둔다

기다림을 숨기는 것보다 **없애는 것**이 낫다. 사용자가 다음에 누를 만한 것을 결과가 오자마자 받아 둔다.

```ts
const cache = createKeyedCache((ids: number[], sort: Sort) => analyze(ids, sort));
let latest = 0;
watch([ids, sort], async ([ids, sort]) => {
  const token = ++latest;               // 늦게 도착한 옛 요청이 새 결과를 덮지 않게
  const result = await cache.get(ids, sort);
  if (token !== latest) return;
  analysis.value = result;
  cache.prefetch(ids, sort === "weak" ? "strong" : "weak");   // 반대 정렬을 미리
});
```

- 같은 키의 요청은 한 번만 보낸다(진행 중인 것도 공유). 실패는 캐시하지 않는다. 24개까지 보관한다(`core/keyedCache`).
- 실측(poketry-web): 응답 182KB·서버 0.3초 → 폰에서 1~2초 걸리던 토글이 미리 받아 두자 눌러서 줄이 바뀌기까지 약 0.2초(나가는 움직임 0.12초 + 그리기).
- 그래도 캐시에 없으면: 줄이 곧바로 사라지고(눌렀다는 반응) 뼈대가 깜빡이다 결과가 오면 `stagger`로 나타난다. 순서만 바꿀 때는 화면 전체를 흐리지 않는다(팀이 바뀔 때만 흐림).
- 순서·정렬 규칙은 서버가 정한다. 클라이언트가 다시 정렬하지 않는다(로직은 한 곳에).

## 4. 하지 말 것
- 먼저 사라지고 나서 나타나게(`mode="wait"`) 해서 둘 다 투명한 순간을 만들기
- 블록마다 불투명도를 따로 늦게 켜기(뼈대가 사라진 뒤에도 내용이 안 보이는 구간)
- 같은 요소에 CSS 클래스 `opacity-50`과 모션의 `opacity`를 함께 쓰기(인라인 값이 클래스를 덮는다 → 겉은 모션, 안쪽은 클래스로 나눈다)
- `AnimatePresence :initial="false"`를 처음 등장 연출이 필요한 목록에 쓰기(자식의 `initial`이 통째로 무시된다)
- 뼈대를 바탕과 거의 같은 색으로 두기(`bun run contrast`가 막는다)
- 뼈대가 실제와 다른 배치·높이로 두기(바뀔 때 자리가 튄다)

## 5. 참조 구현
poketry-web: `src/useTeam.ts`(`booted`, 캐시, `sortLoading`), `src/App.vue`(전체 교차 페이드), `src/pages/HomePage.vue`(부분 뼈대 + `Reveal`),
`src/components/PageSkeleton.vue` · `AnalysisSkeleton.vue` · `SkeletonRows.vue`, `src/components/DefenseTable.vue`(`SwapList`의 원본).
