<script setup lang="ts">
import { RouterView } from 'vue-router'
import {onMounted} from "vue";

onMounted(() => {
  document.body.setAttribute('arco-theme', 'dark')
})

</script>

<template>
  <RouterView />
</template>

<style lang="less">
#app{
  color: var(--color-text-1);
  background-color: var(--color-bg-1);
  > div:first-of-type {
    height: 100%;
  }
}
</style>
