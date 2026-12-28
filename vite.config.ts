import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api/v1/disasters': {
        target: 'http://192.168.1.69:8082',
        changeOrigin: true,
      },
      '/api/v1/vessels': {
        target: 'http://192.168.1.45:8081',
        changeOrigin: true,
      },
      '/weather/v1': {
        target: 'http://192.168.1.44:8080',
        changeOrigin: true,
      },
      '/api/v1/exchange-rates': {
        target: 'http://192.168.1.54:8085',
        changeOrigin: true,
      },
    },
  },
});
