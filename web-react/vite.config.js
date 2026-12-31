import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { host: '0.0.0.0', allowedHosts: true },
  preview: { host: '0.0.0.0', allowedHosts: true },
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        treasure: 'treasure.html',
        map: 'map.html',
        route: 'route.html',
        detail: 'detail.html',
        craft: 'craft.html',
        homev2: 'home-v2.html',
        notfound: '404.html'
      }
    }
  }
});
