import { writeFileSync } from 'node:fs';
import { getPrimer } from './src/data/primers';
import { TRACKS } from './src/data/curriculum';
import { protectedTracks } from './server/access.mjs';
import { loadEnv, defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const catalog = JSON.stringify(TRACKS.map(track => ({
  ...track,
  lessons: track.lessons.map(lesson => ({ ...lesson, primer: getPrimer(lesson.id) })),
})));

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'private-curriculum',
      generateBundle(_, bundle) {
        for (const chunk of Object.values(bundle)) {
          if (chunk.type !== 'chunk') continue;
          for (const id of Object.keys(chunk.modules)) {
            if (/\/src\/data\/(tracks\/|primers\.|curriculum\.)/.test(id)) {
              this.error('Material de aula no pacote público: ' + id);
            }
          }
        }
      },
      writeBundle() {
        writeFileSync('server/catalog.json', catalog);
      },
      configureServer: installTracks,
      configurePreviewServer: installTracks,
    },
  ],
  server: {
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/data/tracks/**', '**/data/primers.ts', '**/data/curriculum.ts', '**/server/catalog.json'],
    },
  },
  resolve: {
    alias: {
      'react-native': 'react-native-web',
    },
    extensions: ['.web.tsx', '.web.ts', '.web.js', '.tsx', '.ts', '.js'],
  },
  define: {
    global: 'globalThis',
    __DEV__: JSON.stringify(process.env.NODE_ENV !== 'production'),
  },
  build: {
    target: 'es2020',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-native-web'],
          'firebase-vendor': ['firebase/app', 'firebase/auth', 'firebase/firestore'],
        },
      },
    },
  },
});

function installTracks(server) {
  const env = loadEnv(server.config.mode, process.cwd());
  server.middlewares.use(
    '/api/tracks',
    protectedTracks(() => catalog, env),
  );
}
