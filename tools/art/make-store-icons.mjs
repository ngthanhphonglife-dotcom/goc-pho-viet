import sharp from "sharp";
import fs from "node:fs";

const S = 1024;
const RED = "#AE1C3F";
const OUT = "assets";
fs.mkdirSync(OUT, { recursive: true });

async function compose(withBg, discR, cupScale) {
  const c = S / 2;
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + S + '" height="' + S + '">' +
    (withBg ? '<rect width="' + S + '" height="' + S + '" fill="' + RED + '"/>' : "") +
    '<circle cx="' + c + '" cy="' + c + '" r="' + Math.round(S * discR) +
    '" fill="#F5EDE0" stroke="#4B2E2E" stroke-width="' + (S / 64) + '"/></svg>';
  const cupSize = Math.round(S * cupScale);
  const cup = await sharp("tools/art/icons_svg/icon_sell.svg", { density: 600 })
    .resize(cupSize, cupSize, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  const top = Math.round(c - cupSize / 2 + S / 40);
  const left = Math.round(c - cupSize / 2);
  return sharp(Buffer.from(svg)).composite([{ input: cup, top, left }]);
}

const only = await compose(true, 0.34, 0.56);
await only.flatten({ background: RED }).removeAlpha().png().toFile(OUT + "/icon-only.png");

const fg = await compose(false, 0.30, 0.50);
await fg.png().toFile(OUT + "/icon-foreground.png");

await sharp({ create: { width: S, height: S, channels: 3, background: RED } })
  .png()
  .toFile(OUT + "/icon-background.png");

console.log(fs.readdirSync(OUT));