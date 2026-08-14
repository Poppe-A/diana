import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';

/** Docker : `http://back:3000` · local : `http://localhost:3100` (port mappé sur l'hôte). */
const apiProxyTarget = process.env.VITE_API_PROXY_TARGET ?? 'http://localhost:3100';

export default defineConfig({
  plugins: [react(), svgr()],
  server: {
    host: '0.0.0.0',
    port: 5273,
    proxy: {
      '/api': {
        target: apiProxyTarget,
        changeOrigin: true,
      },
    },
  },
});
