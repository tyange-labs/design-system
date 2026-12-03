<script setup lang="ts">
// 화면 아래 가운데에 바 없이 떠 있는 유리 알약 버튼(예: "포켓몬 찾기"). 순수 CSS 클래스(css/motion.css)만 쓰므로 모션 라이브러리가 필요 없다.
//   <FloatingActionButton label="포켓몬 찾기" @press="open"><template #icon><SearchIcon/></template></FloatingActionButton>
// 하단 바(전체 너비)를 만들지 않는 이유: 내용이 바 뒤로 잘려 보이고 화면을 많이 가린다. 떠 있는 알약은 뒤 내용이 비쳐 보인다.
// 콘텐츠가 이 버튼에 가리지 않게 페이지 하단에 (버튼 높이 + 여백)만큼 padding-bottom을 준다(약 6rem + safe-area).
// 활성/비활성·한글 조합 중 첫 클릭까지 지키려면 core/press.ts의 press()로 연결한다(기본은 click).
defineProps<{ label: string }>();
defineEmits<{ press: [] }>();
</script>

<template>
  <div class="tl-fab-dock">
    <button type="button" class="tl-fab tl-glass tl-press" @click="$emit('press')">
      <slot name="icon" />
      {{ label }}
    </button>
  </div>
</template>
