import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, Plugin} from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// LINT.IfChange(aistudio_media_plugin)
function aistudioMediaPlugin(): Plugin {
  return {
    name: 'vite-plugin-aistudio-media',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url && req.url.startsWith('/assets/aistudio/')) {
          const rawPath = req.url.split('?')[0].split('#')[0];
          try {
            const decodedPath = decodeURIComponent(rawPath);
            const relativePath = decodedPath.replace(/^\//, '');
            const aistudioDir = path.resolve(
              __dirname,
              'public',
              'assets',
              'aistudio',
            );
            const filePath = path.resolve(__dirname, 'public', relativePath);
            if (
              filePath.startsWith(aistudioDir + path.sep) &&
              fs.existsSync(filePath) &&
              fs.statSync(filePath).isFile()
            ) {
              const ext = path.extname(filePath).toLowerCase();
              const mimeMap: Record<string, string> = {
                '.jpg': 'image/jpeg',
                '.jpeg': 'image/jpeg',
                '.png': 'image/png',
                '.gif': 'image/gif',
                '.webp': 'image/webp',
                '.svg': 'image/svg+xml',
                '.bmp': 'image/bmp',
                '.ico': 'image/x-icon',
                '.mp4': 'video/mp4',
                '.webm': 'video/webm',
                '.ogv': 'video/ogg',
                '.mp3': 'audio/mpeg',
                '.wav': 'audio/wav',
                '.ogg': 'audio/ogg',
                '.pdf': 'application/pdf',
              };
              res.setHeader(
                'Content-Type',
                mimeMap[ext] || 'application/octet-stream',
              );
              res.setHeader('Cache-Control', 'no-cache');
              fs.createReadStream(filePath).pipe(res);
              return;
            }
          } catch {
            // Fall through if URI decoding or file access fails
          }
        }
        next();
      });
    },
  };
}
// LINT.ThenChange(//depot/google3/java/com/google/alkali/boq/makersuite/applet_dev_service/templates/initializers/react_theme/vite.config.ts:aistudio_media_plugin)

export default defineConfig(() => {
  // agrichem-guide.vercel.app is served by Vercel at the domain root, so
  // `base` is `/`. GitHub Pages remains a github.io fallback — set
  // `BASE_PATH=/<repo>/` in CI if that path deploy is needed.
  const BASE_PATH = process.env.BASE_PATH || '/';
  // Vite requires `base` to be an absolute path that starts and ends with '/'.
  const base = BASE_PATH.startsWith('/') && BASE_PATH.endsWith('/')
    ? BASE_PATH
    : '/';

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      aistudioMediaPlugin(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'auto',
        includeAssets: [
          'favicon.ico',
          'favicon-32.png',
          'apple-touch-icon.png',
          'og-image.png',
          'icons/*.png',
          // Hero background photograph (HomeView.css) — was missing from precache,
          // causing the Home hero to fall back to a flat gradient when offline.
          'hero-field.jpg',
          // Partner-app logos (local fallbacks used by HomeView).
          'partner-*.png',
          // Self-hosted fonts CSS + woff2 files (replaces Google Fonts CDN).
          'fonts/fonts.css',
          'fonts/*.woff2',
          // agrichem-guide.vercel.app is served by Vercel, not GitHub Pages.
        ],
        // Single source of truth for the PWA manifest (served at
        // /manifest.webmanifest and linked automatically by vite-plugin-pwa).
        manifest: {
          id: base,
          name: 'PesticideNext — Smart Pesticide Reference & Resistance Management',
          short_name: 'PesticideNext',
          description: 'Bangladesh field-crop reference: DAE-registered pesticides, tank-mix calculator, IRAC/FRAC/HRAC MoA rotation planner, safety checklists, and an offline pocket-book guide. বালাইনাশক তথ্য ও বালাই প্রতিরোধ ব্যবস্থাপনা।',
          lang: 'bn',
          dir: 'ltr',
          categories: ['agriculture', 'reference', 'productivity'],
          theme_color: '#006a4e',
          background_color: '#f5f8f5',
          display: 'standalone',
          orientation: 'portrait',
          // start_url + scope track `base` so PWA install works on both the
          // custom domain (base='/') and the raw github.io subpath.
          start_url: `${base}?source=pwa`,
          scope: base,
          icons: [
            { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: '/icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
          ]
        },
        workbox: {
          // Cache id prefixes every Workbox cache name. Bumping it from the
          // default `workbox-precache-v2` to `pn-v3-precache-v2` forces
          // every returning user to download a fresh precache — the old
          // `workbox-precache-v2` cache becomes orphaned and is purged by
          // the cleanup hook in src/main.tsx (deleteOldCachesIfAny).
          // Bump this string on every breaking release so users never get
          // stuck on a stale cached bundle (old OG image, old tagline,
          // pre-rename branding, etc.).
          cacheId: 'pn-v6',
          // Only precache files the app needs to function: JS, CSS, HTML, fonts,
          // icons, manifest, and the runtime database JSON. Download-only files
          // (PDFs, XLSX, CSVs) are served on demand via runtime cache.
          globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg,jpeg,woff,woff2,json,webmanifest}'],
          // Take over from any previous service worker IMMEDIATELY and purge
          // old precaches. Without this, returning visitors keep getting the
          // stale cached bundle (e.g. the old 1,256-product dataset) instead
          // of a stale cached catalogue.
          skipWaiting: true,
          clientsClaim: true,
          cleanupOutdatedCaches: true,
          // The runtime database JSON is ~7.5 MB and needs to be precached
          // for offline use. 10 MiB gives headroom for the JSON + app shell.
          // (Previously 16 MiB was needed for the 7.2 MB inline TS chunk;
          // that chunk is now gone — the data is fetched as JSON at runtime.)
          maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
          runtimeCaching: [
            {
              urlPattern: /\/downloads\/pesticide_database\.json$/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'pn-v6-catalogue',
                expiration: {
                  maxEntries: 2,
                  maxAgeSeconds: 60 * 60 * 24,
                },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: /^\/api\/.*/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'api-cache',
                expiration: {
                  maxEntries: 100,
                  maxAgeSeconds: 60 * 60 * 24 * 7, // 7 days
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            // Runtime cache for download-only files (PDFs, XLSX, CSVs).
            // These are NOT precached (to save ~9 MB of precache space) but
            // are cached on first download so subsequent downloads are instant.
            {
              urlPattern: /^\/downloads\/.*\.(?:pdf|xlsx|csv)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'downloads-cache',
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
                },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            // Safety-net runtime cache for any remaining cross-origin image
            // requests (e.g. partner-app logos if a future edit re-points to
            // a remote host). CacheFirst with a long TTL so a single hit is
            // enough to serve the asset offline thereafter.
            {
              urlPattern: /\.(?:png|jpg|jpeg|svg|webp|gif)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'image-cache',
                expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
          ],
        },
        devOptions: {
          enabled: false,
          type: 'module',
        },
      })
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
      dedupe: ['react', 'react-dom'],
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: false,
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      allowedHosts: ['.monkeycode-ai.live'],
    },
  };
});
