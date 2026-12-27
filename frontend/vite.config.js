import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    allowedHosts: ['d27ffea1-103a-49b7-885b-51e3a3fd1b4c--5173.westus3.adcproxy.io'],
    proxy: {
      '/api': 'http://localhost:3001'
    }
  }
});
