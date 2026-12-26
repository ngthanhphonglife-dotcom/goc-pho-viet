import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 24 — Kinh tế & cân bằng: bảng giá vốn/giá bán, trần lượng khách, uy tín theo ngày, chi phí cố định, chống lỗi tiền, mô phỏng 30/90 ngày.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, E = g.economy, biz = b.biz, cs = w.customers, up = b.upgrades, D = b.decor, t = g.time, st = g.state, s = g.state.value;
  const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}
async function sell(page: Page, recipe: string, q: number, minute: number) {
  const ok = await G(page, `(() => { t.set(s.day, ${minute}); biz.addReady("${recipe}", ${q}); const c = cs.spawn("casual", "${recipe}", false); c.patience = c.max = 999;
    for (let i = 0; i < 200 && c.state !== "waiting"; i++) w.step(0.25); t.set(s.day, ${minute}); b.serveReady(c.uid); return c.state === "leaving"; })()`);
  expect(ok, "Không bán được ly " + recipe).toBe(true);
  await page.waitForTimeout(60);
}

test("Phase 24: bảng giá, trần khách, uy tín theo ngày, chi phí cố định, chống lỗi tiền", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { seasons: true, life: true });
  await newGame(page);

  // --- bảng giá vốn / giá bán: món nào cũng có lãi hợp lý, giá vốn tính đúng từ công thức ---
  const table: { id: string; price: number; cost: number; profit: number; margin: number }[] = await G(page, "E.priceTable()");
  expect(table.length).toBe(13);   // Phase 43: thêm 2 món bánh mì (nay 13 món)
  for (const r of table) {
    expect(r.cost, r.id + ": giá vốn").toBeGreaterThan(5_000);
    expect(r.margin, r.id + ": tỉ lệ lãi").toBeGreaterThanOrEqual(50);
    expect(r.margin, r.id + ": tỉ lệ lãi").toBeLessThanOrEqual(80);
    expect(r.profit).toBe(r.price - r.cost);
  }
  expect(table.find((r) => r.id === "den")).toMatchObject({ price: 25_000, cost: 6_700 });
  // nguyên liệu nào trong công thức cũng mua được ở tạp hoá
  expect(await G(page, "(() => { const packs = new Set(g.boot.shopPanel ? ['beans','condensed','milk','sugar','ice','tea','kumquat','cup','peach','bread','pate','cha','dochua','egg'] : []); return biz.menu.every((r) => Object.keys(r.needs).every((id) => packs.has(id) && biz.price(id) > 0)); })()")).toBe(true);
  // Trà đào giờ cần Đào ngâm; ván mới có sẵn 12 miếng
  expect(await G(page, "[biz.recipe('tradao').needs.peach, s.stock.peach, biz.price('peach')]")).toEqual([2, 12, 36_000]);
  // save cũ chưa có Đào ngâm → được cấp phần khởi đầu, các món khác giữ nguyên
  expect(await G(page, "(() => { st.update((d) => { delete d.stock.peach; d.stock.beans = 77; }); biz.ensure(); return [s.stock.peach, s.stock.beans]; })()")).toEqual([12, 77]);

  // --- bảng Quầy hàng ghi rõ vốn và lãi mỗi ly ---
  await page.locator('[data-action="stall"]').tap();
  const stall = page.locator('[data-name="Stall"]');
  await expect(stall).toBeVisible();
  await expect(stall.locator('[data-recipe="den"] .menu-needs')).toContainText("Vốn 6.700đ");
  await expect(stall.locator('[data-recipe="den"] .menu-can')).toContainText("Lãi 18.300đ");
  await expect(stall.locator(".menu-needs")).toHaveCount(11);
  const over = await stall.locator(".menu-card").evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).length);
  expect(over, "Thẻ món bị tràn ngang").toBe(0);
  await page.screenshot({ path: shot(info, "gia_von") });
  await stall.locator(".btn.x").tap();
  await expect(stall).toBeHidden();

  // --- nâng cấp: mức sau luôn đắt hơn mức trước ---
  const costs: number[][] = await G(page, "['canopy','machine','menu'].map((id) => up.def(id).cost)");
  for (const c of costs) { expect(c[1]).toBeGreaterThan(c[0] * 3); expect(c[2]).toBeGreaterThan(c[1] * 2); }
  expect(costs.flat().reduce((a, b) => a + b, 0)).toBe(13_100_000);

  // --- uy tín từ bán hàng: tối đa +12 mỗi ngày; khách bỏ đi vẫn bị trừ; sang ngày mới tính lại ---
  for (let i = 0; i < 5; i++) await sell(page, "sua", 3, 7 * 60 + i * 10);
  expect(await G(page, "[s.reputation, s.today.repSales]")).toEqual([10, 10]);
  await sell(page, "sua", 3, 7 * 60 + 60);
  expect(await G(page, "[s.reputation, s.today.repSales]")).toEqual([12, 12]);
  await expect(page.locator(".toast").last()).toContainText("đã đủ uy tín từ bán hàng (+12)");
  await sell(page, "sua", 3, 7 * 60 + 70);
  await sell(page, "sua", 3, 7 * 60 + 80);
  expect(await G(page, "[s.reputation, s.today.repSales, s.today.cups, s.today.revenue]")).toEqual([12, 12, 8, 200_000]);
  await G(page, "(() => { const c = cs.spawn('shipper', 'den', false); for (let i = 0; i < 200 && c.state !== 'waiting'; i++) w.step(0.25); c.patience = 0.2; w.step(1); })()");
  expect(await G(page, "[s.reputation, s.today.lost]")).toEqual([10, 1]);

  // --- chi phí cố định: ngày có bán thì hiện trong tổng kết và trừ khi sang ngày mới ---
  const sum = page.locator('[data-name="DaySummary"]');
  await G(page, "(cs.clear(), t.set(1, 23 * 60 + 57), w.step(4))");
  await expect(sum).toBeVisible();
  await expect(sum.locator('[data-sum="upkeep"]')).toContainText("−25.000đ");
  const today = await G(page, "s.today");
  await expect(sum.locator('[data-sum="profit"]')).toContainText("+" + (today.revenue + today.tips - 25_000).toLocaleString("vi-VN").replace(/,/g, ".") + "đ");
  await page.screenshot({ path: shot(info, "tong_ket_chi_phi") });
  const m1 = await G(page, "s.money");
  await sum.locator('[data-panel="next"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.state.value.day === 2);
  expect(await G(page, "[s.money, s.history[0].upkeep, s.today]")).toEqual([m1 - 25_000, 25_000, undefined]);
  // ngày 2 bán tiếp được uy tín
  await sell(page, "sua", 3, 7 * 60);
  expect(await G(page, "[s.reputation, s.today.repSales]")).toEqual([12, 2]);
  // quầy Lv.4 tốn 140.000đ; không đủ tiền thì chỉ trừ tới 0, không bao giờ âm
  expect(await G(page, "[E.upkeepOf(1, 0), E.upkeepOf(1, 3), E.upkeepOf(2, 1), E.upkeepOf(3, 1), E.upkeepOf(4, 1), E.upkeepOf(9, 1)]")).toEqual([0, 25_000, 50_000, 90_000, 140_000, 140_000]);
  await G(page, "(st.update((d) => { d.money = 10_000; }), cs.clear(), t.set(2, 23 * 60 + 57), w.step(4))");
  await expect(sum).toBeVisible();
  await sum.locator('[data-panel="next"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.state.value.day === 3);
  expect(await G(page, "[s.money, s.history[1].upkeep]")).toEqual([0, 10_000]);
  // ngày không bán ly nào: không tính chi phí cố định
  await G(page, "(st.update((d) => { d.money = 500_000; }), t.set(3, 23 * 60 + 57), w.step(4))");
  await expect(sum).toBeVisible();
  await expect(sum.locator('[data-sum="upkeep"]')).toHaveCount(0);
  await sum.locator('[data-panel="next"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.state.value.day === 4);
  expect(await G(page, "s.money")).toBe(500_000);

  // --- chống lỗi tiền: số hỏng không lọt vào ví ---
  expect(await G(page, "(st.update((d) => { d.money = NaN; }), s.money)")).toBe(500_000);
  expect(await G(page, "(st.update((d) => { d.money = Infinity; }), s.money)")).toBe(500_000);
  expect(await G(page, "(st.update((d) => { d.money = -40_000; }), s.money)")).toBe(0);
  expect(await G(page, "(st.update((d) => { d.money = 1234.56; }), s.money)")).toBe(1235);
  expect(await G(page, "(st.update((d) => { d.money = 5e12; }), s.money)")).toBe(999_999_999);
  expect(await G(page, "(st.update({ money: '9999999' }), s.money)")).toBe(999_999_999);
  expect(await G(page, "(st.update((d) => { d.reputation = -5; }), s.reputation)")).toBe(0);
  expect(await G(page, "(st.update((d) => { d.reputation = 1e9; }), s.reputation)")).toBe(9_999);
  await G(page, "(st.update((d) => { d.money = 500_000; d.reputation = 12; }), 0)");

  // giỏ hàng lạ (số âm, số lẻ, số hỏng, quá lớn) không sinh tiền, không trừ kho
  const stock0 = await G(page, "({ ...s.stock })");
  expect(await G(page, "[biz.buy({ beans: -5 }), biz.buy({ beans: NaN }), biz.buy({ beans: -1, sugar: -3 }), biz.buy({ khong_co: 3 }), biz.buy(null)]")).toEqual([0, 0, 0, 0, 0]);
  expect(await G(page, "[s.money, s.stock]")).toEqual([500_000, stock0]);
  const mixed = await G(page, "[biz.cartTotal({ ice: 1.9, beans: -4 }), biz.buy({ ice: 1.9, beans: -4 }), s.money, s.stock.ice - " + stock0.ice + ", s.stock.beans - " + stock0.beans + "]");
  expect(mixed[0]).toBe(mixed[1]);
  expect(mixed[1]).toBeGreaterThan(9_000);
  expect(mixed.slice(2)).toEqual([500_000 - mixed[1], 40, 0]);
  expect(await G(page, "(st.update((d) => { d.money = 999_999_999; }), biz.cartTotal({ sugar: 5000 }) === biz.cartTotal({ sugar: 99 }))")).toBe(true);
  expect(await G(page, "(st.update((d) => { d.stock.sugar = 99_500; }), biz.buy({ sugar: 3 }), s.stock.sugar)")).toBe(99_999);
  await G(page, "(st.update((d) => { d.money = 500_000; }), 0)");

  // thưởng chỉ nhận một lần: việc hằng ngày, thành tựu, quà sự kiện, hoàng hôn
  const once = await G(page, `(() => {
    const out = {};
    const q = b.daily.items[0]; q.current = q.target;
    let m = s.money; b.daily.claim(q.id); out.daily1 = s.money - m; m = s.money; b.daily.claim(q.id); b.daily.claim(q.id); out.daily2 = s.money - m;
    m = s.money; const a1 = b.achievements.check().length; out.ach1 = s.money - m; m = s.money; const a2 = b.achievements.check().length; out.ach2 = s.money - m; out.achN = [a1 > 0, a2];
    t.set(15, H(8)); m = s.money; b.seasons.claimGift(() => {}); out.gift1 = s.money - m; m = s.money; b.seasons.claimGift(() => {}); b.seasons.claimGift(() => {}); out.gift2 = s.money - m;
    st.update((d) => { d.repLevel = 4; }); t.set(15, H(17, 30)); let r = s.reputation; out.sun1 = b.areas.sunset(); out.sun2 = b.areas.sunset(); out.sunRep = s.reputation - r;
    out.flyer = [b.areas.flyer(), b.areas.flyer()];
    return out;
  })()`);
  expect(once).toMatchObject({ daily2: 0, ach2: 0, achN: [true, 0], gift1: 100_000, gift2: 0, sun1: 2, sun2: 0, sunRep: 2, flyer: [true, false] });
  expect(once.daily1).toBeGreaterThan(0);
  expect(once.ach1).toBeGreaterThan(0);

  // trang trí: mua rồi cất / đặt lại bao nhiêu lần cũng không hoàn tiền; không có đường bán lại lấy tiền
  const loop = await G(page, `(() => {
    b.papers.grantAll(); st.update((d) => { d.money = 800_000; });
    const m0 = s.money; D.buy('pot_flower'); const m1 = s.money;
    for (let i = 0; i < 30; i++) { const p = D.place('pot_flower'); D.flip(p.uid); D.move(p.uid, 900 + i, 1500); D.store(p.uid); }
    D.pickStyle(1); const m2 = s.money; for (let i = 0; i < 10; i++) { D.pickStyle(0); D.pickStyle(1); }
    return [m0 - m1, s.money - m1, m1 - m2, s.money - m2, D.owned('pot_flower'), typeof D.sell, typeof biz.sell];
  })()`);
  expect(loop).toEqual([140_000, -120_000, 120_000, 0, 1, "undefined", "undefined"]);

  // để game tự chạy cả ngày không có khách: tiền không tự tăng
  const idle = await G(page, "(() => { cs.clear(); cs.autoSpawn = false; t.set(s.day, H(6)); const m = s.money; for (let i = 0; i < 400; i++) w.step(2); return s.money - m; })()");
  expect(idle).toBe(0);
  if (await sum.isVisible()) { await sum.locator('[data-panel="next"]').tap(); await page.waitForTimeout(400); }

  // file lưu bị sửa số: nhập vào vẫn bị đưa về khoảng hợp lệ (tiền ≤ 999.999.999, kho không âm / không hỏng)
  const imp = await G(page, `(() => {
    b.saveNow(true);
    const f = JSON.parse(b.saves.exportText(1));
    f.state.money = 5e11; f.state.reputation = 5e5; f.state.stock.beans = -300; f.state.stock.sugar = 1e9; f.state.stock.milk = 12.7;
    f.state.ready = Array.from({ length: 40 }, () => ({ recipe: 'den', quality: 3 }));
    const cleaned = JSON.parse(JSON.stringify(f.state)); cleaned.money = 999999999; cleaned.reputation = 9999; cleaned.stock.beans = 0; cleaned.stock.sugar = 99999; cleaned.stock.milk = 12; cleaned.ready = cleaned.ready.slice(0, 6);
    const bad = b.saves.importText(JSON.stringify(f), 3);           // mã kiểm tra không còn khớp → từ chối
    f.check = g.checksum(JSON.stringify(cleaned));                    // kể cả khi tính lại mã cho đúng, số vẫn bị chặn trần
    const ok = b.saves.importText(JSON.stringify(f), 3);
    const st3 = JSON.parse(localStorage.getItem('gpv.save.3')).state;
    return [bad.ok, ok.ok, st3.money, st3.reputation, st3.stock.beans, st3.stock.sugar, st3.stock.milk, st3.ready.length];
  })()`);
  expect(imp).toEqual([false, true, 999_999_999, 9_999, 0, 99_999, 12, 6]);

  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 24: trần lượng khách khi cộng dồn mọi ưu đãi", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { seasons: true, zones: true });
  await newGame(page);
  // --- trần lượng khách: cộng hết mọi ưu đãi cũng không vượt trần ---
  const rate = await G(page, `(() => {
    st.update((d) => { d.reputation = 300; d.repLevel = 5; d.upgrades = { canopy: 3, machine: 3, menu: 3, seats: 3 }; });
    b.papers.grantAll();
    for (const id of ['bike_flower', 'light_pole', 'bench_wood', 'tree_pot']) for (let i = 0; i < 3; i++) { D.grant(id); D.place(id); }
    b.areas.moveStall('bosong'); b.areas.flyer();
    t.set(15, H(18)); t.forced = 'sunny';            // Tết, 18:00, quầy ở bờ sông
    const parts = b.rateParts();
    return { parts, raw: parts.reduce((a, x) => a * x, 1), bonus: E.bonusOf(parts), rate: cs.rate(), charm: D.charm };
  })()`);
  expect(rate.parts.length).toBe(12); // + chuyện đời sống (Phase 31), vai trò, thương hiệu, tuyến truyện (Phase 38), khách quen (Phase 45)
  expect(rate.charm).toBe(25);
  expect(rate.raw, "tích các ưu đãi khi chưa chặn").toBeGreaterThan(3);
  expect(rate.bonus).toBe(2.2);
  expect(rate.rate).toBeLessThanOrEqual(6);
  expect(rate.rate).toBeGreaterThan(5.5);
  expect(await G(page, "[E.finalRate(0, [5, 5]), E.finalRate(2, [1.5]), E.finalRate(2, [NaN, -3, 1.5]), E.finalRate(2, [10]), E.finalRate(5, [10])]")).toEqual([0, 3, 3, 4.4, 6]);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 24: mô phỏng 30 / 90 ngày cho ba kiểu chơi", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe);
  const r = await page.evaluate(() => {
    const E = (window as any).__gpv.economy;
    const pick = (x: any) => ({ ms: x.milestones, final: x.final, totals: x.totals, late: x.lateIncome, minMoney: Math.min(...x.days.map((d: any) => d.money)), day1: x.days[0], last: x.days[x.days.length - 1], n: x.days.length });
    const out: any = {};
    for (const s of ["casual", "steady", "expert"]) { out[s + 30] = pick(E.simulate(30, s)); out[s + 90] = pick(E.simulate(90, s)); }
    out.again = JSON.stringify(E.simulate(90, "steady")) === JSON.stringify(E.simulate(90, "steady"));
    out.raw = pick(E.simulate(90, "steady", { rateMax: 1e9, bonusMax: 1e9, repDaily: 1e9 }));
    return out;
  });
  expect(r.again, "mô phỏng phải cho cùng kết quả mỗi lần chạy").toBe(true);
  for (const k of ["casual30", "steady30", "expert30", "casual90", "steady90", "expert90"]) {
    expect(r[k].minMoney, k + ": tiền không bao giờ âm").toBeGreaterThanOrEqual(0);
    expect(r[k].day1.profit, k + ": ngày đầu phải có lãi").toBeGreaterThan(100_000);
    expect(r[k].late, k + ": cuối kỳ vẫn có lãi mỗi ngày").toBeGreaterThan(100_000);
    expect(r[k].totals.cost / r[k].totals.revenue, k + ": tiền nguyên liệu / doanh thu").toBeGreaterThan(0.25);
    expect(r[k].totals.cost / r[k].totals.revenue).toBeLessThan(0.45);
    expect(r[k].totals.rewards, k + ": tiền thưởng chỉ là phần phụ").toBeLessThan((r[k].totals.revenue + r[k].totals.tips) * 0.3);
    const m = r[k].ms;
    for (const [a, b] of [["rep2", "rep3"], ["rep3", "rep4"], ["rep4", "rep5"], ["stall2", "stall3"], ["stall3", "stall4"]]) if (m[b] !== null) expect(m[a], `${k}: ${a} phải tới trước ${b}`).toBeLessThan(m[b]);
  }
  // nhịp tiến trình mong muốn
  const s = r.steady90.ms, c = r.casual90.ms, e = r.expert90.ms;
  expect(s.rep2).toBeGreaterThanOrEqual(2); expect(s.rep2).toBeLessThanOrEqual(4);
  expect(s.rep5).toBeGreaterThanOrEqual(12); expect(s.rep5).toBeLessThanOrEqual(40);
  expect(s.stall2).toBeLessThanOrEqual(6);
  expect(s.stall4, "chơi đều tay: quầy tối đa sau khoảng một tháng").toBeGreaterThanOrEqual(18);
  expect(s.stall4).toBeLessThanOrEqual(40);
  expect(c.stall4, "chơi thong thả: vẫn tới đích trong 90 ngày").not.toBeNull();
  expect(c.stall4).toBeGreaterThan(45);
  expect(r.casual30.ms.stall4).toBeNull();
  expect(e.stall4, "chơi rất giỏi cũng không xong trong tuần đầu").toBeGreaterThanOrEqual(12);
  expect(e.stall4).toBeLessThan(s.stall4);
  expect(r.expert90.final.money).toBeGreaterThan(r.steady90.final.money);
  expect(r.steady90.final.money).toBeGreaterThan(r.casual90.final.money);
  // không chặn trần thì mọi thứ xong nhanh hơn hẳn → các trần đang có tác dụng
  expect(r.raw.ms.rep5).toBeLessThan(s.rep5 / 2);
  expect(r.raw.final.money).toBeGreaterThan(r.steady90.final.money);
  expect(r.steady90.last.cups).toBeLessThanOrEqual(6 * 14.4 + 1); // không thể bán quá trần khách của một ngày
  info.annotations.push({ type: "sim", description: JSON.stringify({ casual: c, steady: s, expert: e }) });
  expect(errors, errors.join("\n")).toEqual([]);
});
