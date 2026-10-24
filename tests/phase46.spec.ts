import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 46 — Món của riêng quán: tự phối (nền, thêm vị, kiểu), chấm vị, đặt tên, định giá, pha thử, ghi lên bảng phấn, khách gọi.

const G = (page: Page, fn: string) => page.evaluate(`(async () => { const g = window.__gpv, b = g.boot, w = g.world, cs = w.customers, SP = b.specials, biz = b.biz, P = b.brewPanel, st = g.state, s = g.state.value, t = g.time;
  const until = (f, ms = 8000) => new Promise((ok, no) => { const t0 = performance.now(); const k = () => f() ? ok(true) : performance.now() - t0 > ms ? no(new Error("hết giờ")) : requestAnimationFrame(k); k(); });
  /** Làm trọn công thức r trên quầy pha đang mở (bằng các thao tác như tay người). Trả về các thao tác bị từ chối. */
  const solve = async (r) => { const bad = [];
    for (const step of r.steps) for (const a of step.acts) {
      const n = a.n ?? 1; let ok = true;
      if (a.tool === "grinder") ok = P.holdExact("grind", a.amt);
      else if (a.tool === "espresso") ok = P.holdExact("shot", a.amt);
      else if (a.tool === "steam") ok = P.holdExact("steam", a.amt);
      else if (a.tool === "crusher") ok = P.holdExact("crush", a.amt);
      else if (a.tool === "sealer") ok = P.use("cup", "seal") && P.holdFor("seal", 1);
      else if (a.tool === "kettle") { P.kettle.t = 1; P.kettle.boiling = true; ok = P.pourExact("kettle", "phin", a.amt); }
      else if (a.tool === "phin" && a.to === "rack") { P.desk$.drip = 0.999; await until(() => P.desk$.drip >= 1); ok = P.use("phin", "rack"); }
      else if (a.tool === "shaker" && a.to === "cup") ok = P.pourFor("shaker", "cup", 3);
      else if (a.amt != null) ok = P.pourExact(a.tool, a.to, a.amt);
      else for (let i = 0; i < n; i++) ok = P.use(a.tool, a.to) && ok;
      if (!ok) bad.push(a.tool + ">" + a.to + " (" + (document.querySelector('[data-name="Brew"] .brew-verdict')?.textContent ?? "") + ")");
    }
    return bad; };
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

test("Phase 46: mọi món ghép ra đều pha được trên quầy, ngon tuyệt hảo khi làm đúng", async ({ page }, info) => {
  test.setTimeout(900_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  const combos: [string, string[], string][] = [];
  const addsList = [[], ["condensed"], ["milk"], ["sugar"], ["kumquat"], ["peach"], ["condensed", "milk", "sugar"], ["sugar", "kumquat", "peach"], ["condensed", "milk", "sugar", "kumquat", "peach"]];
  for (const base of (process.env.SP_BASE ?? "cf,cfnhe,tra").split(",")) for (const style of ["da", "lac", "dabao", "nong"]) {
    if (base !== "tra" && style === "lac") continue;
    for (const adds of addsList) combos.push([base, adds, style]);
  }
  const fails: string[] = [];
  for (const [base, adds, style] of combos) {
    const tag = `${base}/${adds.join("+") || "-"}/${style}`;
    const res = await G(page, `(async () => { const r = SP.build({ id: "_t", name: "Thử", price: 20000, base: ${JSON.stringify(base)}, adds: ${JSON.stringify(adds)}, style: ${JSON.stringify(style)} });
      window.__q = undefined; P.show(r).then((q) => window.__q = q);
      await new Promise((ok) => setTimeout(ok, 350));
      const bad = await solve(r);
      try { await until(() => window.__q !== undefined, 4000); } catch { P.cancel?.(); document.querySelector('[data-name="Brew"] [data-panel="cancel"]')?.click(); await until(() => window.__q !== undefined, 4000).catch(() => 0); }
      return { q: window.__q, bad, why: [...document.querySelectorAll('[data-name="Brew"] .brew-verdict')].map((e) => e.textContent).join(" ") }; })()`);
    if (res.q !== 3 || res.bad.length) fails.push(`${tag}: q=${res.q} bad=${res.bad.join(", ")} ${res.why}`);
    await page.waitForTimeout(150);
  }
  expect(fails, fails.join("\n")).toEqual([]);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 46: phối món, đặt tên, định giá, pha thử, ghi lên bảng phấn, khách gọi món của quán", async ({ page }, info) => {
  test.setTimeout(600_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(cs.autoSpawn = false, cs.clear(), t.set(1, 9 * 60), 0)");
  const stall = page.locator('[data-name="Stall"]'), panel = page.locator('[data-name="Specials"]');

  // --- chưa đủ uy tín Lv.2 thì chưa phối được ---
  await G(page, "(b.stallPanel.show(), 0)");
  await stall.locator('[data-stall="specials"]').tap();
  await expect(panel.locator('[data-sp="why"]')).toContainText("Cần uy tín Lv.2");
  await expect(panel.locator('[data-sp="new"]')).toBeDisabled();
  await G(page, "(st.update((d) => { d.reputation = 40; d.repLevel = 2; }), b.specialsPanel.show(), 0)");
  await panel.locator('[data-sp="new"]').tap();

  // --- phối món: chấm vị thay đổi theo lựa chọn ---
  const stars = () => panel.locator('[data-sp="taste"] .sp-stars').getAttribute("data-stars");
  expect(await stars()).toBe("4");   // mặc định: cà phê đậm + sữa đặc, đá
  await expect(panel.locator('[data-style="lac"]')).toBeDisabled();   // cà phê không lắc
  await panel.locator('[data-add="peach"]').tap();
  await expect(panel.locator('[data-sp="taste"]')).toContainText("Đào lấn mất vị cà phê");
  expect(await stars()).toBe("3");
  await panel.locator('[data-base="tra"]').tap();
  await panel.locator('[data-add="condensed"]').tap();   // bỏ sữa đặc
  await panel.locator('[data-add="kumquat"]').tap();
  await panel.locator('[data-add="sugar"]').tap();
  await panel.locator('[data-style="lac"]').tap();
  expect(await stars()).toBe("5");   // trà + tắc + đào + đường, lắc
  await expect(panel.locator('[data-sp="name"]')).toHaveValue("Trà tắc đào lắc nhà làm");
  await panel.locator('[data-sp="name"]').fill("Trà Hiên Nhà");
  const fair = await G(page, "SP.build && (() => { const r = SP.build({ id: '_', name: '', price: 0, base: 'tra', adds: ['sugar', 'kumquat', 'peach'], style: 'lac' }); return r; })()");
  expect(fair.needs).toEqual({ cup: 1, tea: 8, kumquat: 3, sugar: 15, ice: 5, peach: 2 });
  await page.evaluate(() => { const r = document.querySelector<HTMLInputElement>('[data-name="Specials"] [data-sp="price"]')!; r.value = "29000"; r.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.screenshot({ path: shot(info, "phoi_mon") });
  await panel.locator('[data-sp="save"]').tap();
  await expect(page.locator(".toast")).toContainText("Đã lưu món mới");
  const card = panel.locator('[data-special="rieng1"]');
  await expect(card).toContainText("Trà Hiên Nhà");
  await expect(card).toContainText("29.000đ");
  await expect(card.locator('[data-status="new"]')).toBeVisible();
  await expect(card.locator('[data-sp="menu"]')).toBeDisabled();
  expect(await G(page, "[SP.get('rieng1').base, SP.get('rieng1').adds, SP.get('rieng1').style, SP.stars('rieng1')]")).toEqual(["tra", ["sugar", "kumquat", "peach"], "lac", 5]);

  // --- pha thử trên quầy (thao tác thật như các món khác) ---
  await card.locator('[data-sp="try"]').tap();
  const brew = page.locator('[data-name="Brew"]');
  await expect(brew.locator(".bs-bubble")).toContainText("trà hiên nhà");
  await page.waitForTimeout(400);
  expect(await G(page, "solve(biz.recipe('rieng1'))")).toEqual([]);
  await expect(panel).toBeVisible({ timeout: 10_000 });
  await expect(page.locator(".toast")).toContainText("Pha thử xong Trà Hiên Nhà: Tuyệt hảo");
  expect(await G(page, "[SP.get('rieng1').tried, biz.ready.map((c) => c.recipe)]")).toEqual([true, ["rieng1"]]);
  await card.locator('[data-sp="menu"]').tap();
  await expect(page.locator(".toast")).toContainText("Đã ghi Trà Hiên Nhà lên bảng phấn");
  await expect(card.locator('[data-status="menu"]')).toBeVisible();
  await page.screenshot({ path: shot(info, "mon_cua_quan") });
  await panel.locator('[data-panel="close"]').tap();

  // --- bảng phấn có tấm giấy "Món của quán"; thực đơn có món mới ---
  await page.waitForTimeout(300);
  expect(await G(page, "w.specialBoardShown")).toEqual({ visible: true, text: "★ MÓN CỦA QUÁN ★\nTRÀ HIÊN NHÀ  29K" });
  await G(page, "(w.panTo ? 0 : 0, b.stallPanel.show(), 0)");
  await expect(stall.locator('[data-recipe="rieng1"]')).toContainText("★ Của quán");
  await expect(stall.locator('[data-recipe="rieng1"] [data-brew="rieng1"]')).toBeEnabled();
  await G(page, "(b.stallPanel.close(), 0)");
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot(info, "bang_phan_mon_rieng") });

  // --- khách gọi món của quán: hình ly có sao, giao ly đã pha thử ---
  expect(await G(page, "biz.openRecipes.some((r) => r.id === 'rieng1')")).toBe(true);
  const uid = await G(page, "cs.spawn('casual', 'rieng1', false, { x: 1720 + cs.dx, y: 1592 }).uid");
  await page.waitForFunction((u) => (window as any).__gpv.world.customers.front?.uid === u, uid);
  const m0 = await G(page, "s.money");
  await G(page, `(b.serveReady(${uid}), 0)`);
  await page.waitForFunction((u) => !(window as any).__gpv.world.customers.queue.some((c: any) => c.uid === u), uid);
  expect(await G(page, "s.money - " + m0)).toBeGreaterThanOrEqual(29_000);
  expect(await G(page, "SP.get('rieng1').sold")).toBe(1);

  // --- giá & độ ngon quyết định khách gọi nhiều hay ít, vui hay không ---
  const fairP = await G(page, "SP.fair('rieng1')");
  const d0 = await G(page, "SP.demand('rieng1')");
  await G(page, "(st.update((d) => { d.specials[0].price = 45000; }), 0)");
  expect(await G(page, "SP.demand('rieng1')")).toBeLessThan(d0);
  expect(await G(page, "SP.moodDown('rieng1')")).toBe(45_000 - fairP >= 8000);
  await G(page, `(st.update((d) => { d.specials[0].price = ${fairP}; }), 0)`);
  expect(await G(page, "SP.moodDown('rieng1')")).toBe(false);
  // món lạ miệng: cà phê nhẹ với đào, không sữa
  expect(await G(page, "SP.taste({ base: 'cfnhe', adds: ['peach', 'kumquat'], style: 'nong' }).stars")).toBe(1);
  // tên được làm sạch, tối đa 22 ký tự
  expect(await G(page, "SP.clean('  <b>Cà   phê \"muối\" của quán mình ngon nhất</b> ', 'x')")).toBe("bCà phê muối của quán");
  expect(await G(page, "SP.clean('   ', 'Tên gợi ý')")).toBe("Tên gợi ý");

  // --- món thứ hai; tối đa 2 món ---
  await G(page, "(b.specialsPanel.edit(), 0)");
  await panel.locator('[data-sp="save"]').tap();
  await expect(panel.locator('[data-special="rieng2"]')).toContainText("Cà phê sữa nhà làm");
  await expect(panel.locator('[data-sp="new"]')).toBeDisabled();

  // --- sửa món đang bán thì phải pha thử lại; tấm giấy trên bảng phấn cất đi ---
  await panel.locator('[data-special="rieng1"] [data-sp="edit"]').tap();
  await expect(panel.locator('[data-sp="name"]')).toHaveValue("Trà Hiên Nhà");
  await panel.locator('[data-style="da"]').tap();
  await panel.locator('[data-sp="save"]').tap();
  expect(await G(page, "[SP.get('rieng1').style, SP.get('rieng1').tried, SP.get('rieng1').onMenu, SP.get('rieng1').name]")).toEqual(["da", false, false, "Trà Hiên Nhà"]);
  await page.waitForTimeout(300);
  expect(await G(page, "w.specialBoardShown.visible")).toBe(false);

  // --- bỏ món còn ly trên khay: ly vẫn bán được, quầy không lỗi ---
  await G(page, "(biz.addReady('rieng2', 2), 0)");
  await panel.locator('[data-special="rieng2"] [data-sp="remove"]').tap();
  await expect(panel.locator('[data-special="rieng2"]')).toHaveCount(0);
  expect(await G(page, "[biz.recipe('rieng2').name, biz.openRecipes.some((r) => r.id === 'rieng2')]")).toEqual(["Món riêng cũ", false]);
  await panel.locator('[data-panel="close"]').tap();
  await G(page, "(b.stallPanel.show(), 0)");
  await expect(stall.locator(".tray-chip")).toHaveCount(1);
  // lưu, tải lại giữ món riêng
  await G(page, "(b.saveNow(), 0)");
  expect(await G(page, "JSON.parse(JSON.stringify(s.specials)).map((d) => [d.id, d.name, d.price])")).toEqual([["rieng1", "Trà Hiên Nhà", fairP]]);
  expect(errors, errors.join("\n")).toEqual([]);
});
