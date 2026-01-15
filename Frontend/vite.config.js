import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/', // Ensure base path is set to root for production
  css: {
    devSourcemap: true
  },
  server: {
    host: '0.0.0.0', // Listen on all network interfaces
    port: 5173,       // Specify port
    strictPort: false, // Allow port to be automatically adjusted if 5173 is in use
    open: false       // Don't automatically open browser
  },
  build: {
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
          crypto: ['crypto-js']
        }
      }
    }
  }
})
