<script setup lang="ts">
// 바뀐 게 있을 때만 화면 아래에 떠 오르는 저장 버튼. 배경 카드(섬)가 없다 — 버튼 하나만 감싼 회색 카드는 빈 공간일 뿐이다.
//   <StickySave :show="dirty"><button :disabled="saving" @click="save">저장</button></StickySave>
//   문제가 있으면 #hint 슬롯에 짧은 오류만 둔다(설명 문구 금지).
// 페이지 폭 안에서 sticky라 내용이 이 영역에 가리지 않는다. 아래 여백은 safe-area를 지킨다.
defineProps<{ show: boolean }>();
</script>

<template>
  <div class="tl-sticky-save">
    <Transition name="tl-sticky-save">
      <div v-if="show" class="tl-sticky-save__inner">
        <slot name="hint" />
        <slot />
      </div>
    </Transition>
  </div>
</template>

<style>
.tl-sticky-save { position: sticky; bottom: 0; display: flex; justify-content: flex-end; min-height: 3.5rem; padding: 1.5rem 0 max(1rem, env(safe-area-inset-bottom)); pointer-events: none; }
.tl-sticky-save__inner { display: flex; align-items: center; gap: 0.75rem; pointer-events: auto; }
.tl-sticky-save-enter-active { transition: transform var(--tl-duration-base, 200ms) ease, opacity var(--tl-duration-base, 200ms) ease; }
.tl-sticky-save-leave-active { transition: transform 150ms ease, opacity 150ms ease; }
.tl-sticky-save-enter-from, .tl-sticky-save-leave-to { transform: translateY(0.5rem); opacity: 0; }
@media (prefers-reduced-motion: reduce) { .tl-sticky-save-enter-active, .tl-sticky-save-leave-active { transition: none; } }
</style>
