import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost/training', // Adjust if your local server is different
        changeOrigin: true,
        secure: false,
      },
      '/uploads': {
        target: 'http://localhost/training',
        changeOrigin: true,
        secure: false,
      }
    }
  },
  base: '/training/',
})
