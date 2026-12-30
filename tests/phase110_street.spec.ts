import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.110.1: không ai đi ngang lòng xe cà phê (chỗ người bán đứng); Xuất file trong app iPhone mở bảng chia sẻ thật.
const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, st = g.state, t = g.time; return ${fn}; })()`) as Promise<any>;
async function start(page: Page, safe: Safe) {
  const errors = await boot(page, safe, { life: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
  return errors;
}

test("0.110.1: khách, người qua đường, dân phố đi sau hoặc trước xe, không xuyên qua xe", async ({ page }, info) => {
  test.setTimeout(240_000);
  const errors = await start(page, info.project.metadata?.safe as Safe);
  await G(page, "(st.update((d) => { d.reputation = 60; d.repLevel = 3; d.quests = []; }), t.forced = 'sunny', t.set(6, 8 * 60), 0)");
  const r = await G(page, `(() => {
    const cart = w.meta.props.find((p) => p.id === "cart").boxes[0], X0 = cart[0], X1 = cart[2], Y0 = 1522, Y1 = cart[3], hits = {}, me = w.player.c, seen = new Set();
    let behind = 0;
    for (let i = 0; i < 6000; i++) {
      if (i % 90 === 0 && w.customers.list.length < 6) { const c = w.customers.spawn(["shipper", "student", "office", "casual"][(i / 90) % 4], undefined, i % 180 === 0); if (c) c.patience = c.max = 25; }
      w.step(1 / 15);
      for (const c of w.customers.list) seen.add(c.uid);
      const all = [...w.customers.list.map((c) => ["khach " + c.state, c.c]), ...w.life.crowd.map((p) => ["qua duong", p.c]), ...w.life.agents.filter((a) => !a.away).map((a) => ["dan " + a.c.info.id, a.c])];
      for (const [k, c] of all) {
        if (c === me || !c.visible || c.wx < X0 || c.wx > X1) continue;
        if (c.wy > Y0 && c.wy < Y1) hits[k] = (hits[k] || 0) + 1;
        else if (c.wy <= Y0) behind++;
      }
    }
    return { hits, behind, khach: seen.size };
  })()`);
  console.log(JSON.stringify(r));
  expect(r.khach).toBeGreaterThan(10);
  expect(r.behind).toBeGreaterThan(50);
  expect(r.hits).toEqual({});
  // người chơi vẫn đứng được trong xe
  expect(await G(page, "[w.walkNav.blocked(w.player.home.x, w.player.home.y), w.nav.blocked(w.player.home.x, w.player.home.y)]")).toEqual([false, true]);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("0.110.1: trong app, Xuất file mở bảng chia sẻ và chỉ báo xong khi máy đã nhận file", async ({ page }, info) => {
  await start(page, info.project.metadata?.safe as Safe);
  await G(page, `(st.update({ money: 3_210_000, day: 9 }), b.saveNow(true), window.Capacitor = { isNativePlatform: () => true }, window.__sh = [],
    Object.defineProperty(navigator, "canShare", { configurable: true, value: (d) => !!(d.files && d.files.length) }),
    Object.defineProperty(navigator, "share", { configurable: true, value: async (d) => { const f = d.files[0]; window.__sh.push({ name: f.name, type: f.type, text: await f.text() }); if (window.__huy) throw new DOMException("x", "AbortError"); } }),
    b.savesPanel.show(), 0)`);
  const panel = page.locator('[data-name="Saves"]'), note = panel.locator(".sv-note");
  await page.evaluate("window.__huy = true");
  await panel.locator('[data-export="1"]').tap();
  await expect(note).toContainText("Chưa xuất file");
  await page.evaluate("window.__huy = false");
  await panel.locator('[data-export="1"]').tap();
  await expect(note).toContainText("Đã xuất ô 1 ra file goc-pho-viet-o1-ngay9.json");
  const sent = await page.evaluate("window.__sh[1]") as any;
  expect([sent.name, sent.type]).toEqual(["goc-pho-viet-o1-ngay9.json", "application/json"]);
  // file vừa gửi đi nhập lại được
  await G(page, `(b.savesPanel.importText(${JSON.stringify(sent.text)}, 3), 0)`);
  await expect(note).toContainText("Đã nhập file vào ô 3 (ngày 9)");
  // máy không có bảng chia sẻ: báo thật, không nói "Đã xuất"
  await page.evaluate(`Object.defineProperty(navigator, "canShare", { configurable: true, value: () => false })`);
  await panel.locator('[data-export="1"]').tap();
  await expect(note).toContainText("chưa hỗ trợ xuất file");
});
