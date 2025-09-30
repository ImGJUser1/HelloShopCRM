import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';
import tagger from '@dhiwise/component-tagger';
import path from 'path'; // add this import  

export default defineConfig({
  // Build config - outputs to 'build' folder for Electron compatibility
  base: './',
  build: {
    outDir: 'build',
    chunkSizeWarningLimit: 2000,
  },

  plugins: [
    tsconfigPaths(),
    react(),
    tagger(),
  ],
  resolve: {                 // add this block
    alias: {
       "@hooks": path.resolve(__dirname, "src/hooks"),
    },
  },

  server: {
    port: 3000, // Consistent with Vite output
    host: '0.0.0.0',
    strictPort: true,
    allowedHosts: ['.amazonaws.com', '.builtwithrocket.new'],

    // Proxy API requests to backend server at port 5000 (use 127.0.0.1 to avoid IPv6 issues)
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000', // Changed from localhost to 127.0.0.1
        changeOrigin: true,
        secure: false,
        // Enable debug logging
        logLevel: 'debug',
        // Rewrite path to ensure correct routing
        rewrite: (path) => path.replace(/^\/api/, '/api'),
        // Handle proxy events for debugging
        onProxyReq: (proxyReq, req, res) => {
          console.log(`[Vite Proxy] Request: ${req.method} ${req.url} -> ${proxyReq.getHeader('host')}${proxyReq.path}`);
        },
        onProxyRes: (proxyRes, req, res) => {
          console.log(`[Vite Proxy] Response: ${proxyRes.statusCode} for ${req.method} ${req.url}`);
        },
        onError: (err, req, res) => {
          console.error(`[Vite Proxy] Error for ${req.url}:`, err.message);
          res.status(500).json({ error: 'Proxy connection failed', details: err.message });
        },
      },
    },
  },
});
