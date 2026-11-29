import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Relative paths so the build also opens from disk inside the Electron shell.
  base: './',
  plugins: [react(), tailwindcss()],
  // Two pages: the landing site (prerendered) and the desktop-style workspace app.
  build: {
    rollupOptions: {
      input: { main: 'index.html', app: 'app.html', field: 'field.html', studio: 'studio.html' },
    },
  },
  server: { host: '127.0.0.1', port: 4173, strictPort: true },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
});
