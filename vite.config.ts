import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue({ customElement: true })],
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: '@use "/src/styles/_variables.scss" as *;'
      }
    }
  },
  build: {
    lib: {
      entry: new URL('./src/main.ts', import.meta.url).pathname,
      name: 'MyWebComponent',
      fileName: (format) => `my-web-component.${format}.js`,
      formats: ['es', 'umd']
    }
  }
})
