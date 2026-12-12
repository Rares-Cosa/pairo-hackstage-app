import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Browser calls /api/* on the Vite dev server, which forwards them to Express.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
