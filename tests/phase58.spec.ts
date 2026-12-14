import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 58 — Sổ ảnh kỷ niệm: khoảnh khắc đáng nhớ tự dán vào sổ (tranh vẽ bằng mã), ghi chú dưới ảnh,
// tự chụp góc phố lúc đang chơi (lưu trên máy, tối đa 9 tấm), bỏ ảnh tự chụp. Sổ ảnh nằm trong Túi đồ.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, cs = w.customers, t = g.time, st = g.state, s = g.state.value, A = b.album; const H = (h, m = 0) => h * 60 + m;
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

test("Phase 58: sổ ảnh — tự dán khoảnh khắc, ghi chú, tự chụp góc phố, bỏ ảnh", async ({ page }, info) => {
  test.setTimeout(600_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ album: true, dream: true, rival: true, ch2: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  // ván mới còn việc sau khi vào màn chơi (đổi dáng nhân vật, lời gợi ý): chờ xong hẳn rồi mới thao tác (ảnh dáng nhiều hơn nên lâu hơn)
  await expect(page.locator(".toast")).toContainText("Chạm vỉa hè", { timeout: 30_000 });
  await page.waitForTimeout(500);
  await G(page, "(cs.autoSpawn = false, cs.clear(), b.albumTick(), 0)");   // lần dò đầu tiên: chưa có gì
  const bag = page.locator('[data-name="Bag"]');
  await G(page, "(b.bagPanel.show('album'), 0)");
  await expect(bag.locator('[data-tab="album"]')).toHaveClass(/on/);
  await expect(bag.locator('[data-page="album"]')).toContainText("Sổ còn trống");
  await bag.locator('[data-panel="close"]').tap();

  // --- bán ly đầu tiên: tự dán ảnh, có báo ---
  await G(page, "(st.update((d) => { d.lifetime = { ...(d.lifetime ?? {}), cups: 1 }; }), t.set(1, H(7, 12)), b.albumTick(), 0)");
  await expect(page.locator(".toast")).toContainText("Dán vào Sổ ảnh: Ly cà phê đầu tiên");
  expect(await G(page, "A.list.map((p) => [p.kind, p.day, p.minute])")).toEqual([["ly-dau", 1, 7 * 60 + 12]]);
  await G(page, "b.albumTick()");
  expect(await G(page, "A.list.length")).toBe(1);   // mỗi khoảnh khắc chỉ một lần

  // --- nhiều khoảnh khắc khác: khách quen đầu tiên, uy tín, hội chợ, bão, khai trương, bắt tay, mẹ lên thăm, ngã rẽ ---
  await G(page, `(st.update((d) => {
      d.lifetime.cups = 120; d.reputation = 100; d.repLevel = 3;
      d.regulars = { thu: { visits: 5, bond: 30, known: true } };
      d.fair = { days: { 7: { reg: true, done: true, cups: 9 } } };
      d.bigwx = { hit: { "5:bao": "Gió giật mạnh" } };
      d.dream = { stage: 'open', opened: 30, ended: true, paidWeek: 30 };
      d.rival = { stage: 'friends', opened: 12, friends: 24 };
      d.ch2 = { told: { 'c2-mom': 33 }, path: 'slow', pathDay: 44 };
    }), t.set(45, H(9)), b.albumTick(), 0)`);
  expect(await G(page, "A.list.map((p) => p.kind).sort()")).toEqual(["ban-hang-xom", "bao", "hoi-cho", "khach-quen", "khai-truong", "lv3", "ly-100", "ly-dau", "me-tham", "nga-re"].sort());
  expect(await G(page, "(() => { const p = A.list.find((q) => q.kind === 'khach-quen'); return [p.x, p.look]; })()")).toEqual(["Chị Thu", "cn2"]);

  // --- mở Sổ ảnh trong Túi đồ: lưới ảnh kiểu polaroid, mới nhất ở trên ---
  await G(page, "(b.bagPanel.show('album'), 0)");
  const ph = bag.locator(".ph");
  await expect(ph).toHaveCount(10);
  await expect(ph.first().locator(".ph-pic svg, .ph-pic img")).toHaveCount(1);
  await expect(bag.locator('[data-album="count"]')).toContainText("0/9");
  await page.waitForTimeout(400);
  await page.screenshot({ path: shot(info, "so_anh") });

  // --- xem ảnh lớn, ghi chú dưới ảnh ---
  const kq = await G(page, "A.list.find((q) => q.kind === 'khach-quen').id");
  await bag.locator(`[data-photo="${kq}"]`).tap();
  const view = page.locator('[data-name="Album"]');
  await expect(view).toBeVisible();
  await expect(view.locator('[data-album="title"]')).toHaveText("Khách quen đầu tiên");
  await expect(view.locator('[data-album="caption"]')).toContainText("Chị Thu giờ chỉ cần nói “như mọi khi”");
  await view.locator('[data-album="note"]').fill("Chị Thu đi ca sớm, lúc nào cũng vội");
  await view.locator('[data-album="save"]').tap();
  expect(await G(page, `A.get('${kq}').note`)).toBe("Chị Thu đi ca sớm, lúc nào cũng vội");
  await page.screenshot({ path: shot(info, "xem_anh") });
  await expect(view.locator('[data-album="remove"]')).toHaveCount(0);   // khoảnh khắc thì giữ lại
  await view.locator('[data-panel="close"]').tap();
  await expect(bag).toBeVisible();   // quay về sổ ảnh
  await expect(bag.locator(`[data-photo="${kq}"] .ph-note`)).toHaveText("Chị Thu đi ca sớm, lúc nào cũng vội");

  // --- tự chụp góc phố lúc này: ảnh lưu riêng trên máy ---
  await bag.locator('[data-album="shoot"]').tap();
  await expect(page.locator(".toast")).toContainText("Tách! Đã dán ảnh vào Sổ ảnh");
  const shotId = await G(page, "A.list.find((q) => q.kind === 'chup').id");
  expect(await G(page, `(b.saves.photos()['${shotId}'] ?? '').slice(0, 15)`)).toBe("data:image/jpeg");
  await expect(bag.locator(`[data-photo="${shotId}"] img`)).toHaveCount(1);
  await expect(bag.locator('[data-album="count"]')).toContainText("1/9");
  // ảnh không nằm trong save (save nhẹ), chỉ có dòng ghi trong sổ
  expect(await G(page, "JSON.stringify(s.album).includes('data:image')")).toBe(false);
  await bag.locator(`[data-photo="${shotId}"]`).tap();
  await expect(view.locator('[data-album="title"]')).toHaveText("Ảnh tự chụp");
  await view.locator('[data-album="remove"]').tap();
  await expect(page.locator(".toast")).toContainText("Đã bỏ ảnh khỏi sổ");
  expect(await G(page, `[A.shots, b.saves.photos()['${shotId}'] === undefined]`)).toEqual([0, true]);

  // --- đủ 9 ảnh tự chụp thì nút chụp mờ đi ---
  await G(page, "(() => { for (let i = 0; i < 9; i++) A.add('chup', 45, 600 + i); b.bagPanel.show('album'); return 0; })()");
  await expect(bag.locator('[data-album="shoot"]')).toBeDisabled();
  expect(await G(page, "A.add('chup', 45, 700)")).toBe(null);
  await bag.locator('[data-panel="close"]').tap();
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 58: tắt tính năng thì không có Sổ ảnh", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await G(page, "(st.update((d) => { d.lifetime = { ...(d.lifetime ?? {}), cups: 5 }; }), b.albumTick(), b.albumTick(), b.bagPanel.show('bag'), 0)");
  expect(await G(page, "A.list.length")).toBe(0);
  await expect(page.locator('[data-name="Bag"] [data-tab="album"]')).toHaveCount(0);
  expect(errors, errors.join("\n")).toEqual([]);
});
