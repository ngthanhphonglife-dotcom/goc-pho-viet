// 0.101.94: lỗi phố trống sau "Tiếp tục" — ảnh ki-ốt bị huỷ khi vẽ lại phố mà bản nhớ vẫn giữ texture cũ.
import { test } from "@playwright/test";
const combos: Array<{ name: string; rival: any; dream: any }> = [
  { name: "rival_friends", rival: { stage: "friends", opened: 5, friends: 9 }, dream: { stage: "open", signed: 3, opened: 6 } },
  { name: "rival_coming", rival: { stage: "coming", announced: 9, opened: 99 }, dream: { stage: "signed", signed: 8 } },
];
for (const c of combos) test("0.101.94: Tiếp tục save có ki-ốt Phố Mới vẫn vẽ được phố — " + c.name, async ({ page }) => {
  test.setTimeout(240_000);
  const errs: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") errs.push("E: " + m.text().slice(0, 500)); });
  page.on("pageerror", (e) => errs.push("PAGEERR: " + e.message + " " + (e.stack || "").slice(0, 500)));
  page.on("requestfailed", (r) => { if (!/google|ERR_ABORTED/.test(r.url())) errs.push("REQFAIL " + r.url()); });
  page.on("response", (r) => { if (r.status() >= 400 && !/google/.test(r.url())) errs.push(r.status() + " " + r.url()); });
  await page.goto("/");
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 120000 });
  await page.evaluate(async (c) => {
    const g = (window as any).__gpv;
    await g.demo();
    g.state.update((d: any) => { d.day = 11; if (c.rival) d.rival = c.rival; if (c.dream) d.dream = c.dream; });
    g.saves.save(g.state.value);
  }, c);
  await page.waitForTimeout(500);
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 120000 });
  await page.waitForTimeout(1500);
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForTimeout(9000);
  const bad = errs.filter((e) => /PAGEERR|alphaMode/.test(e));
  if (bad.length) throw new Error(bad.join("\n"));
});
