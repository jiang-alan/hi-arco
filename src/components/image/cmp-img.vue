<script setup lang="ts">
import { ref } from "vue";

const show = ref<boolean>(false);

function showDialog() {
  show.value = true;
}

defineExpose({
  showDialog,
});
</script>

<template>
  <a-modal v-model:visible="show" title="图片预览" width="80%" :footer="undefined">
    <span>显示图片</span>
  </a-modal>
</template>
