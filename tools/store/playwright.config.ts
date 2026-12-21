import { defineConfig } from "@playwright/test";

/** Chụp bộ ảnh App Store từ bản đã build:  npm run build && npx playwright test -c tools/store/playwright.config.ts */
const chromium = { executablePath: process.env.PW_CHROMIUM || "/opt/pw-browsers/chromium", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] };
export default defineConfig({
  testDir: ".",
  testMatch: "shots.spec.ts",
  timeout: 1_800_000,
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:4173/", launchOptions: chromium },
  webServer: { command: "npx vite preview --port 4173 --strictPort", url: "http://localhost:4173/", reuseExistingServer: true, cwd: "../.." },
  projects: [
    // iPhone 6,9" nằm ngang (từ 0.101.72 game chỉ chơi ngang): 2868×1320
    { name: "iphone", use: { viewport: { width: 956, height: 440 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, launchOptions: chromium }, metadata: { safe: { top: 0, bottom: 21, left: 59, right: 59 } } },
    // iPad 13" nằm ngang: 2752×2064
    { name: "ipad", use: { viewport: { width: 1376, height: 1032 }, deviceScaleFactor: 2, hasTouch: true, launchOptions: chromium } },
  ],
});
