import { rmSync } from "node:fs";
rmSync("dist/thu-am.html", { force: true });
console.log("Removed thu-am.html from app build");
