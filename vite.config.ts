import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    publicDir: path.resolve(__dirname, 'frontend/public'),
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
        '@frontend': path.resolve(__dirname, 'frontend'),
        '@backend': path.resolve(__dirname, 'backend'),
        '@database': path.resolve(__dirname, 'database'),
        '@app': path.resolve(__dirname, 'frontend/app'),
        '@components': path.resolve(__dirname, 'frontend/components'),
        '@lib': path.resolve(__dirname, 'frontend/lib'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            const normalized = id.replace(/\\/g, '/');
            if (!normalized.includes('/node_modules/')) return;
            if (normalized.includes('/node_modules/three/')) return 'three';
            if (normalized.includes('/node_modules/leaflet/')) return 'leaflet';
            if (normalized.includes('/node_modules/@supabase/')) return 'supabase';
            if (normalized.includes('/node_modules/papaparse/')) return 'papaparse';
            if (
              normalized.includes('/node_modules/react/') ||
              normalized.includes('/node_modules/react-dom/') ||
              normalized.includes('/node_modules/scheduler/')
            ) {
              return 'react-vendor';
            }
          },
        },
      },
    },
  };
});
