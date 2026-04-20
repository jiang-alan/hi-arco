<script setup lang="ts">
import {RouterView, useRouter} from 'vue-router'
import {onBeforeMount, ref} from "vue";
import {routeNames} from "@/router/routes.ts";

const allNames = ref<string[]>([])
const router = useRouter()

onBeforeMount(() => {
  allNames.value = routeNames.sort()
  document.body.setAttribute('arco-theme', 'dark')
})

function onShowPage(name: string) {
  router.push({ name: name })
}

</script>

<template>
  <RouterView />
  <div class="app-menu">
    <span v-for="item of allNames" :key="item" @click="onShowPage(item)">{{item}}</span>
  </div>
</template>

<style lang="less">
#app{
  color: var(--color-text-1);
  background-color: var(--color-bg-1);
  position: relative;
  > div:first-of-type {
    height: 100%;
    width: 1200px;
    margin: 0 auto;
    border: 1px solid var(--color-border);
    padding: 8px;
    box-sizing: border-box;
    overflow: auto;
  }
}
.app-menu {
  position: absolute;
  right: 0;
  bottom: 0;
  top: 0;
  text-align: center;
  z-index: 10;
  > span {
    display: block;
    padding: 4px 2px;
    border: 1px solid var(--color-border-1);
    margin: 8px;
    border-radius: var(--border-radius-medium);
    cursor: pointer;
  }
}
</style>
