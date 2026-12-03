/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '0.0.0.0', // reachable from the phone at http://<pc-ip>:5173
    port: 5173,
    strictPort: true,
  },
  test: {
    environment: 'jsdom',
  },
});
