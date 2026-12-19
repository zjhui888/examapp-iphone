import { defineConfig } from 'vite';
import { createRequire } from 'node:module';
import react from '@vitejs/plugin-react';
import { viteCommonjs } from '@originjs/vite-plugin-commonjs';

const require = createRequire(import.meta.url);

export default defineConfig({
  resolve: { alias: [
    { find: /^events$/, replacement: require.resolve('events/') },
    { find: /^url$/, replacement: require.resolve('url/') }
  ] },
  base: './',
  plugins: [react(), viteCommonjs()],
  optimizeDeps: {
    exclude: ['@cornerstonejs/dicom-image-loader'],
    include: ['dicom-parser']
  },
  worker: { format: 'es' },
  build: { target: 'es2022', sourcemap: false, chunkSizeWarningLimit: 2500 }
});
