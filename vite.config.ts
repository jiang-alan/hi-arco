import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  base: '/app/',
  plugins: [
    vue(),
    vueJsx(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  server: {
    port: 6031,
  },
  css: {
    preprocessorOptions: {
      less: {
        // 全局变量、混入等配置
        additionalData: `@import "@/style/variables.less";`,
        // modifyVars: {
        //   'primary-color': '#1890ff',
        // },
        javascriptEnabled: true,
      }
    }
  }
})
