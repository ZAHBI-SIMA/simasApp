import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';
import type { ServerOptions } from 'http-proxy';

// Proxy silencieux : remplace le logger d'erreur Vite par un handler
// qui renvoie 503. isOfflineError() côté client détecte le 503 et
// bascule sur le fallback offline — plus d'erreur rouge dans la console.
function silentProxy(target: string): ServerOptions & { changeOrigin: boolean; configure: (proxy: any) => void } {
  return {
    target,
    changeOrigin: true,
    configure: (proxy: any) => {
      proxy.removeAllListeners('error');
      proxy.on('error', (_err: Error, _req: any, res: any) => {
        if (res && !res.headersSent) {
          res.writeHead(503, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, message: 'Backend indisponible', offline: true }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api':     silentProxy('http://localhost:3000'),
      '/uploads': silentProxy('http://localhost:3000'),
    },
  },
});
