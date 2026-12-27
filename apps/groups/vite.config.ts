import {federation} from '@module-federation/vite'
import react from '@vitejs/plugin-react'
import {defineConfig} from 'vitest/config'

const PORT = 5174;

export default defineConfig({
  // Względne ścieżki, bo pliki są ładowane ze strony shella (inny adres).
  base: './',
  plugins: [
    react(),
    // Testy sprawdzają zwykłe komponenty, więc nie potrzebują federacji.
    !process.env.VITEST && federation({
      name: 'groups',
      filename: 'remoteEntry.js',
      exposes: {
        './GroupsApp': './src/GroupsApp.tsx',
      },
      shared: {
        react: {singleton: true},
        'react-dom': {singleton: true},
        'react-router-dom': {singleton: true},
      },
      dts: false,
    }),
  ],
  server: {port: PORT, strictPort: true, origin: `http://localhost:${PORT}`},
  preview: {port: PORT, strictPort: true},
  // Zależności znane od startu. Inaczej Vite odkrywa je dopiero po wejściu
  // na Groups i przeładowuje całą stronę shella.
  optimizeDeps: {entries: ['src/GroupsApp.tsx']},
  build: {target: 'esnext'},
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
  },
});
