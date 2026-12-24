import { copyFileSync, rmSync } from "node:fs";
rmSync("dist/thu-am.html", { force: true });
console.log("Removed thu-am.html from app build");
// Icon app luôn lấy từ icon mới nhất trên main (public/icons/icon-1024.png), khỏi bị sót như trước bản 0.101.105.
copyFileSync("public/icons/icon-1024.png", "ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png");
console.log("App icon <- public/icons/icon-1024.png");
