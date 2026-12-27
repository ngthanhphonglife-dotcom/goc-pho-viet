import { expect, test } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.105.1 — chữ trên dải tiêu đề nằm giữa phần dải đỏ, không bị cắt; chữ trong nút nằm gọn giữa khung.
const PANELS = ["stallPanel", "shopPanel", "dreamPanel", "staffPanel", "rivalPanel", "roastPanel", "officesPanel", "cafePanel", "decoratePanel", "debtPanel", "upgradePanel", "savesPanel", "seasonPanel", "mapPanel", "settingsPanel"];
test("0.105.1: tiêu đề và nút của các bảng không lệch, không cắt chữ", async ({ page }, info) => {
  test.setTimeout(180_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { dream: true, rival: true, roast: true, basicSettings: true, hud: true } as object);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.evaluate(() => { const g = (window as any).__gpv; g.state.update((d: any) => { d.money = 4_000_000; d.reputation = 186; d.repLevel = 4; d.rival = { stage: "open", announced: 1, opened: 1 }; }); });
  const bad: string[] = [];
  for (const name of PANELS) {
    await page.evaluate((n) => { const p = (window as any).__gpv.boot[n]; if (n === "settingsPanel") p.show(() => {}, () => {}); else p.show(); }, name);
    await page.waitForTimeout(500);
    bad.push(...await page.evaluate((n) => {
      const o = [...document.querySelectorAll(".overlay.open")].pop()!, out: string[] = [];
      const h = o.querySelector(".card .head")!.getBoundingClientRect(), t = o.querySelector<HTMLElement>(".card .head > span")!, x = o.querySelector(".card .head .x")!.getBoundingClientRect(), r = t.getBoundingClientRect();
      const at = (a: DOMRect) => ((a.top + a.bottom) / 2 - h.top) / h.height;
      if (Math.abs(at(r) - 0.394) > 0.03) out.push(`${n}: tiêu đề ở ${at(r).toFixed(3)}`);
      if (Math.abs(at(x) - 0.394) > 0.03) out.push(`${n}: nút đóng ở ${at(x).toFixed(3)}`);
      if (t.scrollHeight > t.clientHeight + 1) out.push(`${n}: tiêu đề bị cắt`);
      const q = document.createRange();
      for (const b of o.querySelectorAll<HTMLElement>(".modal-body .btn")) {
        if (!b.offsetParent || b.childElementCount > 1 || !b.textContent!.trim()) continue;
        q.selectNodeContents(b); const a = q.getBoundingClientRect(), z = b.getBoundingClientRect();
        if (a.left < z.left || a.right > z.right || a.top < z.top || a.bottom > z.bottom || Math.abs((a.top + a.bottom - z.top - z.bottom) / 2) > 3) out.push(`${n}: nút "${b.textContent}" lệch`);
      }
      return out;
    }, name));
    for (let i = 0; i < 3 && await page.locator(".overlay.open").count(); i++) { await page.keyboard.press("Escape"); await page.waitForTimeout(260); }
  }
  expect(bad).toEqual([]);
  expect(errors, errors.join("\n")).toEqual([]);
});
