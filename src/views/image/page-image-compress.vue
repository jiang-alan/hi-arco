<script setup lang="ts">

import {onMounted, ref} from "vue";
import {getImageSize, type ImageSize} from "@/views/image/util.ts";
import { Vips } from 'wasm-vips';


const inputRef = ref<HTMLInputElement | null>(null);
const imgFile = ref<File | null>(null);
const imgSize = ref<ImageSize | undefined>(undefined);
const imgUrl = ref<string>('');
let myVips: Vips | null = null;

onMounted(async () => {
  try {
    myVips = await Vips.init();
    console.log('wasm-vips 初始化成功');
  } catch (error) {
    console.error('wasm-vips 初始化失败:', error);
  }
})

// async function initVips() {
//   const handler = await vips()
// }

function onChooseImg() {
  if (!inputRef.value) {
    return;
  }
  inputRef.value.click()
}

async function onSelectedFile() {
  if (!inputRef.value || !inputRef.value.files || inputRef.value.files.length === 0) {
    return;
  }
  const file: File | undefined = inputRef.value.files[0]
  if (!file) {
    return;
  }
  imgFile.value = file;
  imgSize.value = await getImageSize(file)
  imgUrl.value = URL.createObjectURL(file)


}



</script>

<template>
<div class="page-image-compress">
  <a-button @click="onChooseImg">选择图片</a-button>
  <div v-if="imgFile">
    <span>{{imgFile.name}}</span>
    <span>{{imgFile.size}}</span>
    <span v-if="imgSize">{{imgSize.width}} x {{imgSize.height}}</span>
  </div>
  <div>
    <img v-if="imgUrl" :src="imgUrl" alt="" />
  </div>
  <input type="file" accept="image/*" ref="inputRef" @change="onSelectedFile"/>
</div>
</template>

<style scoped lang="less">
.page-image-compress {
  width: 1200px;
  padding: 8px;
  margin: 0 auto;
  border-left: 1px solid var(--color-border-1);
  border-right: 1px solid var(--color-border-1);
  overflow: auto;
  > input {
    display: none;
  }
  > div {
    margin-top: 8px;
  }
  span {
    display: inline-block;
    margin-right: 8px;
    border: 1px solid var(--color-border-1);
    padding: 2px 4px;
    border-radius: var(--border-radius-medium);
  }
  image {
    max-width: 80%;
  }
}
</style>
