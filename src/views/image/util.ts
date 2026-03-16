
export interface ImageSize {
  width: number
  height: number
}

export function getImageSize(file: File): Promise<ImageSize | undefined> {
  return new Promise((resolve, reject) => {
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
