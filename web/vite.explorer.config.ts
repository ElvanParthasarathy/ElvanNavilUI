import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  root: resolve(__dirname, 'explorer'),
  plugins: [react()],
  build: {
    outDir: resolve(__dirname, 'explorer-dist'),
    emptyOutDir: true,
  },
});
