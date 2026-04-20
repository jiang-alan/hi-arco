<script setup lang="ts">

import {nextTick, onMounted, ref} from "vue";
import bar from "./charts/bar";

const containerRef = ref<HTMLDivElement | null>(null);

onMounted( () => {
   nextTick(() => {
     showCharts().then(() => {})
   })
})

async function showCharts() {
  if (!containerRef.value) {
    return
  }
  await bar(containerRef.value);
}

</script>

<template>
<div class="page-chart-render">
  <div class="chart-container" ref="containerRef"></div>
</div>
</template>

<style scoped lang="less">
.page-chart-render {
  .chart-container {
    width: 100%;
    height: 400px;
    border: 1px solid var(--color-border);
    border-radius: 4px;
  }
}
</style>
