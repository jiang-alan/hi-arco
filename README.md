## hi-arco

```shell
pnpm create vue@latest
```

## Project Setup

```sh
pnpm install
```

### Compile and Hot-Reload for Development

```sh
pnpm dev
```

### Type-Check, Compile and Minify for Production

```sh
pnpm build
```

### Lint with [ESLint](https://eslint.org/)

```sh
pnpm lint
```

## 集成
#### less
```shell
pnpm add less less-loader -D
```
集成全局变量
```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  css: {
    preprocessorOptions: {
      less: {
        // 全局变量、混入等配置
        additionalData: `@import "@/styles/variables.less";`,
        modifyVars: {
          'primary-color': '#1890ff',
        },
        javascriptEnabled: true,
      }
    }
  }
})
```