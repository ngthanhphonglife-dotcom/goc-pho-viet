import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 38 — Tuyến truyện dài: 3 tuyến, mỗi tuyến 3 chương có lựa chọn + chương kết; kết khác nhau theo lựa chọn.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, L = w.life, A = b.arcs, R = b.relations, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

/** Nói chuyện với id, gặp lựa chọn thì chọn câu có chứa `want` (không có thì câu đầu), đi tới hết. Trả về các câu đã nghe. */
async function talk(page: Page, id: string, want = ""): Promise<string[]> {
  await G(page, `(void b.talk(L.get("${id}")), 0)`);
  await page.waitForFunction(() => (window as any).__gpv.dialogue.state.open, null, { timeout: 20_000 });
  const heard: string[] = [];
  for (let i = 0; i < 40; i++) {
    const st = await G(page, "g.dialogue.state");
    if (!st.open) { await page.waitForFunction(() => !(window as any).__gpv.boot.talking, null, { timeout: 20_000 }); return heard; }
    if (st.typing) { await G(page, "g.dialogue.advance()"); continue; }
    if (heard[heard.length - 1] !== st.text) heard.push(st.text);
    if (st.choices.length) { const k = st.choices.findIndex((c: string) => want && c.includes(want)); await G(page, `g.dialogue.choose(${k < 0 ? 0 : k})`); }
    else await G(page, "g.dialogue.advance()");
    await page.waitForTimeout(30);
  }
  throw new Error("Hội thoại không kết thúc");
}

test("Phase 38: tuyến truyện dài — chương mở theo ngày, lựa chọn ghi lại, kết khác nhau, phần thưởng, bảng tuyến truyện", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { arcs: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(st.update({ reputation: 100, repLevel: 3, money: 1_000_000 }), 0)");   // uy tín Lv.3

  // --- chưa tới ngày thì chưa có chuyện; Ngày 4 tuyến "Tiệm sách cuối phố" mở, báo một lần ---
  expect(await G(page, "[A.pendingFor('hoang', 3), A.rateMul, A.done]")).toEqual([null, 1, 0]);
  const n4 = await G(page, "(t.set(4, H(9)), A.onNewDay(3, (id) => id))");
  expect(n4).toEqual(["Chuyện mới trong tuyến “Tiệm sách cuối phố”: ghé gặp hoang"]);
  expect(await G(page, "A.onNewDay(3, (id) => id)")).toEqual([]);

  // --- chương 1: chọn "nộp đơn" → ghi lại, +1 uy tín; trong ngày không nghe tiếp được ---
  const r0 = await G(page, "s.reputation");
  const h1 = await talk(page, "hoang", "Nộp đi anh");
  expect(h1[0]).toContain("có sợ không");
  expect(h1).toContain("Nghe bạn nói vậy tôi nóng ruột muốn làm liền! Để tôi tính thêm vài bữa.");
  expect(await G(page, "[A.get('sach').ch, A.get('sach').picks, s.reputation, A.pendingFor('hoang', 3)]")).toEqual([1, ["bold"], r0 + 1, null]);

  // --- chương 2 (Ngày 5): đặt kệ sách cạnh quầy ---
  await G(page, "t.set(5, H(9))");
  await talk(page, "hoang", "Đặt đi anh");
  expect(await G(page, "A.get('sach').picks")).toEqual(["bold", "together"]);

  // --- chương 3 (Ngày 6): góp 200.000đ — thiếu tiền thì chưa chọn được, chương vẫn chờ; đủ tiền thì trả ---
  await G(page, "(t.set(6, H(9)), st.update({ money: 100_000 }))");
  const h3 = await talk(page, "hoang", "Quán góp 200.000đ");
  expect(h3[h3.length - 1]).toContain("chưa đủ tiền");
  expect(await G(page, "[A.get('sach').ch, s.money, A.pendingFor('hoang', 3)?.index]")).toEqual([2, 100_000, 2]);
  await G(page, "st.update({ money: 1_000_000 })");
  await talk(page, "hoang", "Quán góp 200.000đ");
  expect(await G(page, "[A.get('sach').picks, s.money]")).toEqual([["bold", "together", "help"], 800_000]);

  // --- chương kết (Ngày 7): kệ sách cạnh quầy + góp vốn → "Góc sách cà phê": +6 uy tín, khách đông hơn 4%, thân với anh Hoàng ---
  await G(page, "t.set(7, H(9))");
  const pts0 = await G(page, "R.get('hoang').pts"), rep0 = await G(page, "s.reputation");
  const h4 = await talk(page, "hoang");
  expect(h4[0]).toContain("hôm nay tôi nộp đơn rồi");
  expect(await G(page, "[A.get('sach').ending, A.rateMul, A.done, s.reputation - " + rep0 + ", R.get('hoang').pts - " + pts0 + ", b.rateParts().length, b.rateParts()[10]]"))
    .toEqual(["goc", 1.04, 1, 6, 23, 12, 1.04]);
  expect(await G(page, "A.pendingFor('hoang', 3)")).toBeNull();

  // --- kết khác nhau theo lựa chọn ---
  const ends = await G(page, `Object.entries({ sach: [['own', 'bold'], ['careful', 'together', 'advice'], ['careful', 'own', 'help']], vannghe: [['stage', 'lend', 'sponsor'], ['quiet', 'lend', 'discount'], ['quiet', 'tu', 'discount'], ['stage', 'tu', 'discount']], trienlam: [['street', 'print'], ['hall', 'sell'], ['hall', 'print'], ['proud', 'street', 'sell']] }).map(([id, list]) => list.map((p) => A.endingFor(id, p)))`);
  expect(ends).toEqual([["tiem", "cuoituan", "tiem"], ["demnhac", "phuquan", "santruong", "santruong"], ["giuapho", "khuyenhoc", "nhavanhoa", "khuyenhoc"]]);

  // --- tiền ứng trước cho Nam được trả lại khi tuyến kết thúc ---
  await G(page, "(st.update((d) => { d.arcs.vannghe = { ch: 3, picks: ['quiet', 'lend', 'discount'], last: 7 }; }), t.set(8, H(9)))");
  const m0 = await G(page, "s.money");
  await talk(page, "lan");
  expect(await G(page, "[A.get('vannghe').ending, s.money - " + m0 + "]")).toEqual(["phuquan", 150_000]);

  // --- bảng tuyến truyện (mở từ Nhật ký hàng xóm) ---
  await page.locator('[data-action="quests"]').tap();
  await page.locator('[data-name="QuestLog"] [data-panel="journal"]').tap();
  await page.locator('[data-name="Journal"] [data-panel="arcs"]').tap();
  const p = page.locator('[data-name="Arcs"]');
  await expect(p).toBeVisible();
  await expect(p.locator(".fr-card")).toHaveCount(6);   // 0.42: thêm 3 tuyến (Chú Tư, Cô Ba, Minh)
  await expect(p.locator('[data-arcs="count"]')).toContainText("2/6");
  await expect(p.locator('[data-arc="sach"] [data-ending="goc"]')).toContainText("Góc sách cà phê");
  await expect(p.locator('[data-arc="sach"] [data-chapter="0"]')).toContainText("Bạn chọn: Nộp đi anh");
  await expect(p.locator('[data-arc="vannghe"] [data-ending="phuquan"]')).toBeVisible();
  await expect(p.locator('[data-arc="trienlam"] [data-next="0"]')).toContainText("gặp Mai");
  await page.screenshot({ path: shot(info, "tuyen_truyen") });
  await p.locator('[data-panel="close"]').tap();

  // --- tắt tuyến truyện (bài kiểm tra cũ) thì không chen vào hội thoại ---
  await G(page, "(A.enabled = false, 0)");
  expect(await G(page, "A.pendingFor('mai', 3)")).toBeNull();
  expect(errors).toEqual([]);
});
