import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const MEDIA_ASSET_RE = /\.(png|jpe?g|svg|gif|webp|avif|ico|mov|mp4|webm|mp3|wav|ogg|woff2?|ttf|eot)(\?.*)?$/i

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const cdnUrl = (env.VITE_ASSETS_CDN_URL || '').replace(/\/+$/, '')

  return {
    plugins: [react()],
    experimental: {
      renderBuiltUrl(filename) {
        if (command === 'build' && cdnUrl && MEDIA_ASSET_RE.test(filename)) {
          return `${cdnUrl}/${filename.replace(/^\/+/, '')}`
        }
        return { relative: true }
      },
    },
    server: {
      fs: {
        allow: ['..']
      }
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './src/setupTests.js',
      css: true,
    },
  }
})
