import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          utils: ['jspdf', 'xlsx']
        }
      }
    }
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    https: false, // Set to true for HTTPS in development
    headers: {
      'Service-Worker-Allowed': '/'
    }
  },
  preview: {
    https: false, // Set to true for HTTPS in preview
    headers: {
      'Service-Worker-Allowed': '/'
    }
  }
});
