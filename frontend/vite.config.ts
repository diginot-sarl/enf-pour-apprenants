import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { 'lucide-react': fileURLToPath(new URL('./src/components/shared/icons.tsx', import.meta.url)), '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: { manifest: true },
  server: {
    port: 5173,
    strictPort: true,
    proxy: { '/api': { target: 'http://127.0.0.1:8090', changeOrigin: true } },
  },
})
