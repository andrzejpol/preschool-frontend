import {fileURLToPath} from 'node:url'
import {federation} from '@module-federation/vite'
import react from '@vitejs/plugin-react'
import {loadEnv} from 'vite'
import {defineConfig} from 'vitest/config'

export default defineConfig(({mode}) => {
  // Adresy, pod którymi działają mikrofrontendy.
  const env = loadEnv(mode, process.cwd());
  const groupsUrl = env.VITE_GROUPS_URL ?? 'http://localhost:5174';
  const messagesUrl = env.VITE_MESSAGES_URL ?? 'http://localhost:5175';

  return {
    plugins: [
      react(),
      !process.env.VITEST && federation({
        name: 'shell',
        remotes: {
          groups: {
            type: 'module',
            name: 'groups',
            entry: `${groupsUrl}/remoteEntry.js`,
          },
          messages: {
            type: 'module',
            name: 'messages',
            entry: `${messagesUrl}/remoteEntry.js`,
          },
        },
        // Jedna kopia dla shella i remote'ów. Dwa Reacty zepsułyby hooki,
        // a dwa routery: linki wewnątrz Groups.
        shared: {
          react: {singleton: true},
          'react-dom': {singleton: true},
          'react-router-dom': {singleton: true},
        },
        dts: false,
      }),
    ],
    server: {port: 5173, strictPort: true},
    build: {target: 'esnext'},
    esbuild: {
      target: 'esnext',
    },
    optimizeDeps: {
      esbuildOptions: {
        target: 'esnext',
      },
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './src/setupTests.js',
      // W testach nie ma serwerów mikrofrontendów, więc importy prowadzą wprost do kodu.
      alias: {
        'groups/GroupsApp': fileURLToPath(new URL('../groups/src/GroupsApp.tsx', import.meta.url)),
        'messages/MessagesApp': fileURLToPath(new URL('../messages/src/MessagesApp.tsx', import.meta.url)),
      },
    },
  };
});
