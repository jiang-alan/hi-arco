<script setup lang="ts">
import { onMounted, ref } from "vue";
import { getImageSize, type ImageSize } from "@/views/image/util.ts";
import Vips from "wasm-vips";

const inputRef = ref<HTMLInputElement | null>(null);
const imgFile = ref<File | null>(null);
const imgSize = ref<ImageSize | undefined>(undefined);
const imgUrl = ref<string>('');

// 压缩相关
const compressedImgBlob = ref<Blob | null>(null);
const compressedImgUrl = ref<string>('');
const isCompressing = ref(false);
const compressRatio = ref(0.8);
const maxWidth = ref(1920); // 最大宽度
const maxHeight = ref(1920); // 最大高度

onMounted(async () => {
  // wasm-vips 会自动初始化
})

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

  // 清空之前的压缩结果
  if (compressedImgUrl.value) {
    URL.revokeObjectURL(compressedImgUrl.value);
    compressedImgUrl.value = '';
    compressedImgBlob.value = null;
  }
}

async function compressImage() {
  if (!imgFile.value) {
    return;
  }

  isCompressing.value = true;

  try {
    // 读取图片文件为 ArrayBuffer
    const arrayBuffer = await imgFile.value.arrayBuffer();

    // 使用 wasm-vips 处理图片 - 需要异步初始化
    const vips = await Vips();

    // 加载图片
    const image = await vips.Image.newFromBuffer(arrayBuffer, '');

    // 调整图片尺寸（如果超过最大尺寸）
    let processedImage = image;
    if (image.width > maxWidth.value || image.height > maxHeight.value) {
      processedImage = await image.thumbnailImage(
        Math.min(image.width, maxWidth.value),
        { height: Math.min(image.height, maxHeight.value) }
      );
    }

    // 转换为 WebP 格式，压缩质量 0.8
    const uint8Array = await processedImage.writeToBuffer('.webp', {
      Q: Math.round(compressRatio.value * 100),
    });

    // 将 Uint8Array 转换为 Blob (确保使用 ArrayBuffer)
    const blob = new Blob([uint8Array.buffer as ArrayBuffer], { type: 'image/webp' });

    compressedImgBlob.value = blob;
    compressedImgUrl.value = URL.createObjectURL(blob);
  } catch (error) {
    console.error('图片压缩失败:', error);
  } finally {
    isCompressing.value = false;
  }
}



</script>

<template>
  <div class="page-image-compress">
    <a-button @click="onChooseImg">选择图片</a-button>
    <div v-if="imgFile">
      <span>{{ imgFile.name }}</span>
      <span>{{ imgFile.size }} 字节</span>
      <span v-if="imgSize">{{ imgSize.width }} x {{ imgSize.height }}</span>
    </div>

    <!-- 原图预览 -->
    <div v-if="imgUrl" class="image-preview">
      <h3>原图</h3>
      <img :src="imgUrl" alt="原图" />
    </div>

    <!-- 压缩按钮 -->
    <div v-if="imgFile" class="compress-section">
      <div class="compress-settings">
        <a-form layout="inline">
          <a-form-item label="最大宽度">
            <a-input-number v-model="maxWidth" :min="100" :step="100" style="width: 120px" />
          </a-form-item>
          <a-form-item label="最大高度">
            <a-input-number v-model="maxHeight" :min="100" :step="100" style="width: 120px" />
          </a-form-item>
        </a-form>
      </div>
      <a-button
        type="primary"
        @click="compressImage"
        :loading="isCompressing"
        style="margin-top: 16px;"
      >
        压缩为 WebP (质量：{{ Math.round(compressRatio * 100) }}%)
      </a-button>
    </div>

    <!-- 压缩后图片预览 -->
    <div v-if="compressedImgUrl" class="image-preview compressed">
      <h3>压缩后 (WebP)</h3>
      <img :src="compressedImgUrl" alt="压缩后" />
      <div v-if="compressedImgBlob" class="compress-info">
        <span>压缩后大小：{{ compressedImgBlob.size }} 字节</span>
        <span v-if="imgFile && compressedImgBlob.size">
          压缩率：{{ ((1 - compressedImgBlob.size / imgFile.size) * 100).toFixed(2) }}%
        </span>
      </div>
    </div>

    <input type="file" accept="image/*" ref="inputRef" @change="onSelectedFile" />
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

  >input {
    display: none;
  }

  >div {
    margin-top: 8px;
  }

  span {
    display: inline-block;
    margin-right: 8px;
    border: 1px solid var(--color-border-1);
    padding: 2px 4px;
    border-radius: var(--border-radius-medium);
  }

  img {
    max-width: 80%;
    border: 1px solid var(--color-border-1);
    border-radius: var(--border-radius-medium);
  }

  .image-preview {
    h3 {
      margin: 16px 0 8px;
      font-size: 16px;
      color: var(--color-text-1);
    }

    &.compressed {
      background-color: var(--color-fill-1);
      padding: 16px;
      border-radius: var(--border-radius-medium);
    }
  }

  .compress-section {
    margin: 16px 0;
    padding: 16px;
    background-color: var(--color-fill-2);
    border-radius: var(--border-radius-medium);

    .compress-settings {
      margin-bottom: 8px;
    }
  }

  .compress-info {
    margin-top: 8px;

    span {
      display: inline-block;
      margin-right: 16px;
      font-size: 14px;
      color: var(--color-text-2);
    }
  }
}
</style>
