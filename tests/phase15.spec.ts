import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 15 — Quan hệ NPC & Câu chuyện.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, L = w.life, biz = b.biz, R = b.relations, t = g.time, st = g.state, s = g.state.value; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}

/** Bắt đầu nói chuyện với nhân vật id và chờ khung hội thoại mở, chữ chạy xong. Trả về trạng thái (câu, lựa chọn). */
async function startTalk(page: Page, id: string) {
  await G(page, `(void b.talk(L.get("${id}")), 0)`);
  await page.waitForFunction(() => (window as any).__gpv.dialogue.state.open);
  await G(page, "g.dialogue.advance()"); // hiện hết chữ
  return G(page, "g.dialogue.state");
}
/** Đi hết hội thoại: gặp lựa chọn thì chọn theo pick (mặc định lựa chọn cuối = chào). */
async function finish(page: Page, pick: (choices: string[]) => number = (c) => c.length - 1) {
  for (let i = 0; i < 40; i++) {
    const st = await G(page, "g.dialogue.state");
    if (!st.open) return;
    if (st.typing) await G(page, "g.dialogue.advance()");
    else if (st.choices.length) await G(page, `g.dialogue.choose(${pick(st.choices)})`);
    else await G(page, "g.dialogue.advance()");
    await page.waitForTimeout(40);
  }
  throw new Error("Hội thoại không kết thúc");
}
async function inView(page: Page, name: string) {
  const vp = page.viewportSize()!;
  const card = (await page.locator(`[data-name="${name}"] .card`).boundingBox())!;
  expect(card.y).toBeGreaterThanOrEqual(0);
  expect(card.y + card.height, `Bảng ${name} tràn màn hình`).toBeLessThanOrEqual(vp.height + 0.5);
}

test("Phase 15: tim thân thiết, tặng nước, câu chuyện mở dần, nhật ký", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe);
  await newGame(page);
  const journal = page.locator('[data-name="Journal"]');
  const gift = page.locator('[data-name="Gift"]');
  const GIFT = "🎁 Tặng một ly nước";

  // --- dữ liệu: 7 người, 24 chương, món ưa thích đều có trong thực đơn; mốc tim ---
  expect(await G(page, "[R.storyCount, ['chutu','coba','mai','hoang','lan','nam','minh'].every((id) => R.isFriend(id)), R.isFriend('kh_vp1')]")).toEqual([[0, 24], true, false]);
  expect(await G(page, "[0, 19, 20, 49, 50, 100, 170, 259, 260, 999].map((p) => { st.update((d) => { (d.relations ??= {}).x = { pts: p, seen: [], known: [] }; }); const h = R.hearts('x'); st.update((d) => { delete d.relations.x; }); return h; })")).toEqual([0, 0, 1, 1, 2, 3, 4, 4, 5, 5]);
  expect(await G(page, "[R.giftPoints('mai', 'den', 1), R.giftPoints('chutu', 'den', 3), R.giftPoints('chutu', 'sua', 2), R.giftPoints('coba', 'den', 2), R.giftPoints('lan', 'tradao', 1)]")).toEqual([1, 18, 7, 4, 7]);

  // --- Nhật ký (mở từ Sổ nhiệm vụ) ---
  await page.locator('[data-action="quests"]').tap();
  await page.locator('[data-name="QuestLog"] [data-panel="journal"]').tap();
  await expect(journal).toBeVisible();
  await expect(journal.locator(".fr-card")).toHaveCount(7);
  await expect(journal.locator('[data-journal="count"]')).toContainText("0/24");
  await expect(journal.locator('[data-friend="mai"] .fr-hearts')).toHaveAttribute("data-hearts", "0");
  await expect(journal.locator('[data-friend="mai"]')).toContainText("Tặng một ly để biết sở thích");
  await inView(page, "Journal");
  await journal.locator('[data-panel="close"]').tap();

  // --- trò chuyện: +3 lần đầu trong ngày; khay trống thì không có lựa chọn tặng ---
  let d = await startTalk(page, "mai");
  expect(d.choices).not.toContain(GIFT);
  await finish(page);
  await page.waitForTimeout(150);
  expect(await G(page, "[R.get('mai').pts, R.talkedToday('mai'), R.hearts('mai')]")).toEqual([3, true, 0]);
  await startTalk(page, "mai");
  await finish(page);
  await page.waitForTimeout(150);
  expect(await G(page, "R.get('mai').pts")).toBe(3); // hôm nay nói rồi → không cộng nữa

  // --- có ly trên khay → có lựa chọn tặng; hội thoại đang giao nhiệm vụ thì không chen vào ---
  await G(page, "(biz.addReady('bacxiu', 3), biz.addReady('den', 1))");
  expect(await G(page, `b.withGift("chutu", g.dialogueFor("chutu", b.quests, 1)).nodes.a.choices.map((c) => c.text).includes("${GIFT}")`)).toBe(false);
  d = await startTalk(page, "hoang");
  expect(d.choices).toEqual([GIFT, "Chào nha!"]); // người qua đường: câu chào + 2 lựa chọn
  await finish(page);
  await page.waitForTimeout(150);

  // --- tặng Mai ly Bạc xỉu tuyệt hảo (món Mai rất thích): 12 × 1,5 = 18 → 21 điểm = 1 tim ---
  d = await startTalk(page, "mai");
  expect(d.choices).toContain(GIFT);
  await finish(page, (c) => c.indexOf(GIFT));
  await expect(gift).toBeVisible();
  await expect(gift.locator(".gift-cup")).toHaveCount(2);
  await inView(page, "Gift");
  await page.screenshot({ path: shot(info, "gift") });
  await gift.locator('[data-recipe="bacxiu"]').tap();
  await expect(gift).toBeHidden();
  expect(await G(page, "[R.get('mai').pts, R.hearts('mai'), R.giftedToday('mai'), R.get('mai').known, biz.ready.map((c) => c.recipe)]")).toEqual([21, 1, true, ["bacxiu"], ["den"]]);
  expect(await G(page, "R.gift('mai', 'den', 1)")).toBeNull(); // mỗi ngày một lần
  expect(await G(page, "biz.ready.length")).toBe(1);

  // --- 1 tim → lần trò chuyện kế tiếp Mai kể chuyện; nghe xong ghi nhật ký, +2 uy tín ---
  const rep0 = await G(page, "s.reputation");
  d = await startTalk(page, "mai");
  expect(d.text).toContain("Em làm thiết kế tự do");
  expect(d.choices.length).toBe(1);
  await finish(page, () => 0);
  await page.waitForTimeout(150);
  expect(await G(page, "[R.get('mai').seen, s.reputation, R.storyCount[0], R.pendingStory('mai')]")).toEqual([[0], rep0 + 2, 1, null]);
  d = await startTalk(page, "mai"); // chuyện đã nghe → quay lại hội thoại thường, hôm nay đã tặng nên không có lựa chọn tặng
  expect(d.text).not.toContain("Em làm thiết kế tự do");
  expect(d.choices).not.toContain(GIFT);
  await finish(page);
  await page.waitForTimeout(150);

  // --- sang ngày mới: trò chuyện lại được cộng, tặng lại được ---
  await G(page, "(t.set(2, 6 * 60), w.step(0.2))");
  expect(await G(page, "[R.talkedToday('mai'), R.giftedToday('mai')]")).toEqual([false, false]);
  await startTalk(page, "mai");
  await finish(page);
  await page.waitForTimeout(150);
  expect(await G(page, "R.get('mai').pts")).toBe(24);
  const g2 = await G(page, "R.gift('mai', 'den', 1)"); // Mai không hợp cà phê đen, ly tạm được → 1 điểm
  expect([g2.gained, g2.taste]).toEqual([1, "dislike"]);
  expect(await G(page, "R.get('mai').known")).toEqual(["bacxiu", "den"]);

  // --- 5 tim: quà bạn thân một lần ---
  await G(page, "(t.set(3, 6 * 60), w.step(0.2), st.update((dd) => { dd.relations.mai.pts = 250; }), biz.addReady('bacxiu', 3))");
  const m0 = await G(page, "[s.money, s.reputation]");
  d = await startTalk(page, "mai"); // 4 tim → kể chương 2 trước
  expect(d.text).toContain("em vẽ phố mình");
  await finish(page, () => 0);
  await page.waitForTimeout(150);
  d = await startTalk(page, "mai");  // còn chương 3 đang chờ
  await finish(page, () => 0);
  await page.waitForTimeout(150);
  d = await startTalk(page, "mai");  // chương 4
  await finish(page, () => 0);
  await page.waitForTimeout(150);
  expect(await G(page, "R.get('mai').seen")).toEqual([0, 1, 2, 3]);
  d = await startTalk(page, "mai");
  expect(d.choices).toContain(GIFT);
  await finish(page, (c) => c.indexOf(GIFT));
  await gift.locator('[data-recipe="bacxiu"]').tap();
  await expect(gift).toBeHidden();
  // 250 + 3 (trò chuyện) + 18 = 271 ≥ 260 → 5 tim; uy tín: 3 chương × 2 + quà 10
  expect(await G(page, "[R.hearts('mai'), R.get('mai').best, s.money, s.reputation]")).toEqual([5, true, m0[0] + 100_000, m0[1] + 6 + 10]);
  expect(await G(page, "R.claimBestFriend('mai')")).toBe(false);

  // --- Nhật ký sau đó ---
  await page.locator('[data-action="quests"]').tap();
  await page.locator('[data-name="QuestLog"] [data-panel="journal"]').tap();
  const mai = journal.locator('[data-friend="mai"]');
  await expect(mai.locator(".fr-hearts")).toHaveAttribute("data-hearts", "5");
  await expect(mai).toContainText("Bạn thân của quán");
  await expect(mai).toContainText("Bạc xỉu (rất thích)");
  await expect(mai).toContainText("Cà phê đen (không hợp khẩu vị lắm)");
  await expect(mai.locator(".fr-chapters li.got")).toHaveCount(4);
  await expect(mai).toContainText("Góc ghế quen");
  await expect(journal.locator('[data-friend="chutu"] .fr-chapters li.got')).toHaveCount(0);
  await expect(journal.locator('[data-friend="chutu"]')).toContainText("cần 1 tim");
  await expect(journal.locator('[data-journal="count"]')).toContainText("4/24");
  await inView(page, "Journal");
  const cut = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-name="Journal"] .fr-card')].filter((e) => e.scrollWidth > e.clientWidth + 1).length);
  expect(cut, "Thẻ nhật ký bị tràn ngang").toBe(0);
  await page.screenshot({ path: shot(info, "journal") });
  await journal.locator('[data-panel="close"]').tap();

  // --- lưu / tải lại ---
  const saved = await G(page, "(b.saveNow(), JSON.stringify(s.relations))");
  await page.evaluate(() => sessionStorage.setItem("gpv.test.keep", "1"));
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  await page.evaluate(() => { const g = (window as any).__gpv; g.world.customers.autoSpawn = false; g.world.lifeEnabled = false; g.world.life.crowdEnabled = false; });
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  expect(await G(page, "JSON.stringify(s.relations)")).toBe(saved);
  expect(await G(page, "[R.hearts('mai'), R.storyCount[0]]")).toEqual([5, 4]);
  expect(errors, errors.join("\n")).toEqual([]);
});
