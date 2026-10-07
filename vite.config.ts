import { defineConfig } from "vite";

// Bản web chạy trên Netlify. Khi đóng gói app (Capacitor) dùng base "./".
export default defineConfig(({ mode }) => ({
  base: "./",
  build: { target: "es2020", assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  server: { host: true },
}));
