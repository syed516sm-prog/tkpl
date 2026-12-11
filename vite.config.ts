import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
// @ts-expect-error local mjs server module
import { handleAuctionApiRequest } from './scripts/auction_server.mjs';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'tkpl-local-auction-api',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url?.startsWith('/api/auction/')) {
            const handled = handleAuctionApiRequest(req, res, 5173);
            if (handled) return;
          }
          next();
        });
      },
    },
  ],
  server: {
    host: true,
    port: 5173,
    // The Razorpay functions live in `api/` and only run under Vercel's runtime.
    // Run `vercel dev` (port 3000) alongside `npm run dev` to test the full
    // payment + receipt flow locally; UI-only work needs neither.
    proxy: {
      '/api/razorpay': 'http://localhost:3000',
      '/api/public-stats': 'http://localhost:3000',
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/modules/core/test/setup.ts',
  },
});
