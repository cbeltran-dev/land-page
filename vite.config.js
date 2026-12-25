import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// "npm run build" genera dist/ para el hosting; "build:single" genera un único HTML para compartir.
export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  return {
    base: './',
    plugins: [react(), single && viteSingleFile()],
    build: { outDir: single ? 'dist-single' : 'dist', chunkSizeWarningLimit: 800 },
  };
});
