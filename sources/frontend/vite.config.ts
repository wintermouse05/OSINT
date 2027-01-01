import {fileURLToPath} from 'node:url';
import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [react()],
  server: {host: '127.0.0.1', port: 8080, strictPort: true, allowedHosts: ['127.0.0.1', 'localhost']},
  preview: {host: '127.0.0.1', port: 8080, strictPort: true},
  build: {outDir: 'dist', emptyOutDir: true},
});
