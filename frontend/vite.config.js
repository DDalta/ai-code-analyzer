import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import svgr from "vite-plugin-svgr";
import path from "path";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    svgr(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
      "@components": path.resolve(import.meta.dirname, "./src/components")
    }
  },
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3000/",
        changeOrigin: true,
        // https://stackoverflow.com/questions/64677212/how-to-configure-proxy-in-vite
        // added event listeners to the proxy to see how the requests are transformed
        configure: (proxy, _options) => {
            proxy.on('error', (err, _req, res) => {
              console.log('proxy error', err);

              // confirms standard HTTP but checking if res has writeHead method and if the headers haven't been sent to client.
              if (typeof res.writeHead === 'function' && !res.headersSent) {
                res.writeHead?.(502);
                res.end?.();
              } else {
                // SSE
                res.destroy?.();
              }
            });
            proxy.on('proxyReq', (proxyReq, req, _res) => {
              console.log('Sending Request to the Target:', req.method, req.url);
            });
            proxy.on('proxyRes', (proxyRes, req, _res) => {
              console.log('Received Response from the Target:', proxyRes.statusCode, req.url);
            });
        }
      }
    }
  }
})
