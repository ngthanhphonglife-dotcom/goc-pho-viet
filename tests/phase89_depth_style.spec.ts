import { expect, test, type Page } from "@playwright/test";
import * as fs from "node:fs";
import { boot, type Safe } from "./helpers";

// 0.101.102 — đổi kiểu quầy là xe ngoài phố đổi màu thật; chị Hạnh dáng nữ; cây, đèn, bảng thông báo công viên không dính nhau; dãy nhà sau có đường nhỏ ngăn cách.
const SHOT = process.env.SHOT89;
const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, t = g.time, st = g.state; return ${fn}; })()`) as Promise<any>;

/** Ảnh xe (mái + thân) đang hiện trên phố, thu nhỏ 24×48 điểm, đọc thẳng từ texture. */
const cart = (page: Page) => G(page, `(() => { const c = w.canopyTops.find((x) => x.main.visible), out = []; for (const sp of [c.top, c.main]) { const k = document.createElement("canvas"); k.width = k.height = 24; const x = k.getContext("2d", { willReadFrequently: true }); x.drawImage(sp.texture.source.resource, 0, 0, 24, 24); out.push(...x.getImageData(0, 0, 24, 24).data); } return out; })()`) as Promise<number[]>;
/** Độ khác màu trung bình trên những điểm có hình. */
const diff = (a: number[], b: number[]) => { let s = 0, n = 0; for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 200 && b[i + 3] > 200) { s += Math.hypot(a[i] - b[i], a[i + 1] - b[i + 1], a[i + 2] - b[i + 2]); n++; } return s / n; };

test("Đổi kiểu quầy: xe ngoài phố đổi màu ở mọi cấp, giữ sau khi tải lại", async ({ page }, info) => {
  test.setTimeout(240_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: false });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await G(page, "(t.set(3, 600), st.update((d) => { d.money = 90_000_000; d.reputation = 400; d.repLevel = 5; }), 0)");
  for (const lv of [0, 1, 2, 3]) {
    await G(page, `(st.update((d) => { d.upgrades = { ...d.upgrades, canopy: ${lv} }; }), b.showStall(), 0)`);
    expect(await G(page, "w.canopyTops.filter((x) => x.top.visible).length")).toBe(1);
    const seen: number[][] = [], names: string[] = [];
    for (const k of [0, 1, 2]) {
      await G(page, `(b.pickStyle(${k}), b.decoratePanel.close(), w.step(0.1), 0)`);
      seen.push(await cart(page)); names.push(await G(page, "w.cartShown"));
      if (SHOT) { await page.addStyleTag({ content: "#screens, .overlay, .toast { display: none !important }" }); await page.waitForTimeout(300); await page.screenshot({ path: `${SHOT}/style_${lv}_${k}.png` }); }
    }
    expect(new Set(names).size, `cấp ${lv}: ${names}`).toBe(3);
    for (const [i, j] of [[0, 1], [1, 2], [0, 2]]) expect(diff(seen[i], seen[j]), `cấp ${lv}: kiểu ${i} và ${j}`).toBeGreaterThan(10);
  }
  // 0.101.103: bảng hiệu không treo trên mái nữa, chỉ làm nổi chữ trên biển tên ở thân xe
  expect(await G(page, "(w.setBrandSign(1), w.brandSignShown.visible && !w.actors.children.some((c) => /brand-sign/.test(c.label || '')))")).toBe(true);
  await G(page, "(w.setBrandSign(0), 0)");
  // xoay máy (dựng lại phố) vẫn đúng kiểu đang chọn
  const base = await G(page, "w.cartShown");
  const now = await cart(page);
  await G(page, "(b.pickStyle(1), b.decoratePanel.close(), 0)");
  const other = await cart(page);
  await G(page, "(b.pickStyle(2), b.decoratePanel.close(), 0)");
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(1500);
  const again = await cart(page);
  expect(await G(page, "w.cartShown")).toBe(base);
  expect(diff(now, again)).toBeLessThan(diff(other, again));
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Bố cục phố: bảng, cây, đèn không dính nhau; có đường nhỏ trước dãy nhà sau", () => {
  const d = JSON.parse(fs.readFileSync("public/art/world/layers.json", "utf8"));
  const L = Object.fromEntries(d.layers.map((l: any) => [l.name, l]));
  const main = L.main.sprites as any[], box = (id: string) => main.find((s) => s.id?.startsWith(id));
  const notice = box("fx_notice_"), tree = box("tree_zone1");
  expect(notice.x + notice.w).toBeLessThan(tree.x);
  for (const lamp of main.filter((s) => s.id?.startsWith("fx_lamp"))) expect(lamp.x + lamp.w <= notice.x || lamp.x >= notice.x + notice.w, lamp.id).toBe(true);
  const fly = d.hotspots.find((h: any) => h.id === "flyer");
  expect((fly.rect[0] + fly.rect[2]) / 2).toBe(notice.x + notice.w / 2);
  const back = L.back.sprites as any[], lanes = back.filter((s) => s.file === "lane.jpg");
  expect(lanes.length * 1200).toBeGreaterThanOrEqual(L.back.width);
  for (const s of back.filter((x) => x.file.startsWith("bk_"))) expect(s.y + s.h).toBeLessThan(1270);     // chân nhà sau nằm trên mép vỉa hè (1270)
});
