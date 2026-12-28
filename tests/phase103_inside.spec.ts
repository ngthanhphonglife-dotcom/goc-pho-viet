import { expect, test, type Page } from "@playwright/test";
import { boot, inRoom, type Safe } from "./helpers";

// Phase 103 — vào bên trong UBND, ngân hàng: thấy phòng, người trực sau quầy, nộp đơn ở quầy, chạm cửa ra phố.
const G = (page: Page, code: string) => page.evaluate((c) => { const g = (window as any).__gpv, b = g.boot, s = g.state.value, P = b.papers, w = g.world; return new Function("g", "b", "s", "P", "w", "st", "t", `return ${c}`)(g, b, s, P, w, g.state, b.time); }, code);
const play = async (page: Page) => {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
};
const box = (page: Page) => page.locator('[data-name="Inside"]');

test("Phase 103: hết giờ thì cửa đóng; trong giờ chạm toà nhà là vào trong, đủ tranh, không gì tràn màn", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { zones: true, debt: true, law: true, fair: true, health: true } as any);
  await play(page);
  await G(page, "(t.set(1, 6 * 60), b.visit(w.hotspots.find((h) => h.id === 'ubnd')), 0)");
  await expect(page.locator(".toast")).toContainText("UBND phường Hiên Nhà đang đóng cửa");
  expect(await G(page, "b.insidePanel.isOpen")).toBe(false);
  await G(page, "(t.set(1, 9 * 60), st.update((d) => { d.money = 3_000_000; }), 0)");
  for (const [id, who, n] of [["ubnd", "Chị Thảo", 4], ["nganhang", "Chị Ngân", 4], ["yte", "Cô Hoà", 2], ["congan", "Anh Dũng", 2], ["qltt", "Chú Quang", 2], ["home", "Bà Tám", 4], ["nhavanhoa", "Chú Lộc", 4], ["nhakhoa", "Bác sĩ Khánh", 2]] as const) {
    await G(page, `(b.visit(w.hotspots.find((h) => h.id === '${id}')), 0)`);
    await expect(box(page)).toBeVisible();
    await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy);
    await expect(box(page).locator(".in-plate strong")).toHaveText(who);
    await expect(box(page).locator(".in-job")).toHaveCount(n);
    const bad = await page.evaluate(() => {
      const root = document.querySelector<HTMLElement>('[data-name="Inside"]')!, W = innerWidth, H = innerHeight, out: string[] = [];
      for (const i of root.querySelectorAll<HTMLImageElement>(".in-bg img")) if (!i.complete || !i.naturalWidth) out.push("thiếu tranh " + i.src);
      for (const e of root.querySelectorAll<HTMLElement>(".in-top .btn, .in-pill, .in-say, .in-plate")) { const r = e.getBoundingClientRect(); if (r.left < 0 || r.right > W + 1 || r.bottom > H + 1) out.push("ngoài màn " + e.className); }
      for (const e of root.querySelectorAll<HTMLElement>(".in-job b, .in-job em, .in-tag, .in-sign")) if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== "inline") out.push("chữ tràn " + e.textContent);
      const scene = root.querySelector(".in-scene")!.getBoundingClientRect(), pic = root.querySelector(".in-pic")!.getBoundingClientRect(), desk = root.querySelector(".in-desk")!.getBoundingClientRect(), who = root.querySelector(".in-who")!.getBoundingClientRect();
      if (pic.left > scene.left + 1 || pic.right < scene.right - 1 || pic.top > scene.top + 1 || pic.bottom < scene.bottom - 1) out.push("tranh phòng không phủ kín");
      if (desk.left < scene.left - 1 || desk.right > scene.right + 1 || who.top < root.querySelector(".in-top")!.getBoundingClientRect().bottom) out.push("quầy hoặc người bị cắt");
      return out;
    });
    expect(bad).toEqual([]);
    await page.screenshot({ path: `test-results/shots/p103-${id}-${info.project.name.replace(/\W+/g, "_")}.png` });
    await box(page).locator('[data-in="out"]').tap();
    await expect(box(page)).toBeHidden();
    await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy);
  }
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 103: nộp đơn ở quầy, đóng dấu, gửi rút tiền; chạm cửa ra phố; giờ nghỉ giữ nguyên", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { zones: true });
  await play(page);
  await G(page, "(t.set(1, 9 * 60), st.update((d) => { d.money = 1_000_000; }), 0)");
  await G(page, "b.enterRoom('ubnd')");
  const m0 = await G(page, "s.minuteOfDay");
  await box(page).locator('[data-task="biz"]').tap();
  await expect(box(page).locator(".in-paper")).toContainText("Sau 1 ngày");
  await box(page).locator('[data-in="back"]').tap();                                  // để sau: chưa mất tiền
  expect(await G(page, "s.money")).toBe(1_000_000);
  await box(page).locator('[data-task="biz"]').tap();
  await box(page).locator('[data-in="ok"]').tap();
  await expect(box(page).locator(".in-stamp")).toHaveText("ĐÃ NHẬN");
  await expect(box(page).locator(".in-say")).toContainText("1 ngày nữa");
  expect(await G(page, "[P.status('biz'), s.money]")).toEqual(["pending", 900_000]);
  await expect(box(page).locator('.in-job[data-task="biz"]')).toBeDisabled();
  await expect(box(page).locator('.in-job[data-task="tax"]')).toBeDisabled();
  expect(await G(page, "s.minuteOfDay") - m0).toBeLessThan(2);                         // trong phòng thì phố đứng yên
  if ((page.viewportSize()!.width / page.viewportSize()!.height) >= 1.2) { await box(page).locator('[data-in="door"]').tap(); } else await box(page).locator('[data-in="out"]').tap();
  await expect(box(page)).toBeHidden();
  await inRoom(page, "nganhang", "account", "deposit500000", "deposit100000");
  expect(await G(page, "[P.savings, s.money]")).toEqual([600_000, 300_000]);
  await inRoom(page, "nganhang", "withdraw");
  expect(await G(page, "[P.savings, s.money]")).toEqual([0, 900_000]);
  // bảng Cơ quan phường: chỉ xem, có nút đi tới
  await G(page, "(b.officesPanel.show(), 0)");
  const off = page.locator('[data-name="Offices"]');
  await expect(off.locator("[data-go]")).toHaveCount(8);   // Phase 104–105: cơ quan nào cũng làm việc bên trong
  await off.locator('[data-go="nganhang"]').tap();
  await expect(box(page)).toBeVisible({ timeout: 30_000 });
  expect(await G(page, "b.insidePanel.room")).toBe("nganhang");
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 103: tiếng Anh đủ trong phòng", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe, { zones: true, debt: true, law: true, fair: true, health: true } as any);
  await page.evaluate(() => { sessionStorage.setItem("gpv.test.keep", "1"); localStorage.setItem("gpv.settings", JSON.stringify({ ...JSON.parse(localStorage.getItem("gpv.settings") ?? "{}"), lang: "en", heatV: 1 })); });
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  await play(page);
  await G(page, "(t.set(1, 9 * 60), st.update((d) => { d.money = 3_000_000; d.health = { energy: 60 }; d.debt = { arrears: 350_000, lateWeeks: 1 }; }), 0)");
  for (const [room, task] of [["ubnd", "sidewalk"], ["nganhang", "account"], ["yte", "health"], ["congan", "fire"], ["qltt", "price"], ["qltt", "rules"], ["home", "rent"], ["home", "nap"], ["nhavanhoa", "donate"], ["nhakhoa", "dental"], ["nhakhoa", "clean"]]) {
    await G(page, `b.enterRoom('${room}')`);
    await page.waitForTimeout(400);
    const vi = () => page.evaluate(() => [...document.querySelectorAll('[data-name="Inside"] *')].filter((e) => !e.children.length).map((e) => e.textContent ?? "").filter((t) => /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i.test(t.replace(/Hiên Nhà|HIÊN NHÀ|(?:Ms|Mrs|Mr|Dr)\. \S+|Officer Dũng|Bà Tám|BÀ TÁM|Sổ|\d[\d.]*đ|Corner Café/g, ""))));
    expect(await vi(), room).toEqual([]);
    await box(page).locator(`.in-job[data-task="${task}"]`).tap();
    await page.waitForTimeout(150);
    expect(await vi(), room + " đơn").toEqual([]);
    const ok = box(page).locator('[data-in="ok"]'); if (await ok.count()) await ok.tap(); else if (await box(page).getAttribute("data-view") === "form") await box(page).locator('[data-in="back"]').tap();
    await page.waitForFunction(() => document.querySelector<HTMLElement>('[data-name="Inside"]')?.dataset.view === "list");
    await page.waitForTimeout(150);
    expect(await vi(), room + " xong").toEqual([]);
    await box(page).locator('[data-in="out"]').tap();
    await expect(box(page)).toBeHidden();
    await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy);
  }
});

test("Phase 105.2: iPad nằm ngang vẫn thấy trọn người trực và cái bàn ở cả 8 nơi", async ({ page }, info) => {
  test.skip(info.project.name !== "iPhone 15 (390x844@3)", "tự đặt cỡ màn, chạy một lần là đủ");
  await page.setViewportSize({ width: 1180, height: 820 });
  await boot(page, undefined, { zones: true, debt: true, law: true, fair: true, health: true } as any);
  await play(page);
  await G(page, "(t.set(1, 9 * 60), 0)");
  for (const id of ["ubnd", "nganhang", "yte", "congan", "qltt", "home", "nhavanhoa", "nhakhoa"]) for (const [width, height] of [[1180, 820], [1376, 1032], [1024, 768]]) {
    await page.setViewportSize({ width, height });
    await G(page, `(b.closeRoom(), b.enterRoom('${id}'))`);
    await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy);
    const v = await page.evaluate(() => { const q = (c: string) => document.querySelector('[data-name="Inside"] ' + c)!.getBoundingClientRect(), s = q(".in-scene"); return [q(".in-desk"), q(".in-who")].every((r) => r.left >= s.left - 1 && r.right <= s.right + 1); });
    expect(v, `${id} ${width}x${height}`).toBe(true);
  }
});
