import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const PYODIDE_RUNTIME_FILES = [
  'pyodide.mjs',
  'pyodide.asm.mjs',
  'pyodide.asm.wasm',
  'pyodide-lock.json',
  'python_stdlib.zip',
];

const MIME_BY_EXT: Record<string, string> = {
  '.mjs': 'application/javascript; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.wasm': 'application/wasm',
  '.json': 'application/json; charset=utf-8',
  '.zip': 'application/zip',
};

export default defineConfig(() => {
  const pyodideSrcDir = path.resolve(import.meta.dirname, 'node_modules/pyodide');

  return {
    plugins: [
      react(),
      tailwindcss(),
      // Serves local Pyodide WebAssembly files under /pyodide/ in dev and writes
      // them into dist/pyodide/ during writeBundle so Workbox precaches them too.
      {
        name: 'local-pyodide-assets',
        configureServer(server) {
          server.middlewares.use('/pyodide', (req, res, next) => {
            const reqUrl = (req.url ?? '/').split('?')[0].replace(/^\/+/, '');
            if (!reqUrl || !PYODIDE_RUNTIME_FILES.includes(reqUrl)) {
              next();
              return;
            }
            const filePath = path.join(pyodideSrcDir, reqUrl);
            if (!fs.existsSync(filePath)) {
              next();
              return;
            }
            const ext = path.extname(filePath);
            res.setHeader('Content-Type', MIME_BY_EXT[ext] || 'application/octet-stream');
            fs.createReadStream(filePath).pipe(res);
          });
        },
        writeBundle(): void {
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const distPyodideDir = path.join(distDir, 'pyodide');
          if (!fs.existsSync(pyodideSrcDir)) return;
          fs.mkdirSync(distPyodideDir, { recursive: true });
          for (const file of PYODIDE_RUNTIME_FILES) {
            const srcFile = path.join(pyodideSrcDir, file);
            if (fs.existsSync(srcFile)) {
              fs.copyFileSync(srcFile, path.join(distPyodideDir, file));
            }
          }
        },
      },
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'favicon.svg',
          'app-icon.svg',
          'apple-touch-icon.png',
          'logo-primary.svg',
          'logo-transparent.svg',
        ],
        manifest: {
          id: '/',
          name: 'THE LAST PROGRAMMER',
          short_name: 'LastProg',
          description:
            'Year 2095 post-apocalyptic 3D survival & real Python coding adventure. One World. One Survivor. One Last Chance.',
          theme_color: '#07080A',
          background_color: '#07080A',
          display: 'standalone',
          orientation: 'any',
          start_url: '/',
          scope: '/',
          categories: ['games', 'education'],
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          maximumFileSizeToCacheInBytes: 15 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,mjs,wasm,json,zip}'],
          navigateFallback: '/index.html',
          runtimeCaching: [
            {
              urlPattern: /\/pyodide\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'pyodide-wasm-runtime',
                expiration: {
                  maxEntries: 12,
                  maxAgeSeconds: 60 * 60 * 24 * 90,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-stylesheets',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-webfonts',
                expiration: {
                  maxEntries: 12,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
    ],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (
              id.includes('/node_modules/three/') ||
              id.includes('/node_modules/@react-three/')
            ) {
              return 'three-vendor';
            }
            if (
              id.includes('/node_modules/codemirror/') ||
              id.includes('/node_modules/@codemirror/') ||
              id.includes('/node_modules/@lezer/')
            ) {
              return 'codemirror-vendor';
            }
            return undefined;
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    worker: {
      format: 'es',
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
