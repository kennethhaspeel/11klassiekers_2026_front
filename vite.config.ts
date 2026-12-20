import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import mkcert from "vite-plugin-mkcert";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),tailwindcss(), mkcert()],
    resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
   build: {
    outDir: path.resolve(import.meta.dirname, "../11klassiekers_2027_back/wwwroot"),
    emptyOutDir: true,
  },
  server: {
    https: {},
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": {
        target: "https://localhost:7276",
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
