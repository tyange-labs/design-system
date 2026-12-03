<script setup lang="ts" generic="Row extends { key: string | number }">
import { AnimatePresence, m } from "motion-v";
import { ref, watch } from "vue";
import { SPRING, stagger } from "../core/motion";

// 같은 항목들의 "순서가 바뀌는" 목록(정렬 토글 등). 이전 줄이 먼저 사라지고(wait) 새 줄이 위에서부터 하나씩 차례로 나타난다 — 두 동작이 겹치지 않는다.
// 처음 화면이 열릴 때는 움직이지 않고, 순서를 한 번 바꾼 뒤부터만 나타나는 움직임을 쓴다.
// 순서를 서버에서 받아 오느라 기다려야 하면 loading을 켜고 #skeleton을 보여 준다(눌렀다는 반응이 바로 보이도록 줄은 곧바로 사라진다).
// 기다림 자체를 줄이는 법(미리 받아 두기)은 core/keyedCache.ts. 패턴: docs/ux-patterns.md "순서가 바뀌는 목록".
const props = defineProps<{ rows: Row[]; swapKey: string; loading?: boolean }>();

const swapped = ref(false);
watch(
  () => props.swapKey,
  () => (swapped.value = true),
);
const ROW_STEP = 0.03;
const ROW_STAGGER_CAP = 12;
</script>

<template>
  <AnimatePresence mode="wait" :initial="false">
    <m.div v-if="loading" key="loading" :initial="{ opacity: 0 }" :animate="{ opacity: 1 }" :exit="{ opacity: 0 }" :transition="{ duration: 0.12 }">
      <slot name="skeleton" />
    </m.div>
    <m.div v-else :key="swapKey" :exit="{ opacity: 0 }" :transition="{ duration: 0.12 }">
      <AnimatePresence as="ul" mode="popLayout" :initial="swapped" style="margin: 0; padding: 0; list-style: none">
        <m.li
          v-for="(r, i) in rows"
          :key="r.key"
          layout
          :initial="{ opacity: 0, y: 8 }"
          :animate="{ opacity: 1, x: 0, y: 0, transition: { ...SPRING.list, delay: swapped ? stagger(i, ROW_STEP, ROW_STAGGER_CAP) : 0 } }"
          :exit="{ opacity: 0, x: 8 }"
          :transition="SPRING.list"
        >
          <slot name="row" :row="r" :index="i" />
        </m.li>
      </AnimatePresence>
    </m.div>
  </AnimatePresence>
</template>
