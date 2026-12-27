import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

const backend = 'https://foodpilot-ai-backend.onrender.com'

export default defineConfig({
  devtools: {
    apply: 'serve',
  },

  plugins: [
    react(),
    tailwindcss(),
  ],

  server: {
    port: 5173,
    strictPort: true,

    proxy: {
      '/api': {
        target: backend,
        changeOrigin: true,
      },
      '/mcp': {
        target: backend,
        changeOrigin: true,
      },
    },
  },
})