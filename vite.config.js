import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import { networkInterfaces } from 'node:os'
import vuetify from 'vite-plugin-vuetify'
// https://vite.dev/config/

const nets = networkInterfaces()
const results = Object.create({})

for (const name of Object.keys(nets)) {
  for (const net of nets[name]) {
    // Skip over non-IPv4 and internal (i.e. 127.0.0.1) addresses
    // 'IPv4' is in Node <= 17, from 18 it's a number 4 or 6
    const familyV4Value = typeof net.family === 'string' ? 'IPv4' : 4
    if (net.family === familyV4Value && !net.internal) {
      if (!results[name]) {
        results[name] = []
      }
      results[name].push(net.address)
    }
  }
}

console.log(`local ip is: ${Object.values(results)}`)

export default defineConfig({
  plugins: [vue(), vueDevTools(), vuetify({ autoImport: true, iconfont: 'mdi' }),],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: true,
    proxy: {
      '/api': {
        target: "hi",
        // target: Object.values(results)[1][0],
        changeOrigin: true,
        secure: false,
      },
    },
    middlewareMode: false,
  },
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
      },
    },
  },
})
