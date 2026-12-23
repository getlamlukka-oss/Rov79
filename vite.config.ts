import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type ProxyOptions} from 'vite';

const LOOPBACK = new Set(['127.0.0.1', 'localhost', '[::1]']);
const isLoopbackAddress = (addr?: string) =>
  !!addr && ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(addr);

// Live mode talks to the queue backend through this proxy (set QUEUE_BACKEND_URL).
// The backend refuses a request whose Origin is not its own host, so the proxy rewrites Origin,
// but only for this dev server's own page: a page on another site keeps its Origin and is refused.
function backendProxy(target: string): Record<string, ProxyOptions> {
  const url = new URL(target);
  if (!LOOPBACK.has(url.hostname)) {
    throw new Error('QUEUE_BACKEND_URL must be a loopback address, e.g. http://127.0.0.1:8080');
  }
  return {
    '/api': {
      target: url.origin,
      changeOrigin: true,
      // Website sessions and upstream tokens live behind /api: keep it to this machine even when
      // the dev server listens on 0.0.0.0.
      bypass: (req) => (isLoopbackAddress(req.socket.remoteAddress) ? undefined : false),
      configure: (proxy) => {
        proxy.on('proxyReq', (proxyReq, req) => {
          const origin = req.headers.origin;
          if (origin && origin === `http://${req.headers.host}`) proxyReq.setHeader('origin', url.origin);
        });
      },
    },
  };
}

export default defineConfig(() => {
  const backend = process.env.QUEUE_BACKEND_URL;
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      // public/ only holds reference screenshots the console never uses: keep them out of dist/,
      // which is what gets served.
      copyPublicDir: false,
      // No data: URIs (Vite inlines files under 4 KB by default): the CSP allows fonts and images
      // from 'self' only.
      assetsInlineLimit: 0,
    },
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      proxy: backend ? backendProxy(backend) : undefined,
    },
  };
});
