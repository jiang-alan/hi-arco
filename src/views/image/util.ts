
export enum ImgCopType {
  // 聚焦主体 智能裁剪
  attention = 'attention',
  // 中心裁剪
  centre = 'centre',
  // 熵裁剪
  entropy = 'entropy',
  // 不裁剪
  none = 'none'
}


export interface ImageSize {
  width: number
  height: number
}

export enum ImgCompressType {
  jpg = 'jpg',
  webp = 'webp',
}


export interface ImageHandlerOption {
  // 最大值 1920, 最小值 100
  maxWidth?: number
  // 最大值 1920, 最小值 100
  maxHeight?: number
  // 默认值 0.8
  compressRatio?: number
  // 默认为webp
  compressType?: ImgCompressType
}

/**
 * 使用wasm-vips压缩图片
 * @param imgFile 图片文件
 * @param options 压缩选项
 */
export async function compressImageWithWasm(imgFile: File, options: ImageHandlerOption) {
  const { maxWidth = 1920, maxHeight = 1920, compressRatio = 0.8, compressType = ImgCompressType.webp } = options;

  try {
    // 动态导入 wasm-vips
    const VipsModule = await import('wasm-vips');
    const vips = await VipsModule.default();

    // 读取图片文件为 ArrayBuffer
    const arrayBuffer = await imgFile.arrayBuffer();

    // 加载图片
    const image = await vips.Image.newFromBuffer(arrayBuffer, '');

    // 调整图片尺寸（如果超过最大尺寸）
    let processedImage = image;
    if (image.width > maxWidth || image.height > maxHeight) {
      processedImage = await image.thumbnailImage(
        Math.min(image.width, maxWidth),
        { height: Math.min(image.height, maxHeight) }
      );
    }

    // 转换为指定格式，应用压缩质量
    const format = compressType === ImgCompressType.jpg ? '.jpg' : '.webp';
    const uint8Array = await processedImage.writeToBuffer(format, {
      Q: Math.round(compressRatio * 100),
    });

    // 将 Uint8Array 转换为 Blob
    const mimeType = compressType === ImgCompressType.jpg ? 'image/jpeg' : 'image/webp';
    const blob = new Blob([uint8Array.buffer as ArrayBuffer], { type: mimeType });

    return blob;
  } catch (error) {
    console.error('wasm-vips压缩失败:', error);
    throw error;
  }
}


/**
 * 使用 canvas 压缩图片
 * @param imgFile 图片文件
 * @param options 压缩选项
 */
export async function compressImageWithCanvas(imgFile: File, options: ImageHandlerOption) {
  const { maxWidth = 1920, maxHeight = 1920, compressRatio = 0.8, compressType = ImgCompressType.webp } = options;

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = URL.createObjectURL(imgFile);

    img.onload = () => {
      try {
        // 计算缩放后的尺寸
        let width = img.width;
        let height = img.height;

        // 等比例缩放
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.floor(width * ratio);
          height = Math.floor(height * ratio);
        }

        // 创建 canvas
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('无法获取 canvas context'));
          return;
        }

        // 绘制图片到 canvas
        ctx.drawImage(img, 0, 0, width, height);

        // 转换为 blob
        const mimeType = compressType === ImgCompressType.jpg ? 'image/jpeg' : 'image/webp';
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Canvas 转换失败'));
            }
          },
          mimeType,
          compressRatio
        );

        // 清理内存
        URL.revokeObjectURL(img.src);
      } catch (error) {
        console.error('Canvas 压缩失败:', error);
        reject(error);
      }
    };

    img.onerror = (error) => {
      console.error('图片加载失败:', error);
      reject(error);
    };
  });
}

/**
 * 获取图片大小
 * @param file 图片文件
 */
export function getImageSize(file: File): Promise<ImageSize | undefined> {
  return new Promise((resolve) => {
    if (!file) {
      resolve(undefined)
      return
    }
    const img = new Image()
    img.src = URL.createObjectURL(file)
    img.onload = () => {
      resolve({width: img.width, height: img.height})
    }
    img.onerror = () => {
      resolve(undefined)
    }

  })
}
