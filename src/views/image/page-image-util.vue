<script setup lang="ts">
import { ref } from "vue";
import {
  compressImageWithWasm,
  compressImageWithCanvas,
  getImageSize,
  type ImageSize,
  ImgCompressType
} from "./util.ts";

const inputRef = ref<HTMLInputElement | null>(null);
const imgFile = ref<File | null>(null);
const imgSize = ref<ImageSize | undefined>(undefined);
const imgUrl = ref<string>('');

// 压缩设置
const maxWidth = ref(1920);
const maxHeight = ref(1920);
const compressRatio = ref(0.8);
const compressType = ref<ImgCompressType>(ImgCompressType.webp);

// 压缩结果
const wasmResult = ref<{ blob: Blob; time: number } | null>(null);
const canvasResult = ref<{ blob: Blob; time: number } | null>(null);
const isCompressing = ref(false);

// 创建对象 URL 的辅助函数
const createObjectURL = (blob: Blob) => URL.createObjectURL(blob);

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

  // 清空之前的结果
  wasmResult.value = null;
  canvasResult.value = null;
}

async function testBothMethods() {
  if (!imgFile.value) {
    return;
  }

  isCompressing.value = true;

  const options = {
    maxWidth: maxWidth.value,
    maxHeight: maxHeight.value,
    compressRatio: compressRatio.value,
    compressType: compressType.value
  };

  try {
    // 测试 wasm-vips 方案
    const wasmStart = performance.now();
    const wasmBlob = await compressImageWithWasm(imgFile.value, options);
    const wasmTime = performance.now() - wasmStart;
    wasmResult.value = { blob: wasmBlob, time: wasmTime };

    // 测试 Canvas 方案
    const canvasStart = performance.now();
    const canvasBlob = await compressImageWithCanvas(imgFile.value, options) as Blob;
    const canvasTime = performance.now() - canvasStart;
    canvasResult.value = { blob: canvasBlob, time: canvasTime };

  } catch (error) {
    console.error('压缩失败:', error);
  } finally {
    isCompressing.value = false;
  }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

function getCompressionRate(original: number, compressed: number): string {
  const rate = ((1 - compressed / original) * 100).toFixed(2);
  return rate + '%';
}
</script>

<template>
  <div class="page-image-util">
    <h2>图片压缩工具 - 双方案对比</h2>

    <!-- 选择图片 -->
    <div class="section">
      <a-button @click="onChooseImg">选择图片</a-button>
      <input type="file" accept="image/*" ref="inputRef" @change="onSelectedFile" style="display: none" />
    </div>

    <!-- 原图信息 -->
    <div v-if="imgFile" class="section">
      <h3>原图信息</h3>
      <div class="info-card">
        <div><strong>文件名：</strong>{{ imgFile.name }}</div>
        <div><strong>文件大小：</strong>{{ formatFileSize(imgFile.size) }}</div>
        <div v-if="imgSize"><strong>尺寸：</strong>{{ imgSize.width }} x {{ imgSize.height }}</div>
        <div><strong>类型：</strong>{{ imgFile.type }}</div>
      </div>
      <div v-if="imgUrl" class="preview">
        <img :src="imgUrl" alt="原图" />
      </div>
    </div>

    <!-- 压缩设置 -->
    <div v-if="imgFile" class="section">
      <h3>压缩设置</h3>
      <a-form layout="inline" style="margin-bottom: 16px;">
        <a-form-item label="最大宽度">
          <a-input-number v-model="maxWidth" :min="100" :step="100" style="width: 120px" />
        </a-form-item>
        <a-form-item label="最大高度">
          <a-input-number v-model="maxHeight" :min="100" :step="100" style="width: 120px" />
        </a-form-item>
        <a-form-item label="压缩质量">
          <a-slider v-model="compressRatio" :min="0.1" :max="1" :step="0.1" style="width: 200px" />
        </a-form-item>
        <a-form-item label="输出格式">
          <a-radio-group v-model="compressType">
            <a-radio :value="ImgCompressType.webp">WebP</a-radio>
            <a-radio :value="ImgCompressType.jpg">JPEG</a-radio>
          </a-radio-group>
        </a-form-item>
      </a-form>

      <a-button
        type="primary"
        @click="testBothMethods"
        :loading="isCompressing"
        :disabled="!imgFile"
      >
        开始压缩对比
      </a-button>
    </div>

    <!-- 压缩结果对比 -->
    <div v-if="wasmResult || canvasResult" class="section">
      <h3>压缩结果对比</h3>

      <a-row :gutter="16">
        <!-- wasm-vips 结果 -->
        <a-col :span="12">
          <div class="result-card wasm">
            <h4>wasm-vips 方案</h4>
            <div v-if="wasmResult" class="result-info">
              <div><strong>耗时：</strong>{{ wasmResult.time.toFixed(2) }} ms</div>
              <div><strong>文件大小：</strong>{{ formatFileSize(wasmResult.blob.size) }}</div>
              <div v-if="imgFile">
                <strong>压缩率：</strong>
                <span :class="{ 'good-rate': getCompressionRate(imgFile.size, wasmResult.blob.size).includes('-') }">
                  {{ getCompressionRate(imgFile.size, wasmResult.blob.size) }}
                </span>
              </div>
              <div><strong>MIME 类型：</strong>{{ wasmResult.blob.type }}</div>
              <div class="preview">
                <img :src="createObjectURL(wasmResult.blob)" alt="wasm-vips压缩" />
              </div>
            </div>
          </div>
        </a-col>

        <!-- Canvas 结果 -->
        <a-col :span="12">
          <div class="result-card canvas">
            <h4>Canvas 方案</h4>
            <div v-if="canvasResult" class="result-info">
              <div><strong>耗时：</strong>{{ canvasResult.time.toFixed(2) }} ms</div>
              <div><strong>文件大小：</strong>{{ formatFileSize(canvasResult.blob.size) }}</div>
              <div v-if="imgFile">
                <strong>压缩率：</strong>
                <span :class="{ 'good-rate': getCompressionRate(imgFile.size, canvasResult.blob.size).includes('-') }">
                  {{ getCompressionRate(imgFile.size, canvasResult.blob.size) }}
                </span>
              </div>
              <div><strong>MIME 类型：</strong>{{ canvasResult.blob.type }}</div>
              <div class="preview">
                <img :src="createObjectURL(canvasResult.blob)" alt="Canvas 压缩" />
              </div>
            </div>
          </div>
        </a-col>
      </a-row>
    </div>
  </div>
</template>

<style scoped lang="less">
.page-image-util {
  width: 1400px;
  padding: 16px;
  margin: 0 auto;

  h2 {
    margin-bottom: 24px;
    color: var(--color-text-1);
  }

  h3 {
    margin: 24px 0 16px;
    font-size: 18px;
    color: var(--color-text-1);
  }

  h4 {
    margin: 0 0 12px;
    font-size: 16px;
    color: var(--color-text-1);
  }

  .section {
    background-color: var(--color-bg-2);
    padding: 20px;
    border-radius: var(--border-radius-medium);
    margin-bottom: 20px;
  }

  .info-card {
    background-color: var(--color-fill-2);
    padding: 16px;
    border-radius: var(--border-radius-small);
    margin-bottom: 16px;

    div {
      margin-bottom: 8px;
    }
  }

  .preview {
    margin-top: 16px;
    text-align: center;

    img {
      max-width: 100%;
      max-height: 400px;
      border: 1px solid var(--color-border-1);
      border-radius: var(--border-radius-medium);
    }
  }

  .result-card {
    background-color: var(--color-fill-2);
    padding: 16px;
    border-radius: var(--border-radius-medium);
    height: 100%;

    &.wasm {
      border-left: 4px solid var(--color-primary-5);
    }

    &.canvas {
      border-left: 4px solid var(--color-success-5);
    }

    .result-info {
      div {
        margin-bottom: 8px;
        font-size: 14px;
      }
    }

    .good-rate {
      color: var(--color-success-6);
      font-weight: bold;
    }
  }
}
</style>
