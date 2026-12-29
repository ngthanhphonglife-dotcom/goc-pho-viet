import { defineConfig } from "vite";
// @ts-expect-error tệp .mjs thuần
import { webpArt } from "./tools/webp-plugin.mjs";

// Bản web chạy trên Netlify. Khi đóng gói app (Capacitor) dùng base "./".
export default defineConfig(({ mode }) => ({
  base: "./",
  plugins: [webpArt()],
  build: { target: "es2020", assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  server: { host: true },
}));
