# 아이콘

**원칙: 이모지·유니코드 기호(▶ ⏸ ✕ → 📁 🎵)로 아이콘을 대신하지 않는다. 아이콘 라이브러리를 쓴다.** 기본은 **lucide**.

## 왜 이모지가 안 되는가
- 기기·앱·브라우저마다 그림과 크기가 다르다(아이폰·안드로이드·Firefox). 같은 화면에서 줄마다 높이가 어긋난다.
- 글자색·굵기·크기를 글자와 맞출 수 없고, 다크 모드에서 어울리지 않는 색이 나온다.
- 일부(▶ ⏸ ✕ 등)는 환경에 따라 **이모지 그림으로 바뀌어** 나온다(변형 선택자).

## 무엇을 쓰나: lucide
- Vue: **`@lucide/vue`**. `lucide-vue-next` 는 npm 에서 **deprecated**(후속이 `@lucide/vue`)라 새로 쓰지 않는다. React: `lucide-react`.
- 다른 저장소 현황(2026-12-11): tyange-money·poketry-web 은 `@lucide/vue`, tyange-blog 는 아직 `lucide-vue-next`(옮길 때 import 경로만 바꾸면 된다).
- 필요한 것만 이름으로 import 한다(트리 셰이킹). 전체를 불러오지 않는다.

```vue
<script setup lang="ts">
import { Maximize, Pause, Play } from '@lucide/vue'
</script>
<template>
  <button aria-label="재생 또는 멈춤" @click="toggle">
    <component :is="playing ? Pause : Play" class="size-6" fill="currentColor" :stroke-width="0" aria-hidden="true" />
  </button>
  <Maximize class="size-5" aria-hidden="true" />
</template>
```
- 크기는 Tailwind `size-*`, 색은 `currentColor` 라서 글자색을 따른다. 선 굵기는 `:stroke-width`.
- 채운 모양(재생·멈춤)은 `fill="currentColor"` + `:stroke-width="0"`. 선만 쓰면 얇아 보인다.
- 아이콘만 있는 버튼에는 `aria-label`, 아이콘에는 `aria-hidden="true"`.
- 돌아가는 표시는 `LoaderCircle` + `animate-spin`.

## 이모지 → lucide 대응 (자주 쓰는 것)
| 이모지·기호 | lucide |
|---|---|
| ▶ / ⏸ | `Play` / `Pause` |
| ⏪ / ⏩ (10초 이동) | `RotateCcw` / `RotateCw` (숫자 글자는 붙이지 않는다. 뜻은 `aria-label="10초 뒤로"`) |
| ⤢ / ⤡ | `Maximize` / `Minimize` |
| ✕ | `X` |
| ← / → | `ArrowLeft` / `ArrowRight` (목록 이동은 `ChevronRight`) |
| 📁 | `Folder` |
| 🎬 / 🎵 / 🖼 / 📄 / 📦 | `Film` / `AudioLines` / `Image` / `FileText` / `Package` |

## 다른 라이브러리와 비교 (2026-12-11, npm 주간 다운로드)
| 라이브러리 | React | Vue | 특징 |
|---|---|---|---|
| **lucide** | **1.5억** | `@lucide/vue` 122만 | 선 아이콘 2,100여 개(별칭 포함), 일관된 모양, 트리 셰이킹, 공식 Vue·Solid·Svelte 패키지 |
| react-icons | 1,231만 | — | 여러 세트 모음(모양이 섞이기 쉽다) |
| Phosphor | 866만 | 14만 | 굵기 6단계(thin~fill, duotone) |
| Radix Icons | 807만 | 4만 | 15px 격자, 개수 적음 |
| Heroicons | 645만 | 46만 | Tailwind 팀, 개수 적음(약 300) |
| Tabler | 583만 | 11만 | 5,000개 이상, 선 아이콘 |
| Iconify(`@iconify/vue`·`unplugin-icons`) | 174만 | 198만·135만 | 아이콘 세트 20만 개 중 골라 쓰는 방식, 세트 섞임 주의 |

- **결론: lucide 유지.** 점유율이 압도적이고(2위의 10배 이상) 이 저장소들이 이미 쓴다. 모양이 한 세트로 일관된다.
- lucide 에 없는 아이콘이 필요하거나 굵기 변형이 필요하면 Phosphor, 아주 많은 종류가 필요하면 Tabler. **한 화면에서 세트를 섞지 않는다.**
- 브랜드 로고(GitHub 등)는 lucide 에 없다(`@lucide/vue` 1.89 에서 확인). `simple-icons`·Iconify 를 쓴다.
- 이름은 버전마다 바뀐다(예: `Music` 은 1.89 에 없고 `AudioLines`·`Headphones` 가 있다). 쓰기 전에 `vue-tsc` 로 import 가 맞는지 확인한다.
