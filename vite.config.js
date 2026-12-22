import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 750,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('three-stdlib')) return 'three-stdlib';
            if (id.includes('node_modules/three/') || id.includes('node_modules\\three\\')) {
              return 'three-core';
            }
            if (id.includes('@react-three/postprocessing') || id.includes('postprocessing')) {
              return 'r3f-postprocessing';
            }
            if (id.includes('@react-three/fiber') || id.includes('@react-three/drei')) {
              return 'r3f-vendor';
            }
            if (id.includes('gsap') || id.includes('lucide-react')) {
              return 'ui-animation-vendor';
            }
          }
          return undefined;
        },
      },
    },
  },
});
