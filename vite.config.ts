/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  build: {
    // El chunk de la escena 3D (three.js + r3f) pesa ~950 kB y se carga aparte (lazy);
    // es esperado, así que subimos el límite del aviso en vez de trocear a mano.
    chunkSizeWarningLimit: 1000,
  },
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['tests/setup.ts'],
  },
});
