// defineConfig from vitest/config re-exports vite's with the `test` field typed
// (vitest 4 dropped the `/// <reference types="vitest/config" />` augmentation).
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react-swc';
import { serviceWorkerPlugin } from '@sudobility/di_web/vite';
import path from 'path';
import packageJson from './package.json';

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(packageJson.version),
  },
  test: {
    // The defaults (5 s a test, 10 s a hook) are too tight when the machine is
    // busy, e.g. while push_projects.sh validates the repos one after another:
    // a test that loads a large module graph then times out without being wrong.
    testTimeout: 30000,
    hookTimeout: 30000,
    globals: true,
    environment: 'happy-dom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    // Route raidr_ui through Vite so its side-effect CSS import (@xyflow) is
    // handled instead of hitting Node's loader as an external node_modules file.
    server: { deps: { inline: ['@sudobility/raidr_ui'] } },
  },
  resolve: {
    dedupe: [
      'react',
      'react-dom',
      '@tanstack/react-query',
      'react-helmet-async',
      '@sudobility/components',
      '@sudobility/building_blocks',
      '@sudobility/di_web',
      '@sudobility/di',
      '@sudobility/types',
      '@sudobility/components/subscription',
      '@sudobility/entity_client',
      'firebase',
      'firebase/app',
      'firebase/analytics',
      '@sudobility/raidr_client',
      '@sudobility/raidr_lib',
      '@sudobility/raidr_ui',
      '@xyflow/react',
    ],
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  plugins: [react(), serviceWorkerPlugin()],
  build: {
    target: 'esnext',
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks: id => {
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/scheduler/') ||
            id.includes('node_modules/react-router')
          ) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/@tanstack/')) return 'query';
          if (id.includes('node_modules/@radix-ui/')) return 'radix-ui';
          if (id.includes('node_modules/react-markdown') || id.includes('node_modules/remark') || id.includes('node_modules/micromark') || id.includes('node_modules/mdast') || id.includes('node_modules/unified')) {
            return 'markdown';
          }
          if (id.includes('node_modules/@heroicons/')) return 'icons';
          // Firebase Analytics: its own chunk, like sudojo_app
          if (id.includes('node_modules/firebase/') || id.includes('node_modules/@firebase/')) {
            return 'firebase';
          }
          if (id.includes('node_modules/@sudobility/raidr_')) return 'raidr';
          if (
            id.includes('node_modules/@sudobility/') ||
            id.includes('node_modules/i18next') ||
            id.includes('node_modules/react-i18next')
          ) {
            return 'sudobility-core';
          }
        },
      },
    },
  },
  optimizeDeps: {
    include: ['react', 'react/jsx-runtime', 'react-dom', 'react-router-dom', '@tanstack/react-query', '@sudobility/components'],
    exclude: ['@sudobility/raidr_lib', '@sudobility/raidr_client'],
  },
  server: {
    host: true,
    port: 5144,
    watch: { ignored: ['!**/node_modules/@sudobility/**'] },
    fs: { allow: ['..'] },
  },
});
